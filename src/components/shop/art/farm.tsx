// Agricultural implements and machinery from the 2026 profile, one drawing per machine type. Implements face +x (the
// tractor side), with their headstock or drawbar at the larger x. 1 unit ≈ 1 m. Tractor-mounted tools (loader, dozer
// blade, backhoe) are drawn on the tractor from machines.tsx.
import type { ReactNode } from "react";
import { Box, Ground } from "@/components/art/iso-kit";
import { Band, Bar, Beam, Cyl, Disc, DiscN, FaceX, FaceY, Helix, L, Path, PolyY, Ram, Solid, Tyre, type Kit, type V3 } from "./kit";
import { tractorScene } from "./machines";
import { keyed, steps, type XZ } from "./parts";
import type { ArtDef } from "./scenes";

/** Polyline in the x–z plane thickened into a polygon (tines, shanks, curved arms). */
function strip(pts: XZ[], th: number): XZ[] {
  const left: XZ[] = [];
  const right: XZ[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    left.push([p[0] + (-dz / l) * (th / 2), p[1] + (dx / l) * (th / 2)]);
    right.push([p[0] - (-dz / l) * (th / 2), p[1] - (dx / l) * (th / 2)]);
  });
  return [...left, ...right.reverse()];
}

/** Flat polygon at height z from x–y points (a share, a mat, a tool lying down). */
const flat = (k: Kit, list: [number, number][], z: number, fill?: string) => (
  <polygon points={k.iso.poly(...list.map(([x, y]) => [x, y, z] as V3))} fill={fill ?? k.t.top} stroke={k.t.line} strokeWidth={1.1} />
);
const poly3 = (k: Kit, list: V3[], fill?: string, w = 1.2) => <polygon points={k.iso.poly(...list)} fill={fill ?? k.t.top} stroke={k.t.line} strokeWidth={w} />;

/** Three-point headstock (A-frame) at x: two lower hitch pins and the top-link mast. */
function headstock(k: Kit, x: number, yc: number, z: number, span = 0.9, h = 0.75) {
  const top: V3 = [x - 0.1, yc, z + h];
  return keyed([
    L(k, [x, yc - span / 2, z], top, 2.4),
    L(k, [x, yc + span / 2, z], top, 2.4),
    L(k, [x - 0.45, yc, z + 0.1], top, 1.8),
    Disc(k, [x + 0.04, yc - span / 2, z], 0.06, "x"),
    Disc(k, [x + 0.04, yc + span / 2, z], 0.06, "x"),
    Disc(k, [top[0] + 0.04, yc, top[2]], 0.06, "x"),
  ]);
}

/** Drawbar from two points on the machine to a hitch eye, with a parking stand. */
function drawbar(k: Kit, x: number, y0: number, y1: number, z: number, reach: number) {
  const yc = (y0 + y1) / 2;
  return keyed([
    Path(k, [[x, y0, z], [x + reach, yc, z - 0.05], [x, y1, z]], 2.4),
    Disc(k, [x + reach + 0.08, yc, z - 0.05], 0.07, "z"),
    L(k, [x + reach * 0.7, yc, z - 0.05], [x + reach * 0.7, yc, 0.04], 1.8),
  ]);
}

const def = (label: string, u: number, gw: number, gd: number, draw: (k: Kit) => ReactNode[]): ArtDef => ({
  label,
  u,
  build: (k) => keyed([Ground({ ...k, w: gw, d: gd, thick: Math.min(0.25, Math.max(0.06, Math.min(gw, gd) * 0.06)) }), ...draw(k)]),
});

/** Worked soil: a few furrow lines on the ground behind an implement. */
const furrows = (k: Kit, x0: number, x1: number, y0: number, y1: number, gap = 0.28) => keyed(steps(y0, y1, gap).map((y) => L(k, [x0, y, 0], [x1, y, 0], 0.8)));

// ---------------------------------------------------------------------------------------------------------------
// Tillage
// ---------------------------------------------------------------------------------------------------------------
const discPlough = def(
  "Illustration of a disc plough: a main beam with a three-point headstock, three large concave discs set at an angle on curved standards, and a rear furrow wheel.",
  34, 5.0, 4.0,
  (k) => {
    const c = k;
    const discs = [0, 1, 2].map((i) => ({ x: 1.05 + i * 0.95, y: 2.55 - i * 0.28 }));
    return [
      furrows(k, 0.2, 1.0, 1.0, 3.6),
      Box({ ...c, x: 0.5, y: 1.9, z: 0.95, w: 3.1, d: 0.18, h: 0.15 }),
      Box({ ...c, x: 3.4, y: 1.4, z: 0.95, w: 0.16, d: 1.3, h: 0.15 }),
      headstock(k, 3.6, 2.05, 0.75, 1.2, 0.8),
      ...discs.flatMap(({ x, y }) => [
        Solid(k, strip([[x, 1.0], [x + 0.05, 0.75], [x + 0.12, 0.55]], 0.08), 1.95, 2.05),
        L(k, [x + 0.12, 2.0, 0.55], [x + 0.12, y, 0.48], 2.4),
        DiscN(k, [x + 0.12, y, 0.45], 0.36, [0.55, 1, -0.25], k.t.side),
        DiscN(k, [x + 0.14, y + 0.03, 0.45], 0.25, [0.55, 1, -0.25], "none", 0.8),
        DiscN(k, [x + 0.15, y + 0.04, 0.45], 0.06, [0.55, 1, -0.25], k.t.top, 0.9),
      ]),
      L(k, [0.6, 2.0, 0.95], [0.45, 2.7, 0.35], 2),
      DiscN(k, [0.45, 2.75, 0.32], 0.28, [0.3, 1, -0.35], k.t.side),
      DiscN(k, [0.46, 2.77, 0.32], 0.06, [0.3, 1, -0.35], k.t.top, 0.9),
    ];
  },
);

type TineKind = "chisel" | "spring" | "rigid";
function tineFrame(k: Kit, kind: TineKind) {
  const c = k;
  const rows = kind === "chisel" ? [1.1, 2.2] : [0.9, 1.7, 2.5];
  const y0 = 0.7;
  const y1 = 3.5;
  const z = 0.95;
  const tine = (x: number, y: number) => {
    if (kind === "chisel")
      return keyed([
        Solid(k, strip([[x, z], [x - 0.08, 0.65], [x - 0.02, 0.35], [x + 0.18, 0.1], [x + 0.36, 0.02]], 0.08), y - 0.035, y + 0.035),
        Solid(k, [[x + 0.3, 0.0], [x + 0.48, 0.0], [x + 0.36, 0.08]], y - 0.04, y + 0.04),
      ]);
    if (kind === "spring")
      return keyed([
        Solid(k, strip([[x, z], [x - 0.28, 0.85], [x - 0.32, 0.6], [x - 0.12, 0.42], [x + 0.08, 0.22], [x + 0.16, 0.03]], 0.05), y - 0.03, y + 0.03),
        flat(k, [[x + 0.26, y], [x + 0.06, y - 0.12], [x + 0.1, y], [x + 0.06, y + 0.12]], 0.03),
      ]);
    return keyed([
      Solid(k, strip([[x, z], [x + 0.04, 0.35], [x + 0.16, 0.05]], 0.08), y - 0.035, y + 0.035),
      Solid(k, [[x + 0.08, 0.0], [x + 0.32, 0.02], [x + 0.18, 0.18], [x + 0.08, 0.14]], y - 0.07, y + 0.07),
    ]);
  };
  const xs = rows;
  const ys = (i: number) => steps(y0 + 0.25 + (i % 2) * 0.22, y1 - 0.25, kind === "chisel" ? 0.55 : 0.44);
  return keyed([
    furrows(k, 0.0, 0.6, 0.8, 3.4, 0.22),
    Tyre(k, 2.0, y0 - 0.32, 0.3, 0.2, { nuts: 5 }),
    ...xs.map((x) => Box({ ...c, x: x - 0.06, y: y0, z, w: 0.12, d: y1 - y0, h: 0.12 })),
    ...[y0, y1 - 0.12].map((y) => Box({ ...c, x: xs[0] - 0.06, y, z: z + 0.12, w: xs[xs.length - 1] - xs[0] + 0.12, d: 0.12, h: 0.1 })),
    ...xs.flatMap((x, i) => ys(i).map((y) => tine(x, y))),
    headstock(k, xs[xs.length - 1] + 0.5, (y0 + y1) / 2, z - 0.15, 1.0, 0.8),
    L(k, [xs[xs.length - 1], 1.6, z + 0.1], [xs[xs.length - 1] + 0.45, 1.6, z - 0.15], 2),
    L(k, [xs[xs.length - 1], 2.6, z + 0.1], [xs[xs.length - 1] + 0.45, 2.6, z - 0.15], 2),
    Tyre(k, 2.0, y1, 0.3, 0.2, { nuts: 5 }),
  ]);
}

const chisel = def("Illustration of a chisel plough: a two-bar frame with heavy curved chisel shanks and points, depth wheels and a three-point headstock.", 32, 4.4, 4.2, (k) => [tineFrame(k, "chisel")]);
const tineCultivator = def("Illustration of a tine cultivator: a three-bar frame with rows of S-shaped spring tines and duck-foot sweeps, depth wheels and a three-point headstock.", 32, 4.4, 4.2, (k) => [tineFrame(k, "spring")]);
const tineTiller = def("Illustration of a tine tiller: a three-bar frame with rigid tines and reversible shovels in staggered rows, depth wheels and a three-point headstock.", 32, 4.4, 4.2, (k) => [tineFrame(k, "rigid")]);

/** V-shaped ridging body pointing at +x: two mouldboard wings from a nose at (x, y) back over len, spreading to ±half. */
function vBody(k: Kit, x: number, y: number, len: number, half: number, h: number, hatch = true) {
  return keyed([
    poly3(k, [[x, y, 0], [x - len, y - half, 0], [x - len, y - half, h], [x, y, h * 0.6]], k.t.side),
    poly3(k, [[x, y, 0], [x - len, y + half, 0], [x - len, y + half, h], [x, y, h * 0.6]], hatch ? `url(#${k.hatchId})` : k.t.top),
    L(k, [x - len, y - half, h], [x - len, y + half, h], 1.4),
  ]);
}

