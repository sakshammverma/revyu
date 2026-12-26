import type { MemberRow } from "@/lib/hub/api";

export const AWAY_AFTER_DAYS = 30;
const DAY = 86_400_000;

/** Whole days since the last visit; null when they joined but never had a visit counted. */
export function daysAway(m: Pick<MemberRow, "last_visit">, now: number): number | null {
  return m.last_visit ? Math.max(0, Math.floor((now - Date.parse(m.last_visit)) / DAY)) : null;
}

/** Longest away first. Someone who never visited after joining counts from the day they joined. */
export function awayMembers<M extends Pick<MemberRow, "last_visit" | "joined_at">>(members: M[], now: number): M[] {
  const since = (m: M) => Date.parse(m.last_visit ?? m.joined_at);
  return members.filter((m) => now - since(m) >= AWAY_AFTER_DAYS * DAY).sort((a, b) => since(a) - since(b));
}

/** Members whose next visit completes a reward. */
export function oneVisitAway<M extends Pick<MemberRow, "visits">>(members: M[], targets: number[]): M[] {
  return members.filter((m) => targets.includes(m.visits + 1));
}
