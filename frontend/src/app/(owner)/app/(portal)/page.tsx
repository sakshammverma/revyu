"use client";

import { useState } from "react";

import { FeedbackPeek } from "@/components/dashboard/FeedbackPeek";
import { FirstRunCard } from "@/components/dashboard/FirstRunCard";
import { PerformanceCard } from "@/components/dashboard/PerformanceCard";
import { QrStandeeCard } from "@/components/dashboard/QrStandeeCard";
import { RegularsCard } from "@/components/dashboard/RegularsCard";
import { RatingCard } from "@/components/dashboard/RatingCard";
import { TodayCard } from "@/components/dashboard/TodayCard";
import { WeeklyCard } from "@/components/dashboard/WeeklyCard";
import { InstallAppCard } from "@/components/portal/InstallApp";
import { PullToRefresh } from "@/components/portal/PullToRefresh";
import { useOwner } from "@/components/portal/OwnerContext";
import { Button, ErrorState, Skeleton, StatTile } from "@/components/ui";
import { getCompetitors, getHome, isDashboardLocked, type Overview, type TrendRange } from "@/lib/dashboard/api";
import { awayMembers } from "@/lib/dashboard/regulars";
import { formatMoney } from "@/lib/format";
import { ownerHubApi } from "@/lib/hub/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { overviewText } from "@/lib/i18n/owner/dashboard";
import { useAsync } from "@/lib/useAsync";

type OverviewText = (typeof overviewText)["en"];

const RANGES: { value: TrendRange; label: (t: OverviewText) => string }[] = [
  { value: "7d", label: (t) => t.days7 },
  { value: "30d", label: (t) => t.days30 },
];

function greeting(): "goodMorning" | "goodAfternoon" | "goodEvening" {
  const hour = new Date().getHours();
  return hour < 12 ? "goodMorning" : hour < 17 ? "goodAfternoon" : "goodEvening";
}

const GRID = "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5";

