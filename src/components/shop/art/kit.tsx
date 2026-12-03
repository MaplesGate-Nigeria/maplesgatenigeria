// Extra isometric primitives for the shop's product illustrations, on top of the shared kit in components/art.
// The art is day mode: monoline navy on paper, hatching instead of gradients, red only on "live" elements
// (lit windows, running lamps, beacons, current). Every helper is a plain function, so a scene can be built eagerly
// while a tracked projection records its extent, and the viewBox then fits the drawing (see trackedIso).
import type { ReactNode } from "react";
import { Box, makeIso, type Iso, type IsoTheme, type Pt } from "@/components/art/iso-kit";

export type V3 = [number, number, number];
export type Axis = "x" | "y" | "z";
export type Kit = { iso: Iso; t: IsoTheme; hatchId: string };

const f = (n: number) => Number(n.toFixed(1));
export const pts = (a: Pt[]) => a.map((q) => q.join(",")).join(" ");
export const S = (t: IsoTheme, w = 1.5) => ({
  stroke: t.line,
  strokeWidth: w,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
});

/** Isometric projection that records the screen extent of every point it projects. */
export function trackedIso(u: number) {
  const base = makeIso(0, 0, u);
  const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  const p = (x: number, y: number, z = 0): Pt => {
    const r = base.p(x, y, z);
    if (r[0] < b.minX) b.minX = r[0];
    if (r[0] > b.maxX) b.maxX = r[0];
    if (r[1] < b.minY) b.minY = r[1];
    if (r[1] > b.maxY) b.maxY = r[1];
    return r;
  };
  const poly = (...list: V3[]) => list.map(([x, y, z]) => p(x, y, z).join(",")).join(" ");
  const iso: Iso = { p, poly, u };
  return { iso, bounds: b };
}

/** The same projection, raised by dz (for things that sit on a roof or a deck). */
export function lift(iso: Iso, dz: number): Iso {
  const p = (x: number, y: number, z = 0) => iso.p(x, y, z + dz);
  return { p, poly: (...list: V3[]) => list.map(([x, y, z]) => p(x, y, z).join(",")).join(" "), u: iso.u };
}

const along = (axis: Axis, c: V3, a: number, b: number): V3 =>
  axis === "x" ? [c[0], c[1] + a, c[2] + b] : axis === "y" ? [c[0] + a, c[1], c[2] + b] : [c[0] + a, c[1] + b, c[2]];

export const shift = (c: V3, axis: Axis, d: number): V3 =>
  axis === "x" ? [c[0] + d, c[1], c[2]] : axis === "y" ? [c[0], c[1] + d, c[2]] : [c[0], c[1], c[2] + d];

/** Points of a circle of radius r around an axis through c (angles from `from` to `to`). */
export function ring(iso: Iso, c: V3, r: number, axis: Axis, from = 0, to = Math.PI * 2, n = 40): Pt[] {
  const closed = to - from >= Math.PI * 2 - 1e-6;
  const count = closed ? n : n + 1;
  return Array.from({ length: count }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    const [x, y, z] = along(axis, c, r * Math.cos(a), r * Math.sin(a));
    return iso.p(x, y, z);
  });
}

/** Point on a circle (for flights, lugs and spokes). */
export const onRing = (c: V3, r: number, axis: Axis, a: number): V3 => along(axis, c, r * Math.cos(a), r * Math.sin(a));

// The viewer looks along (1, 1, 1): on any ring the visible half runs from -45° to 135°.
const FRONT_FROM = -Math.PI / 4;
const FRONT_TO = (3 * Math.PI) / 4;

