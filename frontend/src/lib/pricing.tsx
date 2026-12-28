"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { API_BASE } from "@/lib/api-base";
import { formatMoney } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";

/** GET /api/pricing: the plans for the visitor's market (display only). */
export interface PublicPricing {
  country_code: string;
  currency_code: string;
  locale: string;
  /** `regular_minor` is there only while a launch offer runs in this market. */
  plans: { code: string; amount_minor: number; regular_minor?: number }[];
  annual_saving_minor: number;
}

export interface PricingView {
  loading: boolean;
  /** False if the price could not be loaded; callers should hide the price, not guess one. */
  ready: boolean;
  country: string | null;
  currency: string | null;
  locale: string | null;
  monthlyMinor: number | null;
  annualMinor: number | null;
  /** Formatted in the visitor's currency and locale, or null while loading. */
  monthly: string | null;
  annual: string | null;
  annualPerMonth: string | null;
  saving: string | null;
  /** The launch offer on the monthly plan: the regular price and the whole-number discount. Null when there is none. */
  offer: { regular: string; percent: number } | null;
  money: (amountMinor: number) => string;
  /** The visitor's own display choice. Never decides what is charged. */
  setCountry: (code: string | null) => void;
  /** Fetch the price again after a failed load. */
  retry: () => void;
}

const PricingContext = createContext<PricingView | null>(null);

/**
 * `initial` is the launch market's price, rendered on the server so the number is there at first paint.
 * It stands only until the visitor's own market has loaded, and is dropped if that fails: a visitor
 * abroad must never be left looking at another country's price.
 */
export function PricingProvider({ children, initial = null }: { children: React.ReactNode; initial?: PublicPricing | null }) {
  const [picked, setPicked] = useState<string | null>(null);
  const { data: loaded, loading, reload } = useAsync<PublicPricing | null>(async () => {
    // Runs in the browser only. A ?country=XX in the page URL previews that market.
    const country = picked ?? new URLSearchParams(window.location.search).get("country");
    const res = await fetch(`${API_BASE}/api/pricing${country ? `?country=${encodeURIComponent(country)}` : ""}`);
    return res.ok ? ((await res.json()) as PublicPricing) : null;
  }, [picked]);

  const data = loaded ?? (loading && !picked ? initial : null);

  const setCountry = useCallback((code: string | null) => setPicked(code), []);

  const view = useMemo<PricingView>(() => {
    const monthlyMinor = data?.plans.find((p) => p.code === "monthly")?.amount_minor ?? null;
    const regularMinor = data?.plans.find((p) => p.code === "monthly")?.regular_minor ?? null;
    const annualMinor = data?.plans.find((p) => p.code === "annual")?.amount_minor ?? null;
    const currency = data?.currency_code ?? null;
    const locale = data?.locale ?? null;
    const money = (amountMinor: number) => formatMoney(amountMinor, currency ?? "USD", locale ?? undefined);
    return {
      loading: loading && !data,
      ready: !!data && monthlyMinor !== null,
      country: data?.country_code ?? null,
      currency,
      locale,
      monthlyMinor,
      annualMinor,
      monthly: monthlyMinor !== null ? money(monthlyMinor) : null,
      annual: annualMinor !== null ? money(annualMinor) : null,
      annualPerMonth: annualMinor !== null ? money(wholeUnits(annualMinor / 12, currency)) : null,
      saving: data && data.annual_saving_minor > 0 ? money(data.annual_saving_minor) : null,
      offer: regularMinor && monthlyMinor ? { regular: money(regularMinor), percent: Math.floor(((regularMinor - monthlyMinor) / regularMinor) * 100 + 0.1) } : null,
      money,
      setCountry,
      retry: reload,
    };
    // reload is recreated each render; including it would rebuild the view every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, loading, setCountry]);

  return <PricingContext.Provider value={view}>{children}</PricingContext.Provider>;
}

/** "About 375 a month": a yearly price split by twelve is an approximation, so paise would be false precision. */
function wholeUnits(minor: number, currency: string | null): number {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency: currency ?? "USD" }).resolvedOptions().maximumFractionDigits ?? 2;
  const unit = 10 ** digits;
  return Math.round(minor / unit) * unit;
}

