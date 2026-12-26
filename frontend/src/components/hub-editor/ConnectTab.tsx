"use client";

import { useEffect, useState } from "react";

import type { TabProps } from "@/components/hub-editor/PageTab";
import { Btn, Card, EmptyState, STICKY_ACTIONS, Switch } from "@/components/ui/kit";
import { handledAsDemo } from "@/lib/dashboard/api";
import { HubApiError, type EditorLink } from "@/lib/hub/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { connectTabText } from "@/lib/i18n/owner/hubEditor";

// Labels and placeholders per kind are in connectTabText.kinds.
const KINDS = ["instagram", "facebook", "youtube", "whatsapp", "website", "phone", "email", "google_maps", "custom"] as const;
type Kind = (typeof KINDS)[number];
const isKind = (k: string): k is Kind => (KINDS as readonly string[]).includes(k);

// Website-style links must parse as a URL with a real host; the other kinds (handles, numbers) are normalised on the server.
function validAddress(l: EditorLink): boolean {
  if (l.kind !== "website" && l.kind !== "custom") return true;
  const raw = l.url.trim();
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return u.hostname.includes(".");
  } catch {
    return false;
  }
}

export function ConnectTab({ api, state, reload, toast, onDirtyChange }: TabProps) {
  const [links, setLinks] = useState<EditorLink[]>(state.links);
  // Stable React keys that travel with a row when it is moved or removed (rows have no id until saved).
  const [keys, setKeys] = useState(() => state.links.map(() => crypto.randomUUID()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = JSON.stringify(links) !== JSON.stringify(state.links);
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);
  const t = useStrings(connectTabText);

  const update = (i: number, patch: Partial<EditorLink>) => setLinks(links.map((l, n) => (n === i ? { ...l, ...patch } : l)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= links.length) return;
    const next = [...links];
    [next[i], next[j]] = [next[j], next[i]];
    setLinks(next);
    const k = [...keys];
    [k[i], k[j]] = [k[j], k[i]];
    setKeys(k);
  };
  const remove = (i: number) => {
    setLinks(links.filter((_, n) => n !== i));
    setKeys(keys.filter((_, n) => n !== i));
  };

  async function save() {
    const bad = links.find((l) => l.url.trim() && !validAddress(l));
    if (bad) {
      setError(t.badAddress(bad.url.trim()));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.saveLinks(links.filter((l) => l.url.trim()));
      await reload("connect");
      toast(t.saved);
    } catch (e) {
      if (!handledAsDemo(e)) setError(e instanceof HubApiError ? e.message : t.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card title={t.title} hint={t.hint}>
        {state.google_maps_auto && !links.some((l) => l.kind === "google_maps") && (
          <p className="text-sm text-success-strong bg-success-50 rounded-lg px-3 py-2 mb-3">
            {t.mapsAuto}
          </p>
        )}
        {links.length === 0 ? (
          <EmptyState title={t.emptyTitle} body={t.emptyBody} />
        ) : (
          <ul className="flex flex-col gap-3">
            {links.map((l, i) => {
              const k = isKind(l.kind) ? t.kinds[l.kind] : undefined;
              return (
                <li key={keys[i] ?? i} className="rounded-xl border border-line p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={t.linkType}
                      value={l.kind}
                      onChange={(e) => update(i, { kind: e.target.value })}
                      className="rounded-lg border border-line-strong bg-white px-3 py-2.5 text-sm font-medium flex-1 min-w-0"
                    >
                      {KINDS.map((x) => <option key={x} value={x}>{t.kinds[x].label}</option>)}
                    </select>
                    <Switch label={t.showLink} checked={l.enabled} onChange={(v) => update(i, { enabled: v })} />
                  </div>
                  <input
                    aria-label={t.linkAddress}
                    value={l.url}
                    onChange={(e) => update(i, { url: e.target.value })}
                    placeholder={k?.placeholder}
                    className="w-full rounded-lg border border-line-strong px-3.5 py-2.5 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
                  />
                  {(l.kind === "custom" || l.kind === "website") && (
                    <input
                      aria-label={t.buttonLabel}
                      value={l.label ?? ""}
                      onChange={(e) => update(i, { label: e.target.value })}
                      placeholder={t.buttonLabel}
                      maxLength={60}
                      className="w-full rounded-lg border border-line-strong px-3.5 py-2 text-sm"
                    />
                  )}
                  <div className="flex gap-2 text-sm">
                    <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="px-3 min-h-[44px] text-text-2 disabled:opacity-30">{t.up}</button>
                    <button type="button" disabled={i === links.length - 1} onClick={() => move(i, 1)} className="px-3 min-h-[44px] text-text-2 disabled:opacity-30">{t.down}</button>
                    <button type="button" onClick={() => remove(i)} className="px-3 min-h-[44px] text-alert ml-auto">{t.remove}</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {error && <p className="text-sm text-alert mt-3" role="alert">{error}</p>}
        <div className={STICKY_ACTIONS}>
          <Btn variant="light" onClick={() => { setLinks([...links, { kind: "instagram", label: null, url: "", enabled: true }]); setKeys([...keys, crypto.randomUUID()]); }}>{t.addLink}</Btn>
          <Btn onClick={save} busy={busy} disabled={!dirty}>{t.saveLinks}</Btn>
        </div>
      </Card>
    </div>
  );
}