function hull(points: Pt[]): Pt[] {
  const s = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [];
  for (const q of s) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: Pt[] = [];
  for (const q of s.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** A straight line between two world points. */
export function L({ iso, t }: Kit, a: V3, b: V3, w = 1.5) {
  const [x1, y1] = iso.p(...a);
  const [x2, y2] = iso.p(...b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} {...S(t, w)} />;
}

/** A polyline through world points. */
export function Path({ iso, t }: Kit, list: V3[], w = 1.5, extra: Record<string, string | number> = {}) {
  return <polyline points={pts(list.map((q) => iso.p(...q)))} fill="none" {...S(t, w)} {...extra} />;
}

/** Flat disc (a wheel face, a valve wheel, a harrow disc). */
export function Disc({ iso, t }: Kit, c: V3, r: number, axis: Axis, fill = t.top, w = 1.2) {
  return <polygon points={pts(ring(iso, c, r, axis))} fill={fill} {...S(t, w)} />;
}

/** The visible half of a ring around a cylinder (bands, seams). */
export function Band({ iso, t }: Kit, c: V3, r: number, axis: Axis, w = 1) {
  return <polyline points={pts(ring(iso, c, r, axis, FRONT_FROM, FRONT_TO, 20))} fill="none" {...S(t, w)} />;
}

/** Cylinder (or cone) from c along +axis for len; the end nearest the viewer is drawn as the cap. */
export function Cyl(k: Kit, c: V3, axis: Axis, len: number, r: number, opts: { r2?: number; body?: string; cap?: string; children?: ReactNode } = {}) {
  const { iso, t } = k;
  const end = shift(c, axis, len);
  const a = ring(iso, c, r, axis);
  const b = ring(iso, end, opts.r2 ?? r, axis);
  return (
    <g {...S(t)}>
      <polygon points={pts(hull([...a, ...b]))} fill={opts.body ?? t.side} />
      {opts.children}
      <polygon points={pts(b)} fill={opts.cap ?? t.top} />
    </g>
  );
}

/** Body through several rings on one axis (a mixer drum, a tapered tank). Cap = the last ring. */
export function Lathe({ iso, t }: Kit, rings: { c: V3; r: number }[], axis: Axis, children?: ReactNode) {
  const all = rings.flatMap((q) => ring(iso, q.c, q.r, axis));
  const last = rings[rings.length - 1];
  return (
    <g {...S(t)}>
      <polygon points={pts(hull(all))} fill={t.side} />
      {children}
      <polygon points={pts(ring(iso, last.c, last.r, axis))} fill={t.top} />
    </g>
  );
}

/** Road wheel turning about the y axis: tyre, rim and hub, with optional tread lugs. */
export function Wheel(k: Kit, x: number, y: number, r: number, w: number, opts: { z?: number; lugs?: boolean } = {}) {
  const { iso, t } = k;
  const zc = opts.z ?? r;
  const face: V3 = [x, y + w, zc];
  return (
    <g>
      {Cyl(k, [x, y, zc], "y", w, r, { body: t.side })}
      {opts.lugs &&
        Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const [x1, y1] = iso.p(...onRing(face, r * 0.8, "y", a));
          const [x2, y2] = iso.p(...onRing(face, r, "y", a + 0.12));
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} {...S(t, 1)} />;
        })}
      {Disc(k, face, r * 0.58, "y", t.side)}
      {Disc(k, face, r * 0.2, "y", t.top)}
    </g>
  );
}

/** Thin member in the x–z plane (a boom, an arm, a scissor bar), with a little depth along y. */
export function Bar({ iso, t }: Kit, a: [number, number], b: [number, number], y: number, th = 0.14, depth = 0.1, fill?: string) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz) || 1;
  const nx = (-dz / len) * (th / 2);
  const nz = (dx / len) * (th / 2);
  const quad = (yy: number) => iso.poly([a[0] + nx, yy, a[1] + nz], [b[0] + nx, yy, b[1] + nz], [b[0] - nx, yy, b[1] - nz], [a[0] - nx, yy, a[1] - nz]);
  return (
    <g {...S(t, 1.2)}>
      <polygon points={quad(y)} fill={t.side} />
      <polygon points={quad(y + depth)} fill={fill ?? t.top} />
    </g>
  );
}

