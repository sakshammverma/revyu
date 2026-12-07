"use client";

import { paymentSettleText } from "@/lib/i18n/owner/account";
import { useStrings } from "@/lib/i18n/owner/core";
import type { SettlePhase } from "@/lib/dashboard/settlePayment";
import { SUPPORT_EMAIL, supportMailto } from "@/lib/support";

/** Shown in place of "Pay now" while a payment Razorpay accepted is being confirmed (see useSettlePayment). */
export function PaymentSettleNotice({ phase }: { phase: Exclude<SettlePhase, "idle"> }) {
  const t = useStrings(paymentSettleText);
  return (
    <div role="status" aria-live="polite" className="rounded-xl border border-line bg-paper-subtle p-4 text-sm">
      <p className="font-semibold text-ink flex items-center gap-2">
        {phase === "confirming" && (
          <span aria-hidden className="w-4 h-4 rounded-full border-2 border-accent border-t-transparent animate-spin motion-reduce:animate-none" />
        )}
        {phase === "confirming" ? t.confirmingTitle : t.unsureTitle}
      </p>
      <p className="text-text-2 mt-1">{phase === "confirming" ? t.confirmingBody : t.unsureBody}</p>
      {phase === "unsure" && (
        <a href={supportMailto} className="mt-1 inline-flex min-h-[44px] items-center font-semibold text-accent-hover hover:underline">
          {SUPPORT_EMAIL}
        </a>
      )}
    </div>
  );
}
