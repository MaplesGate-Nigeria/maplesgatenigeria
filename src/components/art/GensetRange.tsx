// Genset range drawing: the real 10 kVA – 2 MVA range on a log scale, with diesel and gas both spanning it, and
// three monoline silhouettes (open/portable → soundproof canopy → containerised) placed at their rough sizes so
// the scale reads at a glance. Navy line on paper; red only on the live range bars. Hand-built SVG.
const X0 = 110, X1 = 660; // axis from 10 kVA to 2000 kVA (left margin holds the Diesel / Gas labels)
const lx = (kva: number) => X0 + ((Math.log10(kva) - 1) / (Math.log10(2000) - 1)) * (X1 - X0);
const ticks: [number, string][] = [
  [10, "10 kVA"],
  [100, "100 kVA"],
  [500, "500 kVA"],
  [1000, "1 MVA"],
  [2000, "2 MVA"],
];

export function GensetRange({ className }: { className?: string }) {
  const ink = "var(--color-navy-900)";
  return (
    <svg
      viewBox="20 56 690 262"
      className={className}
      role="img"
      aria-label="Range drawing: diesel and gas generators from 10 kVA to 2 MVA, from a small open set through a soundproof canopy set to a containerised set."
    >
      <defs>
        <pattern id="gr-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={ink} strokeWidth="1" opacity="0.35" />
        </pattern>
      </defs>
      <g fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="square">
        {/* ground */}
        <line x1="30" y1="170" x2="690" y2="170" />
        {/* small open set (~10–20 kVA): frame, engine block, handle */}
        <g transform={`translate(${lx(14) - 30} 0)`}>
          <rect x="0" y="138" width="60" height="32" />
          <rect x="8" y="146" width="24" height="18" fill="url(#gr-hatch)" />
          <circle cx="45" cy="155" r="7" />
          <path d="M6 138v-10h48v10" />
        </g>
        {/* canopy set (~200 kVA): long soundproof box, louvres, exhaust */}
        <g transform={`translate(${lx(200) - 70} 0)`}>
          <rect x="0" y="112" width="140" height="58" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <line key={k} x1={14 + k * 9} y1="124" x2={14 + k * 9} y2="158" />
          ))}
          <rect x="84" y="124" width="42" height="26" fill="url(#gr-hatch)" />
          <path d="M112 112v-12h8v12" />
        </g>
        {/* containerised set (~1.5–2 MVA): ISO container, doors, vents, stack */}
        <g transform={`translate(${X1 - 170} 0)`}>
          <rect x="0" y="86" width="190" height="84" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => (
            <line key={k} x1={10 + k * 9} y1="96" x2={10 + k * 9} y2="160" opacity="0.5" />
          ))}
          <rect x="112" y="96" width="34" height="64" />
          <rect x="146" y="96" width="34" height="64" fill="url(#gr-hatch)" />
          <path d="M40 86v-18h10v18M60 86v-12h8v12" />
        </g>
        {/* log axis */}
        <line x1={X0} y1="214" x2={X1} y2="214" />
        {ticks.map(([v]) => (
          <line key={v} x1={lx(v)} y1="208" x2={lx(v)} y2="220" />
        ))}
      </g>
      {ticks.map(([v, t]) => (
        <text key={v} x={lx(v)} y="242" textAnchor="middle" className="fill-navy-700 font-mono text-[13px]">
          {t}
        </text>
      ))}
      {/* the live range: diesel and gas both span 10 kVA – 2 MVA */}
      {[
        ["Diesel", 268],
        ["Gas", 298],
      ].map(([label, y]) => (
        <g key={label}>
          <text x="30" y={Number(y) + 4} className="fill-navy-900 font-mono text-[13px] font-medium">
            {label}
          </text>
          <line x1={X0} y1={y} x2={X1} y2={y} stroke="var(--color-signal)" strokeWidth="6" strokeLinecap="round" />
          <circle cx={X0} cy={y} r="6" fill="var(--color-signal)" />
          <circle cx={X1} cy={y} r="6" fill="var(--color-signal)" />
        </g>
      ))}
    </svg>
  );
}
