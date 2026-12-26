/** The counter sign as it is printed (server/services/printAssets.ts): shop name, one neutral line, one large code. */
export function PrintedSign({ name, qrPath, qrSize, label, className = "" }: { name: string; qrPath: string; qrSize: number; label: string; className?: string }) {
  return (
    <div className={`w-[280px] max-w-full overflow-hidden rounded-xl bg-white text-center shadow-v2-elevated ${className}`}>
      <p className="truncate bg-night px-4 py-5 font-display text-2xl leading-tight text-white">{name}</p>
      <p className="px-4 pt-4 font-semibold text-ink">Scan to share your experience</p>
      <svg role="img" aria-label={label} viewBox={`-2 -2 ${qrSize + 4} ${qrSize + 4}`} className="mx-auto my-3 block w-[210px] text-ink" shapeRendering="crispEdges">
        <path d={qrPath} fill="currentColor" />
      </svg>
      <p className="px-4 pb-5 text-sm text-text-2">Works with any phone camera</p>
    </div>
  );
}
