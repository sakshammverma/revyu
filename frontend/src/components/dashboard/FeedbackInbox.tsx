"use client";

import { useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { useOwner } from "@/components/portal/OwnerContext";
import { Card, EmptyState, useToast } from "@/components/ui";
import { handledAsDemo, resolveFeedback, type FeedbackItem } from "@/lib/dashboard/api";
import { common } from "@/lib/i18n/owner/common";
import { useOwnerLang, type OwnerLang } from "@/lib/i18n/owner/core";
import { feedbackText } from "@/lib/i18n/owner/dashboard";

type Filter = "open" | "resolved" | "all";

/** Messages per screenful: a long backlog loads in steps instead of one very long page. */
const PAGE = 20;

export function ageLabel(iso: string, now: number, lang: OwnerLang): string {
  const c = common[lang];
  const hours = (now - new Date(iso).getTime()) / 3_600_000;
  if (hours < 1) return c.justNow;
  if (hours < 24) return c.hoursAgo(Math.floor(hours));
  const days = Math.floor(hours / 24);
  return c.daysAgo(days);
}

/**
 * The opening line of a reply, so the owner only types the rest. Neutral on purpose:
 * it thanks and opens a conversation, and never offers anything (CR-2).
 */
export function replyOpener(businessName: string, lang: OwnerLang): string {
  return feedbackText[lang].replyOpener(businessName);
}

export type ContactKind = "call" | "whatsapp" | "email";

/**
 * Call / WhatsApp / Email quick-actions when the customer left a way to reach them.
 * `kind` is stable (icon lookup, React key); `label` is in the owner's language.
 */
export function contactActions(
  contact: string,
  lang: OwnerLang,
  businessName?: string,
): { href: string; kind: ContactKind; label: string }[] {
  const t = feedbackText[lang];
  const digits = contact.replace(/[^\d+]/g, "");
  const isPhone = digits.replace(/\D/g, "").length >= 8 && !contact.includes("@");
  const opener = businessName ? replyOpener(businessName, lang) : "";
  if (isPhone) {
    const wa = digits.replace(/^\+/, "");
    return [
      { href: `tel:${digits}`, kind: "call", label: t.call },
      { href: `https://wa.me/${wa}${opener ? `?text=${encodeURIComponent(opener)}` : ""}`, kind: "whatsapp", label: t.whatsapp },
    ];
  }
  if (contact.includes("@")) {
    const q = businessName
      ? `?subject=${encodeURIComponent(t.emailSubject(businessName))}&body=${encodeURIComponent(opener)}`
      : "";
    return [{ href: `mailto:${contact}${q}`, kind: "email", label: t.email }];
  }
  return [];
}

export function FeedbackInbox({ items: initialItems }: { items: FeedbackItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<Filter>("open");
  const [limit, setLimit] = useState(PAGE);
  const { toast } = useToast();
  const [now] = useState(() => Date.now());
  const { outlet, adjustUnread } = useOwner();
  const lang = useOwnerLang();
  const t = feedbackText[lang];

  async function setResolved(id: string, resolved: boolean, offerUndo = true) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, resolved } : i)));
    adjustUnread(resolved ? -1 : 1);
    try {
      await resolveFeedback(id, resolved);
      toast(resolved ? t.markedResolved : t.reopened, {
        ...(offerUndo && { actionLabel: common[lang].undo, onAction: () => setResolved(id, !resolved, false) }),
      });
    } catch (e) {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, resolved: !resolved } : i)));
      adjustUnread(resolved ? 1 : -1);
      if (!handledAsDemo(e)) toast(t.couldntSave, { tone: "error" });
    }
  }

  const openCount = items.filter((i) => !i.resolved).length;
  const shown = items.filter((i) => (filter === "all" ? true : filter === "open" ? !i.resolved : i.resolved));

  return (
    <>
    {openCount > 0 && (
      <section className="night-surface flex items-center gap-5 rounded-[var(--r-card)] p-6 sm:gap-7 sm:p-8">
        <span className="font-display text-[6rem] font-extrabold! leading-[0.8] text-mint tabular-nums sm:text-[8rem]">{openCount}</span>
        <span className="max-w-[14ch] font-display text-2xl leading-tight text-white sm:text-4xl">{t.peekNeedsReply(openCount)}</span>
      </section>
    )}
    <Card>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div className="min-w-0">
          <h2 className="font-display text-xl text-ink">{t.inboxTitle}</h2>
          <p className="text-sm text-text-2 mt-0.5">{t.inboxSub}</p>
        </div>
        <div role="group" aria-label={t.filterAria} className="flex sm:inline-flex rounded-[var(--r-control)] bg-band-textured p-1 shrink-0 w-full sm:w-auto">
          {(["open", "resolved", "all"] as Filter[]).map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f);
                setLimit(PAGE);
              }}
              className={`flex-1 sm:flex-none px-3.5 min-h-[40px] rounded-md text-sm font-semibold capitalize cursor-pointer transition-colors ${
                filter === f ? "bg-night text-white" : "text-text-2 hover:text-ink"
              }`}
            >
              {t.filters[f]}
              {f === "open" && openCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full bg-mint text-ink text-[12px] tabular-nums">
                  {openCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>
      {shown.length === 0 ? (
        <EmptyState
          icon={filter === "open" && items.length > 0 ? "🎉" : "💬"}
          title={
            filter === "open" && items.length > 0
              ? t.inboxZero
              : items.length === 0
                ? t.noFeedbackYet
                : t.nothingHere
          }
          body={
            items.length === 0
              ? t.emptyBody
              : undefined
          }
        />
      ) : (
        <>
        <ul className="flex flex-col divide-y divide-line border-t border-line">
          {shown.slice(0, limit).map((item) => {
            const actions = item.contact ? contactActions(item.contact, lang, outlet.business_name) : [];
            const stale = !item.resolved && now - new Date(item.created_at).getTime() > 48 * 3_600_000;
            return (
              <li
                key={item.id}
                className={"py-5 last:pb-1"}
              >
                <div className="flex items-center gap-2 text-xs text-text-2">
                  <RatingChip rating={item.rating} noRatingLabel={t.noRating} />

                  <span className="tabular-nums">{ageLabel(item.created_at, now, lang)}</span>
                  {stale && (
                    <span className="px-2 py-0.5 rounded-full bg-alert-50 text-alert font-semibold">{t.waiting2Days}</span>
                  )}
                  {item.resolved && (
                    <span className="ml-auto inline-flex items-center gap-1 text-success-strong font-semibold">
                      <Icon name="check" className="w-3.5 h-3.5" />
                      {t.resolved}
                    </span>
                  )}
                </div>
                <p className={`bubble mt-2.5 text-lg leading-snug font-medium whitespace-pre-wrap break-words ${item.resolved ? "text-text-2" : "text-ink"}`}>
                  {item.message}
                </p>
                {item.contact && <p className="mt-3 pl-1 text-sm text-text-2 break-all">{item.contact}</p>}
                <div className={`${ACTION_ROW} mt-3`}>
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
                  <ResolveButton
                    resolved={item.resolved}
                    onClick={() => setResolved(item.id, !item.resolved)}
                    className={resolveSpan(actions.length)}
                    labels={t}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        {shown.length > limit && (
          <button
            type="button"
            onClick={() => setLimit((n) => n + PAGE)}
            className="mt-3 w-full min-h-[44px] rounded-xl border border-dashed border-line-strong text-sm font-semibold text-ink hover:bg-paper-subtle cursor-pointer"
          >
            {t.showMore(Math.min(PAGE, shown.length - limit))}
            <span className="text-text-2 font-normal">{t.notShown(shown.length - limit)}</span>
          </button>
        )}
        </>
      )}
    </Card>
    </>
  );
}

/** Two thumb-sized columns on a phone (Call + WhatsApp, then "Mark resolved" across); one compact row on wider screens. */
export const ACTION_ROW = "grid grid-cols-2 gap-2 sm:flex";
/** "Mark resolved" fills the row when it would otherwise sit alone in one column. */
export const resolveSpan = (contactActions: number) => (contactActions % 2 === 0 ? "col-span-2" : "");

/** Equal-width and thumb-sized on a phone; compact on wider screens. */
export const ACTION =
  "flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 rounded-[var(--r-control)] text-sm font-semibold whitespace-nowrap transition-[color,background-color,transform] active:scale-[0.97] motion-reduce:active:scale-100";

export const ACTION_ICON: Record<ContactKind, string> = { call: "phone", whatsapp: "whatsapp", email: "mail" };

function RatingChip({ rating, noRatingLabel }: { rating: number | null; noRatingLabel: string }) {
  const low = rating !== null && rating <= 2;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border tabular-nums text-xs font-bold ${
        low ? "bg-alert text-white border-alert" : "bg-paper-subtle text-ink border-transparent"
      }`}
    >
      {rating ? (
        `${rating}★`
      ) : (
        <>
          <span aria-hidden>–</span>
          <span className="sr-only">{noRatingLabel}</span>
        </>
      )}
    </span>
  );
}

function ResolveButton({
  resolved,
  onClick,
  className = "",
  labels,
}: {
  resolved: boolean;
  onClick: () => void;
  className?: string;
  labels: { reopen: string; markResolved: string };
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${ACTION} ${className} sm:ml-auto border border-line-strong bg-sheet text-ink hover:bg-paper-subtle cursor-pointer`}
    >
      {!resolved && <Icon name="check" className="w-4 h-4" />}
      {resolved ? labels.reopen : labels.markResolved}
    </button>
  );
}