const ditcher = def(
  "Illustration of a V-ditcher: a heavy beam with a three-point headstock, a pointed shank and two wide mouldboard wings that cut and throw out a drainage ditch.",
  34, 4.6, 4.0,
  (k) => {
    const c = k;
    return [
      poly3(k, [[0.1, 1.5, 0.01], [1.0, 1.5, 0.01], [1.0, 2.6, 0.01], [0.1, 2.6, 0.01]], k.t.line),
      Box({ ...c, x: 0.8, y: 1.95, z: 1.05, w: 2.7, d: 0.2, h: 0.16 }),
      Solid(k, strip([[2.65, 1.05], [2.75, 0.5], [2.95, 0.05]], 0.12), 1.98, 2.12),
      vBody(k, 3.05, 2.05, 2.0, 0.95, 0.95),
      L(k, [1.1, 1.1, 0.95], [1.1, 1.95, 1.08], 1.8),
      L(k, [1.1, 3.0, 0.95], [1.1, 2.15, 1.08], 1.8),
      headstock(k, 3.5, 2.05, 0.85, 1.0, 0.8),
    ];
  },
);

const ridger = def(
  "Illustration of a ridger: a toolbar with a three-point headstock carrying three double-mouldboard ridging bodies on shanks, forming ridges behind.",
  32, 4.4, 4.4,
  (k) => {
    const c = k;
    const ys = [1.0, 2.2, 3.4];
    return [
      ...ys.map((y) => poly3(k, [[0.1, y - 0.35, 0.01], [1.3, y - 0.35, 0.01], [1.3, y, 0.22], [0.1, y, 0.22]], k.t.side, 0.8)),
      Box({ ...c, x: 2.3, y: 0.55, z: 0.95, w: 0.14, d: 3.3, h: 0.14 }),
      ...ys.flatMap((y) => [Solid(k, strip([[2.37, 0.95], [2.4, 0.45], [2.55, 0.15]], 0.09), y - 0.04, y + 0.04), vBody(k, 2.65, y, 0.9, 0.38, 0.5)]),
      headstock(k, 2.55, 2.2, 0.85, 1.0, 0.8),
    ];
  },
);

const mbPlough = def(
  "Illustration of a mouldboard (MB) plough: a beam with a three-point headstock, three bottoms each with a share, a curved mouldboard and landside, and a rear wheel.",
  32, 4.8, 4.2,
  (k) => {
    const c = k;
    const bottoms = [0, 1, 2].map((i) => ({ x: 0.9 + i * 0.95, y: 2.65 - i * 0.35 }));
    return [
      furrows(k, 0.1, 0.8, 1.0, 3.6),
      Box({ ...c, x: 0.5, y: 1.85, z: 1.0, w: 3.1, d: 0.16, h: 0.16 }),
      ...bottoms.flatMap(({ x, y }) => [
        Box({ ...c, x: x + 0.15, y: 1.86, z: 1.0, w: 0.14, d: y - 1.86, h: 0.08 }),
        Solid(k, strip([[x + 0.22, 1.0], [x + 0.28, 0.6], [x + 0.4, 0.35]], 0.1), y - 0.05, y + 0.05),
        poly3(k, [[x, y, 0.02], [x + 0.75, y, 0.02], [x + 0.75, y, 0.18], [x, y, 0.25]], k.t.side),
        poly3(k, [[x + 0.78, y, 0.03], [x + 0.15, y + 0.42, 0.03], [x + 0.15, y, 0.03]]),
        poly3(k, [[x + 0.7, y, 0.06], [x + 0.08, y + 0.45, 0.05], [x - 0.28, y + 0.62, 0.48], [x + 0.02, y + 0.22, 0.62], [x + 0.42, y, 0.45]], `url(#${k.hatchId})`),
      ]),
      Tyre(k, 0.4, 2.85, 0.28, 0.16, { nuts: 5 }),
      L(k, [0.55, 1.95, 1.0], [0.4, 2.85, 0.28], 2),
      headstock(k, 3.6, 2.0, 0.8, 1.1, 0.8),
    ];
  },
);

const rotaryTiller = def(
  "Illustration of a rotary tiller (rotavator): a three-point headstock, a central gearbox with PTO input, the curved rotor hood with side chain case, L-blades turning the soil and a rear levelling flap.",
  32, 4.6, 4.4,
  (k) => {
    const c = k;
    const hood: XZ[] = [[0.4, 0.15], [0.5, 0.55], [0.85, 0.78], [1.4, 0.78], [1.78, 0.55], [1.85, 0.3], [1.72, 0.3], [1.62, 0.5], [1.35, 0.66], [0.9, 0.66], [0.62, 0.5], [0.52, 0.15]];
    return [
      furrows(k, 0.0, 0.3, 0.6, 3.4, 0.2),
      ...steps(0.75, 3.25, 0.25).map((y, i) => Path(k, [[1.12, y, 0.32], [1.12 + (i % 2 ? 0.22 : -0.22), y, 0.12], [1.12 + (i % 2 ? 0.3 : -0.3), y + 0.06, 0.04]], 1.8)),
      Cyl(k, [1.12, 0.62, 0.32], "y", 2.76, 0.06),
      Solid(k, hood, 0.6, 3.4),
      Solid(k, [[0.25, 0.05], [0.45, 0.05], [0.55, 0.55], [0.42, 0.55]], 0.62, 3.38, { front: k.t.top }),
      Solid(k, [[0.75, 0.3], [1.5, 0.3], [1.5, 0.95], [0.75, 0.95]], 3.4, 3.55),
      Box({ ...c, x: 0.9, y: 1.8, z: 0.78, w: 0.55, d: 0.4, h: 0.38 }),
      Cyl(k, [1.45, 2.0, 0.98], "x", 0.9, 0.05),
      Disc(k, [2.35, 2.0, 0.98], 0.07, "x"),
      ...[0.55, 3.45].map((y) => Box({ ...c, x: 0.7, y: y - 0.04, z: 0.0, w: 0.9, d: 0.08, h: 0.2 })),
      headstock(k, 2.1, 2.0, 0.55, 1.0, 0.9),
      L(k, [1.4, 1.5, 0.78], [2.05, 1.5, 0.55], 2),
      L(k, [1.4, 2.5, 0.78], [2.05, 2.5, 0.55], 2),
    ];
  },
);

// ---------------------------------------------------------------------------------------------------------------
// Tractor-mounted: loader, dozer blade, backhoe; rear levelling blade, post-hole digger, slasher, sweeper
// ---------------------------------------------------------------------------------------------------------------
const tractorLoader: ArtDef = {
  label: "Illustration of a tractor with a front loader: mounting towers, twin lift arms with rams and a bucket at the front.",
  u: 22,
  build: (k) => {
    const arm = strip([[2.7, 1.05], [3.15, 2.15], [5.95, 0.65]], 0.16);
    const bucket: XZ[] = [[5.78, 1.22], [5.68, 0.9], [5.72, 0.42], [5.88, 0.12], [6.7, 0.12], [6.68, 0.2], [6.05, 0.25], [5.95, 0.6], [6.0, 1.12]];
    return tractorScene(k, {
      ground: [0, 0, 7.6, 4.6],
      mid: [
        Box({ ...k, x: 2.55, y: 1.55, z: 0.6, w: 0.3, d: 0.15, h: 0.55 }),
        Solid(k, arm, 1.58, 1.72),
        Ram(k, [2.95, 0.9], [4.15, 1.6], 1.75, 0.55, 0.15, 0.06),
        Box({ ...k, x: 2.55, y: 2.7, z: 0.6, w: 0.3, d: 0.15, h: 0.55 }),
        Ram(k, [2.95, 0.9], [4.15, 1.6], 2.6, 0.55, 0.15, 0.06),
        Solid(k, arm, 2.68, 2.82),
        Bar(k, [5.7, 0.85], [5.95, 1.15], 2.85, 0.1, 0.1),
      ],
      front: [Solid(k, bucket, 1.15, 3.25)],
    });
  },
};

const dozerBlade: ArtDef = {
  label: "Illustration of a tractor with a front dozer blade: a push frame under the tractor, lift rams and a curved blade with a cutting edge.",
  u: 22,
  build: (k) => {
    const blade: XZ[] = [[6.25, 0.05], [6.1, 0.3], [6.03, 0.6], [6.07, 0.85], [6.17, 1.0], [6.03, 1.06], [5.87, 0.96], [5.83, 0.1], [6.0, 0.05]];
    return tractorScene(k, {
      ground: [0, 0, 7.6, 4.6],
      mid: [
        Beam(k, [3.2, 0.5], [5.85, 0.42], 0.14, 1.55, 1.68),
        Ram(k, [4.9, 1.25], [5.88, 0.85], 1.62, 0.55, 0.14, 0.06),
        Ram(k, [4.9, 1.25], [5.88, 0.85], 2.72, 0.55, 0.14, 0.06),
        Beam(k, [3.2, 0.5], [5.85, 0.42], 0.14, 2.72, 2.85),
      ],
      front: [Solid(k, blade, 0.8, 3.6), L(k, [6.25, 0.8, 0.05], [6.25, 3.6, 0.05], 2)],
    });
  },
};

const backhoe: ArtDef = {
  label: "Illustration of a tractor-mounted backhoe: stabiliser legs, a swing post, boom and dipper on hydraulic rams, and a digging bucket with teeth behind the tractor.",
  u: 21,
  build: (k) => {
    const c = k;
    const boom = strip([[-0.4, 1.0], [-1.0, 2.35], [-1.75, 2.65]], 0.24);
    const dipper = strip([[-1.75, 2.75], [-2.25, 0.65]], 0.18);
    const bucket: XZ[] = [[-2.35, 0.82], [-1.98, 0.72], [-1.92, 0.32], [-2.15, 0.05], [-2.5, 0.28]];
    const leg = (y: number, dy: number) => keyed([Path(k, [[-0.05, y, 0.95], [-0.3, y + dy, 0.12]], 4), Path(k, [[-0.05, y, 0.95], [-0.3, y + dy, 0.12]], 1.8, { stroke: k.t.top }), Disc(k, [-0.32, y + dy, 0.06], 0.18, "z")]);
    return tractorScene(k, {
      ground: [-3.0, 0, 10.0, 4.6],
      back: [
        leg(1.2, -0.4),
        Box({ ...c, x: -0.25, y: 1.15, z: 0.75, w: 0.4, d: 2.1, h: 0.3 }),
        Box({ ...c, x: -0.6, y: 2.0, z: 0.45, w: 0.35, d: 0.4, h: 0.85 }),
        Solid(k, boom, 2.02, 2.38),
        Ram(k, [-0.55, 0.6], [-1.05, 2.0], 2.42, 0.55, 0.16, 0.07),
        Ram(k, [-1.0, 2.55], [-1.75, 3.05], 2.2, 0.55, 0.14, 0.06),
        Solid(k, dipper, 2.06, 2.34),
        Ram(k, [-1.95, 2.4], [-2.1, 1.05], 2.38, 0.55, 0.11, 0.05),
        Solid(k, bucket, 1.92, 2.48),
        ...steps(1.98, 2.4, 0.14).map((y) => Path(k, [[-2.15, y, 0.05], [-2.25, y + 0.04, 0.0], [-2.15, y + 0.08, 0.05]], 1)),
        Box({ ...c, x: 0.15, y: 1.95, z: 1.15, w: 0.3, d: 0.5, h: 0.12 }),
        leg(3.2, 0.4),
      ],
    });
  },
};

