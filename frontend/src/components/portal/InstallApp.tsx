"use client";

import { useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { LogoMark } from "@/components/ui/Logo";
import { Sheet } from "@/components/ui/kit";
import { useStrings } from "@/lib/i18n/owner/core";
import { installText } from "@/lib/i18n/owner/shell";
import { promptInstall, useInstallMode } from "@/lib/installPrompt";

const DISMISS_KEY = "revyu:install-card-dismissed";

/** Install on Android/desktop Chrome; on an iPhone, the two Safari steps in a sheet. */
function useInstall() {
  const mode = useInstallMode();
  const [iosOpen, setIosOpen] = useState(false);
  const start = () => (mode === "ios" ? setIosOpen(true) : promptInstall());
  const sheet = <IosSteps open={iosOpen} onClose={() => setIosOpen(false)} />;
  return { mode, start, sheet, available: mode === "prompt" || mode === "ios" };
}

function IosSteps({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useStrings(installText);
  return (
    <Sheet open={open} title={t.iosTitle} onClose={onClose}>
      <ol className="flex flex-col gap-4">
        <li className="flex gap-3">
          <span className="w-8 h-8 shrink-0 rounded-full bg-accent-50 text-accent-hover font-semibold flex items-center justify-center">1</span>
          <p className="text-ink pt-1">
            {t.iosStep1Before} <span className="inline-flex align-middle mx-0.5 text-accent-hover"><Icon name="share" className="w-5 h-5" /></span>{" "}
            <strong>{t.iosStep1Share}</strong> {t.iosStep1After}
          </p>
        </li>
        <li className="flex gap-3">
          <span className="w-8 h-8 shrink-0 rounded-full bg-accent-50 text-accent-hover font-semibold flex items-center justify-center">2</span>
          <p className="text-ink pt-1">
            {t.iosStep2Before} <strong>{t.iosStep2Add}</strong>{t.iosStep2Then} <strong>{t.iosStep2AddShort}</strong>{t.iosStep2End}
          </p>
        </li>
      </ol>
      <p className="mt-5 text-sm text-text-2">{t.iosAfter}</p>
    </Sheet>
  );
}

/** A row for the More page; hidden once installed or where installing isn't possible. */
export function InstallAppRow({ className }: { className: string }) {
  const { start, sheet, available } = useInstall();
  const t = useStrings(installText);
  if (!available) return null;
  return (
    <li>
      <button type="button" onClick={start} className={className}>
        <span aria-hidden className="w-10 h-10 shrink-0 rounded-xl bg-accent text-white flex items-center justify-center">
          <LogoMark className="w-5 h-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{t.rowTitle}</span>
          <span className="block text-sm text-text-2 leading-snug">{t.rowNote}</span>
        </span>
        <Icon name="chevron" className="w-5 h-5 text-text-muted shrink-0" />
      </button>
      {sheet}
    </li>
  );
}

/** A one-time nudge on the Overview, phones only. Dismissing it keeps it away on this device. */
export function InstallAppCard() {
  const { start, sheet, available } = useInstall();
  const t = useStrings(installText);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  if (!available || dismissed) return null;

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Private mode: it just comes back next visit.
    }
  }

  return (
    <section className="lg:hidden v2-sheet border border-line p-4 flex items-start gap-3.5">
      <span aria-hidden className="w-12 h-12 shrink-0 rounded-2xl bg-accent text-white flex items-center justify-center shadow-v2-btn">
        <LogoMark className="w-6 h-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink leading-snug pr-1">{t.cardTitle}</p>
        <p className="text-sm text-text-2 leading-snug mt-0.5">{t.cardBody}</p>
        <button
          type="button"
          onClick={start}
          className="mt-3 min-h-[40px] px-4 rounded-[var(--r-control)] bg-accent text-white text-sm font-semibold shadow-v2-btn active:scale-[0.97] transition-transform cursor-pointer"
        >
          {t.cardButton}
        </button>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t.notNow}
        className="w-10 h-10 -mt-2 -mr-2 shrink-0 rounded-full text-text-2 hover:bg-paper-subtle flex items-center justify-center cursor-pointer"
      >
        <span aria-hidden>✕</span>
      </button>
      {sheet}
    </section>
  );
}
