"use client";

// First-load intro (owner decision, 2026-11-23): the Maplesgate logo, in the same white circle as the nav, with the
// MAPLESGATE wordmark written out beside it (each letter's outline draws, then fills). When the page has loaded,
// the word tucks away, the circle floats up into the nav's logo spot while the page shows through, and the header
// clones its two pills out of that circle (src/lib/nav-entry.ts).
// · Server-rendered, so it shows before hydration; the drawing is pure CSS (globals.css, "First-load intro").
// · The site's only loader (owner decision, 2026-11-25). Plays on every public page: mounted by
//   app/(site)/template.tsx, which remounts on each navigation (full loads and in-site page changes). /admin sits
//   outside the (site) group and never shows it.
// · While the cover holds (`data-hold`), the nav capsules stay hidden; removing it reveals the nav logo on the
//   same frame the flying circle lands on it.
// · Fail-safes: CSS hides the cover and shows the nav after 10s even if JS never runs; <noscript> skips both.
// · Reduced motion: a static lockup, a quick fade, no flight, no nav entry.
// · Review: ?loader=hold keeps the lockup up until a click or key press.
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { signalNavEnter } from "@/lib/nav-entry";

const WORD = "MAPLESGATE";
const MIN_VISIBLE = 2050; // ms from navigation start: the word finishes writing (~1.8s) and rests a beat
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
let firstPlay = true; // false after the full-load play; later plays are in-site page changes

export function PageLoader() {
  const [gone, setGone] = useState(false);
  const coverRef = useRef<HTMLDivElement>(null);
  const flyXRef = useRef<HTMLDivElement>(null); // horizontal leg of the float
  const flyYRef = useRef<HTMLDivElement>(null); // vertical leg + scale (different easing → a curved path)
  const wordRef = useRef<SVGSVGElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const cover = coverRef.current;
    if (!cover) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const timers: number[] = [];

    const handOff = () => {
      cover.removeAttribute("data-hold"); // nav capsules visible from this frame
      signalNavEnter();
      raf = requestAnimationFrame(() => setGone(true));
    };

    const finish = () => {
      const flyX = flyXRef.current, flyY = flyYRef.current, word = wordRef.current;
      if (reduce || !flyX || !flyY || !word) {
        cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 200 : 0, fill: "forwards" }).onfinish = handOff;
        return;
      }
      cover.style.animation = "none"; // stop the CSS fail-safe from interfering

      // Target: the nav's logo circle, or the sun when the page loads already scrolled (header folded)
      const header = document.querySelector("header");
      const target = header?.hasAttribute("inert")
        ? document.querySelector<HTMLElement>('button[aria-label="Open navigation"]')
        : header?.querySelector<HTMLElement>(".pill-nav__logo");
      const c = flyY.getBoundingClientRect();
      const t = target?.getBoundingClientRect() ?? new DOMRect(12, 10, 52, 52);
      const dx = t.left + t.width / 2 - (c.left + c.width / 2);
      const dy = t.top + t.height / 2 - (c.top + c.height / 2);
      const scale = t.width / c.width;

      // 1 · the word tucks back behind the circle
      word.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: "translateX(-24px)" }], { duration: 260, easing: "ease-in", fill: "forwards" });
      // 2 · the page shows through
      cover.animate([{ backgroundColor: "rgb(247 244 238)" }, { backgroundColor: "rgb(247 244 238 / 0)" }], { duration: 560, delay: 180, easing: "ease-out", fill: "forwards" });
      // 3 · the circle floats up into the nav: rises first, drifts across, lands
      const duration = 900;
      flyX.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration, delay: 140, easing: "cubic-bezier(0.55, 0, 0.25, 1)", fill: "forwards" });
      flyY.animate([{ transform: "translateY(0) scale(1)" }, { transform: `translateY(${dy}px) scale(${scale})` }], { duration, delay: 140, easing: EASE, fill: "forwards" });
      // hand off once the circle has settled (the ease-out tail is sub-pixel), so the pills don't wait on it
      // (an empty animation on the same timeline as the flight, so the two can't drift apart)
      flyY.animate([], { duration: duration * 0.82, delay: 140 }).onfinish = handOff;
    };

    // Review mode: hold until a click or key press
    if (new URLSearchParams(window.location.search).get("loader") === "hold") {
      if (hintRef.current) hintRef.current.hidden = false;
      cover.style.animation = "none";
      const release = () => {
        window.removeEventListener("pointerdown", release);
        window.removeEventListener("keydown", release);
        finish();
      };
      window.addEventListener("pointerdown", release);
      window.addEventListener("keydown", release);
      return () => {
        window.removeEventListener("pointerdown", release);
        window.removeEventListener("keydown", release);
      };
    }

    // Normal: once the window has loaded and the word has been written. On a full load the CSS drawing starts at
    // first paint, so time it from navigation start; on an in-site page change (template remount) the drawing
    // starts now, so time it from mount.
    const mountedAt = firstPlay ? 0 : performance.now();
    firstPlay = false;
    const onLoad = () =>
      timers.push(window.setTimeout(finish, reduce ? 0 : Math.max(0, MIN_VISIBLE - (performance.now() - mountedAt))));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  if (gone) return null;

  return (
    <>
      <noscript>
        <style>{`.page-loader{display:none!important}[data-nav-capsule]{opacity:1!important}`}</style>
      </noscript>
      <div ref={coverRef} data-hold="" role="status" aria-label="Loading Maplesgate Nigeria" className="page-loader pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-paper">
        <div className="loader-lockup flex items-center">
          <div ref={flyXRef} className="relative z-10 shrink-0 will-change-transform">
            <div ref={flyYRef} className="loader-mark grid place-items-center rounded-full bg-white will-change-transform">
              <Image src="/brand/mark.png" alt="" width={120} height={120} priority draggable={false} className="h-auto w-[57.7%]" />
            </div>
          </div>
          <svg ref={wordRef} className="loader-word" viewBox="-4 26 684 79" aria-hidden="true">
            <text x="0" y="100" textLength="674.7" lengthAdjust="spacingAndGlyphs" className="loader-word__text">
              {WORD.split("").map((ch, i) => (
                <tspan key={i} style={{ "--i": i } as CSSProperties}>
                  {ch}
                </tspan>
              ))}
            </text>
          </svg>
        </div>
        <p ref={hintRef} hidden className="absolute bottom-10 text-[12px] font-medium text-navy-500">
          Preview mode · click or press any key to continue
        </p>
      </div>
    </>
  );
}
