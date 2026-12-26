/**
 * Print assets (documents/09-DESIGN-BRIEF.md section 5): receipt footer,
 * handout card, counter standee, counter sticker. All embed the QR and neutral,
 * compliant copy, never "leave us a 5-star review" (CR-4/CR-5).
 *
 * The sign, card and sticker are the ones pictured on the website: the shop's name on green,
 * one line, and the code as large as the page allows, because it is read from an arm's length.
 * The bill footer stays plain black: bill printers have no other colour. Origin is bottom left.
 */
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";

import { generateQrPng } from "./qr";

export const COMPLIANT_PROMPT = "Scan to share your experience";

const MM = 72 / 25.4; // reportlab.lib.units.mm
const A5: [number, number] = [419.52755905511816, 595.2755905511812];
const A7: [number, number] = [209.76377952755908, 297.6377952755906];
const RECEIPT: [number, number] = [80 * MM, 60 * MM]; // thermal-printer-safe strip
const STICKER: [number, number] = [100 * MM, 100 * MM];

export type PrintAsset = "receipt-footer" | "handout-card" | "counter-standee" | "counter-sticker";
export const PRINT_ASSETS: readonly PrintAsset[] = ["receipt-footer", "handout-card", "counter-standee", "counter-sticker"];

const GREEN = rgb(15 / 255, 61 / 255, 44 / 255);
const INK = rgb(20 / 255, 36 / 255, 28 / 255);
const WHITE = rgb(1, 1, 1);
const HOW = "Works with any phone camera";

/** The built-in PDF fonts are Latin only. A name they cannot draw is left out: "????" on a counter is worse than no name. */
function drawable(font: PDFFont, text: string): boolean {
  const ok = new Set(font.getCharacterSet());
  return Array.from(text).every((ch) => ok.has(ch.codePointAt(0)!));
}

/** Largest size up to `max` at which the text fits `width`; below `min` the end is cut with an ellipsis. */
function fit(font: PDFFont, text: string, max: number, min: number, width: number): { text: string; size: number } {
  const size = Math.max(min, Math.min(max, (width / font.widthOfTextAtSize(text, 1)) || max));
  let t = text;
  while (t.length > 1 && font.widthOfTextAtSize(t, size) > width + 0.01) t = `${t.replace(/…$/, "").slice(0, -1).trimEnd()}…`;
  return { text: t, size };
}

/** Split at the space that leaves the two lines closest in width. */
function halves(font: PDFFont, text: string): string[] {
  const words = text.split(/\s+/);
  if (words.length < 2) return [text];
  const width = (t: string) => font.widthOfTextAtSize(t, 1);
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  return splits.reduce((best, s) => (Math.max(...s.map(width)) < Math.max(...best.map(width)) ? s : best));
}

function centred(page: PDFPage, font: PDFFont, text: string, size: number, y: number, color = INK) {
  page.drawText(text, { x: page.getWidth() / 2 - font.widthOfTextAtSize(text, size) / 2, y, size, font, color });
}

async function build(
  slug: string,
  size: [number, number],
  draw: (page: PDFPage, f: { regular: PDFFont; bold: PDFFont }, qr: (x: number, y: number, side: number) => void) => void,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage(size);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const image = await pdf.embedPng(await generateQrPng(slug));
  draw(page, { regular, bold }, (x, y, side) => page.drawImage(image, { x, y, width: side, height: side }));
  return pdf.save();
}

export function generateReceiptFooter(slug: string, businessName: string) {
  const [w, h] = RECEIPT;
  return build(slug, RECEIPT, (page, f, qr) => {
    centred(page, f.bold, COMPLIANT_PROMPT, 11, h - 7 * MM);
    const side = 42 * MM;
    qr((w - side) / 2, 8.5 * MM, side);
    if (drawable(f.regular, businessName)) {
      const name = fit(f.regular, businessName, 9, 7, w - 8 * MM);
      centred(page, f.regular, name.text, name.size, 4 * MM);
    }
  });
}

/** Sign, card and sticker share one layout; `unit` is the page's scale (1 for the A5 sign). */
function sign(size: [number, number], unit: number, side: number) {
  const [w, h] = size;
  return (slug: string, businessName: string) =>
    build(slug, size, (page, f, qr) => {
      const band = 34 * MM * unit;
      page.drawRectangle({ x: 0, y: h - band, width: w, height: band, color: GREEN });
      const named = drawable(f.bold, businessName);
      const room = w - 22 * MM * unit;
      const title = named ? businessName : COMPLIANT_PROMPT;
      // A long name goes on two lines rather than shrinking until nobody can read it.
      const oneLine = f.bold.widthOfTextAtSize(title, 22 * unit) <= room;
      const rows = (oneLine ? [title] : halves(f.bold, title)).map((row) => fit(f.bold, row, (oneLine ? 36 : 26) * unit, 15 * unit, room));
      const headSize = Math.min(...rows.map((row) => row.size));
      rows.forEach((row, i) => {
        const y = h - band / 2 - headSize * 0.35 + ((rows.length - 1) / 2 - i) * headSize * 1.2;
        centred(page, f.bold, row.text, headSize, y, WHITE);
      });
      if (named) centred(page, f.bold, COMPLIANT_PROMPT, 20 * unit, h - band - 15 * MM * unit);
      const foot = 13 * MM * unit;
      const top = h - band - (named ? 19 : 6) * MM * unit;
      qr((w - side) / 2, foot + (top - foot - side) / 2 + 2 * MM * unit, side);
      centred(page, f.regular, HOW, 14 * unit, 9 * MM * unit);
    });
}

export const generateHandoutCard = sign(A7, 0.5, 58 * MM);
export const generateCounterStandee = sign(A5, 1, 118 * MM);
export const generateCounterSticker = sign(STICKER, 0.5, 66 * MM);

export const GENERATORS: Record<PrintAsset, (slug: string, businessName: string) => Promise<Uint8Array>> = {
  "receipt-footer": generateReceiptFooter,
  "handout-card": generateHandoutCard,
  "counter-standee": generateCounterStandee,
  "counter-sticker": generateCounterSticker,
};
