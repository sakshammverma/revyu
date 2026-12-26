import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { SkipLink } from "@/components/chrome/SkipLink";
import type { HomeLang } from "@/lib/i18n/home";

/** The chrome every public page shares. A page's first section may run up behind the header. */
export function MarketingPage({ children, lang = "en" }: { children: React.ReactNode; lang?: HomeLang }) {
  return (
    <div lang={lang} className="flex min-h-screen flex-col bg-bg text-ink">
      {/* Scroll reveals start hidden and are shown by script; without script, show everything. */}
      <noscript>
        <style>{`.rv{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <SkipLink />
      <Header lang={lang} />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <Footer lang={lang} />
    </div>
  );
}
