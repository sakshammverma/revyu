"use client";

import { useStrings } from "@/lib/i18n/owner/core";
import { firstRunText } from "@/lib/i18n/owner/dashboard";

/** The owner's real QR code, drawn as the card that stands on the counter. Nothing goes over the code. */
export function QrSign({ outletId, businessName, className = "w-[190px]" }: { outletId: string; businessName: string; className?: string }) {
  const t = useStrings(firstRunText);
  return (
    <div className={`rounded-xl border border-line bg-white p-4 text-center shadow-v2-elevated ${className}`}>
      <p className="mb-2 truncate font-display text-base leading-tight text-ink">{businessName}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/api/app/outlets/${outletId}/qr?format=png`} alt={t.qrAlt(businessName)} width={146} height={146} className="block h-auto w-full" />
    </div>
  );
}