const rearBlade = def(
  "Illustration of a rear levelling blade: a three-point A-frame, an angling turntable and a long curved blade with skid shoes at each end.",
  32, 4.2, 4.2,
  (k) => {
    const c = k;
    const blade: XZ[] = [[1.0, 0.02], [0.88, 0.2], [0.82, 0.4], [0.86, 0.6], [0.96, 0.7], [0.84, 0.74], [0.72, 0.62], [0.68, 0.08], [0.82, 0.02]];
    return [
      Solid(k, blade, 0.5, 3.5),
      L(k, [1.0, 0.5, 0.02], [1.0, 3.5, 0.02], 2),
      ...[0.45, 3.5].map((y) => Box({ ...c, x: 0.65, y, z: 0.0, w: 0.4, d: 0.05, h: 0.18 })),
      Disc(k, [1.05, 2.0, 0.72], 0.3, "z"),
      Box({ ...c, x: 0.9, y: 1.85, z: 0.72, w: 1.3, d: 0.3, h: 0.14 }),
      L(k, [1.2, 2.0, 0.86], [2.1, 1.5, 0.55], 2),
      L(k, [1.2, 2.0, 0.86], [2.1, 2.5, 0.55], 2),
      headstock(k, 2.2, 2.0, 0.55, 1.0, 0.9),
    ];
  },
);

const postHoleDigger = def(
  "Illustration of a post-hole digger: a three-point frame and boom, a gearbox driven by the PTO shaft, and a spiral auger boring a hole.",
  34, 4.0, 3.8,
  (k) => {
    const c = k;
    const ax = 1.2;
    const ay = 1.9;
    return [
      Disc(k, [ax, ay, 0.01], 0.32, "z", k.t.line),
      Cyl(k, [ax, ay, -0.1], "z", 1.2, 0.05, { children: <>{Helix(k, "z", 0.0, 0.85, (z) => [ax, ay, z], () => 0.24, 3.2, 0, 1.6)}</> }),
      Helix(k, "z", 0.0, 0.85, (z) => [ax, ay, z], () => 0.24, 3.2, 0, 1.6),
      Box({ ...c, x: ax - 0.18, y: ay - 0.18, z: 1.1, w: 0.36, d: 0.36, h: 0.3 }),
      Bar(k, [ax, 1.35], [3.0, 1.55], ay + 0.2, 0.14, 0.12),
      Bar(k, [3.0, 0.6], [1.9, 1.42], ay + 0.2, 0.1, 0.1),
      L(k, [ax + 0.18, ay, 1.25], [3.25, ay, 0.62], 2.6),
      Disc(k, [2.3, ay, 0.9], 0.07, "x"),
      headstock(k, 3.1, ay, 0.6, 0.9, 1.0),
    ];
  },
);

const slasher = def(
  "Illustration of a rotary slasher: a round cutting deck with skirt, a top gearbox driven by the PTO shaft, a three-point headstock and a rear tail wheel.",
  32, 4.2, 4.0,
  (k) => {
    const c = k;
    return [
      Tyre(k, 0.35, 1.95, 0.16, 0.12, { nuts: 4 }),
      L(k, [0.5, 2.0, 0.4], [0.35, 2.0, 0.18], 1.8),
      Cyl(k, [1.4, 2.0, 0.12], "z", 0.32, 0.92),
      ...Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return L(k, [1.4 + Math.cos(a) * 0.3, 2.0 + Math.sin(a) * 0.3, 0.44], [1.4 + Math.cos(a) * 0.86, 2.0 + Math.sin(a) * 0.86, 0.44], 0.8);
      }),
      Box({ ...c, x: 1.22, y: 1.82, z: 0.44, w: 0.36, d: 0.36, h: 0.3 }),
      L(k, [1.58, 2.0, 0.6], [3.25, 2.0, 0.6], 2.6),
      Disc(k, [2.4, 2.0, 0.6], 0.07, "x"),
      L(k, [2.1, 1.4, 0.44], [2.6, 1.5, 0.5], 2),
      L(k, [2.1, 2.6, 0.44], [2.6, 2.5, 0.5], 2),
      headstock(k, 2.7, 2.0, 0.5, 1.0, 0.85),
    ];
  },
);

const roadSweeper = def(
  "Illustration of a tractor road sweeper: a wide rotary brush under its curved hood, the hydraulic drive motor, castor wheels and the mounting frame.",
  32, 4.4, 4.4,
  (k) => {
    const c = k;
    const hood: XZ[] = [[0.5, 0.45], [0.6, 0.78], [0.95, 0.95], [1.32, 0.82], [1.48, 0.5], [1.4, 0.5], [1.26, 0.74], [0.95, 0.86], [0.66, 0.72], [0.58, 0.45]];
    return [
      Cyl(k, [1.0, 0.55, 0.42], "y", 3.0, 0.42, { children: <>{steps(0.7, 3.4, 0.12).map((y) => <g key={y}>{L(k, [1.3, y, 0.12], [1.42, y, 0.32], 0.7)}</g>)}</> }),
      ...Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return L(k, [1.0 + Math.cos(a) * 0.2, 3.55, 0.42 + Math.sin(a) * 0.2], [1.0 + Math.cos(a) * 0.42, 3.55, 0.42 + Math.sin(a) * 0.42], 0.8);
      }),
      Solid(k, hood, 0.45, 3.65),
      Cyl(k, [1.0, 3.65, 0.42], "y", 0.25, 0.14),
      ...[0.7, 3.3].map((y) => keyed([L(k, [1.45, y, 0.5], [1.9, y, 0.25], 1.6), Tyre(k, 1.9, y - 0.06, 0.14, 0.12, { nuts: 4 })])),
      L(k, [1.32, 1.4, 0.82], [2.3, 1.6, 0.55], 2),
      L(k, [1.32, 2.6, 0.82], [2.3, 2.4, 0.55], 2),
      Box({ ...c, x: 0.95, y: 1.9, z: 0.9, w: 0.4, d: 0.2, h: 0.12 }),
      headstock(k, 2.4, 2.0, 0.5, 0.9, 0.85),
    ];
  },
);

// ---------------------------------------------------------------------------------------------------------------
// Spreading, levelling and spraying
// ---------------------------------------------------------------------------------------------------------------
const fertiliserSpreader = def(
  "Illustration of a fertiliser spreader: a conical hopper with a sieve grid on a three-point frame, a gearbox driven by the PTO shaft and a spinning disc with vanes below.",
  38, 3.6, 3.4,
  (k) => {
    const c = k;
    const cx = 1.4;
    const cy = 1.7;
    return [
      ...([[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]] as [number, number][]).map(([dx, dy]) => L(k, [cx + dx * 1.2, cy + dy * 1.2, 0.0], [cx + dx * 1.15, cy + dy * 1.15, 1.35], 1.8)),
      Disc(k, [cx, cy, 0.3], 0.42, "z"),
      ...Array.from({ length: 4 }, (_, i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        return L(k, [cx + Math.cos(a) * 0.1, cy + Math.sin(a) * 0.1, 0.32], [cx + Math.cos(a + 0.4) * 0.4, cy + Math.sin(a + 0.4) * 0.4, 0.36], 1.4);
      }),
      Box({ ...c, x: cx - 0.13, y: cy - 0.13, z: 0.34, w: 0.26, d: 0.26, h: 0.18 }),
      Cyl(k, [cx, cy, 0.55], "z", 0.75, 0.16, { r2: 0.72 }),
      Cyl(k, [cx, cy, 1.3], "z", 0.22, 0.72),
      ...[-0.36, 0, 0.36].map((d) => L(k, [cx - 0.62, cy + d, 1.52], [cx + 0.62, cy + d, 1.52], 0.7)),
      ...[-0.36, 0, 0.36].map((d) => L(k, [cx + d, cy - 0.62, 1.52], [cx + d, cy + 0.62, 1.52], 0.7)),
      L(k, [cx + 0.13, cy, 0.42], [2.9, cy, 0.5], 2.4),
      Disc(k, [2.3, cy, 0.47], 0.06, "x"),
      headstock(k, 2.4, cy, 0.4, 0.9, 0.9),
    ];
  },
);

