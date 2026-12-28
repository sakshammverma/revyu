"use client";

import Link from "next/link";

import { Icon } from "@/components/hub/Icons";
import type { CompetitorsView, TrendDay } from "@/lib/dashboard/api";
import { useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { ratingText } from "@/lib/i18n/owner/dashboard";
import { competitorHeadline } from "@/lib/i18n/owner/headline";

/** Where the owner stands among the shops they follow, by reviews gained in the last weekly check. */
export function weeklyRank(view: CompetitorsView): { rank: number; of: number } | null {
  if (view.me.delta === null) return null;
  const moving = view.competitors.filter((c) => c.delta !== null);
  if (!moving.length) return null;
  const ahead = moving.filter((c) => (c.delta ?? 0) > (view.me.delta ?? 0)).length;
  return { rank: ahead + 1, of: moving.length + 1 };
}

/**
 * "This week" as a race along the street: Google reviews gained by the owner and by the
 * shops they follow (public Google numbers, checked weekly), fastest first. Without
 * followed shops it invites the owner to pick some instead of showing an empty race.
 */
export function WeeklyCard({ view, days }: { view: CompetitorsView; days: TrendDay[] }) {
  const scans = days.slice(-7).reduce((t, d) => t + d.scans, 0);
  const gained = view.me.delta;
  const rank = weeklyRank(view);
  const following = view.competitors.length > 0;
  const t = useStrings(ratingText);
  const lang = useOwnerLang();

  const rows = [{ ...view.me, you: true }, ...view.competitors.map((c) => ({ ...c, you: false }))]
    .filter((r) => r.delta !== null)
    .sort((a, b) => (b.delta ?? 0) - (a.delta ?? 0) || Number(b.you) - Number(a.you));
  const max = Math.max(1, ...rows.map((r) => r.delta ?? 0));

  return (
    <section className="@container v2-sheet p-4 sm:p-6">
      <div className="grid h-full content-between gap-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] @3xl:gap-10">
      <div className="min-w-0 flex flex-col">
        <h2 className="font-display text-[1.6rem] font-extrabold! leading-[1.05] tracking-[-0.02em] text-ink sm:text-3xl">{t.thisWeek}</h2>
        <div className="mt-3 grid grid-cols-3 gap-4">
          <Stat
            value={rank ? `#${rank.rank}` : "–"}
            label={rank ? t.ofNearby(rank.of) : following ? t.rankAfterCheck : t.rankNearby}
          />
          <Stat value={gained === null ? "–" : `${gained > 0 ? "+" : ""}${gained}`} label={t.googleReviews} />
          <Stat value={scans.toLocaleString("en-IN")} label={t.qrScans} />
        </div>
        <p className="mt-4 text-text-2 leading-snug">{competitorHeadline(view, lang)}</p>
        <Link
          href="/app/competitors"
          className="mt-auto inline-flex items-center gap-1 self-start min-h-[44px] -mb-2 text-sm font-semibold text-ink underline decoration-ink/30 decoration-2 underline-offset-4 hover:decoration-ink"
        >
          {following ? t.compare : t.followNearby}
          <Icon name="chevron" className="w-4 h-4" />
        </Link>
      </div>

      {following && rows.length > 1 && (
        <ol className="min-w-0 flex flex-col justify-center gap-2.5">
          {rows.map((r) => (
            <li key={r.id ?? "me"} className="grid grid-cols-[minmax(0,7.5rem)_1fr_2.5rem] items-center gap-3 @3xl:grid-cols-[minmax(0,10rem)_1fr_3rem]">
              <span className={`truncate ${r.you ? "font-bold text-ink" : "text-text-2"}`}>{r.name}</span>
                              <span aria-hidden className="h-5 rounded-full bg-paper-subtle">
                  <span
                    className={`block h-full rounded-full ${r.you ? "bg-rani" : "bg-line-strong"}`}
                    style={{ width: `${Math.max(1.5, (Math.max(0, r.delta ?? 0) / max) * 100)}%` }}
                  />
                </span>
              <span className={`text-right font-display text-lg leading-none tabular-nums ${r.you ? "text-ink" : "text-text-2"}`}>
                {(r.delta ?? 0) > 0 ? "+" : ""}
                {r.delta}
              </span>
            </li>
          ))}
        </ol>
      )}
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-0">
      <p className="font-display text-4xl font-extrabold! leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-5xl">{value}</p>
      <p className="mt-1.5 text-sm text-text-2 font-medium leading-tight">{label}</p>
    </div>
  );
}
