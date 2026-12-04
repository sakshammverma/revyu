"use client";

import { AssetsPanel } from "@/components/dashboard/AssetsPanel";
import { PrintKitCard } from "@/components/dashboard/PrintKitCard";
import { useOwner } from "@/components/portal/OwnerContext";
import { Card } from "@/components/ui";
import { qrText } from "@/lib/i18n/owner/account";
import { useStrings } from "@/lib/i18n/owner/core";

export default function QrPage() {
  const { outlet } = useOwner();
  const t = useStrings(qrText);
  return (
    <>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl text-ink">{t.title}</h1>
        <p className="text-sm text-text-2 mt-1">{t.subtitle}</p>
      </div>

      <AssetsPanel outletId={outlet.outlet_id} state={outlet.state} businessName={outlet.business_name} />
      <PrintKitCard />

      <Card title={t.placeTitle} description={t.placeDescription}>
        <ol className="grid gap-3 sm:grid-cols-3">
          {t.tips.map((tip, i) => (
            <li key={i} className="rounded-xl border border-line bg-paper-subtle/40 p-4">
              <span aria-hidden className="text-xs font-bold text-accent-hover">
                0{i + 1}
              </span>
              <p className="font-semibold text-ink mt-1">{tip.title}</p>
              <p className="text-sm text-text-2 mt-1">{tip.body}</p>
            </li>
          ))}
        </ol>
        <p className="text-xs text-text-2 mt-4">{t.placementRule}</p>
      </Card>
    </>
  );
}
