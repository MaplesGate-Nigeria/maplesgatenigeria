"use client";

// "Trusted by" spinning disk: adapted from the owner's concept (art-direction/concepts/Trusted by_ spinning disk.html).
// A ring of 12 logo cards (the 4 client logos ×3) rides a turntable disk, viewed with a slight tilt. It spins
// on its own, eases to a stop on hover or keyboard focus (in place of a pause button, removed by owner decision),
// drags with momentum, and nudges with ←/→ when focused.
// The front card gets a red border. Restyled for the navy strip (light ticks and rules). The rAF loop pauses
// off-screen and when the tab is hidden. Reduced motion: no auto-spin.
import Image from "next/image";
import { useEffect, useRef } from "react";
import { trusted } from "@/content/site";

const N = 12;
const STEP = 360 / N;
const TILT = -12;
const SPEED = 9; // deg/s auto-spin
const HEIGHTS: Record<string, number> = { "Dangote Sugar": 60, "7up": 74, Hypo: 58, Olam: 42 }; // % of card height (concept values; Olam raised from 30 so it reads)

export function TrustedDisk() {
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const disk = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const st = stage.current, rg = ring.current, dk = disk.current;
    if (!st || !rg || !dk) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let R = 330, ch = 100, a = 0, vel = 0, hover = false, focused = false, drag = false, lastX = 0, lastT = 0, dragV = 0;
    let visible = true, raf = 0, last = performance.now();

    const layout = () => {
      const cw = Math.min(280, Math.max(128, st.clientWidth * 0.23));
      ch = cw * 0.72;
      R = Math.round((cw + 30) / (2 * Math.tan(Math.PI / N)));
      st.style.setProperty("--cw", `${cw}px`);
      st.style.setProperty("--ch", `${ch}px`);
      const h = Math.round(1.75 * ch + 64);
      st.style.height = `${h}px`;
      // The tilt swings the front of the ring down by R·sin(tilt); lift the pivot by that much so the visible
      // cards + disk sit centred in the stage.
      rg.style.top = `${Math.round(h * 0.5 - R * Math.sin((Math.abs(TILT) * Math.PI) / 180))}px`;
      cards.current.forEach((c, i) => c && (c.style.transform = `rotateY(${i * STEP}deg) translateZ(${R}px)`));
      const d = 2 * (R + 24);
      Object.assign(dk.style, { width: `${d}px`, height: `${d}px`, left: `${-d / 2}px`, top: `${-d / 2}px`, transform: `translateY(${ch / 2 + 22}px) rotateX(90deg)` });
    };
    const apply = () => {
      rg.style.transform = `translateZ(${-R}px) rotateX(${TILT}deg) rotateY(${a}deg)`;
      cards.current.forEach((c, i) => {
        if (!c) return;
        const cos = Math.cos(((i * STEP + a) * Math.PI) / 180);
        c.style.opacity = (0.3 + 0.7 * Math.max(0, cos)).toFixed(3);
        const front = cos > 0.97 ? "true" : "false";
        if (c.dataset.front !== front) c.dataset.front = front; // avoid a style recalc every frame
      });
    };
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!drag) {
        const target = hover || focused || reduce ? 0 : SPEED;
        vel += (target - vel) * Math.min(1, dt * (Math.abs(vel) > SPEED ? 2.2 : 3));
        a += vel * dt;
      }
      apply();
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    layout();
    apply();
    start();
    const ro = new ResizeObserver(layout);
    ro.observe(st);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(st);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);

    const enter = (e: PointerEvent) => e.pointerType === "mouse" && (hover = true);
    const leave = (e: PointerEvent) => e.pointerType === "mouse" && (hover = false);
    const down = (e: PointerEvent) => {
      drag = true;
      lastX = e.clientX;
      lastT = performance.now();
      dragV = 0;
      st.dataset.drag = "true";
      st.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const now = performance.now(), dx = e.clientX - lastX, dtm = Math.max(1, now - lastT);
      a += dx * 0.3;
      dragV = 0.7 * dragV + 0.3 * ((dx * 0.3) / dtm) * 1000;
      lastX = e.clientX;
      lastT = now;
      if (!raf) apply();
    };
    const end = () => {
      if (!drag) return;
      drag = false;
      st.dataset.drag = "false";
      vel = Math.max(-400, Math.min(400, dragV));
      start();
    };
    const focusIn = () => (focused = true);
    const focusOut = () => (focused = false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") vel = -130;
      else if (e.key === "ArrowLeft") vel = 130;
      else return;
      e.preventDefault();
      start();
    };
    st.addEventListener("pointerenter", enter);
    st.addEventListener("pointerleave", leave);
    st.addEventListener("pointerdown", down);
    st.addEventListener("pointermove", move);
    st.addEventListener("pointerup", end);
    st.addEventListener("pointercancel", end);
    st.addEventListener("keydown", key);
    st.addEventListener("focus", focusIn);
    st.addEventListener("blur", focusOut);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      st.removeEventListener("pointerenter", enter);
      st.removeEventListener("pointerleave", leave);
      st.removeEventListener("pointerdown", down);
      st.removeEventListener("pointermove", move);
      st.removeEventListener("pointerup", end);
      st.removeEventListener("pointercancel", end);
      st.removeEventListener("keydown", key);
      st.removeEventListener("focus", focusIn);
      st.removeEventListener("blur", focusOut);
    };
  }, []);

  return (
    <div>
      <div>
        <h2 className="text-[15px] font-bold uppercase tracking-[0.14em] text-white">
          {trusted.title}
        </h2>
      </div>

      <div
        ref={stage}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Client logos"
        className="relative mt-4 cursor-grab touch-pan-y select-none [perspective:1500px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white data-[drag=true]:cursor-grabbing"
      >
        <div ref={ring} role="list" className="absolute left-1/2 size-0 [transform-style:preserve-3d] will-change-transform">
          {Array.from({ length: N }, (_, i) => {
            const l = trusted.logos[i % trusted.logos.length];
            const first = i < trusted.logos.length;
            return (
              <div
                key={i}
                role={first ? "listitem" : undefined}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                aria-hidden={first ? undefined : true}
                className="absolute left-[calc(var(--cw)/-2)] top-[calc(var(--ch)/-2)] grid h-[var(--ch)] w-[var(--cw)] place-items-center rounded-[16px] border-2 border-navy-200/60 bg-white transition-[border-color] duration-200 [backface-visibility:hidden] data-[front=true]:border-signal"
              >
                <Image
                  src={l.src}
                  alt={first ? l.name : ""}
                  width={138}
                  height={158}
                  draggable={false}
                  className="pointer-events-none block h-auto w-auto max-w-[72%] select-none"
                  style={{ height: `${HEIGHTS[l.name] ?? 60}%`, width: "auto" }}
                />
              </div>
            );
          })}
          {/* turntable disk: plain face and rings for the navy strip (outward tick spikes removed: owner decision) */}
          <div
            ref={disk}
            aria-hidden
            className="absolute rounded-full"
          >
            <div className="absolute inset-0 rounded-full border-2 border-white/25 bg-navy-900" />
            <div className="absolute inset-[17%] rounded-full border-[1.5px] border-white/20" />
            <div className="absolute inset-[30%] rounded-full border-[1.5px] border-white/20" />
            <div className="absolute inset-[43%] rounded-full border-2 border-white/80 bg-navy-950" />
            <div className="absolute left-1/2 top-1/2 -m-1 size-2 rounded-full bg-white" />
            <div className="absolute left-1/2 top-[3%] -ml-2 h-[6%] w-4 rounded bg-signal" />
          </div>
        </div>
      </div>
    </div>
  );
}
