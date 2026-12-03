// Generator sets by configuration (2026 profile: open-type, soundproof canopy, containerised, portable), diesel and gas.
// The canopy sets live in scenes.tsx; this file draws the other three, each with a diesel and a gas version that differ
// where the real machines do (fuel tank base and filler versus gas train, regulator and supply pipe or bottle).
import { Box, Ground } from "@/components/art/iso-kit";
import { Band, Cyl, Disc, FaceX, FaceY, L, Path, PolyX, type Kit } from "./kit";
import { keyed, steps } from "./parts";
import type { ArtDef } from "./scenes";

/** Gas train on the ground: supply pipe, isolating valve wheel, regulator dome and flexible connection. */
function gasTrain(k: Kit, x: number, y0: number, y1: number, z: number, toX: number) {
  const c = k;
  return keyed([
    L(k, [x, y0, 0.05], [x, y0, z], 2.4),
    L(k, [x, y0, z], [x, y1, z], 2.4),
    Disc(k, [x, (y0 + y1) / 2 - 0.35, z], 0.16, "y"),
    L(k, [x, (y0 + y1) / 2 - 0.35, z], [x, (y0 + y1) / 2 - 0.35, z + 0.22], 1.4),
    Box({ ...c, x: x - 0.12, y: (y0 + y1) / 2 + 0.05, z: z - 0.12, w: 0.24, d: 0.24, h: 0.24 }),
    Cyl(k, [x, (y0 + y1) / 2 + 0.17, z + 0.12], "z", 0.08, 0.16, { r2: 0.1 }),
    Box({ ...c, x: x - 0.1, y: y1 - 0.4, z: z - 0.1, w: 0.2, d: 0.18, h: 0.2 }),
    Path(k, [[x, y1, z], [x + (toX - x) * 0.5, y1 + 0.12, z + 0.05], [toX, y1, z]], 2),
  ]);
}

