import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "Revyu: a sweet shop owner holding up his QR sign. Your shop deserves more customers.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Shown when a Revyu link is shared, mostly on WhatsApp. Claims nothing about outcomes (03-COMPLIANCE.md).
export default async function OpengraphImage() {
  // JPEG: the image renderer cannot read WebP. Made from public/people/hero.webp.
  const [photo, font] = await Promise.all([
    readFile(join(process.cwd(), "public/people/share.jpg"), "base64"),
    readFile(join(process.cwd(), "src/fonts/aneklatin-800.ttf")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#ffb71b", color: "#07301f", fontFamily: "Anek", fontWeight: 800 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered to a PNG, not a page */}
        <img alt="" src={`data:image/jpeg;base64,${photo}`} width={1200} height={630} style={{ position: "absolute", inset: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 56, width: 720, height: "100%" }}>
          <div style={{ display: "flex", fontSize: 44 }}>Revyu</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 88, lineHeight: 0.96, letterSpacing: -3 }}>
            <div style={{ display: "flex" }}>Your shop deserves</div>
            <div style={{ display: "flex", marginTop: 10, color: "#b4124f" }}>more customers.</div>
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#ffffff", background: "#07301f", padding: "14px 24px", borderRadius: 12, alignSelf: "flex-start" }}>Found. Trusted. Visited again.</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anek", data: font, weight: 800, style: "normal" }] },
  );
}
