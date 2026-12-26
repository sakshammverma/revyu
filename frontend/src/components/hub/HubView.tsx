"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { hubStrings, moduleBlurb, moduleLabel } from "@/lib/flow/hubStrings";
import { flowStrings, LANG_NAMES, rememberFlowLanguage, type FlowLang } from "@/lib/flow/strings";
import { beacon, type HubPayload } from "@/lib/hub/api";

// Tiles are equal in size and weight, and none of the copy refers to another
// module (FR-80, CR-6.2).
export function HubView({
  slug,
  hub,
  quiet = false,
  initialLang = "en",
  languages,
}: {
  slug: string;
  hub: HubPayload;
  quiet?: boolean;
  /** Decided on the server from the customer's saved choice, the outlet and the phone. */
  initialLang?: FlowLang;
  /** Languages the customer may switch between; one entry hides the switch. */
  languages?: FlowLang[];
}) {
  const { outlet, profile, open_now, modules } = hub;
  // The same choice as the review flow: switching here carries into it, and back.
  const [lang, setLangState] = useState<FlowLang>(initialLang);
  const t = hubStrings(lang);
  const otherLangs = (languages ?? []).filter((l) => l !== lang);
  function setLang(next: FlowLang) {
    setLangState(next);
    rememberFlowLanguage(next);
  }

  useEffect(() => {
    if (!quiet) beacon(outlet.id, "hub_viewed", { modules: modules.map((m) => m.key) });
  }, [outlet.id, modules, quiet]);

  return (
    <main lang={lang} className="flex flex-col gap-4">
      {otherLangs.length > 0 && (
        <div className="flex justify-end -mb-2">
          {otherLangs.map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              onClick={() => setLang(l)}
              aria-label={flowStrings(l).switchTo(LANG_NAMES[l])}
              className="min-h-[44px] flex items-center cursor-pointer [-webkit-tap-highlight-color:transparent] focus-visible:outline-none group"
            >
              <span className="rounded-full border border-line-strong bg-white px-3 py-1.5 text-xs font-semibold text-ink transition-colors group-hover:border-accent/60 group-active:bg-accent-50 group-focus-visible:ring-2 group-focus-visible:ring-accent">
                {LANG_NAMES[l]}
              </span>
            </button>
          ))}
        </div>
      )}
      <header className="night-surface overflow-hidden rounded-[var(--r-sheet)]">
        {profile?.cover_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.cover_image_url} alt="" className="h-32 w-full object-cover" loading="eager" />
        )}
        <div className="flex items-center gap-4 px-5 py-5">
          {outlet.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={outlet.logo_url} alt="" className="h-14 w-14 rounded-xl border border-line bg-bg object-contain" />
          ) : (
            <span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-mint font-display text-2xl text-accent">
              {outlet.name.trim().charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <h1 className="font-display text-[1.75rem] leading-tight text-white line-clamp-2">{outlet.name}</h1>
            {(profile?.tagline || profile?.locality) && (
              <p className="mt-0.5 text-[15px] text-white/85 line-clamp-2">{profile?.tagline || profile?.locality}</p>
            )}
            {open_now && (
              <p className={`mt-1 text-sm font-semibold ${open_now.open ? "text-gold" : "text-white/85"}`}>
                {open_now.open ? (open_now.until ? t.openUntil(open_now.until) : t.openNow) : t.closedNow}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Equal rows, equal weight: no module is pushed over another (FR-80). */}
      <ul className="flex flex-col gap-3">
        {modules.map((m) => (
          <li key={m.key}>
            <Link
              href={m.key === "review" ? `/r/${slug}/review?from=hub` : `/r/${slug}/${m.route}`}
              onClick={(e) => {
                if (quiet) e.preventDefault();
                else beacon(outlet.id, "module_selected", { module: m.key });
              }}
              className="v2-sheet flex min-h-[84px] items-center gap-4 p-4 transition-colors hover:bg-mint-50 active:bg-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mint text-accent">
                <Icon name={m.icon} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg leading-tight text-ink">{moduleLabel(t, m.key, m.label)}</span>
                <span className="mt-0.5 block text-sm leading-snug text-text-2">{moduleBlurb(t, m.key, m.blurb)}</span>
              </span>
              <span aria-hidden className="text-xl text-text-muted">›</span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-2 text-center text-xs text-text-muted">{t.poweredBy}</p>
    </main>
  );
}
