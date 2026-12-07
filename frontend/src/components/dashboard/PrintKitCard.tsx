"use client";

import { useEffect, useState } from "react";

import { PaymentSettleNotice } from "@/components/dashboard/PaymentSettleNotice";
import { Card } from "@/components/ui";
import { Btn, TextArea, TextInput } from "@/components/ui/kit";
import { handledAsDemo } from "@/lib/dashboard/api";
import { useSettlePayment } from "@/lib/dashboard/settlePayment";
import { HubApiError, formatMoney, growthApi, type PrintKitOrder } from "@/lib/hub/api";
import { paymentSettleText, printKitText } from "@/lib/i18n/owner/account";
import { common } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";
import { CheckoutCancelled, runCheckout } from "@/lib/signup/checkout";

// Print your own (the downloads above), or have the kit delivered to the shop
// for a flat fee.
export function PrintKitCard() {
  const [info, setInfo] = useState<{ delivery_fee_minor: number; currency_code: string; orders: PrintKitOrder[] } | null>(null);
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useStrings(printKitText);
  const ps = useStrings(paymentSettleText);
  const c = useStrings(common);
  // The order being paid for while its payment is confirmed (see useSettlePayment).
  const [paying, setPaying] = useState<string | null>(null);
  const settle = useSettlePayment(async () => {
    const next = await growthApi.printKit();
    setInfo(next);
    const o = next.orders.find((x) => x.id === paying);
    return !!o && o.status !== "requested";
  });

  useEffect(() => {
    growthApi.printKit().then(setInfo).catch(() => {});
  }, []);

  if (!info) return null;
  const pending = info.orders.find((o) => o.method === "deliver" && ["requested", "paid", "shipped"].includes(o.status));

  async function payNow(o: PrintKitOrder) {
    setBusy(true);
    setError(null);
    let checkout, r;
    try {
      checkout = await growthApi.payPrintKit(o.id);
      r = await runCheckout(checkout, t.checkoutName);
    } catch (err) {
      // Only here (starting the payment, or the owner closing Razorpay) has nothing been charged.
      if (!(err instanceof CheckoutCancelled) && !handledAsDemo(err))
        setError(err instanceof HubApiError ? err.message : ps.startFailed);
      setBusy(false);
      return;
    }
    try {
      await growthApi.confirmPrintKitPayment(o.id, {
        razorpay_payment_id: r.razorpay_payment_id,
        razorpay_order_id: r.razorpay_order_id ?? checkout.order_id ?? "",
        razorpay_signature: r.razorpay_signature,
      });
      setInfo(await growthApi.printKit());
    } catch {
      // Razorpay took the payment; the server's webhook confirms it shortly. Never invite a second payment.
      setPaying(o.id);
      settle.startConfirming();
    } finally {
      setBusy(false);
    }
  }

  async function order(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (phone.replace(/\D/g, "").length < 8) {
      setError(t.phoneInvalid);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await growthApi.orderPrintKit({ method: "deliver", address, phone });
      setInfo(await growthApi.printKit());
      setOpen(false);
    } catch (err) {
      if (!handledAsDemo(err)) setError(err instanceof HubApiError ? err.message : t.orderFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title={t.title} description={t.description}>
      {pending ? (
        <div>
          <p className="text-sm text-ink">
            {t.requestIs}<span className="font-semibold">{t.status[pending.status]}</span>{t.willCall(pending.phone ?? "")}
          </p>
          {pending.status === "requested" && pending.id === paying && settle.phase !== "idle" ? (
            <div className="mt-3">
              <PaymentSettleNotice phase={settle.phase} />
            </div>
          ) : pending.status === "requested" && (
            <div className="mt-3">
              {error && <p className="text-sm text-alert mb-2" role="alert">{error}</p>}
              <Btn busy={busy} onClick={() => payNow(pending)}>{t.payNow(formatMoney(pending.fee_minor, pending.currency_code))}</Btn>
              <p className="text-xs text-text-2 mt-2">{t.payLater}</p>
            </div>
          )}
        </div>
      ) : open ? (
        <form onSubmit={order} className="flex flex-col gap-3">
          <TextArea label={t.address} required maxLength={500} value={address} onChange={(e) => setAddress(e.target.value)} />
          <TextInput label={t.phone} type="tel" required maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          <p className="text-sm text-text-2">
            {t.feeLabel}<span className="font-semibold text-ink">{formatMoney(info.delivery_fee_minor, info.currency_code)}</span>{t.feeAfter}
          </p>
          {error && <p className="text-sm text-alert" role="alert">{error}</p>}
          <div className="flex gap-2">
            <Btn type="submit" busy={busy}>{t.requestDelivery}</Btn>
            <Btn type="button" variant="light" disabled={busy} onClick={() => setOpen(false)}>{c.cancel}</Btn>
          </div>
        </form>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <p className="text-sm text-text-2">{t.intro(formatMoney(info.delivery_fee_minor, info.currency_code))}</p>
          <Btn onClick={() => setOpen(true)}>{t.deliver}</Btn>
        </div>
      )}
    </Card>
  );
}
