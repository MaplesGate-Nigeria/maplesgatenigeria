// Isometric illustration kit. Every shape is projected from world coordinates (x, y, z)
// with a true 30° isometric transform, so all art shares one geometry.
// Style rules (docs/PLAN.md): monoline, square caps, hatching instead of gradients,
// red only on "live" elements (current, active battery, lit windows).
import type { CSSProperties, ReactNode } from "react";

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const f = (n: number) => Number(n.toFixed(1));

export type Pt = [number, number];

export type IsoTheme = {
  line: string;
  top: string;
  side: string;
  hatch: string; // hatch stroke colour
  live: string;
  ground: string;
};

export const dusk: IsoTheme = {
  line: "var(--color-navy-200)",
  top: "var(--color-navy-800)",
  side: "var(--color-navy-900)",
  hatch: "var(--color-navy-500)",
  live: "var(--color-signal)",
  ground: "var(--color-navy-900)",
};

export const day: IsoTheme = {
  line: "var(--color-navy-900)",
  top: "#ffffff",
  side: "var(--color-navy-100)",
  hatch: "var(--color-navy-400)",
  live: "var(--color-signal)",
  ground: "#ffffff",
};

export function makeIso(ox: number, oy: number, u: number) {
  const p = (x: number, y: number, z = 0): Pt => [f(ox + (x - y) * COS * u), f(oy + (x + y) * SIN * u - z * u)];
  const poly = (...pts: [number, number, number][]) => pts.map(([x, y, z]) => p(x, y, z).join(",")).join(" ");
  return { p, poly, u };
}
export type Iso = ReturnType<typeof makeIso>;

type Common = { iso: Iso; t: IsoTheme; hatchId: string };

const stroke = (t: IsoTheme, w = 1.5) => ({
  stroke: t.line,
  strokeWidth: w,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
});

/** Hatch pattern for shadow faces, the illustration's only shading device. */
export function HatchDef({ id, t, angle = -30, gap = 4 }: { id: string; t: IsoTheme; angle?: number; gap?: number }) {
  return (
    <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
      <rect width={gap} height={gap} fill={t.side} />
      <line x1="0" y1="0" x2="0" y2={gap} stroke={t.hatch} strokeWidth="0.9" />
    </pattern>
  );
}

/** Floating ground tile with hatched thickness. */
export function Ground({ iso, t, hatchId, w, d, thick = 0.5 }: Common & { w: number; d: number; thick?: number }) {
  const { poly } = iso;
  return (
    <g {...stroke(t)}>
      <polygon points={poly([0, d, 0], [w, d, 0], [w, d, -thick], [0, d, -thick])} fill={`url(#${hatchId})`} />
      <polygon points={poly([w, 0, 0], [w, d, 0], [w, d, -thick], [w, 0, -thick])} fill={t.side} />
      <polygon points={poly([0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0])} fill={t.ground} />
    </g>
  );
}

