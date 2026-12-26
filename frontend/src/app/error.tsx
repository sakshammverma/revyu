"use client";

import Link from "next/link";
import { useEffect } from "react";

import { MessageBoard } from "@/components/chrome/MessageBoard";

// Any page outside /r (which has its own) that throws while rendering lands
// here instead of Next's default screen. The error is reported by
// instrumentation-client.ts / instrumentation.ts; the digest lets support match it to a log line.
export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessageBoard role="alert" title="Something went wrong">
      <p className="mt-5 max-w-[520px] text-lg leading-relaxed text-ink">
        This page hit a problem. Try again, and if it keeps happening, contact us. Customers scanning your QR code are not affected.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button onClick={() => retry()} className="btn-primary min-h-[52px] px-7 text-base">
          Try again
        </button>
        <Link href="/" className="inline-flex min-h-[44px] items-center font-semibold text-ink underline decoration-2 underline-offset-4">
          Go to the home page
        </Link>
      </div>
      {error.digest && <p className="mt-6 text-sm text-on-mint">Reference: {error.digest}</p>}
    </MessageBoard>
  );
}
