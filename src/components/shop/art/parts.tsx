// Shared assemblies for the per-product drawings: booms, outriggers, railings, hook blocks, truck running gear.
// Plain functions returning nodes, like the rest of the kit (see kit.tsx).
import type { ReactNode } from "react";
import { Box } from "@/components/art/iso-kit";
import { Beam, Disc, L, Path, Tyre, type Kit, type V3 } from "./kit";

export type XZ = [number, number];

export const keyed = (nodes: ReactNode[]) => nodes.map((n, i) => <g key={i}>{n}</g>);
export const steps = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(Number(v.toFixed(3)));
  return out;
};
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const toward = (a: XZ, ang: number, len: number): XZ => [a[0] + Math.cos(ang) * len, a[1] + Math.sin(ang) * len];

/**
 * Telescopic boom in the x–z plane: nested box sections, each thinner and narrower than the one before.
 * `segs` are the visible lengths, base first. Returns the nodes and the tip point.
 */
export function teleBoom(k: Kit, a: XZ, ang: number, segs: number[], th: number, y0: number, y1: number, taper = 0.82) {
  const parts: ReactNode[] = [];
  let s = 0;
  const spans = segs.map((len, i) => {
    const from = toward(a, ang, s);
    s += len;
    return { i, from, to: toward(a, ang, s) };
  });
  for (const sp of [...spans].reverse()) {
    const f = Math.pow(taper, sp.i);
    const inset = ((y1 - y0) * (1 - f)) / 2;
    const start = sp.i === 0 ? sp.from : toward(sp.from, ang + Math.PI, 0.15);
    parts.push(Beam(k, start, sp.to, th * f, y0 + inset, y1 - inset));
  }
  return { nodes: parts, tip: spans[spans.length - 1].to };
}

/** Rope falls, hook block and hook hanging from (x, y, zTop) down to zBlock. */
export function hookBlock(k: Kit, x: number, y: number, zTop: number, zBlock: number, size = 0.4) {
  const c = k;
  return keyed([
    L(k, [x - 0.08, y, zTop], [x - 0.08, y, zBlock + size], 0.9),
    L(k, [x + 0.08, y, zTop], [x + 0.08, y, zBlock + size], 0.9),
    Box({ ...c, x: x - size / 2, y: y - size / 2, z: zBlock, w: size, d: size, h: size * 1.2 }),
    Disc(k, [x, y + size / 2, zBlock + size * 0.65], size * 0.3, "y"),
    Path(k, [[x, y, zBlock], [x, y, zBlock - size * 0.7], [x + size * 0.35, y, zBlock - size * 0.95], [x + size * 0.5, y, zBlock - size * 0.65]], 1.6),
  ]);
}

/** Guard rail around a deck: posts, mid rail and top rail. */
export function railing(k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, h = 1.05, spacing = 0.8) {
  const posts: [number, number][] = [];
  const nx = Math.max(1, Math.round((x1 - x0) / spacing));
  const ny = Math.max(1, Math.round((y1 - y0) / spacing));
  for (let i = 0; i <= nx; i++) posts.push([x0 + ((x1 - x0) * i) / nx, y0], [x0 + ((x1 - x0) * i) / nx, y1]);
  for (let j = 1; j < ny; j++) posts.push([x0, y0 + ((y1 - y0) * j) / ny], [x1, y0 + ((y1 - y0) * j) / ny]);
  return keyed([
    ...posts.map(([x, y]) => L(k, [x, y, z], [x, y, z + h], 1.2)),
    ...[h / 2, h].map((dz) => Path(k, [[x0, y0, z + dz], [x1, y0, z + dz], [x1, y1, z + dz], [x0, y1, z + dz], [x0, y0, z + dz]], dz === h ? 1.5 : 1)),
  ]);
}

/** Work-platform basket (boom lifts, aerial platforms): floor, toe board, rails. */
export function basket(k: Kit, x: number, y: number, z: number, w: number, d: number, h = 1.0) {
  const c = k;
  return keyed([
    Box({ ...c, x, y, z, w, d, h: 0.14 }),
    Box({ ...c, x, y: y + d, z: z + 0.14, w, d: 0.001, h: 0.15 }),
    railing(k, x, x + w, y, y + d, z + 0.14, h, 0.6),
  ]);
}

/** Box-section outrigger: a beam out to one side (dir = -1 for the far side, 1 for the near side), jack and pad. */
export function outrigger(k: Kit, x: number, yFrom: number, reach: number, dir: 1 | -1, z = 0.5, size = 0.22) {
  const c = k;
  const yEnd = yFrom + dir * reach;
  const y0 = Math.min(yFrom, yEnd);
  return keyed([
    Box({ ...c, x: x - size / 2, y: y0, z: z - size / 2, w: size, d: reach, h: size }),
    Box({ ...c, x: x - size * 0.4, y: yEnd - dir * size * 0.4 - size * 0.4, z: 0.12, w: size * 0.8, d: size * 0.8, h: z - 0.1 }),
    Disc(k, [x, yEnd - dir * size * 0.4, 0.05], size * 1.3, "z"),
  ]);
}

/** One side of a truck's running gear: a tyre per axle at y (far side) or y (near side, drawn last). */
export function tyres(k: Kit, axles: number[], y: number, r: number, w: number, opts: { chevron?: boolean; nuts?: number } = {}) {
  return keyed(axles.map((x) => Tyre(k, x, y, r, w, opts)));
}

/** Mudguard arcs over the near-side tyres. */
export function guards(k: Kit, axles: number[], y: number, r: number) {
  return keyed(
    axles.map((x) =>
      Path(
        k,
        Array.from({ length: 9 }, (_, i): V3 => {
          const a = 0.25 + (i / 8) * (Math.PI - 0.5);
          return [x + Math.cos(a) * (r + 0.1), y, r + Math.sin(a) * (r + 0.1)];
        }),
        1.4,
      ),
    ),
  );
}

/** Ladder of rungs between two rails (access ladders on trucks, plants and silos). */
export function ladder(k: Kit, a: V3, b: V3, width: number, axis: "x" | "y", rung = 0.3) {
  const off = (p: V3, d: number): V3 => (axis === "x" ? [p[0] + d, p[1], p[2]] : [p[0], p[1] + d, p[2]]);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(2, Math.round(len / rung));
  const lerp = (s: number): V3 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
  return keyed([
    L(k, a, b, 1.2),
    L(k, off(a, width), off(b, width), 1.2),
    ...Array.from({ length: n - 1 }, (_, i) => L(k, lerp((i + 1) / n), off(lerp((i + 1) / n), width), 0.9)),
  ]);
}
