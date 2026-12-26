import Image from "next/image";
import Link from "next/link";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { Icon } from "@/components/hub/Icons";
import { FlowStory } from "@/components/marketing/FlowStory";
import { PlaygroundProvider } from "@/components/marketing/interact";
import { PhoneMockup } from "@/components/marketing/PhoneMockup";
import { Reveal } from "@/components/marketing/Reveal";
import { HOME, type HomeLang } from "@/lib/i18n/home";
import { demoQr } from "@/lib/marketing/qr";
import { Price } from "@/lib/pricing";
import { siteUrl } from "@/lib/seo";

import { Film } from "./Film";
import { PickOne } from "./PickOne";
import { PriceBlock } from "./PriceBlock";

const GOOGLE_HELP = "https://support.google.com/business/answer/7091";
const CTA = "inline-flex min-h-[58px] items-center justify-center rounded-xl px-7 text-lg font-bold transition-colors sm:px-9";

// No prices or ratings here: prices vary by country, and the site makes no claims about outcomes.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", name: "Revyu", url: siteUrl, logo: `${siteUrl}/icon.svg` },
    { "@type": "WebSite", name: "Revyu", url: siteUrl },
  ],
};

/**
 * One question answered per section, in the order a shop owner asks them:
 * what do I get -> is it for me -> why do I need it -> found -> trusted -> back -> how much work -> how much money -> what if -> start.
 */
