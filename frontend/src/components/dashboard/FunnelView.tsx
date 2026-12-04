"use client";

import type { Funnel } from "@/lib/dashboard/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { funnelText } from "@/lib/i18n/owner/dashboard";

export function FunnelView({ funnel }: { funnel: Funnel }) {
  const t = useStrings(funnelText);
  // Owner-facing wording for the server's event keys (server/services/dashboard.ts FUNNEL_ORDER).
  const stepLabels: Record<string, string | undefined> = t.steps;
  const maxCount = Math.max(...funnel.steps.map((s) => s.count), 1);

  return (
    <div className="v2-sheet border border-line p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3 mb-4 sm:mb-5">
        <div>
          <h2 className="font-display text-xl text-ink">{t.title}</h2>
          <p className="text-sm text-text-2 mt-0.5">{t.subtitle}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:gap-2.5">
        {funnel.steps.map((step) => {
          const pct = Math.round((step.count / maxCount) * 100);
          return (
            <div key={step.step} className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4">
              <p className="sm:w-44 shrink-0 text-sm text-ink font-semibold">
                {stepLabels[step.step] ?? step.step}
              </p>
              <div className="relative h-2 shrink-0 w-full sm:w-auto sm:flex-1 bg-[#eef2f2] rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-accent rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-3 sm:w-32 shrink-0">
                <span className="font-mono tabular-nums text-sm font-semibold text-ink">{step.count}</span>
                {step.drop_off_pct !== null ? (
                  <span className="font-mono tabular-nums text-xs text-alert bg-alert-50 px-2 py-0.5 rounded-full border border-alert/20">
                    -{step.drop_off_pct}%
                  </span>
                ) : (
                  <span className="font-mono tabular-nums text-xs text-text-2">100%</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 p-3 rounded-lg bg-[#f7fafa] border border-dashed border-line-strong">
        <p className="text-xs text-text-2 leading-relaxed">
          {t.note}
        </p>
        {funnel.self_reported && funnel.self_reported.came_back > 0 && (
          <p className="text-xs text-text-2 leading-relaxed mt-2 pt-2 border-t border-dashed border-line-strong">
            <span className="font-semibold text-ink tabular-nums">{funnel.self_reported.came_back}</span>
            {t.cameBack}{" "}
            <span className="font-semibold text-ink tabular-nums">{funnel.self_reported.said_posted}</span>
            {t.saidPosted}

          </p>
        )}
      </div>
    </div>
  );
}
