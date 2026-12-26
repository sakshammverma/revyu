"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { PaymentSettleNotice } from "@/components/dashboard/PaymentSettleNotice";
import { Card, ErrorState, Skeleton } from "@/components/ui";
import { Btn, TextArea } from "@/components/ui/kit";
import { handledAsDemo } from "@/lib/dashboard/api";
import { useSettlePayment } from "@/lib/dashboard/settlePayment";
import { HubApiError, formatMoney, growthApi, type ServiceRequest } from "@/lib/hub/api";
import { growText, paymentSettleText } from "@/lib/i18n/owner/account";
import { common } from "@/lib/i18n/owner/common";
import { formatDay, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { useAsync } from "@/lib/useAsync";
import { CheckoutCancelled, runCheckout } from "@/lib/signup/checkout";

const STEPS = ["requested", "quoted", "accepted", "in_progress", "delivered"];

export default function RequestPage() {
  const { id } = useParams<{ id: string }>();
  const loaded = useAsync(() => growthApi.request(id), [id]);
  // After an action the server returns the updated request; show that without a refetch.
  const [updated, setReq] = useState<ServiceRequest | null>(null);
  const req = updated ?? loaded.data;
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useStrings(growText);
  const ps = useStrings(paymentSettleText);
  const c = useStrings(common);
  const lang = useOwnerLang();
  const settle = useSettlePayment(async () => {
    const next = await growthApi.request(id);
    setReq(next);
    return !!next.paid;
  });

  async function run(fn: () => Promise<ServiceRequest>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      setReq(await fn());
      setMsg("");
    } catch (e) {
      if (!handledAsDemo(e)) setError(e instanceof HubApiError ? e.message : c.somethingWrong);
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    if (!req) return;
    setBusy(true);
    setError(null);
    let info, r;
    try {
      info = await growthApi.payRequest(req.id);
      r = await runCheckout(info, req.service_name);
    } catch (e) {
      // Only here (starting the payment, or the owner closing Razorpay) has nothing been charged.
      if (!(e instanceof CheckoutCancelled) && !handledAsDemo(e))
        setError(e instanceof HubApiError ? e.message : ps.startFailed);
      setBusy(false);
      return;
    }
    try {
      setReq(
        await growthApi.confirmRequestPayment(req.id, {
          razorpay_payment_id: r.razorpay_payment_id,
          razorpay_order_id: r.razorpay_order_id ?? info.order_id ?? "",
          razorpay_signature: r.razorpay_signature,
        })
      );
    } catch {
      // Razorpay took the payment; the server's webhook confirms it shortly. Never invite a second payment.
      settle.startConfirming();
    } finally {
      setBusy(false);
    }
  }

  if (!req) {
    if (loaded.loading) return <Skeleton className="h-64 rounded-2xl" />;
    if (loaded.error instanceof HubApiError && loaded.error.status === 404)
      return <p className="text-sm text-text-2">{t.requestNotFound} <Link className="underline" href="/app/grow">{c.back}</Link></p>;
    return <ErrorState message={t.loadRequestError} onRetry={loaded.reload} />;
  }

  const step = STEPS.indexOf(req.status);
  const closed = step === -1;

  return (
    <>
      <div>
        <Link href="/app/grow" className="mb-1 inline-flex min-h-[44px] items-center text-sm font-semibold text-ink">{t.allServices}</Link>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{req.service_name}</h1>
        <p className="text-sm text-text-2 mt-1">{t.requestedOn(formatDay(req.created_at, lang))}</p>
      </div>

      <Card>
        {closed ? (
          <p className="font-semibold text-ink">{t.status[req.status]}</p>
        ) : (
          <ol className="grid grid-cols-5 gap-1" aria-label={t.progress}>
            {STEPS.map((s, i) => (
              <li key={s} aria-current={i === step ? "step" : undefined} className="text-center">
                <span className={`block h-1.5 rounded-full ${i <= step ? "bg-accent" : "bg-line"}`} />
                <span className={`block mt-1.5 text-[12px] leading-tight ${i === step ? "font-bold text-ink" : "text-text-2"}`}>{t.status[s]}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>

      {req.status === "quoted" && req.quoted_amount_minor !== null && (
        <Card title={t.yourQuote}>
          <p className="text-3xl font-bold text-ink">{formatMoney(req.quoted_amount_minor, req.currency_code)}</p>
          <p className="text-sm text-text-2 mt-1">{t.acceptNote}</p>
          {error && <p className="text-sm text-alert mt-2" role="alert">{error}</p>}
          <div className="flex gap-2 mt-4">
            <Btn busy={busy} onClick={() => run(() => growthApi.accept(req.id))}>{t.acceptQuote}</Btn>
            <Btn
              variant="light"
              disabled={busy}
              onClick={() => {
                if (window.confirm(t.confirmDecline)) run(() => growthApi.cancel(req.id));
              }}
            >
              {t.declineQuote}
            </Btn>
          </div>
        </Card>
      )}

      {["accepted", "in_progress"].includes(req.status) && req.quoted_amount_minor !== null && (
        <Card title={req.paid ? t.paymentReceived : t.payment}>
          {req.paid ? (
            <p className="text-sm text-ink">{t.thanksReceived(formatMoney(req.quoted_amount_minor, req.currency_code))}</p>
          ) : settle.phase !== "idle" ? (
            <PaymentSettleNotice phase={settle.phase} />
          ) : (
            <>
              <p className="text-sm text-text-2">{t.payToStart}</p>
              <p className="text-2xl font-bold text-ink mt-2">{formatMoney(req.quoted_amount_minor, req.currency_code)}</p>
              {error && <p className="text-sm text-alert mt-2" role="alert">{error}</p>}
              <Btn className="mt-3" busy={busy} onClick={pay}>{t.payNow}</Btn>
            </>
          )}
        </Card>
      )}

      <Card title={t.conversation}>
        <ul className="flex flex-col gap-3">
          {(req.events ?? []).map((e) =>
            e.kind === "status_changed" ? (
              <li key={e.id} className="text-xs text-text-2 text-center">{e.body} · {formatDay(e.created_at, lang)}</li>
            ) : (
              <li key={e.id} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${e.actor === "owner" ? "self-end bg-accent text-white" : "self-start bg-paper-subtle text-ink"}`}>
                {e.body}
              </li>
            )
          )}
        </ul>
        {!closed && (
          <form className="mt-4 flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); if (msg.trim()) run(() => growthApi.message(req.id, msg.trim())); }}>
            <TextArea label={t.messageTeam} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={2000} />
            <Btn type="submit" variant="light" busy={busy} disabled={!msg.trim()} className="self-start">{t.send}</Btn>
          </form>
        )}
      </Card>

      {!closed && ["requested"].includes(req.status) && (
        <button
          className="text-sm text-text-2 underline self-start min-h-[44px] disabled:opacity-50"
          disabled={busy}
          onClick={() => {
            if (window.confirm(t.confirmCancel)) run(() => growthApi.cancel(req.id));
          }}
        >
          {t.cancelRequest}
        </button>
      )}
    </>
  );
}
