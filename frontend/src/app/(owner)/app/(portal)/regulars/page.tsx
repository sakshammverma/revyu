"use client";

import Image from "next/image";
import Link from "next/link";

import { useState } from "react";

import { LANG_OPTIONS } from "@/components/dashboard/WhatsAppAsk";
import { Icon } from "@/components/hub/Icons";
import { useOwner } from "@/components/portal/OwnerContext";
import { PageTitle } from "@/components/portal/PageTitle";
import { Button, ErrorState, Skeleton } from "@/components/ui";
import { Card, Segmented } from "@/components/ui/kit";
import { AWAY_AFTER_DAYS, awayMembers, daysAway, oneVisitAway } from "@/lib/dashboard/regulars";
import { waLink, waNumber } from "@/lib/dashboard/tools";
import { ownerHubApi, type MemberRow } from "@/lib/hub/api";
import { useOwnerLang, useStrings, type OwnerLang } from "@/lib/i18n/owner/core";
import { MISS_MESSAGE, regularsText } from "@/lib/i18n/owner/tools";
import { useAsync } from "@/lib/useAsync";

const SHOWN = 8;

// Loyalty only. Nothing here mentions reviews or knows who left one (CR-6).
export default function RegularsPage() {
  const { outlet } = useOwner();
  const t = useStrings(regularsText);
  const data = useAsync(async () => {
    const api = ownerHubApi(outlet.outlet_id);
    const [loyalty, members] = await Promise.all([api.loyalty(), api.members()]);
    return { badges: loyalty.badges.filter((b) => b.active), members: members.items, now: Date.now() };
  }, [outlet.outlet_id]);

  const on = data.data && (data.data.badges.length > 0 || data.data.members.length > 0);
  return (
    <>
      <PageTitle
        title={t.title}
        sub={t.subtitle}
        action={on ? <Button href="/app/hub?tab=rewards" variant="secondary" className="shrink-0">{t.seeRewards}</Button> : undefined}
      />
      {data.error && !data.data ? (
        <ErrorState message={t.loadError} onRetry={data.reload} />
      ) : !data.data ? (
        <Skeleton className="h-72" />
      ) : !on ? (
        <section className="grid overflow-hidden rounded-[var(--r-card)] bg-mirch text-ink md:grid-cols-2 md:items-center">
          <div className="flex flex-col items-start gap-4 p-6 sm:p-10">
            <h2 className="font-display text-3xl font-extrabold! leading-[1.02] tracking-[-0.03em]! sm:text-5xl">{t.offTitle}</h2>
            <p className="max-w-prose text-lg font-semibold leading-snug">{t.offBody}</p>
            <Link href="/app/hub?tab=rewards" className="inline-flex min-h-[52px] items-center rounded-xl bg-[#07301f] px-6 font-bold text-white hover:bg-night-2">{t.offButton}</Link>
            <p className="text-sm font-semibold">{t.offRule}</p>
          </div>
          {/* The photo's backdrop is exactly --mirch, so it has no edge. */}
          <Image src="/people/treat.webp" alt="" width={1300} height={1300} sizes="(min-width: 768px) 420px, 100vw" className="h-auto w-full" />
        </section>
      ) : data.data.members.length === 0 ? (
        <section className="v2-sheet p-6 sm:p-10">
          <h2 className="font-display text-2xl text-ink">{t.emptyTitle}</h2>
          <p className="mt-2 max-w-prose text-text-2">{t.emptyBody}</p>
        </section>
      ) : (
        <Members members={data.data.members} targets={data.data.badges.map((b) => b.visits_required)} now={data.data.now} />
      )}
    </>
  );
}

function Members({ members, targets, now }: { members: MemberRow[]; targets: number[]; now: number }) {
  const { outlet } = useOwner();
  const t = useStrings(regularsText);
  const ownerLang = useOwnerLang();
  const [lang, setLang] = useState<OwnerLang>(ownerLang);
  const [all, setAll] = useState(false);
  const away = awayMembers(members, now);
  const close = oneVisitAway(members, targets);

  const row = (m: MemberRow, hello: boolean) => {
    const days = daysAway(m, now);
    const digits = waNumber(m.phone);
    const text = MISS_MESSAGE[lang](m.name, outlet.business_name, `${window.location.origin}/r/${outlet.slug}/rewards`);
    return (
      <li key={m.id} className="flex items-center gap-3 py-3">
        <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint font-display text-lg text-accent-hover">
          {m.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="break-words font-semibold text-ink">{m.name}</p>
          <p className="text-sm text-text-2">
            {t.visits(m.visits)} · {days === null ? t.noVisit : t.lastSeen(days)}
          </p>
        </div>
        {hello &&
          (m.contact_consent && digits ? (
            <a
              href={waLink(digits, text)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[var(--r-control)] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              <Icon name="whatsapp" className="h-4 w-4" />
              {t.hello}
            </a>
          ) : (
            <span className="max-w-[9rem] text-right text-sm text-text-2">{t.noContact}</span>
          ))}
      </li>
    );
  };

  return (
    <>
      <dl className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: t.members, value: members.length },
          { label: t.away, value: away.length },
          { label: t.close, value: close.length },
        ].map((s) => (
          <div key={s.label} className="v2-sheet flex flex-col justify-between gap-2 p-3 sm:p-5">
            <dt className="text-sm leading-tight text-text-2">{s.label}</dt>
            <dd className="font-display text-3xl leading-none text-ink tabular-nums sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2 lg:items-start">
        <Card title={t.awayTitle} hint={away.length ? t.awayBody : t.awayNone}>
          {away.length > 0 && (
            <>
              <Segmented label={t.langLabel} value={lang} onChange={setLang} options={LANG_OPTIONS} />
              <ul className="mt-2 divide-y divide-line" data-away-after={AWAY_AFTER_DAYS}>{away.slice(0, 20).map((m) => row(m, true))}</ul>
            </>
          )}
        </Card>
        <div className="grid gap-4 sm:gap-5">
          {close.length > 0 && (
            <Card title={t.closeTitle} hint={t.closeBody}>
              <ul className="divide-y divide-line">{close.slice(0, SHOWN).map((m) => row(m, false))}</ul>
            </Card>
          )}
          <Card title={t.allTitle}>
            <ul className="divide-y divide-line">{(all ? members : members.slice(0, SHOWN)).map((m) => row(m, false))}</ul>
            {!all && members.length > SHOWN && (
              <button type="button" onClick={() => setAll(true)} className="mt-2 min-h-[44px] cursor-pointer font-semibold text-accent-hover hover:underline">
                {t.showAll(members.length)}
              </button>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
