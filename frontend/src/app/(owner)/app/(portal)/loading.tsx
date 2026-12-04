"use client";

import { Skeleton } from "@/components/ui";
import { useStrings } from "@/lib/i18n/owner/core";
import { shellText } from "@/lib/i18n/owner/shell";

// Shown inside the app shell while a page's code loads, so a tap on the nav answers at once.
export default function PortalLoading() {
  const t = useStrings(shellText);
  return (
    <div role="status" aria-busy="true" aria-label={t.loading} className="flex flex-col gap-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-56 w-full" />
    </div>
  );
}
