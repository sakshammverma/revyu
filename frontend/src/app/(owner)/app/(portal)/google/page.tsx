"use client";

import { useEffect, useState } from "react";

import { LANG_OPTIONS } from "@/components/dashboard/WhatsAppAsk";
import { Icon } from "@/components/hub/Icons";
import { LockedNotice } from "@/components/portal/LockedNotice";
import { useOwner } from "@/components/portal/OwnerContext";
import { PageTitle } from "@/components/portal/PageTitle";
import { Button, ErrorState, Skeleton, useToast } from "@/components/ui";
import { Btn, Card, Segmented, Switch } from "@/components/ui/kit";
import { handledAsDemo, isDashboardLocked } from "@/lib/dashboard/api";
import { getGoogleCheck, getSite, getTopics, saveTopics, setSite, type Topic } from "@/lib/dashboard/tools";
import { HubApiError } from "@/lib/hub/api";
import { common } from "@/lib/i18n/owner/common";
import { useOwnerLang, useStrings, type OwnerLang } from "@/lib/i18n/owner/core";
import { insightsText } from "@/lib/i18n/owner/dashboard";
import { googleText, REPLIES } from "@/lib/i18n/owner/tools";
import { useAsync } from "@/lib/useAsync";

const MANAGE = "https://business.google.com/";

