"use client";

// ScrollStack, from React Bits (JS + CSS variant), adapted for this site. Owner-approved addition to the React Bits
// whitelist (2026-11-22, DECISIONS). Changes from the original:
// · Native scrolling only: the smooth-scroll wheel takeover is removed (site rule: nothing hijacked).
// · Stacks only where every card fits on one screen: STACK_MEDIA (≥1024 × 720). Elsewhere the cards simply flow.
//   Mirrored in globals.css (keep the two in sync).
// · Covered cards pause: once the next card has landed on a card, its infinite animations and framed SVGs pause
//   (src/lib/motion.ts) and it gets data-stack-covered="true" (MotionGovernor won't resume it); a "stack:cover"
//   event lets components with timers (the process-journey tour) pause too. Uncovering resumes everything.
// · Flow in with ease: transforms, blur and the dimming shade ease (CSS transitions on the motion token); a gentle
//   snap glides a card onto the stack when scrolling stops close to it (capped at 140px; off under reduced motion).
// · Fit to screen: each card shrinks its content (CSS zoom, never below 72%) when it's taller than the card.
// · Styled with tokens (8px radius, navy shadows, navy dimming shade).
import { Children, Fragment, isValidElement, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { pauseFrame, pauseLoops } from "@/lib/motion";

/** Stacking applies only at this size (every card fits on one screen). Keep in sync with globals.css. */
export const STACK_MEDIA = "(min-width: 64rem) and (min-height: 45rem)";
const MIN_ZOOM = 0.72;
const SNAP_REACH = 140;

const resolveOffset = (value: number | string, size: number) => {
  if (typeof value === "number") return value;
  const text = String(value).trim();
  if (text.endsWith("%")) return (parseFloat(text) / 100) * size;
  return parseFloat(text) || 0;
};
const toLength = (value: number | string) => (typeof value === "number" ? `${value}px` : value);

function setCovered(card: HTMLElement, covered: boolean) {
  card.dataset.stackCovered = covered ? "true" : "false";
  pauseLoops(card, covered);
  card.querySelectorAll<HTMLIFrameElement>("iframe[data-live-svg]").forEach((f) => pauseFrame(f, covered));
  card.dispatchEvent(new CustomEvent("stack:cover", { detail: { covered } }));
}

export function ScrollStackItem({ children, itemClassName = "", style, fit = true }: { children: ReactNode; itemClassName?: string; style?: CSSProperties; fit?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  // Fit to screen: shrink the content (never below MIN_ZOOM) when it's taller than the card
  useEffect(() => {
    const b = box.current, i = inner.current;
    if (!fit || !b || !i) return;
    const mq = window.matchMedia(STACK_MEDIA);
    let z = 1, raf = 0;
    const measure = () => {
      raf = 0;
      const next = mq.matches ? Math.floor(Math.min(1, Math.max(MIN_ZOOM, b.clientHeight / (i.getBoundingClientRect().height / z))) * 100) / 100 : 1;
      // ignore tiny upward corrections (zoom changes the line wrapping slightly), so it can't oscillate
      if (next < z - 0.005 || next > z + 0.03 || (next === 1 && z !== 1)) {
        z = next;
        setZoom(next);
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(b);
    ro.observe(i);
    mq.addEventListener("change", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", schedule);
    };
  }, [fit]);

  return (
    <div className={`scroll-stack-card ${itemClassName}`.trim()} style={style}>
      <div ref={box} className="scroll-stack-card__box">
        <div ref={inner} style={zoom < 1 ? { zoom } : undefined}>
          {children}
        </div>
      </div>
      <span className="scroll-stack-card__shade" aria-hidden="true" />
    </div>
  );
}

type Props = {
  children: ReactNode;
  className?: string;
  itemDistance?: number;
  itemStackDistance?: number;
  /** px from the top of the viewport (a number keeps the card-height maths exact) */
  stackPosition?: number;
  itemScale?: number;
  baseScale?: number;
  dimAmount?: number;
  blurAmount?: number;
  holdDistance?: number;
  snap?: boolean;
  onStackComplete?: () => void;
};

export default function ScrollStack({
  children,
  className = "",
  itemDistance = 100,
  itemStackDistance = 16,
  stackPosition = 24,
  itemScale = 0.03,
  baseScale = 0.9,
  dimAmount = 0.15,
  blurAmount = 0,
  holdDistance = 160,
  snap = true,
  onStackComplete,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<Omit<Props, "children" | "className"> | null>(null);
  const scheduleRef = useRef<(() => void) | null>(null);
  const items = Children.toArray(children);
  const n = items.length;

  useLayoutEffect(() => {
    settingsRef.current = { itemDistance, itemStackDistance, stackPosition, itemScale, baseScale, dimAmount, blurAmount, holdDistance, snap, onStackComplete };
    scheduleRef.current?.();
  });

  useLayoutEffect(() => {
    const inner = innerRef.current, end = endRef.current;
    if (!inner || !end) return;
    const mq = window.matchMedia(STACK_MEDIA);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cache = new Map<string, string>();
    let frame = 0, glide = 0, rest = 0, complete = false, gliding = false, pressed = false;
    let current = 0, goal = 0, written = 0, last = 0, reach = 0;
    let points: number[] = [];

    const readScroll = () => window.scrollY;
    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
    const writeScroll = (value: number) => {
      written = value;
      window.scrollTo({ top: value, behavior: "instant" });
    };
    const write = (key: string, value: string, apply: (v: string) => void) => {
      if (cache.get(key) === value) return false;
      cache.set(key, value);
      apply(value);
      return true;
    };
    const cardsOf = () =>
      Array.from(inner.children)
        .filter((c) => c.hasAttribute("data-stack-slot"))
        .map((s) => s.firstElementChild as HTMLElement | null);

    const update = () => {
      frame = 0;
      const settings = settingsRef.current;
      const slots = Array.from(inner.children).filter((c) => c.hasAttribute("data-stack-slot")) as HTMLElement[];
      if (!settings || !slots.length) return;

      // Not stacking at this size: clear every effect and uncover everything
      if (!mq.matches) {
        points = [];
        if (slots.some((s) => s.dataset.land)) {
          slots.forEach((s) => delete s.dataset.land);
          cache.forEach((_, k) => k.startsWith("land") && cache.delete(k));
          window.dispatchEvent(new Event("stack:land"));
        }
        write("end", "0px", (v) => end.style.setProperty("--end-h", v));
        slots.forEach((slot, i) => {
          const card = slot.firstElementChild as HTMLElement | null;
          if (!card) return;
          write(`transform${i}`, "", (v) => (card.style.transform = v));
          write(`filter${i}`, "", (v) => (card.style.filter = v));
          write(`dim${i}`, "0", (v) => card.style.setProperty("--scroll-stack-dim", v));
          write(`covered${i}`, "0", () => setCovered(card, false));
        });
        return;
      }

      const viewHeight = window.innerHeight;
      const stackTop = resolveOffset(settings.stackPosition ?? 24, viewHeight);
      const offset = settings.itemStackDistance ?? 16;
      const heights = slots.map((s) => s.offsetHeight);
      const tops = slots.map((s) => s.getBoundingClientRect().top);

      const moved = write("end", `${settings.holdDistance ?? 160}px`, (v) => end.style.setProperty("--end-h", v));

      let flow = inner.getBoundingClientRect().top + readScroll();
      points = heights.map((height, i) => {
        const point = flow - stackTop - i * offset;
        flow += height + (settings.itemDistance ?? 100);
        return point;
      });
      reach = Math.min(SNAP_REACH, Math.max(40, (heights[0] + (settings.itemDistance ?? 100) - offset) / 2));
      // Publish where each card lands (page scroll position) for the progress rail (StoryThread)
      let landed = false;
      slots.forEach((slot, i) => {
        if (write(`land${i}`, String(Math.round(points[i])), (v) => (slot.dataset.land = v))) landed = true;
      });
      if (landed) window.dispatchEvent(new Event("stack:land"));

      const depths = slots.map(() => 0);
      let lastCover = 0;
      for (let j = 1; j < slots.length; j++) {
        const pinBefore = stackTop + (j - 1) * offset;
        const start = pinBefore + heights[j - 1];
        const span = Math.max(1, start - pinBefore - offset);
        const cover = Math.min(1, Math.max(0, (start - tops[j]) / span));
        for (let i = 0; i < j; i++) depths[i] += cover;
        lastCover = cover;
      }

      const dimStep = Math.min(Math.max(settings.dimAmount ?? 0, 0), 1);
      slots.forEach((slot, i) => {
        const card = slot.firstElementChild as HTMLElement | null;
        if (!card) return;
        const depth = depths[i];
        const scale = Math.max(Math.min(settings.baseScale ?? 0.9, 1), 1 - depth * (settings.itemScale ?? 0));
        const blur = depth * (settings.blurAmount ?? 0);
        const dim = 1 - Math.pow(1 - dimStep, depth);
        write(`transform${i}`, depth < 0.0005 ? "" : `scale(${scale.toFixed(4)})`, (v) => (card.style.transform = v));
        write(`filter${i}`, blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : "", (v) => (card.style.filter = v));
        write(`dim${i}`, dim.toFixed(3), (v) => card.style.setProperty("--scroll-stack-dim", v));
        // covered = the next card has landed on this one: pause everything animating inside it
        const covered = depth >= 0.98;
        write(`covered${i}`, covered ? "1" : "0", () => setCovered(card, covered));
      });

      const done = slots.length > 1 && lastCover >= 0.999;
      if (done !== complete) {
        complete = done;
        if (done) settings.onStackComplete?.();
      }
      if (moved) schedule();
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Gentle snap: when scrolling stops close to a card, glide it the rest of the way onto the stack
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (Math.abs(readScroll() - written) > 2) {
        gliding = false;
        glide = 0;
        return; // the visitor scrolled: hand control straight back
      }
      current += (goal - current) * (1 - Math.pow(0.86, dt * 60));
      if (Math.abs(goal - current) < 0.5) current = goal;
      writeScroll(current);
      if (current === goal) {
        gliding = false;
        glide = 0;
        return;
      }
      glide = requestAnimationFrame(step);
    };
    const glideTo = (value: number) => {
      goal = Math.min(Math.max(value, 0), maxScroll());
      if (gliding) return;
      gliding = true;
      current = readScroll();
      written = current;
      last = performance.now();
      glide = requestAnimationFrame(step);
    };
    const settle = () => {
      rest = 0;
      if (!settingsRef.current?.snap || motion.matches || !mq.matches || gliding || pressed || !points.length) return;
      const now = readScroll();
      const nearest = points.reduce((best, p) => (Math.abs(p - now) < Math.abs(best - now) ? p : best));
      const gap = Math.abs(nearest - now);
      if (gap > 1 && gap < reach) glideTo(nearest);
    };
    const settleSoon = () => {
      window.clearTimeout(rest);
      rest = window.setTimeout(settle, 160);
    };
    const onScroll = () => {
      schedule();
      if (!gliding) settleSoon();
    };
    const onPress = () => {
      pressed = true;
      window.clearTimeout(rest);
    };
    const onRelease = () => {
      if (!pressed) return;
      pressed = false;
      settleSoon();
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(inner);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onPress, { passive: true });
    window.addEventListener("pointerup", onRelease, { passive: true });
    window.addEventListener("pointercancel", onRelease, { passive: true });
    window.addEventListener("resize", schedule);
    mq.addEventListener("change", schedule);
    scheduleRef.current = schedule;
    update();

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(glide);
      window.clearTimeout(rest);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointercancel", onRelease);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", schedule);
      cardsOf().forEach((c) => c && setCovered(c, false));
      scheduleRef.current = null;
    };
  }, []);

  // Card height on stacking screens: the viewport minus the pin offset, the pile of offsets, and a bottom margin
  const cardGap = stackPosition + (n - 1) * itemStackDistance + 24;

  return (
    <div ref={rootRef} className={`scroll-stack ${className}`.trim()} style={{ "--stack-card-gap": `${cardGap}px` } as CSSProperties}>
      <div ref={innerRef} className="scroll-stack__inner">
        {items.map((child, index) => {
          const gap = itemDistance - (n - index) * itemStackDistance;
          return (
            <Fragment key={isValidElement(child) ? (child.key ?? index) : index}>
              {index > 0 && (
                <div aria-hidden="true" className="scroll-stack__gap" style={{ "--gap-h": `${Math.max(0, gap)}px`, "--gap-mt": `${Math.min(0, gap)}px` } as CSSProperties} />
              )}
              <div
                data-stack-slot=""
                className="scroll-stack__slot"
                style={{ "--stack-top": `calc(${toLength(stackPosition)} + ${index * itemStackDistance}px)`, "--stack-mb": `${(n - 1 - index) * itemStackDistance}px`, zIndex: index + 1 } as CSSProperties}
              >
                {child}
              </div>
            </Fragment>
          );
        })}
        <div ref={endRef} className="scroll-stack__end" aria-hidden="true" />
      </div>
    </div>
  );
}
