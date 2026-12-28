"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { formatDistance } from "@/lib/distance";
import type { GapBusiness } from "@/lib/gap/api";
import { SELLS_MAX, type Prospect } from "@/lib/marketing/salesTypes";

/** "Live from Google": these numbers are the listing's real public numbers, read just now. */
export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success-50 px-2.5 py-1 text-[12px] font-semibold text-success-strong">
      <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-success" />
      Live from Google
    </span>
  );
}

function Stars({ rating }: { rating: number | null }) {
  if (rating === null) return <span className="text-sm text-text-muted">No rating yet</span>;
  return (
    <span className="text-sm font-semibold text-ink">
      <span aria-hidden className="text-star">★</span> {rating.toFixed(1)}
    </span>
  );
}

function count(b: GapBusiness): number {
  return b.review_count ?? 0;
}

/** What the shops above were compared by, and a way to correct it: a name like "Guru Ji Corner" can't say what it sells. */
function CompareWith({
  current,
  rank,
  onCompare,
}: {
  current: string | null;
  /** "#4 of 12 by reviews"; null when there was nothing to compare with. */
  rank: string | null;
  onCompare: (sells: string) => Promise<string | null>;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const sells = text.trim();
    if (sells.length < 2 || busy) return;
    setBusy(true);
    const problem = await onCompare(sells);
    setBusy(false);
    setError(problem);
    if (!problem) setOpen(false);
  }

  if (current && !open) {
    return (
      <p className="flex items-center gap-x-2 text-xs text-text-muted sm:text-sm">
        <span>
          {rank ? `${rank} · ` : "Looked for "}&ldquo;{current}&rdquo; within 3 km
        </span>
        <button
          type="button"
          onClick={() => {
            setText("");
            setOpen(true);
          }}
          className="-my-3 min-h-[44px] shrink-0 font-semibold text-accent-hover underline underline-offset-4 cursor-pointer"
        >
          Change
        </button>
      </p>
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="compare-sells" className="block text-sm font-semibold text-ink">
        What does this shop sell?
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="compare-sells"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={SELLS_MAX}
          autoComplete="off"
          placeholder="momos, mobile repair, kurtis"
          aria-describedby={error ? "compare-err" : undefined}
          className="min-w-0 flex-1 min-h-[44px] rounded-[var(--r-control)] border border-line-strong bg-sheet px-3 text-base text-ink placeholder:text-text-muted outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
        <Button type="submit" loading={busy} className="min-h-[44px] px-4">
          Compare
        </Button>
      </div>
      {error && (
        <p id="compare-err" role="alert" className="mt-1.5 text-sm text-alert">
          {error}
        </p>
      )}
    </form>
  );
}

/**
 * Step 1: the shop on Google today, against its nearby rivals. Real public numbers only:
 * no forecast, no "you'll pass X", nothing said about a rival beyond its public count.
 */
export function GapSlide({
  prospect,
  name,
  onCompare,
}: {
  prospect: Prospect;
  name: string;
  onCompare: (sells: string) => Promise<string | null>;
}) {
  const { report } = prospect;
  const me = report.business;
  const mine = count(me);
  const rivals = report.competitors;
  const top = rivals[0] ?? null;
  const noRivals = rivals.length === 0;
  const noReviews = mine === 0;
  const leads = !noRivals && !noReviews && report.review_gap === 0;

  const rows = [{ ...me, you: true }, ...rivals.map((r) => ({ ...r, you: false }))].sort((a, b) => count(b) - count(a));
  const max = Math.max(1, ...rows.map(count));

  return (
    <div className="marketing-root mx-auto flex h-full max-w-3xl flex-col justify-center-safe gap-4 px-5 py-4 sm:gap-7 sm:px-8 sm:py-10">
      <div>
        <LiveBadge />
        <h1 className="font-display text-2xl leading-[1.2] tracking-tight text-ink mt-2.5 sm:mt-3 sm:text-5xl">
          {name} on Google today.
        </h1>
      </div>

      {noRivals ? (
        <div className="flex items-end gap-6">
          <div>
            <p className="font-display text-5xl tracking-tight text-ink sm:text-6xl">{mine.toLocaleString()}</p>
            <p className="text-sm text-text-2 mt-1">Google reviews</p>
          </div>
          <div className="pb-1">
            <Stars rating={me.rating} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[var(--r-card)] border border-accent/30 bg-accent-50 p-3.5 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-hover">You</p>
            <p className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-4xl tracking-tight text-ink sm:text-5xl">{mine.toLocaleString()}</span>
              <span className="text-xs text-text-2">reviews</span>
            </p>
            <div className="mt-1.5">
              <Stars rating={me.rating} />
            </div>
          </div>
          {top && (
            <div className="rounded-[var(--r-card)] border border-line bg-sheet p-3.5 sm:p-5">
              <p className="line-clamp-2 break-words text-xs font-semibold uppercase tracking-[0.06em] text-text-muted sm:tracking-[0.12em]">{top.name}</p>
              <p className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display text-4xl tracking-tight text-ink sm:text-5xl">{count(top).toLocaleString()}</span>
                <span className="text-xs text-text-2">reviews</span>
              </p>
              <div className="mt-1.5">
                <Stars rating={top.rating} />
                {top.distance_m !== undefined && <span className="ml-2 text-xs text-text-2">{formatDistance(top.distance_m)} away</span>}
              </div>
            </div>
          )}
        </div>
      )}

      {!noRivals && (
        <div>
          <ol className="flex flex-col gap-2" aria-label="Nearby shops by Google reviews">
            {rows.map((r) => (
              <li key={r.place_id} className="grid grid-cols-[minmax(0,7.5rem)_1fr_auto] items-center gap-2.5 sm:grid-cols-[minmax(0,12rem)_1fr_auto]">
                <span className={`truncate text-xs sm:text-sm ${r.you ? "font-semibold text-ink" : "text-text-2"}`}>
                  {r.you ? name : r.name}
                </span>
                <span className="h-2.5 rounded-full bg-line overflow-hidden" aria-hidden>
                  <span
                    className={`block h-full rounded-full transition-[width] duration-700 ${r.you ? "bg-accent" : "bg-line-strong"}`}
                    style={{ width: `${Math.max(2, (count(r) / max) * 100)}%` }}
                  />
                </span>
                <span className={`text-xs tabular-nums sm:text-sm ${r.you ? "font-semibold text-ink" : "text-text-2"}`}>
                  {count(r).toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className={noRivals ? "" : "-mt-2 sm:-mt-5"}>
        <CompareWith
          key={prospect.fetched_at}
          current={report.compared_with ?? null}
          rank={noRivals ? null : `#${report.rank_by_reviews} of ${report.group_size} by reviews`}
          onCompare={onCompare}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        {leads ? (
          <p className="text-base font-semibold leading-snug text-ink sm:text-lg">
            You lead {Math.max(1, report.group_size - 1)} nearby shops with {mine.toLocaleString()} reviews. Now help more
            people see it, and give your regulars a reason to return.
          </p>
        ) : (
          <>
            {noReviews ? (
              <p className="text-base font-semibold leading-snug text-ink sm:text-lg">No Google reviews yet.</p>
            ) : (
              top && (
                <p className="text-base font-semibold leading-snug text-ink sm:text-lg">
                  {top.name} has {report.review_gap.toLocaleString()} more Google reviews.
                </p>
              )
            )}
            {noRivals && report.compared_with && (
              <p className="text-sm text-text-2">No shops with reviews found for this within 3 km.</p>
            )}
            <p className="text-sm leading-relaxed text-text-2 sm:text-base">
              You can change this. Revyu gives every customer the chance to speak up for you.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
