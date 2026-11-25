"use client";

// Motion governor: pauses looping animations that are off-screen, site-wide. Mobile GPUs and batteries feel every
// infinite CSS loop, even ones scrolled far out of view, so:
// · Looping art (the .anim-* loop classes, the journey van, or anything inside [data-anim-scope]) is grouped by its
//   nearest SVG/scope; when that group leaves the viewport its infinite animations are paused, and resumed when it
//   returns. No DOM attributes are written, because React may not have hydrated that part of the tree yet (this
//   component sits in its own Suspense boundary).
// · Animated SVG documents framed in an <iframe data-live-svg> (same-origin) are paused too.
// · Never resumes anything inside a ScrollStack card that another card covers (the stack owns those).
// Pause/resume logic lives in src/lib/motion.ts (shared with ScrollStack). Re-scans on every route change.
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isCovered, pauseFrame, pauseLoops } from "@/lib/motion";

const LOOPS = ".anim-current,.anim-smoke,.anim-drift,.anim-spin,.anim-twinkle,.pj-wheel,.pj-beacon,[data-anim-scope]";
const frameVisible = new WeakMap<HTMLIFrameElement, boolean>(); // kept in memory: never write attributes (hydration)

function setScope(el: Element, visible: boolean) {
  if (visible && isCovered(el)) return;
  pauseLoops(el, !visible);
}

function setFrame(f: HTMLIFrameElement, visible: boolean) {
  frameVisible.set(f, visible);
  if (visible && isCovered(f)) return;
  pauseFrame(f, !visible);
}

export function MotionGovernor() {
  const path = usePathname();

  useEffect(() => {
    const scopes = new Set<Element>();
    document.querySelectorAll(LOOPS).forEach((el) => {
      scopes.add(el.closest("[data-anim-scope]") ?? el.closest("svg") ?? el);
    });
    const frames = [...document.querySelectorAll<HTMLIFrameElement>("iframe[data-live-svg]")];

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (target instanceof HTMLIFrameElement) setFrame(target, isIntersecting);
          else setScope(target, isIntersecting);
        }),
      { rootMargin: "120px 0px" },
    );
    // A lazy iframe loads after its first visibility report; apply the current state once it has a document.
    const onLoad = (e: Event) => {
      const f = e.currentTarget as HTMLIFrameElement;
      setFrame(f, frameVisible.get(f) ?? true);
    };
    scopes.forEach((s) => io.observe(s));
    frames.forEach((f) => {
      io.observe(f);
      f.addEventListener("load", onLoad);
    });
    return () => {
      io.disconnect();
      frames.forEach((f) => f.removeEventListener("load", onLoad));
      scopes.forEach((s) => setScope(s, true));
    };
  }, [path]);

  return null;
}
