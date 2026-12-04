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
 * "This week" in one glance: Google reviews gained, scans, and the rank among followed
 * shops (public Google numbers, checked weekly). Without followed shops it invites the owner
 * to pick some instead of showing an empty comparison.
 */
export function WeeklyCard({ view, days }: { view: CompetitorsView; days: TrendDay[] }) {
  const scans = days.slice(-7).reduce((t, d) => t + d.scans, 0);
  const gained = view.me.delta;
  const rank = weeklyRank(view);
  const following = view.competitors.length > 0;
  const t = useStrings(ratingText);
  const lang = useOwnerLang();

  return (
    <section className="v2-sheet border border-line p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-accent-hover">{t.thisWeek}</h2>
        <Link
          href="/app/competitors"
          className="inline-flex items-center gap-1 min-h-[40px] -my-2 text-sm font-semibold text-accent-hover hover:underline underline-offset-2"
        >
          {following ? t.compare : t.followNearby}
          <Icon name="chevron" className="w-4 h-4" />
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-4">
        <Stat value={gained === null ? "–" : `${gained > 0 ? "+" : ""}${gained}`} label={t.googleReviews} tone={gained ? "good" : "plain"} />
        <Stat value={scans.toLocaleString("en-IN")} label={t.qrScans} />
        <Stat
          value={rank ? `#${rank.rank}` : "–"}
          label={rank ? t.ofNearby(rank.of) : following ? t.rankAfterCheck : t.rankNearby}
          tone={rank?.rank === 1 ? "good" : "plain"}
        />
      </div>

      <p className="mt-3 text-sm text-text-2 leading-snug">{competitorHeadline(view, lang)}</p>

    </section>
  );
}

function Stat({ value, label, tone = "plain" }: { value: string; label: string; tone?: "good" | "plain" }) {
  return (
    <div className="rounded-xl bg-paper-subtle/60 border border-line px-3 py-2.5 min-w-0">
      <p className={`font-display text-2xl leading-none tabular-nums ${tone === "good" ? "text-success-strong" : "text-ink"}`}>{value}</p>
      <p className="mt-1.5 text-[11px] sm:text-xs text-text-2 font-semibold leading-tight">{label}</p>
    </div>
  );
}