export default function GooglePage() {
  const { outlet } = useOwner();
  const t = useStrings(googleText);
  const li = useStrings(insightsText);
  const locked = isDashboardLocked(outlet.state);
  const check = useAsync(() => (locked ? Promise.resolve(null) : getGoogleCheck(outlet.outlet_id)), [outlet.outlet_id, locked]);

  // The Today list links to a card further down; the cards above it load late, so scroll once they are in.
  const ready = !check.loading;
  useEffect(() => {
    if (ready && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [ready]);

  if (locked)
    return (
      <>
        <PageTitle title={t.title} />
        <LockedNotice headline={li.lockedHeadline} body={li.lockedBody} />
      </>
    );
  return (
    <>
      <PageTitle title={t.title} sub={t.subtitle} />
      <Listing check={check} />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2 lg:items-start">
        <ShopPageCard />
        <TopicsCard />
      </div>
      <ReplyCard placeId={check.data?.place_id ?? null} />
    </>
  );
}

function Listing({ check }: { check: { data: Awaited<ReturnType<typeof getGoogleCheck>> | null; error: unknown; reload: () => void } }) {
  const t = useStrings(googleText);
  if (check.error && !check.data) {
    const code = check.error instanceof HubApiError ? check.error : null;
    if (code?.code === "NO_LISTING") return <Card title={t.checkTitle}><p className="text-text-2">{t.noListing}</p></Card>;
    if (code?.status === 429) return <Card title={t.checkTitle}><p className="text-text-2">{t.checkLimit}</p></Card>;
    return <ErrorState message={t.checkFailed} onRetry={check.reload} />;
  }
  if (!check.data)
    return (
      <div role="status" aria-label={t.checking}>
        <Skeleton className="h-80" />
      </div>
    );
  const { checks, business, place_id } = check.data;
  const ok = checks.filter((c) => c.ok).length;
  // What is left comes first: that is the reason to open this page.
  const ordered = [...checks].sort((a, b) => Number(a.ok) - Number(b.ok));
  return (
    <section className="v2-sheet p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl text-ink">{t.checkTitle}</h2>
          <p className="text-text-2">{business.name}</p>
        </div>
        <p className="font-display text-2xl text-ink tabular-nums">{t.score(ok, checks.length)}</p>
      </div>
      <div aria-hidden className="mt-3 flex gap-1.5">
        {ordered.map((c, i) => (
          <span key={c.key} className={`h-2.5 flex-1 rounded-full ${i < ok ? "bg-accent" : "bg-line-strong"}`} />
        ))}
      </div>
      {ok === checks.length && <p className="mt-4 text-ink">{t.allDone}</p>}
      <ul className="mt-4 divide-y divide-line">
        {ordered.map((c) => {
          const words = t.checks[c.key];
          return (
            <li key={c.key} className="flex items-start gap-3 py-3">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${c.ok ? "bg-accent text-white" : "border-2 border-gold bg-gold/15"}`}
              >
                {c.ok && <Icon name="check" className="h-4 w-4" />}
                <span className="sr-only">{c.ok ? t.done : t.todo}</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className={c.ok ? "text-text-2" : "font-semibold text-ink"}>{c.ok ? words.ok : words.todo}</p>
                {!c.ok && <p className="mt-0.5 text-sm text-text-2">{words.how}</p>}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {ok < checks.length && (
          <a href={MANAGE} target="_blank" rel="noreferrer" className="inline-flex min-h-[48px] items-center rounded-[var(--r-control)] bg-accent px-5 font-semibold text-white hover:bg-accent-hover">
            {t.manage}
          </a>
        )}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.name)}&query_place_id=${encodeURIComponent(place_id)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[48px] items-center rounded-[var(--r-control)] border border-line-strong bg-sheet px-5 font-semibold text-ink hover:bg-paper-subtle"
        >
          {t.openListing}
        </a>
      </div>
      {ok < checks.length && <p className="mt-2 text-sm text-text-2">{t.manageNote}</p>}
    </section>
  );
}

function ShopPageCard() {
  const { outlet } = useOwner();
  const t = useStrings(googleText);
  const c = useStrings(common);
  const { toast } = useToast();
  const site = useAsync(() => getSite(outlet.outlet_id), [outlet.outlet_id]);
  const [published, setPublished] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  if (!site.data) return site.error ? <ErrorState message={c.somethingWrong} onRetry={site.reload} /> : <Skeleton className="h-56" />;
  const { missing, path } = site.data;
  const on = published ?? site.data.published;
  const url = `${window.location.origin}${path}`;

  async function toggle(next: boolean) {
    setPublished(next);
    try {
      setPublished((await setSite(outlet.outlet_id, next)).published);
    } catch (e) {
      setPublished(!next);
      if (!handledAsDemo(e)) toast(c.couldntSave, { tone: "error" });
    }
  }

  return (
    <Card
      title={t.siteTitle}
      hint={t.siteBody}
      action={<Switch label={t.siteSwitch} checked={on} disabled={missing.length > 0} onChange={toggle} />}
    >
      {missing.length > 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-ink">{t.siteNeeds(missing.map((m) => t.siteMissing[m]).join(t.and))}</p>
          <Button href="/app/hub" variant="secondary">{t.addDetails}</Button>
        </div>
      ) : on ? (
        <div className="flex flex-col gap-3">
          <p role="status" className="font-semibold text-accent-hover">{t.siteLive}</p>
          <p className="break-all rounded-[var(--r-control)] bg-mint-50 px-4 py-3 text-ink">{url.replace(/^https?:\/\//, "")}</p>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true), () => {})}>{copied ? t.copied : t.copyLink}</Btn>
            <a href={path} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-xl border border-line-strong bg-white px-5 text-sm font-semibold text-ink hover:border-ink">
              {t.openPage}
            </a>
          </div>
        </div>
      ) : (
        <p role="status" className="text-text-2">{t.siteOff}</p>
      )}
    </Card>
  );
}

function TopicsCard() {
  const { outlet } = useOwner();
  const t = useStrings(googleText);
  const c = useStrings(common);
  const { toast } = useToast();
  const loaded = useAsync(() => getTopics(outlet.outlet_id), [outlet.outlet_id]);
  const [edited, setEdited] = useState<Topic[] | null>(null);
  const [text, setText] = useState("");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!loaded.data) return loaded.error ? <ErrorState message={c.somethingWrong} onRetry={loaded.reload} /> : <Skeleton className="h-56" />;
  const max = loaded.data.max;
  const topics = edited ?? loaded.data.topics;
  const full = topics.length >= max;

  function change(next: Topic[]) {
    setEdited(next);
    setDirty(true);
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const label = text.trim().replace(/\s+/g, " ");
    if (label.length < 2 || full) return;
    if (!topics.some((x) => x.label.toLowerCase() === label.toLowerCase())) change([...topics, { id: null, label }]);
    setText("");
    setError(null);
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      setEdited((await saveTopics(outlet.outlet_id, topics)).topics);
      setDirty(false);
      toast(t.topicsSaved);
    } catch (e) {
      if (e instanceof HubApiError && e.code === "NOT_A_SERVICE") setError(t.topicsNotAService(e.message));
      else if (!handledAsDemo(e)) setError(c.couldntSave);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="topics" className="scroll-mt-20">
      <Card title={t.topicsTitle} hint={t.topicsBody}>
        <ul className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <li key={topic.id ?? topic.label} className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-mint pl-4 pr-1 font-semibold text-ink">
              {topic.label}
              <button
                type="button"
                aria-label={t.topicsRemove(topic.label)}
                disabled={topics.length === 1}
                onClick={() => change(topics.filter((x) => x !== topic))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-text-2 hover:text-ink disabled:opacity-30"
              >
                <span aria-hidden>✕</span>
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={add} className="mt-4 flex gap-2">
          <input
            aria-label={t.topicsLabel}
            value={text}
            maxLength={40}
            disabled={full}
            placeholder={t.topicsPlaceholder}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[48px] w-full min-w-0 rounded-lg border border-line-strong bg-white px-3.5 text-base text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 disabled:bg-bg"
          />
          <Btn type="submit" variant="light" disabled={full || text.trim().length < 2}>{t.topicsAdd}</Btn>
        </form>
        {error && <p role="alert" className="mt-2 text-sm text-alert">{error}</p>}
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm text-text-2 tabular-nums">{t.topicsCount(topics.length, max)}</p>
          <Btn onClick={save} busy={busy} disabled={!dirty}>{c.save}</Btn>
        </div>
      </Card>
    </div>
  );
}

function ReplyCard({ placeId }: { placeId: string | null }) {
  const { outlet } = useOwner();
  const t = useStrings(googleText);
  const ownerLang = useOwnerLang();
  const [lang, setLang] = useState<OwnerLang>(ownerLang);
  const [kind, setKind] = useState<keyof (typeof REPLIES)["en"]>("happy");
  const [typed, setTyped] = useState<{ for: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const template = `${lang}:${kind}`;
  // Switching the kind or language starts from its own words again.
  const text = typed?.for === template ? typed.text : REPLIES[lang][kind](outlet.business_name);
  const pick = (fn: () => void) => () => {
    setCopied(false);
    fn();
  };
  return (
    <div id="reply" className="scroll-mt-20">
      <Card title={t.replyTitle} hint={t.replyBody}>
        <div className="flex flex-wrap gap-3">
          <Segmented
            label={t.replyKind}
            value={kind}
            onChange={(v) => pick(() => setKind(v))()}
            options={[
              { value: "happy", label: t.replyHappy },
              { value: "mixed", label: t.replyMixed },
              { value: "unhappy", label: t.replyUnhappy },
            ]}
          />
          <Segmented label={t.replyLang} value={lang} onChange={(v) => pick(() => setLang(v))()} options={LANG_OPTIONS} />
        </div>
        <textarea
          aria-label={t.replyTitle}
          lang={lang}
          rows={5}
          value={text}
          onChange={(e) => {
            setCopied(false);
            setTyped({ for: template, text: e.target.value });
          }}
          className="mt-4 w-full rounded-lg border border-line-strong bg-white px-3.5 py-3 text-base text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}>{copied ? t.copied : t.copyReply}</Btn>
          <a
            href={placeId ? `https://search.google.com/local/reviews?placeid=${encodeURIComponent(placeId)}` : MANAGE}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-line-strong bg-white px-5 text-sm font-semibold text-ink hover:border-ink"
          >
            {t.openReviews}
          </a>
        </div>
      </Card>
    </div>
  );
}