const laserLeveller = def(
  "Illustration of a laser land leveller: a drag bucket on rear wheels with a hydraulic ram, a mast carrying the laser receiver, and the laser transmitter on its tripod sending a live reference beam.",
  30, 5.6, 4.6,
  (k) => {
    const c = k;
    const tx: V3 = [4.6, 0.7, 1.55];
    const rx: V3 = [1.45, 2.3, 2.55];
    return [
      ...([[4.25, 0.45], [4.95, 0.45], [4.6, 1.05]] as [number, number][]).map(([x, y]) => L(k, [x, y, 0], [tx[0], tx[1], 1.3], 1.4)),
      Cyl(k, [tx[0], tx[1], 1.3], "z", 0.25, 0.1),
      Disc(k, [tx[0], tx[1], 1.55], 0.1, "z", k.t.live, 0.8),
      Path(k, [tx, rx], 1.4, { stroke: k.t.live, strokeDasharray: "5 6" }),
      Tyre(k, 0.5, 0.6, 0.32, 0.22, { nuts: 5 }),
      Box({ ...c, x: 1.0, y: 0.75, z: 0.08, w: 0.95, d: 3.1, h: 0.62 }),
      FaceX(k, 1.95, 0.85, 0.12, 2.9, 0.12, k.t.side, 0.9),
      L(k, [1.0, 1.2, 0.5], [0.5, 1.0, 0.32], 2),
      Ram(k, [1.5, 0.7], [0.6, 0.55], 1.25, 0.55, 0.12, 0.05),
      L(k, rx, [rx[0], rx[1], 0.7], 1.8),
      Cyl(k, [rx[0], rx[1], rx[2] - 0.1], "z", 0.2, 0.08),
      Disc(k, [rx[0], rx[1], rx[2] + 0.1], 0.08, "z", k.t.live, 0.7),
      Path(k, [[1.95, 1.0, 0.7], [3.3, 2.3, 0.55], [1.95, 3.6, 0.7]], 2.4),
      Disc(k, [3.38, 2.3, 0.55], 0.07, "z"),
      L(k, [1.0, 3.4, 0.5], [0.5, 3.75, 0.32], 2),
      Tyre(k, 0.5, 3.75, 0.32, 0.22, { nuts: 5 }),
    ];
  },
);

const boomSprayer = def(
  "Illustration of a boom sprayer: a mounted tank with filler lid, PTO pump and controls, and long folding spray booms with nozzles spaced along them.",
  24, 4.0, 7.6,
  (k) => {
    const c = k;
    const bx = 0.8;
    const zb = 0.75;
    const boom = (y0: number, y1: number) =>
      keyed([
        L(k, [bx, y0, zb], [bx, y1, zb], 1.6),
        L(k, [bx, y0, zb + 0.32], [bx, y1, zb + 0.32], 1.2),
        ...steps(Math.min(y0, y1), Math.max(y0, y1) - 0.4, 0.4).map((y, i) => L(k, [bx, y, i % 2 ? zb : zb + 0.32], [bx, y + 0.4, i % 2 ? zb + 0.32 : zb], 0.8)),
        ...steps(Math.min(y0, y1), Math.max(y0, y1), 0.5).map((y) => keyed([L(k, [bx, y, zb], [bx, y, zb - 0.12], 1.2), Path(k, [[bx - 0.1, y - 0.12, 0.3], [bx, y, zb - 0.14], [bx + 0.1, y + 0.12, 0.3]], 0.6)])),
      ]);
    return [
      boom(0.2, 3.0),
      Box({ ...c, x: 0.65, y: 2.9, z: 0.35, w: 0.3, d: 1.8, h: 0.75 }),
      Box({ ...c, x: 1.0, y: 3.05, z: 0.3, w: 1.1, d: 1.5, h: 1.15 }),
      Cyl(k, [1.55, 3.8, 1.45], "z", 0.1, 0.22),
      L(k, [2.1, 3.3, 0.8], [2.1, 4.3, 0.8], 0.9),
      Cyl(k, [2.1, 3.8, 0.4], "x", 0.3, 0.1),
      Disc(k, [2.12, 3.45, 1.15], 0.07, "x"),
      headstock(k, 2.5, 3.8, 0.4, 0.9, 0.9),
      boom(4.6, 7.4),
    ];
  },
);

const powerSprayer = def(
  "Illustration of an engine power sprayer: a petrol engine driving a piston pump with pressure gauge on a skid, a suction hose from a chemical drum, and a hose reel with spray lance.",
  56, 3.2, 3.0,
  (k) => {
    const c = k;
    return [
      Cyl(k, [0.85, 2.15, 0.0], "z", 0.85, 0.3, { children: <>{[0.28, 0.58].map((z) => <g key={z}>{Band(k, [0.85, 2.15, z], 0.3, "z", 0.8)}</g>)}</> }),
      Path(k, [[0.85, 2.15, 0.85], [1.2, 1.9, 0.6], [1.6, 1.45, 0.3]], 1.6),
      Box({ ...c, x: 0.6, y: 0.7, w: 1.6, d: 0.7, h: 0.06 }),
      Box({ ...c, x: 0.7, y: 0.78, z: 0.06, w: 0.45, d: 0.5, h: 0.32 }),
      Box({ ...c, x: 0.72, y: 0.8, z: 0.38, w: 0.4, d: 0.42, h: 0.14 }),
      Cyl(k, [0.85, 0.92, 0.52], "z", 0.04, 0.04),
      Disc(k, [0.92, 1.28, 0.24], 0.1, "y"),
      Box({ ...c, x: 1.15, y: 0.88, z: 0.06, w: 0.22, d: 0.3, h: 0.3 }),
      Cyl(k, [1.37, 1.05, 0.2], "x", 0.4, 0.12),
      Cyl(k, [1.6, 1.05, 0.32], "z", 0.18, 0.03),
      Disc(k, [1.6, 1.05, 0.52], 0.07, "z"),
      Disc(k, [2.4, 0.9, 0.3], 0.26, "y"),
      Cyl(k, [2.4, 0.92, 0.3], "y", 0.32, 0.15),
      Disc(k, [2.4, 1.24, 0.3], 0.26, "y", "none", 1.2),
      Path(k, [[2.4, 1.3, 0.1], [2.5, 1.7, 0.02], [2.3, 2.2, 0.02], [1.9, 2.5, 0.02]], 1.4),
      L(k, [1.9, 2.5, 0.03], [2.7, 2.8, 0.03], 2.2),
      Path(k, [[1.77, 1.05, 0.2], [2.1, 1.0, 0.15], [2.4, 1.0, 0.3]], 1.4),
    ];
  },
);

const knapsackSprayer = def(
  "Illustration of a knapsack sprayer: a moulded tank with filler cap and shoulder straps, the side pump lever, and a hose to the spray lance and nozzle.",
  110, 1.6, 1.4,
  (k) => {
    const yb = 0.45;
    return [
      Path(k, [[0.42, yb + 0.05, 0.6], [0.38, yb + 0.05, 0.25], [0.42, yb + 0.05, 0.05]], 2.4),
      Path(k, [[0.42, yb + 0.35, 0.6], [0.38, yb + 0.35, 0.25], [0.42, yb + 0.35, 0.05]], 2.4),
      Solid(k, [[0.42, 0.0], [0.62, 0.0], [0.66, 0.5], [0.6, 0.58], [0.46, 0.58], [0.42, 0.52]], yb, yb + 0.4),
      Cyl(k, [0.54, yb + 0.2, 0.58], "z", 0.05, 0.07),
      L(k, [0.62, yb + 0.12, 0.42], [0.62, yb + 0.28, 0.42], 0.8),
      Path(k, [[0.52, yb + 0.42, 0.1], [0.55, yb + 0.44, 0.45], [0.48, yb + 0.44, 0.78], [0.62, yb + 0.44, 0.82]], 2),
      Path(k, [[0.62, yb + 0.4, 0.06], [0.85, yb + 0.55, 0.02], [1.0, yb + 0.6, 0.12]], 1.4),
      L(k, [1.0, yb + 0.6, 0.12], [1.45, yb + 0.68, 0.22], 2),
      Cyl(k, [1.0, yb + 0.6, 0.1], "x", 0.1, 0.025),
      Disc(k, [1.47, yb + 0.68, 0.22], 0.025, "x"),
    ];
  },
);

const orchardSprayer = def(
  "Illustration of an orchard (air-blast) sprayer: a trailed tank with filler lid on two wheels, a drawbar, and the large axial fan housing ringed with nozzles at the back.",
  32, 5.4, 3.4,
  (k) => {
    const yc = 1.6;
    return [
      Tyre(k, 2.4, yc - 0.85, 0.36, 0.2, { nuts: 5 }),
      drawbar(k, 1.5, yc - 0.3, yc + 0.3, 0.6, -1.2),
      Cyl(k, [1.4, yc, 0.95], "x", 2.3, 0.62, { children: <>{[2.0, 3.1].map((x) => <g key={x}>{Band(k, [x, yc, 0.95], 0.62, "x", 0.9)}</g>)}</> }),
      Cyl(k, [2.5, yc, 1.55], "z", 0.12, 0.2),
      Cyl(k, [3.7, yc, 0.95], "x", 0.6, 0.78, { r2: 0.82 }),
      Disc(k, [4.3, yc, 0.95], 0.55, "x", k.t.side),
      ...Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return L(k, [4.31, yc + Math.cos(a) * 0.12, 0.95 + Math.sin(a) * 0.12], [4.31, yc + Math.cos(a + 0.3) * 0.52, 0.95 + Math.sin(a + 0.3) * 0.52], 0.9);
      }),
      Disc(k, [4.32, yc, 0.95], 0.12, "x"),
      ...Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return Disc(k, [4.32, yc + Math.cos(a) * 0.72, 0.95 + Math.sin(a) * 0.72], 0.035, "x", k.t.line, 0.5);
      }),
      Tyre(k, 2.4, yc + 0.65, 0.36, 0.2, { nuts: 5 }),
    ];
  },
);

function backpackBlower(k: Kit, mist: boolean) {
  const c = k;
  const y = 0.6;
  return keyed([
    Box({ ...c, x: 0.5, y, z: 0.05, w: 0.06, d: 0.42, h: 0.75 }),
    Box({ ...c, x: 0.56, y: y + 0.02, z: 0.05, w: 0.3, d: 0.38, h: 0.28 }),
    ...steps(0.12, 0.28, 0.04).map((z) => L(k, [0.86, y + 0.06, z], [0.86, y + 0.32, z], 0.6)),
    Cyl(k, [0.56, y + 0.21, 0.52], "x", 0.2, 0.22),
    Disc(k, [0.76, y + 0.21, 0.52], 0.12, "x", k.t.side, 0.9),
    ...(mist ? [Box({ ...c, x: 0.54, y: y + 0.02, z: 0.8, w: 0.32, d: 0.38, h: 0.3 }), Cyl(k, [0.7, y + 0.2, 1.1], "z", 0.05, 0.07), Path(k, [[0.7, y + 0.4, 0.85], [0.9, y + 0.65, 0.5], [1.3, y + 0.62, 0.38]], 1)] : []),
    Path(k, [[0.7, y + 0.42, 0.4], [0.75, y + 0.6, 0.25], [0.95, y + 0.66, 0.32]], 5),
    Path(k, [[0.7, y + 0.42, 0.4], [0.75, y + 0.6, 0.25], [0.95, y + 0.66, 0.32]], 3, { stroke: k.t.top }),
    Cyl(k, [0.95, y + 0.66, 0.34], "x", 0.85, 0.06, { r2: 0.045 }),
    Path(k, [[1.05, y + 0.66, 0.4], [1.05, y + 0.66, 0.5], [1.2, y + 0.66, 0.5], [1.2, y + 0.66, 0.4]], 1.6),
    ...(mist ? [Cyl(k, [1.8, y + 0.66, 0.34], "x", 0.08, 0.09)] : []),
  ]);
}

