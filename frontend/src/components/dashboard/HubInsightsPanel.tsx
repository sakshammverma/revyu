"use client";

import { useMemo } from "react";

import { Card, ErrorState, Skeleton } from "@/components/ui";
import { ownerHubApi } from "@/lib/hub/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { hubInsightsText } from "@/lib/i18n/owner/dashboard";
import { useAsync } from "@/lib/useAsync";

function Bars({ data, labels, empty }: { data: Record<string, number>; labels: Record<string, string | undefined>; empty: string }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map((r) => r[1]));
  if (!rows.length) return <p className="text-sm text-text-2">{empty}</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map(([k, v]) => (
        <li key={k}>
          <div className="flex justify-between text-sm">
            <span className="text-ink">{labels[k] ?? k}</span>
            <span className="font-semibold text-ink">{v}</span>
          </div>
          <div className="h-4 rounded-r-[4px] bg-paper-subtle mt-1.5" aria-hidden="true">
            <div className="h-4 rounded-r-[4px] bg-accent" style={{ width: `${(v / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

// Activity on the owner's QR page. Deliberately separate from the review
// funnel and from rewards numbers (CR-6.4).
// The API answers at most 365 days. `allTime` (the Insights page's "All time") asks for
// that maximum and says so, instead of passing a year off as all time.
export const HUB_INSIGHTS_MAX_DAYS = 365;

export function HubInsightsPanel({ outletId, days, allTime = false }: { outletId: string; days: number; allTime?: boolean }) {
  const api = useMemo(() => ownerHubApi(outletId), [outletId]);
  const q = useAsync(() => api.insights(days), [api, days]);
  const t = useStrings(hubInsightsText);

  if (q.error) return <ErrorState message={t.loadError} onRetry={q.reload} />;
  if (!q.data) return <Skeleton className="h-56" />;
  const d = q.data;
  if (d.hub_views === 0 && d.menu_views === 0 && Object.keys(d.links).length === 0)
    return (
      <Card title={t.title} description={t.description}>
        <p className="text-sm text-text-2">{t.noActivity}</p>
      </Card>
    );

  return (
    <Card title={t.title} description={allTime ? t.longestRange(d.days) : t.lastDays(d.days)}>
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          [t.pageOpens, d.hub_views],
          [t.menuViews, d.menu_views],
          [t.rewardsViews, d.rewards_views],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-paper-subtle/60 p-3">
            <p className="font-display text-3xl leading-none text-ink">{v}</p>
            <p className="text-xs text-text-2">{l}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-ink mb-2">{t.whatPeopleOpen}</h3>
          <Bars data={d.modules} labels={t.modules} empty={t.nothingYet} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-ink mb-2">{t.connectClicks}</h3>
          <Bars data={d.links} labels={t.links} empty={t.nothingYet} />

        </div>
      </div>
    </Card>
  );
}