/** Rectangular volume; the front-left face is hatched (shadow side). */
export function Box({
  iso, t, hatchId, x, y, z = 0, w, d, h, children,
}: Common & { x: number; y: number; z?: number; w: number; d: number; h: number; children?: ReactNode }) {
  const { poly } = iso;
  return (
    <g {...stroke(t)}>
      <polygon points={poly([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} fill={`url(#${hatchId})`} />
      <polygon points={poly([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} fill={t.side} />
      <polygon points={poly([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} fill={t.top} />
      {children}
    </g>
  );
}

/** A window on the right (x = const) face, given in face-local units. Lit windows are "live". */
export function WindowX({
  iso, t, x, y, z, w, h, lit, delay,
}: { iso: Iso; t: IsoTheme; x: number; y: number; z: number; w: number; h: number; lit?: boolean; delay?: number }) {
  const pts = iso.poly([x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h]);
  return (
    <g>
      <polygon points={pts} fill={t.top} {...stroke(t, 1)} />
      {lit && (
        <polygon
          points={pts}
          fill={t.live}
          className="anim-window"
          style={{ animationDelay: `${delay ?? 0}ms` } as CSSProperties}
        />
      )}
    </g>
  );
}

/** Window on the left (y = const) face. */
export function WindowY({
  iso, t, x, y, z, w, h, lit, delay,
}: { iso: Iso; t: IsoTheme; x: number; y: number; z: number; w: number; h: number; lit?: boolean; delay?: number }) {
  const pts = iso.poly([x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]);
  return (
    <g>
      <polygon points={pts} fill={t.top} {...stroke(t, 1)} />
      {lit && (
        <polygon points={pts} fill={t.live} className="anim-window" style={{ animationDelay: `${delay ?? 0}ms` }} />
      )}
    </g>
  );
}

/** Gable roof running along x. */
export function GableRoof({
  iso, t, hatchId, x, y, z, w, d, rise,
}: Common & { x: number; y: number; z: number; w: number; d: number; rise: number }) {
  const { poly } = iso;
  const o = 0.15; // eave overhang
  const ym = y + d / 2;
  return (
    <g {...stroke(t)}>
      <polygon points={poly([x + w + o, y - o, z], [x + w + o, y + d + o, z], [x + w + o, ym, z + rise])} fill={t.side} />
      <polygon points={poly([x - o, ym, z + rise], [x + w + o, ym, z + rise], [x + w + o, y + d + o, z], [x - o, y + d + o, z])} fill={`url(#${hatchId})`} />
    </g>
  );
}

/** Round hut: cylinder wall, banded, under a conical thatch roof. */
export function Hut({
  iso, t, hatchId, cx, cy, r = 0.7, h = 0.8, roof = 0.9, lit, delay,
}: Common & { cx: number; cy: number; r?: number; h?: number; roof?: number; lit?: boolean; delay?: number }) {
  const u = iso.u;
  const [bx, by] = iso.p(cx, cy, 0);
  const [, ty] = iso.p(cx, cy, h);
  const [ax, ay] = iso.p(cx, cy, h + roof);
  const rx = f(Math.SQRT2 * r * COS * u);
  const ry = f(Math.SQRT2 * r * SIN * u);
  const ex = f(rx * 1.3);
  const ey = f(ry * 1.3);
  const band = f(by - (by - ty) * 0.45);
  const doorW = f(rx * 0.32);
  const doorH = f((by - ty) * 0.62);
  const doorY = f(by + ry);
  return (
    <g {...stroke(t)}>
      <path d={`M${bx - rx},${ty} L${bx - rx},${by} A${rx},${ry} 0 0 0 ${bx + rx},${by} L${bx + rx},${ty} Z`} fill={t.side} />
      <path d={`M${bx - rx},${band} A${rx},${ry} 0 0 0 ${bx + rx},${band}`} fill="none" strokeWidth={1} />
      <path d={`M${bx - rx},${band - 4} A${rx},${ry} 0 0 0 ${bx + rx},${band - 4}`} fill="none" strokeWidth={1} />
      <rect x={bx - doorW / 2} y={doorY - doorH} width={doorW} height={doorH} fill={t.top} strokeWidth={1} />
      {lit && (
        <rect
          x={bx - doorW / 2}
          y={doorY - doorH}
          width={doorW}
          height={doorH}
          fill={t.live}
          stroke="none"
          className="anim-window"
          style={{ animationDelay: `${delay ?? 0}ms` }}
        />
      )}
      <path d={`M${ax},${ay} L${bx - ex},${ty} A${ex},${ey} 0 0 0 ${bx + ex},${ty} Z`} fill={`url(#${hatchId})`} />
      <line x1={ax} y1={ay} x2={ax} y2={ay - 5} />
    </g>
  );
}

/** Row of tilted PV panels on legs, facing the viewer. */
export function PanelRow({
  iso, t, x, y, len, depth = 0.9, hi = 0.75, lo = 0.3, cols = 6,
}: { iso: Iso; t: IsoTheme; x: number; y: number; len: number; depth?: number; hi?: number; lo?: number; cols?: number }) {
  const { p, poly } = iso;
  const legs: [number, number, number][] = [
    [x + 0.1, y, hi], [x + len - 0.1, y, hi], [x + 0.1, y + depth, lo], [x + len - 0.1, y + depth, lo],
  ];
  return (
    <g {...stroke(t, 1.2)}>
      {legs.map(([lx, ly, lz], i) => {
        const [x1, y1] = p(lx, ly, 0);
        const [x2, y2] = p(lx, ly, lz);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      <polygon points={poly([x, y, hi], [x + len, y, hi], [x + len, y + depth, lo], [x, y + depth, lo])} fill={t.top} strokeWidth={1.5} />
      {Array.from({ length: cols - 1 }, (_, i) => {
        const cx = x + (len * (i + 1)) / cols;
        const [x1, y1] = p(cx, y, hi);
        const [x2, y2] = p(cx, y + depth, lo);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={0.9} />;
      })}
      {(() => {
        const [x1, y1] = p(x, y + depth / 2, (hi + lo) / 2);
        const [x2, y2] = p(x + len, y + depth / 2, (hi + lo) / 2);
        return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={0.9} />;
      })()}
    </g>
  );
}

/** Distribution poles joined by sagging lines; a red current runs along them. */
export function PowerLine({
  iso, t, poles, h = 2.2, animate = true,
}: { iso: Iso; t: IsoTheme; poles: [number, number][]; h?: number; animate?: boolean }) {
  const { p } = iso;
  const tops = poles.map(([x, y]) => p(x, y, h - 0.15));
  const wire = tops
    .map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`;
      const [px, py] = tops[i - 1];
      const sag = Math.max(10, Math.hypot(x - px, y - py) * 0.12);
      return `Q${f((x + px) / 2)},${f((y + py) / 2 + sag)} ${x},${y}`;
    })
    .join(" ");
  return (
    <g>
      {poles.map(([x, y], i) => {
        const [x1, y1] = p(x, y, 0);
        const [x2, y2] = p(x, y, h);
        const [a1, b1] = p(x - 0.3, y, h - 0.15);
        const [a2, b2] = p(x + 0.3, y, h - 0.15);
        return (
          <g key={i} {...stroke(t, 1.4)}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} />
            <line x1={a1} y1={b1} x2={a2} y2={b2} />
          </g>
        );
      })}
      <path d={wire} fill="none" stroke={t.line} strokeWidth={1} />
      <path
        d={wire}
        fill="none"
        stroke={t.live}
        strokeWidth={2}
        strokeDasharray="4 8"
        strokeLinecap="square"
        className={animate ? "anim-current" : undefined}
      />
    </g>
  );
}

/** Baobab: swollen trunk, short splayed branches, flat crown clusters. */
export function Baobab({ iso, t, hatchId, x, y, s = 1 }: Common & { x: number; y: number; s?: number }) {
  const [bx, by] = iso.p(x, y, 0);
  const k = iso.u * s;
  const P = (dx: number, dy: number) => `${f(bx + dx * k)},${f(by + dy * k)}`;
  const crowns: [number, number, number][] = [
    [-0.62, -2.05, 0.34], [-0.15, -2.25, 0.38], [0.42, -2.1, 0.36], [0.82, -1.85, 0.26], [-1.0, -1.82, 0.24],
  ];
  return (
    <g {...stroke(t, 1.4)}>
      <path
        d={`M${P(-0.34, 0)} C${P(-0.46, -0.55)} ${P(-0.24, -1.05)} ${P(-0.16, -1.45)} L${P(0.16, -1.45)} C${P(0.24, -1.05)} ${P(0.46, -0.55)} ${P(0.34, 0)} Z`}
        fill={`url(#${hatchId})`}
      />
      <path
        d={`M${P(-0.12, -1.45)} L${P(-0.6, -1.95)} M${P(-0.05, -1.45)} L${P(-0.15, -2.1)} M${P(0.08, -1.45)} L${P(0.42, -1.98)} M${P(0.14, -1.42)} L${P(0.8, -1.8)} M${P(-0.16, -1.4)} L${P(-0.98, -1.75)}`}
        fill="none"
      />
      {crowns.map(([dx, dy, r], i) => (
        <ellipse key={i} cx={f(bx + dx * k)} cy={f(by + dy * k)} rx={f(r * k)} ry={f(r * k * 0.42)} fill={t.top} />
      ))}
    </g>
  );
}
