"use client";

import { useState } from "react";

import { HUB_INSIGHTS_MAX_DAYS, HubInsightsPanel } from "@/components/dashboard/HubInsightsPanel";
import { FunnelView } from "@/components/dashboard/FunnelView";
import { RatingCard } from "@/components/dashboard/RatingCard";
import { TagFrequencyView } from "@/components/dashboard/TagFrequencyView";
import { LockedNotice } from "@/components/portal/LockedNotice";
import { useOwner } from "@/components/portal/OwnerContext";
import { ErrorState, Skeleton } from "@/components/ui";
import { getFunnel, getRating, getTagFrequency, isDashboardLocked } from "@/lib/dashboard/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { insightsText } from "@/lib/i18n/owner/dashboard";
import { useAsync } from "@/lib/useAsync";

const RANGES = [
  { value: "7d", label: "days7" },
  { value: "30d", label: "days30" },
  { value: "all", label: "allTime" },
] as const;

export default function InsightsPage() {
  const { outlet } = useOwner();
  const t = useStrings(insightsText);
  if (isDashboardLocked(outlet.state)) {
    return (
      <>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
        <LockedNotice headline={t.lockedHeadline} body={t.lockedBody} />
      </>
    );
  }
  return <UnlockedInsights />;
}

function UnlockedInsights() {
  const { outlet } = useOwner();
  const t = useStrings(insightsText);
  const [range, setRange] = useState<string>("30d");
  const funnel = useAsync(() => getFunnel(outlet.outlet_id, range), [outlet.outlet_id, range]);
  const tags = useAsync(() => getTagFrequency(outlet.outlet_id, range), [outlet.outlet_id, range]);
  const rating = useAsync(() => getRating(outlet.outlet_id), [outlet.outlet_id]);

  return (
    <>
      <div className=" flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
          <p className="text-sm text-text-2 mt-1">{t.subtitle}</p>
        </div>
        <div role="group" aria-label={t.dateRange} className="inline-flex rounded-[var(--r-control)] bg-band-textured p-1 self-start">
          {RANGES.map((r) => (
            <button
              key={r.value}
              aria-pressed={range === r.value}
              onClick={() => setRange(r.value)}
              className={`px-3.5 min-h-[40px] rounded-md text-sm font-semibold cursor-pointer ${
                range === r.value ? "bg-night text-white" : "text-text-2 hover:text-ink"
              }`}
            >
              {t[r.label]}
            </button>
          ))}
        </div>
      </div>

      {funnel.error ? (
        <ErrorState message={t.funnelError} onRetry={funnel.reload} />
      ) : funnel.data ? (
        <div aria-busy={funnel.loading} className={`transition-opacity ${funnel.loading ? "opacity-60" : ""}`}>
          <FunnelView funnel={funnel.data} />
        </div>
      ) : (
        <Skeleton className="h-64" />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {tags.error ? (
          <ErrorState message={t.tagsError} onRetry={tags.reload} />
        ) : tags.data ? (
          <div aria-busy={tags.loading} className={`grid transition-opacity ${tags.loading ? "opacity-60" : ""}`}>
            <TagFrequencyView data={tags.data} />
          </div>
        ) : (
          <Skeleton className="h-56" />
        )}
        {rating.error ? (
          <ErrorState message={t.ratingError}
 onRetry={rating.reload} />
        ) : rating.data ? (
          <RatingCard data={rating.data} />
        ) : (
          <Skeleton className="h-56" />
        )}
      </div>

      <HubInsightsPanel
        outletId={outlet.outlet_id}
        days={range === "7d" ? 7 : range === "30d" ? 30 : HUB_INSIGHTS_MAX_DAYS}
        allTime={range === "all"}
      />
    </>
  );
}
