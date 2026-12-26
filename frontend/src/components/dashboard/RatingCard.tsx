"use client";

import type { ReactNode } from "react";

import { useCountUp } from "@/components/marketing/interact/useCountUp";
import type { RatingInfo } from "@/lib/dashboard/api";
import { formatDay, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { ratingText } from "@/lib/i18n/owner/dashboard";

const STAR = "M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z";

function Stars({ className }: { className: string }) {
  return (
    <span className={`flex gap-0.5 ${className}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="w-7 h-7 shrink-0" fill="currentColor">
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

/**
 * The result the owner pays for: their Google rating and how many reviews the
 * listing has gained since they joined. Numbers come from the weekly check of
 * the public listing; null means "not checked yet" and is never shown as zero.
 * `deltaNote` replaces the gained-reviews line (the sales preview, where there is no
 * "since you joined" yet and "No new reviews counted yet" would read as a result).
 */
export function RatingCard({ data, deltaNote }: { data: RatingInfo; deltaNote?: ReactNode }) {
  const t = useStrings(ratingText);
  const lang = useOwnerLang();
  const rating = data.current_rating ?? data.baseline_rating;
  const reviews = data.current_review_count;
  const gained =
    reviews !== null && data.baseline_review_count !== null ? Math.max(0, reviews - data.baseline_review_count) : null;
  const moved =
    data.baseline_rating !== null && data.current_rating !== null
      ? Math.round((data.current_rating - data.baseline_rating) * 10) / 10
      : 0;

  const shownReviews = useCountUp(reviews ?? 0, 900, 0);
  const shownGained = useCountUp(gained ?? 0, 1100, 0);


  return (
    // One layout for a narrow column, another when the card has the whole row (container query, not viewport).
    <section className="@container night-surface overflow-hidden rounded-[var(--r-card)]">
      <div className="flex h-full flex-col justify-between gap-6 p-5 @2xl:flex-row @2xl:items-center @2xl:p-7">
        <div>
          <h2 className="font-semibold text-white/85">{t.yourRating}</h2>
          <div className="mt-2 flex items-center gap-4">
            <span className="font-display text-7xl leading-none text-white tabular-nums @2xl:text-8xl">{rating !== null ? rating.toFixed(1) : "–"}</span>
            <div className="min-w-0">
              {rating !== null && (
                <span className="relative inline-block" role="img" aria-label={t.outOf5(rating.toFixed(1))}>
                  <Stars className="text-white/25" />
                  <span className="absolute inset-0 overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }}>
                    <Stars className="text-gold" />
                  </span>
                </span>
              )}
              <p className="text-base leading-snug text-white/85">
                {reviews !== null ? (
                  <>
                    <span className="font-bold text-white tabular-nums">{shownReviews.toLocaleString("en-IN")}</span>
                    {t.reviewsOnGoogle}
                  </>
                ) : (
                  t.notChecked
                )}
              </p>
            </div>
          </div>
          {moved > 0 && <p className="mt-3 text-sm font-semibold text-gold">{t.upFrom(data.baseline_rating!.toFixed(1))}</p>}
        </div>

        <div className="rounded-xl bg-white/10 px-5 py-4 @2xl:min-w-[17rem]">
          {deltaNote ? (
            <p className="text-white">{deltaNote}</p>
          ) : gained !== null && gained > 0 ? (
            <p className="flex items-center gap-3">
              <span className="font-display text-5xl leading-none text-gold tabular-nums">+{shownGained.toLocaleString("en-IN")}</span>
              <span className="text-base leading-snug text-white">{t.gainedSince(gained)}</span>
            </p>
          ) : (
            <>
              <p className="font-semibold text-white">{data.polled_at ? t.noNewYet : t.firstCheck}</p>
              <p className="mt-0.5 text-sm text-white/85">{t.weeklyNote}</p>
            </>
          )}
          <p className="mt-2 text-sm text-white/85">{data.polled_at ? t.checkedWeekly(formatDay(data.polled_at, lang)) : t.checkedOnce}</p>
        </div>
      </div>
    </section>
  );
}
