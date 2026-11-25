import type { CSSProperties } from "react";
// A9 "Lighting the way": silhouette skyline that rises out of the footer (dusk silhouette mode).
// Back → front: distant hills · Abuja (Aso Rock, National Mosque, towers) · village + solar mini-grid.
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
      aria-label="Silhouette at dusk: Abuja's skyline with Aso Rock and the National Mosque gives way to a village powered by a solar mini-grid, windows lighting up along the power line."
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

      {/* BACK: distant hills */}
      <path d="M0,196 C160,168 300,186 470,172 C650,156 820,188 1010,170 C1180,154 1320,178 1440,166 L1440,260 L0,260 Z" fill={BACK} opacity="0.55" />

      {/* MID: Abuja */}
      <g fill={MID}>
        {/* Aso Rock */}
        <path d="M20,260 L22,214 C40,150 92,98 160,80 C214,68 262,86 292,124 C310,148 322,182 330,212 L334,260 Z" />
        <path d="M236,80 C252,76 270,84 280,98 C268,94 252,92 236,80 Z" />
        {/* towers */}
        <rect x="352" y="150" width="40" height="110" />
        <rect x="398" y="112" width="34" height="148" />
        <path d="M398,112 L415,92 L432,112 Z" />
        <rect x="438" y="166" width="50" height="94" />
        <rect x="494" y="132" width="30" height="128" />
        <rect x="530" y="176" width="40" height="84" />
        {/* National Mosque: drum, dome, finial, four minarets */}
        <rect x="604" y="204" width="122" height="56" />
        <path d="M618,206 A47,47 0 0,1 712,206 Z" />
        <rect x="663" y="144" width="3" height="16" />
        <circle cx="664.5" cy="142" r="3" />
        {[590, 612, 712, 734].map((x) => (
          <g key={x}>
            <rect x={x} y="128" width="8" height="132" />
            <path d={`M${x - 1},128 L${x + 4},112 L${x + 9},128 Z`} />
          </g>
        ))}
        {/* low city edge */}
        <rect x="748" y="214" width="44" height="46" />
        <rect x="796" y="226" width="30" height="34" />
      </g>
      <Windows
        seed={1}
        start={200}
        list={[
          [360, 160, 5, 7], [372, 176, 5, 7], [360, 200, 5, 7], [406, 124, 5, 7], [418, 146, 5, 7], [406, 182, 5, 7],
          [418, 214, 5, 7], [446, 178, 5, 7], [470, 196, 5, 7], [500, 146, 5, 7], [508, 170, 5, 7], [500, 210, 5, 7],
          [540, 188, 5, 7], [556, 206, 5, 7], [654, 222, 6, 10], [674, 222, 6, 10], [756, 226, 5, 7],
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
