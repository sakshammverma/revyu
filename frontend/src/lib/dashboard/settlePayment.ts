"use client";

import { useEffect, useRef, useState } from "react";

/**
 * After Razorpay Checkout reported success but our confirm call failed, the money
 * may well have been taken: the server's webhook confirms the payment on its own
 * shortly after. So instead of "payment failed" (and a live "Pay now" inviting a
 * second charge) the screen shows "Confirming…" and re-reads the order until it
 * shows as paid, for about a minute, then settles on a neutral "it will show here
 * shortly; don't pay again".
 *
 * `check` re-reads the record (and may store it), resolving true once it is paid.
 */
export type SettlePhase = "idle" | "confirming" | "unsure";

const EVERY_MS = 4000;
const WINDOW_MS = 60_000;

export function useSettlePayment(check: () => Promise<boolean>) {
  const [phase, setPhase] = useState<SettlePhase>("idle");
  const checkRef = useRef(check);
  useEffect(() => {
    checkRef.current = check;
  });

  useEffect(() => {
    if (phase !== "confirming") return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();
    async function tick() {
      let settled = false;
      try {
        settled = await checkRef.current();
      } catch {
        // A network blip: keep trying until the window closes.
      }
      if (stopped) return;
      if (settled) return setPhase("idle");
      if (Date.now() - started >= WINDOW_MS) return setPhase("unsure");
      timer = setTimeout(tick, EVERY_MS);
    }
    timer = setTimeout(tick, EVERY_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [phase]);

  return { phase, startConfirming: () => setPhase("confirming") };
}
