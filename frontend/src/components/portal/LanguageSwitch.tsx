"use client";

import { common } from "@/lib/i18n/owner/common";
import { OWNER_LANG_NAMES, OWNER_LANGS, setOwnerLang, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";

/** One tap to the other language. Shows the other language's own name, so it is readable before switching. */
export function LanguageToggle({ className = "" }: { className?: string }) {
  const lang = useOwnerLang();
  const t = useStrings(common);
  const other = lang === "en" ? "hi" : "en";
  return (
    <button
      type="button"
      onClick={() => setOwnerLang(other)}
      aria-label={t.switchLanguage}
      lang={other === "hi" ? "hi" : "en"}
      className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-full border border-line-strong bg-sheet text-xs font-semibold text-ink hover:bg-paper-subtle active:scale-[0.97] transition-transform cursor-pointer ${className}`}
    >
      <span aria-hidden className="w-5 h-5 rounded-full bg-accent-50 text-accent-hover text-[11px] leading-5 text-center font-bold">
        {other === "hi" ? "अ" : "A"}
      </span>
      {OWNER_LANG_NAMES[other]}
    </button>
  );
}

/** Both languages side by side, for the More page. */
export function LanguageSegmented() {
  const lang = useOwnerLang();
  const t = useStrings(common);
  return (
    <div role="radiogroup" aria-label={t.language} className="flex p-1 rounded-[var(--r-control)] bg-paper-subtle">
      {OWNER_LANGS.map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          lang={l === "hi" ? "hi" : "en"}
          onClick={() => setOwnerLang(l)}
          className={`flex-1 min-h-[40px] rounded-md text-sm font-semibold transition-colors cursor-pointer ${
            lang === l ? "bg-sheet text-ink shadow-v2-rest" : "text-text-2 hover:text-ink"
          }`}
        >
          {OWNER_LANG_NAMES[l]}
        </button>
      ))}
    </div>
  );
}
