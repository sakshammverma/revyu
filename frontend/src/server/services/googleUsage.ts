/**
 * Every billed Google Places call goes through `callGoogle`, which counts it and refuses it once
 * the month's free allowance is used, so the app cannot run up a bill by itself.
 *
 * How the count stays right:
 * - A call is counted BEFORE it is sent, in one atomic statement, so parallel requests cannot pass
 *   the limit together and a crash or timeout can only over-count, never under-count.
 * - Only a 429 (refused, not billed) is given back, to the same day and month it was taken from.
 * - If the count cannot be written, the call is not made.
 * - Google counts days and billing months in Pacific time, and so does this.
 *
 * It cannot see calls made outside this database (a developer's machine with the same key), so
 * Google's own daily limit stays the last line of defence; when Google says it is used up, that
 * is believed over our count.
 *
 * Counts live in rate_limit_hits. Its cleanup deletes rows whose `window_start` is over a day
 * old, so these rows store the moment their period ENDS: they last until a day after it.
 */
import { sql } from "drizzle-orm";

import type { GoogleUsage } from "@/lib/marketing/salesTypes";
import { getDb, type DbLike } from "@/server/db";

/** The owner chose fixed numbers over settings. Change them here; an object only so tests can lower them. */
export const LIMITS = {
  /** "SearchTextRequest per day" in Google Cloud on 2026-12-29. Google enforces it; here it drives the warning. */
  textPerDay: 100,
  /** Free Enterprise calls a month on India pricing (1,000 on global pricing). The app stops there. */
  freePerMonth: 7_000,
};

/**
 * Google's price groups we use, each with its own free allowance. `share` is relative to
 * LIMITS.freePerMonth: the two basic ones get ten times as many (India 70,000 and 7,000,
 * elsewhere 10,000 and 1,000; checked 2026-12-29).
 */
const KINDS = {
  /** Text search with ratings: find a shop, find its rivals. */
  text: { share: 1 },
  /** A listing's rating, hours, phone and so on. */
  details: { share: 1 },
  /** Type-ahead. */
  autocomplete: { share: 10 },
  /** A listing's address only. */
  address: { share: 10 },
} as const;
export type GoogleKind = keyof typeof KINDS;

/** A demo runs two text searches: find the shop, then find its rivals. */
const TEXT_PER_DEMO = 2;
/** Warn from this share of a limit. */
const WARN_AT = 0.8;
const DB_TIMEOUT_MS = 3_000;

const dayKey = (kind: GoogleKind) => `google:${kind}:day`;
const monthKey = (kind: GoogleKind) => `google:${kind}:month`;
/** Present once Google has refused this kind of call because its daily limit is used up. */
const spentKey = (kind: GoogleKind) => `google:${kind}:spent`;

export const monthlyLimit = (kind: GoogleKind): number => LIMITS.freePerMonth * KINDS[kind].share;

const endOf = (period: "day" | "month") =>
  sql`((date_trunc(${sql.raw(`'${period}'`)}, now() at time zone 'America/Los_Angeles') + interval ${sql.raw(`'1 ${period}'`)}) at time zone 'America/Los_Angeles')`;

/** The call was not made: our own monthly stop. */
export class GoogleLimitError extends Error {}

interface Ticket {
  day: string;
  month: string;
}

/** Counts one call, or returns null when the month's allowance is used up. */
export async function reserve(kind: GoogleKind, limit: number, db: DbLike = getDb()): Promise<Ticket | null> {
  // The day is counted only when the month had room; month first, so parallel calls queue in one order.
  const rows = await db.execute<{ day: string; month: string }>(sql`
    with m as (
      insert into rate_limit_hits as r (key, window_start, hits) values (${monthKey(kind)}, ${endOf("month")}, 1)
      on conflict (key, window_start) do update set hits = r.hits + 1 where r.hits < ${limit}
      returning window_start
    ), d as (
      insert into rate_limit_hits as r (key, window_start, hits) select ${dayKey(kind)}, ${endOf("day")}, 1 from m
      on conflict (key, window_start) do update set hits = r.hits + 1
      returning window_start
    )
    select d.window_start::text as day, m.window_start::text as month from m, d`);
  return rows[0] ?? null;
}

/** Gives back a refused call. Two statements, so it can't deadlock with `reserve`. */
export async function release(kind: GoogleKind, ticket: Ticket, db: DbLike = getDb()): Promise<void> {
  for (const [key, end] of [
    [monthKey(kind), ticket.month],
    [dayKey(kind), ticket.day],
  ]) {
    await db.execute(sql`update rate_limit_hits set hits = hits - 1 where key = ${key} and window_start = ${end}::timestamptz and hits > 0`);
  }
}