export function HomePage({ lang }: { lang: HomeLang }) {
  const t = HOME[lang];
  return (
    <PlaygroundProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <MarketingPage lang={lang}>
        {/* 1. What do I get? The real product on a counter like theirs, working. */}
        <section aria-labelledby="hero-title" className="hero relative -mt-[72px] overflow-hidden">
          <Film eager wide="hero" tall="hero-tall" alt={t.hero.alt} className="hero-film" imgClassName="lg:object-[70%_60%]" />
          <div className="hero-copy">
            <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-10">
              <div className="max-w-[540px] lg:max-w-[38vw] xl:max-w-[540px]">
                <h1 id="hero-title" className="font-display text-[2.35rem] min-[380px]:text-[2.6rem] font-extrabold! leading-[1.0] tracking-[-0.028em]! text-white sm:text-6xl lg:text-[5vw] 2xl:text-[5rem]">
                  <span className="block">{t.hero.title[0]}</span>
                  <span className="mt-2 block text-gold">{t.hero.title[1]}</span>
                </h1>
                <p className="mt-4 max-w-[30rem] text-lg leading-normal text-white/90 sm:mt-5 sm:text-xl sm:leading-relaxed">{t.hero.sub}</p>
                <div className="mt-5 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap">
                  <Link href="/signup" className={`${CTA} bg-gold text-ink hover:bg-[#ffc95c]`}>{t.hero.cta}</Link>
                  <a href="#check" className={`${CTA} bg-black/25 text-white ring-2 ring-inset ring-white/70 hover:bg-black/45`}>{t.hero.second}</a>
                </div>
                <p className="mt-4 font-semibold text-white">
                  {t.hero.after} <Price plan="monthly" suffix={t.hero.perMonth} fallback={t.hero.perMonth} />
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Is it for someone like me? Two owners at their counters, and the trades by name. */}
        <section aria-labelledby="shops-title" className="overflow-hidden bg-night text-white">
          <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-14 sm:px-10 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
            <div>
              <h2 id="shops-title" className="font-display text-[2.4rem] font-extrabold! leading-[1.05] tracking-[-0.022em]! sm:text-6xl">{t.shops.title}</h2>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-display text-2xl text-gold sm:text-[1.75rem]">
                {t.shops.list.map((x) => <li key={x}>{x}</li>)}
              </ul>
              <p className="mt-7 max-w-[30rem] text-lg leading-relaxed text-white/90 sm:text-xl">{t.shops.sub}</p>
            </div>
            <div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                {(["owner-kirana", "owner-saree"] as const).map((f, i) => (
                  <Reveal key={f} order={i} className={i === 1 ? "mt-8 sm:mt-14" : "mb-8 sm:mb-14"}>
                    <Image src={`/images/${f}.webp`} alt={t.shops.alts[i]} width={864} height={1152} sizes="(min-width: 1024px) 340px, 46vw" className="aspect-[3/4] w-full rounded-2xl object-cover" />
                  </Reveal>
                ))}
              </div>
              <p className="mt-4 text-sm text-white/80">{t.shops.note}</p>
            </div>
          </div>
        </section>

        {/* 3. Why do I need it? They choose between two shops, then look at their own. */}
        <PickOne lang={lang} />

        {/* 4. Found. */}
        <section aria-labelledby="found-title" className="found relative overflow-hidden text-white">
          <Film wide="found" tall="found-tall" alt="" className="found-film" />
          <div className="found-copy">
            <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-10">
              <div className="max-w-[560px]">
                <h2 id="found-title" className="font-display text-[2.4rem] font-extrabold! leading-[1.05] tracking-[-0.022em]! sm:text-6xl">{t.found.title}</h2>
                <p className="mt-5 text-lg leading-relaxed text-white/90 sm:text-xl">{t.found.sub}</p>
                <ul className="mt-6 grid gap-3">
                  {t.found.points.map((x) => (
                    <li key={x} className="flex items-start gap-3 text-lg leading-snug">
                      <Icon name="check" className="mt-0.5 h-6 w-6 shrink-0 text-gold" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
        <section aria-labelledby="google-title" className="bg-[#0a2c1f] text-white">
          <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10 sm:py-20">
            <h2 id="google-title" className="text-lg font-semibold text-gold">{t.found.quotesTitle}</h2>
            <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-16">
              {t.found.quotes.map((q, i) => (
                <Reveal key={q} order={i}>
                  <blockquote lang="en" cite={GOOGLE_HELP} className="font-display text-2xl leading-snug sm:text-[2rem]">“{q}”</blockquote>
                  {t.found.glosses[i] && <p className="mt-3 text-lg text-white/85">{t.found.glosses[i]}</p>}
                </Reveal>
              ))}
            </div>
            <p className="mt-5 flex flex-wrap gap-x-8 text-white/85">
              <a href={GOOGLE_HELP} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">{t.found.source}</a>
              <Link href="/get-on-google" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">{t.found.noListing}</Link>
            </p>
          </div>
        </section>

        {/* 5. Trusted. The real customer screens, to try. */}
        <FlowStory qr={demoQr()} lang={lang} />

        {/* 6. Back. */}
        <section aria-labelledby="back-title" className="bg-[#ffe3a3]">
          <div className="grid lg:grid-cols-2 lg:items-stretch">
            <Film wide="back" alt={t.back.alt} className="aspect-square w-full lg:order-last lg:aspect-auto lg:min-h-[680px]" />
            <div className="flex flex-col justify-center px-5 py-12 sm:px-10 sm:py-20 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))] lg:pr-16">
              <h2 id="back-title" className="heading-h1">{t.back.title}</h2>
              <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-ink sm:text-xl">{t.back.sub}</p>
              <ul className="mt-8 grid gap-5">
                {t.back.points.map((x, i) => (
                  <li key={x.title} className="flex gap-4">
                    <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                      <Icon name={["phone", "clock", "whatsapp"][i]} className="h-6 w-6" />
                    </span>
                    <span>
                      <span className="block font-display text-xl text-ink">{x.title}</span>
                      <span className="block text-[#4a4636]">{x.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-8 border-l-4 border-accent pl-4 text-ink">{t.back.rule}</p>
            </div>
          </div>
        </section>

        {/* 7. How much work is it? */}
        <section aria-labelledby="daily-title" className="overflow-hidden bg-mint">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pt-16 sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
            <div className="pb-0 lg:pb-24">
              <h2 id="daily-title" className="heading-h1">{t.daily.title}</h2>
              <ol className="mt-8 grid gap-6">
                {t.daily.points.map((x) => (
                  <li key={x.title} className="border-t-2 border-ink/15 pt-4">
                    <p className="font-display text-xl text-ink sm:text-2xl">{x.title}</p>
                    <p className="mt-1 text-lg text-on-mint">{x.body}</p>
                  </li>
                ))}
              </ol>
            </div>
            <Reveal className="flex flex-col items-center self-end">
              <p className="mb-3 text-sm text-on-mint">{t.daily.sample}</p>
              <div role="img" aria-label={t.daily.alt} className="-mb-16 sm:-mb-24">
                <PhoneMockup scale={0.92}>
                  <Image src={`/film/app-${lang}.webp`} alt="" width={720} height={1344} className="h-full w-full object-cover object-top" />
                </PhoneMockup>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 8. How much money? */}
        <PriceBlock lang={lang} />

        {/* 9. What could go wrong? */}
        <section id="faq" aria-labelledby="faq-title">
          <div className="mx-auto max-w-[920px] px-5 py-16 sm:px-10 sm:py-24">
            <h2 id="faq-title" className="heading-h2">{t.faq.title}</h2>
            <div className="mt-8 grid gap-3">
              {t.faq.items.map((f, i) => (
                <details key={f.q} name="faq" open={i === 0} className="group v2-sheet px-5 py-1 sm:px-7">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                    <h3 className="font-display text-lg leading-snug text-ink sm:text-xl">{f.q}</h3>
                    <Icon name="chevron" className="h-6 w-6 shrink-0 rotate-90 text-accent transition-transform group-open:-rotate-90" />
                  </summary>
                  <div className="pb-5 text-lg leading-relaxed text-text-2">
                    <p>{f.a}</p>
                    {"link" in f && f.link && (
                      <Link href={f.link.href} className="mt-2 inline-flex min-h-[44px] items-center font-semibold text-accent-hover underline underline-offset-4">{f.link.label}</Link>
                    )}
                  </div>
                </details>
              ))}
            </div>
            <Link href="/contact" className="mt-6 inline-flex min-h-[44px] items-center font-semibold text-accent-hover underline underline-offset-4">{t.faq.more}</Link>
          </div>
        </section>

        {/* 10. Start. */}
        <section id="final-cta" aria-labelledby="close-title" className="bg-gold">
          <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-10 sm:py-24">
            <h2 id="close-title" className="max-w-[16ch] font-display text-[2.6rem] font-extrabold! leading-[1.03] tracking-[-0.025em]! text-ink sm:text-7xl">{t.close.title}</h2>
            <p className="mt-5 text-xl text-ink">{t.close.sub}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/signup" className={`${CTA} bg-night text-white hover:bg-night-2`}>{t.close.cta}</Link>
              <Link href="/demo" className={`${CTA} text-ink underline decoration-2 underline-offset-4`}>{t.close.try}</Link>
            </div>
          </div>
        </section>
      </MarketingPage>
    </PlaygroundProvider>
  );
}
