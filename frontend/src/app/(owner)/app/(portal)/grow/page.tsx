"use client";

import Link from "next/link";

import { Card, EmptyState, ErrorState, Skeleton, StatusPill } from "@/components/ui";
import { growthApi } from "@/lib/hub/api";
import { growText } from "@/lib/i18n/owner/account";
import { formatDay, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { useAsync } from "@/lib/useAsync";

const ICON: Record<string, string> = {
  website: "▤",
  landing_video: "▶",
  content_pipeline: "✎",
  instagram_automation: "◎",
  whatsapp_automation: "✉",
};

export default function GrowPage() {
  const t = useStrings(growText);
  const lang = useOwnerLang();
  const data = useAsync(async () => {
    const [s, r] = await Promise.all([growthApi.services(), growthApi.requests()]);
    return { services: s.items, requests: r.items };
  }, []);
  const services = data.data?.services ?? null;
  const requests = data.data?.requests ?? [];

  const openFor = (key: string) =>
    requests.find((r) => r.service_key === key && ["requested", "quoted", "accepted", "in_progress"].includes(r.status));

  return (
    <>
      <div>
        <h1 className="font-display text-[2rem] sm:text-[2.75rem] leading-none text-ink">{t.title}</h1>
        <p className="text-sm text-text-2 mt-1">{t.intro}</p>
      </div>

      {data.error ? <ErrorState message={t.loadServicesError} onRetry={data.reload} /> : null}
      {!services && !data.error && <Skeleton className="h-48 rounded-2xl" />}
      {services && services.length === 0 && (
        <EmptyState title={t.noServices} body={t.noServicesBody} />
      )}

      {requests.length > 0 && (
        <Card title={t.yourRequests}>
          <ul className="divide-y divide-line">
            {requests.map((r) => (
              <li key={r.id}>
                <Link href={`/app/grow/requests/${r.id}`} className="flex items-center justify-between gap-3 min-h-[56px] py-2">
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink truncate">{r.service_name}</span>
                    <span className="block text-xs text-text-2">{t.requestedOn(formatDay(r.created_at, lang))}</span>
                  </span>
                  <StatusPill tone={r.status === "quoted" ? "warning" : "neutral"}>{t.status[r.status] ?? r.status}</StatusPill>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {services && (
        <ul className="grid gap-4 sm:gap-5 sm:grid-cols-2 xl:grid-cols-6">
          {services.map((s, i) => {
            const open = openFor(s.key);
            return (
              <li key={s.id} className={i < 2 ? "xl:col-span-3" : "xl:col-span-2"}>
                <Link
                  href={open ? `/app/grow/requests/${open.id}` : `/app/grow/${s.key}`}
                  className={`${i === 0 ? "night-surface rounded-[var(--r-card)]" : i === 1 ? "mint-surface rounded-[var(--r-card)]" : "v2-sheet"} group p-6 sm:p-7 h-full ${i < 2 ? "min-h-[240px]" : "min-h-[210px]"} flex flex-col gap-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
                >
                  <span aria-hidden className={`w-12 h-12 rounded-[10px] ${i === 0 ? "bg-mint text-ink" : "bg-night text-mint"} flex items-center justify-center text-xl`}>{ICON[s.key] ?? "✦"}</span>
                  <span>
                    <span className={`block font-display leading-tight ${i < 2 ? "text-3xl" : "text-2xl"} ${i === 0 ? "text-white" : "text-ink"}`}>{s.name}</span>
                    <span className={`block text-[15px] mt-2 ${i === 0 ? "text-text-on-dark" : i === 1 ? "text-ink" : "text-text-2"}`}>{s.tagline}</span>
                  </span>
                  <span className={`mt-auto flex items-center justify-between text-sm ${i === 0 ? "text-text-on-dark" : i === 1 ? "text-on-mint" : "text-text-2"}`}>
                    <span>{s.lead_time_days ? t.aboutDays(s.lead_time_days) : t.customTimeline}</span>
                    <span className={`font-semibold group-hover:underline underline-offset-4 ${i === 0 ? "text-mint" : "text-ink"}`}>{open ? t.viewRequest : t.getQuote}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
