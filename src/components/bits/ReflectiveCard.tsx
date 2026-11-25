"use client";

// ReflectiveCard, from React Bits (JS + CSS variant), adapted. Owner-approved (2026-11-22, DECISIONS): used for the
// Home FAQ's navy contact card. Changes from the original:
// · Brand: the metal's base is navy-950 (not graphite) with cool steel highlights; white ink; 8px radius.
// · Custom content only (children). The default badge/name/ID layout and its Hugeicons dependency are dropped, so
//   no icon package is installed (generic icon sets are banned; our own icons are used inside).
// · Load: the WebGL renderer is a separate chunk (dynamic import) fetched only when the card is near the viewport;
//   video/webcam capture is removed, so one shader compiles instead of three; it draws only while moving.
// · Fallback-first: the card is a complete, readable navy card before the effect loads, and stays that way under
//   reduced motion, Save-Data or without WebGL2. The original's hide-until-ready intro is removed (never invisible).
// · Tilt kept subtle (6°) as an owner override of the "no tilt cards" rule.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const toLinear = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const full = m ? m[1] : "ffffff";
  return [0, 2, 4].map((i) => Math.pow(parseInt(full.slice(i, i + 2), 16) / 255, 2.2));
};

type Props = {
  children: ReactNode;
  /** dark base of the metal (brand navy-950) */
  base?: string;
  /** colour of the sheen */
  tint?: string;
  metalness?: number;
  roughness?: number;
  blurStrength?: number;
  warp?: number;
  warpScale?: number;
  shine?: number;
  bevel?: number;
  glare?: number;
  tiltStrength?: number;
  radius?: number;
  className?: string;
  style?: CSSProperties;
};

