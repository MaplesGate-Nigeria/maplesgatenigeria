"use client";

// Hero background video: day → night → day, a brief hold, then reversed back to the opening shot (baked into the
// file with ffmpeg), played ONCE. It replays only after the hero has left the viewport and come back.
//
// Loading strategy (all devices):
// · A <picture> poster renders immediately in the right size (the LCP element); no video bytes compete with it.
// · The video is attached only after window "load", then picks a size tier (phone portrait crop / 720p / 1080p)
//   and a codec (AV1 where decodable, else H.264).
// · No video at all under prefers-reduced-motion, Save-Data, or 2G: the poster stays.
import { useEffect, useRef, useState, type RefObject } from "react";
import { heroVideo as V } from "@/content/site";

type Tier = "mobile" | "720" | "1080";

function pickTier(): Tier {
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  const devicePx = w * Math.min(window.devicePixelRatio || 1, 2);
  return devicePx <= 1366 ? "720" : "1080";
}

function shouldSkipVideo() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (c?.saveData) return true;
  if (c?.effectiveType && ["slow-2g", "2g"].includes(c.effectiveType)) return true;
  return false;
}

export function HeroVideo({ observeRef }: { observeRef: RefObject<HTMLElement | null> }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [fallback, setFallback] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  // 1 · Decide whether and what to load, after the page has finished loading
  useEffect(() => {
    if (shouldSkipVideo()) return;
    const choose = () => {
      const tier = pickTier();
      const probe = document.createElement("video");
      const av1 = probe.canPlayType('video/mp4; codecs="av01.0.05M.08"') !== "";
      setSrc(V.sources[tier][av1 ? "av1" : "h264"]);
      setFallback(av1 ? V.sources[tier].h264 : null);
    };
    if (document.readyState === "complete") choose();
    else {
      window.addEventListener("load", choose, { once: true });
      return () => window.removeEventListener("load", choose);
    }
  }, []);

  // 2 · Play once when in view; re-arm only after the hero leaves the viewport
  useEffect(() => {
    const video = videoRef.current;
    const target = observeRef.current;
    if (!src || !video || !target) return;

    let inView = false;
    let armed = true; // allowed to (re)start from the beginning on the next entry
    let wasPlayingWhenHidden = false;

    const start = () => {
      if (!armed || !inView) return;
      armed = false;
      video.currentTime = 0;
      video.play().catch(() => {
        /* autoplay refused: poster/first frame remains */
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          if (video.readyState >= 2) start();
        } else {
          video.pause();
          armed = true; // left the viewport → replay from the start when it comes back
        }
      },
      { threshold: 0.25 },
    );
    io.observe(target);

    const onReady = () => start();
    const onPlaying = () => setVisible(true);
    const onVis = () => {
      if (document.hidden) {
        wasPlayingWhenHidden = !video.paused && !video.ended;
        video.pause();
      } else if (wasPlayingWhenHidden && inView) {
        video.play().catch(() => {});
      }
    };
    video.addEventListener("canplay", onReady);
    video.addEventListener("playing", onPlaying);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("playing", onPlaying);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [src, observeRef]);

  return (
    <>
      {/* Poster: right-sized still, rendered immediately */}
      <picture>
        <source media="(max-width: 767px)" srcSet={V.posters.mobile} type="image/webp" />
        <source media="(max-width: 1366px)" srcSet={V.posters["720"]} type="image/webp" />
        <img
          src={V.posters["1080"]}
          alt={V.alt}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      {src && (
        <video
          ref={videoRef}
          src={src}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden
          tabIndex={-1}
          onError={() => {
            // AV1 failed (unsupported decoder or bad file) → retry with H.264; if that fails too, the poster stays
            if (fallback) {
              setSrc(fallback);
              setFallback(null);
            } else setSrc(null);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </>
  );
}
