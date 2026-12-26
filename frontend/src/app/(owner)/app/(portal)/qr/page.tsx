"use client";

import { AssetsPanel } from "@/components/dashboard/AssetsPanel";
import { PrintKitCard } from "@/components/dashboard/PrintKitCard";
import { QrSign } from "@/components/dashboard/QrSign";
import { WhatsAppAskForm } from "@/components/dashboard/WhatsAppAsk";
import { useOwner } from "@/components/portal/OwnerContext";
import { Card } from "@/components/ui";
import { qrText } from "@/lib/i18n/owner/account";
import { askText } from "@/lib/i18n/owner/tools";
import { useStrings } from "@/lib/i18n/owner/core";

export default function QrPage() {
  const { outlet } = useOwner();
  const t = useStrings(qrText);
  const at = useStrings(askText);
  const pending = outlet.state.startsWith("pending");
  return (
    <>
      <div>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
        <p className="text-sm text-text-2 mt-1">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        {/* The code only exists once the outlet is approved. */}
        {!pending && (
          <div className="mint-surface  flex items-center justify-center rounded-[var(--r-card)] px-6 pb-10 pt-6 lg:py-8">
            <QrSign outletId={outlet.outlet_id} businessName={outlet.business_name} className="w-[240px]" />
          </div>
        )}
        <AssetsPanel outletId={outlet.outlet_id} state={outlet.state} businessName={outlet.business_name} />
      </div>
      {outlet.collecting && (
        <Card title={at.title} description={at.body}>
          <div className="max-w-xl">
            <WhatsAppAskForm slug={outlet.slug} businessName={outlet.business_name} />
          </div>
        </Card>
      )}
      <PrintKitCard />

      <Card title={t.placeTitle} description={t.placeDescription}>
        <ol className="grid gap-6 sm:grid-cols-3">
          {t.tips.map((tip, i) => (
            <li key={i} className="border-t-2 border-ink pt-3">
              <p className="font-display text-lg leading-tight text-ink">{tip.title}</p>
              <p className="text-sm text-text-2 mt-1">{tip.body}</p>
            </li>
          ))}
        </ol>
        <p className="text-xs text-text-2 mt-4">{t.placementRule}</p>
      </Card>
    </>
  );
}
