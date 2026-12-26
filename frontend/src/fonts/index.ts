import localFont from "next/font/local";

// Self-hosted (Ek Type, SIL Open Font License): no request to Google Fonts at build or run time.
// Mukta was drawn for Devanagari and Latin together, so Hindi and English text match in size and weight.

/** Headings. */
export const anek = localFont({
  src: "./aneklatin-latin-500_800.woff2",
  weight: "500 800",
  variable: "--font-anek",
  display: "swap",
});

/** Body text. */
export const mukta = localFont({
  src: [
    { path: "./mukta-latin-400.woff2", weight: "400" },
    { path: "./mukta-latin-600.woff2", weight: "600" },
    { path: "./mukta-latin-700.woff2", weight: "700" },
  ],
  variable: "--font-mukta",
  display: "swap",
});

/** Hindi glyphs. The unicode-range means a phone downloads them only when Devanagari text is on screen. */
export const muktaDeva = localFont({
  src: [
    { path: "./mukta-devanagari-400.woff2", weight: "400" },
    { path: "./mukta-devanagari-700.woff2", weight: "700" },
  ],
  variable: "--font-deva",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FF" }],
});
