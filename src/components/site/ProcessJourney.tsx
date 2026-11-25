"use client";

// Process journey: adapted from the owner's "The Line" timeline concept (art-direction/concepts).
// A Maplesgate service van drives a road between four stops: 01 Assess → 02 Design → 03 Build & Deploy → 04 Manage.
// All copy is verbatim from the WP site (src/content/site.ts → journey). A rolling odometer shows the step number;
// the card swaps the step's copy. Input: click/tap a stop, prev/next, swipe the card, or ←/→/Home/End while the
// journey has focus (scoped, so it never clashes with the hero slider). When the section first scrolls into view
// the van tours all four steps once; any interaction cancels the tour. Reduced motion: instant, no tour.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { journey } from "@/content/site";
import { IconArrow } from "@/components/ui/icons";

const STEPS = journey.steps;
const N = STEPS.length;
const pad = (k: number) => String(k).padStart(2, "0");
const pct = (i: number) => (i / (N - 1)) * 100;

function Van() {
  return (
    <svg viewBox="0 0 136 60" className="block h-auto w-full overflow-visible" aria-hidden>
      <defs>
        <g id="pj-wheel">
          <circle r="6" fill="#fff" stroke="var(--color-ink)" strokeWidth="1.5" />
          <path d="M-4.4 0H4.4M0-4.4V4.4M-3.1-3.1L3.1 3.1M3.1-3.1L-3.1 3.1" stroke="var(--color-ink)" strokeWidth=".7" />
          <circle r="1.6" fill="var(--color-ink)" />
        </g>
      </defs>
      <ellipse cx="66" cy="57" rx="62" ry="2.4" fill="var(--color-ink)" opacity=".1" />
      {/* bumpers + chassis */}
      <rect x="0" y="43" width="6" height="3.5" rx="1" fill="var(--color-ink)" />
      <rect x="126" y="43" width="7" height="3.5" rx="1" fill="var(--color-ink)" />
      <rect x="5" y="42" width="124" height="4" rx="1" fill="var(--color-ink)" />
      {/* cargo box */}
      <rect x="4" y="15" width="92" height="28" rx="4" fill="#fff" stroke="var(--color-ink)" strokeWidth="1.5" />
      <rect x="4.75" y="35" width="90.5" height="3" fill="var(--color-signal)" />
      {/* rooftop solar panels: navy glass */}
      {[9, 38, 67].map((x) => (
        <g key={x}>
          <rect x={x} y="9" width="25" height="6" rx="1" fill="var(--color-navy-800)" stroke="var(--color-ink)" strokeWidth="1" />
          <path d={`M${x + 8.3},9 v6 M${x + 16.6},9 v6 M${x},12 h25`} stroke="var(--color-navy-300)" strokeWidth=".6" />
        </g>
      ))}
      {/* brand: sun mark + wordmark */}
      <circle cx="17" cy="25.5" r="3.4" fill="var(--color-signal)" />
      <text x="24" y="28.2" fontSize="7.4" fontWeight="900" letterSpacing=".3" fill="var(--color-ink)" fontFamily="var(--font-chivo),system-ui,sans-serif">
        MAPLESGATE
      </text>
      {/* cab */}
      <path d="M96,43 L96,21 L112,21 Q118,21 121,28 L127,35 Q128,37 128,39 L128,43 Z" fill="#fff" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M100,24 L111,24 Q115,24 117.5,29 L119.5,32 L100,32 Z" fill="var(--color-navy-200)" stroke="var(--color-ink)" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="101" y="36" width="5" height="1.6" rx=".8" fill="var(--color-ink)" />
      {/* roof beacon */}
      <rect x="103" y="17" width="8" height="4" rx="2" fill="var(--color-signal)" className="pj-beacon" />
      {/* wheels */}
      {[27, 109].map((x) => (
        <g key={x} transform={`translate(${x} 48)`}>
          <g className="pj-wheel">
            <use href="#pj-wheel" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function ProcessJourney() {
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState(0);
  const [moving, setMoving] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [shown, setShown] = useState(0); // step whose copy is in the card (lags during the swap)
  const root = useRef<HTMLElement>(null);
  const tour = useRef<number | null>(null);
  const moveT = useRef<number | null>(null);
  const swapT = useRef<number | null>(null);
  const sx = useRef<number | null>(null);

  const go = useCallback(
    (i: number) => {
      if (i < 0 || i >= N || i === cur) return;
      setPrev(cur);
      setCur(i);
      setMoving(true);
      if (moveT.current) window.clearTimeout(moveT.current);
      moveT.current = window.setTimeout(() => setMoving(false), 760);
      setSwapping(true);
      if (swapT.current) window.clearTimeout(swapT.current);
      swapT.current = window.setTimeout(() => {
        setShown(i);
        setSwapping(false);
      }, 220);
    },
    [cur],
  );

  const stopTour = () => {
    if (tour.current) window.clearInterval(tour.current);
    tour.current = null;
  };

  // One guided tour through all steps the first time the journey scrolls into view. On Home it lives in a ScrollStack
  // card: while another card covers it ("stack:cover"), the tour holds its place and resumes when uncovered.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let step = 0;
    let covered = false;
    const card = el.closest(".scroll-stack-card");
    const onCover = (e: Event) => {
      covered = (e as CustomEvent<{ covered: boolean }>).detail.covered;
    };
    card?.addEventListener("stack:cover", onCover);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        tour.current = window.setInterval(() => {
          if (covered) return;
          step += 1;
          if (step >= N) return stopTour();
          window.dispatchEvent(new CustomEvent("pj-tour", { detail: step }));
        }, 2200);
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      card?.removeEventListener("stack:cover", onCover);
      stopTour();
    };
  }, []);
  useEffect(() => {
    const onTour = (e: Event) => go((e as CustomEvent<number>).detail);
    window.addEventListener("pj-tour", onTour);
    return () => window.removeEventListener("pj-tour", onTour);
  }, [go]);

  const user = (i: number) => {
    stopTour();
    go(i);
  };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: N - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    user(map[e.key]);
    root.current?.querySelector<HTMLButtonElement>(`[data-stop="${Math.max(0, Math.min(N - 1, map[e.key]))}"]`)?.focus();
  };
  const onDown = (e: PointerEvent) => (sx.current = e.clientX);
  const onUp = (e: PointerEvent) => {
    if (sx.current === null) return;
    const dx = e.clientX - sx.current;
    sx.current = null;
    if (Math.abs(dx) > 50) user(cur + (dx < 0 ? 1 : -1));
  };

  const back = cur < prev;

  return (
    <section ref={root} aria-label="How we work" onKeyDown={onKey} className="relative">
      {/* track */}
      <div className="relative mx-[clamp(28px,6vw,72px)] h-[132px]" role="tablist" aria-label="Project stages">
        {/* road: navy line + lane marks; red fill shows progress */}
        <div className="absolute -inset-x-[clamp(28px,6vw,72px)] top-[78px] h-[3px] rounded-full bg-navy-900" />
        <div className="absolute -inset-x-[clamp(28px,6vw,72px)] top-[85px] h-[3px] bg-[repeating-linear-gradient(90deg,var(--color-navy-200)_0_14px,transparent_14px_26px)]" />
        <div
          className="absolute -left-[clamp(28px,6vw,72px)] top-[78px] h-[3px] rounded-full bg-signal transition-[width] duration-700 ease-[cubic-bezier(.65,0,.25,1)] motion-reduce:transition-none"
          style={{ width: `calc(${pct(cur)}% + clamp(28px,6vw,72px))` }}
        />
        {/* van */}
        <div
          aria-hidden
          className={`pointer-events-none absolute bottom-[52px] z-[3] w-[clamp(92px,11vw,136px)] -translate-x-1/2 transition-[left] duration-700 ease-[cubic-bezier(.65,0,.25,1)] motion-reduce:transition-none ${
            moving ? "pj-moving" : ""
          } ${back ? "pj-back" : ""}`}
          style={{ left: `${pct(cur)}%` }}
        >
          <Van />
        </div>
        {/* stops */}
        {STEPS.map((st, i) => (
          <button
            key={st.key}
            type="button"
            role="tab"
            data-stop={i}
            aria-selected={i === cur}
            aria-label={`${pad(i + 1)} ${st.label}`}
            tabIndex={i === cur ? 0 : -1}
            onClick={() => user(i)}
            className="group absolute top-[65px] z-[2] -ml-[15px] size-[30px] rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
            style={{ left: `${pct(i)}%` }}
          >
            <i
              className={`absolute left-1/2 top-1/2 -ml-[7px] -mt-[7px] size-[14px] rounded-full border-[3px] bg-white transition-[border-color,scale] duration-300 group-hover:scale-125 ${
                i <= cur ? "border-signal" : "border-navy-900"
              } ${i === cur ? "scale-75" : ""}`}
            />
            <span
              className={`absolute left-1/2 top-[38px] -translate-x-1/2 whitespace-nowrap text-[13px] ${
                i === cur ? "font-black text-navy-900" : "font-normal text-navy-600"
              } ${i === cur ? "" : "max-sm:hidden"}`}
            >
              {pad(i + 1)} {st.label}
            </span>
          </button>
        ))}
      </div>

      {/* card */}
      <div
        className="mt-10 grid touch-pan-y items-center gap-x-12 gap-y-4 rounded-xl border-[1.5px] border-navy-200 bg-white p-6 md:grid-cols-[auto_1fr] md:p-9"
        onPointerDown={onDown}
        onPointerUp={onUp}
        aria-live="polite"
      >
        {/* odometer */}
        <div aria-hidden className="flex h-[1em] overflow-hidden text-[clamp(64px,11vw,124px)] font-black leading-none tracking-[-0.03em] text-ink tabular-nums">
          {pad(cur + 1)
            .split("")
            .map((ch, k) => (
              <span key={k} className="block h-[1em] overflow-hidden">
                <span
                  className="block transition-transform duration-[800ms] ease-[cubic-bezier(.65,0,.25,1)] motion-reduce:transition-none"
                  style={{ transform: `translateY(-${Number(ch)}em)` }}
                >
                  {Array.from({ length: 10 }, (_, n) => (
                    <b key={n} className="block h-[1em] font-black">
                      {n}
                    </b>
                  ))}
                </span>
              </span>
            ))}
        </div>
        {/* Step copy: every step sits in the same grid cell and only the shown one is visible, so the card always
            has the tallest step's height and the page below never jumps during the tour. Hidden copies are
            invisible (out of the tab order) and aria-hidden. */}
        <div className="grid min-w-0">
          {STEPS.map((st, k) => {
            const w = st.label.split(" ");
            const on = k === shown;
            return (
              <div
                key={st.key}
                aria-hidden={!on}
                className={`min-w-0 transition-[opacity,translate] duration-200 [grid-area:1/1] ${on ? (swapping ? "translate-y-2 opacity-0" : "opacity-100") : "invisible opacity-0"}`}
              >
                <p className="text-[14px] font-bold text-signal-ink">
                  Step {pad(k + 1)} of {pad(N)}
                </p>
                <h3 className="mt-2 text-[clamp(24px,2vw+14px,30px)] font-black text-navy-900">
                  {w.length > 1 ? (
                    <>
                      {w.slice(0, -1).join(" ")} <span className="text-signal">{w[w.length - 1]}</span>
                    </>
                  ) : (
                    st.label
                  )}
                </h3>
                <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-navy-700">{st.body}</p>
                <Link href={st.href} className="mt-4 inline-flex items-center gap-2 text-[15px] font-semibold text-signal-ink hover:text-ink">
                  {st.link} <IconArrow className="size-4" />
                </Link>
              </div>
            );
          })}
        </div>
        {/* nav */}
        <div className="flex items-center justify-between border-t-[1.5px] border-navy-100 pt-5 md:col-span-2">
          <span className="text-[14px] text-navy-600">
            Stage {cur + 1} of {N}
          </span>
          <div className="flex gap-2.5">
            <button
              type="button"
              aria-label="Previous stage"
              disabled={cur === 0}
              onClick={() => user(cur - 1)}
              className="flex size-12 items-center justify-center rounded-full border-2 border-navy-900 bg-white text-navy-900 transition-[scale,opacity] hover:enabled:scale-105 disabled:opacity-30"
            >
              <IconArrow className="size-5 rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Next stage"
              disabled={cur === N - 1}
              onClick={() => user(cur + 1)}
              className="flex size-12 items-center justify-center rounded-full border-2 border-signal bg-white text-signal-ink transition-[scale,opacity] hover:enabled:scale-105 disabled:opacity-30"
            >
              <IconArrow className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
