"use client";

import { useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { useToast } from "@/components/ui";
import { assetsText } from "@/lib/i18n/owner/account";
import { useStrings } from "@/lib/i18n/owner/core";
import { shareFile, useCanShareFiles } from "@/lib/shareFile";

// QR + print files (SRS-10.10). Plain links: same-origin via the /api rewrite,
// so the owner session cookie rides along and the backend streams the file.
// Assets only exist once the outlet is approved (backend returns 404 before).
const PRINT_ASSETS = ["receipt-footer", "handout-card", "counter-standee", "counter-sticker"] as const;

export function AssetsPanel({ outletId, state, businessName }: { outletId: string; state: string; businessName: string }) {
  const ready = !state.startsWith("pending");
  const base = `/api/app/outlets/${outletId}`;
  const canShare = useCanShareFiles();
  const [sharing, setSharing] = useState<string | null>(null);
  const { toast } = useToast();
  const t = useStrings(assetsText);

  // Straight to a print shop on WhatsApp, or to Drive, from the phone's own share sheet.
  async function share(key: string, url: string, filename: string, title: string) {
    if (sharing) return;
    setSharing(key);
    const r = await shareFile(url, filename, title);
    if (r === "failed" || r === "unsupported") toast(t.shareFailed, { tone: "error" });
    setSharing(null);
  }

  return (
    <div className="v2-sheet border border-line p-4 sm:p-6">
      <div className="pb-4 border-b border-line">
        <h2 className="font-display text-xl text-ink">{t.heading}</h2>
        <p className="text-sm text-text-2 mt-0.5">{t.intro}</p>
      </div>

      {!ready ? (
        <p className="mt-4 text-sm text-text-2">{t.notReady}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {canShare && (
              <button
                type="button"
                onClick={() => share("qr", `${base}/qr?format=png`, "revyu-qr.png", t.qrShareTitle(businessName))}
                aria-busy={sharing === "qr" || undefined}
                className="btn-primary min-h-[44px] col-span-2 sm:flex-none justify-center gap-2 cursor-pointer"
              >
                <Icon name="share" className="w-4 h-4" />
                {t.shareQr}
              </button>
            )}
            <a href={`${base}/qr?format=png`} download="revyu-qr.png" className={`${canShare ? "btn-pill-light border border-line" : "btn-primary"} min-h-[44px] justify-center`}>
              {t.qrPng}
            </a>
            <a href={`${base}/qr?format=svg`} download="revyu-qr.svg" className="btn-pill-light min-h-[44px] justify-center border border-line">
              {t.qrSvg}
            </a>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRINT_ASSETS.map((key) => ({ key, ...t.assets[key] })).map((a) => (
              <li key={a.key} className="flex rounded-xl border border-line bg-sheet overflow-hidden hover:border-accent/40 transition-colors">
                <a
                  href={`${base}/print-assets/${a.key}`}
                  className="flex-1 min-w-0 flex items-center justify-between gap-3 px-3.5 py-3 min-h-[56px] hover:bg-paper-subtle active:bg-paper-subtle transition-colors"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{a.label}</span>
                    <span className="block text-xs text-text-2">{a.note}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-hover shrink-0">
                    <Icon name="download" className="w-4 h-4" />
                    PDF
                  </span>
                </a>
                {canShare && (
                  <button
                    type="button"
                    onClick={() => share(a.key, `${base}/print-assets/${a.key}`, `revyu-${a.key}.pdf`, `${businessName}: ${a.label}`)}
                    aria-label={t.shareAsset(a.label)}
                    aria-busy={sharing === a.key || undefined}
                    className="w-14 shrink-0 flex items-center justify-center border-l border-line text-accent-hover hover:bg-accent-50 active:bg-accent-50 cursor-pointer"
                  >
                    {sharing === a.key ? (
                      <span aria-hidden className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                    ) : (
                      <Icon name="share" className="w-5 h-5" />
                    )}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
