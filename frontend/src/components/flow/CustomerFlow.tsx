"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FlowButton } from "@/components/flow/Button";
import { LangSwitch, ShopFront } from "@/components/flow/Frame";
import { StarRating } from "@/components/flow/StarRating";
import { TagChips } from "@/components/flow/TagChips";
import { copyToClipboard } from "@/lib/flow/clipboard";
import {
  clearPrivateDraft,
  clearSavedFlow,
  loadPrivateDraft,
  loadSavedFlow,
  markPostConfirmed,
  savePrivateDraft,
  saveFlow,
  wasPostConfirmed,
} from "@/lib/flow/resume";
import { googleReviewHref } from "@/lib/flow/googleLink";
import { assembleDraft } from "@/lib/flow/draft";
import { submitFeedback, type FeedbackResult, type FlowConfig } from "@/lib/flow/api";
import { createSession } from "@/lib/flow/api";
import { getDeviceHash, getOrCreateSessionId, newId } from "@/lib/flow/identity";
import { retryBuffered, track, type EventType } from "@/lib/flow/events";
import {
  flowStrings,
  GOOGLE_LABEL,
  LANG_NAMES,
  PRIVATE_LABEL,
  rememberFlowLanguage,
  type FlowLang,
  type FlowStrings,
} from "@/lib/flow/strings";

type Step =
  | "rating"
  | "tags"
  | "draft"
  | "handoff"
  | "private"
  | "private_sent"
  // Back from Google: ask how it went (the only signal past the handoff).
  | "returned"
  | "done";

// Written to sessionStorage just before leaving for Google; coming back to it
// opens the "returned" step. Never a visible step itself.
const LEFT_FOR_GOOGLE = "left";

interface Props {
  slug: string;
  config: FlowConfig;
  /** Language the page opens in (decided on the server, so there is no flash). */
  initialLang?: FlowLang;
  /** Languages the customer may switch between. One entry hides the switch. */
  languages?: FlowLang[];
  /** The public try-it page: same flow, with a banner that says so. Use with a preview config. */
  demo?: boolean;
  /** Extra content under the final thank-you (the demo's "get this for your shop"). */
  doneSlot?: ReactNode;
  /** Where the shop's name leads (its hub page), when the customer came from there. */
  homeHref?: string;
}

// CR-3 / SRS-17.1g: one neutral label, used at every rating (lib/flow/strings.ts).
export { GOOGLE_LABEL, PRIVATE_LABEL };
const PROGRESS_STEPS: Step[] = ["rating", "tags", "draft"];

