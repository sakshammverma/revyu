"use client";

import Link from "next/link";

import type { Funnel } from "@/lib/dashboard/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { funnelText } from "@/lib/i18n/owner/dashboard";

// Four of the seven measured steps: enough to see where people stop. The full list is on Insights.
const STAGES = ["scan", "rating_selected", "draft_viewed", "handoff"] as const;

export function JourneyCard({
  funnel,
  days,
  linkHref = "/app/insights",
}: {
  funnel: Funnel;
  days: number;
  /** "All steps" target; null hides it (the sales demo's preview has nowhere to go). */
  linkHref?: string | null;
}) {
  const t = useStrings(funnelText);
  const count = (step: string) => funnel.steps.find((s) => s.step === step)?.count ?? 0;
  const stages = STAGES.map((step) => ({ step, label: t.stages[step], count: count(step) }));
  const scans = stages[0].count;
  const shares = stages.map((s) => (scans > 0 ? Math.min(1, s.count / scans) : 0));
  const told = funnel.self_reported;

  return (
    <section className="v2-sheet p-4 sm:p-6 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-extrabold! text-ink">{t.journeyTitle}</h2>
          <p className="text-sm text-text-2 mt-0.5">{t.journeySub(days)}</p>
        </div>
        {linkHref && (
          <Link
            href={linkHref}
            className="shrink-0 inline-flex items-center min-h-[44px] -my-2.5 text-sm font-semibold text-accent-hover hover:underline underline-offset-2"
          >
            {t.allSteps}<span aria-hidden>&nbsp;→</span>
          </Link>
        )}
      </div>

      {/* A staircase: each step's height is its share of everyone who scanned, and its count stands on it. */}
      <ol className="mt-4 grid flex-1 grid-cols-4 grid-rows-[1fr_auto] gap-x-[3px]">
        {stages.map((s, i) => (
          <li key={s.step} className="row-span-2 grid min-w-0 grid-rows-subgrid">
            <div className="flex h-full min-h-52 flex-col justify-end">
              <p className="pb-1.5 font-display text-[1.9rem] sm:text-5xl leading-none tabular-nums text-ink">{s.count.toLocaleString("en-IN")}</p>
              {/* The number's own height comes off first, so the shares stay true to each other. */}
              <span
                aria-hidden
                className={`block w-full rounded-t-[4px] ${i === stages.length - 1 ? "bg-sun" : "bg-jamun"}`}
                style={{ height: `calc((100% - 3.5rem) * ${Math.max(0.02, shares[i])})` }}
              />
            </div>
            <div className="border-t border-ink pb-4 pr-1.5 pt-2.5">
              <p className="text-xs sm:text-sm font-semibold text-ink leading-tight">{s.label}</p>
              <p className="text-xs text-text-2 mt-0.5 tabular-nums">
                {i === 0 ? t.everyone : scans > 0 ? t.ofScans(Math.round(shares[i] * 100)) : t.noScansYet}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="text-xs text-text-2 leading-relaxed">
        {t.journeyNote}
        {told && told.came_back > 0 && (
          <>
            {" "}
            <span className="font-semibold text-ink tabular-nums">{told.said_posted}</span>
            {t.toldA}{" "}
            <span className="tabular-nums">{told.came_back}</span>
            {t.toldB}

          </>
        )}
      </p>
    </section>
  );
}