const blower = def("Illustration of a backpack blower: a padded frame carrying the engine and fan volute, a flexible hose and a straight blower tube with its control handle.", 100, 2.0, 1.6, (k) => [backpackBlower(k, false)]);
const mistSprayer = def("Illustration of a motorised mist sprayer: a backpack engine and fan with the chemical tank on top, a feed line, and a blower tube ending in the mist nozzle.", 100, 2.0, 1.6, (k) => [backpackBlower(k, true)]);

// ---------------------------------------------------------------------------------------------------------------
// Planting and digging
// ---------------------------------------------------------------------------------------------------------------
function digger(k: Kit, elevator: boolean) {
  const c = k;
  const y0 = 0.85;
  const y1 = 3.15;
  return keyed([
    ...steps(0.25, 0.75, 0.25).flatMap((x, i) => steps(1.0 + (i % 2) * 0.2, 3.0, 0.4).map((y) => Disc(k, [x, y, 0.04], elevator ? 0.07 : 0.04, "z", k.t.top, 0.8))),
    Tyre(k, 2.7, y0 - 0.3, 0.28, 0.18, { nuts: 5 }),
    Solid(k, elevator ? [[0.85, 0.75], [2.9, 0.05], [3.0, 0.5], [1.0, 1.15]] : [[1.9, 0.35], [3.0, 0.05], [3.05, 0.5], [2.0, 0.65]], y0, y0 + 0.08),
    poly3(k, [[3.25, y0, 0.0], [3.25, y1, 0.0], [2.75, y1, 0.22], [2.75, y0, 0.22]]),
    ...(elevator
      ? [Cyl(k, [2.7, y0, 0.22], "y", y1 - y0, 0.06), ...steps(1.0, 2.6, 0.13).map((x) => L(k, [x, y0 + 0.08, 0.22 + (2.7 - x) * 0.39], [x, y1 - 0.08, 0.22 + (2.7 - x) * 0.39], 0.9)), Cyl(k, [0.95, y0, 0.88], "y", y1 - y0, 0.07)]
      : steps(y0 + 0.15, y1 - 0.15, 0.2).map((y) => L(k, [2.75, y, 0.22], [1.95, y, 0.55], 1.1))),
    Box({ ...c, x: 2.4, y: y0, z: 1.0, w: 0.14, d: y1 - y0, h: 0.14 }),
    Box({ ...c, x: 2.2, y: 1.8, z: 1.14, w: 0.4, d: 0.4, h: 0.28 }),
    L(k, [2.6, 2.0, 1.28], [3.6, 2.0, 0.7], 2.4),
    Solid(k, elevator ? [[0.85, 0.75], [2.9, 0.05], [3.0, 0.5], [1.0, 1.15]] : [[1.9, 0.35], [3.0, 0.05], [3.05, 0.5], [2.0, 0.65]], y1 - 0.08, y1),
    L(k, [2.47, y0 + 0.02, 1.0], [2.6, y0 + 0.02, 0.35], 1.8),
    L(k, [2.47, y1, 1.0], [2.6, y1, 0.35], 1.8),
    headstock(k, 2.9, 2.0, 0.85, 1.0, 0.8),
    Tyre(k, 2.7, y1 + 0.1, 0.28, 0.18, { nuts: 5 }),
  ]);
}

const potatoDigger = def("Illustration of a potato digger: a wide share lifting the ridge onto a rod-chain elevator between side plates, depth wheels, a PTO gearbox and headstock, with potatoes left on the surface behind.", 32, 4.2, 4.0, (k) => [digger(k, true)]);
const groundnutDigger = def("Illustration of a groundnut digger: a wide flat blade with lifting rods behind it that loosen and lift the plants, depth wheels, a PTO gearbox and headstock, with pods left on the surface.", 32, 4.2, 4.0, (k) => [digger(k, false)]);

const potatoPlanter = def(
  "Illustration of a two-row potato planter: a large seed hopper, cup-chain elevators placing the seed tubers, furrow openers, ridging discs at the rear, drive wheels and a headstock.",
  30, 4.4, 4.2,
  (k) => {
    const c = k;
    const rows = [1.5, 2.6];
    return [
      ...rows.map((y) => poly3(k, [[0.0, y - 0.35, 0.01], [0.8, y - 0.35, 0.01], [0.8, y, 0.2], [0.0, y, 0.2]], k.t.side, 0.8)),
      Tyre(k, 1.6, 0.55, 0.3, 0.18, { nuts: 5 }),
      ...rows.flatMap((y) => [DiscN(k, [0.5, y - 0.38, 0.25], 0.24, [0.3, -1, 0.15], k.t.side), DiscN(k, [0.5, y + 0.38, 0.25], 0.24, [0.3, 1, 0.15], k.t.top)]),
      ...rows.map((y) => Box({ ...c, x: 0.75, y: y - 0.13, z: 0.3, w: 0.25, d: 0.26, h: 1.6 })),
      ...rows.flatMap((y) => steps(0.5, 1.7, 0.2).map((z) => L(k, [1.0, y - 0.08, z], [1.0, y + 0.08, z], 0.7))),
      Solid(k, [[1.05, 0.9], [2.2, 0.9], [2.35, 1.85], [1.0, 1.85]], 0.95, 3.15),
      ...rows.map((y) => Solid(k, strip([[2.25, 0.8], [2.3, 0.35], [2.45, 0.05]], 0.08), y - 0.04, y + 0.04)),
      Box({ ...c, x: 2.5, y: 0.8, z: 0.75, w: 0.14, d: 2.5, h: 0.14 }),
      headstock(k, 2.75, 2.05, 0.65, 1.0, 0.85),
      Tyre(k, 1.6, 3.2, 0.3, 0.18, { nuts: 5 }),
    ];
  },
);

const seedDrill = def(
  "Illustration of a seed drill: a long seed and fertiliser box with hinged lid, seed tubes down to a row of disc coulters, press wheels, land wheels and a headstock.",
  30, 4.4, 4.4,
  (k) => {
    const c = k;
    const ys = steps(0.9, 3.5, 0.29);
    return [
      Tyre(k, 1.5, 0.3, 0.36, 0.18, { nuts: 5 }),
      ...ys.map((y) => Disc(k, [0.7, y, 0.12], 0.12, "y")),
      ...ys.flatMap((y) => [L(k, [1.5, y, 0.9], [1.75, y, 0.3], 1), Disc(k, [1.8, y, 0.2], 0.2, "y", k.t.top, 1)]),
      Box({ ...c, x: 1.1, y: 0.75, z: 0.75, w: 1.0, d: 2.95, h: 0.12 }),
      Solid(k, [[1.25, 0.88], [1.95, 0.88], [2.15, 1.6], [1.05, 1.6]], 0.75, 3.7),
      L(k, [1.6, 3.7, 1.0], [1.6, 3.7, 1.6], 0.9),
      Box({ ...c, x: 1.0, y: 0.72, z: 1.6, w: 1.2, d: 3.01, h: 0.06 }),
      Path(k, [[1.5, 0.48, 0.36], [1.55, 0.62, 1.0]], 1.2),
      headstock(k, 2.6, 2.2, 0.7, 1.0, 0.85),
      L(k, [2.1, 1.7, 0.8], [2.6, 1.7, 0.7], 2),
      L(k, [2.1, 2.7, 0.8], [2.6, 2.7, 0.7], 2),
      Tyre(k, 1.5, 3.75, 0.36, 0.18, { nuts: 5 }),
    ];
  },
);

function planter(k: Kit, pneumatic: boolean) {
  const c = k;
  const rows = pneumatic ? [0.75, 1.65, 2.55, 3.45] : [0.9, 2.1, 3.3];
  const unit = (y: number) =>
    keyed([
      Bar(k, [2.3, 0.85], [1.55, 0.6], y - 0.02, 0.06, 0.06),
      Disc(k, [1.6, y + 0.05, 0.18], 0.17, "y"),
      Disc(k, [0.95, y + 0.05, 0.12], 0.12, "y", k.t.side),
      Box({ ...c, x: 1.05, y: y - 0.1, z: 0.3, w: 0.5, d: 0.2, h: 0.32 }),
      ...(pneumatic ? [Disc(k, [1.3, y + 0.1, 0.46], 0.13, "y", k.t.side, 1)] : [Box({ ...c, x: 1.65, y: y - 0.2, z: 0.95, w: 0.5, d: 0.4, h: 0.4 })]),
      Solid(k, [[1.1, 0.62], [1.5, 0.62], [1.58, 1.0], [1.02, 1.0]], y - 0.16, y + 0.16),
      Box({ ...c, x: 1.0, y: y - 0.18, z: 1.0, w: 0.6, d: 0.36, h: 0.05 }),
      Bar(k, [2.3, 0.65], [1.55, 0.4], y + 0.12, 0.06, 0.06),
    ]);
  return keyed([
    Tyre(k, 1.9, 0.1, 0.3, 0.18, { nuts: 5 }),
    Box({ ...c, x: 2.25, y: 0.3, z: 0.65, w: 0.15, d: 3.6, h: 0.15 }),
    ...(pneumatic
      ? [Cyl(k, [1.9, 2.1, 1.25], "x", 0.3, 0.3), Disc(k, [2.2, 2.1, 1.25], 0.12, "x", k.t.side), ...rows.map((y) => Path(k, [[1.95, 2.1, 1.55], [1.6, (2.1 + y) / 2, 1.3], [1.3, y + 0.1, 0.6]], 1.1))]
      : []),
    ...rows.map((y) => unit(y)),
    ...[0.35, 3.85].map((y) => Path(k, [[2.3, y, 0.8], [2.3, y, 1.9], [2.1, y, 2.0]], 1.8)),
    headstock(k, 2.5, 2.1, 0.6, 1.0, 0.85),
    Tyre(k, 1.9, 3.9, 0.3, 0.18, { nuts: 5 }),
  ]);
}

