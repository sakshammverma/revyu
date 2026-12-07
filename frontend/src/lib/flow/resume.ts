/**
 * Where a customer was in the flow, kept in sessionStorage for the 30-minute resume
 * window (FR-19). Holds only what the customer themselves chose or wrote on this
 * device (rating, tag ids, their own draft); it never leaves the browser.
 */

const KEY_PREFIX = "revyu:flow:";
const RESUME_WINDOW_MS = 30 * 60 * 1000;

export interface SavedFlow {
  step: string;
  rating: number | null;
  tagIds: string[];
  draft: string;
  draftEdited: boolean;
}

interface Stored extends SavedFlow {
  sessionId: string;
  savedAt: number;
}

export function saveFlow(slug: string, sessionId: string, flow: SavedFlow) {
  try {
    const stored: Stored = { ...flow, sessionId, savedAt: Date.now() };
    window.sessionStorage.setItem(KEY_PREFIX + slug, JSON.stringify(stored));
  } catch {
    // storage unavailable: the flow still works, it just can't be resumed
  }
}

export function loadSavedFlow(slug: string, sessionId: string): SavedFlow | null {
  try {
    const raw = window.sessionStorage.getItem(KEY_PREFIX + slug);
    if (!raw) return null;
    const s = JSON.parse(raw) as Stored;
    if (s.sessionId !== sessionId || Date.now() - s.savedAt > RESUME_WINDOW_MS) return null;
    if (typeof s.step !== "string" || !Array.isArray(s.tagIds)) return null;
    return { step: s.step, rating: s.rating, tagIds: s.tagIds, draft: s.draft ?? "", draftEdited: !!s.draftEdited };
  } catch {
    return null;
  }
}

export function clearSavedFlow(slug: string) {
  try {
    window.sessionStorage.removeItem(KEY_PREFIX + slug);
  } catch {
    // ignore
  }
}

/*
 * The private message and contact being typed, kept apart from the flow so a
 * reload mid-typing doesn't lose them. Same tab-scoped storage and 30-minute
 * window; cleared once the message is sent. Never leaves the browser.
 */

const PRIVATE_PREFIX = "revyu:private:";

export interface PrivateDraft {
  message: string;
  contact: string;
}

export function savePrivateDraft(slug: string, sessionId: string, draft: PrivateDraft) {
  try {
    if (!draft.message && !draft.contact) {
      window.sessionStorage.removeItem(PRIVATE_PREFIX + slug);
      return;
    }
    window.sessionStorage.setItem(PRIVATE_PREFIX + slug, JSON.stringify({ ...draft, sessionId, savedAt: Date.now() }));
  } catch {
    // storage unavailable: typing still works, it just isn't kept across a reload
  }
}

export function loadPrivateDraft(slug: string, sessionId: string): PrivateDraft | null {
  try {
    const raw = window.sessionStorage.getItem(PRIVATE_PREFIX + slug);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s.sessionId !== sessionId || Date.now() - s.savedAt > RESUME_WINDOW_MS) return null;
    const message = typeof s.message === "string" ? s.message : "";
    const contact = typeof s.contact === "string" ? s.contact : "";
    return message || contact ? { message, contact } : null;
  } catch {
    return null;
  }
}

export function clearPrivateDraft(slug: string) {
  try {
    window.sessionStorage.removeItem(PRIVATE_PREFIX + slug);
  } catch {
    // ignore
  }
}

/*
 * "Yes, I posted it" is recorded once per session. The back gesture from the
 * thank-you screen shows the question again; a second tap must not count.
 */

const POSTED_PREFIX = "revyu:posted:";

export function markPostConfirmed(slug: string, sessionId: string) {
  try {
    window.sessionStorage.setItem(POSTED_PREFIX + slug, sessionId);
  } catch {
    // the in-memory guard in the flow still holds for this page load
  }
}

export function wasPostConfirmed(slug: string, sessionId: string): boolean {
  try {
    return window.sessionStorage.getItem(POSTED_PREFIX + slug) === sessionId;
  } catch {
    return false;
  }
}
