"use client";

import { useEffect, useState } from "react";

import { getUsage } from "@/lib/marketing/salesApi";
import type { GoogleUsage, SalesRole } from "@/lib/marketing/salesTypes";

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const dateOf = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long" });
const num = (n: number) => n.toLocaleString("en-IN");
const demos = (n: number) => `${num(n)} ${n === 1 ? "demo" : "demos"}`;

/**
 * How many demos Google's limits still allow. Quiet while there is room, a warning when it runs
 * low. On the search screen only, so a shop owner never sees it in the deck. Money and settings
 * are for the founder (admin), not a field agent.
 */
export function UsageNotice({ role, refresh }: { role: SalesRole; /** Changes after each search, to count again. */ refresh: number }) {
  const [usage, setUsage] = useState<GoogleUsage | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let latest = 0;
    const read = () => {
      const id = ++latest;
      getUsage().then(
        (u) => {
          if (id !== latest) return;
          setUsage(u);
          setFailed(false);
        },
        () => {
          if (id === latest) setFailed(true);
        },
      );
    };
    // Other agents use the same limit, so read again whenever this phone comes back to the page.
    const onShow = () => {
      if (document.visibilityState === "visible") read();
    };
    read();
    document.addEventListener("visibilitychange", onShow);
    return () => {
      latest = -1;
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [refresh]);

  // An old number would be worse than none.
  if (failed) return <p className="mt-5 text-sm text-text-2">Couldn&rsquo;t read how many Google searches are left.</p>;
  if (!usage) return null;

  const { level } = usage;
  const used = `${num(usage.today)} of ${num(usage.daily_limit)} Google searches used today`;
  const admin = role === "admin";
  const monthWarning = admin && usage.month_low && level !== "month_spent";

  if (level === "ok" && !monthWarning) {
    return (
      <p className="mt-5 text-sm text-text-2">
        About {demos(usage.demos_left)} left today. {used}.
      </p>
    );
  }
  const stopped = level === "day_spent" || level === "month_spent";
  return (
    <div
      role="status"
      className={`mt-5 rounded-[var(--r-control)] border px-4 py-3 text-sm text-ink ${stopped ? "border-alert/40 bg-alert-50" : "border-gold bg-gold/15"}`}
    >
      {level === "month_spent" && (
        <>
          <p className="font-semibold">This month&rsquo;s free Google searches are used up</p>
          <p className="mt-0.5">New demos won&rsquo;t open until {dateOf(usage.month_resets_at)}.</p>
          {admin && <p className="mt-0.5">We stopped so that Google doesn&rsquo;t charge you.</p>}
        </>
      )}
      {level === "day_spent" && (
        <>
          <p className="font-semibold">Today&rsquo;s Google searches are used up</p>
          <p className="mt-0.5">New demos won&rsquo;t open until {timeOf(usage.day_resets_at)}.</p>
        </>
      )}
      {level === "low" && (
        <>
          <p className="font-semibold">
            {usage.demos_left > 0 ? `About ${demos(usage.demos_left)} left today` : "Demos may stop working today"}
          </p>
          <p className="mt-0.5">
            {used}. It starts again at {timeOf(usage.day_resets_at)}.
          </p>
        </>
      )}
      {monthWarning && (
        <p className={level === "ok" ? "" : "mt-2"}>
          <span className="font-semibold">
            {num(usage.month)} of {num(usage.month_free)} free Google searches used this month.
          </span>{" "}
          Demos stop at the limit, so you aren&rsquo;t charged. It starts again on {dateOf(usage.month_resets_at)}.
        </p>
      )}
    </div>
  );
}
