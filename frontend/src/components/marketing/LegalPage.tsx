import { MarketingPage } from "@/components/chrome/MarketingPage";
import { Section } from "@/components/chrome/Grid";
import { PageHero } from "@/components/marketing/PageHero";

export function LegalPage({
  title,
  subtitle = "Standard merchant terms & conditions",
  updated,
  children,
}: {
  title: string;
  subtitle?: string;
  /** "Last updated" date shown under the subtitle. */
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <MarketingPage>
      <PageHero
        title={title}
        lead={
          <>
            {subtitle}
            {updated ? <span className="mt-1 block text-sm text-white/80">Last updated: {updated}</span> : null}
          </>
        }
      />

      <Section className="pt-8 pb-20 sm:pt-12">
        <div className="v2-sheet p-6 sm:p-10 lg:p-12 max-w-3xl mx-auto">
          <div className="flex flex-col gap-4 text-sm sm:text-base text-text-2 leading-relaxed [&_h2]:font-serif [&_h2]:font-bold [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:leading-snug [&_h2]:tracking-tight [&_h2]:text-ink [&_h2]:mt-6 [&_h2]:-mb-1 [&_h2:first-child]:mt-0 [&_p]:leading-relaxed [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5 [&_li]:list-disc [&_li::marker]:text-text-muted [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-ink [&_strong]:text-ink">
            {children}
          </div>
        </div>
      </Section>
    </MarketingPage>
  );
}
