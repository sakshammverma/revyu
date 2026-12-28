"use client";

import Link from "next/link";

import { Icon } from "@/components/hub/Icons";
import { useStrings } from "@/lib/i18n/owner/core";
import { keepText } from "@/lib/i18n/owner/tools";

export interface RegularsSummary {
  hasRewards: boolean;
  members: number;
  /** Members not seen for 30 days or more. */
  away: number;
}

/**
 * The third promise on the Overview: keep your customers. How many joined the rewards and how many
 * have gone quiet, with the one thing to do about it. Rewards data only, never joined to reviews (CR-6).
 */
export function RegularsCard({ data }: { data: RegularsSummary }) {
  const t = useStrings(keepText);
  const { hasRewards, members, away } = data;
  const [href, action] = !hasRewards ? ["/app/hub?tab=rewards", t.setUp] : members === 0 ? ["/app/hub?tab=rewards", t.seeRewards] : ["/app/regulars", away > 0 ? t.callBack : t.seeAll];
  return (
    <section className="flex h-full flex-col justify-between gap-6 rounded-[var(--r-card)] bg-firozi p-5 text-ink sm:p-7">
      <div>
        <h2 className="font-display text-[1.6rem] font-extrabold! leading-[1.05] tracking-[-0.02em] sm:text-3xl">{t.title}</h2>
        {!hasRewards || members === 0 ? (
          <p className="mt-3 text-xl font-semibold leading-snug">{hasRewards ? t.nobodyYet : t.noRewards}</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Count n={members} label={t.members(members)} />
            <Count n={away} label={t.away} />
          </div>
        )}
      </div>
      <Link href={href} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--r-control)] bg-night px-5 font-semibold text-white hover:bg-night-2">
        {action}
        <Icon name="arrow" className="h-5 w-5" />
      </Link>
    </section>
  );
}

function Count({ n, label }: { n: number; label: string }) {
  return (
    <p>
      <span className="block font-display text-[4rem] font-extrabold! leading-[0.85] tracking-[-0.04em] tabular-nums">{n.toLocaleString("en-IN")}</span>
      <span className="mt-2 block font-semibold leading-snug">{label}</span>
    </p>
  );
}
