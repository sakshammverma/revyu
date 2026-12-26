"use client";

import { Button } from "@/components/ui";
import { lockedText } from "@/lib/i18n/owner/account";
import { useStrings } from "@/lib/i18n/owner/core";

/**
 * Shown in place of a detailed dashboard view while the dashboard is locked.
 * The server refuses those views (402 DASHBOARD_LOCKED); this says why and how
 * to unlock, with the real count waiting where we have one (SRS-9.8).
 */
export function LockedNotice({ headline, body }: { headline: string; body: string }) {
  const t = useStrings(lockedText);
  return (
    <section className="mint-surface rounded-[var(--r-card)] p-6 sm:p-10">
      <p className="font-semibold text-on-mint">{t.eyebrow}</p>
      <h2 className="font-display text-3xl sm:text-5xl leading-[1.02] text-ink mt-2 max-w-[18ch]">{headline}</h2>
      <p className="text-ink mt-3 max-w-md">{body}</p>
      <Button href="/app/billing" className="mt-5 w-full sm:w-auto sm:min-w-[240px]">
        {t.unlock}
      </Button>
      <p className="text-xs text-on-mint mt-2">{t.sameLink}</p>
    </section>
  );
}
