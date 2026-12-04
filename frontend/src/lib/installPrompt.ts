"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * "Add Revyu to your home screen". Chrome/Edge/Samsung fire `beforeinstallprompt` once, early,
 * so it is captured in a module-level store as soon as the portal shell mounts
 * (`useCaptureInstallPrompt`) and any page can offer the button later. iPhones have no prompt
 * API: there we show the two Safari steps instead.
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
let installedNow = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

let listening = false;
function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // our own button instead of the browser's mini-infobar
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installedNow = true;
    emit();
  });
}

/** Call once, high up (the portal shell), so the one-time browser event isn't missed. */
export function useCaptureInstallPrompt() {
  useEffect(listen, []);
}

function standalone(): boolean {
  return (
    installedNow ||
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; touch points tell them apart.
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

export type InstallMode = "prompt" | "ios" | "installed" | "unavailable";

function mode(): InstallMode {
  if (standalone()) return "installed";
  if (deferred) return "prompt";
  if (isIos()) return "ios";
  return "unavailable";
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** What the install button should do on this device; "unavailable" hides it. */
export function useInstallMode(): InstallMode {
  return useSyncExternalStore(subscribe, mode, () => "unavailable");
}

/** Opens the browser's own install dialog. Resolves true if the owner accepted. */
export async function promptInstall(): Promise<boolean> {
  const e = deferred;
  if (!e) return false;
  await e.prompt();
  const { outcome } = await e.userChoice;
  deferred = null;
  emit();
  return outcome === "accepted";
}
