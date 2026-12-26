"use client";

import type { ReactNode } from "react";

import { useCountUp } from "@/components/marketing/interact/useCountUp";
import { TREND_SERIES, TrendChart } from "@/components/dashboard/TrendChart";
import type { Overview, Trend } from "@/lib/dashboard/api";
import { dateLocale, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { performanceText } from "@/lib/i18n/owner/dashboard";

type Change = { direction: "up" | "down" | "flat"; text: string; spoken: string } | null;
type PerfText = (typeof performanceText)["en"];

/** Percent change in a count. Null when there is nothing honest to compare with. */
function countChange(t: PerfText, now: number, before: number | undefined): Change {
  if (before === undefined) return null;
  if (before === 0) return now > 0 ? { direction: "up", text: t.newChip, spoken: t.noneBefore } : null;
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return { direction: "flat", text: "0%", spoken: t.noChange };
  return { direction: pct > 0 ? "up" : "down", text: `${Math.abs(pct)}%`, spoken: t.pctSpoken(pct > 0, Math.abs(pct)) };
}

/** Change in a rate, in percentage points. */
function rateChange(t: PerfText, now: number, before: number | undefined, comparable: boolean): Change {
  if (before === undefined || !comparable) return null;
  const pts = Math.round((now - before) * 1000) / 10;
  if (pts === 0) return { direction: "flat", text: t.pts(0), spoken: t.noChange };
  return {
    direction: pts > 0 ? "up" : "down",
    text: t.pts(Math.abs(pts)),
    spoken: t.ptsSpoken(pts > 0, Math.abs(pts)),
  };
}

const TONE = {
  up: "text-[#8fe08f] bg-white/10",
  down: "text-[#ff9aa8] bg-white/10",
  flat: "text-text-on-dark bg-white/10",
};

function ChangeChip({ change }: { change: Change }) {
  if (!change) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${TONE[change.direction]}`}>
      {change.direction !== "flat" && (
        <svg aria-hidden viewBox="0 0 12 12" className={`w-2.5 h-2.5 ${change.direction === "down" ? "rotate-180" : ""}`} fill="currentColor">
          <path d="M6 2l4.5 7h-9L6 2z" />
        </svg>
      )}
      <span aria-hidden>{change.text}</span>
      <span className="sr-only">{change.spoken}</span>
    </span>
  );
}

/** `lead`: on a phone the first number has a row to itself and the other two share the next one. */
function Kpi({ label, lineKey, value, change, note, lead = false, className }: { label: string; lineKey?: string; value: ReactNode; change: Change; note: string; lead?: boolean; className: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="flex items-start gap-1.5 text-sm font-semibold text-text-on-dark leading-tight">
        {lineKey && <span aria-hidden className="w-2.5 h-2.5 rounded-[2px] shrink-0 mt-[0.5lh] -translate-y-1/2" style={{ background: lineKey }} />}
        <span>{label}</span>
      </p>
      <p className={`font-display sm:text-6xl leading-none text-white mt-2 ${lead ? "text-[4.5rem]" : "text-[2.75rem]"}`}>{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 min-h-[22px]">
        <ChangeChip change={change} />
        <span className="text-xs text-text-on-dark">{note}</span>
      </div>
    </div>
  );
}

/**
 * The top of the Overview: three numbers for the chosen period, each with its
 * change against the period before, and the daily chart they add up from. The
 * squares beside the first two labels are the chart's legend. `control` is the period
 * switch, which belongs with the numbers it changes.
 */
export function PerformanceCard({ trend, overview, control }: { trend: Trend; overview: Overview; control?: ReactNode }) {
  const t = useStrings(performanceText);
  const days = trend.days.length;
  const { totals, previous } = trend;
  const scans = useCountUp(totals.scans, 800, 0);
  const completed = useCountUp(totals.completed, 800, 0);
  const locale = dateLocale(useOwnerLang());
  const busiest = trend.days.reduce<(typeof trend.days)[number] | null>((best, d) => (d.scans > (best?.scans ?? 0) ? d : best), null);
  return (
    <section className="night-surface rounded-[var(--r-card)] p-4 sm:p-6 flex flex-col">
      <div className="grid grid-cols-2 sm:grid-cols-3">
        <Kpi
          lead
          className="col-span-2 pb-5 sm:col-span-1 sm:pb-0 sm:pr-5"
          label={t[TREND_SERIES[0].labelKey]}
          lineKey={TREND_SERIES[0].color}
          value={scans.toLocaleString("en-IN")}
          change={countChange(t, totals.scans, previous?.scans)}
          note={t.openedYourPage}
        />
        <Kpi
          className="border-t border-white/15 pr-3 pt-4 sm:border-l sm:border-t-0 sm:px-5 sm:pt-0"
          label={t[TREND_SERIES[1].labelKey]}
          lineKey={TREND_SERIES[1].color}
          value={completed.toLocaleString("en-IN")}
          change={countChange(t, totals.completed, previous?.completed)}
          note={t.readyToPost}
        />
        <Kpi
          className="border-l border-t border-white/15 pl-4 pt-4 sm:border-t-0 sm:pl-5 sm:pt-0"
          label={t.conversion}
          value={`${(totals.conversion_rate * 100).toFixed(totals.conversion_rate > 0 && totals.conversion_rate < 0.1 ? 1 : 0)}%`}
          change={rateChange(t, totals.conversion_rate, previous?.conversion_rate, (previous?.scans ?? 0) > 0)}
          note={t.scanToDraft}
        />
      </div>

      <div className="mt-auto pt-5 sm:pt-7">
        <div className="mb-2 flex items-center justify-between gap-4">
        {busiest && (
          <p className="text-sm text-text-on-dark">
            {t.busiest}{" "}
            <span className="font-semibold text-white">
              {t.busiestDay(
                new Date(`${busiest.date}T00:00:00Z`).toLocaleDateString(locale, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }),
                busiest.scans,
              )}
            </span>
          </p>
        )}
        {/* Beside the big number on a phone, beside the chart's caption on a wide screen. */}
        {control && <div className="absolute right-3 top-3 sm:static sm:ml-auto sm:shrink-0">{control}</div>}
        </div>
        <TrendChart days={trend.days} />
      </div>

      <p className="mt-3 pt-3 border-t border-white/15 text-xs text-text-on-dark flex flex-wrap gap-x-4 gap-y-1 justify-between">
        <span>{previous ? t.compareWith(days) : t.comparisonsStart(days * 2)}</span>
        <span className="tabular-nums">
          {t.allTime(overview.scans.toLocaleString("en-IN"), overview.completed_flows.toLocaleString("en-IN"))}
        </span>

      </p>
    </section>
  );
}
