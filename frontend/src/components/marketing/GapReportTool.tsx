"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/hub/Icons";
import { Button, Card, ErrorState, Field, Skeleton } from "@/components/ui";
import { emailGapReport, fetchGapReport, GapApiError, type GapBusiness, type GapReport } from "@/lib/gap/api";
import { googleText } from "@/lib/i18n/owner/tools";
import { searchPlaces, type PlaceSearchResult } from "@/lib/signup/api";
import { Price } from "@/lib/pricing";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function GapReportTool() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [report, setReport] = useState<GapReport | null>(null);
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  async function search(text = query) {
    if (text.trim().length < 3) {
      setSearchError("Type at least 3 letters of your business name and area.");
      return;
    }
    setSearching(true);
    setSearchError(null);
    setReport(null);
    try {
      setResults(await searchPlaces(text.trim()));
    } catch {
      setSearchError("We couldn't search right now. Please try again in a moment.");
    } finally {
      setSearching(false);
    }
  }

  // The home page sends the shop here as ?q=, already typed: run it once, no second tap.
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    const q = new URLSearchParams(window.location.search).get("q")?.trim().slice(0, 120);
    if (!q) return;
    queueMicrotask(() => {
      setQuery(q);
      void search(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

  async function pick(id: string) {
    setPlaceId(id);
    setLoadingReport(true);
    setReportError(null);
    try {
      setReport(await fetchGapReport(id));
    } catch (e) {
      setReportError(
        e instanceof GapApiError && e.status === 429
          ? "You've run a lot of reports. Please try again in an hour."
          : "We couldn't build your report. Please try another listing."
      );
    } finally {
      setLoadingReport(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
          className="flex flex-col sm:flex-row gap-3 sm:items-end"
        >
          <div className="flex-1">
            <Field
              label="Your shop’s name and area"
              placeholder="e.g. Sharma General Store, Indiranagar"
              value={query}
              error={searchError}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button type="submit" loading={searching} className="sm:min-w-[140px]">
            Check my shop
          </Button>
        </form>

        {results && !report && !loadingReport && (
          <div className="mt-4">
            {results.length === 0 ? (
              <p className="text-sm text-text-2">No match. Try adding your area, like &ldquo;Sharma Store Indiranagar&rdquo;. Not on Google yet?{" "}
                <Link href="/get-on-google" className="font-semibold text-accent-hover underline underline-offset-4">Here is how to get listed, free</Link>.
              </p>
            ) : (
              <>
                <p className="text-sm font-semibold text-ink mb-2">Pick your listing</p>
                <ul className="flex flex-col gap-2">
                  {results.map((r) => (
                    <li key={r.place_id}>
                      <button
                        onClick={() => pick(r.place_id)}
                        className="w-full text-left min-h-[56px] rounded-xl border border-line-strong bg-sheet hover:border-accent hover:bg-accent-50/40 px-4 py-3 cursor-pointer transition-colors"
                      >
                        <span className="block font-semibold text-ink">{r.name}</span>
                        <span className="block text-sm text-text-2">
                          {r.address}
                          {!r.partial && r.review_count != null && ` · ${r.rating ?? "–"}★ (${r.review_count} reviews)`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </Card>

      {loadingReport && (
        <div aria-busy="true" aria-label="Building your report" className="flex flex-col gap-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-56" />
        </div>
      )}

      {reportError && <ErrorState message={reportError} onRetry={placeId ? () => pick(placeId) : undefined} />}

      {report && placeId && <ReportView report={report} placeId={placeId} />}
    </div>
  );
}

function ReportView({ report, placeId }: { report: GapReport; placeId: string }) {
  const rows: (GapBusiness & { you?: boolean })[] = [{ ...report.business, you: true }, ...report.competitors].sort(
    (a, b) => (b.review_count ?? 0) - (a.review_count ?? 0)
  );
  const words = googleText.en.checks;
  const done = report.checks.filter((c) => c.ok).length;
  const max = Math.max(...rows.map((r) => r.review_count ?? 0), 1);

  return (
    <div className="flex flex-col gap-5">
      <section className="v2-sheet p-5 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-display text-2xl text-ink sm:text-3xl">{report.business.name}</h2>
          <p className="font-display text-xl text-accent-hover tabular-nums">{done} of {report.checks.length} done</p>
        </div>
        <ul className="mt-4 divide-y divide-line">
          {[...report.checks].sort((a, b) => Number(a.ok) - Number(b.ok)).map((c) => (
            <li key={c.key} className="flex items-start gap-3 py-3">
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${c.ok ? "bg-accent text-white" : "border-2 border-gold bg-gold/15"}`}>
                {c.ok && <Icon name="check" className="h-4 w-4" />}
                <span className="sr-only">{c.ok ? "Done" : "Missing"}</span>
              </span>
              <span className="min-w-0">
                <span className={`block text-lg leading-snug ${c.ok ? "text-text-2" : "font-semibold text-ink"}`}>{c.ok ? words[c.key].ok : words[c.key].todo}</span>
                {!c.ok && c.key !== "website" && <span className="mt-0.5 block text-text-2">{words[c.key].how}</span>}
                {!c.ok && c.key === "website" && <span className="mt-0.5 block text-text-2">No website? Revyu gives you a shop page you can use here.</span>}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <Card title="You and the shops nearby" description={report.headline}>
        <ul className="flex flex-col gap-4">
          {rows.map((r) => {
            const pct = Math.max(4, Math.round(((r.review_count ?? 0) / max) * 100));
            return (
              <li key={r.place_id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className={`truncate ${r.you ? "font-bold text-ink" : "text-text-2"}`}>
                    {r.name}
                    {r.you && " (you)"}
                  </span>
                  <span className="tabular-nums shrink-0 text-ink font-semibold">
                    {r.review_count ?? "–"} reviews · {r.rating ?? "–"}★
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-paper-subtle overflow-hidden" aria-hidden>
                  <div className={`h-full rounded-full ${r.you ? "bg-accent" : "bg-line-strong"}`} style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-text-2 mt-5">
          Public Google data
          {report.compared_with ? <>: shops Google shows for &ldquo;{report.compared_with}&rdquo; within 3 km</> : ""}. Reviews come from customers who choose to write them, so nobody
          can promise you a number or a position.
        </p>
      </Card>

      <EmailCapture key={placeId} placeId={placeId} businessName={report.business.name} />
    </div>
  );
}

function EmailCapture({ placeId, businessName }: { placeId: string; businessName: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function send() {
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await emailGapReport(placeId, email.trim());
      setSent(true);
    } catch (e) {
      setError(
        e instanceof GapApiError && e.status === 429
          ? "Too many requests. Please try again in an hour."
          : "We couldn't send that. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="grid gap-5 sm:grid-cols-2 sm:items-center">
        <div>
          <h2 className="font-display text-xl text-ink">Start fixing it today</h2>
          <p className="text-sm text-text-2 mt-1">
            You can fix all of this. Revyu shows you how, one small step at a time, and the QR on your counter lets every customer speak up for you. <Price plan="monthly" suffix="/month, " fallback="" />15 days free.
          </p>
          <Link
            href={`/signup?place=${encodeURIComponent(placeId)}&name=${encodeURIComponent(businessName)}`}
            className="btn-primary mt-4 min-h-[48px] w-full sm:w-auto"
          >
            Start free for 15 days
          </Link>
        </div>
        <div className="sm:border-l sm:border-line sm:pl-5">
          {sent ? (
            <p role="status" className="text-sm text-ink font-semibold">
              Sent. Check your inbox for your gap report.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex flex-col gap-3"
              noValidate
            >
              <Field
                label="Email me this report"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                error={error}
                hint="We use your email once, to send the report."
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" variant="secondary" loading={busy}>
                Send my report
              </Button>
            </form>
          )}
        </div>
      </div>
    </Card>
  );
}
