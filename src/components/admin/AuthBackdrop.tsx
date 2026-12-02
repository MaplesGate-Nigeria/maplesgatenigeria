"use client";

// Staff sign-in backdrop (owner direction, 2026-12-02): the rainforest-and-solar-farm photo with React Bits
// HoloMosaic as a texture on top. The mosaic is drawn on brand navy and blended with `overlay`, so it adds foil
// sheen to the photo without washing it out, and a radial mask keeps it quiet behind the card so the glass and the
// texture don't fight. Pointer behaviour is the component's own (light follows the pointer, tiles bulge on hover,
// a click sends a flip wave).
// Loading order: the photo is the first paint (eager, high priority, sized per screen). The mosaic is decoration, so
// its code is a separate chunk that loads only once the browser is idle after the form is interactive, it renders
// at a resolution matched to the screen, it is skipped on Save-Data or low-memory devices, and it fades in.
// Owner overrides logged in docs/DECISIONS.md: React Bits outside the whitelist, and an AI-generated photo
// (docs/ASSETS.md). Staff-only, never-indexed pages.
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { SectionPhoto } from "@/components/site/SectionPhoto";

const HoloMosaic = dynamic(() => import("@/components/bits/HoloMosaic"), { ssr: false });

type Setup = { base: string; metal: string; dpr: number };

/** Read a colour token from the stylesheet (the canvas can't use CSS variables directly). */
function token(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/** Decide whether this device should run the shader at all, and at what pixel density. */
function plan(): Setup | null {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2)) return null;
  const device = window.devicePixelRatio || 1;
  // The texture sits under an overlay blend and a fade mask, so full retina density is invisible but costs 2-4x the
  // fragment work. Phones and tablets (touch) get 1.25x, larger screens 1.5x.
  const small = window.matchMedia("(pointer: coarse), (max-width: 47.99rem)").matches;
  return {
    base: token("--color-navy-950", "#061838"),
    // metal = navy-200: bevel highlights stay cool blue rather than pure white, so tiles don't glare
    metal: token("--color-navy-200", "#c9d2e6"),
    dpr: Math.min(device, small ? 1.25 : 1.5),
  };
}

export function AuthBackdrop() {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Wait for an idle moment (the form hydrates and the photo paints first); never wait longer than 1.5s.
    const run = () => {
      const next = plan();
      setSetup(next);
      if (next) requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(run, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 300);
    return () => clearTimeout(id);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 isolate bg-navy-950">
      {/* photo + navy scrim (ties it to the brand and keeps the card readable) */}
      <SectionPhoto
        desktop={{ src: "/bg/login-desktop-v1.jpg", width: 2400, height: 1018 }}
        mobile={{ src: "/bg/login-mobile-v1.jpg", width: 800, height: 1212 }}
        overlay="bg-navy-950/35"
        fit="cover"
        position="52% 55%"
        priority
      />
      {setup && (
        <HoloMosaic
          // overlay keeps the photo's depth and adds foil sheen instead of washing it out; the radial mask is a
          // "quiet zone": the texture fades out behind the card and builds toward the edges of the screen
          className={`absolute! inset-0 mix-blend-overlay transition-opacity duration-700 ease-out motion-reduce:transition-none [mask-image:radial-gradient(ellipse_34%_48%_at_50%_50%,transparent_35%,rgb(0_0_0/0.45)_70%,black_100%)] ${shown ? "opacity-80" : "opacity-0"}`}
          color={setup.base}
          metalColor={setup.metal}
          dpr={setup.dpr}
          spectrum="pearl"
          tileSize={1.6}
          gap={0.05}
          bevel={0.5}
          saturation={0.5}
          intensity={0.95}
          glitter={0.45}
          sheen={0.45}
          grain={0.05}
          speed={0.35}
          fade={0.08}
          mouseInteraction
          mouseStrength={1.1}
          flipOnClick
        />
      )}
    </div>
  );
}
