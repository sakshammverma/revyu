"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { ConnectTab } from "@/components/hub-editor/ConnectTab";
import { MenuTab } from "@/components/hub-editor/MenuTab";
import { PageTab } from "@/components/hub-editor/PageTab";
import { RewardsTab } from "@/components/hub-editor/RewardsTab";
import { useLeaveGuard } from "@/components/hub-editor/useLeaveGuard";
import { ErrorState, Skeleton } from "@/components/ui";
import { useToasts } from "@/components/ui/kit";
import type { EditorState, HubApi } from "@/lib/hub/api";
import { useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { hubMenuLabel, hubShellText } from "@/lib/i18n/owner/hubEditor";

const DESKTOP = "(min-width: 1024px)";
function useDesktop() {
  return useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(DESKTOP);
      m.addEventListener("change", notify);
      return () => m.removeEventListener("change", notify);
    },
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  );
}

type TabKey = "page" | "connect" | "menu" | "rewards";

// One editor for both mounts: the owner (/app/hub) and Revyu admin
// (/admin/outlets/[id]) differ only in the `api` transport and `isAdmin`.
export function HubEditor({ api, isAdmin = false, initialTab = "page" }: { api: HubApi; isAdmin?: boolean; initialTab?: TabKey }) {
  const [state, setState] = useState<EditorState | null>(null);
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [error, setError] = useState(false);
  // previewNonce refreshes the iframe on every reload. The form tabs only remount
  // (reset their local form state) when asked to, so toggling a module or the scan
  // mode never wipes unsaved edits in the same tab.
  const [previewNonce, setPreviewNonce] = useState(0);
  const [formNonce, setFormNonce] = useState({ page: 0, connect: 0 });
  const { push } = useToasts();
  const desktop = useDesktop();
  const editorTop = useRef<HTMLDivElement>(null);
  const t = useStrings(hubShellText);
  const { on: onText, off: offText, unsaved: unsavedText } = t; // the tab loop below shadows `t`
  const lang = useOwnerLang();
  // Page and Connect hold edits until "Save"; leaving the editor with any of them asks first.
  const [dirty, setDirty] = useState({ page: false, connect: false });
  const pageDirty = useCallback((d: boolean) => setDirty((x) => (x.page === d ? x : { ...x, page: d })), []);
  const connectDirty = useCallback((d: boolean) => setDirty((x) => (x.connect === d ? x : { ...x, connect: d })), []);
  useLeaveGuard(dirty.page || dirty.connect, t.unsavedLeave);

  const reload = useCallback(async (resetForm?: "page" | "connect") => {
    try {
      setState(await api.state());
      setPreviewNonce((n) => n + 1);
      if (resetForm) setFormNonce((f) => ({ ...f, [resetForm]: f[resetForm] + 1 }));
      setError(false);
    } catch {
      setError(true);
    }
  }, [api]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with external/async source on mount
  useEffect(() => { reload(); }, [reload]);

  const tabs = useMemo(() => {
    if (!state) return [];
    const m = Object.fromEntries(state.modules.map((x) => [x.key, x]));
    return [
      { key: "page" as const, label: t.tabPage },
      { key: "connect" as const, label: t.tabConnect, on: m.connect?.enabled },
      { key: "menu" as const, label: hubMenuLabel(state.menu_label, lang), on: m.menu?.enabled },
      { key: "rewards" as const, label: t.tabRewards, on: m.rewards?.enabled },
    ];
  }, [state, t, lang]);

  if (error) return <ErrorState message={t.loadError} onRetry={() => reload()} />;
  if (!state)
    return (
      <div role="status" aria-busy="true" aria-label={t.loading} className="flex flex-col gap-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );

  const props = { api, state, reload, toast: push, isAdmin };

  // WAI-ARIA tabs: Left/Right (and Home/End) move between tabs; only the selected tab is in the Tab order.
  function onTabKey(e: React.KeyboardEvent, index: number) {
    const last = tabs.length - 1;
    const next = e.key === "ArrowRight" ? (index + 1) % tabs.length : e.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(tabs[next].key);
    document.getElementById(`hub-tab-${tabs[next].key}`)?.focus();
  }
  const previewSrc = `/r/${state.slug}?preview=1`;

  // The tab bar sticks under the app header, so it can be clicked from anywhere down a long form.
  // Switching tabs then brings the new panel's top into view instead of leaving the owner mid-page.
  function choose(next: TabKey) {
    setTab(next);
    const top = editorTop.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 64) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      editorTop.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }
  }

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 lg:gap-6 items-start">
      <div ref={editorTop} className="flex flex-col gap-4 min-w-0 scroll-mt-[4.5rem] lg:scroll-mt-20">
        <div className="sticky top-14 lg:top-16 z-20 py-2 -my-2 bg-bg/90 backdrop-blur-xl flex items-center gap-2">
        <div role="tablist" aria-label={t.tabsLabel} className="flex-1 min-w-0 flex gap-1 p-1 rounded-xl bg-line overflow-x-auto no-scrollbar">
          {tabs.map((t, i) => (
            <button
              key={t.key}
              id={`hub-tab-${t.key}`}
              role="tab"
              aria-selected={tab === t.key}
              aria-controls={`hub-panel-${t.key}`}
              tabIndex={tab === t.key ? 0 : -1}
              onKeyDown={(e) => onTabKey(e, i)}
              onClick={() => choose(t.key)}
              className={`flex-1 min-h-[42px] px-2 sm:px-4 rounded-lg text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors ${tab === t.key ? "bg-white text-ink shadow-sm" : "text-text-2"}`}
            >
              {t.label}
              {(t.key === "page" || t.key === "connect") && dirty[t.key] && tab !== t.key && (
                <span className="text-[11px] font-semibold text-warning">
                  <span aria-hidden>•</span>
                  <span className="sr-only">{unsavedText}</span>
                </span>
              )}
              {"on" in t && (
                <>
                  <span aria-hidden className={`w-2 h-2 rounded-full ${t.on ? "bg-success" : "bg-[#bfc8ca]"}`} />
                  <span className="sr-only">{t.on ? onText : offText}</span>
                </>
              )}
            </button>
          ))}
        </div>
        </div>

        {/* Page and Connect stay mounted (hidden) so unsaved edits survive a tab switch. */}
        <div role="tabpanel" id="hub-panel-page" aria-labelledby="hub-tab-page" hidden={tab !== "page"}>
          <PageTab key={`p${formNonce.page}`} {...props} onDirtyChange={pageDirty} />
        </div>
        <div role="tabpanel" id="hub-panel-connect" aria-labelledby="hub-tab-connect" hidden={tab !== "connect"}>
          <ConnectTab key={`c${formNonce.connect}`} {...props} onDirtyChange={connectDirty} />
        </div>
        {tab === "menu" && (
          <div role="tabpanel" id="hub-panel-menu" aria-labelledby="hub-tab-menu">
            <MenuTab {...props} />
          </div>
        )}
        {tab === "rewards" && (
          <div role="tabpanel" id="hub-panel-rewards" aria-labelledby="hub-tab-rewards">
            <RewardsTab {...props} />
          </div>
        )}
      </div>

      {/* Mounted only on desktop: a display:none iframe would still load the whole customer page on a phone.
          It sticks beside the form and is sized to the window, so every change is visible without scrolling. */}
      {desktop && (
      <aside className="sticky top-20 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="vf-section-label">{t.livePreview}</p>
          <a href={`/r/${state.slug}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-accent-hover hover:underline underline-offset-2">
            {t.openFullPage}<span aria-hidden>&nbsp;↗</span>
          </a>
        </div>
        <div className="rounded-[2rem] border-[6px] border-ink-dark overflow-hidden bg-bg shadow-v2-phone">
          <iframe
            key={previewNonce}
            title={t.previewTitle}
            src={previewSrc}
            className="w-full h-[clamp(420px,calc(100vh-9rem),680px)] border-0"
          />
        </div>
      </aside>
      )}
    </div>
  );
}
