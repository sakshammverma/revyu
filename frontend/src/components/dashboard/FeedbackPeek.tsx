"use client";

import Link from "next/link";
import { useState } from "react";

import { ACTION, ACTION_ICON, ACTION_ROW, ageLabel, contactActions, resolveSpan } from "@/components/dashboard/FeedbackInbox";
import { Icon } from "@/components/hub/Icons";
import { useOwner } from "@/components/portal/OwnerContext";
import { useToast } from "@/components/ui";
import { handledAsDemo, resolveFeedback, type FeedbackItem } from "@/lib/dashboard/api";
import { common } from "@/lib/i18n/owner/common";
import { useOwnerLang } from "@/lib/i18n/owner/core";
import { feedbackText } from "@/lib/i18n/owner/dashboard";

/**
 * The newest unanswered private messages, on the Overview itself: read, call or
 * message the customer, and mark it resolved without opening the inbox. Shown
 * only when something is waiting.
 */
export function FeedbackPeek({ items, openCount }: { items: FeedbackItem[]; openCount: number }) {
  const { toast } = useToast();
  const [now] = useState(() => Date.now());
  const [done, setDone] = useState<Set<string>>(new Set());
  const { outlet, adjustUnread } = useOwner();
  const lang = useOwnerLang();
  const t = feedbackText[lang];

  const mark = (id: string, resolved: boolean) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (resolved) next.add(id);
      else next.delete(id);
      return next;
    });

  async function setResolved(id: string, resolved: boolean, offerUndo = true) {
    mark(id, resolved);
    adjustUnread(resolved ? -1 : 1);
    try {
      await resolveFeedback(id, resolved);
      toast(resolved ? t.markedResolved : t.reopened, {
        ...(offerUndo && { actionLabel: common[lang].undo, onAction: () => setResolved(id, !resolved, false) }),
      });
    } catch (e) {
      mark(id, !resolved);
      adjustUnread(resolved ? 1 : -1);
      if (!handledAsDemo(e)) toast(t.couldntSave, { tone: "error" });
    }
  }

  const shown = items.filter((i) => !done.has(i.id));
  const waiting = openCount - (items.length - shown.length);
  if (waiting <= 0) return null;
  const elsewhere = waiting - shown.length;

  return (
    <section className="@container overflow-hidden rounded-[var(--r-card)] bg-sky text-ink">
      <header className="flex items-center gap-3 px-4 sm:px-6 pt-4 sm:pt-6 pb-1">
        <span aria-hidden className="h-11 w-11 shrink-0 rounded-xl bg-night text-white flex items-center justify-center">
          <Icon name="mail" className="h-6 w-6" />
        </span>
        <h2 className="flex-1 min-w-0 font-display text-[1.6rem] font-extrabold! leading-[1.05] tracking-[-0.02em] text-ink sm:text-3xl">
          <span className="tabular-nums">{waiting}</span>
          {t.peekNeedsReply(waiting)}
        </h2>
        <Link
          href="/app/feedback"
          className="shrink-0 inline-flex items-center min-h-[44px] -my-2 font-bold text-ink underline underline-offset-4"
        >
          <span className="hidden sm:inline">{t.openInbox}</span>
          <span className="sm:hidden">{t.inbox}</span>
          <span aria-hidden>&nbsp;→</span>
        </Link>
      </header>

      {/* The newest two (one on a phone), one line each: enough to act on, without pushing the numbers off screen. */}
      <ul>
        {shown.slice(0, 2).map((item, i) => {
          const actions = item.contact ? contactActions(item.contact, lang, outlet.business_name) : [];
          return (
            <li key={item.id} className={`px-4 sm:px-6 py-4 flex-col @3xl:flex-row @3xl:items-center gap-3 @3xl:gap-4 ${i > 0 ? "hidden sm:flex" : "flex"}`}>
              <div className="min-w-0 flex-1">
                <div className="voice px-4 py-3">
                  <p className="text-lg leading-snug font-semibold text-ink line-clamp-3 @3xl:line-clamp-1 break-words">{item.message}</p>
                </div>
                <p className="mt-6 pl-1 text-sm font-semibold text-ink tabular-nums truncate">
                  {item.rating ? `${item.rating}★ · ` : ""}
                  {ageLabel(item.created_at, now, lang)}
                  {item.contact ? ` · ${item.contact}` : ""}
                </p>
              </div>
              <div className={`${ACTION_ROW} sm:flex-wrap @3xl:shrink-0`}>
                {actions.map((a) => (
                  <a
                    key={a.kind}
                    href={a.href}
                    target={a.href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className={`${ACTION} bg-night text-white hover:bg-accent-hover`}
                  >
                    <Icon name={ACTION_ICON[a.kind]} className="w-4 h-4" />
                    {a.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setResolved(item.id, true)}
                  className={`${ACTION} ${resolveSpan(actions.length)} bg-white text-ink hover:bg-mint-50 cursor-pointer`}
                >
                  <Icon name="check" className="w-4 h-4" />
                  {t.markResolved}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {elsewhere > 0 && shown.length === 0 && (
        <p className="px-4 sm:px-5 py-2.5 text-sm text-ink">{t.waitingInInbox(elsewhere)}</p>

      )}
    </section>
  );
}