async function settle(kind: GoogleKind, ticket: Ticket, resp: Response, db: DbLike = getDb()): Promise<void> {
  if (resp.status === 429) {
    await release(kind, ticket, db);
    // Google has a per-minute limit too, which clears by itself and must not read as "used up today".
    if (/per ?day/i.test(await resp.clone().text())) {
      await db.execute(sql`
        insert into rate_limit_hits (key, window_start, hits) values (${spentKey(kind)}, ${ticket.day}::timestamptz, 1)
        on conflict (key, window_start) do nothing`);
    }
  } else if (resp.ok) {
    // It works, so the daily limit isn't spent (it may have been raised during the day).
    await db.execute(sql`delete from rate_limit_hits where key = ${spentKey(kind)}`);
  }
}

/** The database must never hang a request: some callers already hold one of the few pooled connections. */
async function inTime<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Google usage count timed out")), DB_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
    work.catch(() => {}); // a late failure after the timeout is already reported
  }
}

/** The only way to call Google Places. A test keeps every other `fetch` to it out of the code. */
export async function callGoogle(kind: GoogleKind, url: string, init: RequestInit): Promise<Response> {
  const ticket = await inTime(reserve(kind, monthlyLimit(kind)));
  if (!ticket) throw new GoogleLimitError(`monthly limit reached for Google ${kind} calls`);
  const resp = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
  try {
    await inTime(settle(kind, ticket, resp));
  } catch (err) {
    // The call is made and counted; only the give-back or the "used up" note is lost.
    console.error("google usage not settled:", err instanceof Error ? err.message : err);
  }
  return resp;
}

export interface Counts {
  textToday: number;
  /** Google refused a text search or a listing lookup today for its daily limit. */
  spent: boolean;
  dailyLimit: number;
  month: Record<GoogleKind, { used: number; limit: number }>;
}

/** The warning for these numbers. Pure, so the rules are tested without a database. */
export function assessUsage(c: Counts): Pick<GoogleUsage, "level" | "demos_left" | "month_low" | "month" | "month_free"> {
  // The allowance closest to running out speaks for the month.
  const tightest = Object.values(c.month).reduce((a, b) => (b.used / b.limit > a.used / a.limit ? b : a));
  const { text, details } = c.month;
  const monthLeft = Math.min(Math.floor((text.limit - text.used) / TEXT_PER_DEMO), details.limit - details.used);
  const dayLeft = Math.floor((c.dailyLimit - c.textToday) / TEXT_PER_DEMO);
  const stopped = monthLeft <= 0;
  return {
    // Our own count never says the day is used up: the limit may have been raised in Google Cloud.
    level: stopped ? "month_spent" : c.spent ? "day_spent" : c.textToday >= c.dailyLimit * WARN_AT ? "low" : "ok",
    demos_left: stopped || c.spent ? 0 : Math.max(0, Math.min(dayLeft, monthLeft)),
    month_low: tightest.used >= tightest.limit * WARN_AT,
    month: tightest.used,
    month_free: tightest.limit,
  };
}

export async function googleUsage(db: DbLike = getDb()): Promise<GoogleUsage> {
  const rows = await db.execute<{ key: string; hits: number }>(sql`
    select key, hits from rate_limit_hits
    where key like 'google:%'
      and window_start = case when key like '%:month' then ${endOf("month")} else ${endOf("day")} end`);
  const [ends] = await db.execute<{ day: string; month: string }>(sql`
    select to_char(${endOf("day")} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as day,
           to_char(${endOf("month")} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as month`);
  const hits = new Map(rows.map((r) => [r.key, Number(r.hits)]));
  const month = Object.fromEntries(
    (Object.keys(KINDS) as GoogleKind[]).map((k) => [k, { used: hits.get(monthKey(k)) ?? 0, limit: monthlyLimit(k) }]),
  ) as Counts["month"];
  const textToday = hits.get(dayKey("text")) ?? 0;
  const dailyLimit = LIMITS.textPerDay;
  return {
    today: textToday,
    daily_limit: dailyLimit,
    day_resets_at: ends.day,
    month_resets_at: ends.month,
    ...assessUsage({ textToday, dailyLimit, month, spent: hits.has(spentKey("text")) || hits.has(spentKey("details")) }),
  };
}
