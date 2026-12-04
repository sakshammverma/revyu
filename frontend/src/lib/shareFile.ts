"use client";

import { useSyncExternalStore } from "react";

/** Whether this browser can hand a file to the phone's share sheet (WhatsApp, Drive, a print shop...). */
function canShareFiles(): boolean {
  try {
    return (
      typeof navigator !== "undefined" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] })
    );
  } catch {
    return false;
  }
}

const noop = () => () => {};

/** False on the server and on desktops without a share sheet, so the Share button only shows where it works. */
export function useCanShareFiles(): boolean {
  return useSyncExternalStore(noop, canShareFiles, () => false);
}

export type ShareResult = "shared" | "cancelled" | "unsupported" | "failed";

/** Fetch a same-origin file (the session cookie rides along) and open the share sheet with it. */
export async function shareFile(url: string, filename: string, title: string): Promise<ShareResult> {
  try {
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) return "failed";
    const blob = await res.blob();
    const file = new File([blob], filename, { type: blob.type || "application/octet-stream" });
    if (!navigator.canShare?.({ files: [file] })) return "unsupported";
    await navigator.share({ files: [file], title });
    return "shared";
  } catch (e) {
    // The share sheet being dismissed is not an error.
    return e instanceof DOMException && e.name === "AbortError" ? "cancelled" : "failed";
  }
}
