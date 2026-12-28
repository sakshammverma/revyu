import Image from "next/image";
import Link from "next/link";

import { MarketingPage } from "@/components/chrome/MarketingPage";
import { Icon } from "@/components/hub/Icons";
import { FlowStory } from "@/components/marketing/FlowStory";
import { PlaygroundProvider } from "@/components/marketing/interact";
import { PhoneMockup } from "@/components/marketing/PhoneMockup";
import { Reveal } from "@/components/marketing/Reveal";
import { HOME, type HomeLang } from "@/lib/i18n/home";
import { PEOPLE } from "@/lib/marketing/people";
import { demoQr } from "@/lib/marketing/qr";
import { OfferTag, Price, RegularPrice } from "@/lib/pricing";
import { siteUrl } from "@/lib/seo";

import { Heard } from "./Heard";
import { PickOne } from "./PickOne";
import { PriceBlock } from "./PriceBlock";
import { Ways } from "./Ways";

const GOOGLE_HELP = "https://support.google.com/business/answer/7091";
const CTA = "inline-flex min-h-[60px] items-center justify-center rounded-2xl px-7 text-lg font-bold transition-colors sm:px-9 sm:text-xl";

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
 * what can it do for me -> what is it, in three lines -> that happens in my shop too -> why does it matter -> found -> trusted -> back -> how much work -> how much money -> what if -> start.
 * Every section is one flat shop colour, one huge line and one person or object. No gradients, no scenery.
 */