/** Open-type set along y: base frame or tank, alternator with control panel, engine, radiator facing the viewer. */
function openSet(k: Kit, x: number, y: number, opts: { gas?: boolean }) {
  const c = k;
  const W = 1.4;
  const len = 3.8;
  const baseH = opts.gas ? 0.22 : 0.42;
  const zb = baseH;
  const ax = x + W / 2;
  return keyed([
    // base: a fuel-tank base for diesel (filler, gauge), a plain skid for gas
    Box({ ...c, x, y, w: W, d: len, h: baseH }),
    ...(opts.gas ? [] : [Cyl(k, [x + W - 0.25, y + 0.35, baseH], "z", 0.08, 0.09), FaceX(k, x + W, y + 0.7, 0.12, 0.3, 0.18)]),
    ...[0.3, 3.3].map((d) => FaceX(k, x + W, y + d, 0.04, 0.22, baseH - 0.08, k.t.side, 0.8)),
    // anti-vibration mounts
    ...[0.4, 1.5, 2.6].map((d) => Box({ ...c, x: x + W - 0.32, y: y + d, z: zb, w: 0.18, d: 0.18, h: 0.12 })),
    // alternator and its terminal box / control panel
    Cyl(k, [ax, y + 0.15, zb + 0.6], "y", 1.05, 0.52, {
      children: <>{[0.35, 0.75].map((d) => <g key={d}>{Band(k, [ax, y + 0.15 + d, zb + 0.6], 0.52, "y", 0.9)}</g>)}</>,
    }),
    ...steps(-0.3, 0.3, 0.12).map((dz) => L(k, [ax + 0.45, y + 1.2, zb + 0.6 + dz], [ax + 0.5, y + 1.2, zb + 0.6 + dz], 0.8)),
    Box({ ...c, x: x + 0.3, y: y + 0.3, z: zb + 1.12, w: 0.8, d: 0.65, h: 0.55 }),
    FaceX(k, x + 1.1, y + 0.36, zb + 1.2, 0.53, 0.4),
    FaceX(k, x + 1.1, y + 0.44, zb + 1.44, 0.14, 0.1, k.t.live),
    FaceX(k, x + 1.1, y + 0.66, zb + 1.44, 0.14, 0.1),
    ...[0.44, 0.6, 0.76].map((d) => Disc(k, [x + 1.1, y + d, zb + 1.28], 0.035, "x", k.t.line, 0.5)),
    // flywheel housing, then the engine block with ribs, head and rocker cover
    Cyl(k, [ax, y + 1.2, zb + 0.6], "y", 0.22, 0.5),
    Box({ ...c, x: x + 0.25, y: y + 1.42, z: zb + 0.12, w: 0.9, d: 1.5, h: 0.8 }),
    ...steps(1.6, 2.75, 0.23).map((d) => L(k, [x + 1.15, y + d, zb + 0.2], [x + 1.15, y + d, zb + 0.84], 0.8)),
    Box({ ...c, x: x + 0.35, y: y + 1.5, z: zb + 0.92, w: 0.7, d: 1.34, h: 0.18 }),
    Box({ ...c, x: x + 0.45, y: y + 1.58, z: zb + 1.1, w: 0.5, d: 1.18, h: 0.12 }),
    ...steps(1.72, 2.62, 0.3).map((d) => Disc(k, [x + 0.7, y + d, zb + 1.22], 0.05, "z", k.t.side, 0.7)),
    // oil filter, then (diesel) injector pump or (gas) ignition coils on the near side
    Cyl(k, [x + 1.15, y + 2.55, zb + 0.3], "x", 0.12, 0.09),
    ...(opts.gas
      ? steps(1.7, 2.6, 0.3).map((d) => Box({ ...c, x: x + 1.05, y: y + d, z: zb + 1.0, w: 0.1, d: 0.12, h: 0.18 }))
      : [Box({ ...c, x: x + 1.15, y: y + 1.65, z: zb + 0.45, w: 0.14, d: 0.6, h: 0.3 }), ...steps(1.72, 2.12, 0.13).map((d) => L(k, [x + 1.29, y + d, zb + 0.75], [x + 1.12, y + d, zb + 0.98], 0.8))]),
    // air filter and turbo with the exhaust outlet
    Cyl(k, [x + 0.35, y + 1.55, zb + 1.35], "y", 0.55, 0.2, { children: <>{Band(k, [x + 0.35, y + 1.8, zb + 1.35], 0.2, "y", 0.8)}</> }),
    Path(k, [[x + 0.35, y + 2.1, zb + 1.35], [x + 0.6, y + 2.3, zb + 1.25]], 2.4),
    Cyl(k, [x + 0.62, y + 2.15, zb + 1.22], "y", 0.25, 0.14),
    Cyl(k, [x + 0.62, y + 2.27, zb + 1.36], "z", 0.45, 0.09),
    // radiator with fan guard, core fins and hoses
    Box({ ...c, x: x - 0.02, y: y + 3.15, z: zb, w: W + 0.04, d: 0.42, h: 1.55 }),
    FaceY(k, x + 0.12, y + 3.57, zb + 0.12, W - 0.24, 1.25),
    ...steps(zb + 0.22, zb + 1.3, 0.09).map((z) => L(k, [x + 0.16, y + 3.57, z], [x + W - 0.16, y + 3.57, z], 0.7)),
    Cyl(k, [x + W - 0.1, y + 3.3, zb + 1.55], "z", 0.12, 0.07),
    Path(k, [[x + 1.15, y + 2.85, zb + 0.95], [x + 1.18, y + 3.1, zb + 1.2]], 2.2),
    ...(opts.gas ? [gasTrain(k, x + W + 0.55, y + 0.4, y + 2.2, 0.55, x + 1.18)] : []),
  ]);
}

const openDiesel: ArtDef = {
  label: "Illustration of an open-type diesel generator: alternator with control panel, diesel engine with injector pump and turbo, radiator, all on a fuel-tank base.",
  u: 28,
  build: (k) => keyed([Ground({ ...k, w: 3.4, d: 5.0, thick: 0.3 }), openSet(k, 1.0, 0.6, {})]),
};

const openGas: ArtDef = {
  label: "Illustration of an open-type gas generator on a skid: alternator with control panel, gas engine with ignition coils and radiator, fed by a gas train with valve and regulator.",
  u: 28,
  build: (k) => keyed([Ground({ ...k, w: 4.2, d: 5.0, thick: 0.3 }), openSet(k, 0.8, 0.6, { gas: true })]),
};

