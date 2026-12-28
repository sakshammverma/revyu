"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { hubStrings, menuTitle } from "@/lib/flow/hubStrings";
import type { FlowLang } from "@/lib/flow/strings";
import { beacon, formatMoney, type MenuItemData, type MenuPayload } from "@/lib/hub/api";

const DIET_COLOR: Record<string, string> = {
  veg: "#449127",
  non_veg: "#c62445",
  vegan: "#2f7a16",
  egg: "#b7791f",
};

export function PriceText({ item, lang = "en" }: { item: MenuItemData; lang?: FlowLang }) {
  if (item.price_on_request || item.amount_minor === null)
    return <span className="text-sm text-text-2">{hubStrings(lang).priceOnRequest}</span>;
  return (
    <span className="text-[1.0625rem] font-bold text-ink whitespace-nowrap">
      {item.price_prefix ? `${item.price_prefix} ` : ""}
      {formatMoney(item.amount_minor, item.currency_code)}
    </span>
  );
}

export function MenuView({ data, lang = "en" }: { data: MenuPayload; lang?: FlowLang }) {
  const t = hubStrings(lang);
  const cats = useMemo(() => (data.categories ?? []).filter((c) => c.items.length), [data.categories]);
  const [active, setActive] = useState(cats[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<MenuItemData | null>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const total = cats.reduce((n, c) => n + c.items.length, 0);

  useEffect(() => {
    beacon(data.outlet.id, "menu_viewed");
  }, [data.outlet.id]);

  useEffect(() => {
    if (query) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.getAttribute("data-cat") ?? "");
      },
      { rootMargin: "-120px 0px -65% 0px" }
    );
    Object.values(refs.current).forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [cats, query]);

  const q = query.trim().toLowerCase();
  const shown = q
    ? cats
        .map((c) => ({
          ...c,
          items: c.items.filter((i) => (i.name + " " + (i.description ?? "")).toLowerCase().includes(q)),
        }))
        .filter((c) => c.items.length)
    : cats;

  if (!cats.length)
    return (
      <p className="rounded-[20px] bg-white p-6 text-lg font-semibold text-center">{t.nothingListed}</p>
    );

  return (
    <div className="flex flex-col gap-3">
      {total > 12 && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={data.label ? t.searchIn(menuTitle(t, data.label)) : t.search}
          aria-label={t.search}
          className="w-full rounded-xl border border-line-strong bg-white px-4 py-3 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
        />
      )}
      {!q && cats.length > 1 && (
        <div className="sticky top-[92px] z-10 -mx-4 -mt-1 px-4 py-2.5 sm:top-[106px] bg-sun overflow-x-auto flex gap-2 no-scrollbar">
          {cats.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => refs.current[c.id]?.scrollIntoView({ behavior: "smooth", block: "start" })}
              aria-current={active === c.id}
              className={`shrink-0 min-h-[44px] px-4 rounded-full text-base font-semibold border-2 transition-colors ${
                active === c.id
                  ? "bg-night text-white border-night"
                  : "bg-white text-ink border-white"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {shown.map((c) => (
        <section
          key={c.id}
          data-cat={c.id}
          ref={(el) => {
            refs.current[c.id] = el;
          }}
          className="scroll-mt-40"
        >
          <h2 className="mb-2 font-display text-2xl font-extrabold! text-ink">{c.name}</h2>
          <ul className="overflow-hidden rounded-[20px] bg-white divide-y divide-line">
            {c.items.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className={`w-full text-left p-4 flex gap-3 items-start min-h-[72px] ${i.available ? "" : "opacity-55"}`}
                >
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg font-semibold leading-tight text-ink">{i.name}</span>
                      {i.dietary.map((d) => (
                        <span
                          key={d}
                          title={t.diet[d]}
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ background: DIET_COLOR[d] }}
                        />
                      ))}
                    </span>
                    {i.description && (
                      <span className="block text-sm text-text-2 mt-0.5 line-clamp-2">{i.description}</span>
                    )}
                    <span className="flex items-center gap-2 mt-1.5">
                      <PriceText item={i} lang={lang} />
                      {i.duration_min && <span className="text-xs text-text-2">· {t.minutes(i.duration_min)}</span>}
                      {!i.available && <span className="text-xs font-semibold text-text-2">· {t.itemUnavailable}</span>}
                    </span>
                  </span>
                  {i.photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={i.photo_url}
                      alt=""
                      loading="lazy"
                      width={72}
                      height={72}
                      className="w-[72px] h-[72px] rounded-lg object-cover shrink-0 bg-bg"
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {q && !shown.length && <p className="text-sm text-text-2 text-center py-6">{t.noMatches}</p>}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={open.name}
        >
          <button type="button" aria-label={t.close} className="absolute inset-0 bg-black/40" onClick={() => setOpen(null)} />
          <div className="relative w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-5 max-h-[85vh] overflow-y-auto">
            {open.photo_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={open.photo_url} alt="" className="w-full h-52 object-cover rounded-xl mb-4" />
            )}
            <h3 className="font-display text-xl text-ink">{open.name}</h3>
            <div className="mt-1">
              <PriceText item={open} lang={lang} />
            </div>
            {open.description && <p className="text-sm text-text-2 mt-3 leading-relaxed">{open.description}</p>}
            <button type="button" onClick={() => setOpen(null)} className="btn-pill-light w-full min-h-[48px] mt-5">
              {t.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