export default function OverviewPage() {
  const { outlet, billing, refresh } = useOwner();
  const t = useStrings(overviewText);
  const locked = isDashboardLocked(outlet.state);
  const [range, setRange] = useState<TrendRange>("30d");
  const [hello] = useState(greeting);
  // One request for the whole page; while locked it carries the all-time counts and nothing else.
  const home = useAsync(() => getHome(outlet.outlet_id, range), [outlet.outlet_id, range]);
  const data = home.data;
  // The weekly comparison is a nicety: it never blocks or breaks the page, it just doesn't show.
  const weekly = useAsync(() => (locked ? Promise.resolve(null) : getCompetitors()), [outlet.outlet_id, locked]);
  // Loyalty is asked separately on purpose: it is never joined to review data (CR-6).
  const regulars = useAsync(async () => {
    if (locked) return null;
    const api = ownerHubApi(outlet.outlet_id);
    const [loyalty, members] = await Promise.all([api.loyalty(), api.members()]);
    return { hasRewards: loyalty.badges.some((b) => b.active), members: loyalty.stats.members, away: awayMembers(members.items, Date.now()).length };
  }, [outlet.outlet_id, locked]);
  const overview = data?.overview ?? null;
  const firstRun = !locked && overview?.scans === 0;
  const monthly = billing?.plans.find((p) => p.code === "monthly");
  const price = monthly ? formatMoney(monthly.amount_minor, monthly.currency_code) : null;

  const periodSwitch = (
    <div role="group" aria-label={t.period} className="inline-flex rounded-[var(--r-control)] bg-white/20 p-1">
      {RANGES.map((r) => (
        <button
          key={r.value}
          type="button"
          aria-pressed={range === r.value}
          onClick={() => setRange(r.value)}
          className={`px-3 min-h-[40px] rounded-md text-sm font-semibold cursor-pointer ${
            range === r.value ? "bg-white text-ink" : "text-white hover:bg-white/10"
          }`}
        >
          {r.label(t)}
        </button>
      ))}
    </div>
  );

  const waiting = Boolean(data?.open_feedback?.length && overview && overview.unresolved_count > 0);

  return (
    <>
      <PullToRefresh
        onRefresh={async () => {
          home.reload();
          weekly.reload();
          await refresh(); // trial days, lock state and the unread badge
        }}
      />
      {/* The shop's own stage: the greeting and the result they pay for, on the same marigold their customers see. */}
      <div className="stage sun-surface -mt-5 flex flex-col gap-4 pb-6 pt-5 sm:-mt-7 sm:gap-6 sm:pb-9 sm:pt-8">
        <div className="min-w-0">
          <h1 className="poster text-[clamp(2.6rem,13vw,4.6rem)]!">{t[hello]}</h1>
          <p className="mt-2 text-lg font-semibold leading-snug sm:text-xl">
            {locked
              ? t.lockedSub
              : firstRun
                ? t.firstRunSub
                : overview && overview.scans > 0 && outlet.state !== "trial" // the trial banner already says it
                  ? t.scannedSoFar(overview.scans)
                  : t.doingSub(outlet.business_name)}
          </p>
        </div>
        {outlet.state !== "trial" && <StateBanner overview={overview} price={price} />}
        {!locked && !firstRun && (data?.rating ? <RatingCard data={data.rating} /> : !data && !home.error ? <Skeleton className="h-56" /> : null)}
        {outlet.state === "trial" && <StateBanner overview={overview} price={price} />}
      {/* Shown even if billing failed to load: a locked owner always gets a way to pay. */}
      {locked && (
        <UnlockCard
          scans={overview?.scans ?? null}
          completed={billing?.scans_waiting ?? null}
          feedbackCount={overview?.feedback_count ?? 0}
          creditsLeft={billing?.credits_left ?? null}
          suspended={outlet.state === "suspended"}
          price={price}
        />
      )}
      </div>

      {home.error && !data ? (
        <ErrorState message={t.loadError} onRetry={home.reload} />
      ) : !data || !overview ? (
        <div className={GRID} role="status" aria-busy="true" aria-label={t.loadingAria}>
          <Skeleton className="h-[26rem] md:col-span-2" />
          <Skeleton className="h-64 xl:h-[26rem]" />
        </div>
      ) : locked || !data.trend ? (
        <div className="blur-sm select-none pointer-events-none" aria-hidden>
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <StatTile label={t.totalScans} value={overview.scans} note={t.qrOpened} />
            <StatTile label={t.draftsCopied} value={overview.completed_flows} note={t.readyToPost} />
            <StatTile label={t.conversion} value={`${(overview.conversion_rate * 100).toFixed(1)}%`} note={t.scanToDraft} highlight />
          </div>
        </div>
      ) : (
        // Switching period keeps the old numbers on screen, dimmed, until the new ones arrive.
        <div
          aria-busy={home.loading}
          className={`rise-in flex flex-col gap-4 sm:gap-5 transition-opacity ${home.loading ? "opacity-60" : ""}`}
        >
          {home.error ? <ErrorState message={t.refreshError} onRetry={home.reload} /> : null}

          {firstRun ? (
            <>
            {data.open_feedback && overview.unresolved_count > 0 && (
              <FeedbackPeek items={data.open_feedback} openCount={overview.unresolved_count} />
            )}
            <div className={GRID}>
              {/* A new owner's first job is getting the QR on a counter, not reading zeros. */}
              <div className="md:col-span-2 grid">
                <FirstRunCard outletId={outlet.outlet_id} slug={outlet.slug} businessName={outlet.business_name} />
              </div>
              {data.rating && (
                <div className="md:col-span-2 xl:col-span-1 grid xl:self-start">
                  <RatingCard data={data.rating} />
                </div>
              )}
            </div>
            </>
          ) : (
            <>
              {/* Someone waiting for an answer comes first, then today's three jobs and the regulars. */}
              {waiting && <FeedbackPeek items={data.open_feedback!} openCount={overview.unresolved_count} />}
              <div className={`grid grid-cols-1 gap-4 sm:gap-5 ${regulars.data ? "lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" : ""}`}>
                <TodayCard
                  outletId={outlet.outlet_id}
                  slug={outlet.slug}
                  businessName={outlet.business_name}
                  scans={data.trend.totals.scans}
                  away={regulars.data?.away ?? 0}
                  hasRewards={regulars.data?.hasRewards ?? true}
                />
                {regulars.data && <RegularsCard data={regulars.data} />}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-3">
                <div className="grid min-w-0 xl:col-span-2">
                  <PerformanceCard trend={data.trend} overview={overview} control={periodSwitch} />
                </div>
                <QrStandeeCard outletId={outlet.outlet_id} slug={outlet.slug} businessName={outlet.business_name} />
              </div>
              {weekly.data && <WeeklyCard view={weekly.data} days={data.trend.days} />}
            </>
          )}
        </div>
      )}

      <InstallAppCard />
    </>
  );
}

