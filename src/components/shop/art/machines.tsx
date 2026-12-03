// Detailed machinery drawings for Equipment & Machinery (and the tractor): built to real proportions (1 unit ≈ 1 m)
// with the parts that make each machine read true at a glance: track gear, rams and linkage, glazing, tyre tread,
// lattice, ropes and hook blocks. Same house style as every other illustration: navy monoline on paper, hatched
// shadow faces, red only on live parts (beacons, light bars, running lamps).
import type { ReactNode } from "react";
import { Box, Ground } from "@/components/art/iso-kit";
import {
  Band, Bar, Beacon, Crawler, Cyl, Disc, FaceX, FaceY, GlassY, Helix, L, Lathe, LiveBlock, onRing, Pane, Path, PolyX, PolyY, Ram, Solid, Truss, TriTruss, Tyre,
  type Kit, type V3,
} from "./kit";
import type { ArtDef } from "./scenes";

const keyed = (nodes: ReactNode[]) => nodes.map((n, i) => <g key={i}>{n}</g>);
const steps = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(Number(v.toFixed(3)));
  return out;
};

/** Truck cab, profile along x (front at x1): lower front with grille and lamps, raked windscreen, door glass, mirror. */
export function truckCab(k: Kit, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, opts: { crew?: boolean } = {}) {
  const zm = z0 + (z1 - z0) * 0.42;
  const profile: [number, number][] = [[x0, z0], [x1, z0], [x1, zm], [x1 - 0.2, z1 - 0.1], [x1 - 0.34, z1], [x0 + 0.05, z1], [x0, z1 - 0.1]];
  const doors = opts.crew ? [x1 - 1.0, x1 - 1.95] : [x1 - 1.0];
  return keyed([
    Solid(k, profile, y0, y1),
    Pane(k, [x1, zm + 0.04], [x1 - 0.2, z1 - 0.12], y0, y1, 0.1),
    ...doors.flatMap((d) => [
      PolyY(k, [[d, z0 + 0.12], [d + 0.85, z0 + 0.12], [d + 0.85, z1 - 0.12], [d, z1 - 0.12]], y1, "none", 0.9),
      GlassY(k, d + 0.08, d + 0.78, zm + 0.08, z1 - 0.2, y1),
      L(k, [d + 0.62, y1, zm - 0.12], [d + 0.76, y1, zm - 0.12], 1.4),
    ]),
    ...steps(z0 + 0.15, zm - 0.12, 0.09).map((z) => L(k, [x1, y0 + 0.4, z], [x1, y1 - 0.4, z], 0.8)),
    PolyX(k, [[y0 + 0.08, z0 + 0.1], [y0 + 0.34, z0 + 0.1], [y0 + 0.34, z0 + 0.3], [y0 + 0.08, z0 + 0.3]], x1),
    PolyX(k, [[y1 - 0.34, z0 + 0.1], [y1 - 0.08, z0 + 0.1], [y1 - 0.08, z0 + 0.3], [y1 - 0.34, z0 + 0.3]], x1),
    Box({ ...k, x: x1, y: y0 - 0.04, z: z0 - 0.18, w: 0.14, d: y1 - y0 + 0.08, h: 0.24 }),
    L(k, [x1 - 0.15, y1, z1 - 0.3], [x1 + 0.02, y1 + 0.26, z1 - 0.3], 1.2),
    Box({ ...k, x: x1 - 0.02, y: y1 + 0.22, z: z1 - 0.78, w: 0.06, d: 0.12, h: 0.48 }),
    FaceY(k, x1 - 0.9, y1, z0 - 0.2, 0.4, 0.1),
  ]);
}