/** A shape in the x–z plane extruded along y from y0 to y1, painted far faces first. */
export function Prism({ iso, t }: Kit, shape: [number, number][], y0: number, y1: number) {
  const n = shape.length;
  const quads = shape.map((q, i) => {
    const r = shape[(i + 1) % n];
    const depth = q[0] + r[0] + (q[1] + r[1]); // larger = nearer the viewer
    return { depth, points: iso.poly([q[0], y0, q[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [q[0], y1, q[1]]) };
  });
  quads.sort((a, b) => a.depth - b.depth);
  return (
    <g {...S(t, 1.3)}>
      <polygon points={iso.poly(...shape.map(([x, z]) => [x, y0, z] as V3))} fill={t.side} />
      {quads.map((q, i) => (
        <polygon key={i} points={q.points} fill={t.side} />
      ))}
      <polygon points={iso.poly(...shape.map(([x, z]) => [x, y1, z] as V3))} fill={t.top} />
    </g>
  );
}

/** Square lattice (crane mast or jib, drilling mast): chords, panel bars and alternating diagonals. */
export function Truss(k: Kit, c: V3, axis: "x" | "z", len: number, w: number, n: number) {
  const [x, y, z] = c;
  const out: ReactNode[] = [];
  const seg = (a: V3, b: V3, wt = 1.1) => out.push(<g key={out.length}>{L(k, a, b, wt)}</g>);
  if (axis === "z") {
    seg([x, y, z], [x, y, z + len], 0.7); // back chord, faint
    seg([x, y + w, z], [x, y + w, z + len], 1.5);
    seg([x + w, y, z], [x + w, y, z + len], 1.5);
    for (let i = 0; i <= n; i++) {
      const zi = z + (len * i) / n;
      seg([x, y + w, zi], [x + w, y + w, zi]);
      seg([x + w, y, zi], [x + w, y + w, zi]);
      if (i < n) {
        const zj = z + (len * (i + 1)) / n;
        const o = i % 2 ? w : 0;
        seg([x + o, y + w, zi], [x + w - o, y + w, zj], 0.9);
        seg([x + w, y + o, zi], [x + w, y + w - o, zj], 0.9);
      }
    }
    seg([x + w, y + w, z], [x + w, y + w, z + len], 1.5); // front chord last
  } else {
    seg([x, y, z], [x + len, y, z], 0.7);
    seg([x, y, z + w], [x + len, y, z + w], 1.5);
    seg([x, y + w, z], [x + len, y + w, z], 1.5);
    for (let i = 0; i <= n; i++) {
      const xi = x + (len * i) / n;
      seg([xi, y + w, z], [xi, y + w, z + w]);
      seg([xi, y, z + w], [xi, y + w, z + w]);
      if (i < n) {
        const xj = x + (len * (i + 1)) / n;
        const o = i % 2 ? w : 0;
        seg([xi, y + w, z + o], [xj, y + w, z + w - o], 0.9);
        seg([xi, y + o, z + w], [xj, y + w - o, z + w], 0.9);
      }
    }
    seg([x, y + w, z + w], [x + len, y + w, z + w], 1.5);
  }
  return <g>{out}</g>;
}

/** Rectangle on a face where x is constant (the right-hand face), in face units. */
export function FaceX({ iso, t }: Kit, x: number, y: number, z: number, w: number, h: number, fill = t.top, sw = 1) {
  return <polygon points={iso.poly([x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h])} fill={fill} {...S(t, sw)} />;
}

/** Rectangle on a face where y is constant (the front-left face), in face units. */
export function FaceY({ iso, t }: Kit, x: number, y: number, z: number, w: number, h: number, fill = t.top, sw = 1) {
  return <polygon points={iso.poly([x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h])} fill={fill} {...S(t, sw)} />;
}

/** A block painted entirely in the live colour (a light bar). */
export function LiveBlock({ iso, t }: Kit, x: number, y: number, z: number, w: number, d: number, h: number) {
  return (
    <g {...S(t, 1)} fill={t.live}>
      <polygon points={iso.poly([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} />
      <polygon points={iso.poly([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} />
      <polygon points={iso.poly([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} />
    </g>
  );
}

/** Rotating beacon: a short live-red cylinder on a cab roof. */
export function Beacon(k: Kit, x: number, y: number, z: number) {
  return Cyl(k, [x, y, z], "z", 0.18, 0.12, { body: k.t.live, cap: k.t.live });
}

/** Viewbox around the projected extent, with room for strokes. */
export function fitBox(b: { minX: number; minY: number; maxX: number; maxY: number }, pad = 10) {
  return `${f(b.minX - pad)} ${f(b.minY - pad)} ${f(b.maxX - b.minX + pad * 2)} ${f(b.maxY - b.minY + pad * 2)}`;
}

// ---------------------------------------------------------------------------------------------------------------
// Detail primitives for the machinery drawings
// ---------------------------------------------------------------------------------------------------------------

type XZ = [number, number];

/**
 * A side profile (x–z polygon) extruded along y from y0 to y1: the near face (y1) is hatched like Box's shadow face,
 * faces turned up are white, faces turned right are the side tone; faces turned away aren't drawn.
 */
export function Solid(k: Kit, shape: XZ[], y0: number, y1: number, opts: { front?: string; children?: ReactNode } = {}) {
  const { iso, t, hatchId } = k;
  const n = shape.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = shape[i];
    const [bx, bz] = shape[(i + 1) % n];
    area += ax * bz - bx * az;
  }
  const ccw = area > 0;
  const quads: { depth: number; fill: string; points: string }[] = [];
  for (let i = 0; i < n; i++) {
    const q = shape[i];
    const r = shape[(i + 1) % n];
    const dx = r[0] - q[0];
    const dz = r[1] - q[1];
    const nx = ccw ? dz : -dz;
    const nz = ccw ? -dx : dx;
    if (nx + nz <= 1e-6) continue; // faces away from the viewer
    const fill = nz > Math.abs(nx) ? t.top : t.side;
    quads.push({ depth: q[0] + r[0] + q[1] + r[1], fill, points: iso.poly([q[0], y0, q[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [q[0], y1, q[1]]) });
  }
  quads.sort((a, b) => a.depth - b.depth);
  return (
    <g {...S(t, 1.3)}>
      {quads.map((q, i) => (
        <polygon key={i} points={q.points} fill={q.fill} />
      ))}
      <polygon points={iso.poly(...shape.map(([x, z]) => [x, y1, z] as V3))} fill={opts.front ?? `url(#${hatchId})`} />
      {opts.children}
    </g>
  );
}

/** Polygon on a plane of constant y (a window, a panel, a door), from x–z points. */
export function PolyY({ iso, t }: Kit, list: XZ[], y: number, fill = t.top, sw = 1) {
  return <polygon points={iso.poly(...list.map(([x, z]) => [x, y, z] as V3))} fill={fill} {...S(t, sw)} />;
}

/** Polygon on a plane of constant x, from y–z points. */
export function PolyX({ iso, t }: Kit, list: XZ[], x: number, fill = t.top, sw = 1) {
  return <polygon points={iso.poly(...list.map(([y, z]) => [x, y, z] as V3))} fill={fill} {...S(t, sw)} />;
}

/** Glass: a pane with two short glints, so windows read as glazing. */
export function GlassY(k: Kit, x0: number, x1: number, z0: number, z1: number, y: number) {
  const w = x1 - x0;
  const h = z1 - z0;
  return (
    <g>
      {PolyY(k, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y)}
      {L(k, [x0 + w * 0.2, y, z0 + h * 0.35], [x0 + w * 0.42, y, z0 + h * 0.8], 0.8)}
      {L(k, [x0 + w * 0.36, y, z0 + h * 0.3], [x0 + w * 0.5, y, z0 + h * 0.58], 0.8)}
    </g>
  );
}

/** Glass on a sloped or upright face between two profile points a and b, across y0..y1 (a windscreen). */
export function Pane(k: Kit, a: XZ, b: XZ, y0: number, y1: number, inset = 0.08) {
  const lerp = (s: number): XZ => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const s0 = inset / len;
  const p0 = lerp(s0);
  const p1 = lerp(1 - s0);
  const ya = y0 + inset;
  const yb = y1 - inset;
  const g = (s: number, y: number): V3 => {
    const p = lerp(s0 + (1 - 2 * s0) * s);
    return [p[0], y, p[1]];
  };
  return (
    <g>
      <polygon points={k.iso.poly([p0[0], ya, p0[1]], [p1[0], ya, p1[1]], [p1[0], yb, p1[1]], [p0[0], yb, p0[1]])} fill={k.t.top} {...S(k.t, 1)} />
      {L(k, g(0.25, ya + (yb - ya) * 0.55), g(0.75, ya + (yb - ya) * 0.75), 0.8)}
      {L(k, g(0.3, ya + (yb - ya) * 0.35), g(0.6, ya + (yb - ya) * 0.45), 0.8)}
    </g>
  );
}

/** Hydraulic ram in the x–z plane at y: a fat barrel and a thin chromed rod, with pin bosses at both ends. */
export function Ram(k: Kit, a: XZ, b: XZ, y: number, split = 0.55, barrel = 0.2, rod = 0.08) {
  const m: XZ = [a[0] + (b[0] - a[0]) * split, a[1] + (b[1] - a[1]) * split];
  return (
    <g>
      {Bar(k, m, b, y + 0.04, rod, rod * 0.8)}
      {Bar(k, a, m, y, barrel, barrel * 0.8)}
      {Disc(k, [a[0], y + barrel * 0.8, a[1]], barrel * 0.42, "y")}
      {Disc(k, [b[0], y + 0.04 + rod * 0.8, b[1]], rod * 0.9, "y")}
    </g>
  );
}

/** Track-loop side profile: straight runs joined by half-circles (radius r), from x0 to x1, sitting on z0. */
export function stadium(x0: number, x1: number, r: number, z0 = 0, steps = 10): XZ[] {
  const out: XZ[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / steps;
    out.push([x1 - r + r * Math.cos(a), z0 + r + r * Math.sin(a)]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI / 2 + (Math.PI * i) / steps;
    out.push([x0 + r + r * Math.cos(a), z0 + r + r * Math.sin(a)]);
  }
  return out;
}

/** Toothed wheel on a y-plane (a track sprocket). */
export function Sprocket(k: Kit, c: V3, r: number, teeth = 11) {
  const list: V3[] = [];
  for (let i = 0; i < teeth * 2; i++) list.push(onRing(c, i % 2 ? r * 0.82 : r, "y", (i / (teeth * 2)) * Math.PI * 2));
  return (
    <g>
      <polygon points={k.iso.poly(...list)} fill={k.t.top} {...S(k.t, 1)} />
      {Disc(k, c, r * 0.45, "y", k.t.side, 1)}
      {Disc(k, c, r * 0.15, "y", k.t.top, 1)}
    </g>
  );
}

/** Visible stretches of a helix on a body of revolution along x (drum livery) or z (auger flights). */
export function Helix(k: Kit, axis: "x" | "z", from: number, to: number, centre: (s: number) => V3, radius: (s: number) => number, turns: number, phase = 0, w = 1) {
  const runs: V3[][] = [];
  let cur: V3[] = [];
  const steps = Math.max(24, Math.round(turns * 48));
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const a = phase + s * turns * Math.PI * 2;
    if (Math.cos(a) + Math.sin(a) > 0) {
      const c = centre(from + (to - from) * s);
      cur.push(onRing(c, radius(from + (to - from) * s), axis, a));
    } else if (cur.length) {
      runs.push(cur);
      cur = [];
    }
  }
  if (cur.length) runs.push(cur);
  return (
    <g>
      {runs.filter((r) => r.length > 1).map((r, i) => (
        <polyline key={i} points={pts(r.map((q) => k.iso.p(...q)))} fill="none" {...S(k.t, w)} />
      ))}
    </g>
  );
}

/** Road tyre with tread grooves across the visible crown, sidewall, rim and wheel nuts. `chevron` = tractor lugs. */
export function Tyre(k: Kit, x: number, y: number, r: number, w: number, opts: { z?: number; chevron?: boolean; nuts?: number } = {}) {
  const { iso, t } = k;
  const zc = opts.z ?? r;
  const back: V3 = [x, y, zc];
  const face: V3 = [x, y + w, zc];
  const mid: V3 = [x, y + w / 2, zc];
  const grooves: ReactNode[] = [];
  const n = opts.chevron ? 14 : 18;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 4 + 0.1 + ((Math.PI - 0.2) * i) / (n - 1);
    if (opts.chevron) {
      grooves.push(<polyline key={i} points={pts([iso.p(...onRing(back, r, "y", a)), iso.p(...onRing(mid, r, "y", a + 0.16)), iso.p(...onRing(face, r, "y", a))])} fill="none" {...S(t, 1.6)} />);
    } else {
      const [x1, y1] = iso.p(...onRing(back, r, "y", a));
      const [x2, y2] = iso.p(...onRing(face, r, "y", a));
      grooves.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} {...S(t, 0.8)} />);
    }
  }
  const nuts = opts.nuts ?? 6;
  return (
    <g>
      {Cyl(k, back, "y", w, r, { body: t.side, children: <>{grooves}</> })}
      <polygon points={pts(ring(iso, face, r * 0.84, "y"))} fill="none" {...S(t, 0.9)} />
      {Disc(k, face, r * 0.6, "y", t.side, 1.1)}
      {Disc(k, face, r * 0.42, "y", t.top, 1)}
      {Array.from({ length: nuts }, (_, i) => (
        <g key={i}>{Disc(k, onRing(face, r * 0.3, "y", (i / nuts) * Math.PI * 2), r * 0.045, "y", t.line, 0.6)}</g>
      ))}
      {Disc(k, face, r * 0.13, "y", t.top, 1)}
    </g>
  );
}

/** Triangular lattice running along x (a flat-top crane jib): two bottom chords, one top chord, laced faces. */
export function TriTruss(k: Kit, x: number, len: number, yc: number, w: number, z: number, h: number, n: number) {
  const out: ReactNode[] = [];
  const seg = (a: V3, b: V3, wt = 1) => out.push(<g key={out.length}>{L(k, a, b, wt)}</g>);
  const y0 = yc - w / 2;
  const y1 = yc + w / 2;
  seg([x, y0, z], [x + len, y0, z], 0.8);
  for (let i = 0; i <= n; i++) {
    const xi = x + (len * i) / n;
    seg([xi, y0, z], [xi, y1, z], 0.8);
    if (i < n) {
      const xj = x + (len * (i + 1)) / n;
      const xm = (xi + xj) / 2;
      seg([xi, y0, z], [xm, yc, z + h], 0.8);
      seg([xm, yc, z + h], [xj, y0, z], 0.8);
      seg([xi, y1, z], [xm, yc, z + h], 1);
      seg([xm, yc, z + h], [xj, y1, z], 1);
    }
  }
  seg([x + len / (2 * n), yc, z + h], [x + len - len / (2 * n), yc, z + h], 1.6);
  seg([x, y1, z], [x + len, y1, z], 1.6);
  return <g>{out}</g>;
}

/** Crawler undercarriage: two track loops (near one detailed: sprocket, idler, rollers, grousers) and the car body. */
export function Crawler(k: Kit, x0: number, x1: number, yBack: number, yFront: number, w: number, h: number) {
  const r = h / 2;
  const loop = stadium(x0, x1, r);
  const inner = stadium(x0 + 0.12, x1 - 0.12, r - 0.12, 0.12);
  const face = yFront + w;
  const rollers: ReactNode[] = [];
  const count = Math.max(4, Math.round((x1 - x0 - 2 * r) / 0.55));
  for (let i = 0; i < count; i++) {
    const rx = x0 + r + 0.35 + ((x1 - x0 - 2 * r - 0.7) * i) / Math.max(1, count - 1);
    rollers.push(<g key={`r${i}`}>{Disc(k, [rx, face, 0.24], 0.13, "y", k.t.top, 0.9)}</g>);
  }
  const grousers: ReactNode[] = [];
  for (let gx = x0 + r; gx <= x1 - r + 1e-6; gx += 0.2) grousers.push(<g key={`g${gx.toFixed(2)}`}>{L(k, [gx, yFront, h], [gx, face, h], 0.7)}</g>);
  for (let gx = x0 + r + 0.1; gx <= x1 - r; gx += 0.2) grousers.push(<g key={`b${gx.toFixed(2)}`}>{L(k, [gx, face, 0], [gx, face, 0.07], 0.7)}</g>);
  return (
    <g>
      {Solid(k, loop, yBack, yBack + w)}
      <g>{Box({ ...k, x: x0 + r, y: yBack + w, z: r * 0.55, w: x1 - x0 - 2 * r, d: yFront - yBack - w, h: r * 0.75 })}</g>
      {Solid(k, loop, yFront, face)}
      {PolyY(k, inner, face, k.t.side, 1)}
      {Sprocket(k, [x0 + r, face, r], r * 0.78)}
      {Disc(k, [x1 - r, face, r], r * 0.72, "y", k.t.top, 1)}
      {Disc(k, [x1 - r, face, r], r * 0.3, "y", k.t.side, 1)}
      {Disc(k, [(x0 + x1) / 2 - 0.5, face, h - 0.16], 0.1, "y", k.t.top, 0.9)}
      {Disc(k, [(x0 + x1) / 2 + 0.6, face, h - 0.16], 0.1, "y", k.t.top, 0.9)}
      {rollers}
      {grousers}
    </g>
  );
}

/** Disc facing any direction (an angled plough disc, a fan, a spinner). */
export function DiscN({ iso, t }: Kit, c: V3, r: number, normal: V3, fill = t.top, w = 1.1, n = 36) {
  const len = Math.hypot(...normal) || 1;
  const nn: V3 = [normal[0] / len, normal[1] / len, normal[2] / len];
  const a: V3 = Math.abs(nn[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cross(nn, a);
  const ul = Math.hypot(...u0);
  const u: V3 = [u0[0] / ul, u0[1] / ul, u0[2] / ul];
  const v = cross(nn, u);
  const list: V3[] = Array.from({ length: n }, (_, i) => {
    const th = (i / n) * Math.PI * 2;
    return [c[0] + r * (Math.cos(th) * u[0] + Math.sin(th) * v[0]), c[1] + r * (Math.cos(th) * u[1] + Math.sin(th) * v[1]), c[2] + r * (Math.cos(th) * u[2] + Math.sin(th) * v[2])];
  });
  return <polygon points={iso.poly(...list)} fill={fill} {...S(t, w)} />;
}

/** Box-section member between two profile points (a boom section, a frame rail), extruded across y0..y1. */
export function Beam(k: Kit, a: XZ, b: XZ, th: number, y0: number, y1: number, opts: { front?: string } = {}) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz) || 1;
  const nx = (-dz / len) * (th / 2);
  const nz = (dx / len) * (th / 2);
  return Solid(k, [[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], y0, y1, opts);
}

/** Lattice boom between two profile points: chords on both faces, lacing on the near face, cross members on top. */
export function LatticeArm(k: Kit, a: XZ, b: XZ, th: number, y0: number, y1: number, n: number) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz) || 1;
  const nx = (-dz / len) * (th / 2);
  const nz = (dx / len) * (th / 2);
  const at = (s: number, side: number, y: number): V3 => [a[0] + dx * s + nx * side, y, a[1] + dz * s + nz * side];
  const out: ReactNode[] = [];
  const seg = (p: V3, q: V3, w = 1) => out.push(<g key={out.length}>{L(k, p, q, w)}</g>);
  seg(at(0, -1, y0), at(1, -1, y0), 0.7);
  seg(at(0, 1, y0), at(1, 1, y0), 0.7);
  for (let i = 0; i < n; i++) {
    const s0 = i / n;
    const s1 = (i + 1) / n;
    seg(at(s0, i % 2 ? 1 : -1, y1), at(s1, i % 2 ? -1 : 1, y1), 0.8);
    seg(at(s0, 1, y0), at(s0, 1, y1), 0.7);
  }
  seg(at(1, 1, y0), at(1, 1, y1), 0.9);
  seg(at(0, -1, y1), at(1, -1, y1), 1.5);
  seg(at(0, 1, y1), at(1, 1, y1), 1.5);
  return <g>{out}</g>;
}
