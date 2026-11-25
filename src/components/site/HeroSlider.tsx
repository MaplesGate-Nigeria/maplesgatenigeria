"use client";

// Video-led hero slider (composition adapted from the owner-selected "Solvanta" concept; principles only):
// · full-frame background video with a glass-clay MAPLESGATE wordmark floating over its top
// · no overlay cards: the video carries the hero; slide copy sits under the headline
// · bottom panel with a curved notch; the headline + CTA sit in the notch over the video
// The live site's 4 slides, verbatim. Autoplays every 7s; pauses on hover/focus/hidden tab; no autoplay
// under reduced motion; ←/→ keys when focused.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { heroSlides, site, topbar } from "@/content/site";
import { IconArrow, IconChat, IconClock, IconPhone } from "@/components/ui/icons";
import { HeroVideo } from "./HeroVideo";
import { HeroWordmark } from "./HeroWordmark";

const DURATION = 7000;
const pad = (k: number) => String(k).padStart(2, "0");

export function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const n = heroSlides.length;
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    const vis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      mq.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const id = window.setTimeout(() => go(1), DURATION);
    return () => window.clearTimeout(id);
  }, [i, paused, reduced, go]);

  const s = heroSlides[i];
  const next = heroSlides[(i + 1) % n];
  const split = s.title.lastIndexOf(" ");

  const controls = (
    <div className="flex items-center gap-1 text-navy-900 md:gap-3 lg:gap-4">
      <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="rounded-xs p-1.5 hover:bg-navy-100">
        <IconArrow className="size-5 rotate-180" />
      </button>
      <span className="hidden font-mono text-[14px] font-semibold tabular-nums md:inline">{pad(i + 1)}</span>
      <span className="relative hidden h-0.5 w-12 shrink-0 bg-navy-200 lg:block xl:w-16" aria-hidden>
        <span
          key={`p-${i}-${paused}`}
          className="absolute inset-y-0 left-0 bg-signal"
          style={{
            width: reduced || paused ? `${((i + 1) / n) * 100}%` : undefined,
            animation: reduced || paused ? undefined : `progress ${DURATION}ms linear forwards`,
          }}
        />
      </span>
      <span className="hidden font-mono text-[14px] text-navy-400 md:inline lg:hidden" aria-hidden>/</span>
      <span className="hidden font-mono text-[14px] font-semibold tabular-nums md:inline">{pad(n)}</span>
      <button type="button" onClick={() => go(1)} aria-label="Next slide" className="rounded-xs p-1.5 hover:bg-navy-100">
        <IconArrow className="size-5" />
      </button>
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Maplesgate highlights"
      className="bg-paper pb-8 md:pb-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div>
        {/* Full-bleed frame; cards and panel content stay aligned to the 1320px content grid */}
        <div className="@container relative flex h-[max(68svh,420px)] flex-col overflow-hidden bg-paper lg:h-[max(100svh,560px)]">
          {/* Background video (shared by all slides; not keyed, so slide changes don't restart it). Hard top edge. */}
          <div className="relative min-h-0 flex-1">
            <HeroVideo observeRef={rootRef} />
            <div className="absolute inset-0 bg-ink/25" />
          </div>

          {/* Glass-clay wordmark floating over the top of the video (doesn't block the scene); starts below the
              floating nav capsules (72px) */}
          <div className="absolute inset-x-0 top-[calc(72px_+_3%)] z-20 px-[max(1rem,calc((100%_-_1320px)/2_+_3rem))]">
            <HeroWordmark />
          </div>

          {/* Bottom panel with the curved notch, on every screen size. The notch geometry lives inside the 1320px
              content box; flat paper extends it to both screen edges so shoulder content stays on the page grid.
              Phone: 76px panel, narrower shoulders, icon controls. Tablet: 130px. Laptop+: 150px. */}
          <div data-notch className="absolute inset-x-0 bottom-0 z-20 flex h-[76px] md:h-[clamp(88px,12svh,15svh)]">
            <div className="flex-1 bg-paper" />
            <div className="relative w-full max-w-[1320px] shrink-0">
              <svg viewBox="0 0 1000 76" preserveAspectRatio="none" className="absolute inset-0 h-full w-full md:hidden" aria-hidden>
                <path
                  d="M0,76 L0,0 L196,0 Q214,0 220,10 L235,56 Q241,73 264,76 Z M736,76 Q759,73 765,56 L780,10 Q786,0 804,0 L1000,0 L1000,76 Z"
                  fill="var(--color-paper)"
                />
              </svg>
              <svg viewBox="0 0 1000 150" preserveAspectRatio="none" className="absolute inset-0 hidden h-full w-full md:block" aria-hidden>
                <path
                  d="M0,150 L0,0 L238,0 Q260,0 268,16 L291,114 Q298,144 330,150 Z M670,150 Q702,144 709,114 L732,16 Q740,0 762,0 L1000,0 L1000,150 Z"
                  fill="var(--color-paper)"
                />
              </svg>
              <div className="relative grid h-full grid-cols-[22%_1fr_22%] md:grid-cols-[24%_1fr_24%]">
                <div className="flex min-w-0 flex-col justify-center gap-2 pl-2 md:pl-8 lg:pl-12 lg:pr-4">
                  {controls}
                  <p className="hidden truncate text-[14px] text-navy-600 lg:block">
                    Next: <span className="font-semibold text-navy-900">{next.title}</span>
                  </p>
                </div>
                <div />
                <div className="flex min-w-0 items-center justify-end gap-1 pr-2 text-[13px] text-navy-800 md:flex-col lg:text-[14px] md:items-start md:justify-center md:gap-1.5 md:pl-4 md:pr-8 lg:pr-12">
                  <a
                    href={site.whatsappHref}
                    aria-label="WhatsApp an engineer"
                    className="flex items-center gap-2.5 rounded-xs p-1.5 font-semibold text-navy-900 hover:text-signal-ink md:p-0"
                  >
                    <IconChat className="size-5 shrink-0 text-signal-ink" />
                    <span className="hidden md:inline xl:hidden">WhatsApp</span>
                    <span className="hidden whitespace-nowrap xl:inline">WhatsApp an engineer</span>
                  </a>
                  <a href={site.phoneHref} aria-label={`Call ${site.phone}`} className="flex items-center gap-2.5 rounded-xs p-1.5 hover:text-ink md:p-0">
                    <IconPhone className="size-5 shrink-0 text-signal-ink" />
                    <span className="hidden md:inline lg:hidden">Call</span>
                    <span className="hidden whitespace-nowrap lg:inline">{site.phone}</span>
                  </a>
                  <span className="hidden items-center gap-2.5 lg:flex">
                    <IconClock className="size-5 shrink-0 text-signal-ink" /> {topbar.hours}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-paper" />
          </div>

          {/* Headline + CTA sitting in the notch, over the video */}
          <div
            key={`hl-${s.key}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}`}
            className="pointer-events-none absolute inset-x-0 bottom-[92px] z-30 px-6 text-center motion-safe:animate-[slide-in_500ms_var(--ease-current)_both] md:bottom-[calc(clamp(88px,12svh,15svh)_+_18px)]"
          >
            <h1 className="mx-auto max-w-[15ch] text-[clamp(2rem,1.2rem+2.6vw,3.25rem)] font-black leading-[0.98] tracking-[-0.03em] text-white [text-shadow:0_2px_24px_rgb(11_23_51/0.55)]">
              {s.title.slice(0, split + 1)}
              <span className="text-signal">{s.title.slice(split + 1)}</span>
            </h1>
            <p className="mx-auto mt-4 hidden max-w-xl text-[18px] font-medium leading-relaxed text-white/95 [text-shadow:0_1px_16px_rgb(11_23_51/0.6)] md:block">
              {s.body}
            </p>
            <Link
              href={s.cta.href}
              className="group pointer-events-auto mt-5 inline-flex items-center gap-3 rounded-xs bg-signal-ink px-5 py-4 text-[17px] font-bold leading-none text-white hover:bg-signal-ink-hover md:hidden"
            >
              {s.cta.short}
              <IconArrow className="size-5" />
            </Link>
          </div>
          <div data-valley-cta className="pointer-events-none absolute inset-x-0 bottom-[clamp(14px,2svh,24px)] z-30 hidden justify-center md:flex">
            <Link
              key={`cta-${s.key}`}
              href={s.cta.href}
              className="group pointer-events-auto inline-flex items-center gap-2.5 whitespace-nowrap rounded-xs bg-signal-ink px-4 py-3.5 text-[15px] font-bold leading-none text-white shadow-[0_12px_28px_-10px_rgb(212_32_32/0.7)] hover:bg-signal-ink-hover lg:text-[17px] xl:gap-3 xl:bg-signal xl:px-5 xl:text-[19px] xl:hover:bg-signal-hover"
            >
              {/* Valley width ≈ 40% of the content box at button height: short labels until xl, where the full ones fit.
                  Below 19px the fill is red-ink (#D42020) so white text passes AA. */}
              <span className="xl:hidden">{s.cta.short}</span>
              <span className="hidden xl:inline">{s.cta.label}</span>
              <IconArrow className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Phone: slide copy below the video (tablet+ shows it under the headline). Every slide's copy sits in the
            same grid cell and only the current one shows, so the block always has the longest copy's height and
            the page below never jumps as the slider advances. */}
        <div className="mx-auto mt-5 grid w-full max-w-[1320px] px-4 md:hidden">
          {heroSlides.map((sl, k) => (
            <p
              key={sl.key}
              aria-hidden={k !== i}
              className={`text-[17px] leading-relaxed text-navy-700 transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none ${k === i ? "opacity-100" : "invisible opacity-0"}`}
            >
              {sl.body}
            </p>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Slide {i + 1} of {n}: {s.title}
      </p>
    </section>
  );
}
