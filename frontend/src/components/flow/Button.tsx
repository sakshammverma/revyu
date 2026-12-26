import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

// Contrast (CR-3.8, WCAG AA): every variant keeps label text >= 4.5:1.
// primary  — white on #2f68db  ≈ 5.1:1 (the lighter #397dff is only ~3.8:1)
// secondary— white on #1f2429  ≈ 15:1
// outline  — #1a1e23 on white  ≈ 16:1, with a visible #bfc8ca border; never greyed
const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-accent hover:bg-accent-hover text-white border border-transparent shadow-v2-btn",
  secondary:
    "bg-ink-dark hover:bg-[#2b3239] text-white border border-transparent shadow-v2-rest",
  outline:
    "bg-white hover:bg-paper-subtle text-ink border border-line-strong hover:border-ink shadow-v2-rest",
};

export function FlowButton({ variant = "primary", className = "", ...rest }: Props) {
  return (
    <button
      className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-semibold text-base leading-snug tracking-tight transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:cursor-not-allowed active:scale-[0.99] [-webkit-tap-highlight-color:transparent] flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    />
  );
}