/** 20 ft container genset along y: corrugated walls, doors at the front end, louvres, control door, roof stacks. */
function containerSet(k: Kit, x: number, y: number, opts: { gas?: boolean }) {
  const c = k;
  const W = 2.44;
  const D = 6.06;
  const H = 2.6;
  const right = x + W;
  const front = y + D;
  return keyed([
    Box({ ...c, x, y, w: W, d: D, h: H }),
    // corrugation on the long side and the front doors
    ...steps(y + 0.15, y + D - 0.15, 0.22).map((yy) => L(k, [right, yy, 0.1], [right, yy, H - 0.1], 0.6)),
    FaceX(k, right, y + 0.05, 0.05, D - 0.1, 0.15, k.t.side, 0.8),
    FaceX(k, right, y + 0.05, H - 0.2, D - 0.1, 0.15, k.t.side, 0.8),
    // louvred intake panels and the control-room door with its running lamp
    ...[0.6, 4.0].flatMap((d) => [FaceX(k, right, y + d, 0.55, 1.3, 1.4), ...steps(0.68, 1.85, 0.12).map((z) => L(k, [right, y + d + 0.08, z], [right, y + d + 1.22, z], 0.8))]),
    FaceX(k, right, y + 2.3, 0.2, 0.95, 2.05),
    L(k, [right, y + 2.45, 1.15], [right, y + 2.45, 1.35], 1.6),
    FaceX(k, right, y + 3.4, 1.2, 0.4, 0.3),
    FaceX(k, right, y + 3.47, 1.29, 0.12, 0.12, k.t.live),
    // front: twin doors with locking bars, radiator outlet louvres
    FaceY(k, x + 0.1, front, 0.1, W / 2 - 0.12, H - 0.2),
    FaceY(k, x + W / 2 + 0.02, front, 0.1, W / 2 - 0.12, H - 0.2),
    ...[0.35, 0.75, 1.65, 2.05].map((dx) => L(k, [x + dx, front, 0.15], [x + dx, front, H - 0.15], 1.3)),
    ...[0.75, 1.65].map((dx) => L(k, [x + dx - 0.12, front, 1.2], [x + dx + 0.04, front, 1.2], 1.6)),
    ...steps(1.6, 2.3, 0.1).map((z) => L(k, [x + 0.2, front, z], [x + W - 0.2, front, z], 0.7)),
    // corner castings
    ...[[right - 0.05, front - 0.18, 0], [right - 0.05, front - 0.18, H - 0.15]].map(([xx, yy, z]) => FaceX(k, xx + 0.05, yy, z + 0.02, 0.16, 0.12, k.t.top, 0.8)),
    // roof: exhaust silencers and stacks, radiator discharge hood
    ...[1.0, 2.0].map((d) => Cyl(k, [x + 0.7, y + d, H], "z", 0.75, 0.14)),
    ...[1.0, 2.0].map((d) => L(k, [x + 0.55, y + d, H + 0.82], [x + 0.9, y + d, H + 0.7], 1.4)),
    Box({ ...c, x: x + 0.4, y: y + 4.6, z: H, w: 1.6, d: 1.2, h: 0.35 }),
    ...steps(x + 0.55, x + 1.85, 0.16).map((xx) => L(k, [xx, y + 4.65, H + 0.35], [xx, y + 5.75, H + 0.35], 0.7)),
    ...(opts.gas
      ? [gasTrain(k, right + 0.7, y + 0.3, y + 1.7, 0.6, right)]
      : [Box({ ...c, x: right, y: y + 5.3, z: 0.45, w: 0.08, d: 0.3, h: 0.3 }), Disc(k, [right + 0.08, y + 5.45, 0.6], 0.08, "x")]),
  ]);
}

const containerDiesel: ArtDef = {
  label: "Illustration of a containerised diesel generator: a 20 ft container with louvred intakes, a control-room door with its running lamp, roof exhaust stacks and a fuel fill point.",
  u: 20,
  build: (k) => keyed([Ground({ ...k, w: 4.6, d: 7.6, thick: 0.35 }), containerSet(k, 0.9, 0.8, {})]),
};

const containerGas: ArtDef = {
  label: "Illustration of a containerised gas generator: a 20 ft container with louvred intakes, a control-room door with its running lamp, roof exhaust stacks and a gas supply train with valve and regulator.",
  u: 20,
  build: (k) => keyed([Ground({ ...k, w: 5.2, d: 7.6, thick: 0.35 }), containerSet(k, 0.9, 0.8, { gas: true })]),
};

