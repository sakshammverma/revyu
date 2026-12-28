"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { LangSwitch, ShopFront } from "@/components/flow/Frame";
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
    <main lang={lang} className="flex flex-1 flex-col">
      <ShopFront
        name={outlet.name}
        logo={outlet.logo_url}
        right={otherLangs.length > 0 && otherLangs.map((l) => (
          <LangSwitch key={l} code={l} name={LANG_NAMES[l]} label={flowStrings(l).switchTo(LANG_NAMES[l])} onPick={() => setLang(l)} />
        ))}
      />
      {profile?.cover_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profile.cover_image_url} alt="" className="mt-4 h-40 w-full rounded-[20px] object-cover sm:h-52" loading="eager" />
      )}
      <div className="py-6 sm:py-9">
        <h1 className="poster text-[clamp(2.6rem,14vw,4.6rem)]!">{t.welcome}</h1>
        {(profile?.tagline || profile?.locality) && (
          <p className="mt-2 text-lg font-semibold leading-snug line-clamp-2">{profile?.tagline || profile?.locality}</p>
        )}
        {open_now && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 font-semibold">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${open_now.open ? "bg-leaf" : "bg-text-muted"}`} />
            {open_now.open ? (open_now.until ? t.openUntil(open_now.until) : t.openNow) : t.closedNow}
          </p>
        )}
      </div>

      {/* Equal rows, equal weight: no module is pushed over another (FR-80). */}
      <ul className="grid auto-rows-fr gap-3">
        {modules.map((m) => (
          <li key={m.key}>
            <Link
              href={m.key === "review" ? `/r/${slug}/review?from=hub` : `/r/${slug}/${m.route}`}
              onClick={(e) => {
                if (quiet) e.preventDefault();
                else beacon(outlet.id, "module_selected", { module: m.key });
              }}
              className="flex h-full min-h-[92px] items-center gap-4 rounded-[20px] bg-white p-4 transition-colors hover:bg-mint-50 active:bg-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-night text-white">
                <Icon name={m.icon} className="h-7 w-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[1.4rem] font-extrabold! leading-tight text-ink">{moduleLabel(t, m.key, m.label)}</span>
                <span className="mt-0.5 block text-base leading-snug text-text-2">{moduleBlurb(t, m.key, m.blurb)}</span>
              </span>
              <Icon name="arrow" className="h-6 w-6 shrink-0 text-ink" />
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-auto pt-8 text-center text-sm">{t.poweredBy}</p>
    </main>
  );
}
