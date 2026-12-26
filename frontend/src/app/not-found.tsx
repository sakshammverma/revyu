import type { Metadata } from "next";
import Link from "next/link";
import { MessageBoard } from "@/components/chrome/MessageBoard";

export const metadata: Metadata = { title: "Page not found — Revyu", robots: { index: false } };

// Unknown URLs outside /r (which has its own branded page for unknown QR codes).
export default function NotFound() {
  return (
    <MessageBoard title="We can&rsquo;t find that page">
      <p className="mt-5 text-lg text-ink sm:text-xl">The link may be old or mistyped.</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link href="/" className="btn-primary min-h-[52px] px-7 text-base">
          Go to the home page
        </Link>
        <Link href="/app/login" className="inline-flex min-h-[44px] items-center font-semibold text-ink underline decoration-2 underline-offset-4">
          Owner login
        </Link>
      </div>
    </MessageBoard>
  );
}