export default function ReflectiveCard({
  children,
  base = "#061838",
  tint = "#a5b3d3", // navy-300: blue-steel highlights that keep the card reading as brand navy
  metalness = 1,
  roughness = 0.35,
  blurStrength = 6,
  warp = 0.5,
  warpScale = 1,
  shine = 0.6,
  bevel = 3,
  glare = 0.5,
  tiltStrength = 6,
  radius = 8,
  className = "",
  style,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const settingsRef = useRef({ base, tint, metalness, roughness, blurStrength, warp, warpScale, shine, bevel, glare, tiltStrength, radius });
  useEffect(() => {
    settingsRef.current = { base, tint, metalness, roughness, blurStrength, warp, warpScale, shine, bevel, glare, tiltStrength, radius };
  });

  useEffect(() => {
    const root = rootRef.current, body = bodyRef.current, canvas = canvasRef.current;
    if (!root || !body || !canvas) return;
    // Fallback-first: plain navy card under reduced motion, Save-Data, or without WebGL2
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData || typeof WebGL2RenderingContext === "undefined") return;

    let disposed = false;
    let teardown = () => {};

    const start = async () => {
      const { createPlateRenderer } = await import("./reflective-renderer");
      if (disposed) return;
      const renderer = createPlateRenderer(canvas);
      if (!renderer) return;

      const x = { p: 0, v: 0, target: 0 }, y = { p: 0, v: 0, target: 0 }, light = { p: 0, target: 0 };
      const pointer = { x: 0, y: 0 };
      const size = { width: body.offsetWidth, height: body.offsetHeight, scale: 1 };
      let raf = 0, last = 0, visible = true, pageVisible = document.visibilityState !== "hidden", lost = false, slowUntil = 0;
      let touchId: number | null = null;

      const resize = () => {
        size.width = body.offsetWidth;
        size.height = body.offsetHeight;
        size.scale = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(size.width * size.scale)), h = Math.max(1, Math.round(size.height * size.scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
      };
      const settings = () => {
        const s = settingsRef.current;
        return {
          tint: toLinear(s.tint),
          base: toLinear(s.base),
          metalness: clamp(s.metalness, 0, 1),
          roughness: clamp(s.roughness, 0, 1),
          blurStrength: clamp(s.blurStrength, 0, 40),
          warp: clamp(s.warp, 0, 2),
          warpScale: clamp(s.warpScale, 0.2, 4),
          shine: clamp(s.shine, 0, 3),
          bevel: clamp(s.bevel, 0, 16),
          radius: Math.max(0, s.radius),
        };
      };

      const frame = (now: number) => {
        raf = 0;
        if (lost) return;
        const dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        const slow = now < slowUntil;
        const stiffness = slow ? 24 : 120, damping = slow ? 9 : 16;
        const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          for (const a of [x, y]) {
            a.v += (stiffness * (a.target - a.p) - damping * a.v) * h;
            a.p += a.v * h;
          }
        }
        const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
        light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
        const moving = [x, y].some((a) => Math.abs(a.target - a.p) > 0.0005 || Math.abs(a.v) > 0.0005) || Math.abs(light.target - light.p) > 0.002;
        if (!moving) {
          x.p = x.target; y.p = y.target; x.v = 0; y.v = 0; light.p = light.target;
        }
        const angle = settingsRef.current.tiltStrength;
        root.style.setProperty("--rc-rotate-x", `${(y.p * angle).toFixed(3)}deg`);
        root.style.setProperty("--rc-rotate-y", `${(-x.p * angle).toFixed(3)}deg`);
        const rad = angle * (Math.PI / 180);
        renderer.render({ width: size.width, height: size.height, rotateX: y.p * rad, rotateY: -x.p * rad, glare: settingsRef.current.glare * light.p, pointerX: pointer.x, pointerY: pointer.y, settings: settings() });
        // draws only while something is moving; at rest the GPU is idle
        if (moving && visible && pageVisible) raf = requestAnimationFrame(frame);
      };
      const wake = () => {
        if (raf || lost || !visible || !pageVisible) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      };
      const aim = (nx: number, ny: number, on = true) => {
        x.target = clamp(nx, -1, 1);
        y.target = clamp(ny, -1, 1);
        light.target = on ? 1 : 0;
        slowUntil = 0;
        wake();
      };
      const aimAt = (e: PointerEvent) => {
        const rect = root.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointer.x = nx * size.width * 0.5;
        pointer.y = ny * size.height * 0.5;
        aim(nx, ny);
      };
      const release = () => aim(0, 0, false);
      const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && aimAt(e);
      const onMove = (e: PointerEvent) => (e.pointerType === "mouse" || e.pointerId === touchId) && aimAt(e);
      const onLeave = (e: PointerEvent) => e.pointerType === "mouse" && release();
      const onDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse") return;
        touchId = e.pointerId;
        aimAt(e);
      };
      const onUp = (e: PointerEvent) => {
        if (e.pointerId !== touchId) return;
        touchId = null;
        release();
      };
      const onLost = (e: Event) => {
        e.preventDefault();
        lost = true;
        cancelAnimationFrame(raf);
        raf = 0;
        setReady(false); // fall back to the plain navy card
      };
      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      root.addEventListener("pointerdown", onDown);
      root.addEventListener("pointerup", onUp);
      root.addEventListener("pointercancel", onUp);
      canvas.addEventListener("webglcontextlost", onLost);
      const ro = new ResizeObserver(() => {
        resize();
        wake();
      });
      ro.observe(body);
      const io = new IntersectionObserver((entries) => {
        visible = entries.some((en) => en.isIntersecting);
        wake();
      });
      io.observe(root);
      const onVis = () => {
        pageVisible = document.visibilityState !== "hidden";
        wake();
      };
      document.addEventListener("visibilitychange", onVis);

      // one light sweep on arrival
      resize();
      x.p = 0.62; y.p = -0.55; light.p = 1;
      pointer.x = 0.62 * size.width * 0.5;
      pointer.y = -0.55 * size.height * 0.5;
      slowUntil = performance.now() + 1400;
      setReady(true);
      wake();

      teardown = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
        root.removeEventListener("pointerdown", onDown);
        root.removeEventListener("pointerup", onUp);
        root.removeEventListener("pointercancel", onUp);
        canvas.removeEventListener("webglcontextlost", onLost);
        root.style.removeProperty("--rc-rotate-x");
        root.style.removeProperty("--rc-rotate-y");
        renderer.dispose();
      };
    };

    // Lazy: fetch and start the renderer only once the card is near the viewport
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        start().catch(() => {});
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(root);
    return () => {
      disposed = true;
      near.disconnect();
      teardown();
    };
  }, []);

  return (
    <div ref={rootRef} className={`reflective-card ${className}`.trim()} style={{ "--rc-radius": `${radius}px`, ...style } as CSSProperties}>
      <div ref={bodyRef} className="reflective-card__body">
        <canvas ref={canvasRef} className={`reflective-card__canvas ${ready ? "is-ready" : ""}`} aria-hidden="true" />
        <div className="reflective-card__content">{children}</div>
        <span className="reflective-card__rim" aria-hidden="true" />
      </div>
    </div>
  );
}