/** Portable set: tubular frame on two wheels with a handle, fuel tank on top, engine, alternator and socket panel. */
function portableSet(k: Kit, x: number, y: number, opts: { gas?: boolean }) {
  const c = k;
  const W = 0.62;
  const D = 0.95;
  const H = 0.62;
  const tube = (pts: [number, number, number][]) => Path(k, pts, 2.6);
  return keyed([
    // far side of the frame and wheel
    tube([[x, y, 0.12], [x, y, H], [x, y + D, H], [x, y + D, 0.04], [x, y + 0.2, 0.04]]),
    Cyl(k, [x - 0.07, y + 0.12, 0.13], "x", 0.12, 0.13),
    // engine: crankcase, cylinder with fins, recoil starter, muffler
    Box({ ...c, x: x + 0.08, y: y + 0.08, z: 0.1, w: 0.45, d: 0.42, h: 0.3 }),
    Box({ ...c, x: x + 0.14, y: y + 0.18, z: 0.4, w: 0.3, d: 0.22, h: 0.12 }),
    ...steps(0.44, 0.5, 0.03).map((z) => L(k, [x + 0.44, y + 0.18, z], [x + 0.44, y + 0.4, z], 0.6)),
    Cyl(k, [x + 0.53, y + 0.3, 0.42], "x", 0.05, 0.08),
    L(k, [x + 0.58, y + 0.3, 0.42], [x + 0.6, y + 0.3, 0.42], 2.4),
    Cyl(k, [x + 0.1, y + 0.02, 0.4], "x", 0.3, 0.07),
    // alternator and control panel facing out
    Cyl(k, [x + W / 2, y + 0.52, 0.27], "y", 0.36, 0.17),
    Box({ ...c, x: x + 0.1, y: y + 0.55, z: 0.1, w: 0.44, d: 0.32, h: 0.02 }),
    PolyX(k, [[y + 0.56, 0.16], [y + 0.88, 0.16], [y + 0.88, 0.44], [y + 0.56, 0.44]], x + W, k.t.top, 1),
    ...[y + 0.64, y + 0.8].map((yy) => Disc(k, [x + W, yy, 0.25], 0.04, "x", k.t.side, 0.8)),
    Disc(k, [x + W, y + 0.64, 0.37], 0.025, "x", k.t.live, 0.6),
    // fuel tank with cap and gauge (diesel) or a bare top (gas)
    Box({ ...c, x: x + 0.05, y: y + 0.08, z: H - 0.06, w: W - 0.1, d: D - 0.16, h: 0.16 }),
    ...(opts.gas ? [] : [Cyl(k, [x + 0.3, y + 0.3, H + 0.1], "z", 0.04, 0.05), Disc(k, [x + 0.3, y + 0.62, H + 0.1], 0.04, "z", k.t.side, 0.7)]),
    // near side of the frame, wheel and handle
    tube([[x + W, y, 0.12], [x + W, y, H], [x + W, y + D, H], [x + W, y + D, 0.04], [x + W, y + 0.2, 0.04]]),
    tube([[x, y + D, H], [x + W, y + D, H]]),
    tube([[x, y, H], [x + W, y, H]]),
    tube([[x, y + D, 0.04], [x + W, y + D, 0.04]]),
    ...[x + 0.04, x + W - 0.04].map((xx) => Box({ ...c, x: xx - 0.04, y: y + D - 0.1, z: 0, w: 0.08, d: 0.08, h: 0.04 })),
    Path(k, [[x + 0.1, y + D, H], [x + 0.1, y + D + 0.2, H + 0.06], [x + W - 0.1, y + D + 0.2, H + 0.06], [x + W - 0.1, y + D, H]], 2.2),
    Cyl(k, [x + W - 0.05, y + 0.12, 0.13], "x", 0.12, 0.13, { children: <>{Disc(k, [x + W + 0.07, y + 0.12, 0.13], 0.05, "x", k.t.side, 0.7)}</> }),
    ...(opts.gas
      ? [
          Cyl(k, [x + W + 0.45, y + 0.55, 0.0], "z", 0.48, 0.15, { children: <>{Band(k, [x + W + 0.45, y + 0.55, 0.12], 0.15, "z", 0.8)}</> }),
          Cyl(k, [x + W + 0.45, y + 0.55, 0.48], "z", 0.08, 0.15, { r2: 0.06 }),
          Path(k, [[x + W + 0.45, y + 0.55, 0.6], [x + W + 0.2, y + 0.5, 0.65], [x + W - 0.02, y + 0.42, 0.4]], 1.3),
        ]
      : []),
  ]);
}

const portableDiesel: ArtDef = {
  label: "Illustration of a portable diesel generator: tubular frame with a carry handle and wheels, fuel tank with cap and gauge, air-cooled engine with recoil starter, and a socket panel.",
  u: 70,
  build: (k) => keyed([Ground({ ...k, w: 1.5, d: 1.8, thick: 0.1 }), portableSet(k, 0.45, 0.4, {})]),
};

const portableGas: ArtDef = {
  label: "Illustration of a portable gas generator: tubular frame with a carry handle and wheels, air-cooled engine, a socket panel, and a gas bottle connected by a hose.",
  u: 64,
  build: (k) => keyed([Ground({ ...k, w: 1.9, d: 1.8, thick: 0.1 }), portableSet(k, 0.35, 0.4, { gas: true })]),
};

export const POWER_ART: Record<string, ArtDef> = {
  "genset-open-diesel": openDiesel,
  "genset-open-gas": openGas,
  "genset-container-diesel": containerDiesel,
  "genset-container-gas": containerGas,
  "genset-portable-diesel": portableDiesel,
  "genset-portable-gas": portableGas,
};
