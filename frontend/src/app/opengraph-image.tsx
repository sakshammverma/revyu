import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "Revyu: a QR stand on a shop counter. Get found on Google. Bring customers back.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Shown when a Revyu link is shared, mostly on WhatsApp. Claims nothing about outcomes (03-COMPLIANCE.md).
export default async function OpengraphImage() {
  // JPEG: the image renderer cannot read WebP. Cut from the hero film's last frame.
  const [photo, font] = await Promise.all([
    readFile(join(process.cwd(), "public/film/share.jpg"), "base64"),
    readFile(join(process.cwd(), "src/fonts/aneklatin-800.ttf")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#07301f", color: "#ffffff", fontFamily: "Anek", fontWeight: 800 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered to a PNG, not a page */}
        <img alt="" src={`data:image/jpeg;base64,${photo}`} width={1200} height={630} style={{ position: "absolute", inset: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 56, width: 560, height: "100%" }}>
          <div style={{ display: "flex", fontSize: 42, color: "#ffffff" }}>Revyu</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 66, lineHeight: 1.04, letterSpacing: -1 }}>
            <div style={{ display: "flex" }}>Get found on Google.</div>
            <div style={{ display: "flex", marginTop: 14, color: "#f4b740" }}>Bring customers back.</div>
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#14241c", background: "#f4b740", padding: "14px 24px", borderRadius: 12, alignSelf: "flex-start" }}>15 days free</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anek", data: font, weight: 800, style: "normal" }] },
  );
}
