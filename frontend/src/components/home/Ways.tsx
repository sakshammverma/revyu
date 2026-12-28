import { Icon } from "@/components/hub/Icons";
import { HOME, type HomeLang } from "@/lib/i18n/home";

/** Each card wears the colour of the section it leads to. */
const CARDS = [
  { href: "#found", cls: "bg-leaf text-white" },
  { href: "#how", cls: "bg-jamun text-white" },
  { href: "#back", cls: "bg-mirch text-ink" },
] as const;

/** The whole product in three plain lines, for the owner who reads nothing else. */
export function Ways({ lang }: { lang: HomeLang }) {
  const t = HOME[lang].ways;
  return (
    <section aria-labelledby="ways-title" className="bg-sheet">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-10 sm:py-24">
        <h2 id="ways-title" className="poster max-w-[16ch] lg:text-[clamp(3rem,5.6vw,5.4rem)]!">{t.title}</h2>
        <p className="mt-4 text-xl sm:text-2xl">{t.sub}</p>
        <ol className="mt-9 grid gap-4 sm:mt-12 md:grid-cols-3 md:gap-5">
          {t.items.map((x, i) => (
            <li key={x.word}>
              <a href={CARDS[i].href} className={`group flex h-full flex-col rounded-[28px] p-6 sm:p-8 ${CARDS[i].cls}`}>
                <span className="font-display text-5xl font-extrabold! leading-none tracking-[-0.03em]! text-white lg:text-[clamp(2.6rem,4.2vw,4.2rem)]">{x.word}</span>
                <span className="mt-6 font-display text-2xl leading-tight">{x.title}</span>
                <span className="mt-2 text-lg leading-snug">{x.body}</span>
                <span className="mt-auto inline-flex min-h-11 items-center gap-1 pt-5 text-lg font-bold underline decoration-2 underline-offset-[6px]">
                  {x.more} <Icon name="chevron" className="h-5 w-5 rotate-90" />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
