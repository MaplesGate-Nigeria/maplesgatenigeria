// A1, "Village switch-on" (hero; day mode on paper, dusk mode available). First-pass code build from the locked direction;
// it gets replaced or refined by the Gemini concept → SVG rebuild at checkpoint 1.
import type { ReactNode } from "react";
import { Baobab, Box, day, dusk, GableRoof, Ground, HatchDef, Hut, makeIso, PanelRow, PowerLine, WindowX, WindowY } from "./iso-kit";

export function VillageScene({ className, mode = "day" }: { className?: string; mode?: "day" | "dusk" }) {
  const t = mode === "day" ? day : dusk;
  const H = "hatch-village";
  const iso = makeIso(360, 175, 36);
  const c = { iso, t, hatchId: H };

  // Lit sequence: battery first, then the line, then buildings in order of distance along the grid.
  const lit = (i: number) => 900 + i * 260;

  const items: { depth: number; node: ReactNode }[] = [
    ...[0.8, 2.0, 3.2].map((y, i) => ({
      depth: 3.3 + y,
      node: <PanelRow key={`pv${i}`} iso={iso} t={t} x={0.8} y={y} len={5} cols={6} />,
    })),
    {
      depth: 7.9,
      node: <Box key="inv" {...c} x={6.15} y={1.2} w={0.5} d={0.5} h={0.9} />,
    },
    {
      depth: 9.3,
      node: (
        <Box key="bat" {...c} x={7} y={0.8} w={2} d={1.1} h={1.1}>
          {[0, 1, 2].map((i) => (
            <WindowX key={i} iso={iso} t={t} x={9} y={1.0 + i * 0.3} z={0.35} w={0.18} h={0.45} lit delay={300 + i * 200} />
          ))}
        </Box>
      ),
    },
    {
      depth: 8.9,
      node: (
        <g key="school">
          <Box {...c} x={1} y={5.6} w={3} d={1.5} h={1.1}>
            {[0, 1, 2, 3].map((i) => (
              <WindowY key={i} iso={iso} t={t} x={1.3 + i * 0.7} y={7.1} z={0.35} w={0.35} h={0.45} lit delay={lit(4) + i * 90} />
            ))}
            <WindowX iso={iso} t={t} x={4} y={6.0} z={0.3} w={0.6} h={0.5} lit delay={lit(4)} />
          </Box>
          <GableRoof {...c} x={1} y={5.6} z={1.1} w={3} d={1.5} rise={0.7} />
        </g>
      ),
    },
    {
      depth: 13.3,
      node: (
        <Box key="clinic" {...c} x={4.6} y={7.6} w={1.8} d={1.4} h={1}>
          {/* clinic cross, drawn in line colour, not red: red is reserved for live elements */}
          <WindowY iso={iso} t={t} x={4.95} y={9} z={0.3} w={0.42} h={0.42} lit delay={lit(3)} />
          <WindowY iso={iso} t={t} x={5.6} y={9} z={0.3} w={0.42} h={0.42} lit delay={lit(3) + 120} />
        </Box>
      ),
    },
    { depth: 11.2, node: <Baobab key="b1" {...c} x={6.7} y={4.5} s={0.7} /> },
    { depth: 14.5, node: <Baobab key="b2" {...c} x={13.2} y={1.2} s={1.1} /> },
    { depth: 15.1, node: <Hut key="h1" {...c} cx={11.9} cy={3.2} lit delay={lit(0)} /> },
    { depth: 17.7, node: <Hut key="h2" {...c} cx={12.3} cy={5.4} lit delay={lit(1)} /> },
    { depth: 18.7, node: <Hut key="h3" {...c} cx={10.9} cy={7.8} lit delay={lit(2)} /> },
    { depth: 17.1, node: <Hut key="h4" {...c} cx={8.4} cy={8.7} r={0.6} lit delay={lit(3)} /> },
    { depth: 9.8, node: <Baobab key="b3" {...c} x={0.6} y={9.2} s={0.8} /> },
  ].sort((a, b) => a.depth - b.depth);

  const path = (pts: [number, number][]) =>
    pts.map(([x, y], i) => `${i ? "L" : "M"}${iso.p(x, y).join(",")}`).join(" ");

  return (
    <svg
      viewBox="0 0 860 660"
      className={className}
      role="img"
      aria-label="Isometric drawing of a solar mini-grid at dusk: rows of solar panels charge a battery container, and power lines carry current to round houses, a school and a clinic as their windows light up."
    >
      <defs>
        <HatchDef id={H} t={t} />
        <clipPath id="sun-clip">
          <circle cx="720" cy="118" r="46" />
        </clipPath>
      </defs>

      {/* B6 sun path + setting sun (behind the ground) */}
      <path d="M90,250 Q430,-40 800,210" fill="none" stroke={t.hatch} strokeWidth="1" strokeDasharray="1 7" strokeLinecap="round" />
      <g className="anim-sun">
        <circle cx="720" cy="118" r="46" fill="none" stroke={t.line} strokeWidth="1.5" />
        <g clipPath="url(#sun-clip)" stroke={t.line} strokeWidth="1.2">
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1="660" x2="780" y1={128 + i * 8} y2={128 + i * 8} />
          ))}
        </g>
      </g>

      <Ground {...c} w={14} d={10} />

      {/* footpaths between homes, school and clinic */}
      <g fill="none" stroke={t.hatch} strokeWidth="1.2" strokeDasharray="3 5">
        <path d={path([[4, 7.4], [6.5, 6.6], [9.2, 6.4], [11.2, 4.4]])} />
        <path d={path([[9.2, 6.4], [10.3, 7.1]])} />
        <path d={path([[6.4, 8.4], [7.8, 8.8]])} />
      </g>

      {items.map((i) => i.node)}

      <PowerLine iso={iso} t={t} poles={[[9.4, 2.2], [10.4, 4.3], [9.7, 6.3], [7.6, 6.9], [5.4, 6.9]]} />
    </svg>
  );
}
