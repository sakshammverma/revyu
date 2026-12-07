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

  const odd = modules.length % 2 === 1;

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
      <header className="v2-sheet border border-line overflow-hidden">
        {profile?.cover_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.cover_image_url} alt="" className="w-full h-28 object-cover" loading="eager" />
        )}
        <div className="p-5 flex items-center gap-4">
          {outlet.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={outlet.logo_url} alt="" className="w-14 h-14 rounded-xl object-contain bg-bg border border-line" />
          )}
          <div className="min-w-0">
            <h1 className="font-display text-xl leading-tight text-ink truncate">{outlet.name}</h1>
            {(profile?.tagline || profile?.locality) && (
              <p className="text-sm text-text-2 mt-0.5 line-clamp-2">{profile?.tagline || profile?.locality}</p>
            )}
            {open_now && (
              <p className={`text-xs font-semibold mt-1.5 ${open_now.open ? "text-[#2f7a16]" : "text-text-2"}`}>
                {open_now.open ? (open_now.until ? t.openUntil(open_now.until) : t.openNow) : t.closedNow}
              </p>
            )}
          </div>
        </div>
      </header>

      <ul className="grid grid-cols-2 gap-3">
        {modules.map((m, i) => (
          <li key={m.key} className={odd && i === modules.length - 1 ? "col-span-2" : ""}>
            <Link
              href={m.key === "review" ? `/r/${slug}/review?from=hub` : `/r/${slug}/${m.route}`}
              onClick={(e) => {
                if (quiet) e.preventDefault();
                else beacon(outlet.id, "module_selected", { module: m.key });
              }}
              className="v2-sheet border border-line min-h-[132px] h-full p-4 flex flex-col justify-between gap-4 transition-transform duration-150 active:scale-[0.98] hover:border-[#bfc8ca] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
            >
              <span className="w-10 h-10 rounded-xl bg-accent-50 text-accent-hover flex items-center justify-center">
                <Icon name={m.icon} />
              </span>
              <span>
                <span className="block font-semibold text-ink leading-snug">{moduleLabel(t, m.key, m.label)}</span>
                <span className="block text-xs text-text-2 mt-0.5 leading-snug">{moduleBlurb(t, m.key, m.blurb)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="text-center text-xs text-text-2 pt-2">{t.poweredBy}</p>
    </main>
  );
}
