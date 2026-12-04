"use client";

import { Button, EmptyState } from "@/components/ui";
import { useStrings } from "@/lib/i18n/owner/core";
import { shellText } from "@/lib/i18n/owner/shell";

export default function PortalNotFound() {
  const t = useStrings(shellText);
  return (
    <EmptyState
      title={t.notFoundTitle}
      body={t.notFoundBody}
      action={<Button href="/app">{t.backToOverview}</Button>}
    />
  );
}
