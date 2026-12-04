"use client";

import { useCallback, useEffect, useId, useRef } from "react";

import { useToast } from "@/components/ui/Toast";
import { common } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";

/* Small shared primitives for the owner/admin editors. Website look: white
   sheets, #e8ecec hairlines, #2f68db actions (AA contrast). */

/**
 * A card's save row that stays on screen while its card does: long forms (opening
 * hours, many links) no longer need a scroll to the bottom to save. It sits above
 * the phone tab bar, and inside a Card it reaches the card's edges.
 */
export const STICKY_ACTIONS =
  "sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] lg:bottom-3 z-10 -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 mt-4 px-4 sm:px-5 py-3 bg-sheet/95 backdrop-blur border-t border-line rounded-b-[var(--r-sheet)] flex flex-wrap gap-2";

export function Card({ title, hint, action, children, className = "" }: {
  title?: string;
  hint?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`v2-sheet border border-line p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 mb-3">
          <div>
            {title && <h2 className="font-semibold text-ink">{title}</h2>}
            {hint && <p className="text-sm text-text-2 mt-0.5">{hint}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

const inputCls =
  "w-full rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-base text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 disabled:bg-bg";

export function Field({ label, hint, error, children }: {
  label: string;
  hint?: string;
  error?: string | null;
  children: (props: { id: string; describedBy?: string; className: string }) => React.ReactNode;
}) {
  const id = useId();
  const d = `${id}-d`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      {children({ id, describedBy: hint || error ? d : undefined, className: inputCls })}
      {(error || hint) && (
        <p id={d} className={`text-xs ${error ? "text-alert" : "text-text-2"}`} role={error ? "alert" : undefined}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function TextInput({ label, hint, error, ...rest }: {
  label: string;
  hint?: string;
  error?: string | null;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(p) => <input {...rest} id={p.id} aria-describedby={p.describedBy} className={p.className} />}
    </Field>
  );
}

export function TextArea({ label, hint, ...rest }: { label: string; hint?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} hint={hint}>
      {(p) => <textarea rows={3} {...rest} id={p.id} aria-describedby={p.describedBy} className={p.className} />}
    </Field>
  );
}

export function Switch({ checked, onChange, label, disabled }: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full shrink-0 transition-colors before:absolute before:-inset-2 before:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-40 ${
        checked ? "bg-accent" : "bg-[#bfc8ca]"
      }`}
    >
      <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex p-1 rounded-xl bg-line w-full sm:w-auto">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 sm:flex-none min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors ${
            value === o.value ? "bg-white text-ink shadow-sm" : "text-text-2"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Btn({ variant = "primary", busy, className = "", children, ...rest }: {
  variant?: "primary" | "light" | "danger";
  busy?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = "min-h-[44px] px-5 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-[color,background-color,border-color,transform] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";
  const v =
    variant === "primary"
      ? "bg-accent hover:bg-accent-hover text-white"
      : variant === "danger"
        ? "bg-white border border-alert text-alert hover:bg-alert-50"
        : "bg-white border border-[#bfc8ca] text-ink hover:border-ink";
  return (
    <button {...rest} disabled={rest.disabled || busy} aria-busy={busy || undefined} className={`${base} ${v} ${className}`}>
      {busy && <span aria-hidden className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />}
      {children}
    </button>
  );
}

export function Sheet({ open, title, onClose, children }: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const t = useStrings(common);
  // Read through a ref so the stable close handler below always asks in the current language.
  const discardText = useRef(t.discardChanges);
  useEffect(() => {
    discardText.current = t.discardChanges;
  });
  const ref = useRef<HTMLDivElement>(null);
  // Callers pass an inline onClose; reading it through a ref keeps the effect
  // from re-running (and stealing focus from the input) on every keystroke.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  // Typing anywhere inside makes the sheet "dirty"; closing it then asks first, so a
  // stray backdrop tap or Escape can't throw away what was typed.
  const dirty = useRef(false);
  useEffect(() => {
    if (open) dirty.current = false;
  }, [open]);
  const requestClose = useCallback(() => {
    if (dirty.current && !window.confirm(discardText.current)) return;
    closeRef.current();
  }, []);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return requestClose();
      if (e.key !== "Tab" || !ref.current) return;
      // Keep Tab inside the dialog.
      const items = ref.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    ref.current?.focus();
    // The page behind must not scroll while the sheet is open.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [open, requestClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label={t.close} className="ui-backdrop absolute inset-0 bg-black/40" onClick={requestClose} />
      <div ref={ref} tabIndex={-1} onInput={() => { dirty.current = true; }} className="ui-sheet relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[92dvh] overflow-y-auto outline-none shadow-v2-elevated">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-line px-5 pt-2 pb-3 sm:py-4">
          {/* The grab handle says "this is a sheet"; Close and the backdrop dismiss it. */}
          <span aria-hidden className="sm:hidden block mx-auto mb-2 w-10 h-1.5 rounded-full bg-line-strong" />
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink">{title}</h2>
            <button type="button" onClick={requestClose} aria-label={t.close} className="w-11 h-11 -mr-2 rounded-full text-text-2 hover:bg-bg active:bg-bg">✕</button>
          </div>
        </div>
        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[#bfc8ca] p-6 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {body && <p className="text-sm text-text-2 mt-1">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/* Toasts: kept as an adapter so the editors keep their (text, kind, undo) call shape, but there
   is one toast system (ui/Toast), so two stacks can never overlap. Needs a <ToastProvider> above. */
export function useToasts() {
  const { toast } = useToast();
  const push = useCallback(
    (text: string, kind: "ok" | "error" = "ok", undo?: () => void) =>
      toast(text, { tone: kind === "error" ? "error" : "success", onAction: undo }),
    [toast],
  );
  return { push, node: null as React.ReactNode };
}
