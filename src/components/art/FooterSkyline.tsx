import type { CSSProperties } from "react";
// A9 "Lighting the way": silhouette skyline that rises out of the footer (dusk silhouette mode).
// Back → front: distant mainland · Lagos (Lekki-Ikoyi Link Bridge over the lagoon, Lagos Island and Victoria Island
// towers, NECOM House, the Cathedral Church of Christ spire) · village + solar mini-grid.
// The front plane is navy-950, the footer colour, so the skyline melts into the footer.
// Red only on live elements: lit windows (twinkle) and current along the power line.
// NOTE: landmarks are simplified silhouettes drawn from memory; trace from CC-licensed photos in an accuracy pass.

const BACK = "var(--color-navy-700)";
const MID = "var(--color-navy-900)";
const FRONT = "var(--color-navy-950)";
const LIVE = "var(--color-signal)";

type Win = [number, number, number, number]; // x, y, w, h

function Windows({ list, seed = 0, start = 0 }: { list: Win[]; seed?: number; start?: number }) {
  return (
    <g fill={LIVE}>
      {list.map(([x, y, w, h], k) => (
        // story-light: each window switches on in turn when the footer chapter arrives, then twinkles
        <g key={k} className="story-light" style={{ "--d": `${start + k * 110}ms` } as CSSProperties}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          className="anim-twinkle"
          style={{ animationDelay: `${((k * 7 + seed * 13) % 23) * 0.37}s`, animationDuration: `${3.2 + ((k + seed) % 5) * 0.9}s` }}
        />
        </g>
      ))}
    </g>
  );
}

function Hut({ x, w = 34, h = 22, roof = 24 }: { x: number; w?: number; h?: number; roof?: number }) {
  const g = 238; // ground line for the front plane
  return <path d={`M${x},${g} L${x},${g - h} L${x - 6},${g - h} L${x + w / 2},${g - h - roof} L${x + w + 6},${g - h} L${x + w},${g - h} L${x + w},${g} Z`} />;
}

function House({ x, w = 52, h = 26, roof = 18 }: { x: number; w?: number; h?: number; roof?: number }) {
  const g = 238;
  return <path d={`M${x},${g} L${x},${g - h} L${x + w / 2},${g - h - roof} L${x + w},${g - h} L${x + w},${g} Z`} />;
}

