import type { Metadata } from "next";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { Icon } from "@/components/hub/Icons";
import { FinalCTA } from "@/components/marketing/FinalCTA";
import { PageHero } from "@/components/marketing/PageHero";
import { PEOPLE } from "@/lib/marketing/people";
import { SameAtEveryStar } from "@/components/marketing/SameAtEveryStar";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/compliance",
  title: "How we keep reviews honest | Revyu",
  description: "The six rules Revyu is built on, so that asking for reviews never puts your Google listing at risk.",
});

const RULES = [
  { icon: "pencil", title: "No ready-made reviews", body: "We keep no stock of review text. Every draft is made only from what that customer tapped." },
  { icon: "check", title: "The customer has the last word", body: "The draft opens in a box they can change or clear. They post it from their own account." },
  { icon: "badge", title: "Nobody is filtered", body: "The Google button is there at one star and at five. We never send only happy people to Google." },
  { icon: "phone", title: "Their phone, nobody watching", body: "The QR is printed. No tablet at the counter, and staff never stand over a customer." },
  { icon: "gift", title: "No gift for a review", body: "Not a discount, not a point, not a sweet. Google forbids it at any rating." },
  { icon: "heart", title: "Rewards are only for visits", body: "The rewards card counts visits. It does not know, and never asks, who wrote a review." },
];

const NEVER = ["a number of reviews", "a better rating", "a position on Google", "posting for your customer"];

export default function CompliancePage() {
  return (
    <MarketingPage>
      <PageHero
        title="Built to keep your Google listing safe."
        lead="If a review tool breaks Google’s rules, Google acts against your shop, not the tool. So we built the rules into the product."
        tone="firozi"
        person={PEOPLE.salon}
        personAlt="A barber with his arms crossed, holding scissors and a comb"
      />
      <section aria-label="Our rules" className="mx-auto max-w-[1200px] px-5 py-14 sm:px-10 sm:py-20">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RULES.map((r) => (
            <li key={r.title} className="v2-sheet p-6 sm:p-7">
              <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-accent-hover"><Icon name={r.icon} className="h-6 w-6" /></span>
              <h2 className="mt-4 font-display text-xl text-ink sm:text-2xl">{r.title}</h2>
              <p className="mt-2 text-lg leading-relaxed text-text-2">{r.body}</p>
            </li>
          ))}
        </ul>
      </section>
      <SameAtEveryStar />
      <section aria-labelledby="never-title" className="night-surface">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-14 sm:px-10 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="never-title" className="heading-h2 text-white!">What we will never promise you</h2>
            <p className="mt-3 text-lg text-white/85">Nobody can promise these honestly. If someone does, ask them how.</p>
          </div>
          <ul className="divide-y divide-white/15">
            {NEVER.map((x) => (
              <li key={x} className="py-4 font-display text-2xl text-white first-letter:uppercase">{x}</li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCTA />
    </MarketingPage>
  );
}
