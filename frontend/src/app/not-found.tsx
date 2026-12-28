import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Logo } from "@/components/ui/Logo";
import { PEOPLE } from "@/lib/marketing/people";

export const metadata: Metadata = { title: "Page not found | Revyu", robots: { index: false } };

// Unknown URLs outside /r (which has its own branded page for unknown QR codes).
export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col overflow-hidden bg-sun px-5 pt-6 text-[#07301f] sm:px-10">
      <Link href="/" aria-label="Revyu" className="flex min-h-11 items-center self-start"><Logo className="font-display text-2xl" markClassName="h-8 w-8" /></Link>
      <div className="relative z-10 mt-10 lg:my-auto lg:max-w-[50%]">
        <h1 className="poster">We can&rsquo;t find that page.</h1>
        <p className="mt-5 text-xl font-semibold">He has looked everywhere. The link may be old or mistyped.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/" className="inline-flex min-h-[58px] items-center rounded-2xl bg-[#07301f] px-8 text-lg font-bold text-white hover:bg-night-2">Go to the home page</Link>
          <Link href="/app/login" className="inline-flex min-h-11 items-center text-lg font-bold underline decoration-2 underline-offset-[6px]">Owner login</Link>
        </div>
      </div>
      <div className="relative mt-8 min-h-[300px] flex-1 lg:absolute lg:bottom-0 lg:right-[4%] lg:mt-0 lg:h-[84vh] lg:w-[44%]">
        <Image src={PEOPLE.shrug.src} alt="A fruit seller shrugging, a mango in each hand" width={PEOPLE.shrug.width} height={PEOPLE.shrug.height} priority sizes="(min-width: 1024px) 44vw, 92vw" className="absolute inset-x-0 top-0 mx-auto h-auto w-full max-w-[460px] lg:bottom-0 lg:top-auto lg:max-w-none" />
      </div>
    </main>
  );
}
