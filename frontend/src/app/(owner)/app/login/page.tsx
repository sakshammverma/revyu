"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { useRouter, useSearchParams } from "next/navigation";

import { Button, Field } from "@/components/ui";
import { DashboardApiError, getMyOutlet, requestOtp, verifyOtp } from "@/lib/dashboard/api";
import { safeNextPath } from "@/lib/ownerSession";
import { LanguageToggle } from "@/components/portal/LanguageSwitch";
import { useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { loginText } from "@/lib/i18n/owner/shell";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RESEND_SECONDS = 30;
const DEMO_EMAIL = process.env.NEXT_PUBLIC_DEMO_EMAIL ?? "";
const DEMO_OTP = "000000";

// SRS-10.1: single email field -> code entry. No password.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const t = useStrings(loginText);
  const lang = useOwnerLang();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"));

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState(() => params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [resent, setResent] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  // Already signed in? Skip straight to the dashboard.
  useEffect(() => {
    getMyOutlet({ redirectOn401: false })
      .then(() => router.replace(next))
      .catch(() => {});
  }, [router, next]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function sendCode(isResend = false) {
    if (busy) return;
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError(t.invalidEmail);
      return;
    }
    setBusy(true);
    setEmailError(null);
    try {
      await requestOtp(email.trim());
      setStep("code");
      setCode("");
      setCodeError(null);
      setCooldown(RESEND_SECONDS);
      setResent(isResend);
    } catch (e) {
      setEmailError(
        e instanceof DashboardApiError && e.code === "RATE_LIMITED"
          ? t.rateLimited
          : e instanceof DashboardApiError
            ? t.serverError
            : t.networkError
      );
    } finally {
      setBusy(false);
    }
  }

  async function verify(entered = code) {
    setBusy(true);
    setCodeError(null);
    try {
      await verifyOtp(email.trim(), entered);
      router.replace(next);
    } catch (e) {
      const c = e instanceof DashboardApiError ? e.code : "";
      // Only a real rejection of the code is "wrong code". A dropped connection or a
      // server error must not send the owner off to request a new one.
      const unreachable = !(e instanceof DashboardApiError) || e.status >= 500;
      setCodeError(
        c === "OTP_ATTEMPTS_EXCEEDED"
          ? t.attemptsExceeded
          : c === "RATE_LIMITED"
            ? t.rateLimitedShort
            : unreachable
              ? t.verifyFailed
              : t.wrongCode
      );
    } finally {
      setBusy(false);
    }
  }

  async function startDemo() {
    if (busy || !DEMO_EMAIL) return;
    setIsDemo(true);
    setEmail(DEMO_EMAIL);
    setEmailError(null);
    setBusy(true);
    try {
      await requestOtp(DEMO_EMAIL);
      setStep("code");
      setCode("");
      setCodeError(null);
      setCooldown(RESEND_SECONDS);
    } catch {
      setEmailError(t.demoFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-sheet lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Someone like them at their own counter: the whole left half on a computer, a strip on a phone. */}
      <div className="night-surface overflow-hidden px-5 pb-9 pt-24 sm:px-10 lg:flex lg:flex-col lg:justify-end lg:pb-16">
        <div className="absolute inset-y-0 right-0 -z-10 w-[66%] translate-x-[14%] lg:w-full lg:translate-x-0">
          <Image src="/images/owner-kirana.webp" alt="" fill priority sizes="(min-width: 1024px) 55vw, 70vw" className="object-cover object-[50%_18%] lg:object-[50%_10%]" />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0f3d2c_46%,rgba(15,61,44,0.6)_64%,rgba(15,61,44,0.08)_88%)] lg:bg-[linear-gradient(180deg,rgba(7,48,31,0.75),transparent_24%,transparent_42%,rgba(7,48,31,0.94)_82%)]" />
        <p className="font-display text-[2.5rem] max-w-[8ch] leading-none text-white sm:max-w-none sm:text-6xl lg:text-7xl">{t.panelTitle}</p>
        <p className="mt-4 max-w-[24ch] sm:max-w-[34ch] text-base leading-relaxed text-white/90 sm:text-xl">{t.panelBody}</p>
      </div>
      <div className="flex flex-col justify-center px-5 py-9 sm:px-10">
       <div className="mx-auto w-full max-w-sm">
        <div className="absolute inset-x-0 top-0 z-10 flex h-[72px] items-center justify-between gap-3 px-5 sm:px-10">
          <Link href="/" aria-label="Revyu" className="flex min-h-11 items-center text-white">
            <Logo className="font-display text-2xl" markClassName="w-7 h-7" />
          </Link>
          <LanguageToggle />
        </div>

        {step === "email" ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              sendCode();
            }}
            noValidate
          >
            <div>
              <h1 className="font-display text-3xl leading-tight text-ink">{t.title}</h1>
              <p className="text-sm text-text-2 mt-1">{t.intro}</p>
            </div>
            <Field
              label={t.email}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              value={email}
              error={emailError}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" loading={busy} full>
              {t.sendCode}
            </Button>
            <p className="text-xs text-text-2 text-center">
              {t.newHere}{" "}
              <Link href="/signup" className="text-accent font-semibold underline underline-offset-2">
                {t.startTrial}
              </Link>
            </p>
            {DEMO_EMAIL && (
              <div className="border-t border-line pt-4 mt-1 flex flex-col gap-2 items-center">
                <p className="text-xs text-text-2">{t.exploreFirst}</p>
                <Button type="button" variant="secondary" full loading={busy} onClick={startDemo}>
                  {t.tryDemo}
                </Button>
              </div>
            )}
          </form>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              verify();
            }}
          >
            <div>
              <h1 className="font-display text-3xl leading-tight text-ink">{isDemo ? t.demoTitle : t.checkEmail}</h1>
              {isDemo ? (
                <p className="text-sm text-text-2 mt-1 leading-relaxed">
                  {t.demoUseBefore} <strong className="text-ink font-mono tracking-widest">{DEMO_OTP}</strong> {t.demoUseAfter}
                </p>
              ) : (
                <p className="text-sm text-text-2 mt-1 leading-relaxed">
                  {t.sentBefore} <strong className="text-ink">{email}</strong>{lang === "hi" ? "" : "."}{" "}
                  <button
                    type="button"
                    className="text-accent font-semibold underline underline-offset-2 cursor-pointer"
                    onClick={() => setStep("email")}
                  >
                    {t.changeEmail}
                  </button>
                </p>
              )}
            </div>
            <Field
              label={t.codeLabel}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={code}
              error={codeError}
              onChange={(e) => {
                // No maxLength: a pasted "123 456" must survive until the non-digits are stripped.
                const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                setCode(digits);
                if (digits.length === 6 && !busy) verify(digits);
              }}
              className="font-mono tabular-nums text-lg tracking-[0.5em]"
            />
            <Button type="submit" loading={busy} disabled={code.length !== 6} full>
              {t.logIn}
            </Button>
            <div className="text-sm text-text-2 text-center">
              {isDemo ? (
                <button
                  type="button"
                  className="text-accent font-semibold cursor-pointer underline underline-offset-2"
                  onClick={() => { setStep("email"); setIsDemo(false); setEmail(""); }}
                >
                  {t.backToLogin}
                </button>
              ) : (
                <>
                  {cooldown > 0 ? (
                    <span>{t.resendIn(cooldown)}</span>
                  ) : (
                    <button
                      type="button"
                      className="text-accent font-semibold cursor-pointer underline underline-offset-2"
                      disabled={busy}
                      onClick={() => sendCode(true)}
                    >
                      {busy ? t.sending : t.resend}
                    </button>
                  )}
                  {resent && cooldown > 0 && (
                    <p role="status" className="mt-1 text-xs text-success">
                      {t.newCodeSent}
                    </p>
                  )}
                  <p className="mt-2 text-xs">{t.spamHint}</p>
                </>
              )}
            </div>
          </form>
        )}
       </div>
      </div>
    </main>
  );
}
