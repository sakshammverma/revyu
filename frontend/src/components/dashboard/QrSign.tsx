"use client";

import { useStrings } from "@/lib/i18n/owner/core";
import { firstRunText } from "@/lib/i18n/owner/dashboard";

/** The owner's real QR code, drawn as the card that stands on the counter (green board, as printed). Nothing goes over the code. */
export function QrSign({ outletId, businessName, className = "w-[190px]" }: { outletId: string; businessName: string; className?: string }) {
  const t = useStrings(firstRunText);
  return (
    <div className={`overflow-hidden rounded-xl bg-white text-center shadow-v2-elevated ${className}`}>
      <p className="truncate bg-night px-3 py-3 font-display text-lg font-bold leading-tight text-white">{businessName}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/api/app/outlets/${outletId}/qr?format=png`} alt={t.qrAlt(businessName)} width={146} height={146} className="block h-auto w-full p-3" />
    </div>
  );
}
