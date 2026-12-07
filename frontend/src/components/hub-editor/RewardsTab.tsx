"use client";

import { useCallback, useEffect, useState } from "react";

import type { TabProps } from "@/components/hub-editor/PageTab";
import { Icon } from "@/components/hub/Icons";
import { Btn, Card, EmptyState, Sheet, Switch, TextArea, TextInput } from "@/components/ui/kit";
import { handledAsDemo } from "@/lib/dashboard/api";
import { HubApiError, formatMoney, type BadgeInput, type LoyaltyState, type MemberRow } from "@/lib/hub/api";
import { common } from "@/lib/i18n/owner/common";
import { formatDay, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { rewardsTabText } from "@/lib/i18n/owner/hubEditor";

type BadgeRow = BadgeInput & { id?: string };

// Names are in rewardsTabText.types.
const TYPES: BadgeInput["reward"]["type"][] = ["percent_discount", "amount_discount", "freebie", "free_service"];

const newBadge = (icons: string[]): BadgeRow => ({
  name: "", icon: icons[0] ?? "sparkle", visits_required: 5, active: true,
  reward: { type: "percent_discount", percent: 10, value_minor: null, title: "", terms: null, expires_days: 30 },
});

export function RewardsTab({ api, reload, toast }: TabProps) {
  const [data, setData] = useState<LoyaltyState | null>(null);
  const [members, setMembers] = useState<MemberRow[] | null>(null);
  const [log, setLog] = useState<{ title: string; member: string; public_id: string; redeemed_at: string }[]>([]);
  const [draft, setDraft] = useState<BadgeRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // One flag for the small actions (acknowledge, PINs, settings, retire): they all disable while any runs.
  const [acting, setActing] = useState(false);
  const [ack, setAck] = useState(false);
  const [pin, setPin] = useState({ label: "", pin: "" });
  // Text, so the field can be cleared while typing instead of snapping back to a number.
  const [cooldown, setCooldown] = useState("12");
  const [terms, setTerms] = useState("");
  const t = useStrings(rewardsTabText);
  const cm = useStrings(common);
  const lang = useOwnerLang();

  const load = useCallback(async () => {
    const d = await api.loyalty();
    setData(d);
    setCooldown(String(d.cooldown_hours));
    setTerms(d.terms ?? "");
  }, [api]);

  const [loadFailed, setLoadFailed] = useState(false);
  const retryLoad = () => {
    setLoadFailed(false);
    load().catch(() => setLoadFailed(true));
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with external/async source on mount
  useEffect(() => { load().catch(() => setLoadFailed(true)); }, [load]);

  const fail = (e: unknown) => { if (!handledAsDemo(e)) toast(e instanceof HubApiError ? e.message : cm.somethingWrong, "error"); };

  async function act(fn: () => Promise<void>) {
    if (acting) return;
    setActing(true);
    try { await fn(); } catch (e) { fail(e); } finally { setActing(false); }
  }

  const acknowledge = () => act(async () => { await api.acknowledge(); await load(); await reload(); });

  async function saveBadge(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError(null);
    try {
      if (draft.id) await api.editBadge(draft.id, draft); else await api.addBadge(draft);
      setDraft(null);
      await load();
      await reload();
      toast(t.badgeSaved);
    } catch (err) {
      if (!handledAsDemo(err)) setError(err instanceof HubApiError ? err.message : t.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  if (!data && loadFailed)
    return (
      <div role="alert" className="p-6 text-center bg-alert-50 rounded-xl border border-alert/20">
        <p className="text-alert font-semibold">{t.loadError}</p>
        <button type="button" className="btn-primary mt-4 min-h-[44px] px-5" onClick={retryLoad}>
          {cm.tryAgain}
        </button>
      </div>
    );
  if (!data) return <div className="ui-skeleton h-48 rounded-2xl" />;

  if (!data.acknowledged)
    return (
      <Card title={t.beforeTitle}>
        <p className="text-sm text-ink leading-relaxed">
          {t.beforeRule}
        </p>
        <p className="text-sm text-text-2 leading-relaxed mt-3">
          {t.beforeVisits}
        </p>
        <label className="flex items-start gap-3 mt-4 text-sm">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5 w-5 h-5" />
          {t.agree}
        </label>
        <Btn className="mt-4" disabled={!ack} busy={acting} onClick={acknowledge}>{t.continue}</Btn>
      </Card>
    );

  const s = data.stats;
  const rewardLabel = (b: BadgeInput) =>
    b.reward.type === "percent_discount" && b.reward.percent ? t.percentOff(b.reward.percent)
    : b.reward.type === "amount_discount" && b.reward.value_minor ? t.amountOff(formatMoney(b.reward.value_minor, "INR"))
    : b.reward.type === "free_service" ? t.freeService : t.freebie;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          [t.statMembers, s.members],
          [t.statVisits, s.visits_30d],
          [t.statBadges, s.badges_awarded],
          [t.statRewards, s.rewards_redeemed],
        ].map(([l, v]) => (
          <div key={l} className="v2-sheet border border-line p-3.5">
            <p className="text-2xl font-bold text-ink">{v}</p>
            <p className="text-xs text-text-2">{l}</p>
          </div>
        ))}
      </div>

      <Card
        title={t.badgesTitle}
        hint={t.badgesHint}
        action={<Btn variant="light" className="!min-h-[40px]" onClick={() => { setError(null); setDraft(newBadge(data.icons)); }}>{t.addBadge}</Btn>}
      >
        {data.badges.filter((b) => b.active).length === 0 ? (
          <EmptyState title={t.noBadges} body={t.noBadgesBody} />
        ) : (
          <ol className="flex flex-col gap-2">
            {data.badges.filter((b) => b.active).map((b) => (
              <li key={b.id}>
                <button type="button" onClick={() => { setError(null); setDraft(b); }} className="w-full text-left rounded-xl border border-line p-3.5 flex items-center gap-3 hover:border-[#bfc8ca]">
                  <span className="w-10 h-10 rounded-xl bg-accent-50 text-accent-hover flex items-center justify-center shrink-0"><Icon name={b.icon} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{b.name} <span className="font-normal text-text-2">· {t.visits(b.visits_required)}</span></span>
                    <span className="block text-sm text-text-2 truncate">{b.reward.title} ({rewardLabel(b)})</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <Card title={t.staffTitle} hint={t.staffHint}>
        <p className="text-sm mb-3">
          {t.counterPage} <a className="text-accent font-semibold underline break-all" href={data.staff_url} target="_blank" rel="noreferrer">{data.staff_url}</a>
        </p>
        <ul className="divide-y divide-line mb-3">
          {data.staff_pins.map((p) => (
            <li key={p.id} className="py-2.5 flex items-center justify-between">
              <span className={p.active ? "font-medium" : "text-text-2 line-through"}>{p.label}</span>
              <Switch label={t.pinActive(p.label)} checked={p.active} disabled={acting} onChange={(v) => act(async () => { await api.setPinActive(p.id, v); await load(); })} />
            </li>
          ))}
        </ul>
        <form
          className="grid grid-cols-[1fr_7rem_auto] gap-2 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            act(async () => { await api.addPin(pin.label, pin.pin); setPin({ label: "", pin: "" }); await load(); toast(t.pinAdded); });
          }}
        >
          <TextInput label={t.pinLabel} placeholder={t.pinLabelPlaceholder} value={pin.label} onChange={(e) => setPin({ ...pin, label: e.target.value })} required />
          <TextInput label="PIN" inputMode="numeric" pattern="\d{4,6}" maxLength={6} placeholder={t.pinPlaceholder} value={pin.pin} onChange={(e) => setPin({ ...pin, pin: e.target.value.replace(/\D/g, "") })} required />
          <Btn type="submit" variant="light" busy={acting}>{cm.add}</Btn>
        </form>
      </Card>

      <Card title={t.settingsTitle}>
        <div className="grid gap-3">
          <TextInput label={t.cooldown} type="number" min={0} max={720} value={cooldown} onChange={(e) => setCooldown(e.target.value.replace(/\D/g, ""))} hint={t.cooldownHint} />
          <TextArea label={t.terms} maxLength={1000} value={terms} onChange={(e) => setTerms(e.target.value)} />
          <Btn className="self-start" busy={acting} onClick={() => act(async () => { await api.saveProgram(parseInt(cooldown || "0", 10), terms || null); toast(t.saved); })}>{t.saveSettings}</Btn>
        </div>
      </Card>

      <Card
        title={t.membersTitle}
        hint={t.membersHint}
        action={members === null && <Btn variant="light" className="!min-h-[40px]" onClick={async () => { try { const [m, r] = await Promise.all([api.members(), api.redemptions()]); setMembers(m.items); setLog(r.items); } catch (e) { fail(e); } }}>{t.showMembers}</Btn>}
      >
        {members && (members.length === 0 ? (
          <EmptyState title={t.noMembers} body={t.noMembersBody} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-text-2"><th className="py-2 pr-3 font-medium">{t.colName}</th><th className="pr-3 font-medium">{t.colPhone}</th><th className="pr-3 font-medium">{t.colVisits}</th><th className="font-medium">{t.colContact}</th></tr></thead>
              <tbody className="divide-y divide-line">
                {members.map((m) => (
                  <tr key={m.id}><td className="py-2 pr-3 font-medium">{m.name}</td><td className="pr-3">{m.phone}</td><td className="pr-3">{m.visits}</td><td>{m.contact_consent ? t.yes : t.no}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        {members && log.length > 0 && (
          <div className="mt-5">
            <h3 className="text-sm font-semibold mb-2">{t.redemptionLog}</h3>
            <ul className="text-sm divide-y divide-line">
              {log.map((r) => (
                <li key={`${r.public_id}-${r.redeemed_at}`} className="py-2 flex justify-between gap-3"><span>{r.title} · {r.member}</span><span className="text-text-2 shrink-0">{formatDay(r.redeemed_at, lang)}</span></li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <Sheet open={!!draft} title={draft?.id ? t.editBadge : t.newBadge} onClose={() => setDraft(null)}>
        {draft && (
          <form onSubmit={saveBadge} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <TextInput label={t.badgeName} required maxLength={60} placeholder={t.badgeNamePlaceholder} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <TextInput label={t.visitsNeeded} type="number" min={1} max={1000} required value={draft.visits_required || ""} onChange={(e) => setDraft({ ...draft, visits_required: parseInt(e.target.value, 10) || 0 })} />
            </div>
            <div>
              <p className="text-sm font-medium mb-1.5">{t.icon}</p>
              <div className="flex flex-wrap gap-2">
                {data.icons.map((ic) => (
                  <button key={ic} type="button" aria-label={ic} aria-pressed={draft.icon === ic} onClick={() => setDraft({ ...draft, icon: ic })}
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border ${draft.icon === ic ? "bg-accent text-white border-accent" : "bg-white border-line-strong"}`}><Icon name={ic} /></button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-1.5">{t.reward}</p>
              <div className="flex flex-wrap gap-2">
                {TYPES.map((type) => (
                  <button key={type} type="button" aria-pressed={draft.reward.type === type} onClick={() => setDraft({ ...draft, reward: { ...draft.reward, type } })}
                    className={`min-h-[40px] px-4 rounded-full text-sm font-semibold border ${draft.reward.type === type ? "bg-ink-dark text-white border-ink-dark" : "bg-white border-line-strong"}`}>{t.types[type]}</button>
                ))}
              </div>
            </div>
            {draft.reward.type === "percent_discount" && (
              <TextInput label={t.discountPercent} type="number" min={1} max={100} value={draft.reward.percent ?? ""} onChange={(e) => setDraft({ ...draft, reward: { ...draft.reward, percent: parseInt(e.target.value, 10) || null } })} />
            )}
            {draft.reward.type === "amount_discount" && (
              <TextInput label={t.discountAmount} type="number" min={1} value={draft.reward.value_minor ? draft.reward.value_minor / 100 : ""} onChange={(e) => setDraft({ ...draft, reward: { ...draft.reward, value_minor: e.target.value ? Math.round(parseFloat(e.target.value) * 100) : null } })} />
            )}
            <TextInput label={t.rewardTitle} required maxLength={120} placeholder={t.rewardTitlePlaceholder} value={draft.reward.title} onChange={(e) => setDraft({ ...draft, reward: { ...draft.reward, title: e.target.value } })} />
            <TextArea label={t.rewardTerms} maxLength={400} value={draft.reward.terms ?? ""} onChange={(e) => setDraft({ ...draft, reward: { ...draft.reward, terms: e.target.value || null } })} />
            <TextInput label={t.validFor} type="number" min={1} max={730} value={draft.reward.expires_days ?? ""} onChange={(e) => setDraft({ ...draft, reward: { ...draft.reward, expires_days: parseInt(e.target.value, 10) || null } })} />
            {error && <p className="text-sm text-alert" role="alert">{error}</p>}
            <div className="flex gap-2 pt-1">
              <Btn type="submit" busy={busy} className="flex-1">{t.saveBadge}</Btn>
              {draft.id && (
                <Btn type="button" variant="danger" busy={acting} onClick={() => { if (window.confirm(t.confirmRetire)) act(async () => { await api.retireBadge(draft.id!); setDraft(null); await load(); await reload(); toast(t.badgeRetired); }); }}>{t.retire}</Btn>
              )}
            </div>
            <p className="text-xs text-text-2">{t.retireNote}</p>
          </form>
        )}
      </Sheet>
    </div>
  );
}