/** Days left, as a ring that empties. The sentence beside it says the same thing in words. */
function TrialRing({ left, total }: { left: number; total: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const share = total > 0 ? Math.min(1, Math.max(0, left / total)) : 0;
  return (
    <span aria-hidden className="relative w-12 h-12 shrink-0">
      <svg viewBox="0 0 60 60" className="w-12 h-12 -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${share * c} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-lg text-ink">{left}</span>
    </span>
  );
}

/** Trial countdown / payment-failed strip. The locked state gets its own full card below. */
function StateBanner({ overview, price }: { overview: Overview | null; price: string | null }) {
  const { outlet, billing } = useOwner();
  const t = useStrings(overviewText);
  if (outlet.state === "deactivated") {
    // Cancelled and the paid period is over: the QR on the counter collects nothing.
    return (
      <div role="alert" className="rounded-[var(--r-card)] border-[3px] border-alert bg-white p-4 sm:p-6 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div>
          <p className="font-semibold text-alert">{t.deactivatedTitle}</p>
          <p className="text-sm text-text-2">{t.deactivatedBody}</p>
        </div>
        <Button href="/app/billing" variant="danger" className="shrink-0">
          {t.choosePlan}
        </Button>
      </div>
    );
  }
  if (!billing) return null;

  if (outlet.state === "trial" && billing.trial_days_left !== null) {
    const left = billing.trial_days_left;
    return (
      <section className="rounded-[var(--r-card)] bg-white px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <TrialRing left={left} total={billing.trial_days_total} />
          <div className="min-w-0">
            <p className="text-lg font-bold leading-tight text-ink">
              {t.trialDaysLeft(left)}
            </p>
            <p className="text-sm text-text-2 mt-0.5 leading-snug">
              {overview && overview.scans > 0 && (
                <>
                  {t.soFar} <span className="font-semibold text-ink tabular-nums">{overview.scans.toLocaleString("en-IN")}</span>{" "}
                  {t.scansWord(overview.scans)} {t.and}{" "}
                  <span className="font-semibold text-ink tabular-nums">{overview.completed_flows.toLocaleString("en-IN")}</span>{" "}
                  {t.draftsCopiedWord(overview.completed_flows)}{" "}
                </>
              )}
              {billing.payment_set_up ? t.paymentSetUp : t.trialThen}
            </p>
          </div>
        </div>
        {!billing.payment_set_up && <div className="flex items-center gap-3 shrink-0">
          {price && <p className="order-2 sm:order-1 text-xs text-text-2 tabular-nums">{t.perMonth(price)}</p>}
          <Button href="/app/billing" variant={left <= 3 ? "primary" : "secondary"} className="order-1 sm:order-2 flex-1 sm:flex-none">
            {t.choosePlan}
          </Button>
        </div>}
      </section>
    );
  }

  if (outlet.state === "past_due") {
    return (
      <div role="alert" className="rounded-[var(--r-card)] border-[3px] border-alert bg-white p-4 sm:p-6 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div>
          <p className="font-semibold text-alert">{t.pastDueTitle}</p>
          <p className="text-sm text-text-2">{t.pastDueBody}</p>
        </div>
        <Button href="/app/billing" variant="danger" className="shrink-0">
          {t.fixPayment}
        </Button>
      </div>
    );
  }
  return null;
}

function UnlockCard({
  scans,
  completed,
  feedbackCount,
  creditsLeft,
  suspended,
  price,
}: {
  scans: number | null; // null until the overview request answers; never show a made-up 0
  completed: number | null; // null when billing could not be read
  feedbackCount: number;
  creditsLeft: number | null;
  suspended: boolean;
  price: string | null;
}) {
  const t = useStrings(overviewText);
  return (
    <section className="night-surface rounded-[var(--r-card)] p-6 sm:p-10">
      <p className="text-lg font-bold text-gold">
        {suspended ? t.collectionPaused : t.dashboardLocked}
      </p>
      <h2 className="poster mt-3 max-w-[18ch] text-[2.3rem]! text-white sm:text-6xl!">
        {completed === null
          ? t.unlockTitle
          : scans === null
            ? t.reviewsWaiting(completed)
            : t.scansAndReviewsWaiting(scans, completed)}
      </h2>
      {feedbackCount > 0 && (
        <p className="mt-3 text-lg font-semibold text-white">
          {t.plusMessages(feedbackCount)}
        </p>
      )}
      <p className="mt-3 max-w-lg text-lg leading-snug text-white">
        {suspended
          ? t.suspendedBody
          : creditsLeft !== null
            ? t.creditsBody(creditsLeft)
            : t.keepsCollecting}
      </p>
      <div className="mt-6 flex flex-col items-start gap-2">
        <Button href="/app/billing" className="w-full bg-gold! text-lg! text-ink! hover:bg-[#ffcb5c]! sm:w-auto sm:min-w-[260px]">
          {price ? t.unlockFor(price) : t.unlock}
        </Button>
        <p className="text-sm text-white/85">{t.unlockFine}</p>
      </div>
    </section>
  );
}
