"use client";

import { FeedbackInbox } from "@/components/dashboard/FeedbackInbox";
import { LockedNotice } from "@/components/portal/LockedNotice";
import { useOwner } from "@/components/portal/OwnerContext";
import { PullToRefresh } from "@/components/portal/PullToRefresh";
import { ErrorState, Skeleton } from "@/components/ui";
import { getFeedbackInbox, getOverview, isDashboardLocked } from "@/lib/dashboard/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { feedbackText } from "@/lib/i18n/owner/dashboard";
import { useAsync } from "@/lib/useAsync";

export default function FeedbackPage() {
  const { outlet } = useOwner();
  const t = useStrings(feedbackText);
  const locked = isDashboardLocked(outlet.state);

  return (
    <>
      <div>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
        <p className="text-sm text-text-2 mt-1">{t.subtitle}</p>
      </div>
      {locked ? <LockedFeedback outletId={outlet.outlet_id} /> : <Inbox outletId={outlet.outlet_id} />}
    </>
  );
}

function Inbox({ outletId }: { outletId: string }) {
  const { refresh } = useOwner();
  const t = useStrings(feedbackText);
  const { data, error, reload } = useAsync(() => getFeedbackInbox(outletId), [outletId]);
  const ptr = (
    <PullToRefresh
      onRefresh={async () => {
        reload();
        await refresh(); // the unread badge
      }}
    />
  );
  if (error) return <>{ptr}<ErrorState message={t.loadError} onRetry={reload} /></>;
  if (!data) return <>{ptr}<Skeleton className="h-64" /></>;
  // The inbox keeps its own (optimistic) copy, so a refresh that brings different messages remounts it.
  const key = data.items.map((i) => `${i.id}:${i.resolved ? 1 : 0}`).join(",");
  return (
    <>
      {ptr}
      <FeedbackInbox key={key} items={data.items} />
    </>
  );
}

function LockedFeedback({ outletId }: { outletId: string }) {
  // The overview stays readable while locked, and carries the message count.
  const { data } = useAsync(() => getOverview(outletId), [outletId]);
  const t = useStrings(feedbackText);
  const n = data?.feedback_count;
  return (
    <LockedNotice
      headline={
        n === undefined
          ? t.lockedWaiting
          : n === 0
            ? t.lockedNone
            : t.lockedCount(n)
      }
      body={t.lockedBody}

    />
  );
}
