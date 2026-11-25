"use client";

// Section background video with loading and playback guard rails.
// Loading (all devices):
// · A <picture> poster in the right size renders immediately; no video bytes are fetched up front.
// · The video is attached only once the page has finished loading AND the section is within ~300px of the
//   viewport, so visitors who never reach the section download nothing. It then picks a size tier (phone portrait
//   crop / 720p / 1080p) and a codec (AV1 where decodable, H.264 otherwise; falls back on a decode error).
// · No video at all under prefers-reduced-motion, Save-Data or 2G: the poster stays.
// Playback:
// · Plays only while at least a quarter of the section is on screen; pauses when it scrolls away or the tab is
//   hidden. Loops seamlessly (the file is a forward → reverse ping-pong). Muted, inline, no controls (decorative).
// · Fades in on its first played frame, so there's no flash over the poster.
// No DOM attributes are written outside React (hydration-safe); the parent needs `isolate` (layer at z-index -2).
import { useEffect, useRef, useState } from "react";

type Tier = "mobile" | "720" | "1080";
export type VideoSources = Record<Tier, { av1: string; h264: string; poster: string }>;

function pickTier(): Tier {
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  return w * Math.min(window.devicePixelRatio || 1, 2) <= 1366 ? "720" : "1080";
}

function shouldSkip() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c?.saveData || (!!c?.effectiveType && ["slow-2g", "2g"].includes(c.effectiveType));
}

export function SectionVideo({ sources, overlay = "", position = "50% 50%" }: { sources: VideoSources; overlay?: string; position?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  // 1 · Attach the video lazily: after window load, once the section is near the viewport
  useEffect(() => {
    const el = root.current;
    if (!el || shouldSkip()) return;
    let armed = false;
    const arm = () => {
      if (armed) return;
      armed = true;
      const tier = sources[pickTier()];
      const av1 = document.createElement("video").canPlayType('video/mp4; codecs="av01.0.05M.08"') !== "";
      setSrc(av1 ? tier.av1 : tier.h264);
      setFallback(av1 ? tier.h264 : null);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (document.readyState === "complete") arm();
        else window.addEventListener("load", arm, { once: true });
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("load", arm);
    };
  }, [sources]);

  // 2 · Play only while in view (≥25%) and the tab is visible
  useEffect(() => {
    const v = video.current, el = root.current;
    if (!src || !v || !el) return;
    let inView = false;
    const sync = () => {
      if (inView && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    }, { threshold: 0.25 });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      v.pause();
    };
  }, [src]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 z-[-2] overflow-hidden">
      <picture>
        <source media="(max-width: 47.99rem)" srcSet={sources.mobile.poster} />
        <source media="(max-width: 85.375rem)" srcSet={sources["720"].poster} />
        <img src={sources["1080"].poster} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: position }} />
      </picture>
      {src && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onPlaying={() => setShown(true)}
          onError={() => {
            if (fallback) {
              setSrc(fallback);
              setFallback(null);
            }
          }}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${shown ? "opacity-100" : "opacity-0"}`}
          style={{ objectPosition: position }}
        />
      )}
      {overlay && <div className={`absolute inset-0 ${overlay}`} />}
    </div>
  );
}
