import type { Metadata } from "next";
import Link from "next/link";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { Icon } from "@/components/hub/Icons";
import { CountryPicker } from "@/components/marketing/CountryPicker";
import { PageHero } from "@/components/marketing/PageHero";
import { PEOPLE } from "@/lib/marketing/people";
import { HOME } from "@/lib/i18n/home";
import { IfPriced, OfferNote, OfferTag, PlanPrice, Price, RegularPrice } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/pricing",
  title: "Pricing | Revyu",
  description: "One price for every shop, monthly or yearly. 15 days free, first payment after the trial, cancel anytime.",
});

const NOTES = [
  { title: "When do I pay?", body: "You set up UPI AutoPay or a card at signup. The first payment is after the 15 free days, and those start only when your shop is verified. Cancel before that and you pay nothing." },
  { title: "What if a payment fails?", body: "Your QR keeps working for 10 more customer reviews while you sort it out. The printed QR stays the same." },
  { title: "Is anything extra?", body: "No setup fee and no charge per review. In India you can ask us to print and deliver the kit for a small fee, or print it yourself for free." },
];

function Included({ dark = false }: { dark?: boolean }) {
  return (
    <ul className="mt-7 grid gap-3 text-lg leading-snug">
      {HOME.en.price.list.map((x) => (
        <li key={x} className="flex items-start gap-3">
          <Icon name="check" className={`mt-0.5 h-6 w-6 shrink-0 ${dark ? "text-gold" : "text-accent"}`} />
          {x}
        </li>
      ))}
    </ul>
  );
}

const BUTTON = "mt-8 inline-flex min-h-[56px] w-full items-center justify-center rounded-xl px-6 text-lg font-bold transition-colors";

export default function PricingPage() {
  return (
    <MarketingPage>
      <PageHero title="One price. Everything in it." lead="Everything to help you get more customers, increase your sales and keep people coming back. Pay by the month, or by the year and save." tone="jamun" person={PEOPLE.mobile} personAlt="A mobile repair shop owner holding up a phone and a small screwdriver" />
      <section aria-label="Plans" className="mx-auto max-w-[1120px] px-5 pb-16 pt-8 sm:px-10 sm:pb-24">
        <div className="flex justify-center"><CountryPicker /></div>
        <div className="mt-6 grid items-stretch gap-5 md:grid-cols-2">
          <div className="v2-sheet flex flex-col justify-between p-6 sm:p-10">
            <div>
              <div className="flex min-h-9 items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-ink">Monthly</h2>
                <OfferTag className="text-2xl" />
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <RegularPrice className="font-display text-3xl font-bold text-text-2 sm:text-4xl" />
                <PlanPrice plan="monthly" unit="a month" />
              </p>
              <OfferNote />
              <Included />
            </div>
            <Link href="/signup?plan=monthly" className={`${BUTTON} border-2 border-accent text-accent-hover hover:bg-mint`}>Start free for 15 days</Link>
          </div>
          <div className="night-surface flex flex-col justify-between rounded-[var(--r-card)] p-6 sm:p-10">
            <div>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-white">Yearly</h2>
                <IfPriced plan="saving">
                  <span className="rounded-full bg-gold px-3.5 py-1 font-bold text-ink">Save <Price plan="saving" /></span>
                </IfPriced>
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-2"><PlanPrice plan="annual" unit="a year" dark /></p>
              <p className="mt-2 text-white/85">About <Price plan="annualPerMonth" suffix=" a month" fallback="less each month" /></p>
              <Included dark />
            </div>
            <Link href="/signup?plan=annual" className={`${BUTTON} bg-gold text-ink hover:bg-[#ffcb5c]`}>Start free for 15 days</Link>
          </div>
        </div>
        <p className="mt-5 text-center text-text-2">You pay in the currency of your shop’s country, confirmed at signup.</p>
      </section>

      <section aria-label="About payments" className="bg-sheet">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-10 sm:py-20 md:grid-cols-3">
          {NOTES.map((n) => (
            <div key={n.title}>
              <h2 className="font-display text-xl text-ink">{n.title}</h2>
              <p className="mt-2 text-lg leading-relaxed text-text-2">{n.body}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto max-w-[1200px] px-5 pb-16 text-lg text-text-2 sm:px-10">
          Another question?{" "}
          <Link href="/contact" className="font-semibold text-accent-hover underline underline-offset-4">Ask us</Link> or read the{" "}
          <Link href="/refund-policy" className="font-semibold text-accent-hover underline underline-offset-4">refund policy</Link>.
        </p>
      </section>
    </MarketingPage>
  );
}
