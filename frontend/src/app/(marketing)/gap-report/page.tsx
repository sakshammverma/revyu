import type { Metadata } from "next";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { GapReportTool } from "@/components/marketing/GapReportTool";
import { PageHero } from "@/components/marketing/PageHero";
import { PEOPLE } from "@/lib/marketing/people";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/gap-report",
  title: "Free Google check for your shop | Revyu",
  description: "See what is missing on your Google listing and how many reviews nearby shops have. Free, no login.",
});

export default function GapReportPage() {
  return (
    <MarketingPage>
      <PageHero
        title="How does your shop look on Google?"
        lead="See your shop the way a new customer does, and what you can fix today to get more of them. Free, no login."
        tone="sun"
        person={PEOPLE.shrug}
        personAlt="A fruit seller shrugging, a mango in each hand"
      />
      <div className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-8">
        <GapReportTool />
      </div>
    </MarketingPage>
  );
}
