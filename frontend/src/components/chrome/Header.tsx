"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/ui/Logo";
import type { HomeLang } from "@/lib/i18n/home";

const TEXT = {
  en: { how: "How it works", demo: "Demo", pricing: "Pricing", check: "Free Google check", login: "Owner login", start: "Start free", menu: "Menu", main: "Main", other: "हिन्दी" },
  hi: { how: "कैसे काम करता है", demo: "डेमो", pricing: "दाम", check: "फ़्री Google जाँच", login: "मालिक लॉगिन", start: "फ़्री शुरू करें", menu: "मेन्यू", main: "मुख्य मेन्यू", other: "English" },
} as const;

// Pages whose first colour needs white text over it; every other opening takes ink. Keep in step with each page's PageHero tone.
const DARK_TOP = new Set(["/pricing", "/get-on-google", "/privacy", "/terms", "/refund-policy", "/shipping-policy", "/credits"]);

/** Lies on the page's first colour; once scrolled it becomes a white bar. */
export function Header({ lang = "en" }: { lang?: HomeLang }) {
  const t = TEXT[lang];
  const nav = [
    { href: "/how-it-works", label: t.how },
    { href: "/demo", label: t.demo },
    { href: "/pricing", label: t.pricing },
    { href: "/gap-report", label: t.check },
  ];
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Any navigation closes the menu.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset UI state when the route changes
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Only the home page exists in Hindi, so only there is the switch a real choice.
  const swap = pathname === "/" || pathname === "/hi" ? { href: lang === "hi" ? "/" : "/hi", label: t.other, lang: lang === "hi" ? "en" : "hi" } : null;
  const onDark = DARK_TOP.has(pathname) && !scrolled && !open;
  const link = "font-semibold decoration-2 underline-offset-[6px] hover:underline aria-[current=page]:underline";

  return (
    <header className={`sticky top-0 z-50 w-full transition-colors duration-200 ${scrolled || open ? "border-b border-line bg-white text-ink" : `border-b border-transparent ${onDark ? "text-white" : "text-ink"}`}`}>
      <div className="mx-auto flex h-[71px] w-full max-w-[1360px] items-center justify-between gap-2 px-5 sm:gap-4 sm:px-10">
        <Link href={lang === "hi" ? "/hi" : "/"} aria-label="Revyu" className={`flex min-h-11 items-center ${scrolled || open ? "text-accent-hover" : ""}`}>
          <Logo className="font-display text-[1.35rem] gap-1.5! sm:gap-2! sm:text-[1.7rem]" markClassName="h-7 w-7 sm:h-8 sm:w-8" />
        </Link>

        <nav aria-label={t.main} className="hidden items-center gap-8 whitespace-nowrap lg:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={link}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 whitespace-nowrap sm:gap-3 lg:gap-6">
          {swap && (
            <Link href={swap.href} lang={swap.lang} hrefLang={swap.lang} className={`${link} inline-flex min-h-[44px] items-center px-2 max-[349px]:hidden`}>
              {swap.label}
            </Link>
          )}
          <Link href="/app" className={`${link} hidden lg:inline`}>{t.login}</Link>
          <Link href="/signup" className={onDark ? "inline-flex min-h-[46px] items-center justify-center rounded-[var(--r-control)] bg-gold px-3 text-[0.95rem] font-bold text-ink transition-colors hover:bg-[#ffc95c] sm:px-5 sm:text-base" : "inline-flex min-h-[46px] items-center justify-center rounded-[var(--r-control)] bg-[#07301f] px-3 text-[0.95rem] font-bold text-white transition-colors hover:bg-night-2 sm:px-5 sm:text-base"}>{t.start}</Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="-mr-2 flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg lg:hidden"
            aria-label={t.menu}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <svg aria-hidden className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d={open ? "M6 18L18 6M6 6l12 12" : "M4 7h16M4 12h16M4 17h16"} />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label={t.main} className="flex flex-col border-t border-line bg-white px-5 pb-6 lg:hidden">
          {[...nav, { href: "/app", label: t.login }].map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="border-b border-line py-4 font-display text-xl text-ink">
              {item.label}
            </Link>
          ))}
          {swap && (
            <Link href={swap.href} lang={swap.lang} hrefLang={swap.lang} className="border-b border-line py-4 font-display text-xl text-ink min-[350px]:hidden">{swap.label}</Link>
          )}
        </nav>
      )}
    </header>
  );
}
