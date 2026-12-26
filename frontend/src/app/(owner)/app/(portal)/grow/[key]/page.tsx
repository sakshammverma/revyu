"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { Card, ErrorState, Skeleton } from "@/components/ui";
import { Btn, TextArea, TextInput } from "@/components/ui/kit";
import { handledAsDemo } from "@/lib/dashboard/api";
import { HubApiError, growthApi } from "@/lib/hub/api";
import { growText } from "@/lib/i18n/owner/account";
import { common } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";
import { useAsync } from "@/lib/useAsync";

export default function ServiceDetailPage() {
  const { key } = useParams<{ key: string }>();
  const router = useRouter();
  const services = useAsync(() => growthApi.services(), []);
  const service = services.data?.items.find((s) => s.key === key) ?? null;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [brief, setBrief] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useStrings(growText);
  const c = useStrings(common);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!service || busy) return;
    setBusy(true);
    setError(null);
    try {
      const req = await growthApi.create({ service_key: service.key, brief: brief || null, answers });
      router.push(`/app/grow/requests/${req.id}`);
    } catch (err) {
      if (err instanceof HubApiError && err.code === "ALREADY_REQUESTED") {
        // Take them to the request they already have, not back to the list.
        router.push(err.id ? `/app/grow/requests/${err.id}` : "/app/grow");
        return;
      }
      if (!handledAsDemo(err)) setError(err instanceof HubApiError ? err.message : t.sendFailed);
      setBusy(false);
    }
  }

  if (!service) {
    if (services.loading) return <Skeleton className="h-64 rounded-2xl" />;
    if (services.error) return <ErrorState message={t.loadServiceError} onRetry={services.reload} />;
    return <p className="text-sm text-text-2">{t.serviceNotFound} <Link className="underline" href="/app/grow">{c.back}</Link></p>;
  }

  return (
    <>
      <div>
        <Link href="/app/grow" className="mb-1 inline-flex min-h-[44px] items-center text-sm font-semibold text-ink">{t.allServices}</Link>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{service.name}</h1>
        <p className="text-text-2 mt-1">{service.tagline}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px] items-start">
        <div className="flex flex-col gap-4">
          {service.description_md && <Card><p className="text-sm text-ink leading-relaxed whitespace-pre-line">{service.description_md}</p></Card>}
          {service.deliverables.length > 0 && (
            <Card title={t.whatYouGet}>
              <ul className="flex flex-col gap-2">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex gap-2.5 text-sm text-ink"><span aria-hidden className="text-success-strong font-bold">✓</span>{d}</li>
                ))}
              </ul>
              {service.lead_time_days && <p className="text-xs text-text-2 mt-4">{t.turnaround(service.lead_time_days)}</p>}
            </Card>
          )}
        </div>

        <form onSubmit={submit}>
          <Card title={t.requestQuote} description={t.requestQuoteNote}>
            <div className="flex flex-col gap-3">
              {service.questions.map((q) =>
                q.type === "choice" ? (
                  <label key={q.key} className="text-sm font-medium text-ink flex flex-col gap-1">
                    {q.label}
                    <select required value={answers[q.key] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })} className="rounded-lg border border-line-strong bg-white px-3 py-2.5 text-base">
                      <option value="">{t.choose}</option>
                      {q.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </label>
                ) : (
                  <TextInput key={q.key} label={q.label} required maxLength={500} value={answers[q.key] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })} />
                )
              )}
              <TextArea label={t.anythingElse} maxLength={2000} value={brief} onChange={(e) => setBrief(e.target.value)} />
              {error && <p className="text-sm text-alert" role="alert">{error}</p>}
              <Btn type="submit" busy={busy}>{t.sendRequest}</Btn>
            </div>
          </Card>
        </form>
      </div>
    </>
  );
}
