// Earthmoving and road machines, and mobile elevating work platforms (2026 profile). Real proportions, 1 unit ≈ 1 m,
// profiled along x with the front at the larger x; the near side (larger y) is drawn last.
import type { ReactNode } from "react";
import { Box, Ground } from "@/components/art/iso-kit";
import { Band, Bar, Beacon, Beam, Crawler, Cyl, Disc, FaceX, FaceY, GlassY, Helix, L, Pane, Path, PolyY, Ram, Solid, Tyre, type Kit, type V3 } from "./kit";
import { truckCab } from "./machines";
import { basket, guards, keyed, outrigger, rad, railing, steps, teleBoom, toward, tyres, type XZ } from "./parts";
import type { ArtDef } from "./scenes";

const rot = (h: XZ, th: number) => (p: XZ): XZ => [h[0] + p[0] * Math.cos(th) - p[1] * Math.sin(th), h[1] + p[0] * Math.sin(th) + p[1] * Math.cos(th)];

// ---------------------------------------------------------------------------------------------------------------
// Bulldozer
// ---------------------------------------------------------------------------------------------------------------
const bulldozer: ArtDef = {
  label: "Illustration of a crawler bulldozer: tracks, engine hood with grille and exhaust, ROPS cab, a curved front blade on push arms with lift rams, and a rear ripper.",
  u: 24,
  build: (k) => {
    const c = k;
    const blade: XZ[] = [[5.75, 0.02], [5.55, 0.3], [5.45, 0.65], [5.47, 1.0], [5.58, 1.3], [5.72, 1.5], [5.58, 1.58], [5.28, 1.48], [5.22, 0.12], [5.45, 0.02]];
    return keyed([
      Ground({ ...c, w: 7.2, d: 4.4, thick: 0.35 }),
      Beam(k, [1.9, 0.55], [5.28, 0.42], 0.22, 0.62, 0.78),
      // ripper behind the machine
      Beam(k, [0.7, 0.95], [-0.3, 0.9], 0.16, 1.75, 2.45),
      Beam(k, [0.7, 1.45], [-0.3, 1.2], 0.14, 1.85, 2.35),
      Solid(k, [[-0.45, 1.2], [-0.2, 1.2], [-0.12, 0.4], [0.08, 0.02], [-0.12, 0.06], [-0.4, 0.38]], 1.95, 2.25),
      Crawler(k, 0.7, 4.9, 0.8, 2.6, 0.6, 0.95),
      // main frame and fuel tank at the rear, hood, cab
      Box({ ...c, x: 0.55, y: 0.95, z: 0.95, w: 2.1, d: 2.15, h: 0.6 }),
      Solid(k, [[2.6, 0.95], [4.95, 0.95], [4.95, 1.85], [2.6, 2.05]], 1.3, 2.75),
      ...steps(3.0, 4.6, 0.2).map((x) => L(k, [x, 2.75, 1.2], [x, 2.75, 1.7 - (x - 3.0) * 0.05], 0.8)),
      ...steps(1.05, 1.75, 0.09).map((z) => L(k, [4.95, 1.45, z], [4.95, 2.6, z], 0.7)),
      Cyl(k, [3.7, 1.75, 1.97], "z", 0.65, 0.08),
      Cyl(k, [3.25, 2.25, 1.99], "z", 0.25, 0.14),
      Solid(k, [[0.95, 1.55], [2.55, 1.55], [2.5, 2.95], [1.05, 2.95]], 1.2, 2.85),
      GlassY(k, 1.15, 1.75, 1.75, 2.8, 2.85),
      GlassY(k, 1.82, 2.4, 1.75, 2.8, 2.85),
      Pane(k, [2.55, 1.62], [2.5, 2.9], 1.2, 2.85, 0.1),
      Box({ ...c, x: 0.9, y: 1.15, z: 2.95, w: 1.75, d: 1.75, h: 0.08 }),
      Beacon(k, 1.4, 1.5, 3.03),
      // lift rams, blade and the near push arm
      Ram(k, [4.65, 1.8], [5.3, 1.3], 1.5, 0.5, 0.17, 0.08),
      Ram(k, [4.65, 1.8], [5.3, 1.3], 2.55, 0.5, 0.17, 0.08),
      Solid(k, blade, 0.5, 3.5),
      L(k, [5.75, 0.5, 0.02], [5.75, 3.5, 0.02], 2),
      ...[1.4, 2.4].map((y) => L(k, [5.47, y, 1.0], [5.45, y, 0.65], 0.8)),
      Beam(k, [1.9, 0.55], [5.28, 0.42], 0.22, 3.22, 3.38),
      Disc(k, [1.9, 3.39, 0.55], 0.12, "y"),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Tipper dump truck (6×4)
// ---------------------------------------------------------------------------------------------------------------
const dumpTruck: ArtDef = {
  label: "Illustration of a 6×4 tipper dump truck: cab with glazing, three axles, and a steel tipping body raised on its hydraulic ram.",
  u: 21,
  build: (k) => {
    const c = k;
    const axles = [1.15, 2.4, 5.55];
    const r = rot([0.35, 1.15], rad(14));
    const body: XZ[] = ([[0, 0], [4.45, 0], [4.55, 1.38], [0, 1.2]] as XZ[]).map(r);
    const at = (u: number, v: number): V3 => {
      const p = r([u, v]);
      return [p[0], 3.05, p[1]];
    };
    return keyed([
      Ground({ ...c, w: 8.0, d: 4.4, thick: 0.35 }),
      tyres(k, axles, 1.05, 0.52, 0.42),
      Box({ ...c, x: 0.3, y: 1.55, z: 0.72, w: 5.0, d: 1.2, h: 0.28 }),
      Ram(k, [3.9, 1.0], r([3.7, 0]), 2.15, 0.5, 0.24, 0.11),
      Solid(k, body, 1.15, 3.05),
      ...[0.6, 1.5, 2.4, 3.3, 4.1].map((u) => L(k, at(u, 0.05), at(u, 1.15), 1.1)),
      L(k, at(0.05, 0.62), at(4.45, 0.66), 0.9),
      Disc(k, [0.35, 3.06, 1.15], 0.1, "y"),
      truckCab(k, 4.95, 6.6, 1.2, 3.05, 0.95, 2.95),
      Beacon(k, 5.6, 2.1, 2.95),
      tyres(k, axles, 2.75, 0.52, 0.42),
      guards(k, axles, 3.2, 0.52),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Motor grader
// ---------------------------------------------------------------------------------------------------------------
const motorGrader: ArtDef = {
  label: "Illustration of a motor grader: rear engine over tandem drive wheels, a glazed cab, the long arched front frame, and the moldboard on its circle with lift rams.",
  u: 18,
  build: (k) => {
    const c = k;
    const frame: XZ[] = [[3.8, 1.3], [4.3, 1.3], [6.6, 1.8], [7.9, 1.45], [8.55, 1.4], [8.55, 1.8], [7.9, 2.12], [6.7, 2.38], [4.05, 1.95], [3.8, 1.95]];
    const mould: XZ[] = [[5.05, 0.02], [4.9, 0.25], [4.84, 0.5], [4.9, 0.72], [5.0, 0.82], [4.78, 0.86], [4.66, 0.12]];
    return keyed([
      Ground({ ...c, w: 10.0, d: 4.4, thick: 0.35 }),
      Tyre(k, 1.0, 0.55, 0.6, 0.38, { chevron: true }),
      Tyre(k, 2.45, 0.55, 0.6, 0.38, { chevron: true }),
      Box({ ...c, x: 0.7, y: 0.93, z: 0.4, w: 2.1, d: 0.18, h: 0.4 }),
      Tyre(k, 8.2, 0.95, 0.6, 0.36, { chevron: true }),
      // rear engine, cab, arched frame
      Solid(k, [[0.15, 0.75], [3.0, 0.75], [3.0, 2.0], [0.4, 2.0], [0.15, 1.75]], 1.25, 2.95),
      ...steps(0.6, 2.4, 0.2).map((x) => L(k, [x, 2.95, 1.05], [x, 2.95, 1.75], 0.8)),
      Cyl(k, [1.0, 1.8, 2.0], "z", 0.6, 0.08),
      Solid(k, frame, 1.85, 2.35),
      Solid(k, [[2.85, 1.45], [4.05, 1.45], [4.1, 1.95], [3.95, 3.55], [2.95, 3.55], [2.85, 3.4]], 1.3, 2.9),
      GlassY(k, 3.0, 3.85, 2.05, 3.42, 2.9),
      FaceY(k, 3.0, 2.9, 1.55, 0.85, 0.45),
      Pane(k, [4.1, 2.0], [3.95, 3.5], 1.3, 2.9, 0.08),
      Box({ ...c, x: 2.8, y: 1.25, z: 3.55, w: 1.35, d: 1.7, h: 0.08 }),
      Beacon(k, 3.4, 2.1, 3.63),
      // drawbar, circle and moldboard with lift rams
      Bar(k, [8.0, 1.55], [5.0, 0.95], 2.1, 0.2, 0.18),
      Disc(k, [4.9, 2.1, 0.92], 0.95, "z", k.t.side),
      Disc(k, [4.9, 2.1, 0.92], 0.75, "z", "none", 0.9),
      Ram(k, [5.6, 2.05], [4.85, 0.9], 1.1, 0.5, 0.17, 0.08),
      Solid(k, mould, 0.55, 3.65),
      L(k, [5.05, 0.55, 0.02], [5.05, 3.65, 0.02], 2),
      Ram(k, [5.6, 2.05], [4.85, 0.9], 3.0, 0.5, 0.17, 0.08),
      Tyre(k, 1.0, 3.05, 0.6, 0.38, { chevron: true }),
      Tyre(k, 2.45, 3.05, 0.6, 0.38, { chevron: true }),
      Box({ ...c, x: 0.7, y: 2.87, z: 0.4, w: 2.1, d: 0.18, h: 0.4 }),
      L(k, [8.2, 1.3, 0.6], [8.2, 2.9, 0.6], 2.4),
      Tyre(k, 8.2, 2.9, 0.6, 0.36, { chevron: true }),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Single-drum compactor
// ---------------------------------------------------------------------------------------------------------------
const compactor: ArtDef = {
  label: "Illustration of a single-drum vibratory compactor: steel front drum in its frame, articulated joint, rear engine unit on lugged tyres, and an operator platform under a ROPS canopy.",
  u: 26,
  build: (k) => {
    const c = k;
    const dx = 4.75;
    const post = (x: number, y: number) => L(k, [x, y, 1.95], [x, y, 3.25], 2.4);
    return keyed([
      Ground({ ...c, w: 6.6, d: 4.0, thick: 0.3 }),
      Tyre(k, 1.4, 0.7, 0.72, 0.55, { chevron: true }),
      // drum frame far plate, drum, near plate
      Solid(k, [[3.85, 1.05], [5.6, 1.05], [5.65, 1.8], [3.75, 1.8]], 0.72, 0.86),
      Cyl(k, [dx, 0.88, 0.75], "y", 2.24, 0.75, { children: <>{[1.2, 2.8].map((y) => <g key={y}>{Band(k, [dx, y, 0.75], 0.75, "y", 0.9)}</g>)}</> }),
      Disc(k, [dx, 3.13, 0.75], 0.42, "y", k.t.side),
      Disc(k, [dx, 3.13, 0.75], 0.15, "y"),
      Box({ ...c, x: 3.75, y: 0.75, z: 1.55, w: 1.95, d: 2.5, h: 0.3 }),
      Solid(k, [[3.85, 1.05], [5.6, 1.05], [5.65, 1.85], [3.75, 1.85]], 3.12, 3.26),
      Beam(k, [dx, 0.75], [dx, 1.1], 0.3, 3.12, 3.26),
      // articulation, rear engine hood and the operator platform
      Box({ ...c, x: 3.2, y: 1.6, z: 0.75, w: 0.6, d: 0.8, h: 0.6 }),
      Solid(k, [[0.2, 0.85], [2.4, 0.85], [2.4, 1.85], [0.4, 1.95], [0.2, 1.7]], 1.2, 2.85),
      ...steps(0.5, 2.2, 0.18).map((x) => L(k, [x, 2.85, 1.15], [x, 2.85, 1.7], 0.8)),
      Cyl(k, [0.8, 1.6, 1.92], "z", 0.55, 0.07),
      Box({ ...c, x: 2.4, y: 1.15, z: 0.85, w: 1.0, d: 1.75, h: 1.05 }),
      Box({ ...c, x: 2.5, y: 1.7, z: 1.9, w: 0.55, d: 0.6, h: 0.15 }),
      Solid(k, [[2.45, 1.9], [2.6, 1.9], [2.6, 2.55], [2.45, 2.55]], 1.7, 2.3),
      L(k, [3.25, 2.0, 1.9], [3.05, 2.0, 2.3], 1.8),
      Disc(k, [3.05, 2.0, 2.32], 0.2, "z", "none", 1.6),
      post(2.45, 1.2),
      post(3.35, 1.2),
      post(2.45, 2.85),
      Box({ ...c, x: 2.3, y: 1.05, z: 3.25, w: 1.2, d: 1.95, h: 0.1 }),
      post(3.35, 2.85),
      Beacon(k, 2.9, 1.8, 3.35),
      Tyre(k, 1.4, 2.85, 0.72, 0.55, { chevron: true }),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Wheel loader
// ---------------------------------------------------------------------------------------------------------------
const wheelLoader: ArtDef = {
  label: "Illustration of an articulated wheel loader: rear engine and counterweight, a glazed cab, lift arms with Z-bar linkage and rams, and a raised front bucket on large lugged tyres.",
  u: 22,
  build: (k) => {
    const c = k;
    const arm: XZ[] = [[3.85, 2.35], [4.25, 2.4], [6.2, 1.05], [6.1, 0.7], [5.75, 0.78], [3.85, 1.95]];
    const bucket: XZ[] = [[6.0, 1.7], [5.85, 1.2], [5.9, 0.6], [6.1, 0.25], [7.0, 0.25], [6.98, 0.33], [6.3, 0.38], [6.15, 0.8], [6.2, 1.58]];
    return keyed([
      Ground({ ...c, w: 8.0, d: 4.4, thick: 0.35 }),
      Tyre(k, 1.5, 0.6, 0.78, 0.6, { chevron: true }),
      Tyre(k, 4.95, 0.6, 0.78, 0.6, { chevron: true }),
      Solid(k, arm, 1.38, 1.58),
      Box({ ...c, x: 3.7, y: 1.6, z: 0.75, w: 1.95, d: 1.0, h: 0.65 }),
      Solid(k, [[0.0, 0.85], [2.6, 0.85], [2.6, 2.0], [0.35, 1.9], [0.0, 1.6]], 1.25, 2.95),
      ...steps(0.5, 2.3, 0.18).map((x) => L(k, [x, 2.95, 1.15], [x, 2.95, 1.75], 0.8)),
      Cyl(k, [1.2, 1.75, 1.95], "z", 0.6, 0.08),
      Cyl(k, [0.7, 2.4, 1.92], "z", 0.3, 0.14),
      Solid(k, [[2.6, 1.0], [3.75, 1.0], [3.8, 1.6], [3.7, 3.25], [2.7, 3.25], [2.6, 3.1]], 1.5, 2.8),
      GlassY(k, 2.75, 3.6, 1.65, 3.12, 2.8),
      Pane(k, [3.8, 1.65], [3.7, 3.2], 1.5, 2.8, 0.08),
      Box({ ...c, x: 2.55, y: 1.45, z: 3.25, w: 1.3, d: 1.4, h: 0.08 }),
      Beacon(k, 3.1, 2.1, 3.33),
      // lift rams, tilt ram with bell crank, bucket, near arm
      Ram(k, [4.05, 1.05], [5.2, 1.45], 1.75, 0.55, 0.2, 0.09),
      Ram(k, [4.1, 2.25], [5.25, 2.2], 2.1, 0.55, 0.22, 0.1),
      Bar(k, [5.25, 2.2], [5.55, 1.45], 2.0, 0.2, 0.22),
      Bar(k, [5.55, 1.45], [5.98, 1.5], 2.05, 0.12, 0.14),
      Solid(k, bucket, 0.95, 3.25),
      ...steps(1.1, 3.1, 0.25).map((y) => Path(k, [[7.0, y, 0.25], [7.12, y + 0.06, 0.24], [7.0, y + 0.12, 0.25]], 1)),
      Ram(k, [4.05, 1.05], [5.2, 1.45], 2.45, 0.55, 0.2, 0.09),
      Solid(k, arm, 2.62, 2.82),
      Tyre(k, 1.5, 2.95, 0.78, 0.6, { chevron: true }),
      Tyre(k, 4.95, 2.95, 0.78, 0.6, { chevron: true }),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Asphalt paver
// ---------------------------------------------------------------------------------------------------------------
const paver: ArtDef = {
  label: "Illustration of a tracked asphalt paver for road construction: front hopper with push rollers, operator platform under a canopy, spreading auger and a heated screed laying a fresh mat.",
  u: 20,
  build: (k) => {
    const c = k;
    const post = (x: number, y: number) => L(k, [x, y, 1.55], [x, y, 3.0], 2);
    return keyed([
      Ground({ ...c, w: 9.6, d: 4.6, thick: 0.35 }),
      // the fresh mat behind the screed
      <polygon key="mat" points={k.iso.poly([0.3, 0.45, 0.02], [2.6, 0.45, 0.02], [2.6, 4.15, 0.02], [0.3, 4.15, 0.02])} fill={k.t.side} stroke={k.t.line} strokeWidth={1} />,
      ...steps(0.6, 2.4, 0.3).map((x) => L(k, [x, 0.45, 0.02], [x, 4.15, 0.02], 0.5)),
      Crawler(k, 3.6, 7.4, 0.95, 2.95, 0.5, 0.62),
      // screed and its walkway, auger in front of it
      Box({ ...c, x: 2.6, y: 0.4, z: 0.1, w: 0.9, d: 3.8, h: 0.55 }),
      Box({ ...c, x: 2.3, y: 0.4, z: 0.65, w: 0.45, d: 3.8, h: 0.06 }),
      railing(k, 2.35, 2.7, 0.45, 4.15, 0.71, 0.6, 1.2),
      PolyY(k, [[2.6, 0.1], [3.5, 0.1], [3.5, 0.75], [2.6, 0.75]], 4.25, k.t.top),
      Cyl(k, [3.75, 0.5, 0.3], "y", 3.6, 0.18, { children: <>{Helix(k, "x", 0, 1, () => [3.75, 0.5, 0.3], () => 0.18, 0)}</> }),
      ...steps(0.8, 3.9, 0.2).map((y) => L(k, [3.75 + 0.18 * 0.7, y, 0.3 + 0.18 * 0.7], [3.75 + 0.18 * 0.7, y + 0.1, 0.3 - 0.18 * 0.2], 0.8)),
      // tractor body, engine, operator stand and canopy
      Box({ ...c, x: 3.4, y: 1.0, z: 0.62, w: 3.1, d: 2.6, h: 0.9 }),
      Box({ ...c, x: 4.6, y: 1.2, z: 1.52, w: 1.7, d: 2.2, h: 0.45 }),
      ...steps(4.8, 6.1, 0.18).map((x) => L(k, [x, 3.4, 1.6], [x, 3.4, 1.9], 0.8)),
      Cyl(k, [5.0, 1.6, 1.97], "z", 0.6, 0.07),
      Box({ ...c, x: 3.5, y: 1.2, z: 1.52, w: 0.4, d: 0.5, h: 0.5 }),
      Box({ ...c, x: 3.5, y: 2.9, z: 1.52, w: 0.4, d: 0.5, h: 0.5 }),
      Box({ ...c, x: 4.0, y: 1.4, z: 1.52, w: 0.4, d: 0.4, h: 0.45 }),
      Box({ ...c, x: 4.0, y: 2.8, z: 1.52, w: 0.4, d: 0.4, h: 0.45 }),
      post(3.5, 1.05),
      post(4.5, 1.05),
      post(3.5, 3.55),
      Box({ ...c, x: 3.3, y: 0.9, z: 3.0, w: 1.45, d: 2.8, h: 0.08 }),
      post(4.5, 3.55),
      Beacon(k, 4.0, 2.0, 3.08),
      // hopper: floor, wings, front apron and push rollers
      Box({ ...c, x: 6.5, y: 0.75, z: 0.62, w: 1.6, d: 3.1, h: 0.08 }),
      Box({ ...c, x: 6.5, y: 0.55, z: 0.62, w: 1.6, d: 0.12, h: 0.85 }),
      Path(k, [[6.6, 1.2, 0.7], [7.0, 1.7, 1.05], [7.5, 2.3, 1.15], [7.9, 2.9, 0.9], [8.0, 3.2, 0.72]], 1),
      Box({ ...c, x: 8.1, y: 0.6, z: 0.5, w: 0.12, d: 3.4, h: 0.85 }),
      ...[1.0, 3.6].map((y) => Cyl(k, [8.3, y - 0.25, 0.42], "y", 0.4, 0.17)),
      Box({ ...c, x: 6.5, y: 3.75, z: 0.62, w: 1.6, d: 0.12, h: 0.85 }),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Scissor lifts
// ---------------------------------------------------------------------------------------------------------------
type ScissorOpts = { len: number; wid: number; stages: number; stageH: number; r: number; rt?: boolean; crawler?: boolean; battery?: boolean; ext?: number };

function scissor(k: Kit, o: ScissorOpts) {
  const c = k;
  const x0 = 1.0;
  const x1 = x0 + o.len;
  const y0 = 1.3;
  const y1 = y0 + o.wid;
  const zc = o.crawler ? 0.5 : o.rt ? o.r * 1.1 : o.r * 0.6;
  const ch = o.rt ? 0.6 : Math.max(0.3, o.wid * 0.38);
  const z0 = zc + ch;
  const inset = o.len * 0.12;
  const xa = x0 + inset;
  const xb = x1 - inset;
  const h = o.stageH;
  const top = z0 + o.stages * h;
  const deck = top + 0.18;
  const sc = Math.min(1, o.wid / 1.0);
  const tb = 0.17 * sc;
  const yB = y0 + 0.12;
  const yF = y1 - 0.18;
  const arms = (y: number) => Array.from({ length: o.stages }, (_, i) => [Bar(k, [xa, z0 + i * h], [xb, z0 + (i + 1) * h], y, tb, 0.12), Bar(k, [xb, z0 + i * h], [xa, z0 + (i + 1) * h], y, tb, 0.12)]).flat();
  const wheelsX = [x0 + o.len * 0.18, x1 - o.len * 0.18];
  const tyreW = o.rt ? 0.35 : 0.18;
  const wheel = (x: number, y: number) => Tyre(k, x, y, o.r, tyreW, { chevron: o.rt, nuts: 5 });
  const jacks = o.rt ? [x0 + 0.15, x1 - 0.15] : [];
  const ext = o.ext ?? 0;
  return keyed([
    ...(o.crawler ? [Crawler(k, x0 - 0.05, x1 + 0.05, y0 - 0.15, y1 - 0.25, 0.4, 0.5)] : wheelsX.map((x) => wheel(x, y0 - tyreW))),
    ...jacks.map((x) => outrigger(k, x, y0, 0.25, -1, zc + 0.15, 0.2)),
    Box({ ...c, x: x0, y: y0, z: zc, w: o.len, d: o.wid, h: ch }),
    ...(o.rt
      ? [FaceY(k, x0 + 0.3, y1, zc + 0.1, 1.1, ch - 0.2), ...steps(zc + 0.18, zc + ch - 0.15, 0.08).map((z) => L(k, [x0 + 0.35, y1, z], [x0 + 1.35, y1, z], 0.7)), Cyl(k, [x0 + 0.5, y0 + 0.3, z0], "z", 0.45, 0.06)]
      : [FaceY(k, x0 + 0.2, y1, zc + 0.08, o.len * 0.4, ch - 0.16), ...steps(zc + 0.14, zc + ch - 0.12, 0.05).map((z) => L(k, [x0 + 0.26, y1, z], [x0 + 0.14 + o.len * 0.4, y1, z], 0.6))]),
    ...(o.battery ? [FaceY(k, x1 - 0.2 - o.len * 0.32, y1, zc + 0.06, o.len * 0.32, ch - 0.12), ...steps(x1 - 0.12 - o.len * 0.32, x1 - 0.3, 0.14).map((x) => L(k, [x, y1, zc + 0.12], [x, y1, zc + ch - 0.12], 0.7)), FaceY(k, x1 - 0.42, y1, zc + ch - 0.16, 0.12, 0.08, k.t.live, 0.6)] : []),
    FaceX(k, x1, y0 + 0.15, zc + 0.08, Math.min(0.5, o.wid * 0.4), ch - 0.16),
    ...arms(yB),
    Ram(k, [xa + 0.4 * sc, z0 + 0.1], [xb - 0.5 * sc, z0 + h * 1.4], (yB + yF) / 2, 0.55, 0.2 * sc, 0.08 * sc),
    ...Array.from({ length: o.stages + 1 }, (_, i) => [L(k, [xa, yB + 0.12, z0 + i * h], [xa, yF, z0 + i * h], 1.6), L(k, [xb, yB + 0.12, z0 + i * h], [xb, yF, z0 + i * h], 1.6)]).flat(),
    ...arms(yF),
    ...Array.from({ length: o.stages }, (_, i) => Disc(k, [(xa + xb) / 2, yF + 0.13, z0 + (i + 0.5) * h], 0.06 * sc + 0.02, "y")),
    Box({ ...c, x: x0 - 0.1, y: y0 - 0.05, z: top, w: o.len + 0.2, d: o.wid + 0.1, h: 0.18 }),
    ...(ext ? [Box({ ...c, x: x1 + 0.1, y: y0, z: top + 0.02, w: ext, d: o.wid, h: 0.14 }), railing(k, x1 + 0.15, x1 + 0.1 + ext - 0.05, y0 + 0.05, y1 - 0.05, top + 0.16, 1.05, 0.8)] : []),
    railing(k, x0 - 0.05, x1 + 0.05, y0, y1, deck, 1.05, 0.8),
    Box({ ...c, x: x0 + 0.05, y: y1 - 0.35, z: deck + 0.62, w: 0.26, d: 0.28, h: 0.34 }),
    Disc(k, [x0 + 0.18, y1 - 0.07, deck + 0.85], 0.05, "y", k.t.live, 0.6),
    ...(o.crawler ? [] : wheelsX.map((x) => wheel(x, y1))),
    ...jacks.map((x) => outrigger(k, x, y1, 0.25, 1, zc + 0.15, 0.2)),
    ...(o.len > 2 ? [Beacon(k, x1 - 0.3, y0 + 0.2, zc + ch)] : []),
  ]);
}

const scissorDef = (label: string, u: number, o: ScissorOpts, gw: number, gd: number): ArtDef => ({
  label,
  u,
  build: (k) => keyed([Ground({ ...k, w: gw, d: gd, thick: 0.3 }), scissor(k, o)]),
});

const microScissor = scissorDef("Illustration of a micro scissor lift: a narrow push-around chassis on small wheels, a two-stage scissor stack and a compact railed platform.", 34, { len: 1.35, wid: 0.75, stages: 2, stageH: 0.75, r: 0.12 }, 3.4, 3.2);
const lithiumScissor = scissorDef("Illustration of a lithium-battery scissor lift: slab chassis with the battery bay and charge lamp, scissor stack with its lift cylinder, and a railed platform with an extension deck.", 21, { len: 2.45, wid: 1.0, stages: 4, stageH: 0.85, r: 0.22, battery: true, ext: 0.9 }, 6.4, 4.0);
const heavyScissor = scissorDef("Illustration of a heavy-duty scissor lift: a long, wide chassis, a five-stage scissor stack and a large railed platform with an extension deck.", 17, { len: 3.6, wid: 1.55, stages: 5, stageH: 0.9, r: 0.28, ext: 1.2 }, 7.8, 4.6);
const rtScissor = scissorDef("Illustration of a rough-terrain scissor lift: diesel chassis on lugged off-road tyres, levelling outriggers, scissor stack and a wide platform with an extension deck.", 17, { len: 3.4, wid: 1.6, stages: 4, stageH: 1.0, r: 0.45, rt: true, ext: 1.2 }, 7.6, 4.8);
const crawlerScissor = scissorDef("Illustration of a crawler scissor lift: rubber track undercarriage, chassis, scissor stack with its lift cylinder and a railed platform.", 21, { len: 2.4, wid: 1.2, stages: 4, stageH: 0.85, r: 0.2, crawler: true }, 5.6, 4.2);

// ---------------------------------------------------------------------------------------------------------------
// Boom lifts
// ---------------------------------------------------------------------------------------------------------------

/** Turntable carriage shared by the boom lifts: chassis, tyres (or not), turntable and the counterweighted house. */
function boomBase(k: Kit, o: { r: number; rt: boolean; diesel: boolean; x0: number; x1: number }, inner: ReactNode[], tail: ReactNode[] = []) {
  const c = k;
  const y0 = 1.3;
  const y1 = 2.9;
  const zc = o.r * 0.85;
  const wheels = [o.x0 + 0.55, o.x1 - 0.55];
  const tw = o.rt ? 0.4 : 0.28;
  const zt = zc + 0.45;
  return keyed([
    ...wheels.map((x) => Tyre(k, x, y0 - tw, o.r, tw, { chevron: o.rt, nuts: 6 })),
    Box({ ...c, x: o.x0, y: y0, z: zc - 0.1, w: o.x1 - o.x0, d: y1 - y0, h: 0.45 }),
    Cyl(k, [(o.x0 + o.x1) / 2, (y0 + y1) / 2, zt], "z", 0.12, 0.65),
    Solid(k, [[o.x0 - 0.1, zt + 0.12], [o.x0 + 1.8, zt + 0.12], [o.x0 + 1.8, zt + 1.0], [o.x0 + 0.15, zt + 1.0], [o.x0 - 0.1, zt + 0.8]], y0 + 0.1, y1 - 0.1),
    ...(o.diesel
      ? [...steps(o.x0 + 0.15, o.x0 + 1.4, 0.13).map((x) => L(k, [x, y1 - 0.1, zt + 0.3], [x, y1 - 0.1, zt + 0.8], 0.8)), Cyl(k, [o.x0 + 0.4, y0 + 0.4, zt + 1.0], "z", 0.35, 0.06)]
      : [FaceY(k, o.x0 + 0.15, y1 - 0.1, zt + 0.25, 1.2, 0.6), L(k, [o.x0 + 0.75, y1 - 0.1, zt + 0.25], [o.x0 + 0.75, y1 - 0.1, zt + 0.85], 0.9), FaceY(k, o.x0 + 1.25, y1 - 0.1, zt + 0.72, 0.08, 0.06, k.t.live, 0.6)]),
    ...inner,
    ...wheels.map((x) => Tyre(k, x, y1, o.r, tw, { chevron: o.rt, nuts: 6 })),
    ...tail,
  ]);
}

function articulatingBoom(k: Kit, diesel: boolean) {
  const r = diesel ? 0.5 : 0.33;
  const zc = r * 0.85;
  const zt = zc + 0.57;
  const yc = 2.1;
  const p0: XZ = [2.55, zt + 0.6];
  const p1: XZ = [4.0, zt + 2.7];
  const main = teleBoom(k, [3.75, zt + 2.85], rad(52), [2.8, 2.4], 0.34, yc - 0.17, yc + 0.17);
  const jibEnd = toward(main.tip, rad(-15), 1.2);
  return boomBase(k, { r, rt: diesel, diesel, x0: 0.9, x1: 3.9 }, [
    Beam(k, p0, p1, 0.3, yc - 0.32, yc - 0.12),
    Box({ ...k, x: p1[0] - 0.2, y: yc - 0.35, z: p1[1] - 0.25, w: 0.4, d: 0.7, h: 0.55 }),
    Ram(k, [2.95, zt + 0.25], [3.6, zt + 1.9], yc + 0.15, 0.55, 0.18, 0.08),
    Beam(k, [p0[0] + 0.1, p0[1] - 0.25], [p1[0] + 0.1, p1[1] - 0.25], 0.26, yc + 0.12, yc + 0.32),
    ...main.nodes,
    Ram(k, [3.95, zt + 2.6], toward([3.75, zt + 2.85], rad(52), 1.6), yc + 0.2, 0.55, 0.16, 0.07),
    Beam(k, main.tip, jibEnd, 0.2, yc - 0.1, yc + 0.1),
    basket(k, jibEnd[0] - 0.05, yc - 0.8, jibEnd[1] - 0.95, 0.85, 1.6, 1.05),
    Box({ ...k, x: jibEnd[0] + 0.55, y: yc + 0.4, z: jibEnd[1] - 0.25, w: 0.18, d: 0.32, h: 0.28 }),
  ]);
}

const dieselArticulating: ArtDef = {
  label: "Illustration of a diesel articulating boom lift: four-wheel-drive chassis on lugged tyres, engine house with exhaust, riser links, telescopic upper boom, jib and work platform.",
  u: 19,
  build: (k) => keyed([Ground({ ...k, w: 8.4, d: 4.2, thick: 0.3 }), articulatingBoom(k, true)]),
};

const electricArticulating: ArtDef = {
  label: "Illustration of an electric articulating boom lift: compact chassis on solid tyres, battery house with charge lamp, riser links, telescopic upper boom, jib and work platform.",
  u: 19,
  build: (k) => keyed([Ground({ ...k, w: 8.0, d: 4.2, thick: 0.3 }), articulatingBoom(k, false)]),
};

const rtBoom: ArtDef = {
  label: "Illustration of a rough-terrain telescopic boom lift: diesel chassis on large lugged tyres, counterweighted turntable, a long straight telescopic boom on its lift ram, jib and work platform.",
  u: 14,
  build: (k) => {
    const yc = 2.1;
    const zt = 0.6 * 0.85 + 0.57;
    const boom = teleBoom(k, [1.2, zt + 0.95], rad(40), [3.6, 3.2, 3.0], 0.42, yc - 0.22, yc + 0.22);
    const jibEnd = toward(boom.tip, rad(-10), 1.3);
    return keyed([
      Ground({ ...k, w: 12.4, d: 4.2, thick: 0.3 }),
      boomBase(k, { r: 0.6, rt: true, diesel: true, x0: 0.6, x1: 4.6 }, [
        Box({ ...k, x: 0.9, y: yc - 0.35, z: zt + 0.5, w: 0.6, d: 0.7, h: 0.6 }),
        ...boom.nodes,
        Ram(k, [2.6, zt + 0.5], toward([1.2, zt + 0.95], rad(40), 2.4), yc + 0.25, 0.55, 0.26, 0.11),
        Beam(k, boom.tip, jibEnd, 0.22, yc - 0.1, yc + 0.1),
        basket(k, jibEnd[0] - 0.05, yc - 0.9, jibEnd[1] - 0.95, 0.9, 1.8, 1.05),
      ]),
    ]);
  },
};

const spiderLift: ArtDef = {
  label: "Illustration of a spider lift: compact tracked base with four outriggers splayed onto pads, a slim telescopic boom, jib and a work platform.",
  u: 21,
  build: (k) => {
    const c = k;
    const yc = 2.0;
    const legs: [V3, V3, V3][] = [
      [[1.5, 1.55, 0.62], [0.55, 0.45, 1.05], [0.25, 0.15, 0.08]],
      [[3.1, 1.55, 0.62], [4.05, 0.45, 1.05], [4.35, 0.15, 0.08]],
      [[1.5, 2.45, 0.62], [0.55, 3.55, 1.05], [0.25, 3.85, 0.08]],
      [[3.1, 2.45, 0.62], [4.05, 3.55, 1.05], [4.35, 3.85, 0.08]],
    ];
    const leg = ([a, b, d]: [V3, V3, V3]) => keyed([Path(k, [a, b, d], 3.4), Path(k, [a, b, d], 1.4, { stroke: k.t.top }), Disc(k, [d[0], d[1], 0.03], 0.18, "z")]);
    const boom = teleBoom(k, [2.0, 1.55], rad(68), [2.6, 2.4, 2.2], 0.28, yc - 0.14, yc + 0.14);
    const jibEnd = toward(boom.tip, rad(10), 1.0);
    return keyed([
      Ground({ ...c, w: 6.6, d: 4.2, thick: 0.3 }),
      leg(legs[0]),
      leg(legs[1]),
      Crawler(k, 1.45, 3.15, 1.5, 2.25, 0.25, 0.32),
      Box({ ...c, x: 1.4, y: 1.5, z: 0.32, w: 1.8, d: 1.0, h: 0.4 }),
      Cyl(k, [2.3, yc, 0.72], "z", 0.1, 0.42),
      Box({ ...c, x: 1.55, y: 1.65, z: 0.82, w: 0.9, d: 0.7, h: 0.6 }),
      ...steps(1.65, 2.35, 0.1).map((x) => L(k, [x, 2.35, 0.95], [x, 2.35, 1.3], 0.7)),
      ...boom.nodes,
      Ram(k, [2.5, 0.95], toward([2.0, 1.55], rad(68), 1.6), yc + 0.17, 0.55, 0.15, 0.07),
      Beam(k, boom.tip, jibEnd, 0.16, yc - 0.08, yc + 0.08),
      basket(k, jibEnd[0] - 0.05, yc - 0.6, jibEnd[1] - 0.95, 0.7, 1.2, 1.0),
      leg(legs[2]),
      leg(legs[3]),
    ]);
  },
};

export const EARTHMOVING_ART: Record<string, ArtDef> = {
  bulldozer,
  "dump-truck": dumpTruck,
  "motor-grader": motorGrader,
  compactor,
  "wheel-loader": wheelLoader,
  "asphalt-paver": paver,
  "scissor-micro": microScissor,
  "scissor-lithium": lithiumScissor,
  "scissor-heavy": heavyScissor,
  "scissor-rough-terrain": rtScissor,
  "scissor-crawler": crawlerScissor,
  "boom-articulating-diesel": dieselArticulating,
  "boom-articulating-electric": electricArticulating,
  "boom-telescopic-rt": rtBoom,
  "spider-lift": spiderLift,
};

