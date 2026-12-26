"use client";

import { useState } from "react";

import type { TabProps } from "@/components/hub-editor/PageTab";
import { Btn, Card, EmptyState, Sheet, Switch, TextArea, TextInput } from "@/components/ui/kit";
import { handledAsDemo } from "@/lib/dashboard/api";
import { HubApiError, formatMoney, type ItemInput, type MenuItemData } from "@/lib/hub/api";
import { common } from "@/lib/i18n/owner/common";
import { useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { hubMenuLabel, menuTabText } from "@/lib/i18n/owner/hubEditor";

// Tag names are in menuTabText.diet.
const DIET = ["veg", "non_veg", "vegan", "egg"] as const;

interface Draft extends ItemInput {
  id?: string;
  price: string;
}

const blank = (category_id: string): Draft => ({
  category_id, name: "", description: "", amount_minor: null, price_on_request: false,
  price_prefix: null, duration_min: null, dietary: [], photo_url: null, available: true, price: "",
});

const fromItem = (i: MenuItemData): Draft => ({
  id: i.id, category_id: i.category_id, name: i.name, description: i.description,
  amount_minor: i.amount_minor, price_on_request: i.price_on_request, price_prefix: i.price_prefix,
  duration_min: i.duration_min, dietary: i.dietary, photo_url: i.photo_url, available: i.available,
  price: i.amount_minor === null ? "" : String(i.amount_minor / 100),
});

export function MenuTab({ api, state, reload, toast }: TabProps) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [newCat, setNewCat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [uploading, setUploading] = useState(false);
  const t = useStrings(menuTabText);
  const cm = useStrings(common);
  const label = hubMenuLabel(state.menu_label, useOwnerLang());

  const fail = (e: unknown) => { if (!handledAsDemo(e)) toast(e instanceof HubApiError ? e.message : cm.somethingWrong, "error"); };

  // One category action at a time, so a double tap can't create two.
  const [catBusy, setCatBusy] = useState(false);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCat.trim() || catBusy) return;
    setCatBusy(true);
    try {
      await api.addCategory(newCat.trim());
      setNewCat("");
      await reload();
      toast(t.categoryAdded);
    } catch (err) {
      fail(err);
    } finally {
      setCatBusy(false);
    }
  }

  async function saveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError(null);
    const price = parseFloat(draft.price);
    if (!draft.price_on_request && draft.price && (isNaN(price) || price < 0)) {
      setError(t.badPrice);
      setBusy(false);
      return;
    }
    const body: ItemInput = {
      category_id: draft.category_id, name: draft.name, description: draft.description || null,
      amount_minor: draft.price_on_request || !draft.price ? null : Math.round(price * 100),
      price_on_request: draft.price_on_request || !draft.price,
      price_prefix: draft.price_prefix, duration_min: draft.duration_min, dietary: draft.dietary,
      photo_url: draft.photo_url, available: draft.available,
    };
    try {
      if (draft.id) await api.editItem(draft.id, body); else await api.addItem(body);
      setDraft(null);
      await reload();
      toast(t.saved);
    } catch (err) {
      if (!handledAsDemo(err)) setError(err instanceof HubApiError ? err.message : t.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  // The item whose availability switch is mid-save; a second tap on it is ignored.
  const [toggling, setToggling] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function quickToggle(i: MenuItemData) {
    if (toggling) return;
    setToggling(i.id);
    try {
      await api.editItem(i.id, {
        category_id: i.category_id, name: i.name, description: i.description, amount_minor: i.amount_minor,
        price_on_request: i.price_on_request, price_prefix: i.price_prefix, duration_min: i.duration_min,
        dietary: i.dietary, photo_url: i.photo_url, available: !i.available,
      });
      await reload();
    } catch (err) { fail(err); } finally { setToggling(null); }
  }

  async function upload(file?: File) {
    if (!file || !draft) return;
    setUploading(true);
    try { setDraft({ ...draft, photo_url: await api.upload(file) }); } catch (e) { fail(e); } finally { setUploading(false); }
  }

  return (
    <div className="flex flex-col gap-4">
      {state.menu.length === 0 && (
        <EmptyState title={t.empty(label)} body={t.emptyBody} />
      )}

      {state.menu.map((c) => (
        <Card
          key={c.id}
          title={c.name}
          action={
            <div className="flex gap-2">
              <Btn variant="light" className="!min-h-[40px]" onClick={() => { setError(null); setConfirmDel(false); setDraft(blank(c.id)); }}>{t.addItem}</Btn>
              <button
                type="button"
                disabled={catBusy}
                className="text-sm text-alert px-3 min-h-[40px] disabled:opacity-50"
                aria-label={t.deleteCategory(c.name)}
                onClick={async () => {
                  if (c.items.length && !window.confirm(t.confirmDeleteCategory(c.name, c.items.length))) return;
                  setCatBusy(true);
                  try {
                    await api.deleteCategory(c.id);
                    await reload();
                    toast(t.categoryDeleted);
                  } catch (err) {
                    fail(err);
                  } finally {
                    setCatBusy(false);
                  }
                }}
              >{cm.delete}</button>
            </div>
          }
        >
          {c.items.length === 0 ? (
            <p className="text-sm text-text-2">{t.noItems}</p>
          ) : (
            <ul className="divide-y divide-line">
              {c.items.map((i) => (
                <li key={i.id} className="py-2 flex items-center gap-3">
                  {i.photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.photo_url} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  )}
                  <button
                    type="button"
                    aria-label={t.editItem(i.name)}
                    className="flex-1 min-w-0 min-h-[52px] -my-1 py-1 flex items-center gap-2 text-left rounded-lg active:bg-paper-subtle"
                    onClick={() => { setError(null); setConfirmDel(false); setDraft(fromItem(i)); }}
                  >
                    <span className="flex-1 min-w-0">
                      <span className={`block font-semibold truncate ${i.available ? "text-ink" : "text-text-2 line-through"}`}>{i.name}</span>
                      <span className="block text-sm text-text-2">
                        {i.price_on_request || i.amount_minor === null ? t.priceOnRequest : formatMoney(i.amount_minor, i.currency_code)}
                        {!i.available && t.hiddenToday}
                      </span>
                    </span>
                    <svg aria-hidden viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
                  </button>
                  <Switch label={t.itemAvailable(i.name)} checked={i.available} disabled={toggling !== null} onChange={() => quickToggle(i)} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      ))}

      <form onSubmit={addCategory} className="flex gap-2">
        <input
          aria-label={t.newCategory}
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          maxLength={80}
          placeholder={t.newCategoryPlaceholder}
          className="flex-1 min-w-0 rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
        />
        <Btn type="submit" variant="light" disabled={!newCat.trim()} busy={catBusy}>{t.addCategory}</Btn>
      </form>

      <Sheet open={!!draft} title={draft?.id ? t.editItemTitle : t.newItemTitle} onClose={() => setDraft(null)}>
        {draft && (
          <form onSubmit={saveItem} className="flex flex-col gap-3">
            <TextInput label={t.name} required maxLength={120} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <TextArea label={t.description} maxLength={400} value={draft.description ?? ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} hint={t.descriptionHint} />
            <div className="grid grid-cols-2 gap-3">
              <TextInput label={t.price} inputMode="decimal" disabled={draft.price_on_request} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
              <TextInput label={t.prefix} placeholder={t.prefixPlaceholder} maxLength={12} value={draft.price_prefix ?? ""} onChange={(e) => setDraft({ ...draft, price_prefix: e.target.value || null })} />
            </div>
            <label className="inline-flex items-center gap-2.5 text-sm min-h-[44px] cursor-pointer">
              <input type="checkbox" className="w-5 h-5 accent-[var(--accent)] cursor-pointer" checked={draft.price_on_request} onChange={(e) => setDraft({ ...draft, price_on_request: e.target.checked })} /> {t.priceOnRequest}
            </label>
            <TextInput label={t.duration} inputMode="numeric" value={draft.duration_min ?? ""} onChange={(e) => setDraft({ ...draft, duration_min: e.target.value ? parseInt(e.target.value, 10) || null : null })} />
            <div>
              <p className="text-sm font-medium text-ink mb-1.5">{t.tags}</p>
              <div className="flex flex-wrap gap-2">
                {DIET.map((k) => {
                  const on = draft.dietary.includes(k);
                  return (
                    <button key={k} type="button" aria-pressed={on} onClick={() => setDraft({ ...draft, dietary: on ? draft.dietary.filter((x) => x !== k) : [...draft.dietary, k] })}
                      className={`min-h-[40px] px-4 rounded-full text-sm font-semibold border ${on ? "bg-ink-dark text-white border-ink-dark" : "bg-white border-line-strong"}`}>{t.diet[k]}</button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {draft.photo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={draft.photo_url} alt="" className="w-16 h-16 rounded-lg object-cover" />
              )}
              <label className="btn-pill-light bg-paper-subtle! min-h-[44px] inline-flex items-center cursor-pointer">
                {uploading ? t.uploading : draft.photo_url ? t.changePhoto : t.addPhoto}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
              </label>
              {draft.photo_url && <button type="button" className="text-sm underline text-text-2" onClick={() => setDraft({ ...draft, photo_url: null })}>{t.remove}</button>}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{t.availableToday}</span>
              <Switch label={t.available} checked={draft.available} onChange={(v) => setDraft({ ...draft, available: v })} />
            </div>
            {state.menu.length > 1 && (
              <label className="text-sm font-medium text-ink">
                {t.category}
                <select value={draft.category_id} onChange={(e) => setDraft({ ...draft, category_id: e.target.value })} className="mt-1 w-full rounded-lg border border-line-strong bg-white px-3 py-2.5">
                  {state.menu.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
            )}
            {error && <p className="text-sm text-alert" role="alert">{error}</p>}
            {/* Pinned to the bottom of the sheet, so Save is reachable without scrolling past every field. */}
            <div className="sticky bottom-0 -mx-5 -mb-[calc(1.25rem+env(safe-area-inset-bottom))] mt-1 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-white/95 backdrop-blur border-t border-line flex gap-2">
              <Btn type="submit" busy={busy} className="flex-1">{cm.save}</Btn>
              {draft.id && (
                <Btn
                  type="button"
                  variant="danger"
                  busy={deleting}
                  onClick={async () => {
                    if (deleting) return;
                    if (!confirmDel) { setConfirmDel(true); return; }
                    setDeleting(true);
                    try { await api.deleteItem(draft.id!); setDraft(null); await reload(); toast(t.itemDeleted); } catch (err) { fail(err); } finally { setDeleting(false); }
                  }}
                >{confirmDel ? t.tapAgainToDelete : cm.delete}</Btn>
              )}
            </div>
          </form>
        )}
      </Sheet>
    </div>
  );
}