export function CustomerFlow({ slug, config, initialLang = "en", languages, demo = false, doneSlot, homeHref }: Props) {
  const sessionId = useMemo(() => getOrCreateSessionId(slug), [slug]);
  const deviceHash = useMemo(() => getDeviceHash(), []);
  const ctx = useMemo(() => ({ outletId: config.outlet.id, sessionId }), [config.outlet.id, sessionId]);
  // Draft outlets (prospecting demos, SRS-11.17) and admin approval previews
  // (SRS-19.2) run the full flow but record nothing: no session, no events,
  // no feedback rows, no trial metering.
  const preview = config.preview === true;
  // SRS-2.5: flow_start means the customer's first interaction, not the page load.
  const started = useRef(false);
  const emit = (type: EventType, payload?: Record<string, unknown>) => {
    if (preview) return;
    if (!started.current) {
      started.current = true;
      track(ctx, "flow_start");
    }
    track(ctx, type, payload);
  };

  const googleUrl = config.outlet.google_review_url;

  const [lang, setLangState] = useState<FlowLang>(initialLang);
  const t = flowStrings(lang);
  const otherLangs = (languages ?? []).filter((l) => l !== lang);

  function setLang(next: FlowLang) {
    setLangState(next);
    rememberFlowLanguage(next);
  }

  const [step, setStepState] = useState<Step>("rating");
  const stepRef = useRef<Step>("rating");
  const [rating, setRating] = useState<number | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<Set<string>>(new Set());
  const [draft, setDraft] = useState("");
  const [draftEdited, setDraftEdited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [contact, setContact] = useState("");
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [feedbackError, setFeedbackError] = useState<"failed" | "limited" | null>(null);
  const feedbackRef = useRef<HTMLTextAreaElement>(null);
  const feedbackId = useRef<string | null>(null);
  // Where "Back" returns to from the private-feedback screen.
  const returnStep = useRef<Step>("rating");
  // True between tapping through to Google and coming back to this tab.
  const away = useRef(false);

  useEffect(() => {
    if (preview) return;
    createSession(slug, sessionId, deviceHash);
    retryBuffered();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Every step is a history entry, so the system back gesture goes to the previous
  // step instead of leaving the page.
  // Entries are stamped with this page load: a reload keeps the old entries' state,
  // and going back to one must not show a step that never happened this time.
  const [loadId] = useState(newId);

  function setStep(next: Step) {
    window.history.pushState({ revyuStep: next, revyuLoad: loadId }, "");
    stepRef.current = next;
    setStepState(next);
  }

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const mine = e.state?.revyuLoad === loadId;
      const next = (mine ? (e.state?.revyuStep as Step | undefined) : undefined) ?? "rating";
      stepRef.current = next;
      setStepState(next);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [loadId]);

  // Coming back from Google reloads the page (it is served no-store, so the browser
  // can't restore it). Pick the customer up where they left off for 30 minutes (FR-19).
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    // The private message being typed survives a reload too (kept apart from the step).
    const typed = preview ? null : loadPrivateDraft(slug, sessionId);
    if (typed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore from sessionStorage once on mount (not available during SSR)
      setFeedbackText(typed.message);
      setContact(typed.contact);
    }
    const saved = loadSavedFlow(slug, sessionId);
    if (saved && saved.step !== "rating") {
      started.current = true;
      const cameBack = saved.step === LEFT_FOR_GOOGLE;
      const next = (cameBack ? "returned" : saved.step) as Step;
      setRating(saved.rating);
      setSelectedTagIds(new Set(saved.tagIds));
      setDraft(saved.draft);
      setDraftEdited(saved.draftEdited);
      window.history.replaceState({ revyuStep: next, revyuLoad: loadId }, "");
      stepRef.current = next;
      setStepState(next);
      if (cameBack) {
        emit("review_return", { rating: saved.rating });
        // Previews keep nothing else, so a reload starts the demo again.
        if (preview) clearSavedFlow(slug);
      }
    }
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (preview || !restored.current) return;
    if (step === "private_sent" || step === "done") {
      clearSavedFlow(slug);
      return;
    }
    saveFlow(slug, sessionId, { step, rating, tagIds: Array.from(selectedTagIds), draft, draftEdited });
  }, [preview, slug, sessionId, step, rating, selectedTagIds, draft, draftEdited]);

  useEffect(() => {
    if (preview || !restored.current) return;
    savePrivateDraft(slug, sessionId, { message: feedbackText, contact });
  }, [preview, slug, sessionId, feedbackText, contact]);

  // Google often opens in the Maps app or a new tab, leaving this page alive
  // underneath. When the customer comes back to it, ask how it went.
  useEffect(() => {
    const comeBack = () => {
      if (!away.current || document.visibilityState !== "visible") return;
      away.current = false;
      if (preview) clearSavedFlow(slug);
      if (stepRef.current === "returned") return;
      setStep("returned");
      emit("review_return", { rating });
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) comeBack();
    };
    document.addEventListener("visibilitychange", comeBack);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", comeBack);
      window.removeEventListener("pageshow", onPageShow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rating]);

  // Keep each new screen at the top so the primary action is in view, and move
  // focus to its heading: the button that was pressed has just unmounted, and
  // screen-reader users need to hear where they are.
  const sheetRef = useRef<HTMLDivElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    const heading = sheetRef.current?.querySelector<HTMLElement>("h1, h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [step]);

  const positive = rating !== null && rating >= 4;
  const hasDraft = draft.trim().length > 0;

  function handleRate(value: number) {
    if (value <= 3 && value !== rating) {
      // Back from a 4-5 star draft to a low rating: that draft no longer speaks for
      // the customer, so it must not be shown again or copied by the sticky bar.
      setDraft("");
      setDraftEdited(false);
    }
    setRating(value);
    emit("rating_selected", { rating: value });
    if (value <= 3) {
      returnStep.current = "rating";
      setStep("private");
      emit("private_feedback_opened", { rating: value });
    } else if (config.tags.length === 0) {
      // Nothing to pick from: skip the empty tags screen.
      setDraft("");
      setStep("draft");
      emit("draft_viewed", { tag_count: 0 });
    } else {
      setStep("tags");
    }
  }

  function openPrivate(from: Step) {
    returnStep.current = from;
    emit("private_feedback_opened", { rating });
    setStep("private");
  }

  function handleTagsNext() {
    const tagIds = Array.from(selectedTagIds);
    emit("tags_selected", { tag_ids: tagIds });

    const selectedTags = config.tags
      .filter((tag) => selectedTagIds.has(tag.id))
      .map((tag) => ({ id: tag.id, phrases: tag.phrases }));

    const text = assembleDraft(
      selectedTags,
      { businessName: config.outlet.business_name, vertical: config.outlet.vertical, locality: config.outlet.locality ?? undefined },
      sessionId
    );
    setDraft(text);
    setStep("draft");
    emit("draft_viewed", { tag_count: selectedTagIds.size });
  }

  function handleDraftChange(value: string) {
    setDraft(value);
    if (!draftEdited) {
      setDraftEdited(true);
      emit("draft_edited", { changed: true });
    }
  }

  async function handleCopyAndHandoff() {
    const ok = await copyToClipboard(draft);
    setCopied(ok);
    emit("copy_tapped", { length: draft.length });
    setStep("handoff");
  }

  function goToGoogle() {
    emit("handoff");
    if (!googleUrl) return;
    away.current = true;
    // Written now, not in an effect: the page is about to unload. Holds only what
    // the customer chose on this device, so it is safe for previews too.
    saveFlow(slug, sessionId, {
      step: LEFT_FOR_GOOGLE,
      rating,
      tagIds: Array.from(selectedTagIds),
      draft,
      draftEdited,
    });
    // Same tap, same URL; only an Android in-app browser is handed to Chrome (lib/flow/googleLink.ts).
    window.location.href = googleReviewHref(googleUrl, navigator.userAgent);
  }

  // The sticky "Post publicly on Google": still one tap to Google at every step,
  // but the customer's draft goes on the clipboard first instead of being left behind.
  async function stickyGoogle() {
    if ((step === "draft" || step === "returned") && draft.trim()) {
      setCopied(await copyToClipboard(draft));
      // Going back for a second try is the same completed flow, not a new one.
      if (step === "draft") emit("copy_tapped", { length: draft.length });
    }
    goToGoogle();
  }

  // Once per session: back from "done" shows the question again, and a second
  // "Yes" is not a second post (the server drops repeats as well).
  const postConfirmed = useRef(false);
  function handlePosted() {
    if (!postConfirmed.current && !wasPostConfirmed(slug, sessionId)) {
      emit("post_confirmed", { rating });
      if (!preview) markPostConfirmed(slug, sessionId);
    }
    postConfirmed.current = true;
    setStep("done");
  }

  async function handleSendFeedback() {
    if (!feedbackText.trim() || feedbackBusy) return;
    setFeedbackBusy(true);
    setFeedbackError(null);
    // One id per message: a retry after a timeout can't store it twice.
    feedbackId.current ??= newId();
    let result: FeedbackResult = "ok";
    if (!preview) {
      const send = () =>
        submitFeedback(slug, {
          session_id: sessionId,
          rating,
          message: feedbackText,
          contact: contact.trim() || undefined,
          feedback_id: feedbackId.current ?? undefined,
        });
      result = await send();
      if (result === "session") {
        // The session is created fire-and-forget on load; if the customer was
        // offline then, create it now (idempotent) and send again.
        await createSession(slug, sessionId, deviceHash);
        result = await send();
      }
    }
    setFeedbackBusy(false);
    if (result === "ok") {
      feedbackId.current = null;
      setFeedbackText("");
      setContact("");
      clearPrivateDraft(slug);
      emit("private_feedback_submitted", { rating });
      setStep("private_sent");
    } else {
      setFeedbackError(result === "limited" ? "limited" : "failed");
    }
  }

  // Back online after a failed send: try again once, without another tap. Through a
  // ref, so edits made while offline are what gets sent, not the failed version.
  const sendFeedbackRef = useRef(handleSendFeedback);
  useEffect(() => {
    sendFeedbackRef.current = handleSendFeedback;
  });
  useEffect(() => {
    if (feedbackError !== "failed") return;
    const retry = () => void sendFeedbackRef.current();
    window.addEventListener("online", retry, { once: true });
    return () => window.removeEventListener("online", retry);
  }, [feedbackError]);

  if (!config.collecting && !preview) {
    return (
      <div lang={lang} className="flex flex-1 flex-col">
        <NeutralScreen businessName={config.outlet.business_name} t={t} />
      </div>
    );
  }

  const progressIndex = PROGRESS_STEPS.indexOf(step);
  // Steps where the always-available alternatives live in a sticky bar.
  // Every step after rating, handoff included (CR-3): the private entry must never
  // disappear, and with no Google link the handoff would otherwise be a dead end.
  const showStickyOptions =
    step === "rating" ||
    step === "tags" ||
    step === "draft" ||
    step === "handoff" ||
    step === "private" ||
    step === "returned" ||
    step === "done";
  // Short screens sit in the middle of whatever height the phone has; the rest start under the board.
  const middle = step === "rating" || step === "done" || step === "private_sent";

  return (
    <>
      <div ref={sheetRef} lang={lang} className={`flex flex-1 flex-col ${step === "tags" ? "pb-52" : showStickyOptions ? "pb-36" : ""}`}>
        <ShopFront
          name={config.outlet.business_name}
          logo={config.outlet.logo_url}
          href={homeHref}
          right={otherLangs.length > 0 && otherLangs.map((l) => (
            <LangSwitch key={l} code={l} name={LANG_NAMES[l]} label={flowStrings(l).switchTo(LANG_NAMES[l])} onPick={() => setLang(l)} />
          ))}
        />

        {progressIndex >= 0 && (
          <div aria-hidden className="mt-3 flex items-center gap-3 sm:mt-6">
            <div className="flex flex-1 gap-1.5">
              {PROGRESS_STEPS.map((s, i) => (
                <span key={s} className={`h-2 flex-1 rounded-full transition-colors duration-300 ${i <= progressIndex ? "bg-night" : "bg-white/70"}`} />
              ))}
            </div>
            <span className="shrink-0 text-sm font-semibold tabular-nums">{progressIndex + 1}/3</span>
          </div>
        )}

        {preview && !(demo && step !== "rating") && (
          // SRS-11.17: a demo must never be mistaken for a live install. The public
          // try-it page says so once, on its first screen, and is framed as a demo throughout.
          <p className="mt-3 rounded-lg border border-dashed border-ink/50 bg-white/60 px-3 py-1.5 text-center text-xs text-ink">
            {demo ? t.demoBanner : t.previewBanner}
          </p>
        )}

        <div key={step} className={`flow-step flex flex-1 flex-col pt-4 sm:pt-8 ${middle ? "justify-center" : ""}`}>
        {step === "rating" && (
          <div className="flex flex-col gap-5 pb-4 text-center sm:gap-7">
            <h1 className="poster text-[clamp(2.6rem,15.5vw,5.2rem)]!">
              <span className="sr-only">{t.stepOf(1, 3)}. </span>{t.ratingTitle}
            </h1>
            <div className="rounded-[22px] border-[5px] border-[#07301f] bg-white px-1.5 pb-3 pt-2 sm:px-4 sm:pb-5 sm:pt-4">
              <StarRating value={rating} onChange={handleRate} groupLabel={t.ratingGroup} starLabel={t.rateStar} />
              {/* The scale is named at both ends, the same way for everyone. */}
              <p aria-hidden className="flex justify-between px-2.5 text-[0.9375rem] font-semibold text-ink">
                <span>{t.scaleLow}</span><span>{t.scaleHigh}</span>
              </p>
            </div>
            <p className="text-lg font-semibold">{t.ratingHint}</p>
          </div>
        )}

        {step === "private" && (
          <PrivateScreen
            t={t}
            positive={positive}
            busy={feedbackBusy}
            error={feedbackError}
            feedbackText={feedbackText}
            onFeedbackChange={setFeedbackText}
            contact={contact}
            onContactChange={setContact}
            feedbackRef={feedbackRef}
            onSend={handleSendFeedback}
            onBack={() => setStep(returnStep.current)}
          />
        )}

        {step === "private_sent" && <PrivateSent t={t} onGoogle={googleUrl ? goToGoogle : undefined} />}

        {step === "tags" && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className={TITLE}>
                <span className="sr-only">{t.stepOf(2, 3)}. </span>{t.tagsTitle}
              </h1>
              <p className="mt-2 text-lg leading-snug">{t.tagsHint}</p>
            </div>
            <div>
              <TagChips
                tags={config.tags}
                selected={selectedTagIds}
                groupLabel={t.tagsGroup}
                onToggle={(id) => {
                  const next = new Set(selectedTagIds);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  setSelectedTagIds(next);
                }}
              />
            </div>
            <BackLink label={t.back} onClick={() => setStep("rating")} />
          </div>
        )}

        {step === "draft" && (
          <div className="flex flex-col gap-4">
            <div>
              <h1 className={TITLE}>
                <span className="sr-only">{t.stepOf(3, 3)}. </span>{t.draftTitle}
              </h1>
              <p className="mt-2 text-[1.0625rem] leading-snug">{t.draftNote}</p>
            </div>
            <label htmlFor="draft-text" className="sr-only">
              {t.draftTitle}
            </label>
            {/* Their words, in the bubble the whole brand uses for what customers say. */}
            <div className="voice mb-3 focus-within:ring-[3px] focus-within:ring-night">
              <textarea
                id="draft-text"
                className="block min-h-[136px] w-full resize-none rounded-[20px] bg-transparent p-4 text-lg leading-snug text-ink outline-none placeholder:text-text-muted sm:min-h-[170px] sm:p-5"
                value={draft}
                enterKeyHint="done"
                placeholder={t.draftPlaceholder}
                onChange={(e) => handleDraftChange(e.target.value)}
              />
            </div>
            <FlowButton variant="primary" onClick={hasDraft ? handleCopyAndHandoff : goToGoogle} disabled={!googleUrl && !hasDraft}>
              {googleUrl ? <>{hasDraft ? t.copyAndContinue : t.continueToGoogle} →</> : t.copyOnly}
            </FlowButton>
            <BackLink label={t.back} onClick={() => setStep(config.tags.length === 0 ? "rating" : "tags")} />
          </div>
        )}

        {step === "handoff" && (
          <HandoffScreen
            t={t}
            copied={copied}
            onCopied={() => setCopied(true)}
            onContinue={googleUrl ? goToGoogle : undefined}
            draft={draft}
          />
        )}

        {step === "returned" && (
          <ReturnedScreen t={t} draft={hasDraft ? draft : ""} onPosted={handlePosted} />
        )}

        {step === "done" && <DoneScreen t={t} slot={doneSlot} />}
        </div>
      </div>

      {/*
        CR-3 / SRS-17.1: at every rating the Google option is on screen, full
        width, ≥44px, one tap from the handoff, and private feedback is always
        reachable as well. A sticky bar keeps both above the fold on a 360×640
        phone no matter how long the page content is.
      */}
      {showStickyOptions && (
        <div className="fixed inset-x-0 bottom-0 z-30 rounded-t-[22px] bg-white px-4 pt-3.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6">
          <div className="mx-auto flex max-w-[29rem] flex-col gap-1">
            {/* The list of things to tap can be longer than the phone, so its button waits here, in reach of the thumb. */}
            {step === "tags" && (
              <FlowButton variant="primary" onClick={handleTagsNext} lang={lang} className="mb-1.5">
                {selectedTagIds.size > 0 ? t.tagsNext : t.tagsSkip} →
              </FlowButton>
            )}
            {googleUrl && (
              <FlowButton variant="outline" onClick={stickyGoogle} lang="en">
                {t.googleLabel}
              </FlowButton>
            )}
            {step !== "private" && (
              <button
                type="button"
                lang="en"
                onClick={() => openPrivate(step)}
                className="min-h-[44px] text-sm font-semibold text-accent-hover underline underline-offset-2 cursor-pointer"
              >
                {t.privateLabel}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** Every step after the first opens with a poster line. */
const TITLE = "poster text-[clamp(2.1rem,11vw,3.6rem)]!";

function BackLink({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="min-h-[44px] px-3 text-base font-semibold text-ink cursor-pointer self-center">
      ← {label}
    </button>
  );
}

function HandoffScreen({
  t,
  copied,
  draft,
  onCopied,
  onContinue,
}: {
  t: FlowStrings;
  copied: boolean;
  draft: string;
  onCopied: () => void;
  onContinue?: () => void;
}) {
  const boxRef = useRef<HTMLTextAreaElement>(null);

  async function copyAgain() {
    if (await copyToClipboard(draft)) {
      onCopied();
      return;
    }
    // Still blocked: select the text so the phone's own Copy is one tap away.
    const box = boxRef.current;
    if (box) {
      box.focus();
      box.select();
      box.setSelectionRange(0, draft.length);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="status" className="flex items-center gap-3.5">
        <span aria-hidden className={`flow-pop flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${copied ? "bg-leaf text-white" : "bg-white text-ink"}`}>
          {copied ? <CheckIcon className="h-8 w-8" /> : <CopyIcon className="h-7 w-7" />}
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[1.7rem] font-extrabold! leading-[1.05] tracking-[-0.02em] text-ink sm:text-4xl">{copied ? t.copiedTitle : t.notCopiedTitle}</h2>
          <p className="mt-0.5 text-[1.0625rem] leading-snug">{onContinue ? t.readyToPaste : t.pasteAnywhere}</p>
        </div>
      </div>

      {!copied && (
        // Copying failed (no clipboard access in this browser): the draft in a box the
        // customer can select from, plus another try at copying it for them.
        <div className="flex flex-col gap-2">
          <label htmlFor="handoff-draft" className="sr-only">
            {t.draftTitle}
          </label>
          <textarea
            id="handoff-draft"
            ref={boxRef}
            readOnly
            value={draft}
            rows={4}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full min-h-[104px] resize-none rounded-xl bg-white p-3.5 text-base leading-snug text-ink outline-none focus:ring-[3px] focus:ring-night"
          />
          <button
            type="button"
            onClick={copyAgain}
            className="self-start min-h-[44px] px-3 -ml-1 flex items-center gap-1.5 text-base font-semibold text-ink underline underline-offset-4 cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <CopyIcon />
            {t.copyAgain}
          </button>
        </div>
      )}

      {onContinue && (
        <div className="rounded-[20px] bg-white p-4">
          <ol className="flex flex-col gap-3">
            {t.pasteSteps.map((line, i) => (
              <li key={line} className="flex items-start gap-3 text-[1.0625rem] font-semibold leading-snug text-ink">
                <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-night font-display text-base text-white">{i + 1}</span>
                <span className="pt-0.5">{line}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[0.9375rem] leading-snug text-text-2">{t.signInNote}</p>
        </div>
      )}

      {onContinue ? (
        <FlowButton variant="primary" onClick={onContinue}>
          {t.openGoogle} →
        </FlowButton>
      ) : (
        <p className="text-lg font-semibold">{t.thanksShort}</p>
      )}
    </div>
  );
}

/**
 * Back from Google. The same screen at every rating: one question, the
 * customer's own draft kept within reach, and the Google option still in the
 * sticky bar for anyone who didn't finish. Nothing is offered for answering.
 */
function ReturnedScreen({
  t,
  draft,
  onPosted,
}: {
  t: FlowStrings;
  draft: string;
  onPosted: () => void;
}) {
  const [recopied, setRecopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copyAgain() {
    const ok = await copyToClipboard(draft);
    if (!ok) return;
    setRecopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setRecopied(false), 2400);
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className={TITLE}>{t.returnedTitle}</h1>
        <p className="mt-2 text-[1.0625rem] leading-snug">{t.returnedHint}</p>
      </div>

      <FlowButton variant="primary" onClick={onPosted}>
        <CheckIcon className="w-5 h-5" />
        {t.postedYes}
      </FlowButton>

      {draft && (
        <div className="voice mb-3">
          <div className="flex items-center justify-between gap-3 pl-3.5 pr-1.5 py-1 border-b border-line">
            <span className="text-sm font-semibold text-text-2">{t.draftKept}</span>
            <button
              type="button"
              onClick={copyAgain}
              className="min-h-[40px] px-2.5 flex items-center gap-1.5 text-sm font-semibold text-accent-hover cursor-pointer rounded-lg hover:bg-accent-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {recopied ? <CheckIcon className="w-4 h-4 text-success-strong" /> : <CopyIcon />}
              <span className={recopied ? "text-success-strong" : ""}>{recopied ? t.copiedAgain : t.copyAgain}</span>
            </button>
            {/* Announced separately: a live region inside the button would hide its name. */}
            <span role="status" className="sr-only">
              {recopied ? t.copiedAgain : ""}
            </span>
          </div>
          <p className="px-4 py-3 text-[1.0625rem] leading-snug text-ink select-all line-clamp-4">{draft}</p>
        </div>
      )}

      <p className="text-[1.0625rem] leading-snug">{draft ? t.notYetWithDraft : t.notYetNoDraft}</p>
    </div>
  );
}

function DoneScreen({ t, slot }: { t: FlowStrings; slot?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 pb-4 text-center">
      <BigTick />
      <div role="status">
        <h1 className="poster text-[clamp(3rem,17vw,6rem)]!">{t.doneTitle}</h1>
        <p className="mx-auto mt-3 max-w-sm text-lg font-semibold leading-snug">{t.doneBody}</p>
      </div>
      {slot ? <div className="w-full">{slot}</div> : <p>{t.doneClose}</p>}
    </div>
  );
}

function BigTick() {
  return (
    <div aria-hidden className="flow-pop flex h-24 w-24 items-center justify-center rounded-full bg-leaf text-white">
      <CheckIcon className="h-14 w-14" />
    </div>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

function CopyIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5 15V6.500A2.500 2.500 0 0 1 7.500 4H15" />
    </svg>
  );
}

function PrivateSent({ t, onGoogle }: { t: FlowStrings; onGoogle?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <BigTick />
      <div role="status">
        <h1 className={TITLE}>{t.sentTitle}</h1>
        <p className="mt-3 text-lg leading-snug">{t.sentBody}</p>
      </div>
      {onGoogle && (
        <FlowButton variant="outline" onClick={onGoogle} className="mt-1" lang="en">
          {t.googleLabel}
        </FlowButton>
      )}
    </div>
  );
}

function PrivateScreen({
  t,
  positive,
  busy,
  error,
  feedbackText,
  onFeedbackChange,
  contact,
  onContactChange,
  feedbackRef,
  onSend,
  onBack,
}: {
  t: FlowStrings;
  positive: boolean;
  busy: boolean;
  error: "failed" | "limited" | null;
  feedbackText: string;
  onFeedbackChange: (v: string) => void;
  contact: string;
  onContactChange: (v: string) => void;
  feedbackRef: React.RefObject<HTMLTextAreaElement | null>;
  onSend: () => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div>
        <h1 className={TITLE}>
          {positive ? t.privateTitlePositive : t.privateTitleLow}
        </h1>
        <p className="mt-2 text-[1.0625rem] leading-snug">{positive ? t.privateHintPositive : t.privateHintLow}</p>
      </div>
      <label htmlFor="private-message" className="-mb-2 font-semibold">
        {t.privateMessageLabel}
      </label>
      <textarea
        id="private-message"
        ref={feedbackRef}
        maxLength={2000}
        className="block w-full min-h-[88px] resize-none rounded-xl bg-white p-3.5 sm:min-h-[130px] text-lg leading-snug text-ink placeholder:text-text-muted outline-none focus:ring-[3px] focus:ring-night"
        placeholder={positive ? t.privatePlaceholderPositive : t.privatePlaceholderLow}
        value={feedbackText}
        enterKeyHint="done"
        onChange={(e) => onFeedbackChange(e.target.value)}
      />
      <div>
        <label htmlFor="private-contact" className="text-[0.9375rem] font-semibold leading-snug">
          {t.contactLabel}
        </label>
        <input
          id="private-contact"
          value={contact}
          maxLength={200}
          autoComplete="off"
          enterKeyHint="send"
          onKeyDown={(e) => {
            // The keyboard shows "Send", so it has to send.
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              onSend();
            }
          }}
          onChange={(e) => onContactChange(e.target.value)}
          className="mt-1 w-full min-h-[48px] rounded-xl bg-white px-4 text-base text-ink outline-none focus:ring-[3px] focus:ring-night"
        />
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-alert">
          {error === "limited" ? t.errorLimited : t.errorFailed}
        </p>
      )}
      {/* aria-disabled, not disabled: a disabled button drops keyboard focus mid-send. */}
      <FlowButton variant="primary" onClick={onSend} aria-disabled={!feedbackText.trim() || busy} aria-busy={busy}>
        {busy ? t.sending : t.sendPrivately}
      </FlowButton>
      {/* The Google option lives in the sticky bar (CR-3), so it can never fall below the fold here. */}
      {/* Every rating can go back, e.g. to fix a mis-tapped star. */}
      <BackLink label={t.back} onClick={onBack} />
    </div>
  );
}

function NeutralScreen({ businessName, t }: { businessName: string; t: FlowStrings }) {
  return (
    <>
      <ShopFront name={businessName} />
      <h1 className="sr-only">{businessName}</h1>
      <p className="m-auto max-w-sm py-10 text-center font-display text-3xl leading-tight">{t.neutral}</p>
    </>
  );
}
