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
        <svg key={i} viewBox="0 0 20 20" className="h-6 w-6 shrink-0 @sm:h-7 @sm:w-7 @2xl:h-9 @2xl:w-9" fill="currentColor">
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
    // The shop's own signboard. One layout for a narrow column, another when it has the whole row (container query, not viewport).
    <section className="@container overflow-hidden rounded-[22px] border-[5px] border-[#07301f] bg-white">
      <div className="flex h-full flex-col @2xl:flex-row">
        <div className="flex-1 p-5 @2xl:p-8">
          <h2 className="text-lg font-bold text-ink">{t.yourRating}</h2>
          <div className="mt-3 flex items-center gap-3 @sm:gap-4 @2xl:gap-6">
            <span className="font-display text-[4.9rem] font-extrabold! @sm:text-[5.6rem] leading-[0.8] tracking-[-0.05em] text-ink tabular-nums @2xl:text-[8.5rem]">{rating !== null ? rating.toFixed(1) : "–"}</span>
            <div className="min-w-0">
              {rating !== null && (
                <span className="relative inline-block" role="img" aria-label={t.outOf5(rating.toFixed(1))}>
                  <Stars className="text-line" />
                  <span className="absolute inset-0 overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }}>
                    <Stars className="text-star" />
                  </span>
                </span>
              )}
              <p className="mt-1 text-lg leading-snug text-ink @2xl:text-xl">
                {reviews !== null ? (
                  <>
                    <span className="font-bold tabular-nums">{shownReviews.toLocaleString("en-IN")}</span>
                    {t.reviewsOnGoogle}
                  </>
                ) : (
                  t.notChecked
                )}
              </p>
              {moved > 0 && <p className="mt-0.5 font-bold text-accent">{t.upFrom(data.baseline_rating!.toFixed(1))}</p>}
            </div>
          </div>
        </div>

        <div className={`flex flex-col justify-center p-5 @2xl:w-[42%] @2xl:p-8 ${!deltaNote && gained ? "bg-rani text-white" : "bg-mint text-ink"}`}>
          {deltaNote ? (
            <p className="text-lg font-semibold leading-snug">{deltaNote}</p>
          ) : gained !== null && gained > 0 ? (
            <p className="flex items-center gap-4 @2xl:flex-col @2xl:items-start @2xl:gap-3">
              <span className="font-display text-[4rem] font-extrabold! leading-[0.8] tracking-[-0.04em] tabular-nums @2xl:text-[6.4rem]">+{shownGained.toLocaleString("en-IN")}</span>
              <span className="text-xl font-bold leading-tight">{t.gainedSince(gained)}</span>
            </p>
          ) : (
            <>
              <p className="font-display text-2xl font-extrabold! leading-tight">{data.polled_at ? t.noNewYet : t.firstCheck}</p>
              <p className="mt-1">{t.weeklyNote}</p>
            </>
          )}
          <p className="mt-3 text-sm">{data.polled_at ? t.checkedWeekly(formatDay(data.polled_at, lang)) : t.checkedOnce}</p>
        </div>
      </div>
    </section>
  );
}
