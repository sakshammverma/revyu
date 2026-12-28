import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

// Contrast (CR-3.8, WCAG AA): every variant keeps label text far above 4.5:1. The outline
// carries the same dark edge and type as the primary, so the option it holds never looks greyed out.
const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-[#07301f] hover:bg-night-2 text-white border-[#07301f]",
  outline: "bg-white hover:bg-mint-50 text-ink border-[#07301f]",
};

export function FlowButton({ variant = "primary", className = "", ...rest }: Props) {
  return (
    <button
      className={`w-full min-h-[52px] px-5 py-2.5 rounded-xl border-2 font-bold text-[1.0625rem] leading-snug transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-white/55 aria-disabled:text-ink aria-disabled:cursor-not-allowed active:scale-[0.99] [-webkit-tap-highlight-color:transparent] flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    />
  );
}
