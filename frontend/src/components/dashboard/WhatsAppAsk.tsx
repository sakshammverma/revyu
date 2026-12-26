"use client";

import { useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { Btn, Segmented, Sheet, TextInput } from "@/components/ui/kit";
import { waLink, waNumber } from "@/lib/dashboard/tools";
import { OWNER_LANG_NAMES, useOwnerLang, useStrings, type OwnerLang } from "@/lib/i18n/owner/core";
import { ASK_MESSAGE, askText } from "@/lib/i18n/owner/tools";

export const LANG_OPTIONS = (["en", "hi"] as const).map((value) => ({ value, label: OWNER_LANG_NAMES[value] }));

/**
 * The one ask a counter QR cannot make: the customer who ordered by phone or left without scanning.
 * The number goes to WhatsApp on the owner's phone and nowhere else; the words are fixed and
 * neutral, so it cannot become a "good reviews only" request.
 */
export function WhatsAppAskForm({ slug, businessName, onSent }: { slug: string; businessName: string; onSent?: () => void }) {
  const t = useStrings(askText);
  const ownerLang = useOwnerLang();
  const [lang, setLang] = useState<OwnerLang>(ownerLang);
  const [number, setNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const message = ASK_MESSAGE[lang](businessName, `${origin}/r/${slug}/review`);

  function send(e: React.FormEvent) {
    e.preventDefault();
    const digits = waNumber(number);
    if (!digits) return setError(t.numberInvalid);
    setError(null);
    window.open(waLink(digits, message), "_blank", "noopener");
    setNumber("");
    onSent?.();
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-4" noValidate>
      <TextInput
        label={t.number}
        hint={t.numberHint}
        error={error}
        type="tel"
        inputMode="tel"
        autoComplete="off"
        maxLength={20}
        value={number}
        onChange={(e) => setNumber(e.target.value)}
      />
      <Segmented label={t.lang} value={lang} onChange={setLang} options={LANG_OPTIONS} />
      <div>
        <p className="text-sm font-semibold text-ink">{t.message}</p>
        <p lang={lang} className="mt-1.5 whitespace-pre-line break-words rounded-[var(--r-control)] bg-mint-50 px-4 py-3 text-sm text-ink">
          {message}
        </p>
      </div>
      <Btn type="submit" className="w-full">
        <Icon name="whatsapp" className="w-5 h-5" />
        {t.send}
      </Btn>
      <p className="text-sm text-text-2">{t.everyone}</p>
    </form>
  );
}

export function WhatsAppAskSheet({ open, onClose, onSent, ...shop }: { open: boolean; onClose: () => void; onSent?: () => void; slug: string; businessName: string }) {
  const t = useStrings(askText);
  return (
    <Sheet open={open} title={t.title} onClose={onClose}>
      <p className="mb-4 text-text-2">{t.body}</p>
      <WhatsAppAskForm {...shop} onSent={onSent} />
    </Sheet>
  );
}
