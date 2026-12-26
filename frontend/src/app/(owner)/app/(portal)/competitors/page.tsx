"use client";

import { useState } from "react";

import { Button, Card, EmptyState, ErrorState, Field, Skeleton, useToast } from "@/components/ui";
import {
  addCompetitor,
  DashboardApiError,
  handledAsDemo,
  getCompetitors,
  removeCompetitor,
  type CompetitorsView,
  type Standing,
} from "@/lib/dashboard/api";
import { competitorsText } from "@/lib/i18n/owner/account";
import { useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { competitorHeadline } from "@/lib/i18n/owner/headline";
import { searchPlaces, type PlaceSearchResult } from "@/lib/signup/api";
import { useAsync } from "@/lib/useAsync";

export default function CompetitorsPage() {
  const { data, error, reload } = useAsync(getCompetitors, []);
  const [local, setLocal] = useState<CompetitorsView | null>(null);
  const view = local ?? data;
  const t = useStrings(competitorsText);

  return (
    <>
      <div>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
        <p className="text-sm text-text-2 mt-1">{t.intro}</p>
      </div>

      {error ? (
        <ErrorState message={t.loadError} onRetry={reload} />
      ) : !view ? (
        <Skeleton className="h-64" />
      ) : (
        <>
          <Headline view={view} />
          <Standings view={view} onChange={setLocal} />
          {view.competitors.length < view.limit && <AddCompetitor onChange={setLocal} />}
          <p className="text-xs text-text-2">{t.publicNote}</p>
        </>
      )}
    </>
  );
}

function Headline({ view }: { view: CompetitorsView }) {
  const t = useStrings(competitorsText);
  const lang = useOwnerLang();
  return (
    <section className="night-surface rounded-[var(--r-card)] p-6 sm:p-8">
      <p className="font-semibold text-mint">{t.thisWeek}</p>
      <p className="font-display text-3xl sm:text-5xl leading-[1.05] text-white mt-2 max-w-[22ch]">{competitorHeadline(view, lang)}</p>
    </section>
  );
}

function Delta({ value }: { value: number | null }) {
  const t = useStrings(competitorsText);
  if (value === null) return <span className="text-text-muted text-xs">{t.firstCheckPending}</span>;
  const tone = value > 0 ? "text-success-strong" : "text-text-2";
  return (
    <span className={`tabular-nums font-semibold ${tone}`}>
      {value > 0 ? "+" : ""}
      {value}
      {t.deltaSuffix}
    </span>
  );
}

function Standings({ view, onChange }: { view: CompetitorsView; onChange: (v: CompetitorsView) => void }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const t = useStrings(competitorsText);
  const rows: (Standing & { you?: boolean })[] = [{ ...view.me, you: true }, ...view.competitors];
  const max = Math.max(...rows.map((r) => r.review_count ?? 0), 1);

  async function remove(id: string) {
    setBusy(id);
    try {
      onChange(await removeCompetitor(id));
      toast(t.stopped);
    } catch (e) {
      if (!handledAsDemo(e)) toast(t.removeFailed, { tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card title={t.standingsTitle}>
      <ul className="flex flex-col gap-4">
        {rows.map((r) => (
          <li key={r.id ?? "me"}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <span className={`text-base truncate text-ink ${r.you ? "font-bold" : "font-medium"}`}>
                {r.name}
                {r.you && t.you}
              </span>
              <span className="text-sm tabular-nums text-text-2">
                {t.counts(r.review_count ?? "–", r.rating ?? "–")}
              </span>
            </div>
            <div className="mt-2 h-8 rounded-r-[4px] bg-paper-subtle overflow-hidden" aria-hidden>
              <div
                className={`h-full rounded-r-[4px] ${r.you ? "bg-mint" : "bg-night/25"}`}
                style={{ width: `${Math.max(3, Math.round(((r.review_count ?? 0) / max) * 100))}%` }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-xs">
              <Delta value={r.delta} />
              {r.id && (
                <button
                  onClick={() => remove(r.id!)}
                  disabled={busy === r.id}
                  className="min-h-[44px] px-1 text-text-2 hover:text-alert font-semibold cursor-pointer disabled:opacity-50"
                  aria-label={t.stopFollowingName(r.name)}
                >
                  {t.stopFollowing}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {view.competitors.length === 0 && (
        <div className="mt-4">
          <EmptyState icon="⚑" title={t.emptyTitle} body={t.emptyBody} />
        </div>
      )}
    </Card>
  );
}

function AddCompetitor({ onChange }: { onChange: (v: CompetitorsView) => void }) {
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const t = useStrings(competitorsText);

  async function search() {
    if (query.trim().length < 3) {
      setError(t.minLetters);
      return;
    }
    setSearching(true);
    setError(null);
    try {
      setResults(await searchPlaces(query.trim()));
    } catch {
      setError(t.searchFailed);
    } finally {
      setSearching(false);
    }
  }

  async function add(p: PlaceSearchResult) {
    setAdding(p.place_id);
    setError(null);
    try {
      onChange(await addCompetitor(p.place_id, p.name));
      setResults(null);
      setQuery("");
      toast(t.nowFollowing(p.name));
    } catch (e) {
      if (handledAsDemo(e)) return;
      setError(
        (e instanceof DashboardApiError && t.errors[e.code]) || t.addFailed
      );
    } finally {
      setAdding(null);
    }
  }

  return (
    <Card title={t.followTitle}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
        className="flex flex-col sm:flex-row gap-3 sm:items-end"
      >
        <div className="flex-1">
          <Field
            label={t.fieldLabel}
            placeholder={t.placeholder}
            value={query}
            error={error}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button type="submit" loading={searching}>
          {t.search}
        </Button>
      </form>

      {results && (
        <ul className="mt-4 flex flex-col gap-2">
          {results.length === 0 && <li className="text-sm text-text-2">{t.noMatch}</li>}
          {results.map((r) => (
            <li key={r.place_id} className="flex items-center justify-between gap-3 rounded-[var(--r-control)] bg-bg p-3.5">
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{r.name}</p>
                <p className="text-sm text-text-2 truncate">
                  {r.address}
                  {r.review_count != null && ` · ${r.rating ?? "–"}★ (${r.review_count})`}
                </p>
              </div>
              <Button variant="secondary" loading={adding === r.place_id} disabled={adding !== null} onClick={() => add(r)} className="shrink-0">
                {t.follow}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
