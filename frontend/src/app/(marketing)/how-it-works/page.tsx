import type { Metadata } from "next";
import Link from "next/link";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { FinalCTA } from "@/components/marketing/FinalCTA";
import { FlowStory } from "@/components/marketing/FlowStory";
import { PlaygroundProvider } from "@/components/marketing/interact";
import { PageHero } from "@/components/marketing/PageHero";
import { PrintedSign } from "@/components/marketing/PrintedSign";
import { SameAtEveryStar } from "@/components/marketing/SameAtEveryStar";
import { PEOPLE } from "@/lib/marketing/people";
import { demoQr } from "@/lib/marketing/qr";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/how-it-works",
  title: "How it works | Revyu",
  description: "Sign up, print your QR and keep it where people pay. Customers tell others about you on Google, and regulars have a reason to return. No app needed.",
});

const START = [
  { title: "Sign up", body: "Pick your shop from Google and set up UPI AutoPay. Nothing is charged for 15 days." },
  { title: "We check your shop", body: "We match you with your Google listing so reviews land in the right place. Usually a few hours." },
  { title: "Print and place it", body: "Print at any shop near you, or in India have the printed kit delivered. Keep it where people pay." },
];

const PRINTS = [
  { title: "Counter stand", body: "A5, for the place where people pay" },
  { title: "Bill footer", body: "Goes home with every customer" },
  { title: "Card", body: "To hand over with a parcel" },
  { title: "Sticker", body: "For the counter, door or box" },
];

export default function HowItWorksPage() {
  const qr = demoQr();
  return (
    <PlaygroundProvider>
      <MarketingPage>
        <PageHero
          title="Ready in a day. No machine, no app."
          lead="A Google listing, a printer nearby and your phone. That is all you need to help new people find you and bring old customers back."
          tone="sun"
          person={PEOPLE.hero}
          personAlt="A sweet shop owner holding up his Revyu sign with a large QR code"
        >
          <Link href="/demo" className="inline-flex min-h-[58px] items-center justify-center rounded-2xl bg-[#07301f] px-8 text-lg font-bold text-white hover:bg-night-2">Try it as a customer</Link>
        </PageHero>

        <section aria-label="Getting started" className="bg-sheet">
          <ol className="mx-auto grid max-w-[1360px] gap-8 px-5 py-14 sm:px-10 sm:py-20 md:grid-cols-3 md:gap-10">
            {START.map((s, i) => (
              <li key={s.title}>
                <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-accent font-display text-2xl text-white">{i + 1}</span>
                <h2 className="mt-4 font-display text-2xl text-ink">{s.title}</h2>
                <p className="mt-2 text-lg leading-relaxed text-text-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <FlowStory qr={qr} />

        <section aria-labelledby="print-title" className="bg-rani text-white">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-16 sm:px-10 sm:py-24 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-24">
            <PrintedSign name="Your shop" qrPath={qr.d} qrSize={qr.size} label="QR code for the Revyu demo" className="mx-auto" />
            <div>
              <h2 id="print-title" className="heading-h1 text-white!">One QR, four places to put it.</h2>
              <ul className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                {PRINTS.map((p) => (
                  <li key={p.title} className="border-t-[3px] border-white/40 pt-3">
                    <p className="font-display text-2xl">{p.title}</p>
                    <p className="text-lg">{p.body}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-lg">The QR never changes, so what you print keeps working.</p>
            </div>
          </div>
        </section>

        <SameAtEveryStar />

        <section aria-labelledby="paste-title">
          <div className="mx-auto max-w-[960px] px-5 py-16 sm:px-10 sm:py-20">
            <h2 id="paste-title" className="heading-h2">Why do customers paste the review themselves?</h2>
            <p className="mt-4 text-lg leading-relaxed text-text-2">
              Because Google’s form cannot be filled in for anyone. Tools that say they post reviews for your customers are breaking
              Google’s rules, and your listing takes the risk. With Revyu the customer copies their own words and posts from their own account.
            </p>
            <Link href="/compliance" className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-accent-hover underline underline-offset-4">Read all our rules</Link>
          </div>
        </section>
        <FinalCTA />
      </MarketingPage>
    </PlaygroundProvider>
  );
}
