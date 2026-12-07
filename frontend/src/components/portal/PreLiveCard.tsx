"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { StatusPill } from "@/components/ui";
import { common } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";
import { preLiveText } from "@/lib/i18n/owner/shell";
import { fetchSignupStatus, SignupNotFoundError } from "@/lib/signup/api";
import { SUPPORT_EMAIL, supportMailto, supportWhatsAppHref } from "@/lib/support";

// The owner's first screen after login while the shop is not live yet. It is the
// owner-facing (en/hi) counterpart of the public signup status page: it keeps
// checking and offers the dashboard the moment the QR goes live.

const POLL_MS = 10_000;
const MAX_FAILURES = 3;
/** States that can still change on their own (team setup, payment or approval pending). */
const WAITING = new Set(["draft", "pending_payment", "pending_approval"]);

type Step = "done" | "current" | "todo" | "failed";

export function PreLiveCard({ outletId, initialState }: { outletId: string; initialState: string }) {
  const t = useStrings(preLiveText);
  const [state, setState] = useState(initialState);
  // Server text (the rejection reason and what happens to the payment); shown as written.
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [trouble, setTrouble] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let failures = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function poll() {
      if (document.hidden) {
        timer = setTimeout(poll, POLL_MS);
        return;
      }
      try {
        const s = await fetchSignupStatus(outletId);
        if (cancelled) return;
        failures = 0;
        setTrouble(false);
        setState(s.state);
        setServerMessage(s.message);
        if (!WAITING.has(s.state)) return;
      } catch (e) {
        if (cancelled || e instanceof SignupNotFoundError) return;
        if (++failures >= MAX_FAILURES) setTrouble(true);
      }
      timer = setTimeout(poll, POLL_MS);
    }
    function onVisible() {
      if (document.hidden || cancelled) return;
      clearTimeout(timer);
      poll();
    }
    poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [outletId]);

  const live = !WAITING.has(state) && state !== "rejected";

  if (state === "draft") {
    return (
      <Shell outletId={outletId} pill={<StatusPill tone="info">{t.pillSettingUp}</StatusPill>}>
        <h2 className="font-display text-2xl sm:text-[28px] leading-snug tracking-tight text-ink">{t.draftTitle}</h2>
        <Panel>{t.draftBody}</Panel>
        {trouble && <Trouble />}
        <Help />
      </Shell>
    );
  }

  const steps: { label: string; detail: string; step: Step }[] = [
    {
      label: t.stepPayment,
      detail: state === "pending_payment" ? t.paymentNotReceived : t.paymentAuthorised,
      step: state === "pending_payment" ? "current" : "done",
    },
    {
      label: t.stepVerification,
      detail:
        state === "rejected"
          ? t.verificationFailed
          : state === "pending_approval"
            ? t.verificationWaiting
            : live
              ? t.verificationDone
              : t.verificationNext,
      step: state === "rejected" ? "failed" : state === "pending_approval" ? "current" : live ? "done" : "todo",
    },
    { label: t.stepLive, detail: live ? t.liveReady : t.liveNext, step: live ? "done" : "todo" },
  ];
  const pill = live ? (
    <StatusPill tone="success">{t.pillLive}</StatusPill>
  ) : state === "rejected" ? (
    <StatusPill tone="alert">{t.pillRejected}</StatusPill>
  ) : state === "pending_payment" ? (
    <StatusPill tone="warning">{t.pillAwaitingPayment}</StatusPill>
  ) : (
    <StatusPill tone="info">{t.pillVerifying}</StatusPill>
  );

  return (
    <Shell outletId={outletId} pill={pill}>
      <ol className="grid grid-cols-3 gap-2" aria-label={t.progressLabel}>
        {steps.map((s, i) => (
          <li key={s.label} className="flex flex-col items-center text-center min-w-0" aria-current={s.step === "current" ? "step" : undefined}>
            <div className="relative w-full flex justify-center">
              {i > 0 && (
                <span
                  aria-hidden
                  className={`absolute right-1/2 top-1/2 -translate-y-1/2 w-[calc(100%+0.5rem)] h-0.5 ${s.step === "todo" ? "bg-line" : "bg-accent"}`}
                />
              )}
              <StepDot step={s.step} n={i + 1} />
            </div>
            <span className="mt-2 text-sm font-semibold text-ink">{s.label}</span>
            <span className="text-xs text-text-2">{s.detail}</span>
          </li>
        ))}
      </ol>

      {trouble && <Trouble />}

      <div className="mt-6" aria-live="polite">
        {state === "pending_payment" && (
          <>
            <h2 className="font-display text-2xl sm:text-[28px] leading-snug tracking-tight text-ink">{t.paymentTitle}</h2>
            <Panel>
              {t.paymentBody}{" "}
              <Link href="/signup" className="font-semibold text-accent-hover hover:underline">
                {t.returnToSignup}
              </Link>
            </Panel>
          </>
        )}

        {state === "pending_approval" && (
          <>
            <h2 className="font-display text-2xl sm:text-[28px] leading-snug tracking-tight text-ink">{t.approvalTitle}</h2>
            <Panel>{t.approvalBody}</Panel>
            <div className="mt-5">
              <p className="text-sm font-semibold text-ink">{t.readyTitle}</p>
              <ul className="mt-2 flex flex-col gap-2 text-sm text-text-2">
                {t.tips.map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <span aria-hidden className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {state === "rejected" && (
          <>
            <h2 className="font-display text-2xl sm:text-[28px] leading-snug tracking-tight text-ink">{t.rejectedTitle}</h2>
            {serverMessage && <p className="mt-2 text-sm text-text-2">{serverMessage}</p>}
            <div className="mt-4 p-4 rounded-xl bg-alert-50 border border-alert/20 text-sm text-text-2 leading-relaxed">{t.rejectedBody}</div>
            <Help />
          </>
        )}

        {live && (
          <div className="p-5 rounded-xl bg-success-50 border border-success/25 text-sm leading-relaxed">
            <p className="font-semibold text-success-strong text-base">{t.liveTitle}</p>
            <p className="mt-1 text-text-2">{t.liveBody}</p>
            {/* A full load: the portal decides live vs not-live when it loads. */}
            <a href="/app?welcome=1" className="btn-primary mt-4 w-full sm:w-auto min-h-[48px] justify-center">
              {t.openDashboard}
            </a>
          </div>
        )}
      </div>
    </Shell>
  );
}

function Shell({ outletId, pill, children }: { outletId: string; pill: ReactNode; children: ReactNode }) {
  const t = useStrings(preLiveText);
  return (
    <div className="max-w-xl mx-auto v2-sheet border border-line p-5 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-line">
        <span className="font-mono text-xs uppercase tracking-wider text-text-2">{t.application(outletId.slice(0, 8))}</span>
        {pill}
      </div>
      {children}
    </div>
  );
}

function Trouble() {
  const t = useStrings(preLiveText);
  return (
    <p role="status" className="mt-5 text-sm text-alert">
      {t.updateTrouble}
    </p>
  );
}

function Help() {
  const t = useStrings(preLiveText);
  const c = useStrings(common);
  const whatsApp = supportWhatsAppHref(c.whatsAppHello);
  return (
    <p className="mt-5 text-sm text-text-2 flex flex-wrap items-center gap-x-3 gap-y-1">
      <span>{t.questions}</span>
      <a href={supportMailto} className="font-semibold text-accent-hover hover:underline min-h-[44px] inline-flex items-center">
        {SUPPORT_EMAIL}
      </a>
      {whatsApp && (
        <a href={whatsApp} target="_blank" rel="noreferrer" className="font-semibold text-accent-hover hover:underline min-h-[44px] inline-flex items-center">
          {c.helpWhatsApp}
        </a>
      )}
    </p>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="mt-4 p-4 rounded-xl bg-paper-subtle border border-line text-sm text-text-2 leading-relaxed">{children}</div>;
}

function StepDot({ step, n }: { step: Step; n: number }) {
  const t = useStrings(preLiveText);
  const cls =
    step === "done"
      ? "bg-accent text-white border-accent"
      : step === "current"
        ? "bg-accent-50 text-accent-hover border-accent"
        : step === "failed"
          ? "bg-alert-50 text-alert border-alert"
          : "bg-sheet text-text-2 border-line-strong";
  return (
    <span className={`relative z-10 w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold ${cls}`}>
      {step === "done" ? (
        <svg aria-hidden viewBox="0 0 20 20" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M5 10.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : step === "failed" ? (
        <span aria-hidden>!</span>
      ) : (
        <span aria-hidden>{n}</span>
      )}
      {step === "current" && <span aria-hidden className="absolute inset-0 rounded-full border-2 border-accent animate-ping opacity-30 motion-reduce:hidden" />}
      <span className="sr-only">{step === "done" ? t.dotDone : step === "current" ? t.dotCurrent : step === "failed" ? t.dotFailed : t.dotTodo}</span>
    </span>
  );
}