const EMPTY: PricingView = {
  loading: true,
  ready: false,
  country: null,
  currency: null,
  locale: null,
  monthlyMinor: null,
  annualMinor: null,
  monthly: null,
  annual: null,
  annualPerMonth: null,
  saving: null,
  offer: null,
  money: (n) => String(n),
  setCountry: () => {},
  retry: () => {},
};

/**
 * A plan's headline price with its unit ("/ month"). If the price can't be loaded it says so and
 * offers a retry, instead of placeholder words sitting where the number should be.
 */
export function PlanPrice({ plan, unit, dark = false }: { plan: "monthly" | "annual"; unit: string; dark?: boolean }) {
  const p = usePricing();
  if (!p.loading && !p[plan]) {
    return (
      <p role="status" className={`text-sm ${dark ? "text-text-on-dark" : "text-text-2"}`}>
        We couldn&rsquo;t load the price.{" "}
        <button type="button" onClick={p.retry} className={`font-semibold underline underline-offset-2 cursor-pointer ${dark ? "text-white" : "text-accent"}`}>
          Try again
        </button>
      </p>
    );
  }
  return (
    <>
      <span className={`font-display text-5xl sm:text-7xl leading-none ${dark ? "text-mint" : "text-ink"}`}><Price plan={plan} /></span>
      <span className={`whitespace-nowrap text-base font-medium ${dark ? "text-text-on-dark" : "text-text-2"}`}>{unit}</span>
    </>
  );
}

/** The regular price, struck through, while the launch offer runs. Renders nothing in a market without one. */
export function RegularPrice({ label = "Regular price", className = "" }: { label?: string; className?: string }) {
  const { offer } = usePricing();
  if (!offer) return null;
  return (
    <s className={`whitespace-nowrap decoration-[0.09em] ${className}`}>
      <span className="sr-only">{label} </span>
      {offer.regular}
    </s>
  );
}

/** "50% off", in a loud tag. `text` lets a page put it in its own language ({n} is the number); a string, so server pages can pass it. */
export function OfferTag({ text = "{n}% off", className = "" }: { text?: string; className?: string }) {
  const { offer } = usePricing();
  if (!offer) return null;
  return <span className={`inline-block whitespace-nowrap rounded-lg bg-rani px-3 py-1 font-display font-extrabold leading-none text-white ${className}`}>{text.replace("{n}", String(offer.percent))}</span>;
}

/** Outside a provider (e.g. a page rendered without the marketing layout) this stays "loading". */
export const usePricing = (): PricingView => useContext(PricingContext) ?? EMPTY;

// Words that read naturally in the sentence if the price could not be loaded; never a "-" or a guess.
const DEFAULT_FALLBACK: Record<"monthly" | "annual" | "annualPerMonth" | "saving", string> = {
  monthly: "one flat price",
  annual: "one yearly price",
  annualPerMonth: "a lower monthly rate",
  saving: "",
};

/** Renders children unless pricing loaded and has no value for `plan` (e.g. no annual saving), so "Save - a year" can't appear. */
export function IfPriced({ plan, children }: { plan: "monthly" | "annual" | "annualPerMonth" | "saving"; children: React.ReactNode }) {
  const p = usePricing();
  if (!p.loading && !p[plan]) return null;
  return <>{children}</>;
}

/** Inline price for copy: `<Price plan="monthly" />`. Reserves its width until loaded so text doesn't jump. */
export function Price({
  plan,
  suffix,
  fallback,
}: {
  plan: "monthly" | "annual" | "annualPerMonth" | "saving";
  /** Text that belongs to the price ("/month, flat"); dropped with it so a failed load never shows "-/month". */
  suffix?: string;
  /** Shown instead of price + suffix if the price could not be loaded. */
  fallback?: React.ReactNode;
}) {
  const p = usePricing();
  const text = p[plan];
  if (text) return <>{text}{suffix}</>;
  // load failed: no price rather than a guessed one
  if (!p.loading) return <>{fallback !== undefined ? fallback : suffix ? null : DEFAULT_FALLBACK[plan]}</>;
  return <span aria-hidden className="inline-block w-[6ch] animate-pulse rounded bg-line align-middle">&nbsp;</span>;
}

/** One line under a price that says what the struck-through figure is. */
export function OfferNote({ className = "mt-2 text-text-2" }: { className?: string }) {
  const { offer } = usePricing();
  if (!offer) return null;
  return <p className={className}>Launch offer. The regular price is {offer.regular} a month.</p>;
}
