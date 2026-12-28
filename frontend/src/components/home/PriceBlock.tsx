"use client";

import Link from "next/link";
import { useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { HOME, type HomeLang } from "@/lib/i18n/home";
import { OfferTag, RegularPrice, usePricing } from "@/lib/pricing";

const LAUNCH_MONTHLY_MINOR = 49_900;

/** The price, everything in it, and the owner's own arithmetic. No projection of any kind (03-COMPLIANCE.md). */
export function PriceBlock({ lang }: { lang: HomeLang }) {
  const t = HOME[lang].price;
  const p = usePricing();
  const [bill, setBill] = useState(500);
  if (!p.loading && !p.ready) return null; // never guess a price

  // The slider runs in rupees and is scaled for other markets by the ratio of the monthly prices.
  const monthly = p.monthlyMinor ?? LAUNCH_MONTHLY_MINOR;
  const scale = monthly / LAUNCH_MONTHLY_MINOR;
  const digits = new Intl.NumberFormat(p.locale ?? "en-IN", { style: "currency", currency: p.currency ?? "INR" }).resolvedOptions().maximumFractionDigits ?? 2;
  const unit = 10 ** digits;
  const mine = Math.max(1, Math.round(bill * scale));
  const needed = Math.max(1, Math.ceil((p.annualMinor ?? monthly * 9) / unit / mine));
  const perDay = p.ready ? p.money(Math.ceil(monthly / 30 / unit) * unit) : "…";

  return (
    <section id="price" aria-labelledby="price-title" className="bg-sheet">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-10 sm:py-24">
        <h2 id="price-title" className="poster lg:text-[clamp(3rem,5.6vw,5.4rem)]!">{t.title}</h2>
        <div className="mt-8 grid overflow-hidden rounded-[28px] border-[5px] border-[#07301f] sm:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="bg-sun p-6 text-ink sm:p-10">
            {p.offer && (
              <p className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <RegularPrice label={t.regular} className="font-display text-4xl font-bold sm:text-6xl" />
                <OfferTag text={t.off} className="-rotate-3 px-4! py-2! text-3xl sm:text-5xl" />
              </p>
            )}
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-[5.6rem] font-extrabold! leading-[0.8] tracking-[-0.05em]! tabular-nums sm:text-[9.5rem]">{p.monthly ?? "…"}</span>
              <span className="text-2xl font-semibold">{t.perMonth}</span>
            </p>
            {p.offer && <p className="mt-5 text-lg font-semibold">{t.offerNote(p.offer.regular)}</p>}
            <p className="mt-4 text-2xl font-bold">{t.perDay(perDay)}</p>
            {p.annual && p.saving && <p className="mt-1 text-lg">{t.yearly(p.annual, p.saving)}</p>}
            <Link href="/signup" className="mt-8 inline-flex min-h-[58px] w-full items-center justify-center rounded-xl bg-[#07301f] px-6 text-lg font-bold text-white transition-colors hover:bg-night-2 sm:w-auto sm:px-9">
              {t.cta}
            </Link>
            <p className="mt-4 max-w-md">{t.note}</p>
          </div>
          <div className="flex flex-col justify-between gap-8 p-6 sm:p-10">
            <ul className="grid gap-3.5">
              {t.list.map((x) => (
                <li key={x} className="flex items-start gap-3 text-lg leading-snug text-ink">
                  <span aria-hidden className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-white"><Icon name="check" className="h-4 w-4" /></span>
                  {x}
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-mint-50 p-5">
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="avg-bill" className="text-ink">{t.calcLabel}</label>
                <span className="font-display text-2xl tabular-nums text-ink">{p.ready ? p.money(mine * unit) : "…"}</span>
              </div>
              <input
                id="avg-bill"
                type="range"
                min="100"
                max="5000"
                step="100"
                value={bill}
                onChange={(e) => setBill(Number(e.target.value))}
                style={{ "--fill": `${((bill - 100) / 4900) * 100}%` } as React.CSSProperties}
                className="range-fill mt-1 w-full"
              />
              <p aria-live="polite" className="mt-2 font-display text-xl leading-snug text-accent-hover">{t.calc(needed)}</p>
              <p className="mt-1 text-sm text-text-2">{t.calcNote}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
