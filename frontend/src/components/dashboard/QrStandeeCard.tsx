"use client";

import { useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { Button, useToast } from "@/components/ui";
import { useStrings } from "@/lib/i18n/owner/core";
import { firstRunText, qrCardText } from "@/lib/i18n/owner/dashboard";
import { QrSign } from "./QrSign";
import { shareFile, useCanShareFiles } from "@/lib/shareFile";

/** The owner's real QR code on its sign, and the three things owners come back to it for. */
export function QrStandeeCard({ outletId, slug, businessName }: { outletId: string; slug: string; businessName: string }) {
  const qrUrl = `/api/app/outlets/${outletId}/qr?format=png`;
  const canShare = useCanShareFiles();
  const [sharing, setSharing] = useState(false);
  const { toast } = useToast();
  const t = useStrings(qrCardText);
  const shared = useStrings(firstRunText);

  async function share() {
    setSharing(true);
    const r = await shareFile(qrUrl, "revyu-qr.png", shared.shareTitle(businessName));
    if (r === "failed" || r === "unsupported") toast(t.shareFailed, { tone: "error" });
    setSharing(false);
  }

  return (
    <section className="v2-sheet overflow-hidden flex flex-col">
      <div className="flex flex-1 items-center justify-center bg-sun px-6 py-9">
        <QrSign outletId={outletId} businessName={businessName} />
      </div>

      <div className="p-4 sm:p-6 flex flex-col gap-2">
        <h2 className="font-display text-[1.6rem] font-extrabold! leading-[1.05] tracking-[-0.02em] text-ink sm:text-3xl">{t.title}</h2>
        <p className="text-text-2 -mt-1">{t.sub}</p>
        <div className={`mt-1 grid gap-2 ${canShare ? "grid-cols-3" : "grid-cols-2"}`}>
          {canShare && (
            <Button onClick={share} loading={sharing} className="px-2">
              {!sharing && <Icon name="share" className="w-4 h-4 shrink-0" />}
              {t.share}
            </Button>
          )}
          <a
            href={qrUrl}
            download="revyu-qr.png"
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-2 rounded-[var(--r-control)] text-sm font-semibold transition-transform active:scale-[0.97] ${
              canShare
                ? "bg-sheet text-ink border border-line-strong hover:bg-paper-subtle"
                : "bg-accent text-white hover:bg-accent-hover shadow-v2-btn"
            }`}
          >
            <Icon name="download" className="w-4 h-4 shrink-0" />
            {t.download}
          </a>
          <Button href="/app/qr" variant="secondary" className="px-2">
            {t.printFiles}
          </Button>
        </div>
        <a
          href={`/r/${slug}?preview=1`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center min-h-[40px] -mb-1 text-sm font-semibold text-accent-hover hover:underline underline-offset-2"
        >
          {t.seeWhatCustomersSee}<span aria-hidden>&nbsp;↗</span>

        </a>
      </div>
    </section>
  );
}
