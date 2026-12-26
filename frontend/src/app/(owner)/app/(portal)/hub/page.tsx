"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { HubEditor } from "@/components/hub-editor/HubEditor";
import { useOwner } from "@/components/portal/OwnerContext";
import { ownerHubApi } from "@/lib/hub/api";
import { common } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";
import { hubShellText } from "@/lib/i18n/owner/hubEditor";

export default function HubPage() {
  const { outlet } = useOwner();
  const api = useMemo(() => ownerHubApi(outlet.outlet_id), [outlet.outlet_id]);
  const t = useStrings(hubShellText);
  const c = useStrings(common);
  // Regulars and the Today list open the rewards tab directly.
  const rewards = useSearchParams().get("tab") === "rewards";
  return (
    <>
      <div className=" flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
          <p className="text-sm text-text-2 mt-1">
            {t.intro}
          </p>
        </div>
        {/* Below lg there is no phone mock beside the form: the real page is one tap away. */}
        <a
          href={`/r/${outlet.slug}?preview=1`}
          target="_blank"
          rel="noreferrer"
          className="lg:hidden shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-[var(--r-control)] border border-line-strong bg-sheet text-sm font-semibold text-ink active:scale-[0.97] transition-transform"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          {c.preview}
        </a>
      </div>
      <HubEditor api={api} initialTab={rewards ? "rewards" : "page"} />
    </>
  );
}
