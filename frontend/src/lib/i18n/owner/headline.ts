import type { CompetitorsView } from "@/lib/dashboard/api";

import type { OwnerLang } from "./core";

/**
 * The "who gained most reviews" sentence, rebuilt in the owner's language from the same
 * numbers the server uses (server/services/competitors.ts `headline`, which stays the
 * English source of truth for the API). Same rules: first maximum wins on ties.
 */
export function competitorHeadline(view: CompetitorsView, lang: OwnerLang): string {
  const me = view.me;
  const rivals = view.competitors;
  const hi = lang === "hi";
  if (!rivals.length) {
    return hi
      ? "आस-पास की तीन दुकानों तक को फ़ॉलो करें, और देखें किसे सबसे तेज़ी से रिव्यू मिल रहे हैं।"
      : "Follow up to three nearby businesses to see who is gaining reviews fastest.";
  }
  const moving = rivals.filter((r) => r.delta !== null);
  if (me.delta === null || !moving.length) {
    return hi
      ? "हम पहले आँकड़े जुटा रहे हैं। अगले हफ़्ते के अपडेट के बाद देखें।"
      : "We're collecting the first numbers. Check back after the next weekly update.";
  }
  const top = moving.reduce((best, r) => ((r.delta ?? 0) > (best.delta ?? 0) ? r : best));
  const topDelta = top.delta ?? 0;
  if (me.delta > topDelta) {
    return hi
      ? `पिछले हफ़्ते आपको ${me.delta} रिव्यू मिले, आपकी फ़ॉलो की हुई हर दुकान से ज़्यादा।`
      : `You gained ${me.delta} reviews last week, more than anyone you follow.`;
  }
  if (me.delta === topDelta) {
    return hi
      ? `पिछले हफ़्ते आपको और ${top.name} दोनों को ${me.delta} रिव्यू मिले।`
      : `You and ${top.name} both gained ${me.delta} last week.`;
  }
  return hi
    ? `पिछले हफ़्ते ${top.name} को ${top.delta} रिव्यू मिले; आपको ${me.delta}।`
    : `${top.name} gained ${top.delta} reviews last week; you gained ${me.delta}.`;
}