const pneumaticPlanter = def("Illustration of a pneumatic multicrop planter: a toolbar with four planter units on parallel links, each with seed hopper, vacuum seed meter, opener disc and press wheel, a PTO-driven fan with air hoses, and folded markers.", 30, 3.6, 4.6, (k) => [planter(k, true)]);
const cottonPlanter = def("Illustration of a cotton planter: a toolbar with three planter units on parallel links, each with fertiliser and seed hoppers, opener disc and press wheel, plus drive wheels and folded markers.", 30, 3.6, 4.6, (k) => [planter(k, false)]);

const reaper = (crop: string) =>
  def(
    `Illustration of a ${crop} reaper: a walk-behind self-propelled machine with engine and fuel tank, long handlebars with controls, crop dividers, the cutter bar and the vertical conveyor that lays the cut crop in a row.`,
    52, 3.4, 2.8,
    (k) => {
      const c = k;
      return [
        Tyre(k, 1.0, 0.55, 0.26, 0.14, { chevron: true, nuts: 4 }),
        Path(k, [[0.75, 0.8, 0.55], [-0.35, 0.65, 1.05]], 2.2),
        Box({ ...c, x: 0.75, y: 0.75, z: 0.3, w: 0.45, d: 0.55, h: 0.32 }),
        Box({ ...c, x: 0.8, y: 0.8, z: 0.62, w: 0.32, d: 0.4, h: 0.14 }),
        Cyl(k, [0.95, 0.95, 0.76], "z", 0.03, 0.04),
        Disc(k, [1.0, 1.31, 0.45], 0.1, "y"),
        Box({ ...c, x: 1.2, y: 0.85, z: 0.2, w: 0.3, d: 0.3, h: 0.25 }),
        Box({ ...c, x: 1.5, y: 0.1, z: 0.25, w: 0.1, d: 1.9, h: 0.38 }),
        ...steps(0.25, 1.85, 0.2).map((y) => L(k, [1.6, y, 0.3], [1.6, y + 0.08, 0.58], 1.1)),
        Box({ ...c, x: 1.55, y: 0.05, z: 0.08, w: 0.18, d: 2.0, h: 0.08 }),
        Path(k, steps(0.05, 2.05, 0.1).map((y, i): V3 => [1.73 + (i % 2 ? 0.08 : 0), y, 0.1]), 1),
        ...[0.05, 0.7, 1.35, 2.0].map((y) => poly3(k, [[1.6, y - 0.07, 0.12], [2.15, y, 0.2], [1.6, y + 0.07, 0.12], [1.6, y, 0.32]])),
        Path(k, [[0.75, 1.25, 0.55], [-0.35, 1.45, 1.05]], 2.2),
        L(k, [-0.35, 0.65, 1.05], [-0.35, 1.45, 1.05], 2.4),
        L(k, [-0.25, 0.75, 1.05], [-0.2, 0.75, 0.92], 1.4),
        Tyre(k, 1.0, 1.4, 0.26, 0.14, { chevron: true, nuts: 4 }),
      ];
    },
  );

const ricePlanter = def(
  "Illustration of a walk-behind rice transplanter: the engine and paddle drive wheel at the front, a boat-shaped float, an inclined four-lane seedling tray, planting fingers behind it and steering handles.",
  48, 3.6, 3.2,
  (k) => {
    const c = k;
    const lanes = steps(0.6, 2.6, 0.5);
    return [
      Solid(k, [[0.4, 0.04], [2.5, 0.04], [2.8, 0.22], [0.4, 0.2]], 1.15, 2.05),
      ...lanes.map((y) => Path(k, [[0.42, y + 0.22, 0.22], [0.35, y + 0.22, 0.05], [0.42, y + 0.28, 0.0]], 1.4)),
      poly3(k, [[0.55, 0.45, 0.42], [0.55, 2.95, 0.42], [-0.15, 2.95, 1.25], [-0.15, 0.45, 1.25]]),
      ...lanes.map((y) => poly3(k, [[0.5, y - 0.12, 0.47], [0.5, y + 0.32, 0.47], [-0.1, y + 0.32, 1.18], [-0.1, y - 0.12, 1.18]], k.t.side, 0.8)),
      L(k, [0.55, 0.45, 0.42], [0.55, 2.95, 0.42], 1.8),
      Bar(k, [0.5, 0.45], [2.4, 0.55], 1.6, 0.1, 0.1),
      Box({ ...c, x: 2.2, y: 1.3, z: 0.45, w: 0.5, d: 0.6, h: 0.35 }),
      Box({ ...c, x: 2.25, y: 1.35, z: 0.8, w: 0.36, d: 0.45, h: 0.14 }),
      Cyl(k, [2.9, 1.42, 0.3], "y", 0.36, 0.3, { children: <>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <g key={i}>{L(k, [2.9 + Math.cos(a) * 0.3, 1.78, 0.3 + Math.sin(a) * 0.3], [2.9 + Math.cos(a) * 0.4, 1.78, 0.3 + Math.sin(a) * 0.4], 1.6)}</g>; })}</> }),
      Path(k, [[0.1, 1.3, 0.9], [-0.55, 1.1, 1.15]], 2),
      Path(k, [[0.1, 1.9, 0.9], [-0.55, 2.1, 1.15]], 2),
      L(k, [-0.55, 1.1, 1.15], [-0.55, 2.1, 1.15], 2.2),
    ];
  },
);

// ---------------------------------------------------------------------------------------------------------------
// Threshing and post-harvest
// ---------------------------------------------------------------------------------------------------------------
type ThresherOpts = { feed: "tray" | "hopper" | "wide"; pipe?: "rear" | "tall"; sieve?: boolean };

function thresher(k: Kit, o: ThresherOpts) {
  const c = k;
  const y0 = 0.95;
  const y1 = 2.2;
  const yc = (y0 + y1) / 2;
  return keyed([
    Tyre(k, 1.5, y0 - 0.32, 0.32, 0.18, { nuts: 5 }),
    ...(o.pipe === "tall"
      ? [Cyl(k, [-0.9, yc, 3.0], "x", 1.25, 0.16), Cyl(k, [0.35, yc, 1.6], "z", 1.55, 0.16), Disc(k, [0.35, yc, 3.0], 0.16, "z")]
      : o.pipe === "rear"
        ? [Cyl(k, [-0.4, yc, 2.05], "x", 0.8, 0.14), Cyl(k, [0.4, yc, 1.6], "z", 0.6, 0.14)]
        : []),
    Box({ ...c, x: 0.6, y: y0, z: 0.7, w: 2.0, d: y1 - y0, h: 0.9 }),
    ...(o.sieve ? steps(0.75, 2.4, 0.15).map((x) => L(k, [x, y1, 0.8], [x, y1, 1.05], 0.8)) : []),
    FaceY(k, 0.75, y1, 1.15, 0.6, 0.35),
    Cyl(k, [0.6, yc, 1.6], "x", 2.0, 0.5, { children: <>{[1.2, 2.0].map((x) => <g key={x}>{Band(k, [x, yc, 1.6], 0.5, "x", 0.9)}</g>)}</> }),
    // drive: engine with pulley and belts on the near side
    Box({ ...c, x: 2.0, y: y1, z: 0.45, w: 0.55, d: 0.45, h: 0.4 }),
    Box({ ...c, x: 2.05, y: y1 + 0.05, z: 0.85, w: 0.4, d: 0.35, h: 0.12 }),
    Disc(k, [1.0, y1 + 0.02, 1.6], 0.28, "y"),
    Disc(k, [2.25, y1 + 0.47, 0.65], 0.1, "y"),
    L(k, [1.0, y1 + 0.03, 1.88], [2.25, y1 + 0.47, 0.75], 1),
    L(k, [1.0, y1 + 0.03, 1.32], [2.25, y1 + 0.47, 0.55], 1),
    // grain outlet and sack
    Path(k, [[1.6, y1, 0.85], [1.6, y1 + 0.25, 0.6]], 3),
    Box({ ...c, x: 1.45, y: y1 + 0.18, z: 0.0, w: 0.3, d: 0.3, h: 0.55 }),
    // feed: a sloping table, a top hopper, or a wide table
    ...(o.feed === "hopper"
      ? [Cyl(k, [1.8, yc, 2.05], "z", 0.55, 0.16, { r2: 0.55 })]
      : [
          poly3(k, [[2.6, y0 + (o.feed === "wide" ? -0.25 : 0.1), 1.45], [3.5, y0 + (o.feed === "wide" ? -0.25 : 0.1), 1.25], [3.5, y1 + (o.feed === "wide" ? 0.25 : -0.1), 1.25], [2.6, y1 + (o.feed === "wide" ? 0.25 : -0.1), 1.45]]),
          L(k, [2.6, y1 + (o.feed === "wide" ? 0.25 : -0.1), 1.45], [2.6, y1 + (o.feed === "wide" ? 0.25 : -0.1), 1.7], 1.2),
          L(k, [2.6, y1 + (o.feed === "wide" ? 0.25 : -0.1), 1.7], [3.5, y1 + (o.feed === "wide" ? 0.25 : -0.1), 1.45], 1.2),
        ]),
    drawbar(k, 2.6, y0 + 0.2, y1 - 0.2, 0.6, 1.1),
    Tyre(k, 1.5, y1 + 0.02, 0.32, 0.18, { nuts: 5 }),
  ]);
}

