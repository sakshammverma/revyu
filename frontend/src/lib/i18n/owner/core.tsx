"use client";

/**
 * Owner dashboard languages (English / Hindi).
 *
 * Every screen keeps its words in a dictionary made with `defineStrings({ en, hi })`.
 * TypeScript checks that `hi` has exactly the keys (and function signatures) of `en`,
 * so a missing translation fails the build instead of shipping English by accident.
 * Read them with `useStrings(dict)`.
 *
 * The choice is per device (localStorage). With no choice yet, a phone set to Hindi
 * opens in Hindi. Only inside <OwnerLangRoot> (the owner app) does the choice apply:
 * the same components mounted in the founder admin or the sales demo stay English.
 *
 * Not translated on purpose: Google, Revyu, UPI, QR, and anything the owner or the
 * server wrote (business name, menu items, service catalogue, server error text).
 */
import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

export const OWNER_LANGS = ["en", "hi"] as const;
export type OwnerLang = (typeof OWNER_LANGS)[number];

/** How each language names itself, for the switch. */
export const OWNER_LANG_NAMES: Record<OwnerLang, string> = { en: "English", hi: "हिन्दी" };

const STORAGE_KEY = "revyu:owner-lang";

let current: OwnerLang | null = null;
const listeners = new Set<() => void>();

function detect(): OwnerLang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "hi") return saved;
  } catch {
    // storage blocked: fall through to the phone's language
  }
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  return prefs.some((l) => l?.toLowerCase().startsWith("hi")) ? "hi" : "en";
}

function read(): OwnerLang {
  if (current === null) current = detect();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setOwnerLang(lang: OwnerLang) {
  current = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // the choice still holds until the tab closes
  }
  listeners.forEach((l) => l());
}

const InOwnerApp = createContext(false);

/** Wraps the owner app: turns the stored language on and keeps <html lang> in step. */
export function OwnerLangRoot({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as const);
  useEffect(() => {
    const html = document.documentElement;
    const before = html.lang;
    html.lang = lang === "hi" ? "hi" : "en-IN";
    return () => {
      html.lang = before;
    };
  }, [lang]);
  return <InOwnerApp.Provider value={true}>{children}</InOwnerApp.Provider>;
}

/** The language to render in. Always English outside the owner app (admin, sales demo). */
export function useOwnerLang(): OwnerLang {
  const inApp = useContext(InOwnerApp);
  const lang = useSyncExternalStore(subscribe, read, () => "en" as const);
  return inApp ? lang : "en";
}

/** A dictionary whose Hindi half must match the English half key for key. */
export function defineStrings<T extends Record<string, unknown>>(dict: { en: T; hi: NoInfer<T> }) {
  return dict;
}

export function useStrings<T>(dict: { en: T; hi: T }): T {
  return dict[useOwnerLang()];
}

/** For Intl date formatting. Numbers stay in "en-IN" (Latin digits, lakh grouping) in both languages. */
export function dateLocale(lang: OwnerLang): string {
  return lang === "hi" ? "hi-IN" : "en-IN";
}

/** "3 Dec 2026" / "3 दिस॰ 2026" */
export function formatDay(iso: string | Date, lang: OwnerLang, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(iso).toLocaleDateString(dateLocale(lang), opts);
}