export function HomePage({ lang }: { lang: HomeLang }) {
  const t = HOME[lang];
  return (
    <PlaygroundProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <MarketingPage lang={lang}>
        {/* 1. A shopkeeper like them, holding the actual product, and what his customers say out loud. */}
        <section aria-labelledby="hero-title" className="relative -mt-[72px] overflow-hidden bg-sun pt-[72px] text-[#07301f]">
          <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10 lg:min-h-[clamp(560px,calc(100svh-72px),900px)]">
            <div className="relative z-10 flex flex-col justify-center pt-4 sm:pt-10 lg:min-h-[inherit] lg:max-w-[58%] lg:pb-10 lg:pt-0">
              <h1 id="hero-title" className="poster">
                <span className="block whitespace-pre-line">{t.hero.title[0]}</span>
                <span className="block whitespace-pre-line text-[#b4124f]">{t.hero.title[1]}</span>
              </h1>
              <p className="mt-4 max-w-[31rem] text-lg font-semibold leading-snug sm:mt-6 sm:text-2xl sm:leading-snug">{t.hero.sub}</p>
              <div className="mt-5 flex flex-col gap-x-3 gap-y-1 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href="/signup" className={`${CTA} bg-[#07301f] text-white hover:bg-night-2`}>{t.hero.cta}</Link>
                <a href="#check" className={`${CTA} underline decoration-2 underline-offset-[6px] hover:decoration-4`}>{t.hero.second}</a>
              </div>
              <p className="font-semibold sm:mt-3">
                {t.hero.after} <RegularPrice label={t.price.regular} className="opacity-80" /> <Price plan="monthly" suffix={t.hero.perMonth} fallback={t.hero.perMonth} />{" "}
                <OfferTag text={t.price.off} className="text-lg sm:ml-1" />
              </p>
            </div>
            {/* A container, so the bubbles scale with him and never cover his face. */}
            <div className="@container relative mx-auto mt-16 h-[430px] w-full max-w-[460px] sm:h-[560px] lg:absolute lg:bottom-0 lg:right-4 lg:mt-0 lg:h-[88%] lg:w-[41%] lg:max-w-[560px] xl:right-10">
              <Image src={PEOPLE.hero.src} alt={t.hero.alt} width={PEOPLE.hero.width} height={PEOPLE.hero.height} priority sizes="(min-width: 1024px) 560px, 92vw" className="absolute inset-x-0 top-0 mx-auto h-auto w-[86%] max-w-none lg:w-full" />
              <p className="say say-pop absolute! -top-12 left-0 z-10 text-[1.35rem] sm:text-3xl lg:left-auto lg:right-[65%] lg:top-[13%] lg:text-[5.1cqw]" style={{ "--i": 0 } as React.CSSProperties}>{t.hero.say[0]}</p>
              <p className="say say-pop absolute! -right-1 top-[1.2rem] z-10 bg-[#07301f]! text-[1.15rem] text-white! sm:text-2xl lg:-right-[2%] lg:top-[17%] lg:text-[4.3cqw]" data-tail="left" style={{ "--i": 1 } as React.CSSProperties}>{t.hero.say[1]}</p>
              <p className="say say-pop absolute! -left-1 top-[5.6rem] z-10 bg-rani! text-[1.15rem] text-white! sm:text-2xl lg:left-auto lg:right-[4%] lg:top-[2%] lg:text-[4.3cqw]" style={{ "--i": 2 } as React.CSSProperties}>{t.hero.say[2]}</p>
            </div>
          </div>
        </section>

        {/* The whole product in three lines, before any story. */}
        <Ways lang={lang} />

        {/* 2. It happens in every shop: praise at the counter, silence on Google. */}
        <Heard lang={lang} />

        {/* 3. Why do I need it? They choose between two shops, then look at their own. */}
        <PickOne lang={lang} />

        {/* 4. Found, and Google's own words for why. */}
        <section id="found" aria-labelledby="found-title" className="overflow-hidden bg-leaf text-white">
          <div className="mx-auto grid max-w-[1360px] px-5 pt-16 sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
            <div className="lg:pb-24">
              <h2 id="found-title" className="poster">{t.found.title}</h2>
              <p className="mt-6 max-w-[34rem] text-xl leading-relaxed">{t.found.sub}</p>
              <ul className="mt-7 grid gap-3">
                {t.found.points.map((x) => (
                  <li key={x} className="flex items-start gap-3 font-display text-xl leading-snug sm:text-2xl">
                    <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sun text-ink"><Icon name="check" className="h-5 w-5" /></span>
                    {x}
                  </li>
                ))}
              </ul>
              <Link href="/get-on-google" className="mt-7 inline-flex min-h-11 items-center text-lg font-bold underline decoration-2 underline-offset-[6px]">{t.found.noListing}</Link>
            </div>
            <Reveal className="relative mx-auto mt-8 h-[380px] w-full max-w-[460px] sm:h-[520px] lg:mt-0 lg:h-auto lg:min-h-[640px]">
              <Image src={PEOPLE.pin.src} alt={t.found.alt} width={PEOPLE.pin.width} height={PEOPLE.pin.height} sizes="(min-width: 1024px) 480px, 90vw" className="absolute inset-x-0 top-0 mx-auto h-auto w-full max-w-none lg:bottom-0 lg:top-auto" />
            </Reveal>
          </div>
          <div className="relative bg-[#07301f]">
            <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10 sm:py-20">
              <h3 className="font-display text-xl text-sun">{t.found.quotesTitle}</h3>
              <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-10">
                {t.found.quotes.map((q, i) => (
                  <Reveal key={q} order={i} className="rv-say">
                    <blockquote lang="en" cite={GOOGLE_HELP} data-tail="left" className="say w-auto! text-2xl leading-[1.16]! sm:p-8! sm:text-[2.1rem]">“{q}”</blockquote>
                    {t.found.glosses[i] && <p className="mt-9 text-lg">{t.found.glosses[i]}</p>}
                  </Reveal>
                ))}
              </div>
              <a href={GOOGLE_HELP} target="_blank" rel="noopener noreferrer" className="mt-9 inline-flex min-h-11 items-center underline underline-offset-4">{t.found.source}</a>
            </div>
          </div>
        </section>

        {/* 5. Trusted. The real customer screens, to try. */}
        <FlowStory qr={demoQr()} lang={lang} />

        {/* 6. Back. */}
        <section id="back" aria-labelledby="back-title" className="overflow-hidden bg-mirch text-ink">
          <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2 lg:items-center">
            <div className="px-5 pt-16 sm:px-10 sm:pt-24 lg:py-24">
              <h2 id="back-title" className="poster text-white">{t.back.title}</h2>
              <p className="mt-6 max-w-[34rem] text-xl font-semibold leading-relaxed">{t.back.sub}</p>
              <ul className="mt-8 grid gap-5">
                {t.back.points.map((x, i) => (
                  <li key={x.title} className="flex gap-4">
                    <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#07301f] text-white">
                      <Icon name={["phone", "clock", "whatsapp"][i]} className="h-6 w-6" />
                    </span>
                    <span>
                      <span className="block font-display text-xl sm:text-2xl">{x.title}</span>
                      <span className="block text-lg leading-snug">{x.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-8 rounded-2xl bg-[#07301f] px-5 py-4 text-lg leading-snug text-white">{t.back.rule}</p>
            </div>
            {/* The photo's backdrop is exactly --mirch, so it has no edge. */}
            <Image src="/people/treat.webp" alt={t.back.alt} width={1300} height={1300} sizes="(min-width: 1024px) 50vw, 120vw" className="-mx-[8%] -mt-6 h-auto w-[116%] max-w-none self-end lg:m-0 lg:w-[112%]" />
          </div>
        </section>

        {/* 7. How much work is it? */}
        <section aria-labelledby="daily-title" className="overflow-hidden bg-sky text-ink">
          <div className="mx-auto grid max-w-[1360px] gap-10 px-5 pt-16 sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
            <div className="lg:pb-24">
              <h2 id="daily-title" className="poster">{t.daily.title}</h2>
              <ol className="mt-9 grid gap-6">
                {t.daily.points.map((x) => (
                  <li key={x.title} className="border-t-[3px] border-ink pt-4">
                    <p className="font-display text-2xl sm:text-3xl">{x.title}</p>
                    <p className="mt-1 text-lg">{x.body}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative h-[520px] sm:h-[680px] lg:h-auto lg:min-h-[720px]">
              <Reveal className="absolute inset-y-0 -left-[14%] w-[88%] lg:-left-[10%] lg:w-[84%]">
                <Image src={PEOPLE.chai.src} alt={t.daily.person} width={PEOPLE.chai.width} height={PEOPLE.chai.height} sizes="(min-width: 1024px) 560px, 88vw" className="absolute bottom-0 left-0 h-auto w-full" />
              </Reveal>
              <div role="img" aria-label={t.daily.alt} className="daily-phone absolute right-0 top-[24%]">
                <PhoneMockup scale={0.6}>
                  <Image src={`/film/app-${lang}.webp`} alt="" width={720} height={1344} className="h-full w-full object-cover object-top" />
                </PhoneMockup>
              </div>
              <p className="absolute right-2 top-[18%] font-semibold">{t.daily.sample}</p>
            </div>
          </div>
        </section>

        {/* 8. How much money? */}
        <PriceBlock lang={lang} />

        {/* 9. What could go wrong? */}
        <section id="faq" aria-labelledby="faq-title" className="overflow-hidden bg-firozi text-ink">
          <div className="mx-auto grid max-w-[1360px] gap-10 px-5 pt-16 sm:px-10 sm:pt-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-14">
            <div className="relative lg:min-h-[760px]">
              <h2 id="faq-title" className="poster lg:text-[clamp(3rem,5vw,4.8rem)]!">{t.faq.title}</h2>
              <Image src={PEOPLE.shrug.src} alt="" width={PEOPLE.shrug.width} height={PEOPLE.shrug.height} sizes="480px" className="absolute bottom-0 left-0 hidden h-auto w-[92%] max-w-[520px] lg:block" />
            </div>
            <div className="pb-16 sm:pb-24">
            <div className="grid gap-3">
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
            <Link href="/contact" className="mt-6 inline-flex min-h-[44px] items-center text-lg font-bold underline decoration-2 underline-offset-[6px]">{t.faq.more}</Link>
            </div>
          </div>
        </section>

        {/* 10. Start. Everyone from the page, side by side. */}
        <section id="final-cta" aria-labelledby="close-title" className="overflow-hidden bg-sun text-[#07301f]">
          <div className="mx-auto max-w-[1360px] px-5 pt-16 text-center sm:px-10 sm:pt-24">
            <h2 id="close-title" className="poster mx-auto max-w-[15ch]">{t.close.title}</h2>
            <p className="mt-5 text-xl font-semibold sm:text-2xl">{t.close.sub}</p>
            <div className="mt-7 flex flex-col justify-center gap-x-3 gap-y-1 sm:flex-row sm:items-center">
              <Link href="/signup" className={`${CTA} bg-[#07301f] text-white hover:bg-night-2`}>{t.close.cta}</Link>
              <Link href="/demo" className={`${CTA} underline decoration-2 underline-offset-[6px]`}>{t.close.try}</Link>
            </div>
          </div>
          <Crowd />
        </section>
      </MarketingPage>
    </PlaygroundProvider>
  );
}

/** Who stands where, and how wide, so the heads make one line rising to the middle. */
const CROWD = [["saree", 25], ["salon", 22], ["hero", 25], ["mobile", 24], ["chai", 21]] as const;

/** The shopkeepers in a row, cropped by the bottom of the section. Decoration: they are described where they first appear. */
function Crowd() {
  return (
    <div aria-hidden className="relative mx-auto mt-10 flex max-w-[1500px] items-end justify-center">
      {CROWD.map(([k, w], i) => (
        <Image
          key={k}
          src={PEOPLE[k].src}
          alt=""
          width={PEOPLE[k].width}
          height={PEOPLE[k].height}
          sizes="(min-width: 1024px) 400px, 36vw"
          className="-mx-[2.6%] h-auto shrink-0"
          style={{ width: `${w}%`, zIndex: i === 2 ? 2 : i % 2 }}
        />
      ))}
    </div>
  );
}
