"use client";

import { useEffect } from "react";

import { Button, ErrorState } from "@/components/ui";
import { useStrings } from "@/lib/i18n/owner/core";
import { shellText } from "@/lib/i18n/owner/shell";

// A render error inside the portal keeps the sidebar and tab bar; only the page area is replaced.
// `retry` is this Next version's name for the reset callback.
export default function PortalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useStrings(shellText);
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center gap-3">
      <ErrorState message={t.pageError} onRetry={retry} />
      <Button href="/app" variant="secondary">
        {t.backToOverview}
      </Button>
    </div>
  );
}
