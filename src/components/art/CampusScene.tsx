// A5-style blueprint drawing (day mode): a school and a clinic on one hybrid solar system.
import { Baobab, Box, day, GableRoof, Ground, HatchDef, makeIso, PanelRow, PowerLine, WindowX, WindowY } from "./iso-kit";

export function CampusScene({ className }: { className?: string }) {
  const t = day;
  const H = "hatch-campus";
  const iso = makeIso(250, 110, 34);
  const c = { iso, t, hatchId: H };
  return (
    <svg
      viewBox="0 0 600 470"
      className={className}
      role="img"
      aria-label="Isometric line drawing of a school and a clinic sharing a solar array and battery, connected by a live power line."
    >
      <defs>
        <HatchDef id={H} t={t} />
      </defs>
      <Ground {...c} w={9} d={7} />
      <PanelRow iso={iso} t={t} x={0.6} y={0.6} len={3.6} cols={5} />
      <PanelRow iso={iso} t={t} x={0.6} y={1.8} len={3.6} cols={5} />
      <Box {...c} x={5} y={0.7} w={1.4} d={0.9} h={0.9}>
        <WindowX iso={iso} t={t} x={6.4} y={0.95} z={0.3} w={0.16} h={0.4} lit />
      </Box>
      <Baobab {...c} x={8.2} y={0.9} s={0.75} />
      <Box {...c} x={0.8} y={3.8} w={3.2} d={1.6} h={1.1}>
        {[0, 1, 2, 3].map((i) => (
          <WindowY key={i} iso={iso} t={t} x={1.1 + i * 0.75} y={5.4} z={0.35} w={0.38} h={0.45} />
        ))}
      </Box>
      <GableRoof {...c} x={0.8} y={3.8} z={1.1} w={3.2} d={1.6} rise={0.7} />
      <Box {...c} x={5.4} y={4.2} w={2.4} d={1.6} h={1}>
        <WindowY iso={iso} t={t} x={5.7} y={5.8} z={0.3} w={0.5} h={0.42} />
        <WindowX iso={iso} t={t} x={7.8} y={4.5} z={0.3} w={0.45} h={0.42} />
        {/* clinic cross on the right face */}
        {(() => {
          const [a, b] = iso.p(7.8, 5.25, 0.85);
          return (
            <g stroke={t.line} strokeWidth="2.2" strokeLinecap="square">
              <line x1={a} y1={b - 7} x2={a} y2={b + 7} />
              <line x1={a - 6} y1={b - 3.5} x2={a + 6} y2={b + 3.5} />
            </g>
          );
        })()}
      </Box>
      <PowerLine iso={iso} t={t} h={1.8} poles={[[6.8, 2.2], [4.6, 3.2], [2.4, 3.4]]} />
    </svg>
  );
}