const thresherDef = (label: string, o: ThresherOpts) => def(label, 40, 4.6, 3.4, (k) => [thresher(k, o)]);
const riceThresher = thresherDef("Illustration of a rice thresher: a drum thresher on two wheels with a sloping feed table, threshing drum cover, engine with belt drive, grain outlet and sack.", { feed: "tray" });
const groundnutThresher = thresherDef("Illustration of a groundnut thresher: a feed table, threshing drum cover, cleaning blower with a rear chaff outlet, engine with belt drive, and a pod outlet into a sack.", { feed: "tray", pipe: "rear", sieve: true });
const multiCropThresher = thresherDef("Illustration of a multi-crop thresher: a top feed hopper, threshing drum cover, cleaning sieves, a rear chaff outlet pipe, engine with belt drive and a grain outlet into a sack.", { feed: "hopper", pipe: "rear", sieve: true });
const soybeanThresher = thresherDef("Illustration of soybean threshing equipment: a top feed hopper over the threshing drum, cleaning sieves, engine with belt drive and a grain outlet into a sack.", { feed: "hopper", sieve: true });
const sunflowerThresher = thresherDef("Illustration of sunflower threshing equipment: a wide feed table for the heads, threshing drum cover, cleaning sieves, engine with belt drive and a seed outlet into a sack.", { feed: "wide", sieve: true });
const wheatThresher = thresherDef("Illustration of wheat threshing equipment: a feed table, threshing drum cover, cleaning sieves, a tall straw blower pipe, engine with belt drive and a grain outlet into a sack.", { feed: "tray", pipe: "tall", sieve: true });

const maizeSheller = def(
  "Illustration of a maize sheller: a feed hopper over the shelling drum, a cob outlet, a grain outlet into a sack, and an engine with belt drive, on a wheeled frame with drawbar.",
  40, 4.2, 3.2,
  (k) => {
    const c = k;
    const y0 = 0.95;
    const y1 = 1.95;
    const yc = (y0 + y1) / 2;
    return [
      Tyre(k, 1.5, y0 - 0.3, 0.3, 0.16, { nuts: 5 }),
      Cyl(k, [0.7, yc, 1.25], "x", 1.7, 0.48, { children: <>{[1.2, 1.8].map((x) => <g key={x}>{Band(k, [x, yc, 1.25], 0.48, "x", 0.9)}</g>)}</> }),
      Box({ ...c, x: 0.7, y: y0, z: 0.65, w: 1.7, d: y1 - y0, h: 0.6 }),
      Solid(k, [[0.2, 0.75], [0.7, 0.95], [0.7, 1.2], [0.25, 1.0]], yc - 0.2, yc + 0.2),
      Cyl(k, [2.0, yc, 1.55], "z", 0.55, 0.15, { r2: 0.5 }),
      Path(k, [[1.4, y1, 0.75], [1.4, y1 + 0.25, 0.5]], 3),
      Box({ ...c, x: 1.25, y: y1 + 0.18, z: 0.0, w: 0.3, d: 0.3, h: 0.5 }),
      Box({ ...c, x: 2.4, y: 1.05, z: 0.55, w: 0.55, d: 0.8, h: 0.45 }),
      Box({ ...c, x: 2.45, y: 1.1, z: 1.0, w: 0.4, d: 0.5, h: 0.14 }),
      Cyl(k, [2.6, 1.15, 1.14], "z", 0.3, 0.04),
      Disc(k, [0.9, y1 + 0.02, 1.25], 0.26, "y"),
      Disc(k, [2.65, 1.87, 0.75], 0.1, "y"),
      L(k, [0.9, y1 + 0.03, 1.51], [2.65, 1.88, 0.85], 1),
      L(k, [0.9, y1 + 0.03, 0.99], [2.65, 1.88, 0.65], 1),
      drawbar(k, 2.95, y0 + 0.15, y1 - 0.15, 0.55, 0.9),
      Tyre(k, 1.5, y1 + 0.02, 0.3, 0.16, { nuts: 5 }),
    ];
  },
);

const hullerPolisher = def(
  "Illustration of a rice huller and polisher: a feed hopper over the huller with its husk outlet pipe, an elevator to the polishing chamber with its rice outlet, and an electric motor with belt drive on a common base.",
  40, 4.2, 3.0,
  (k) => {
    const c = k;
    return [
      Box({ ...c, x: 0.5, y: 0.8, w: 3.2, d: 1.2, h: 0.15 }),
      Cyl(k, [2.15, 0.6, 1.4], "x", 0.9, 0.12),
      Box({ ...c, x: 1.8, y: 0.95, z: 0.15, w: 0.8, d: 0.85, h: 1.0 }),
      Cyl(k, [2.2, 1.37, 1.15], "z", 0.5, 0.15, { r2: 0.45 }),
      Path(k, [[2.2, 0.95, 1.0], [2.25, 0.62, 1.4]], 3),
      Box({ ...c, x: 1.45, y: 1.2, z: 0.15, w: 0.25, d: 0.25, h: 1.5 }),
      Cyl(k, [0.6, 1.4, 0.75], "x", 1.1, 0.3),
      Cyl(k, [0.95, 1.4, 1.05], "z", 0.35, 0.08, { r2: 0.22 }),
      Path(k, [[1.45, 1.32, 1.6], [1.0, 1.4, 1.4]], 2),
      Path(k, [[1.0, 1.7, 0.5], [1.0, 2.0, 0.2]], 3),
      Cyl(k, [2.9, 1.2, 0.35], "x", 0.6, 0.2, { children: <>{steps(3.0, 3.4, 0.08).map((x) => <g key={x}>{Band(k, [x, 1.2, 0.35], 0.2, "x", 0.6)}</g>)}</> }),
      Disc(k, [2.85, 1.81, 0.35], 0.1, "y"),
      Disc(k, [2.2, 1.81, 0.7], 0.22, "y"),
      L(k, [2.2, 1.82, 0.92], [2.85, 1.82, 0.45], 1),
      L(k, [2.2, 1.82, 0.48], [2.85, 1.82, 0.25], 1),
    ];
  },
);

const strawChopper = def(
  "Illustration of a wheat-straw chopper (straw reaper): a front reel and cutter bar picking up standing stubble, the chopping drum housing, a tall outlet pipe that blows chopped straw into a trailer, wheels and a PTO drawbar.",
  30, 5.6, 4.4,
  (k) => {
    const c = k;
    return [
      Tyre(k, 1.3, 0.45, 0.36, 0.2, { nuts: 5 }),
      Cyl(k, [-0.7, 1.9, 2.75], "x", 1.55, 0.24),
      Cyl(k, [0.85, 1.9, 1.6], "z", 1.4, 0.24),
      Disc(k, [0.85, 1.9, 3.0], 0.24, "z"),
      Box({ ...c, x: 0.8, y: 0.8, z: 0.55, w: 1.8, d: 2.3, h: 1.05 }),
      Cyl(k, [1.7, 0.8, 1.6], "y", 2.3, 0.5),
      ...steps(1.0, 2.4, 0.2).map((x) => L(k, [x, 3.1, 0.65], [x, 3.1, 1.0], 0.7)),
      Box({ ...c, x: 2.6, y: 0.5, z: 0.08, w: 0.7, d: 2.9, h: 0.14 }),
      Path(k, steps(0.5, 3.4, 0.12).map((y, i): V3 => [3.3 + (i % 2 ? 0.08 : 0), y, 0.12]), 1),
      Cyl(k, [3.0, 0.45, 0.75], "y", 3.0, 0.4, { children: <>{Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return <g key={i}>{L(k, [3.0 + Math.cos(a) * 0.4, 0.5, 0.75 + Math.sin(a) * 0.4], [3.0 + Math.cos(a) * 0.4, 3.4, 0.75 + Math.sin(a) * 0.4], 0.9)}</g>; })}</> }),
      ...[0.45, 3.45].map((y) => L(k, [2.6, y, 1.0], [3.0, y, 0.75], 1.6)),
      L(k, [2.6, 1.95, 1.0], [4.4, 1.95, 0.6], 2.4),
      Disc(k, [3.6, 1.95, 0.8], 0.07, "x"),
      Tyre(k, 1.3, 3.15, 0.36, 0.2, { nuts: 5 }),
    ];
  },
);

// ---------------------------------------------------------------------------------------------------------------
// Transport, water and grounds
// ---------------------------------------------------------------------------------------------------------------
const farmTrailer = def(
  "Illustration of a farm trailer: a two-wheel tipping trailer with a plank-sided body, headboard, tailgate, tipping ram, drawbar and parking stand.",
  30, 5.4, 4.0,
  (k) => {
    const c = k;
    return [
      Tyre(k, 2.1, 0.75, 0.45, 0.3, { nuts: 6 }),
      Box({ ...c, x: 0.5, y: 1.15, z: 0.75, w: 3.5, d: 1.8, h: 0.15 }),
      Ram(k, [3.2, 0.82], [3.2, 0.95], 2.05, 0.5, 0.15, 0.06),
      Box({ ...c, x: 0.3, y: 1.0, z: 0.9, w: 3.8, d: 2.1, h: 0.1 }),
      Box({ ...c, x: 3.95, y: 1.0, z: 1.0, w: 0.15, d: 2.1, h: 0.8 }),
      Box({ ...c, x: 0.3, y: 1.0, z: 1.0, w: 3.65, d: 0.08, h: 0.55 }),
      Box({ ...c, x: 0.3, y: 3.02, z: 1.0, w: 3.65, d: 0.08, h: 0.55 }),
      ...[1.18, 1.36].map((z) => L(k, [0.3, 3.1, z], [3.95, 3.1, z], 0.8)),
      ...[1.2, 2.1, 3.0].map((x) => L(k, [x, 3.1, 1.0], [x, 3.1, 1.55], 1.4)),
      Box({ ...c, x: 0.25, y: 1.0, z: 1.0, w: 0.08, d: 2.1, h: 0.55 }),
      drawbar(k, 4.0, 1.4, 2.7, 0.8, 1.2),
      Tyre(k, 2.1, 2.95, 0.45, 0.3, { nuts: 6 }),
    ];
  },
);

