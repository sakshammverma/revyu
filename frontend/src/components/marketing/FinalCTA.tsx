import Image from "next/image";
import Link from "next/link";

import { PEOPLE } from "@/lib/marketing/people";

/** How every inner page ends: one line, one button, one person. */
export function FinalCTA({ title = "Grow your business. Get more customers.", sub = "Increase your sales and keep customers coming back. Free for 15 days." }: { title?: string; sub?: string }) {
  return (
    <section aria-labelledby="final-cta-title" className="overflow-hidden bg-mirch text-ink">
      <div className="mx-auto grid max-w-[1360px] px-5 pt-14 sm:px-10 sm:pt-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="lg:pb-20">
          <h2 id="final-cta-title" className="poster max-w-[14ch] text-white">{title}</h2>
          <p className="mt-5 text-xl font-semibold">{sub}</p>
          <Link href="/signup" className="mt-7 inline-flex min-h-[60px] w-full items-center justify-center rounded-2xl bg-[#07301f] px-9 text-lg font-bold text-white hover:bg-night-2 sm:w-auto">
            Start free for 15 days
          </Link>
        </div>
        <div className="relative mt-8 h-[300px] sm:h-[400px] lg:mt-0 lg:h-auto lg:min-h-[460px]">
          <Image src={PEOPLE.saree.src} alt="" width={PEOPLE.saree.width} height={PEOPLE.saree.height} sizes="(min-width: 1024px) 460px, 90vw" className="absolute inset-x-0 top-0 mx-auto h-auto w-full max-w-[460px]" />
        </div>
      </div>
    </section>
  );
}
