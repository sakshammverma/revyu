import type { Metadata } from "next";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { FinalCTA } from "@/components/marketing/FinalCTA";
import { PageHero } from "@/components/marketing/PageHero";
import { PEOPLE } from "@/lib/marketing/people";
import { ShopCheck } from "@/components/marketing/ShopCheck";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/get-on-google",
  title: "How to put your shop on Google, free | Revyu",
  description: "Five steps to add your shop to Google Maps and Search yourself, free. What to write, which photos to add and how Google verifies you.",
});

// Checked against Google's own help pages (business/answer/2911778 and 7107242) on 2026-12-27.
const STEPS = [
  { title: "See if your shop is already there", body: "Someone may have added it. Search your shop’s name and area below. If you find it, open it in Google Maps and tap “Claim this business”." },
  { title: "If not, add it", body: "Open Google’s own page on your phone, sign in with your Gmail, and tap “Add your business to Google”.", link: { href: "https://business.google.com/add", label: "Open business.google.com/add" } },
  { title: "Write the name as it is on your board", body: "Only the name. Adding words like “best” or your area to the name is against Google’s rules and can get the listing suspended. Then choose the closest business type, and add your address and phone." },
  { title: "Let Google verify you", body: "Google may ask for a phone code, an email, a video or a postcard. It can take up to 5 working days. Never share the code with anyone, not even with us." },
  { title: "Add timings and 5 photos", body: "Shop front, inside, what you sell, your team, your price board. Now a new customer knows what to expect." },
];

export default function GetOnGooglePage() {
  return (
    <MarketingPage>
      <PageHero
        title="Put your shop on Google. It is free."
        lead="People nearby search there for what you sell. Five steps, on your own phone. Google does not charge for a listing, so do not pay anyone to “register” you."
        tone="leaf"
        person={PEOPLE.pin}
        personAlt="A grocery shop owner hugging a giant yellow map pin"
      />
      <section aria-label="Steps" className="bg-sheet">
        <ol className="mx-auto max-w-[900px] px-5 py-10 sm:px-10 sm:py-16">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-5 border-b border-line py-8 last:border-0 sm:gap-8">
              <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent font-display text-2xl text-white">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-2xl leading-tight text-ink">{s.title}</h2>
                <p className="mt-2 text-lg leading-relaxed text-text-2">{s.body}</p>
                {i === 0 && <ShopCheck className="mt-4" />}
                {s.link && (
                  <a href={s.link.href} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 min-h-[52px] max-w-full px-4! sm:px-6!">{s.link.label}</a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <FinalCTA title="Listed? Now help your shop grow." sub="One QR on your counter lets customers tell others about you. Free for 15 days." />
    </MarketingPage>
  );
}
