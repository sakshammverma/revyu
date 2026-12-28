"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { WhatsAppAskSheet } from "@/components/dashboard/WhatsAppAsk";
import { Icon } from "@/components/hub/Icons";
import { useStrings } from "@/lib/i18n/owner/core";
import { todayText } from "@/lib/i18n/owner/tools";

type TaskKey = keyof (typeof todayText)["en"]["tasks"];

const LINKS: Partial<Record<TaskKey, string>> = {
  move: "/app/qr",
  away: "/app/regulars",
  reply: "/app/google#reply",
  photo: "https://business.google.com/",
  listing: "/app/google",
  rewards: "/app/hub?tab=rewards",
  topics: "/app/google#topics",
};

// One Google job a day, so the listing keeps moving without becoming homework. Index = weekday.
const BY_DAY: TaskKey[] = ["reply", "photo", "reply", "listing", "reply", "photo", "topics"];

/** At most three, most useful first. */
export function tasksFor({ scans, away, hasRewards, weekday }: { scans: number; away: number; hasRewards: boolean; weekday: number }): TaskKey[] {
  const out: TaskKey[] = [scans === 0 ? "move" : "ask"];
  if (away > 0) out.push("away");
  else if (!hasRewards) out.push("rewards");
  out.push(BY_DAY[weekday]);
  return out;
}

/**
 * The owner's daily habit: three small jobs that keep the listing growing. Ticks live on this
 * phone and reset each morning; nothing is reported and nothing nags.
 */
export function TodayCard({ outletId, slug, businessName, scans, away, hasRewards }: {
  outletId: string;
  slug: string;
  businessName: string;
  scans: number;
  away: number;
  hasRewards: boolean;
}) {
  const t = useStrings(todayText);
  const [now] = useState(() => new Date());
  const [done, setDone] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const day = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const storageKey = `revyu:today:${outletId}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only state, read once
      if (saved?.day === day && Array.isArray(saved.done)) setDone(saved.done);
    } catch {
      // Private mode: ticks just aren't remembered.
    }
  }, [storageKey, day]);

  const mark = (key: TaskKey, on = true) =>
    setDone((prev) => {
      const next = on ? [...new Set([...prev, key])] : prev.filter((k) => k !== key);
      try {
        localStorage.setItem(storageKey, JSON.stringify({ day, done: next }));
      } catch {}
      return next;
    });

  const tasks = tasksFor({ scans, away, hasRewards, weekday: now.getDay() });
  const count = tasks.filter((k) => done.includes(k)).length;

  return (
    <section className="v2-sheet p-4 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[1.6rem] font-extrabold! leading-[1.05] tracking-[-0.02em] text-ink sm:text-3xl">{t.title}</h2>
        <p role="status" className="shrink-0 font-semibold text-text-2 tabular-nums">{count === tasks.length ? t.allDone : t.progress(count, tasks.length)}</p>
      </div>
      <div aria-hidden className="mt-3 flex gap-1.5">
        {tasks.map((key, i) => <span key={key} className={`h-2 flex-1 rounded-full transition-colors duration-300 ${i < count ? "bg-leaf" : "bg-line"}`} />)}
      </div>
      <ul className="mt-2 divide-y divide-line">
        {tasks.map((key) => {
          const task = t.tasks[key];
          const ticked = done.includes(key);
          const href = LINKS[key];
          const action =
            "inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[var(--r-control)] bg-night px-4 font-semibold text-white hover:bg-night-2 cursor-pointer";
          return (
            <li key={key} className="flex items-center gap-3 py-3.5 last:pb-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={ticked}
                aria-label={t.markDone(task.title)}
                onClick={() => mark(key, !ticked)}
                className="-m-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-full border-[2.5px] ${ticked ? "border-leaf bg-leaf text-white" : "border-line-strong bg-sheet"}`}>
                  {ticked && <Icon name="check" className="h-4 w-4" />}
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-lg font-bold leading-tight ${ticked ? "text-text-2" : "text-ink"}`}>{task.title}</p>
                <p className="mt-0.5 leading-snug text-text-2">{task.body}</p>
              </div>
              {ticked ? null : !href ? (
                <button type="button" className={action} onClick={() => setAsking(true)}>{task.action}</button>
              ) : href.startsWith("http") ? (
                <a href={href} target="_blank" rel="noreferrer" className={action} onClick={() => mark(key)}>{task.action}</a>
              ) : (
                <Link href={href} className={action}>{task.action}</Link>
              )}
            </li>
          );
        })}
      </ul>
      <WhatsAppAskSheet open={asking} onClose={() => setAsking(false)} onSent={() => mark("ask")} slug={slug} businessName={businessName} />
    </section>
  );
}