// ---------------------------------------------------------------------------------------------------------------
// Excavator (≈20 t class)
// ---------------------------------------------------------------------------------------------------------------
export const excavator: ArtDef = {
  label: "Illustration of a hydraulic excavator: crawler tracks, a cab with glazing, curved boom, arm and bucket on hydraulic rams.",
  u: 20,
  build: (k) => {
    const c = k;
    const boom: [number, number][] = [[3.75, 1.75], [5.45, 3.9], [6.95, 3.2], [7.0, 2.78], [5.55, 3.32], [4.08, 1.32]];
    const arm: [number, number][] = [[6.72, 3.42], [7.12, 3.55], [7.62, 0.82], [7.32, 0.62]];
    const bucket: [number, number][] = [[7.22, 0.95], [7.75, 1.05], [8.12, 0.62], [8.02, 0.06], [7.42, 0.04], [7.24, 0.42]];
    return keyed([
      Ground({ ...c, w: 9.2, d: 4.4, thick: 0.35 }),
      Crawler(k, 0.6, 5.0, 0.75, 2.6, 0.6, 0.9),
      Cyl(k, [2.8, 2.0, 0.9], "z", 0.15, 1.0),
      // counterweight (chamfered rear), engine deck, tank and toolbox
      Solid(k, [[0.5, 1.05], [1.45, 1.05], [1.45, 2.1], [0.68, 2.1], [0.5, 1.9]], 0.85, 3.1),
      ...steps(0.62, 1.3, 0.11).map((x) => L(k, [x, 3.1, 1.25], [x, 3.1, 1.85], 0.7)),
      Box({ ...c, x: 1.45, y: 0.85, z: 1.05, w: 1.55, d: 2.25, h: 0.98 }),
      FaceY(k, 1.6, 3.1, 1.2, 1.2, 0.65),
      ...steps(1.28, 1.75, 0.08).map((z) => L(k, [1.65, 3.1, z], [2.75, 3.1, z], 0.7)),
      Cyl(k, [1.85, 1.4, 2.03], "z", 0.38, 0.07),
      Path(k, [[1.5, 3.05, 2.03], [1.5, 3.05, 2.33], [2.95, 3.05, 2.33], [2.95, 3.05, 2.03]], 1),
      Box({ ...c, x: 3.0, y: 0.85, z: 1.05, w: 1.4, d: 1.05, h: 0.9 }),
      FaceX(k, 4.4, 1.0, 1.2, 0.75, 0.6),
      // boom, its ram, then the cab in front of both
      Solid(k, boom, 1.45, 1.95),
      Ram(k, [4.25, 1.25], [5.05, 2.62], 1.98, 0.6, 0.22, 0.09),
      Solid(k, [[3.0, 1.05], [4.45, 1.05], [4.5, 1.62], [4.35, 2.78], [3.08, 2.78], [3.0, 2.62]], 2.15, 3.1),
      GlassY(k, 3.15, 3.65, 1.5, 2.62, 3.1),
      GlassY(k, 3.72, 4.28, 1.5, 2.62, 3.1),
      Pane(k, [4.5, 1.65], [4.35, 2.76], 2.15, 3.1, 0.08),
      L(k, [3.3, 3.1, 1.2], [3.55, 3.1, 1.2], 1.4),
      Beacon(k, 3.5, 2.6, 2.78),
      // arm with its ram on top of the boom, bucket ram, bucket with teeth and linkage
      Ram(k, [5.45, 4.02], [6.85, 3.66], 1.6, 0.55, 0.22, 0.09),
      Solid(k, arm, 1.5, 1.9),
      Ram(k, [7.08, 3.3], [7.5, 1.28], 1.92, 0.55, 0.18, 0.08),
      L(k, [7.5, 1.95, 1.28], [7.72, 1.95, 1.02], 1.6),
      L(k, [7.5, 1.95, 1.28], [7.5, 1.95, 0.92], 1.6),
      Solid(k, bucket, 1.25, 2.15),
      ...steps(1.35, 2.05, 0.175).map((y) => Path(k, [[7.42, y, 0.04], [7.22, y + 0.05, 0.02], [7.42, y + 0.1, 0.04]], 1.1)),
      Disc(k, [7.47, 2.17, 0.75], 0.08, "y"),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Scissor lift (electric slab type)
// ---------------------------------------------------------------------------------------------------------------
export const scissorLift: ArtDef = {
  label: "Illustration of a scissor lift: a wheeled chassis, the raised scissor stack with its lift cylinder, and a railed platform with an extension deck.",
  u: 21,
  build: (k) => {
    const c = k;
    const xa = 1.3;
    const xb = 3.7;
    const z0 = 0.62;
    const stages = 4;
    const h = 0.88;
    const top = z0 + stages * h;
    const deck = top + 0.18;
    const yB = 1.42;
    const yF = 2.42;
    const arms = (y: number) =>
      Array.from({ length: stages }, (_, i) => [
        Bar(k, [xa, z0 + i * h], [xb, z0 + (i + 1) * h], y, 0.17, 0.12),
        Bar(k, [xb, z0 + i * h], [xa, z0 + (i + 1) * h], y, 0.17, 0.12),
      ]).flat();
    const pins = Array.from({ length: stages }, (_, i) => Disc(k, [(xa + xb) / 2, yF + 0.13, z0 + (i + 0.5) * h], 0.07, "y"));
    const tubes = Array.from({ length: stages + 1 }, (_, i) => [L(k, [xa, yB + 0.12, z0 + i * h], [xa, yF, z0 + i * h], 1.6), L(k, [xb, yB + 0.12, z0 + i * h], [xb, yF, z0 + i * h], 1.6)]).flat();
    const rail = (x0: number, x1: number, y0: number, y1: number, z: number) => {
      const posts: [number, number][] = [];
      for (const x of steps(x0, x1, (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 0.8)))) posts.push([x, y0], [x, y1]);
      return [
        ...posts.map(([x, y]) => L(k, [x, y, z], [x, y, z + 1.05], 1.3)),
        ...[0.52, 1.05].map((dz) => Path(k, [[x0, y0, z + dz], [x1, y0, z + dz], [x1, y1, z + dz], [x0, y1, z + dz], [x0, y0, z + dz]], dz > 1 ? 1.5 : 1)),
      ];
    };
    return keyed([
      Ground({ ...c, w: 6.6, d: 4.4, thick: 0.35 }),
      Tyre(k, 1.5, 1.08, 0.22, 0.2, { nuts: 5 }),
      Tyre(k, 3.5, 1.08, 0.22, 0.2, { nuts: 5 }),
      Box({ ...c, x: 1.0, y: 1.3, z: 0.12, w: 3.0, d: 1.3, h: 0.5 }),
      FaceY(k, 1.25, 2.6, 0.22, 1.1, 0.32),
      ...steps(0.28, 0.48, 0.05).map((z) => L(k, [1.32, 2.6, z], [2.25, 2.6, z], 0.6)),
      FaceY(k, 2.5, 2.6, 0.12, 1.3, 0.1),
      FaceX(k, 4.0, 1.5, 0.25, 0.4, 0.25),
      L(k, [4.0, 2.3, 0.62], [4.0, 2.3, 0.15], 1),
      L(k, [4.0, 2.5, 0.62], [4.0, 2.5, 0.15], 1),
      ...arms(yB),
      Ram(k, [1.75, 0.7], [3.05, 1.95], 1.9, 0.55, 0.2, 0.08),
      ...tubes,
      ...arms(yF),
      ...pins,
      Box({ ...c, x: 0.85, y: 1.25, z: top, w: 3.3, d: 1.4, h: 0.18 }),
      Box({ ...c, x: 4.15, y: 1.3, z: top + 0.02, w: 0.9, d: 1.3, h: 0.14 }),
      FaceY(k, 0.85, 2.65, deck, 3.3, 0.14, k.t.top, 1),
      FaceX(k, 4.15, 1.25, deck, 1.4, 0.14, k.t.top, 1),
      ...rail(0.92, 4.08, 1.32, 2.58, deck),
      ...rail(4.18, 5.0, 1.36, 2.54, top + 0.16),
      Box({ ...c, x: 1.0, y: 2.4, z: deck + 0.62, w: 0.28, d: 0.3, h: 0.36 }),
      Disc(k, [1.14, 2.7, deck + 0.85], 0.05, "y", k.t.live, 0.6),
      Tyre(k, 1.5, 2.6, 0.22, 0.2, { nuts: 5 }),
      Tyre(k, 3.5, 2.6, 0.22, 0.2, { nuts: 5 }),
      Beacon(k, 3.8, 1.5, 0.62),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Flat-top tower crane
// ---------------------------------------------------------------------------------------------------------------
export const towerCrane: ArtDef = {
  label: "Illustration of a flat-top tower crane: footing, lattice mast, slewing unit and glazed cab, triangular jib with trolley and hook block, and a stacked counterweight.",
  u: 14,
  build: (k) => {
    const c = k;
    const mastTop = 8.6;
    const jz = 9.15;
    const hookX = 9.0;
    const hookZ = 3.3;
    const falls = [-0.12, 0.12];
    return keyed([
      Ground({ ...c, w: 12.4, d: 6.0, thick: 0.35 }),
      Box({ ...c, x: 1.5, y: 1.9, w: 2.2, d: 2.2, h: 0.45 }),
      ...[[1.9, 2.3], [3.0, 2.3], [1.9, 3.4], [3.0, 3.4]].map(([x, y]) => Box({ ...c, x, y, z: 0.45, w: 0.3, d: 0.3, h: 0.15 })),
      Truss(k, [2.15, 2.55, 0.6], "z", mastTop - 0.6, 0.9, 12),
      ...steps(0.6, mastTop, (mastTop - 0.6) / 4).map((z) => FaceY(k, 2.15, 3.45, z - 0.04, 0.9, 0.08, k.t.side, 1)),
      // counter-jib with winch and counterweight slabs
      TriTruss(k, -2.6, 4.8, 3.0, 0.75, jz, 0.55, 5),
      ...[0, 1, 2, 3].map((i) => Box({ ...c, x: -2.55 + i * 0.22, y: 2.45, z: jz - 1.35, w: 0.2, d: 1.1, h: 1.3 })),
      Box({ ...c, x: -1.3, y: 2.65, z: jz, w: 0.85, d: 0.7, h: 0.45 }),
      Cyl(k, [-1.15, 2.5, jz + 0.3], "y", 0.95, 0.18),
      // slewing unit, ring and cab
      Cyl(k, [2.6, 3.0, mastTop], "z", 0.12, 0.62),
      Box({ ...c, x: 2.1, y: 2.5, z: mastTop + 0.12, w: 1.0, d: 1.0, h: 0.42 }),
      Box({ ...c, x: 3.0, y: 3.35, z: mastTop - 0.3, w: 0.75, d: 0.7, h: 0.82 }),
      Pane(k, [3.75, mastTop - 0.15], [3.75, mastTop + 0.45], 3.35, 4.05, 0.08),
      GlassY(k, 3.1, 3.65, mastTop - 0.15, mastTop + 0.42, 4.05),
      // jib, trolley, ropes, hook block and load
      TriTruss(k, 3.1, 8.6, 3.0, 0.75, jz, 0.62, 10),
      Box({ ...c, x: hookX - 0.35, y: 2.55, z: jz - 0.2, w: 0.7, d: 0.9, h: 0.2 }),
      Disc(k, [hookX - 0.18, 3.47, jz - 0.1], 0.1, "y"),
      Disc(k, [hookX + 0.18, 3.47, jz - 0.1], 0.1, "y"),
      ...falls.map((dy) => L(k, [hookX, 3.0 + dy, jz - 0.2], [hookX, 3.0 + dy, hookZ + 0.55], 0.9)),
      Box({ ...c, x: hookX - 0.2, y: 2.8, z: hookZ, w: 0.4, d: 0.4, h: 0.55 }),
      Disc(k, [hookX, 3.21, hookZ + 0.3], 0.13, "y"),
      Path(k, [[hookX, 3.0, hookZ], [hookX, 3.0, hookZ - 0.35], [hookX + 0.15, 3.0, hookZ - 0.45], [hookX + 0.2, 3.0, hookZ - 0.3]], 1.6),
      ...([[hookX - 0.6, 2.4], [hookX + 0.6, 2.4], [hookX - 0.6, 3.6], [hookX + 0.6, 3.6]] as [number, number][]).map(([x, y]) => L(k, [hookX, 3.0, hookZ - 0.42], [x, y, 2.05], 0.9)),
      Box({ ...c, x: hookX - 0.65, y: 2.35, z: 0.95, w: 1.3, d: 1.3, h: 0.12 }),
      Box({ ...c, x: hookX - 0.6, y: 2.4, z: 1.07, w: 1.2, d: 1.2, h: 0.98 }),
      ...[1.4, 1.73].map((z) => L(k, [hookX - 0.6, 3.6, z], [hookX + 0.6, 3.6, z], 0.8)),
      ...[hookX - 0.2, hookX + 0.2].map((x) => L(k, [x, 3.6, 1.07], [x, 3.6, 2.05], 0.8)),
      ...[1.4, 1.73].map((z) => L(k, [hookX + 0.6, 2.4, z], [hookX + 0.6, 3.6, z], 0.8)),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Truck mixer (8×4)
// ---------------------------------------------------------------------------------------------------------------
export const truckMixer: ArtDef = {
  label: "Illustration of a concrete truck mixer: cab-over cab, four axles, the inclined mixing drum on its rollers, hopper, chute, ladder and water tank.",
  u: 19,
  build: (k) => {
    const c = k;
    const axles = [1.35, 2.6, 5.15, 6.35];
    const zc = (x: number) => 2.85 - (x - 0.55) * 0.23;
    const rr = (x: number) => (x < 2.6 ? 0.45 + ((x - 0.55) / 2.05) * 0.72 : 1.17 - ((x - 2.6) / 2.4) * 0.6);
    const yc = 2.15;
    return keyed([
      Ground({ ...c, w: 8.6, d: 4.6, thick: 0.35 }),
      ...axles.map((x) => Tyre(k, x, 1.05, 0.52, 0.42)),
      Box({ ...c, x: 0.35, y: 1.55, z: 0.72, w: 5.7, d: 1.2, h: 0.28 }),
      Cyl(k, [3.4, 2.75, 0.62], "x", 0.9, 0.24),
      // rear frame and front pedestal carrying the drum
      Solid(k, [[0.45, 1.0], [1.15, 1.0], [1.05, 2.0], [0.65, 2.0]], 1.6, 2.7),
      Box({ ...c, x: 4.75, y: 1.75, z: 1.0, w: 0.45, d: 0.8, h: 0.75 }),
      Lathe(
        k,
        [
          { c: [0.55, yc, zc(0.55)], r: 0.45 },
          { c: [2.6, yc, zc(2.6)], r: 1.17 },
          { c: [5.0, yc, zc(5.0)], r: 0.57 },
        ],
        "x",
        <>
          {Helix(k, "x", 0.9, 4.7, (x) => [x, yc, zc(x)], rr, 2.2, 0.6, 1.4)}
          {Helix(k, "x", 0.9, 4.7, (x) => [x, yc, zc(x)], rr, 2.2, 0.9, 1.4)}
          {[1.2, 1.32].map((x) => (
            <g key={x}>{Band(k, [x, yc, zc(x)], rr(x), "x", 1.1)}</g>
          ))}
        </>,
      ),
      Disc(k, [5.0, yc, zc(5.0)], 0.3, "x", k.t.side),
      // hopper, chute, ladder and platform at the back
      Cyl(k, [0.3, yc, 3.0], "z", 0.55, 0.28, { r2: 0.6 }),
      Path(k, [[0.25, yc, 2.6], [-0.15, yc, 2.0], [-0.55, yc, 1.75]], 3.2),
      ...[1.9, 2.4].map((y) => L(k, [0.2, y, 0.75], [0.6, y, 2.9], 1.3)),
      ...steps(1.0, 2.6, 0.32).map((z) => L(k, [0.2 + ((z - 0.75) / 2.15) * 0.4, 1.9, z], [0.2 + ((z - 0.75) / 2.15) * 0.4, 2.4, z], 1)),
      // water tank behind the cab
      Cyl(k, [5.35, 2.55, 1.0], "z", 1.35, 0.26, { children: <>{Disc(k, [5.35, 2.55, 1.7], 0.26, "z", "none", 0.8)}</> }),
      truckCab(k, 5.6, 7.0, 1.2, 3.05, 0.95, 2.95),
      Beacon(k, 6.2, 2.1, 2.95),
      ...axles.map((x) => Tyre(k, x, 2.75, 0.52, 0.42)),
      ...axles.map((x) => Path(k, Array.from({ length: 9 }, (_, i) => onRing([x, 3.2, 0.52], 0.62, "y", 0.25 + (i / 8) * (Math.PI - 0.5))), 1.4)),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Rotary drilling (piling) rig
// ---------------------------------------------------------------------------------------------------------------
export const drillingRig: ArtDef = {
  label: "Illustration of a rotary drilling rig: crawler base, cab and counterweight, a tall box mast with crown sheaves, rotary drive, kelly bar and auger.",
  u: 15,
  build: (k) => {
    const c = k;
    const mx = 5.05;
    const top = 11.2;
    const kx = 5.9;
    const ky = 2.02;
    return keyed([
      Ground({ ...c, w: 8.6, d: 4.6, thick: 0.35 }),
      Crawler(k, 0.6, 5.2, 0.7, 2.7, 0.65, 0.95),
      Cyl(k, [2.9, 2.0, 0.95], "z", 0.15, 1.05),
      Solid(k, [[0.4, 1.1], [1.4, 1.1], [1.4, 2.4], [0.6, 2.4], [0.4, 2.15]], 0.85, 3.2),
      Box({ ...c, x: 1.4, y: 0.85, z: 1.1, w: 2.2, d: 2.35, h: 1.15 }),
      FaceY(k, 1.6, 3.2, 1.3, 1.5, 0.75),
      ...steps(1.4, 1.95, 0.09).map((z) => L(k, [1.65, 3.2, z], [3.05, 3.2, z], 0.7)),
      Cyl(k, [2.2, 0.9, 2.55], "y", 1.1, 0.32),
      Path(k, [[2.2, ky, 2.87], [mx + 0.2, ky, top + 0.15]], 0.9),
      // parallel linkage and raking rams to the mast
      Bar(k, [3.6, 1.35], [mx, 2.0], 1.5, 0.22, 0.18),
      Bar(k, [3.6, 2.15], [mx, 3.6], 1.5, 0.22, 0.18),
      Ram(k, [3.2, 2.3], [mx, 6.4], 1.3, 0.55, 0.22, 0.09),
      // cab
      Solid(k, [[3.6, 1.1], [4.75, 1.1], [4.8, 1.65], [4.65, 2.75], [3.65, 2.75], [3.6, 2.6]], 2.3, 3.2),
      GlassY(k, 3.75, 4.6, 1.5, 2.6, 3.2),
      Pane(k, [4.8, 1.68], [4.65, 2.73], 2.3, 3.2, 0.08),
      Beacon(k, 4.1, 2.75, 2.75),
      // box mast with guide rails and section joints, crown with sheaves
      Box({ ...c, x: mx, y: 1.78, z: 0.55, w: 0.48, d: 0.5, h: top - 0.55 }),
      ...steps(1.5, top - 0.6, 1.6).map((z) => FaceX(k, mx + 0.48, 1.78, z, 0.5, 0.06, k.t.top, 0.8)),
      L(k, [mx + 0.48, 1.88, 0.6], [mx + 0.48, 1.88, top - 0.1], 0.8),
      L(k, [mx + 0.48, 2.18, 0.6], [mx + 0.48, 2.18, top - 0.1], 0.8),
      Box({ ...c, x: mx - 0.1, y: 1.68, z: top, w: 1.25, d: 0.7, h: 0.3 }),
      Disc(k, [mx + 0.2, 2.39, top + 0.15], 0.22, "y"),
      Disc(k, [kx, 2.39, top + 0.15], 0.22, "y"),
      // kelly bar (telescopic), rotary drive, auger
      Cyl(k, [kx, ky, 1.7], "z", top - 1.95, 0.13, { children: <>{[4.2, 6.8, 9.0].map((z) => <g key={z}>{Disc(k, [kx, ky, z], 0.16, "z", "none", 0.9)}</g>)}</> }),
      L(k, [kx, ky, top + 0.15], [kx, ky, top - 0.25], 0.9),
      Box({ ...c, x: mx + 0.48, y: 1.65, z: 3.2, w: 0.8, d: 0.75, h: 0.95 }),
      Cyl(k, [kx, ky, 3.0], "z", 0.2, 0.42),
      FaceY(k, mx + 0.6, 2.4, 3.4, 0.55, 0.55),
      Cyl(k, [kx, ky, 0.05], "z", 1.65, 0.12, {
        children: <>{Helix(k, "z", 0.15, 1.6, (z) => [kx, ky, z], () => 0.5, 3, 0, 1.6)}</>,
      }),
      Helix(k, "z", 0.15, 1.6, (z) => [kx, ky, z], () => 0.5, 3, 0, 1.6),
      Helix(k, "z", 0.08, 1.53, (z) => [kx, ky, z], () => 0.5, 3, 0, 0.9),
      Disc(k, [kx, ky, 0.05], 0.5, "z", "none", 0.9),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Aerial ladder fire truck
// ---------------------------------------------------------------------------------------------------------------
export const fireTruck: ArtDef = {
  label: "Illustration of an aerial ladder fire truck: crew cab with a lit light bar, roller-shutter lockers, outriggers on pads, turntable and a raised telescopic ladder with a rescue cage.",
  u: 17,
  build: (k) => {
    const c = k;
    const axles = [1.55, 2.75, 6.25];
    const y0 = 1.45;
    const y1 = 3.25;
    const pivot: V3 = [1.6, 2.35, 2.75];
    const elev = (58 * Math.PI) / 180;
    const dir = (s: number): V3 => [pivot[0], pivot[1] - s * Math.cos(elev), pivot[2] + s * Math.sin(elev)];
    const section = (s0: number, s1: number, half: number, depth: number) => {
      const out: ReactNode[] = [];
      for (const side of [-1, 1]) {
        const x = pivot[0] + side * half;
        const a = dir(s0);
        const b = dir(s1);
        out.push(L(k, [x, a[1], a[2]], [x, b[1], b[2]], 1.5));
        out.push(L(k, [x, a[1], a[2] + depth], [x, b[1], b[2] + depth], 1));
        for (const s of steps(s0 + 0.2, s1 - 0.1, 0.55)) {
          const p = dir(s);
          out.push(L(k, [x, p[1], p[2]], [x, p[1], p[2] + depth], 0.7));
        }
      }
      for (const s of steps(s0 + 0.1, s1 - 0.05, 0.28)) {
        const p = dir(s);
        out.push(L(k, [pivot[0] - half, p[1], p[2]], [pivot[0] + half, p[1], p[2]], 0.8));
      }
      return out;
    };
    const outrigger = (x: number) => [
      Box({ ...c, x: x - 0.12, y: 0.35, z: 0.42, w: 0.24, d: y0 - 0.35, h: 0.2 }),
      L(k, [x, 0.45, 0.42], [x, 0.45, 0.06], 2.2),
      Disc(k, [x, 0.45, 0.04], 0.24, "z"),
    ];
    const outriggerFront = (x: number) => [
      Box({ ...c, x: x - 0.12, y: y1, z: 0.42, w: 0.24, d: 1.0, h: 0.2 }),
      L(k, [x, y1 + 0.9, 0.42], [x, y1 + 0.9, 0.06], 2.2),
      Disc(k, [x, y1 + 0.9, 0.04], 0.24, "z"),
    ];
    const tip = dir(7.6);
    return keyed([
      Ground({ ...c, w: 9.0, d: 5.0, thick: 0.35 }),
      ...outrigger(1.0),
      ...outrigger(4.6),
      ...axles.map((x) => Tyre(k, x, y0 - 0.38, 0.5, 0.4)),
      Box({ ...c, x: 0.45, y: y0, z: 0.68, w: 4.85, d: y1 - y0, h: 1.55 }),
      ...[0.6, 1.95, 3.3].flatMap((x) => [
        FaceY(k, x, y1, 0.85, 1.25, 1.2),
        ...steps(0.98, 1.95, 0.09).map((z) => L(k, [x + 0.05, y1, z], [x + 1.2, y1, z], 0.6)),
        L(k, [x + 0.15, y1, 0.92], [x + 1.1, y1, 0.92], 1.6),
      ]),
      FaceY(k, 0.5, y1, 0.55, 4.75, 0.1),
      Disc(k, [0.47, y1 - 0.02, 2.05], 0.07, "x", k.t.live, 0.6),
      // turntable with the operator's console
      Cyl(k, [1.6, 2.35, 2.23], "z", 0.25, 0.75),
      Box({ ...c, x: 2.0, y: 2.75, z: 2.48, w: 0.3, d: 0.35, h: 0.7 }),
      FaceX(k, 2.3, 2.8, 2.85, 0.25, 0.25),
      Box({ ...c, x: 1.25, y: 1.95, z: 2.48, w: 0.7, d: 0.8, h: 0.35 }),
      // ladder: four nested sections, then the rescue cage
      ...section(0, 3.2, 0.48, 0.45),
      ...section(2.6, 5.4, 0.4, 0.38),
      ...section(4.9, 7.6, 0.32, 0.32),
      Ram(k, [2.0, 2.48], [2.0, 4.1], 2.3, 0.55, 0.22, 0.1),
      Box({ ...c, x: tip[0] - 0.5, y: tip[1] - 0.75, z: tip[2] - 0.2, w: 1.0, d: 0.75, h: 0.12 }),
      ...([[-0.5, -0.75], [0.5, -0.75], [-0.5, 0], [0.5, 0]] as [number, number][]).map(([dx, dy]) => L(k, [tip[0] + dx, tip[1] + dy, tip[2] - 0.08], [tip[0] + dx, tip[1] + dy, tip[2] + 0.75], 1.2)),
      Path(k, [[tip[0] - 0.5, tip[1] - 0.75, tip[2] + 0.75], [tip[0] + 0.5, tip[1] - 0.75, tip[2] + 0.75], [tip[0] + 0.5, tip[1], tip[2] + 0.75], [tip[0] - 0.5, tip[1], tip[2] + 0.75], [tip[0] - 0.5, tip[1] - 0.75, tip[2] + 0.75]], 1.3),
      truckCab(k, 5.3, 7.15, y0, y1, 0.75, 2.75, { crew: true }),
      LiveBlock(k, 5.85, y0 + 0.25, 2.75, 0.32, y1 - y0 - 0.5, 0.14),
      FaceX(k, 7.15, y0 + 0.05, 0.85, 0.2, 0.14, k.t.live),
      FaceX(k, 7.15, y1 - 0.25, 0.85, 0.2, 0.14, k.t.live),
      ...axles.map((x) => Tyre(k, x, y1, 0.5, 0.4)),
      ...outriggerFront(1.0),
      ...outriggerFront(4.6),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Utility tractor (≈75 HP)
// ---------------------------------------------------------------------------------------------------------------
type TractorOpts = { cab?: boolean; back?: ReactNode[]; mid?: ReactNode[]; front?: ReactNode[]; ground?: [number, number, number, number] };

/**
 * Utility tractor (≈75 HP) as a builder: `back` is drawn before the tractor (rear-mounted tools such as a backhoe),
 * `mid` between the body and the near-side wheels (loader arms, push frames), `front` last (buckets, blades).
 */
export function tractorScene(k: Kit, o: TractorOpts = {}) {
  const c = k;
  const fender = (y: number) => [
    Solid(k, Array.from({ length: 14 }, (_, i) => {
      const a = 0.2 + (i / 13) * (Math.PI - 0.6);
      return [1.55 + 1.08 * Math.cos(a), 0.92 + 1.08 * Math.sin(a)] as [number, number];
    }).concat(Array.from({ length: 14 }, (_, i) => {
      const a = 0.2 + ((13 - i) / 13) * (Math.PI - 0.6);
      return [1.55 + 0.98 * Math.cos(a), 0.92 + 0.98 * Math.sin(a)] as [number, number];
    })), y, y + 0.5, { front: k.t.top }),
    Box({ ...c, x: 2.05, y: y + 0.12, z: 1.82, w: 0.16, d: 0.22, h: 0.12 }),
  ];
  const post = (x: number, y: number) => L(k, [x, y, 1.75], [x, y, 2.95], 2.4);
  // ground plate, optionally offset (x0, y0) so rear-mounted tools stay on it
  const [gx, gy, gw, gd] = o.ground ?? [0, 0, 7.0, 4.6];
  const gp = (x: number, y: number, z = 0) => k.iso.p(x + gx, y + gy, z);
  const giso = { ...k.iso, p: gp, poly: (...l: V3[]) => l.map(([x, y, z]) => gp(x, y, z).join(",")).join(" ") };
  return keyed([
    Ground({ ...c, iso: giso, w: gw, d: gd, thick: 0.35 }),
    ...(o.back ?? []),
    Tyre(k, 1.55, 0.95, 0.92, 0.5, { chevron: true, nuts: 8 }),
    Tyre(k, 4.75, 1.2, 0.5, 0.36, { nuts: 6 }),
    // three-point hitch and PTO at the rear
    L(k, [0.9, 1.75, 0.75], [0.15, 1.75, 0.5], 2.2),
    L(k, [0.9, 2.65, 0.75], [0.15, 2.65, 0.5], 2.2),
    L(k, [0.95, 2.2, 1.35], [0.2, 2.2, 1.2], 2),
    Cyl(k, [0.55, 2.2, 0.8], "x", 0.35, 0.06),
    ...fender(1.45),
    // transmission housing, fuel tank, bonnet with grille, headlamps and front weights
    Box({ ...c, x: 0.95, y: 1.65, z: 0.55, w: 1.45, d: 1.1, h: 0.75 }),
    Box({ ...c, x: 2.4, y: 1.75, z: 0.62, w: 0.6, d: 0.9, h: 0.6 }),
    Solid(k, [[2.4, 0.65], [5.05, 0.65], [5.15, 0.95], [5.05, 1.5], [2.4, 1.6]], 1.78, 2.62),
    ...steps(3.0, 4.6, 0.16).map((x) => L(k, [x, 2.62, 1.05], [x, 2.62, 1.38], 0.8)),
    ...steps(0.78, 1.42, 0.08).map((z) => L(k, [5.08, 1.9, z], [5.08, 2.5, z], 0.7)),
    PolyX(k, [[1.82, 1.2], [1.98, 1.2], [1.98, 1.35], [1.82, 1.35]], 5.08),
    PolyX(k, [[2.42, 1.2], [2.58, 1.2], [2.58, 1.35], [2.42, 1.35]], 5.08),
    Box({ ...c, x: 5.05, y: 1.7, z: 0.42, w: 0.3, d: 1.0, h: 0.25 }),
    ...[0, 1, 2, 3].map((i) => Box({ ...c, x: 5.35, y: 1.7 + i * 0.25, z: 0.38, w: 0.18, d: 0.24, h: 0.38 })),
    // operator station: seat, wheel, dash; exhaust and pre-cleaner
    Box({ ...c, x: 1.25, y: 1.9, z: 1.3, w: 0.55, d: 0.6, h: 0.18 }),
    Solid(k, [[1.12, 1.3], [1.28, 1.3], [1.3, 2.05], [1.12, 2.05]], 1.9, 2.5),
    Box({ ...c, x: 2.25, y: 1.95, z: 1.3, w: 0.2, d: 0.5, h: 0.45 }),
    L(k, [2.3, 2.2, 1.6], [2.05, 2.2, 2.0], 1.8),
    Disc(k, [2.05, 2.2, 2.02], 0.22, "z", "none", 1.6),
    Cyl(k, [3.6, 1.95, 1.55], "z", o.cab ? 1.55 : 1.1, 0.07),
    Path(k, [[3.6, 1.95, o.cab ? 3.1 : 2.65], [3.68, 1.95, o.cab ? 3.2 : 2.75], [3.78, 1.95, o.cab ? 3.17 : 2.72]], 2.4),
    Cyl(k, [3.25, 2.45, 1.55], "z", 0.55, 0.1),
    // two-post roll frame and canopy, or a full cab
    ...(o.cab
      ? [
          Solid(k, [[0.75, 1.55], [2.75, 1.55], [2.85, 2.2], [2.7, 3.15], [0.8, 3.15], [0.75, 3.0]], 1.5, 2.95, { front: "none" }),
          GlassY(k, 0.9, 1.75, 1.7, 3.0, 2.95),
          GlassY(k, 1.85, 2.65, 1.7, 3.0, 2.95),
          L(k, [1.8, 2.95, 1.6], [1.8, 2.95, 3.1], 2),
          Pane(k, [2.85, 2.22], [2.7, 3.12], 1.5, 2.95, 0.08),
          Box({ ...c, x: 0.65, y: 1.4, z: 3.15, w: 2.3, d: 1.65, h: 0.14 }),
          Disc(k, [2.7, 2.95, 2.6], 0.06, "y", k.t.live, 0.6),
        ]
      : [post(0.95, 1.45), post(0.95, 2.95), Box({ ...c, x: 0.7, y: 1.35, z: 2.95, w: 1.95, d: 1.75, h: 0.12 })]),
    ...(o.mid ?? []),
    ...fender(2.95),
    Tyre(k, 1.55, 2.95, 0.92, 0.5, { chevron: true, nuts: 8 }),
    Tyre(k, 4.75, 2.75, 0.5, 0.36, { nuts: 6 }),
    ...(o.front ?? []),
  ]);
}

export const tractor: ArtDef = {
  label: "Illustration of a utility tractor: lugged rear tyres, bonnet with grille and front weights, two-post roll frame with canopy, three-point hitch and upright exhaust.",
  u: 24,
  build: (k) => tractorScene(k),
};

export const tractorCab: ArtDef = {
  label: "Illustration of a cab tractor: lugged rear tyres, bonnet with grille and front weights, a glazed four-post cab, three-point hitch and upright exhaust.",
  u: 24,
  build: (k) => tractorScene(k, { cab: true }),
};
