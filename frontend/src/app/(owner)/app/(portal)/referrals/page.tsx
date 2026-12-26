"use client";

import { Button, Card, EmptyState, ErrorState, Skeleton, StatTile, StatusPill, useToast } from "@/components/ui";
import { getReferrals } from "@/lib/dashboard/api";
import { referralsText } from "@/lib/i18n/owner/account";
import { common } from "@/lib/i18n/owner/common";
import { formatDay, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { useAsync } from "@/lib/useAsync";

const TONE = { pending: "warning", earned: "success", applied: "neutral", void: "alert" } as const;

export default function ReferralsPage() {
  const { data, error, reload } = useAsync(getReferrals, []);
  const { toast } = useToast();
  const t = useStrings(referralsText);
  const c = useStrings(common);
  const lang = useOwnerLang();

  async function copyLink() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.link);
      toast(t.copied);
    } catch {
      toast(t.copyFailed, { tone: "error" });
    }
  }

  async function share() {
    if (!data) return;
    const text = t.shareText(data.link);
    if (navigator.share) {
      await navigator.share({ text }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <>
      <div>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
      </div>

      {error ? (
        <ErrorState message={t.loadError} onRetry={reload} />
      ) : !data ? (
        <Skeleton className="h-48" />
      ) : (
        <>
          <section className="mint-surface rounded-[var(--r-card)] p-5 sm:p-8">
            <p aria-hidden className="font-display text-[6rem] font-extrabold! leading-[0.8] tracking-[-0.05em]! sm:text-[9rem]">
              {data.discount_percent}%
            </p>
            <p className="mt-6 max-w-[32ch] text-lg font-medium leading-snug text-ink">{t.intro(data.discount_percent)}</p>
            <p className="mt-6 text-sm font-semibold text-ink">{t.personalLink}</p>
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <input
                readOnly
                value={data.link}
                aria-label={t.linkLabel}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-h-[44px] rounded-[var(--r-control)] border-2 border-ink bg-sheet px-3.5 text-sm text-ink"
              />
              <div className="flex gap-2">
                <Button variant="secondary" onClick={copyLink} className="flex-1 sm:flex-none">
                  {t.copy}
                </Button>
                <Button onClick={share} className="flex-1 sm:flex-none">
                  {c.share}
                </Button>
              </div>
            </div>
            <p className="text-sm text-on-mint mt-3">
              {t.codeBefore}
              <strong className="text-ink tracking-wider">{data.code}</strong>
              {t.codeAfter}
            </p>
          </section>

          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <StatTile label={t.signedUp} value={data.pending} note={t.waitingToPay} />
            <StatTile label={t.earned} value={data.earned} note={t.earnedNote} highlight />
            <StatTile label={t.used} value={data.applied} />
          </div>

          <Card title={t.yourReferrals}>
            {data.referrals.length === 0 ? (
              <EmptyState icon="🤝" title={t.emptyTitle} body={t.emptyBody} />
            ) : (
              <ul className="divide-y divide-line">
                {data.referrals.map((r, i) => (
                  <li key={i} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink truncate">{r.business_name}</p>
                      <p className="text-xs text-text-2">{formatDay(r.created_at, lang)}</p>
                    </div>
                    <StatusPill tone={TONE[r.status as keyof typeof TONE] ?? "neutral"}>
                      {t.status[r.status as keyof typeof t.status] ?? r.status}
                    </StatusPill>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </>
  );
}
