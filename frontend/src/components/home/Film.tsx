"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A short rendered film (public/film, made in Blender) that plays once and rests on its last frame.
 *
 * What arrives first is a still, so nothing waits for the video and the page works without script.
 * Reduced motion, data saver, a blocked autoplay or a failed download all end on the same finished
 * still. `wide` is for landscape screens, `tall` for phones; each has name.mp4, name.webp (last
 * frame) and name-first.webp (first frame).
 */
export function Film({
  wide,
  tall,
  alt,
  eager = false,
  className = "",
  imgClassName = "",
}: {
  wide: string;
  tall?: string;
  alt: string;
  /** Above the fold: play at once instead of when scrolled to. */
  eager?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [state, setState] = useState<"waiting" | "playing" | "still">("waiting");

  useEffect(() => {
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only preference
      setState("still");
      return;
    }
    const name = tall && window.matchMedia("(max-width: 1023px)").matches ? tall : wide;
    const start = () => setSrc(`/film/${name}.mp4`);
    if (eager) return start();
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        start();
        io.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, [wide, tall, eager]);

  // Loaded a little before it is seen; played only when enough of it is on screen.
  useEffect(() => {
    const el = video.current;
    if (!src || !el) return;
    const play = () => el.play().then(() => setState("playing"), () => setState("still"));
    if (eager) {
      play();
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        play();
        io.disconnect();
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [src, eager]);

  const fit = `absolute inset-0 h-full w-full object-cover ${imgClassName}`;
  const still = (suffix: string, hidden: boolean) => (
    <picture className={hidden ? "hidden" : undefined}>
      {tall && <source media="(max-width: 1023px)" srcSet={`/film/${tall}${suffix}.webp`} />}
      <img src={`/film/${wide}${suffix}.webp`} alt="" className={fit} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />
    </picture>
  );

  return (
    <div ref={box} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })} data-film={state} className={`relative overflow-hidden ${className}`}>
      {/* The finished picture is what people without script or motion see. */}
      <div className="motion-safe:hidden">{still("", false)}</div>
      <div className="motion-reduce:hidden">{still("-first", state === "still")}</div>
      {state === "still" && <div className="motion-reduce:hidden">{still("", false)}</div>}
      {src && state !== "still" && (
        <video ref={video} src={src} muted playsInline preload="auto" aria-hidden tabIndex={-1} onError={() => setState("still")} className={fit} />
      )}
    </div>
  );
}
