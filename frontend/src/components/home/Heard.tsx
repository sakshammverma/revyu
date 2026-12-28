import Image from "next/image";

import { Reveal } from "@/components/marketing/Reveal";
import { HOME, type HomeLang } from "@/lib/i18n/home";
import { PEOPLE } from "@/lib/marketing/people";

const SCENES = [
  { person: PEOPLE.saree, bg: "bg-rani text-white" },
  { person: PEOPLE.mobile, bg: "bg-jamun text-white" },
  { person: PEOPLE.salon, bg: "bg-firozi text-ink" },
] as const;

const TRADE_COLOURS = ["text-sun", "text-[#ff8fb8]", "text-[#ff8a63]", "text-[#5fe0d5]", "text-[#b9a6ff]", "text-sky"];

/**
 * The problem, without explaining it. Three shops fill the screen one after another: what the customer
 * says out loud, the owner hearing it, and the silent Google listing. Then the line that names it.
 * The scenes stack with position: sticky, so there is no scroll script. Shops and listings are invented.
 */
export function Heard({ lang }: { lang: HomeLang }) {
  const t = HOME[lang];
  return (
    <>
      <section aria-label={t.heard.label}>
        {t.heard.panels.map((p, i) => (
          <div key={p.trade} className={`scene ${SCENES[i].bg}`}>
            <div className="relative mx-auto h-full max-w-[1440px] px-5 sm:px-10">
              <Reveal className="rv-say absolute! left-5 right-5 top-[104px] z-10 sm:left-10 lg:right-auto lg:top-[20%] lg:w-[52%]">
                <p className="say text-[clamp(2.3rem,11vw,4.4rem)] lg:text-[clamp(3.4rem,min(5.7vw,11vh),6.6rem)]">{p.quote}</p>
              </Reveal>
              <Image
                src={SCENES[i].person.src}
                alt={t.shops.alts[i]}
                width={SCENES[i].person.width}
                height={SCENES[i].person.height}
                sizes="(min-width: 1024px) 640px, 96vw"
                className="absolute bottom-0 right-1/2 h-[58svh] w-auto max-w-none translate-x-1/2 object-contain object-bottom lg:right-[4%] lg:h-[86svh] lg:translate-x-0"
              />
              <div className="absolute inset-x-5 bottom-5 z-10 rounded-[22px] bg-white p-4 text-ink shadow-v2-elevated sm:left-10 sm:right-auto sm:w-[420px] sm:p-5 lg:bottom-[9%]">
                <p className="text-text-2">{t.heard.meanwhile}</p>
                <p className="mt-0.5 font-display text-2xl font-extrabold! leading-tight">{p.trade}</p>
                <p className="mt-0.5 font-display text-xl text-alert">{p.google}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="shops-title" className="relative bg-[#07301f] text-white">
        <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-10 sm:py-28">
          <h2 id="heard-title" className="poster">
            <span className="block">{t.heard.title[0]}</span>
            <span className="block text-sun">{t.heard.title[1]}</span>
          </h2>
          <p className="mt-6 max-w-[38rem] text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{t.heard.body}</p>
          <div className="mt-14 border-t-[3px] border-white/20 pt-8 sm:mt-20">
            <h3 id="shops-title" className="text-xl font-semibold">{t.shops.title}</h3>
            <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-1 font-display text-[2rem] font-extrabold! leading-[1.15] tracking-[-0.03em]! sm:text-6xl sm:leading-[1.12]">
              {t.shops.list.map((x, i) => <li key={x} className={TRADE_COLOURS[i]}>{x}</li>)}
            </ul>
            <p className="mt-7 text-xl">{t.shops.sub}</p>
            <p className="mt-3 text-sm text-white/80">{t.shops.note}</p>
          </div>
        </div>
      </section>
    </>
  );
}
