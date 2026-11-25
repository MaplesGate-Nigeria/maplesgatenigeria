// A2, "Escape the fumes" (day mode). Static first pass: a smoking, noisy generator next to
// a silent solar + battery set. Scroll-scrubbing comes later with Motion.
import { Box, day, Ground, HatchDef, makeIso, PanelRow, WindowX } from "./iso-kit";

export function FumesScene({ className }: { className?: string }) {
  const t = day;
  const H = "hatch-fumes";
  const left = makeIso(165, 120, 50);
  const right = makeIso(520, 120, 50);
  const smoke = [
    { cx: 0, cy: 0, r: 9, d: 0 },
    { cx: 6, cy: -6, r: 12, d: 1300 },
    { cx: -4, cy: -2, r: 10, d: 2600 },
  ];
  const [ex, ey] = left.p(2.6, 1.0, 2.3); // exhaust tip
  return (
    <svg
      viewBox="0 0 760 420"
      className={className}
      role="img"
      aria-label="Before and after: a diesel generator pouring out smoke and noise, beside a silent solar array charging a battery."
    >
      <defs>
        <HatchDef id={H} t={t} />
      </defs>

      {/* BEFORE: generator */}
      <Ground iso={left} t={t} hatchId={H} w={4} d={3} thick={0.35} />
      <Box iso={left} t={t} hatchId={H} x={0.8} y={0.7} w={2.2} d={1.4} h={1.3} />
      {(() => {
        const [x1, y1] = left.p(2.6, 1.0, 1.3);
        return <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={t.line} strokeWidth="5" strokeLinecap="butt" />;
      })()}
      <g fill="none" stroke={t.hatch} strokeWidth="1.5">
        {smoke.map((s, i) => (
          <circle
            key={i}
            cx={ex + s.cx}
            cy={ey - 8 + s.cy}
            r={s.r}
            className="anim-smoke"
            style={{ animationDelay: `${s.d}ms`, transformBox: "fill-box", transformOrigin: "center" }}
          />
        ))}
      </g>
      {/* noise: jagged waveform */}
      <path
        d="M40,98 l10,-14 l8,22 l9,-26 l8,30 l9,-22 l8,14"
        fill="none"
        stroke={t.line}
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />

      {/* divider */}
      <g stroke={t.hatch} strokeWidth="1">
        <line x1="380" y1="40" x2="380" y2="380" strokeDasharray="2 6" />
      </g>

      {/* AFTER: solar + battery, no smoke, no noise */}
      <Ground iso={right} t={t} hatchId={H} w={4} d={3} thick={0.35} />
      <PanelRow iso={right} t={t} x={0.4} y={0.4} len={2.4} cols={4} />
      <PanelRow iso={right} t={t} x={0.4} y={1.5} len={2.4} cols={4} />
      <Box iso={right} t={t} hatchId={H} x={3.0} y={0.6} w={0.8} d={1.2} h={1.0}>
        {[0, 1, 2].map((i) => (
          <WindowX key={i} iso={right} t={t} x={3.8} y={0.75 + i * 0.32} z={0.3} w={0.16} h={0.42} lit delay={i * 180} />
        ))}
      </Box>

      <g fontFamily="var(--font-mono)" fontSize="11" letterSpacing="1.5" fill={t.hatch}>
        <text x="40" y="395">BEFORE · NOISY · POLLUTING</text>
        <text x="420" y="395">AFTER · CLEAN · SILENT</text>
      </g>
    </svg>
  );
}