const waterBowser = def(
  "Illustration of a water bowser: a cylindrical water tank on saddles over a two-wheel trailer, a top manhole with lid, a side outlet valve and tap, and a drawbar with jockey wheel.",
  30, 5.6, 3.4,
  (k) => {
    const c = k;
    const yc = 1.6;
    return [
      Tyre(k, 2.2, 0.6, 0.4, 0.25, { nuts: 6 }),
      Box({ ...c, x: 0.7, y: 1.2, z: 0.62, w: 3.2, d: 0.8, h: 0.12 }),
      ...[1.2, 3.2].map((x) => Box({ ...c, x, y: 1.05, z: 0.6, w: 0.25, d: 1.1, h: 0.25 })),
      Cyl(k, [0.6, yc, 1.25], "x", 3.4, 0.65, { children: <>{[1.5, 2.6].map((x) => <g key={x}>{Band(k, [x, yc, 1.25], 0.65, "x", 0.9)}</g>)}</> }),
      Disc(k, [4.0, yc, 1.25], 0.65, "x", "none", 1),
      Cyl(k, [2.1, yc, 1.88], "z", 0.14, 0.26),
      Disc(k, [2.1, yc, 2.02], 0.2, "z", k.t.side, 0.9),
      Cyl(k, [1.0, 2.15, 0.75], "y", 0.25, 0.06),
      Disc(k, [1.0, 2.4, 0.9], 0.08, "y"),
      L(k, [1.0, 2.4, 0.75], [1.0, 2.55, 0.6], 2),
      drawbar(k, 3.9, 1.35, 1.85, 0.68, 1.2),
      Cyl(k, [4.75, yc, 0.08], "x", 0.12, 0.08),
      Tyre(k, 2.2, 2.35, 0.4, 0.25, { nuts: 6 }),
    ];
  },
);

const waterTank = def(
  "Illustration of a water storage tank: a ribbed vertical tank on a concrete base, a screw-on lid, an inlet pipe down the side, an overflow and an outlet valve with tap.",
  40, 3.4, 3.4,
  (k) => {
    const c = k;
    const cx = 1.65;
    const cy = 1.65;
    const out: V3 = [cx + 0.62, cy + 0.62, 0.42];
    return [
      Box({ ...c, x: 0.55, y: 0.55, w: 2.2, d: 2.2, h: 0.15 }),
      Cyl(k, [cx, cy, 0.15], "z", 1.95, 0.88, { children: <>{steps(0.45, 1.85, 0.28).map((z) => <g key={z}>{Band(k, [cx, cy, z], 0.88, "z", 0.9)}</g>)}</> }),
      Cyl(k, [cx, cy, 2.1], "z", 0.22, 0.88, { r2: 0.42 }),
      Cyl(k, [cx, cy, 2.32], "z", 0.08, 0.3),
      Path(k, [[cx - 0.5, cy + 0.5, 2.25], [cx - 0.75, cy + 0.82, 2.2], [cx - 0.75, cy + 0.82, 0.15]], 2),
      Cyl(k, [cx + 0.6, cy + 0.6, 1.95], "x", 0.3, 0.04),
      Cyl(k, out, "x", 0.38, 0.05),
      Box({ ...c, x: out[0] + 0.38, y: out[1] - 0.08, z: out[2] - 0.08, w: 0.14, d: 0.16, h: 0.16 }),
      L(k, [out[0] + 0.45, out[1], out[2] + 0.08], [out[0] + 0.45, out[1], out[2] + 0.2], 1.4),
      Path(k, [[out[0] + 0.52, out[1], out[2]], [out[0] + 0.62, out[1], out[2]], [out[0] + 0.62, out[1], out[2] - 0.15]], 2.2),
    ];
  },
);

const lawnMower = def(
  "Illustration of a walk-behind lawn mower: a rotary cutting deck on four wheels, the engine with recoil starter and fuel cap, a folding handle with control bail, and a grass collection bag.",
  110, 1.8, 1.7,
  (k) => {
    const c = k;
    return [
      ...[0.72, 1.28].map((x) => Tyre(k, x, 0.5, 0.1, 0.06, { nuts: 4 })),
      Path(k, [[0.68, 0.62, 0.2], [0.15, 0.62, 0.9]], 1.8),
      Box({ ...c, x: 0.2, y: 0.66, z: 0.08, w: 0.42, d: 0.48, h: 0.4 }),
      ...steps(0.28, 0.58, 0.08).map((x) => L(k, [x, 1.14, 0.12], [x, 1.14, 0.44], 0.6)),
      Cyl(k, [1.0, 0.9, 0.06], "z", 0.14, 0.38),
      Cyl(k, [1.05, 0.9, 0.2], "z", 0.16, 0.17),
      Disc(k, [1.05, 0.9, 0.36], 0.12, "z", k.t.side),
      Box({ ...c, x: 1.2, y: 0.78, z: 0.2, w: 0.12, d: 0.15, h: 0.12 }),
      Cyl(k, [0.92, 1.05, 0.2], "z", 0.08, 0.025),
      Path(k, [[0.68, 1.18, 0.2], [0.15, 1.18, 0.9]], 1.8),
      L(k, [0.15, 0.62, 0.9], [0.15, 1.18, 0.9], 2),
      Path(k, [[0.22, 0.66, 0.82], [0.3, 0.66, 0.75], [0.3, 1.14, 0.75], [0.22, 1.14, 0.82]], 1.2),
      ...[0.72, 1.28].map((x) => Tyre(k, x, 1.24, 0.1, 0.06, { nuts: 4 })),
    ];
  },
);

const harvester = def(
  "Illustration of a combine harvester: a wide cutting header with reel and crop dividers, the feeder house, a glazed cab with access ladder, grain tank, folded unloading auger, engine bay, large drive tyres and rear steering wheels.",
  15, 9.6, 9.0,
  (k) => {
    const c = k;
    const o = 1.6;
    const header: XZ[] = [[6.0, 0.15], [7.2, 0.08], [7.3, 0.2], [6.4, 0.3], [6.3, 1.05], [6.05, 1.05]];
    return [
      Tyre(k, 0.9, o + 0.95, 0.5, 0.35, { chevron: true, nuts: 6 }),
      Tyre(k, 4.3, o + 0.45, 0.85, 0.55, { chevron: true, nuts: 8 }),
      Cyl(k, [0.7, o + 0.95, 3.5], "x", 3.2, 0.14),
      Box({ ...c, x: 0.4, y: o + 1.1, z: 0.85, w: 4.3, d: 2.0, h: 2.2 }),
      ...steps(0.7, 2.0, 0.15).map((x) => L(k, [x, o + 3.1, 2.2], [x, o + 3.1, 2.8], 0.7)),
      FaceY(k, 2.3, o + 3.1, 1.2, 1.9, 1.2),
      Box({ ...c, x: 0.6, y: o + 1.2, z: 3.05, w: 1.5, d: 1.8, h: 0.5 }),
      Cyl(k, [1.0, o + 1.5, 3.55], "z", 0.5, 0.08),
      Box({ ...c, x: 2.2, y: o + 1.15, z: 3.05, w: 2.0, d: 1.9, h: 0.7 }),
      Box({ ...c, x: 2.1, y: o + 1.05, z: 3.75, w: 2.2, d: 2.1, h: 0.12 }),
      Box({ ...c, x: 0.2, y: o + 1.3, z: 0.9, w: 0.2, d: 1.6, h: 0.6 }),
      Beam(k, [4.6, 1.5], [6.2, 0.6], 0.75, o + 1.45, o + 2.65),
      Solid(k, [[4.35, 2.45], [5.6, 2.45], [5.75, 3.0], [5.6, 3.95], [4.4, 3.95]], o + 1.4, o + 2.9, { front: k.t.top }),
      PolyY(k, [[4.5, 2.6], [5.45, 2.6], [5.45, 3.85], [4.5, 3.85]], o + 2.9),
      Path(k, [[5.7, o + 2.9, 3.0], [6.1, o + 3.1, 0.6]], 1.6),
      ...steps(0.8, 2.4, 0.4).map((z) => L(k, [5.75 + (3.0 - z) * 0.18, o + 2.9, z], [5.75 + (3.0 - z) * 0.18, o + 3.15, z], 1.2)),
      Solid(k, header, -1.5 + o, 5.7 + o),
      ...[-1.5 + o, 5.7 + o].map((y) => poly3(k, [[6.1, y, 0.1], [7.6, y, 0.12], [6.1, y, 0.95]], k.t.side)),
      Cyl(k, [6.7, -1.3 + o, 1.25], "y", 6.8, 0.45, { children: <>{Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return <g key={i}>{L(k, [6.7 + Math.cos(a) * 0.45, -1.2 + o, 1.25 + Math.sin(a) * 0.45], [6.7 + Math.cos(a) * 0.45, 5.4 + o, 1.25 + Math.sin(a) * 0.45], 0.9)}</g>; })}</> }),
      ...[-1.3 + o, 5.5 + o].map((y) => L(k, [6.0, y, 1.0], [6.7, y, 1.25], 1.6)),
      Tyre(k, 0.9, o + 3.1, 0.5, 0.35, { chevron: true, nuts: 6 }),
      Tyre(k, 4.3, o + 3.1, 0.85, 0.55, { chevron: true, nuts: 8 }),
    ];
  },
);

export const FARM_ART: Record<string, ArtDef> = {
  "disc-plough": discPlough,
  chisel,
  ditcher,
  ridger,
  "farm-trailer": farmTrailer,
  "dozer-blade": dozerBlade,
  "tractor-loader": tractorLoader,
  "fertiliser-spreader": fertiliserSpreader,
  "laser-leveller": laserLeveller,
  "rear-blade": rearBlade,
  "boom-sprayer": boomSprayer,
  "power-sprayer": powerSprayer,
  "knapsack-sprayer": knapsackSprayer,
  "orchard-sprayer": orchardSprayer,
  blower,
  "mist-sprayer": mistSprayer,
  "maize-sheller": maizeSheller,
  "mb-plough": mbPlough,
  "post-hole-digger": postHoleDigger,
  "potato-digger": potatoDigger,
  "potato-planter": potatoPlanter,
  "groundnut-digger": groundnutDigger,
  "seed-drill": seedDrill,
  "pneumatic-planter": pneumaticPlanter,
  "cotton-planter": cottonPlanter,
  "wheat-reaper": reaper("wheat"),
  "rice-reaper": reaper("rice"),
  "tine-cultivator": tineCultivator,
  "tine-tiller": tineTiller,
  "rice-thresher": riceThresher,
  "rice-planter": ricePlanter,
  "groundnut-thresher": groundnutThresher,
  "multi-crop-thresher": multiCropThresher,
  "rice-huller-polisher": hullerPolisher,
  "soybean-thresher": soybeanThresher,
  "sunflower-thresher": sunflowerThresher,
  "wheat-thresher": wheatThresher,
  "straw-chopper": strawChopper,
  "rotary-tiller": rotaryTiller,
  "road-sweeper": roadSweeper,
  backhoe,
  "water-bowser": waterBowser,
  "water-tank": waterTank,
  slasher,
  "lawn-mower": lawnMower,
  harvester,
};
