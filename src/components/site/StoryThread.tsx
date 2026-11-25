"use client";

// Scroll storytelling: chapter reveals + the page progress rail (native scroll, nothing hijacked).
// · Chapters: any element with [data-chapter] starts "off" (data-on="false") once JS runs and switches on
//   (data-on="true") the first time it scrolls into view, then stays on. CSS hooks in globals.css
//   (.story-rise / .story-light / .story-power / .story-logo) do the reveal. No JS = everything visible.
// · The rail (xl+): a red current in a track fixed to the left edge of the screen, filling with your progress
//   through the story region (this component's parent). It fades in once the region reaches the screen and out
//   after it. Each chapter is a node on the rail, lit when that chapter arrives:
//   - a ScrollStack card arrives when it LANDS on the stack (the stack publishes each card's landing scroll
//     position as data-land on its slot and fires "stack:land"), so nodes stay in step with the pinned cards;
//   - any other chapter arrives when its top reaches mid-screen.
//   The fill and node changes ease on the motion token, like the stack; instant under reduced motion.
// · Reduced motion: chapters are simply on.
import { useEffect, useRef, useState } from "react";

type Geo = { start: number; end: number; nodes: number[] };

export function StoryThread() {
  const anchor = useRef<HTMLSpanElement>(null);
  const [nodes, setNodes] = useState<number[]>([]); // node positions on the rail, 0..1
  const [progress, setProgress] = useState(0); // 0..1
  const [visible, setVisible] = useState(false);

  // Chapters: off → on (once)
  useEffect(() => {
    const chapters = [...document.querySelectorAll<HTMLElement>("[data-chapter]")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      chapters.forEach((c) => (c.dataset.on = "true"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.on = "true";
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" },
    );
    chapters.forEach((c) => {
      const r = c.getBoundingClientRect();
      const inView = r.top < window.innerHeight * 0.9 && r.bottom > 0;
      c.dataset.on = inView ? "true" : "false";
      if (!inView) io.observe(c);
    });
    return () => io.disconnect();
  }, []);

  // Rail geometry + progress. Desktop only (the rail is hidden below xl): no listeners at all on phones/tablets.
  useEffect(() => {
    const wrap = anchor.current?.parentElement;
    if (!wrap) return;
    const mq = window.matchMedia("(min-width: 80rem)");
    let raf = 0, mraf = 0, live = false;
    let geo: Geo = { start: 0, end: 1, nodes: [] };

    const measure = () => {
      const vh = window.innerHeight;
      const top = wrap.getBoundingClientRect().top + window.scrollY;
      const start = top - vh * 0.5; // region top at mid-screen → 0%
      const end = Math.max(start + 1, top + wrap.offsetHeight - vh); // region bottom at screen bottom → 100%
      const span = end - start;
      const arrivals = [...wrap.querySelectorAll<HTMLElement>("[data-chapter]")].map((c) => {
        const land = c.closest<HTMLElement>("[data-stack-slot]")?.dataset.land;
        const at = land !== undefined ? Number(land) : c.getBoundingClientRect().top + window.scrollY - vh * 0.5;
        return Math.min(1, Math.max(0, (at - start) / span));
      });
      geo = { start, end, nodes: [...new Set(arrivals.map((n) => Math.round(n * 1000) / 1000))].sort((a, b) => a - b) };
      setNodes(geo.nodes);
      onScroll();
    };
    const remeasure = () => {
      cancelAnimationFrame(mraf);
      mraf = requestAnimationFrame(measure);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = wrap.getBoundingClientRect();
        setVisible(r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15);
        setProgress(Math.min(1, Math.max(0, (window.scrollY - geo.start) / (geo.end - geo.start))));
      });
    };
    const ro = new ResizeObserver(remeasure);
    const on = () => {
      if (live) return;
      live = true;
      measure();
      ro.observe(wrap);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", remeasure);
      window.addEventListener("load", remeasure);
      window.addEventListener("stack:land", remeasure);
    };
    const off = () => {
      if (!live) return;
      live = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(mraf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      window.removeEventListener("stack:land", remeasure);
    };
    const sync = () => (mq.matches ? on() : off());
    sync();
    mq.addEventListener("change", sync);
    return () => {
      off();
      mq.removeEventListener("change", sync);
    };
  }, []);

  const pct = `${(progress * 100).toFixed(2)}%`;
  return (
    <>
      {/* anchor: lets the rail find its story region (the parent) */}
      <span ref={anchor} aria-hidden className="hidden" />
      <div
        aria-hidden
        className={`pointer-events-none fixed bottom-6 left-[10px] top-[88px] z-30 hidden w-[3px] transition-opacity duration-500 ease-(--ease-current) motion-reduce:transition-none xl:block ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* track */}
        <div className="absolute inset-0 rounded-full bg-navy-400/25" />
        {/* the current */}
        <div className="absolute inset-x-0 top-0 rounded-full bg-signal transition-[height] duration-300 ease-(--ease-current) motion-reduce:transition-none" style={{ height: pct }} />
        {/* chapter nodes: lit when their chapter arrives (a stack card: when it lands) */}
        {nodes.map((n, k) => (
          <span
            key={k}
            className={`absolute left-1/2 size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[background-color,border-color,scale] duration-300 ease-(--ease-current) motion-reduce:transition-none ${
              progress >= n - 0.0005 ? "scale-110 border-signal bg-signal" : "border-navy-300 bg-white"
            }`}
            style={{ top: `${n * 100}%` }}
          />
        ))}
        {/* glowing head */}
        {progress > 0 && progress < 1 && (
          <span
            className="absolute left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_0_4px_rgb(255_49_49/0.25),0_0_18px_4px_rgb(255_49_49/0.55)] transition-[top] duration-300 ease-(--ease-current) motion-reduce:transition-none"
            style={{ top: pct }}
          />
        )}
      </div>
    </>
  );
}
