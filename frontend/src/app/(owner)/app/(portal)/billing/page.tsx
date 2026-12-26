"use client";

import { useEffect, useRef, useState } from "react";

import { useOwner } from "@/components/portal/OwnerContext";
import { Button, Card, EmptyState, ErrorState, StatusPill, useToast } from "@/components/ui";
import { Btn, Sheet } from "@/components/ui/kit";
import {
  cancelBilling,
  confirmBilling,
  createBillingCheckout,
  DashboardApiError,
  handledAsDemo,
  type BillingStatus,
} from "@/lib/dashboard/api";
import { formatMoney } from "@/lib/format";
import { billingText } from "@/lib/i18n/owner/account";
import { formatDay, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { CheckoutCancelled, runCheckout } from "@/lib/signup/checkout";

const PAYMENT_TONE = { captured: "success", refunded: "neutral", failed: "alert", authorized: "info" } as const;

/** "Monthly" / "मासिक" for a plan code; an unknown code is shown as the server sent it. */
function planLabel(code: string | null, t: { monthly: string; annual: string }): string | null {
  if (code === "monthly") return t.monthly;
  if (code === "annual") return t.annual;
  return code;
}

export default function BillingPage() {
  const { billing, outlet, refresh } = useOwner();
  const { toast } = useToast();
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  // Set once a checkout succeeds: "confirmed" by us, or "pending" on Razorpay's webhook.
  const [paid, setPaid] = useState<{ plan: string; confirmed: boolean } | null>(null);
  const t = useStrings(billingText);
  const lang = useOwnerLang();

  if (!billing) {
    return (
      <Card title={t.title}>
        <ErrorState message={t.loadError} onRetry={() => void refresh()} />
      </Card>
    );
  }

  async function pay(plan: string) {
    if (!billing) return;
    setBusyPlan(plan);
    let result;
    try {
      const { checkout } = await createBillingCheckout(plan);
      result = await runCheckout(checkout, outlet.business_name);
    } catch (e) {
      if (e instanceof DashboardApiError && e.code === "ALREADY_SUBSCRIBED") {
        // A plan is already running (paid in another tab, or the webhook got there first).
        await refresh();
        toast(t.alreadySubscribed, { tone: "info" });
      } else if (!(e instanceof CheckoutCancelled) && !handledAsDemo(e)) {
        toast(t.startFailed, { tone: "error" });
      }
      setBusyPlan(null);
      return;
    }
    try {
      await confirmBilling(result);
      setPaid({ plan, confirmed: true });
    } catch {
      // Razorpay has the payment; its webhook activates the account even if this
      // confirm call failed, so don't tell the owner to pay again.
      setPaid({ plan, confirmed: false });
    } finally {
      await refresh();
      setBusyPlan(null);
    }
  }

  const monthly = billing.plans.find((p) => p.code === "monthly");
  const annual = billing.plans.find((p) => p.code === "annual");
  const isPaid = billing.subscription_status === "active" && outlet.state === "active";

  return (
    <>
      <div>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
        <p className="text-sm text-text-2 mt-1">{t.subtitle}</p>
      </div>

      {paid ? <PaidCard billing={billing} plan={paid.plan} confirmed={paid.confirmed} onRefresh={refresh} /> : <StatusCard billing={billing} isPaid={isPaid} />}

      {billing.referral_discounts_earned > 0 && (
        <div className="rounded-[var(--r-card)] bg-success-50 p-4 sm:px-6 text-sm">
          <p className="font-semibold text-success-strong">{t.referralEarned(billing.referral_discounts_earned)}</p>
          <p className="text-text-2 mt-0.5">{t.referralApplied}</p>
        </div>
      )}

      {billing.can_pay && !paid && (
        <Card title={isPaid ? t.switchOrRenew : t.choosePlan}>
          {/* Trial with the payment set up at signup: paying now replaces it (server-side). */}
          {billing.state === "trial" && billing.subscription_status !== null && (
            <p className="text-sm text-text-2 mb-4 rounded-[var(--r-control)] bg-bg p-3.5">{t.trialMandateNote}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {monthly && (
              <PlanCard
                name={t.monthly}
                price={formatMoney(monthly.amount_minor, monthly.currency_code)}
                unit={t.perMonth}
                note={t.monthlyNote}
                loading={busyPlan === "monthly"}
                disabled={busyPlan !== null}
                onPick={() => pay("monthly")}
              />
            )}
            {annual && (
              <PlanCard
                highlight
                badge={billing.annual_saving_minor > 0 ? t.save(formatMoney(billing.annual_saving_minor, annual.currency_code)) : undefined}
                name={t.annual}
                price={formatMoney(annual.amount_minor, annual.currency_code)}
                unit={t.perYear}
                note={t.annualNote(formatMoney(Math.round(annual.amount_minor / 12), annual.currency_code))}
                loading={busyPlan === "annual"}
                disabled={busyPlan !== null}
                onPick={() => pay("annual")}
              />
            )}
          </div>
          <p className="text-xs text-text-2 mt-4">{t.secureNote}</p>
        </Card>
      )}

      {billing.can_cancel && !billing.cancels_at && !paid && <CancelPlan billing={billing} onCancelled={refresh} />}

      <Card title={t.historyTitle}>
        {billing.payments.length === 0 ? (
          <EmptyState title={t.noPayments} body={outlet.state === "trial" ? t.noPaymentsTrial : t.noPaymentsOther} />
        ) : (
          <ul className="divide-y divide-line">
            {billing.payments.map((p) => (
              <li key={`${p.created_at}-${p.amount_minor}`} className="py-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-text-2 tabular-nums">{formatDay(p.created_at, lang)}</span>
                <span className="font-semibold text-ink tabular-nums">{formatMoney(p.amount_minor, p.currency_code)}</span>
                <StatusPill tone={PAYMENT_TONE[p.status as keyof typeof PAYMENT_TONE] ?? "neutral"}>{t.paymentLabel[p.status] ?? p.status}</StatusPill>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function PaidCard({
  billing,
  plan,
  confirmed,
  onRefresh,
}: {
  billing: BillingStatus;
  plan: string;
  confirmed: boolean;
  onRefresh: () => Promise<void>;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const t = useStrings(billingText);
  const lang = useOwnerLang();
  const option = billing.plans.find((p) => p.code === plan);
  const settled = billing.subscription_status === "active";

  useEffect(() => {
    heading.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Not confirmed by us yet: Razorpay's webhook settles it within seconds to a minute.
  useEffect(() => {
    if (settled) return;
    const id = setInterval(() => void onRefresh(), 5000);
    const stop = setTimeout(() => clearInterval(id), 120_000);
    return () => {
      clearInterval(id);
      clearTimeout(stop);
    };
  }, [settled, onRefresh]);

  return (
    <section className="mint-surface rounded-[var(--r-card)] p-6 sm:p-9" aria-live="polite">
      <div className="flex items-start gap-3">
        <span aria-hidden className="w-10 h-10 shrink-0 rounded-[8px] bg-night text-mint flex items-center justify-center">
          <svg viewBox="0 0 20 20" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 10.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div className="min-w-0">
          <h2 ref={heading} tabIndex={-1} className="font-display text-3xl sm:text-4xl leading-tight text-ink outline-none">
            {t.paidHeading}
          </h2>
          <p className="text-base text-ink mt-2">
            {option ? t.paidPlan(plan === "annual", formatMoney(option.amount_minor, option.currency_code)) : ""}
            {settled
              ? billing.current_period_end
                ? t.unlockedRenews(formatDay(billing.current_period_end, lang))
                : t.unlocked
              : confirmed
                ? t.unlocking
                : t.confirming}
          </p>
          <p className="text-sm text-on-mint mt-2">{t.receiptNote}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-col sm:flex-row gap-2">
        <Button href="/app" className="sm:min-w-[200px]">
          {t.goDashboard}
        </Button>
        <Button href="/app/qr" variant="secondary">
          {t.qrFiles}
        </Button>
      </div>
    </section>
  );
}

function StatusCard({ billing, isPaid }: { billing: BillingStatus; isPaid: boolean }) {
  const t = useStrings(billingText);
  const lang = useOwnerLang();
  let title: string;
  let body: string;
  if (isPaid) {
    title = t.subscribed(planLabel(billing.plan, t));
    body = billing.cancels_at
      ? t.endsOn(formatDay(billing.cancels_at, lang))
      : billing.current_period_end
        ? t.renewsOn(formatDay(billing.current_period_end, lang))
        : t.subscriptionActive;
  } else if (billing.cancels_at) {
    // Cancelled while the outlet is in another state (e.g. trial): it still runs until then.
    title = t.subscribed(planLabel(billing.plan, t));
    body = t.endsOn(formatDay(billing.cancels_at, lang));
  } else if (billing.state === "trial") {
    title = t.trialTitle(billing.trial_days_left ?? 0);
    body = t.trialBody;
  } else if (billing.state === "locked") {
    title = t.lockedTitle;
    body = t.lockedBody(billing.credits_left ?? 0);
  } else if (billing.state === "suspended") {
    title = t.suspendedTitle;
    body = t.suspendedBody;
  } else if (billing.state === "past_due") {
    title = t.pastDueTitle;
    body = t.pastDueBody;
  } else {
    title = t.notSubscribedTitle;
    body = t.notSubscribedBody;
  }
  return (
    <section className="mint-surface rounded-[var(--r-card)] p-6 sm:p-9">
      <p className="font-display text-4xl leading-none text-ink sm:text-6xl">{title}</p>
      <p className="mt-4 max-w-[52ch] text-base text-ink">{body}</p>
    </section>
  );
}

function PlanCard({
  name,
  price,
  unit,
  note,
  badge,
  highlight,
  loading,
  disabled,
  onPick,
}: {
  name: string;
  price: string;
  unit: string;
  note: string;
  badge?: string;
  highlight?: boolean;
  loading: boolean;
  disabled: boolean;
  onPick: () => void;
}) {
  const t = useStrings(billingText);
  return (
    <div className={`rounded-[var(--r-card)] p-5 sm:p-6 flex flex-col ${highlight ? "mint-surface" : "bg-bg"}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-xl text-ink">{name}</p>
        {badge && <span className="text-xs font-bold text-white bg-night px-2.5 py-1 rounded-[6px]">{badge}</span>}
      </div>
      <p className="mt-4 font-display text-5xl sm:text-6xl leading-none text-ink tabular-nums">
        {price}
        <span className={`text-base font-sans font-medium tracking-normal ${highlight ? "text-on-mint" : "text-text-2"}`}>{unit}</span>
      </p>
      <p className={`text-sm mt-3 flex-1 ${highlight ? "text-ink" : "text-text-2"}`}>{note}</p>
      <Button onClick={onPick} loading={loading} disabled={disabled} full className="mt-5" variant={highlight ? "primary" : "secondary"}>
        {t.pay(price)}
      </Button>
    </div>
  );
}

function CancelPlan({ billing, onCancelled }: { billing: BillingStatus; onCancelled: () => Promise<void> }) {
  const t = useStrings(billingText);
  const lang = useOwnerLang();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const periodEnd = billing.current_period_end ? formatDay(billing.current_period_end, lang) : null;

  async function cancel() {
    setBusy(true);
    try {
      const next = await cancelBilling();
      setOpen(false);
      const end = next.cancels_at ?? next.current_period_end;
      toast(t.cancelledToast(end ? formatDay(end, lang) : null));
      await onCancelled();
    } catch (e) {
      if (!handledAsDemo(e)) toast(t.cancelFailed, { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title={t.cancelTitle}>
      <p className="text-sm text-text-2">{t.cancelNote}</p>
      <Btn variant="danger" className="mt-3" onClick={() => setOpen(true)}>
        {t.cancelButton}
      </Btn>
      <Sheet open={open} title={t.cancelConfirmTitle} onClose={() => !busy && setOpen(false)}>
        <div className="flex flex-col gap-3 text-sm text-text-2">
          <p>{t.cancelConfirmBody(periodEnd)}</p>
          <p>{t.cancelQrNote}</p>
        </div>
        <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <Btn variant="light" disabled={busy} onClick={() => setOpen(false)}>
            {t.keepPlan}
          </Btn>
          <Btn variant="danger" busy={busy} onClick={cancel}>
            {t.confirmCancel}
          </Btn>
        </div>
      </Sheet>
    </Card>
  );
}
