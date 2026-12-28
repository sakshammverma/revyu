import Image from "next/image";
import type { ReactNode } from "react";

/** Flat shop colours (globals.css). `ink` tones take dark text; the header follows them through DARK_TOP in Header.tsx. */
const TONES = {
  sun: "bg-sun text-ink",
  firozi: "bg-firozi text-ink",
  mirch: "bg-mirch text-ink",
  sky: "bg-sky text-ink",
  rani: "bg-rani text-white",
  jamun: "bg-jamun text-white",
  leaf: "bg-leaf text-white",
  night: "bg-[#07301f] text-white",
} as const;

export type Tone = keyof typeof TONES;

/**
 * The opening of an inner page: one plain sentence, huge, on one flat colour, with a shopkeeper
 * standing on the bottom edge. The people are AI-made cut-outs (public/people); alt text says what
 * is shown and never calls them a customer. Runs up behind the header.
 */
export function PageHero({ title, lead, tone = "night", person, personAlt = "", children }: { title: ReactNode; lead: ReactNode; tone?: Tone; person?: { src: string; width: number; height: number }; personAlt?: string; children?: ReactNode }) {
  return (
    <section className={`relative -mt-[72px] overflow-hidden pt-[72px] ${TONES[tone]}`}>
      <div className={`mx-auto flex max-w-[1360px] flex-col px-5 sm:px-10 ${person ? "lg:min-h-[560px] lg:flex-row lg:items-stretch lg:gap-8" : ""}`}>
        <div className={`flex min-w-0 flex-1 flex-col justify-center pt-9 sm:pt-16 ${person ? "pb-7 lg:pb-16" : "pb-12 sm:pb-20"}`}>
          <h1 className={`font-display text-[clamp(2.7rem,12vw,4rem)] font-extrabold! leading-[0.94] tracking-[-0.036em]! text-balance ${person ? "lg:text-[clamp(3.6rem,5.7vw,5.6rem)]" : "lg:text-[5rem]"}`}>{title}</h1>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed sm:text-xl">{lead}</p>
          {children && <div className="mt-7">{children}</div>}
        </div>
        {person && (
          <div className="relative mx-auto h-[330px] w-full max-w-[420px] shrink-0 sm:h-[420px] lg:mx-0 lg:h-auto lg:w-[38%] lg:max-w-[500px]">
            <Image
              src={person.src}
              alt={personAlt}
              width={person.width}
              height={person.height}
              priority
              sizes="(min-width: 1024px) 500px, 90vw"
              className="absolute inset-x-0 top-0 mx-auto h-auto w-[88%] max-w-none sm:w-full lg:top-8"
            />
          </div>
        )}
      </div>
    </section>
  );
}
