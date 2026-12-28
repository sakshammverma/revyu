/** Counting and capping Google calls. They cost money, so the edges are tested. Google is always faked. */
import fs from "node:fs";
import path from "node:path";

import { sql } from "drizzle-orm";
import { afterEach, describe, expect, it, vi } from "vitest";

const holder = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("@/server/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/db")>();
  return { ...actual, getDb: () => (holder.db ?? actual.getDb()) as ReturnType<typeof actual.getDb> };
});
const env = vi.hoisted(() => ({ googlePlacesApiKey: "test-key" }));
vi.mock("@/server/env", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/env")>();
  return { ...actual, getEnv: () => ({ ...actual.getEnv(), ...env }) };
});

import { GET } from "@/app/api/marketing/usage/route";
import { getDb, type DbLike } from "@/server/db";
import { loadEnv } from "@/server/env";
import { inRolledBackTx, makeRequest } from "@/server/testing/helpers";
import { assessUsage, callGoogle, googleUsage, GoogleLimitError, LIMITS, release, reserve, type Counts } from "./googleUsage";
import { findShops, getPlaceSnapshot, searchPlaces } from "./places";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  LIMITS.freePerMonth = 7000;
});

const inTx = (fn: (tx: DbLike) => Promise<void>) =>
  inRolledBackTx(async (tx) => {
    holder.db = tx;
    try {
      await tx.execute(sql`delete from rate_limit_hits where key like 'google:%'`);
      await fn(tx);
    } finally {
      holder.db = null;
    }
  });

const refused = (per: string) => Response.json({ error: { message: `Quota exceeded for 'SearchTextRequest per ${per}'` } }, { status: 429 });
function google(answer: () => Response | Promise<Response>) {
  const spy = vi.fn(async (...args: unknown[]) => (void args, answer()));
  vi.stubGlobal("fetch", spy);
  return spy;
}
const call = () => callGoogle("text", "https://places.googleapis.com/x", { method: "POST" });
const hits = async (tx: DbLike, key: string) =>
  Number((await tx.execute<{ hits: number }>(sql`select hits from rate_limit_hits where key = ${key}`))[0]?.hits ?? 0);

describe("assessUsage", () => {
  const at = (textToday: number, more: Partial<Counts> = {}, text = 0, details = 0) =>
    assessUsage({
      textToday, spent: false, dailyLimit: 100, ...more,
      month: {
        text: { used: text, limit: 7000 }, details: { used: details, limit: 7000 },
        autocomplete: { used: 0, limit: 70000 }, address: { used: 0, limit: 70000 },
      },
    });
  it("warns from 80% of the day and counts two searches a demo", () => {
    expect(at(0)).toMatchObject({ level: "ok", demos_left: 50, month_low: false });
    expect(at(79).level).toBe("ok");
    expect(at(80)).toMatchObject({ level: "low", demos_left: 10 });
    expect(at(99).demos_left).toBe(0);
  });
  it("only Google's own refusal means the day is used up, whatever we counted", () => {
    expect(at(140)).toMatchObject({ level: "low", demos_left: 0 });
    expect(at(3, { spent: true })).toMatchObject({ level: "day_spent", demos_left: 0 });
  });
  it("lets whichever allowance is tightest decide the month", () => {
    expect(at(0, {}, 5599).month_low).toBe(false);
    expect(at(0, {}, 5600)).toMatchObject({ month_low: true, month: 5600 });
    expect(at(0, {}, 100, 6990)).toMatchObject({ month_low: true, month: 6990, demos_left: 10 });
    expect(at(0, {}, 6990)).toMatchObject({ demos_left: 5, level: "ok" });
    expect(at(0, {}, 6999)).toMatchObject({ demos_left: 0, level: "month_spent" }); // one search is half a demo
    expect(at(0, { spent: true }, 0, 7000).level).toBe("month_spent");
  });
});

