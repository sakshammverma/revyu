import type { ReactNode } from "react";

/**
 * The opening of an inner page: one plain sentence on the same deep green as the home page, and a
 * picture of the product where it helps. Runs up behind the header, which is white there (Header.tsx).
 */
export function PageHero({ title, lead, picture, pictureAlt = "", children }: { title: ReactNode; lead: ReactNode; picture?: string; pictureAlt?: string; children?: ReactNode }) {
  return (
    <section className="night-surface -mt-[72px] overflow-hidden bg-[#07301f]! pt-[72px]">
      <div className={picture ? "grid lg:min-h-[440px] lg:grid-cols-2" : "mx-auto max-w-[1360px]"}>
        <div className={`flex flex-col justify-center px-5 py-10 sm:px-10 sm:py-16 ${picture ? "lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]" : ""}`}>
          <h1 className="font-display text-[2.5rem] font-extrabold! leading-[1.04] tracking-[-0.024em]! text-white sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-[36rem] text-lg leading-relaxed text-white/90 sm:text-xl">{lead}</p>
          {children && <div className="mt-7">{children}</div>}
        </div>
        {picture && (
          <div className="relative h-64 sm:h-96 lg:-mt-[72px] lg:h-auto">
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={picture} alt={pictureAlt} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(90deg,#07301f,transparent_38%),linear-gradient(180deg,rgba(7,48,31,0.9),transparent_24%)] lg:block" />
            <div aria-hidden className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#07301f] to-transparent lg:hidden" />
          </div>
        )}
      </div>
    </section>
  );
}
