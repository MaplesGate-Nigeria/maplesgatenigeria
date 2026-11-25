// The charging sun: a red clay core. Optional 8 charging rays (off in the loaders) and optional red ripples.
// `clay` adds the hero wordmark's clay treatment (puffy top highlight + bottom shade + soft shadow).
// Shared by the full-page loader (PageLoader) and the route loader (app/loading.tsx).
// Animation lives in globals.css (.sun-ray / .sun-core), disabled under reduced motion.
import type { CSSProperties } from "react";

export function ChargingSun({
  className, title, clay = false, rays: showRays = true, ripples = false,
}: { className?: string; title?: string; clay?: boolean; rays?: boolean; ripples?: boolean }) {
  const rays = Array.from({ length: 8 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 4; // start at 12 o'clock, charge clockwise
    return { k, x1: 60 + Math.cos(a) * 36, y1: 60 + Math.sin(a) * 36, x2: 60 + Math.cos(a) * 52, y2: 60 + Math.sin(a) * 52 };
  });
  return (
    <svg viewBox="0 0 120 120" className={`overflow-visible ${className ?? ""}`} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {clay && (
        <defs>
          <filter id="sun-clay" x="-30%" y="-30%" width="160%" height="160%">
            <feOffset in="SourceAlpha" dy="4" result="dn" />
            <feGaussianBlur in="dn" stdDeviation="2.2" result="dnb" />
            <feComposite in="SourceAlpha" in2="dnb" operator="arithmetic" k2="1" k3="-1" result="top" />
            <feFlood floodColor="#fff" floodOpacity="0.7" />
            <feComposite in2="top" operator="in" result="hl" />
            <feOffset in="SourceAlpha" dy="-5" result="up" />
            <feGaussianBlur in="up" stdDeviation="3.5" result="upb" />
            <feComposite in="SourceAlpha" in2="upb" operator="arithmetic" k2="1" k3="-1" result="bot" />
            <feFlood floodColor="var(--color-signal-shade)" floodOpacity="0.45" />
            <feComposite in2="bot" operator="in" result="sh" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="sh" />
              <feMergeNode in="hl" />
            </feMerge>
          </filter>
          <filter id="sun-drop" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="5" stdDeviation="3" floodColor="var(--color-signal-shade)" floodOpacity="0.28" />
          </filter>
        </defs>
      )}
      {ripples && (
        <g fill="none" stroke="var(--color-signal)">
          {[0, 1, 2].map((k) => (
            <circle key={k} cx="60" cy="60" r="26" strokeWidth="1.6" vectorEffect="non-scaling-stroke" className="ld-ring" style={{ "--k": k } as CSSProperties} />
          ))}
        </g>
      )}
      {showRays && (
      <g stroke="var(--color-signal)" strokeWidth="7" strokeLinecap="round">
        {rays.map((r) => (
          <line
            key={r.k}
            x1={r.x1.toFixed(1)}
            y1={r.y1.toFixed(1)}
            x2={r.x2.toFixed(1)}
            y2={r.y2.toFixed(1)}
            className="sun-ray"
            style={{ "--k": r.k } as CSSProperties}
          />
        ))}
      </g>
      )}
      <g filter={clay ? "url(#sun-drop)" : undefined}>
        <circle cx="60" cy="60" r="24" fill="var(--color-signal)" className="sun-core" filter={clay ? "url(#sun-clay)" : undefined} />
      </g>
    </svg>
  );
}