export function FooterSkyline({ className }: { className?: string }) {
  const poles = [820, 930, 1050, 1170, 1290, 1410];
  const top = 178; // pole crossarm height
  const wire = poles.map((x, i) => (i === 0 ? `M${x},${top}` : `Q${(x + poles[i - 1]) / 2},${top + 12} ${x},${top}`)).join(" ");

  return (
    <svg
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      role="img"
      aria-label="Silhouette at dusk: the Lagos skyline, with the Lekki-Ikoyi Link Bridge over the lagoon, gives way to a village powered by a solar mini-grid, windows lighting up along the power line."
    >
      {/* dusk sky: page white → navy, so the skyline dissolves into the footer (owner-approved gradient) */}
      <defs>
        <linearGradient id="dusk-sky" x1="0" y1="0" x2="0" y2="1">
          {/* stop colours come from --sky-0…4 (globals.css): page white → navy by default, or a dusk sky (dark
              overhead, glowing at the horizon) when a navy section sits directly above the footer */}
          <stop offset="0" stopColor="var(--sky-0)" />
          <stop offset="0.3" stopColor="var(--sky-1)" />
          <stop offset="0.62" stopColor="var(--sky-2)" />
          <stop offset="0.86" stopColor="var(--sky-3)" />
          <stop offset="1" stopColor="var(--sky-4)" />
        </linearGradient>
      </defs>
      <rect x="-200" y="0" width="1840" height="260" fill="url(#dusk-sky)" />

      {/* moon */}
      <path d="M1186,46 a22,22 0 1,0 16,38 a17,17 0 1,1 -16,-38 Z" fill="var(--color-navy-50)" />

      {/* BACK: distant mainland (Lagos is flat: a low horizon with far-off blocks, no hills) */}
      <g fill={BACK} opacity="0.55">
        <path d="M0,206 C200,198 360,204 520,198 C700,192 860,204 1040,196 C1200,190 1330,200 1440,194 L1440,260 L0,260 Z" />
        {[[204, 188, 18], [226, 178, 14], [244, 192, 24], [296, 184, 16], [740, 182, 20], [764, 190, 26]].map(([x, y, w]) => (
          <rect key={x} x={x} y={y} width={w} height={260 - y} />
        ))}
      </g>

      {/* MID: Lagos */}
      {/* lagoon under the bridge: hatched water lines, no gradient */}
      <g stroke={BACK} strokeWidth="1.2" strokeLinecap="round" opacity="0.8">
        <path d="M0,230 H96 M112,230 H210 M226,230 H330" />
        <path d="M14,236 H70 M86,236 H180 M196,236 H262 M278,236 H336" />
      </g>
      <g fill={MID}>
        {/* Lekki-Ikoyi Link Bridge: single pylon, cable fan, deck on piers */}
        <path d="M-10,218 H320 V223 H-10 Z" />
        {[40, 96, 214, 280].map((x) => (
          <rect key={x} x={x} y="223" width="4" height="23" />
        ))}
        <path d="M136,246 L146,164 L146,86 L150,78 L154,86 L154,164 L164,246 L157,246 L150,184 L143,246 Z" />
        {/* towers: Lagos Island and Victoria Island */}
        <rect x="334" y="170" width="30" height="90" />
        {/* NECOM House with its mast */}
        <rect x="370" y="96" width="34" height="164" />
        <rect x="386" y="50" width="2" height="46" />
        <rect x="380" y="64" width="14" height="2" />
        <rect x="382" y="78" width="10" height="2" />
        <rect x="410" y="150" width="26" height="110" />
        {/* sail-topped tower */}
        <path d="M444,260 L444,120 Q468,108 484,84 L484,260 Z" />
        <rect x="490" y="136" width="28" height="124" />
        <rect x="496" y="124" width="16" height="12" />
        {/* Cathedral Church of Christ, Marina: nave and spire */}
        <rect x="530" y="214" width="64" height="46" />
        <path d="M530,214 L562,198 L594,214 Z" />
        <rect x="596" y="168" width="16" height="92" />
        <path d="M594,168 L604,118 L614,168 Z" />
        {/* Eko Atlantic glass towers */}
        <path d="M628,260 L628,122 L644,106 L658,116 L658,260 Z" />
        <rect x="664" y="140" width="24" height="120" />
        <rect x="694" y="160" width="34" height="100" />
        <rect x="702" y="150" width="18" height="10" />
        {/* low city edge */}
        <rect x="736" y="200" width="40" height="60" />
        <rect x="780" y="220" width="44" height="40" />
      </g>
      {/* bridge cables (thin strokes, drawn after the fills so they cross the deck cleanly) */}
      <g stroke={MID} strokeWidth="1" fill="none">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${16 + i * 21},219 L150,${92 + i * 10} L${284 - i * 21},219`} />
        ))}
      </g>
      <Windows
        seed={1}
        start={200}
        list={[
          [340, 180, 5, 7], [352, 196, 5, 7], [340, 214, 5, 7], [376, 108, 5, 7], [390, 124, 5, 7], [376, 146, 5, 7],
          [390, 170, 5, 7], [376, 196, 5, 7], [416, 162, 5, 7], [426, 190, 5, 7], [470, 122, 5, 7], [452, 160, 5, 7],
          [468, 188, 5, 7], [496, 148, 5, 7], [506, 172, 5, 7], [548, 226, 6, 10], [572, 226, 6, 10], [634, 128, 5, 7],
          [646, 150, 5, 7], [634, 184, 5, 7], [670, 152, 5, 7], [678, 196, 5, 7], [702, 172, 5, 7], [716, 200, 5, 7],
          [744, 212, 5, 7], [790, 230, 5, 7],
        ]}
      />

      {/* FRONT: ground, village, mini-grid, power line (merges into the footer) */}
      <g fill={FRONT}>
        <path d="M0,246 C180,238 360,244 560,236 C760,230 940,240 1120,234 C1260,230 1360,236 1440,232 L1440,260 L0,260 Z" />
        {/* scrub on the city side */}
        <path d="M0,246 q10,-14 20,0 q8,-10 16,0 q12,-16 24,0 Z M210,244 q9,-12 18,0 q10,-14 20,0 Z" />
        {/* village */}
        <Hut x={872} />
        <House x={952} w={58} />
        <Hut x={1118} w={30} />
        <House x={1222} w={50} h={24} />
        <Hut x={1328} w={36} />
        {/* solar mini-grid array on legs */}
        <path d="M1024,198 L1100,186 L1104,196 L1028,208 Z" />
        <rect x="1030" y="206" width="3" height="32" />
        <rect x="1094" y="196" width="3" height="42" />
        {/* palm */}
        <path d="M1188,238 C1190,212 1192,196 1196,176 L1199,176 C1196,198 1195,214 1194,238 Z" />
        <path d="M1197,178 c-14,-6 -28,-2 -36,8 c12,-6 24,-6 36,-6 Z M1197,178 c12,-8 28,-8 38,2 c-12,-4 -26,-4 -38,-2 Z M1197,178 c-4,-12 -14,-20 -26,-22 c10,6 18,14 24,22 Z M1197,178 c6,-12 16,-18 28,-18 c-10,4 -20,10 -26,18 Z" />
        {/* baobab */}
        <path d="M1384,238 C1380,214 1386,196 1390,182 L1404,182 C1408,196 1414,214 1410,238 Z" />
        <path d="M1391,186 L1372,168 L1376,166 L1394,182 Z M1403,186 L1424,166 L1428,170 L1406,186 Z M1396,184 L1394,160 L1399,160 L1400,184 Z" />
        <ellipse cx="1370" cy="164" rx="18" ry="7" />
        <ellipse cx="1397" cy="156" rx="16" ry="7" />
        <ellipse cx="1428" cy="164" rx="16" ry="6" />
        {/* poles */}
        {poles.map((x) => (
          <g key={x}>
            <rect x={x - 1.5} y={top - 4} width="3" height={238 - top + 4} />
            <rect x={x - 12} y={top - 4} width="24" height="3" />
          </g>
        ))}
      </g>
      {/* the line and its current */}
      <path d={wire} fill="none" stroke={FRONT} strokeWidth="1.5" />
      <path d={wire} fill="none" stroke={LIVE} strokeWidth="2" strokeDasharray="4 10" strokeLinecap="round" className="anim-current" />
      {/* lit doors and windows in the village */}
      <Windows
        seed={4}
        start={1900}
        list={[
          [884, 222, 8, 16], [966, 220, 7, 8], [988, 220, 7, 8], [1128, 224, 8, 14], [1234, 220, 7, 8], [1256, 220, 7, 8], [1342, 222, 8, 16],
        ]}
      />
    </svg>
  );
}
