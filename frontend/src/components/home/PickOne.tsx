"use client";

import Image from "next/image";
import { useState } from "react";

import { ShopCheck } from "@/components/marketing/ShopCheck";
import { Icon } from "@/components/hub/Icons";
import { HOME, type HomeLang } from "@/lib/i18n/home";

const SURVEY = "https://www.brightlocal.com/research/local-consumer-review-survey/";
const STAR = "M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z";

function Stars({ value }: { value: number }) {
  const row = (cls: string) => (
    <span className={`flex w-max ${cls}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="currentColor"><path d={STAR} /></svg>
      ))}
    </span>
  );
  return (
    <span aria-hidden className="relative inline-block">
      {row("text-line-strong")}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>{row("text-star")}</span>
    </span>
  );
}

const SHOPS = [
  { key: "a", name: "Gupta Mithai", rating: 3.9, reviews: 7, full: false },
  { key: "b", name: "Sharma Sweets", rating: 4.6, reviews: 128, full: true },
] as const;

/**
 * The owner makes their own customer's choice before we say anything: a listing with nothing on it
 * against a complete one. Then the same question is turned on their shop. Both shops are invented.
 */
export function PickOne({ lang }: { lang: HomeLang }) {
  const t = HOME[lang].pick;
  const [picked, setPicked] = useState<"a" | "b" | null>(null);
  return (
    <section aria-labelledby="pick-title" className="bg-jamun text-white">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-10 sm:py-24">
        <h2 id="pick-title" className="poster mx-auto max-w-[14ch] text-center text-white lg:text-[clamp(3rem,5.6vw,5.4rem)]!">{t.title}</h2>
        <div className="mt-10 grid gap-4 [perspective:1400px] sm:mt-14 sm:gap-8 md:grid-cols-2">
          {SHOPS.map((s) => {
            const on = picked === s.key;
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked(s.key)}
                className={`pick-card group flex cursor-pointer flex-col rounded-[26px] border-[5px] bg-sheet p-4 text-left text-ink sm:p-7 ${
                  on ? "border-sun" : "border-transparent hover:border-sun/70"
                } ${picked && !on ? "is-out" : ""}`}
                data-side={s.key}
              >
                <span className="flex w-full items-start justify-between gap-4">
                  <span className="min-w-0">
                    <span className="block font-display text-2xl text-ink sm:text-[1.75rem]">{s.name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 text-ink">
                      <span className="font-semibold tabular-nums">{s.rating}</span>
                      <Stars value={s.rating} />
                      <span className="text-text-2">{t.reviews(s.reviews)}</span>
                    </span>
                    <span className="mt-1 block text-text-2">
                      <span className={s.full ? "font-semibold text-success-strong" : ""}>{s.full ? t.open : t.unknown}</span> · {t.away}
                    </span>
                  </span>
                  <span aria-hidden className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-accent bg-accent text-white" : "border-line-strong"}`}>
                    {on && <Icon name="check" className="h-5 w-5" />}
                  </span>
                </span>
                <span className="mt-4 grid w-full grid-cols-3 gap-1.5 overflow-hidden rounded-xl">
                  {s.full ? (
                    ["shop-1", "shop-2", "shop-3"].map((f) => (
                      <Image key={f} src={`/film/${f}.webp`} alt="" width={260} height={200} className="aspect-[4/3] w-full object-cover" />
                    ))
                  ) : (
                    <span className="col-span-3 flex aspect-[4/1] items-center justify-center bg-bg text-text-2">{t.noPhotos}</span>
                  )}
                </span>
                <span className="mt-4 inline-flex font-semibold text-accent-hover">{t.choose}</span>
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mx-auto mt-8 min-h-[7.5rem] max-w-2xl text-center">
          <p className="font-display text-xl leading-snug text-white sm:text-3xl">{picked === "b" ? t.resultB : picked === "a" ? t.resultA : t.fact}</p>
          {picked && <p className="mt-2 text-lg text-white">{t.fact}</p>}
          <p className="mt-2 text-sm text-white">
            <a href={SURVEY} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{t.factSource}</a>, {t.factNote}
          </p>
        </div>

        <div id="check" className="mt-8 rounded-[26px] bg-sun px-5 py-8 text-center sm:px-10 sm:py-10">
          <p className="font-display text-3xl font-extrabold! leading-[1.05] tracking-[-0.03em]! text-ink sm:text-5xl">{t.own}</p>
          <ShopCheck className="mx-auto mt-5" placeholder={t.placeholder} button={t.check} />
          <p className="mt-3 text-ink">{t.ownNote}</p>
        </div>
      </div>
    </section>
  );
}
