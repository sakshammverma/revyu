import Link from "next/link";

import { Logo } from "@/components/ui/Logo";
import { BUSINESS, businessMailto } from "@/lib/business";
import type { HomeLang } from "@/lib/i18n/home";

const COLUMNS = [
  {
    title: { en: "Product", hi: "प्रोडक्ट" },
    links: [
      { href: "/how-it-works", label: { en: "How it works", hi: "कैसे काम करता है" } },
      { href: "/demo", label: { en: "Try the demo", hi: "डेमो देखें" } },
      { href: "/pricing", label: { en: "Pricing", hi: "दाम" } },
      { href: "/gap-report", label: { en: "Free Google check", hi: "फ़्री Google जाँच" } },
      { href: "/get-on-google", label: { en: "Get your shop on Google", hi: "दुकान को Google पर लाएँ" } },
    ],
  },
  {
    title: { en: "Account", hi: "अकाउंट" },
    links: [
      { href: "/signup", label: { en: "Start free", hi: "फ़्री शुरू करें" } },
      { href: "/app", label: { en: "Owner login", hi: "मालिक लॉगिन" } },
      { href: "/contact", label: { en: "Contact and support", hi: "संपर्क और मदद" } },
    ],
  },
  {
    title: { en: "Rules", hi: "नियम" },
    links: [
      { href: "/compliance", label: { en: "How we keep reviews honest", hi: "रिव्यू सच्चे कैसे रहते हैं" } },
      { href: "/privacy", label: { en: "Privacy Policy", hi: "Privacy Policy" } },
      { href: "/terms", label: { en: "Terms of Service", hi: "Terms of Service" } },
      { href: "/refund-policy", label: { en: "Refund Policy", hi: "Refund Policy" } },
      { href: "/shipping-policy", label: { en: "Shipping Policy", hi: "Shipping Policy" } },
      { href: "/credits", label: { en: "Credits", hi: "Credits" } },
    ],
  },
];

const LINE = {
  en: "Help more people find your shop, trust it and come back.",
  hi: "ज़्यादा लोग आपकी दुकान ढूँढें, भरोसा करें और लौटकर आएँ।",
};

export function Footer({ lang = "en" }: { lang?: HomeLang }) {
  return (
    <footer className="night-surface">
      <div className="mx-auto max-w-[1360px] px-5 pb-8 pt-14 sm:px-10 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Link href={lang === "hi" ? "/hi" : "/"} aria-label="Revyu" className="inline-flex text-white">
              <Logo className="font-display text-4xl" markClassName="h-10 w-10" />
            </Link>
            <p className="mt-4 max-w-xs text-xl leading-snug text-white">{LINE[lang]}</p>
            <a href={businessMailto} className="mt-4 inline-flex min-h-[44px] items-center text-white/85 underline underline-offset-4 hover:text-white">{BUSINESS.email}</a>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {COLUMNS.map((col) => (
              <div key={col.title.en}>
                <p className="font-display text-lg text-white">{col.title[lang]}</p>
                <ul className="mt-3 flex flex-col">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-flex min-h-[40px] items-center text-white/85 hover:text-white hover:underline">{l.label[lang]}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="mt-10 border-t border-white/15 pt-6 text-sm text-white/80">
          © {new Date().getFullYear()} {BUSINESS.tradingName}, operated by {BUSINESS.operatorName} ({BUSINESS.entityType}), {BUSINESS.country}. Google is a trademark of Google LLC. Revyu is not affiliated with Google.
        </p>
      </div>
    </footer>
  );
}
