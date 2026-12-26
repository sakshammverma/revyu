import Link from "next/link";

/** How every inner page ends: one line, one button. */
export function FinalCTA({ title = "Put it on your counter this week.", sub = "Print the QR today. Pay nothing for 15 days." }: { title?: string; sub?: string }) {
  return (
    <section aria-labelledby="final-cta-title" className="bg-gold">
      <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10 sm:py-20">
        <h2 id="final-cta-title" className="heading-h1 max-w-[18ch]">{title}</h2>
        <p className="mt-4 text-xl text-ink">{sub}</p>
        <Link href="/signup" className="mt-7 inline-flex min-h-[58px] w-full items-center justify-center rounded-xl bg-night px-9 text-lg font-bold text-white hover:bg-night-2 sm:w-auto">
          Start free for 15 days
        </Link>
      </div>
    </section>
  );
}
