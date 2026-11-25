// Additional line-art scenes (day mode), all built on the shared isometric kit.
import { Baobab, Box, day, GableRoof, Ground, HatchDef, Hut, makeIso, PanelRow, PowerLine, WindowX, WindowY } from "./iso-kit";

/** Slide 4, "Lighting the way, nationwide": one long grid line running through homes across a long strip of land. */
export function NationwideScene({ className }: { className?: string }) {
  const t = day;
  const H = "hatch-nation";
  const iso = makeIso(170, 120, 30);
  const c = { iso, t, hatchId: H };
  const homes = [2.2, 5.0, 7.8, 10.6, 13.4];
  return (
    <svg viewBox="0 0 860 560" className={className} role="img" aria-label="A long power line running across the land, lighting homes one after another.">
      <defs>
        <HatchDef id={H} t={t} />
      </defs>
      <Ground {...c} w={17} d={5} />
      <PanelRow iso={iso} t={t} x={0.4} y={0.5} len={3} cols={4} />
      <Box {...c} x={0.6} y={1.8} w={1.2} d={0.8} h={0.8}>
        <WindowX iso={iso} t={t} x={1.8} y={2.0} z={0.25} w={0.15} h={0.35} lit />
      </Box>
      {homes.map((x, i) =>
        i % 2 === 0 ? (
          <Hut key={x} {...c} cx={x + 0.4} cy={3.6} r={0.55} h={0.6} roof={0.7} lit delay={600 + i * 300} />
        ) : (
          <g key={x}>
            <Box {...c} x={x} y={3.0} w={1.2} d={1} h={0.8}>
              <WindowY iso={iso} t={t} x={x + 0.35} y={4.0} z={0.25} w={0.4} h={0.35} lit delay={600 + i * 300} />
            </Box>
            <GableRoof {...c} x={x} y={3.0} z={0.8} w={1.2} d={1} rise={0.45} />
          </g>
        ),
      )}
      <Baobab {...c} x={16.2} y={1.2} s={0.8} />
      <PowerLine iso={iso} t={t} h={1.9} poles={[[2.2, 2.2], [5.2, 2.2], [8.2, 2.2], [11.2, 2.2], [14.2, 2.2]]} />
    </svg>
  );
}

/** Card art: solar mini-grid (array + storage + distribution). */
export function MiniGridArt({ className }: { className?: string }) {
  const t = day;
  const H = "hatch-mg";
  const iso = makeIso(130, 50, 26);
  const c = { iso, t, hatchId: H };
  return (
    <svg viewBox="0 0 360 230" className={className} aria-hidden>
      <defs>
        <HatchDef id={H} t={t} />
      </defs>
      <Ground {...c} w={7} d={4.5} thick={0.35} />
      <PanelRow iso={iso} t={t} x={0.4} y={0.4} len={3.2} cols={5} />
      <PanelRow iso={iso} t={t} x={0.4} y={1.6} len={3.2} cols={5} />
      <Box {...c} x={4.4} y={0.5} w={1.2} d={0.9} h={0.9}>
        <WindowX iso={iso} t={t} x={5.6} y={0.7} z={0.3} w={0.15} h={0.38} lit />
      </Box>
      <Hut {...c} cx={5.8} cy={3.4} r={0.5} h={0.55} roof={0.6} lit delay={500} />
      <PowerLine iso={iso} t={t} h={1.5} poles={[[4.6, 2.0], [5.0, 3.0]]} />
    </svg>
  );
}

/** Card art: walk-through disinfectant chamber. */
export function ChamberArt({ className }: { className?: string }) {
  const t = day;
  const H = "hatch-ch";
  const iso = makeIso(150, 40, 28);
  const c = { iso, t, hatchId: H };
  const { p } = iso;
  // mist nozzles along the roof edge
  const nozzles = [0.4, 0.9, 1.4].map((y) => p(2.4, 1.2 + y, 2.1));
  return (
    <svg viewBox="0 0 360 230" className={className} aria-hidden>
      <defs>
        <HatchDef id={H} t={t} />
      </defs>
      <Ground {...c} w={6} d={4.5} thick={0.35} />
      <Box {...c} x={1.2} y={1.2} w={1.8} d={2.2} h={2.1}>
        {/* open doorway on the front face */}
        <WindowY iso={iso} t={t} x={1.6} y={3.4} z={0} w={1.0} h={1.7} />
      </Box>
      <g stroke={t.line} strokeWidth="1" strokeDasharray="1 4" strokeLinecap="round">
        {nozzles.map(([x, y], i) => (
          <line key={i} x1={x} y1={y + 4} x2={x - 6} y2={y + 34} />
        ))}
      </g>
      <PanelRow iso={iso} t={t} x={3.6} y={0.6} len={1.8} cols={3} hi={0.6} lo={0.25} />
    </svg>
  );
}
