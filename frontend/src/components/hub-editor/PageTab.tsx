"use client";

import { useEffect, useState } from "react";

import { Btn, Card, Segmented, STICKY_ACTIONS, Switch, TextArea, TextInput } from "@/components/ui/kit";
import { HubApiError, type EditorState, type HubApi, type ProfileData } from "@/lib/hub/api";
import { useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { hubModuleName, pageTabText } from "@/lib/i18n/owner/hubEditor";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

type Day = { closed: boolean; open: string; close: string };

function toDays(hours: ProfileData["hours"]): Record<string, Day> {
  const out: Record<string, Day> = {};
  for (const k of DAYS) {
    const slot = hours?.[k]?.[0];
    out[k] = slot ? { closed: false, open: slot[0], close: slot[1] } : { closed: !!hours, open: "09:00", close: "18:00" };
  }
  return out;
}

export interface TabProps {
  api: HubApi;
  state: EditorState;
  reload: (resetForm?: "page" | "connect") => Promise<void>;
  toast: (text: string, kind?: "ok" | "error", undo?: () => void) => void;
  isAdmin: boolean;
  /** Told whenever the tab gains or loses unsaved edits (HubEditor's leave guard). */
  onDirtyChange?: (dirty: boolean) => void;
}

function errText(e: unknown, fallback: string) {
  return e instanceof HubApiError ? e.message : fallback;
}

export function PageTab({ api, state, reload, toast, isAdmin, onDirtyChange }: TabProps) {
  const [profile, setProfile] = useState<ProfileData>(state.profile);
  const [days, setDays] = useState(() => toDays(state.profile.hours));
  const [hoursSet, setHoursSet] = useState(!!state.profile.hours);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  // Module and mode changes save one at a time; the controls wait instead of racing each other.
  const [saving, setSaving] = useState(false);
  const t = useStrings(pageTabText);
  const lang = useOwnerLang();
  // Unsaved details (an uploaded cover only saves with "Save details" too).
  const dirty =
    JSON.stringify(profile) !== JSON.stringify(state.profile) ||
    hoursSet !== !!state.profile.hours ||
    (hoursSet && JSON.stringify(days) !== JSON.stringify(toDays(state.profile.hours)));
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);

  async function saveModules(next: { module: string; enabled: boolean }[], undo?: () => void) {
    if (saving) return;
    setSaving(true);
    try {
      await api.setModules(next);
      await reload();
      toast(t.saved, "ok", undo);
    } catch (e) {
      toast(errText(e, t.saveFailed), "error");
      await reload();
    } finally {
      setSaving(false);
    }
  }

  const list = state.modules.map((m) => ({ module: m.key, enabled: m.enabled }));

  function toggle(key: string, enabled: boolean) {
    const before = list;
    saveModules(list.map((m) => (m.module === key ? { ...m, enabled } : m)), () => saveModules(before));
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    saveModules(next);
  }

  async function setMode(m: "direct" | "menu") {
    if (saving) return;
    setSaving(true);
    try {
      await api.setMode(m);
      await reload();
      toast(m === "menu" ? t.modeMenuToast : t.modeDirectToast);
    } catch (e) {
      toast(errText(e, t.saveFailed), "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (hoursSet) {
      // A close at or before the open runs past midnight (18:00-02:00, 11:00-00:00),
      // so only an empty slot (same time twice) or a missing time is wrong.
      const bad = DAYS.find(
        (k) => !days[k].closed && (!days[k].open || !days[k].close || days[k].open === days[k].close),
      );
      if (bad) {
        toast(t.badHours(t.days[bad]), "error");
        return;
      }
    }
    setBusy(true);
    try {
      const hours = hoursSet
        ? Object.fromEntries(DAYS.map((k) => [k, days[k].closed ? [] : [[days[k].open, days[k].close]]]))
        : null;
      await api.saveProfile({ ...profile, hours });
      await reload("page");
      toast(t.detailsSaved);
    } catch (err) {
      toast(errText(err, t.saveFailed), "error");
    } finally {
      setBusy(false);
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      setProfile({ ...profile, cover_image_url: await api.upload(file) });
    } catch (e) {
      toast(errText(e, t.saveFailed), "error");
    } finally {
      setUploading(false);
    }
  }

  const enabledCount = state.modules.filter((m) => m.enabled && m.available).length;

  return (
    <div className="flex flex-col gap-4">
      <Card title={t.scanTitle}>
        <Segmented
          label={t.scanLabel}
          value={state.hub_mode}
          onChange={setMode}
          options={[
            { value: "direct", label: t.modeDirect },
            { value: "menu", label: t.modeMenu },
          ]}
        />
        <p className="text-xs text-text-2 mt-2">
          {t.qrNeverChanges} {state.hub_mode === "menu" && enabledCount < 2 ? t.needTwoModules : ""}
        </p>
      </Card>

      <Card title={t.modulesTitle} hint={t.modulesHint}>
        <ul className="flex flex-col divide-y divide-line">
          {state.modules.map((m, i) => {
            const name = hubModuleName(m.key, m.label, lang);
            return (
              <li key={m.key} className="py-2 flex items-center gap-3">
                {/* Side by side, not stacked: each row stays one line tall. */}
                <div className="flex rounded-lg border border-line overflow-hidden shrink-0">
                  <button type="button" aria-label={t.moveUp(name)} disabled={i === 0 || saving} onClick={() => move(i, -1)} className="w-10 h-10 text-xs text-text-2 hover:bg-paper-subtle disabled:opacity-25 cursor-pointer disabled:cursor-default">▲</button>
                  <button type="button" aria-label={t.moveDown(name)} disabled={i === state.modules.length - 1 || saving} onClick={() => move(i, 1)} className="w-10 h-10 text-xs text-text-2 border-l border-line hover:bg-paper-subtle disabled:opacity-25 cursor-pointer disabled:cursor-default">▼</button>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-ink">{name}</p>
                  {!m.available && !isAdmin && <p className="text-xs text-text-2">{t.notAvailable}</p>}
                  {m.available && !m.enabled && m.blocked_reason && <p className="text-xs text-warning">{m.blocked_reason}</p>}
                  {isAdmin && (
                    <label className="text-xs text-text-2 inline-flex items-center gap-2 mt-1">
                      <input
                        type="checkbox"
                        checked={m.available}
                        disabled={m.key === "review"}
                        onChange={async (e) => {
                          try { await api.setAvailability(m.key, e.target.checked); await reload(); toast("Availability updated"); }
                          catch (err) { toast(errText(err, t.saveFailed), "error"); }
                        }}
                      />
                      Available to owner
                    </label>
                  )}
                </div>
                <Switch
                  label={t.moduleSwitch(name)}
                  checked={m.enabled}
                  disabled={saving || (m.key === "review" ? false : !m.available && !isAdmin)}
                  onChange={(v) => toggle(m.key, v)}
                />
              </li>
            );
          })}
        </ul>
      </Card>

      <form onSubmit={saveProfile}>
        <Card title={t.detailsTitle} hint={t.detailsHint}>
          <div className="grid gap-3">
            <TextInput label={t.tagline} maxLength={160} value={profile.tagline ?? ""} onChange={(e) => setProfile({ ...profile, tagline: e.target.value })} />
            <div className="grid sm:grid-cols-2 gap-3">
              <TextInput label={t.address} maxLength={240} value={profile.address_line ?? ""} onChange={(e) => setProfile({ ...profile, address_line: e.target.value })} />
              <TextInput label={t.locality} maxLength={120} value={profile.locality ?? ""} onChange={(e) => setProfile({ ...profile, locality: e.target.value })} />
            </div>
            <TextInput label={t.phone} type="tel" maxLength={32} value={profile.phone ?? ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />

            <div className="flex items-center gap-3">
              {profile.cover_image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.cover_image_url} alt="" className="w-24 h-14 rounded-lg object-cover" />
              )}
              <label className="btn-pill-light bg-paper-subtle! min-h-[44px] inline-flex items-center cursor-pointer">
                {uploading ? t.uploading : profile.cover_image_url ? t.changeCover : t.addCover}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
              </label>
              {profile.cover_image_url && (
                <button type="button" className="text-sm text-text-2 underline" onClick={() => setProfile({ ...profile, cover_image_url: null })}>{t.remove}</button>
              )}
            </div>

            <fieldset className="min-w-0 border-t border-line pt-3">
              <legend className="sr-only">{t.hours}</legend>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-ink">{t.hours}</p>
                <Switch label={t.showHours} checked={hoursSet} onChange={setHoursSet} />
              </div>
              {hoursSet && (
                <ul className="flex flex-col divide-y divide-line sm:divide-y-0">
                  {DAYS.map((k) => (
                    <li key={k} className="flex flex-wrap items-center gap-x-2 py-1.5 text-sm min-h-[52px] sm:flex-nowrap">
                      <span className="flex-1 font-semibold text-ink sm:w-20 sm:flex-none">{t.daysShort[k]}</span>
                      <label className="inline-flex items-center gap-1.5 shrink-0 sm:w-24 min-h-[44px] cursor-pointer">
                        <input type="checkbox" className="w-5 h-5 shrink-0 accent-[var(--accent)] cursor-pointer" checked={days[k].closed} onChange={(e) => setDays({ ...days, [k]: { ...days[k], closed: e.target.checked } })} /> {t.closed}
                      </label>
                      {!days[k].closed && (
                        <div className="flex w-full items-center gap-2 pb-1.5 sm:w-auto sm:pb-0">
                          <input aria-label={t.opens(t.days[k])} type="time" value={days[k].open} onChange={(e) => setDays({ ...days, [k]: { ...days[k], open: e.target.value } })} className="text-[15px] min-w-0 flex-1 sm:flex-none min-h-[44px] rounded-lg border border-line-strong bg-sheet px-2 focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none" />
                          <span aria-hidden>–</span>
                          <input aria-label={t.closes(t.days[k])} type="time" value={days[k].close} onChange={(e) => setDays({ ...days, [k]: { ...days[k], close: e.target.value } })} className="text-[15px] min-w-0 flex-1 sm:flex-none min-h-[44px] rounded-lg border border-line-strong bg-sheet px-2 focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none" />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
            <div className={STICKY_ACTIONS}>
              <Btn type="submit" busy={busy}>{t.saveDetails}</Btn>
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
}

export { TextArea };