describe("callGoogle", () => {
  it("counts an answered call for the day and the month", () =>
    inTx(async (tx) => {
      google(() => Response.json({}));
      for (let i = 0; i < 3; i++) await call();
      expect([await hits(tx, "google:text:day"), await hits(tx, "google:text:month")]).toEqual([3, 3]);
      expect(await googleUsage(tx)).toMatchObject({ today: 3, month: 3, level: "ok" });
    }));

  it("stops at the month's allowance without contacting Google", () =>
    inTx(async (tx) => {
      LIMITS.freePerMonth = 2;
      const spy = google(() => Response.json({}));
      await call();
      await call();
      await expect(call()).rejects.toBeInstanceOf(GoogleLimitError);
      expect(spy).toHaveBeenCalledTimes(2);
      expect([await hits(tx, "google:text:day"), await hits(tx, "google:text:month")]).toEqual([2, 2]);
      expect((await googleUsage(tx)).level).toBe("month_spent");
    }));

  it("keeps the count when a call fails or times out, because Google may have billed it", () =>
    inTx(async (tx) => {
      google(() => Promise.reject(new Error("socket hang up")));
      await expect(call()).rejects.toThrow("socket hang up");
      google(() => new Response("", { status: 500 }));
      await call();
      expect(await hits(tx, "google:text:month")).toBe(2);
    }));

  it("gives back a refused call, and marks the day only on the daily limit", () =>
    inTx(async (tx) => {
      google(() => refused("minute"));
      await call();
      expect(await googleUsage(tx)).toMatchObject({ level: "ok", today: 0, month: 0 });
      google(() => refused("day"));
      const resp = await call();
      expect(await resp.json()).toHaveProperty("error"); // the caller can still read the body
      expect(await googleUsage(tx)).toMatchObject({ level: "day_spent", today: 0, demos_left: 0 });
      google(() => Response.json({})); // the limit was raised in Google Cloud
      await call();
      expect(await googleUsage(tx)).toMatchObject({ level: "ok", today: 1 });
    }));

  it("does not call Google when the count can't be written, or the database hangs", async () => {
    const spy = google(() => Response.json({}));
    holder.db = { execute: async () => { throw new Error("db down"); } };
    await expect(call()).rejects.toThrow("db down");
    holder.db = { execute: () => new Promise(() => {}) };
    await expect(call()).rejects.toThrow("timed out");
    holder.db = null;
    expect(spy).not.toHaveBeenCalled();
  });

  it("still returns Google's answer when only the note afterwards fails", async () => {
    google(() => Response.json({ places: [] }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    let n = 0;
    holder.db = { execute: async () => { if (n++) throw new Error("db down"); return [{ day: "2026-12-30", month: "2027-01-01" }]; } };
    expect((await call()).status).toBe(200);
    holder.db = null;
  });
});

describe("periods", () => {
  it("resets at midnight Pacific, on the first for the month", () =>
    inTx(async (tx) => {
      const { day_resets_at, month_resets_at } = await googleUsage(tx);
      const pacific = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("en-GB", { timeZone: "America/Los_Angeles", ...o });
      for (const iso of [day_resets_at, month_resets_at]) {
        expect(new Date(iso).getTime()).toBeGreaterThan(Date.now());
        expect(pacific(iso, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })).toBe("00:00");
      }
      expect(new Date(day_resets_at).getTime() - Date.now()).toBeLessThanOrEqual(25 * 3600_000);
      expect(pacific(month_resets_at, { day: "numeric" })).toBe("1");
    }));

  it("forgets yesterday, keeps the month, and survives the rate limiter's cleanup", () =>
    inTx(async (tx) => {
      await reserve("text", 7000, tx);
      await tx.execute(sql`delete from rate_limit_hits where window_start < now() - interval '1 day'`);
      expect(await googleUsage(tx)).toMatchObject({ today: 1, month: 1 });
      await tx.execute(sql`update rate_limit_hits set window_start = window_start - interval '1 day' where key = 'google:text:day'`);
      expect(await googleUsage(tx)).toMatchObject({ today: 0, month: 1 });
      await tx.execute(sql`update rate_limit_hits set window_start = window_start - interval '1 month' where key = 'google:text:month'`);
      expect(await googleUsage(tx)).toMatchObject({ month: 0, level: "ok" });
    }));

  it("gives a call back to the day it was taken from, even after midnight", () =>
    inTx(async (tx) => {
      const ticket = (await reserve("text", 7000, tx))!;
      await tx.execute(sql`update rate_limit_hits set window_start = window_start - interval '1 day' where key = 'google:text:day'`);
      await reserve("text", 7000, tx); // the new day's first call
      await release("text", { ...ticket, day: new Date(new Date(ticket.day).getTime() - 86_400_000).toISOString() }, tx);
      expect((await googleUsage(tx)).today).toBe(1);
    }));
});

describe("parallel calls", () => {
  it("40 at once never pass a limit of 25, and none is lost", async () => {
    // Real, separate connections (a rolled-back transaction can't race itself); its own rows are removed after.
    const db = getDb();
    const clean = () => db.execute(sql`delete from rate_limit_hits where key like 'google:address:%'`);
    await clean();
    try {
      const got = await Promise.all(Array.from({ length: 40 }, () => reserve("address", 25, db)));
      const tickets = got.filter((t) => t !== null);
      expect(tickets).toHaveLength(25);
      expect([await hits(db, "google:address:day"), await hits(db, "google:address:month")]).toEqual([25, 25]);
      await Promise.all([...tickets.slice(0, 10).map((t) => release("address", t, db)), ...Array.from({ length: 5 }, () => reserve("address", 100, db))]);
      expect([await hits(db, "google:address:day"), await hits(db, "google:address:month")]).toEqual([20, 20]);
    } finally {
      await clean();
    }
  });
});

describe("the callers", () => {
  it("count each kind of call, and report a used-up month as a quota problem", () =>
    inTx(async (tx) => {
      google(() => Response.json({ places: [], suggestions: [], rating: 4 }));
      await findShops("nirmal momos", { country: "IN" });
      await getPlaceSnapshot("ChIJ_x");
      for (const kind of ["text", "autocomplete", "details"]) expect(await hits(tx, `google:${kind}:month`)).toBe(1);

      LIMITS.freePerMonth = 1;
      await expect(searchPlaces("momos")).rejects.toMatchObject({ quota: true });
      await expect(getPlaceSnapshot("ChIJ_x")).rejects.toMatchObject({ quota: true });
    }));

  it("no other code calls Google Places directly", () => {
    const root = path.join(process.cwd(), "src");
    const direct = (fs.readdirSync(root, { recursive: true }) as string[])
      .filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."))
      .filter((f) => {
        const code = fs.readFileSync(path.join(root, f), "utf8");
        // The one allowed `fetch` in places.ts follows a pasted Maps link: a web page, not the API.
        return code.includes("places.googleapis.com") && /\bfetch\(/.test(code.replace("await fetch(current, { redirect", ""));
      });
    expect(direct).toEqual([]);
  });
});

describe("GET /api/marketing/usage", () => {
  it("is for the sales team only", () =>
    inTx(async () => {
      const ip = { "x-real-ip": `203.0.113.9-${crypto.randomUUID().slice(0, 6)}` };
      expect((await GET(makeRequest("/api/marketing/usage", { headers: ip }))).status).toBe(401);
      const secret = loadEnv().adminSessionSecret;
      const ok = await GET(makeRequest("/api/marketing/usage", { headers: { ...ip, authorization: `Bearer ${secret}` } }));
      expect(ok.status).toBe(200);
      expect(await ok.json()).toMatchObject({ today: 0, daily_limit: 100, month_free: 7000 });
    }));
});
