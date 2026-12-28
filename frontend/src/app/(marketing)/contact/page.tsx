import type { Metadata } from "next";
import Link from "next/link";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { PageHero } from "@/components/marketing/PageHero";
import { PEOPLE } from "@/lib/marketing/people";
import { BUSINESS, businessMailto, businessTelHref } from "@/lib/business";
import { supportWhatsAppHref } from "@/lib/support";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/contact",
  title: "Contact | Revyu",
  description: "Ask us about setup, billing, your QR code or a complaint. We reply within one business day.",
});

const LINK = "font-semibold text-accent-hover underline underline-offset-4";

export default function ContactPage() {
  const tel = businessTelHref();
  const whatsApp = supportWhatsAppHref("Hi Revyu, I have a question.");
  return (
    <MarketingPage>
      <PageHero tone="sky" person={PEOPLE.chai} personAlt="A medical store owner sitting with a glass of chai, looking at her phone" title="Talk to us." lead="Ask in Hindi or English. A person replies within one business day.">
        <div className="flex flex-wrap gap-3">
          <a href={businessMailto} className="inline-flex min-h-[58px] items-center justify-center rounded-2xl bg-[#07301f] px-7 text-lg font-bold text-white hover:bg-night-2">{BUSINESS.email}</a>
          {whatsApp && <a href={whatsApp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[58px] items-center justify-center rounded-2xl bg-[#07301f] px-7 text-lg font-bold text-white hover:bg-night-2">WhatsApp</a>}
          {BUSINESS.phone && tel ? <a href={tel} className="inline-flex min-h-[58px] items-center justify-center rounded-2xl bg-[#07301f] px-7 text-lg font-bold text-white hover:bg-night-2">{BUSINESS.phone}</a> : null}
        </div>
      </PageHero>
      <div className="mx-auto grid max-w-[1000px] gap-10 px-5 py-14 text-lg leading-relaxed text-text-2 sm:px-10 sm:py-20 md:grid-cols-2">
        <section>
          <h2 className="font-display text-xl text-ink">Already a customer?</h2>
          <p className="mt-2">
            <Link href="/app/login" className={LINK}>Log in</Link> and use Help in the menu, so that we know which shop you are.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl text-ink">Who runs Revyu</h2>
          <p className="mt-2">{BUSINESS.operatorName}, {BUSINESS.entityType}, {BUSINESS.country}.{BUSINESS.address ? ` ${BUSINESS.address}` : ""}</p>
        </section>
        <section className="md:col-span-2">
          <h2 className="font-display text-xl text-ink">Grievance Officer</h2>
          <p className="mt-2">
            For complaints about the service or your personal data (IT Rules 2021 and DPDP Act 2023), write to {BUSINESS.grievanceOfficer.name} at{" "}
            <a href={`mailto:${BUSINESS.grievanceOfficer.email}`} className={LINK}>{BUSINESS.grievanceOfficer.email}</a>. We acknowledge complaints
            within {BUSINESS.grievanceOfficer.acknowledgeWithin} and aim to resolve them within {BUSINESS.grievanceOfficer.resolveWithin}.
          </p>
        </section>
      </div>
    </MarketingPage>
  );
}
