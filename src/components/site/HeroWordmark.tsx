// Glass-clay hybrid MAPLESGATE wordmark, floating over the hero video (owner override of the
// plan's no-glassmorphism rule; see docs/DECISIONS.md).
//
// Layers (all share one 1000×104 text box, so they align at every width):
// 1. Glass body: an HTML div with backdrop blur + a cloudy white tint, clipped to the letter shapes by an
//    SVG clipPath (objectBoundingBox units, so it scales with the box). The video shows through, frosted.
//    Phones skip the live blur (costly over a playing video) and get the cloudy tint only.
// 2. Clay: an SVG filter adds a puffy top highlight + a bottom inner shade; a soft drop shadow beneath
//    completes the tactile look (no outline rim).

const W = 1000;
const H = 104;
const textProps = {
  x: W / 2,
  y: H,
  textAnchor: "middle" as const,
  textLength: W,
  lengthAdjust: "spacing" as const,
  fontFamily: "var(--font-chivo)",
  fontWeight: 900,
  fontSize: 148,
};

export function HeroWordmark() {
  return (
    <div aria-hidden className="pointer-events-none relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
      {/* clip + filter definitions */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id="wm-clip" clipPathUnits="objectBoundingBox">
            <text {...textProps} transform={`scale(${1 / W} ${1 / H})`}>
              MAPLESGATE
            </text>
          </clipPath>
        </defs>
      </svg>

      {/* 1 · glass body (frosted video through the letters) */}
      <div
        className="absolute inset-0 bg-white/[0.16] max-md:bg-white/[0.28] md:[backdrop-filter:blur(14px)_saturate(1.5)_brightness(1.08)] md:[-webkit-backdrop-filter:blur(14px)_saturate(1.5)_brightness(1.08)]"
        style={{ clipPath: "url(#wm-clip)", WebkitClipPath: "url(#wm-clip)" }}
      />

      {/* 2 · clay depth, rim and shadow */}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <filter id="wm-shadow" x="-5%" y="-30%" width="110%" height="170%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
            <feOffset in="b" dy="8" result="o" />
            <feComposite in="o" in2="SourceAlpha" operator="out" result="outside" />
            <feFlood floodColor="var(--color-ink)" floodOpacity="0.32" />
            <feComposite in2="outside" operator="in" />
          </filter>
          <filter id="wm-clay" x="-5%" y="-30%" width="110%" height="170%">
            {/* puffy top highlight */}
            <feOffset in="SourceAlpha" dy="6" result="dn" />
            <feGaussianBlur in="dn" stdDeviation="4" result="dnb" />
            <feComposite in="SourceAlpha" in2="dnb" operator="arithmetic" k2="1" k3="-1" result="topEdge" />
            <feFlood floodColor="#ffffff" floodOpacity="0.85" />
            <feComposite in2="topEdge" operator="in" result="hl" />
            {/* bottom inner shade */}
            <feOffset in="SourceAlpha" dy="-7" result="up" />
            <feGaussianBlur in="up" stdDeviation="5" result="upb" />
            <feComposite in="SourceAlpha" in2="upb" operator="arithmetic" k2="1" k3="-1" result="botEdge" />
            <feFlood floodColor="var(--color-navy-900)" floodOpacity="0.38" />
            <feComposite in2="botEdge" operator="in" result="sh" />
            <feMerge>
              <feMergeNode in="sh" />
              <feMergeNode in="hl" />
            </feMerge>
          </filter>
        </defs>
        <text {...textProps} fill="#fff" filter="url(#wm-shadow)">
          MAPLESGATE
        </text>
        <text {...textProps} fill="#fff" filter="url(#wm-clay)">
          MAPLESGATE
        </text>
      </svg>
    </div>
  );
}
