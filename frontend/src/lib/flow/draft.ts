/**
 * Draft assembly — CR-1 / CR-2 critical, keep this module self-contained and
 * inspectable (SRS-17.3): the CI compliance check asserts no review-like text
 * exists here except phrase fragments passed in from outlet config at
 * runtime, and that every substantive clause traces to a selected tag or an
 * outlet fact (name/vertical/locality). See documents/16-DRAFT-AND-ROUTING.md.
 *
 * No LLM, no network call — deterministic, so it works offline (OD-8) and the
 * output stays 1:1 auditable against tag_ids.
 */

export interface DraftTag {
  id: string;
  /** >=4 phrasing variants per tag (FR-57). Never a full review sentence. */
  phrases: string[];
}

export interface OutletFacts {
  businessName: string;
  vertical: string;
  locality?: string;
}

// >=6 opening templates each, rotated (FR-57). They state facts only (the shop's name and
// area), never an opinion: the same opener must be true at one star and at five (CR-1).
// Naming the area is also what makes a review useful to someone searching nearby.
const OPENING_TEMPLATES: string[] = [
  "Visited {name}.",
  "Went to {name} recently.",
  "Stopped by {name}.",
  "Was at {name} recently.",
  "My visit to {name}.",
  "Been to {name}.",
];
const OPENING_TEMPLATES_AREA: string[] = [
  "Visited {name} in {area}.",
  "Went to {name}, {area}.",
  "Stopped by {name} in {area}.",
  "Was at {name}, {area} recently.",
  "My visit to {name} in {area}.",
  "Been to {name} in {area}.",
];

const CONNECTIVES = [" and ", ". ", " — ", ", plus "];

/** Deterministic pseudo-random index from a session ID string, so variant
 * selection rotates on session ID (FR-58) without needing real randomness. */
function hashIndex(sessionId: string, salt: string, modulo: number): number {
  let hash = 0;
  const input = `${sessionId}:${salt}`;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return modulo > 0 ? hash % modulo : 0;
}

export function assembleDraft(
  selectedTags: DraftTag[],
  facts: OutletFacts,
  sessionId: string
): string {
  // CR-1 / SRS-17.2: zero tags -> empty draft. No fallback text of any kind.
  if (selectedTags.length === 0) {
    return "";
  }

  const phraseFragments = selectedTags
    .map((tag, i) => {
      const variants = tag.phrases.filter((p) => p.trim() !== "");
      if (variants.length === 0) return "";
      const idx = hashIndex(sessionId, `tag:${tag.id}:${i}`, variants.length);
      return variants[idx].trim();
    })
    // A tag with no phrasing contributes nothing (never "X and .").
    .filter((f) => f !== "");
  if (phraseFragments.length === 0) return "";

  const area = facts.locality?.trim();
  const templates = area ? OPENING_TEMPLATES_AREA : OPENING_TEMPLATES;
  // Function replacers: a "$&" in a shop's name must stay literal.
  const opening = templates[hashIndex(sessionId, "opening", templates.length)]
    .replace("{name}", () => facts.businessName)
    .replace("{area}", () => area ?? "");

  const body = phraseFragments.reduce((acc, fragment, i) => {
    if (i === 0) return capitalize(fragment);
    const connectiveIdx = hashIndex(sessionId, `conn:${i}`, CONNECTIVES.length);
    const connective = CONNECTIVES[connectiveIdx];
    return `${acc}${connective}${connective === ". " ? capitalize(fragment) : fragment}`;
  }, "");

  return `${opening} ${body}.`;
}

function capitalize(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
