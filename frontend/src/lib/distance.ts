/** "350 m" or "1.4 km", for how far a shop is. */
export function formatDistance(metres: number): string {
  return metres < 950 ? `${Math.max(10, Math.round(metres / 10) * 10)} m` : `${(metres / 1000).toFixed(1)} km`;
}
