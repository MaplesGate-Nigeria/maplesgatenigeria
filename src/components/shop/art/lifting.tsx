// Cranes, hoists, concrete equipment and the crane-based foundation machines (diaphragm-wall grab, trench cutter)
// from the 2026 profile. Real proportions, 1 unit ≈ 1 m; front at the larger x, near side (larger y) drawn last.
import type { ReactNode } from "react";
import { Box, Ground } from "@/components/art/iso-kit";
import { Band, Beacon, Beam, Crawler, Cyl, Disc, DiscN, FaceX, FaceY, GlassY, L, LatticeArm, Pane, Path, PolyX, Ram, Solid, Truss, type Kit, type V3 } from "./kit";
import { truckCab } from "./machines";
import { guards, hookBlock, keyed, ladder, outrigger, rad, railing, steps, teleBoom, toward, tyres, type XZ } from "./parts";
import type { ArtDef } from "./scenes";

// ---------------------------------------------------------------------------------------------------------------
// Mobile telescopic cranes (truck, rough-terrain, all-terrain)
// ---------------------------------------------------------------------------------------------------------------
type CraneKind = "truck" | "rt" | "at";
const CRANES: Record<CraneKind, { axles: number[]; r: number; tw: number; x1: number; zf: number; boom: number[]; ang: number; jacks: number[]; chevron: boolean }> = {
  truck: { axles: [1.0, 2.25, 5.95], r: 0.52, tw: 0.42, x1: 7.6, zf: 0.8, boom: [3.4, 3.0, 2.8, 2.6], ang: 55, jacks: [0.55, 4.9], chevron: false },
  rt: { axles: [1.3, 4.6], r: 0.8, tw: 0.6, x1: 5.9, zf: 1.05, boom: [3.0, 2.7, 2.5], ang: 55, jacks: [0.45, 5.45], chevron: true },
  at: { axles: [1.0, 2.2, 5.4, 6.6], r: 0.55, tw: 0.45, x1: 8.7, zf: 0.85, boom: [3.6, 3.2, 3.0, 2.8, 2.6], ang: 58, jacks: [0.5, 7.4], chevron: false },
};

function mobileCrane(k: Kit, kind: CraneKind) {
  const c = k;
  const o = CRANES[kind];
  const y0 = 1.25;
  const y1 = 2.95;
  const yc = 2.1;
  const zt = o.zf + 0.5;
  const pivot: XZ = [1.0, zt + 1.3];
  const boom = teleBoom(k, pivot, rad(o.ang), o.boom, 0.55, yc - 0.3, yc + 0.3);
  const cabLen = kind === "truck" ? 1.6 : kind === "at" ? 1.35 : 0;
  const deckEnd = o.x1 - cabLen;
  return keyed([
    ...o.jacks.map((x) => outrigger(k, x, y0, 1.25, -1, o.zf + 0.25, 0.24)),
    tyres(k, o.axles, y0 - 0.15, o.r, o.tw, { chevron: o.chevron, nuts: 6 }),
    Box({ ...c, x: 0.2, y: y0, z: o.zf, w: deckEnd - 0.2, d: y1 - y0, h: 0.5 }),
    ...steps(0.6, deckEnd - 0.6, 1.1).map((x) => FaceY(k, x, y1, o.zf + 0.08, 0.9, 0.34)),
    // superstructure: turntable, counterweight and winch house, boom, luffing ram, cab
    Cyl(k, [1.8, yc, zt], "z", 0.2, 0.85),
    Box({ ...c, x: -0.6, y: y0 + 0.05, z: zt + 0.2, w: 0.55, d: y1 - y0 - 0.1, h: 0.9 }),
    ...[0.38, 0.62].map((dz) => L(k, [-0.6, y1 - 0.05, zt + 0.2 + dz], [-0.05, y1 - 0.05, zt + 0.2 + dz], 0.8)),
    Box({ ...c, x: -0.05, y: y0 + 0.1, z: zt + 0.2, w: 2.0, d: 0.6, h: 0.95 }),
    Box({ ...c, x: -0.05, y: y0 + 0.7, z: zt + 0.2, w: 1.5, d: 0.75, h: 0.75 }),
    Cyl(k, [0.35, yc - 0.35, zt + 1.1], "y", 0.7, 0.28),
    Box({ ...c, x: 0.75, y: yc - 0.42, z: zt + 0.2, w: 0.5, d: 0.84, h: 1.15 }),
    ...boom.nodes,
    Ram(k, [2.6, zt + 0.3], toward(pivot, rad(o.ang), 3.0), yc, 0.55, 0.3, 0.13),
    Solid(k, [[1.95, zt + 0.2], [3.05, zt + 0.2], [3.1, zt + 0.7], [2.95, zt + 1.45], [2.0, zt + 1.45]], yc + 0.45, y1 + 0.1),
    GlassY(k, 2.1, 2.85, zt + 0.55, zt + 1.35, y1 + 0.1),
    Pane(k, [3.1, zt + 0.72], [2.95, zt + 1.42], yc + 0.45, y1 + 0.1, 0.07),
    Beacon(k, 2.4, yc + 0.8, zt + 1.45),
    ...(kind === "truck" ? [truckCab(k, deckEnd, o.x1, y0, y1, o.zf + 0.1, o.zf + 2.1)] : []),
    ...(kind === "at" ? [truckCab(k, deckEnd, o.x1, y0, y0 + 1.15, o.zf + 0.1, o.zf + 1.75), Box({ ...c, x: deckEnd, y: y0 + 1.15, z: o.zf, w: cabLen, d: y1 - y0 - 1.15, h: 0.5 })] : []),
    tyres(k, o.axles, y1 - o.tw + 0.15, o.r, o.tw, { chevron: o.chevron, nuts: 6 }),
    ...(kind === "rt" ? [] : [guards(k, o.axles, y1 + 0.15, o.r)]),
    ...o.jacks.map((x) => outrigger(k, x, y1, 1.25, 1, o.zf + 0.25, 0.24)),
    hookBlock(k, boom.tip[0] + 0.15, yc, boom.tip[1] - 0.1, 3.0, 0.45),
  ]);
}

const craneDef = (kind: CraneKind, label: string, u: number, gw: number): ArtDef => ({
  label,
  u,
  build: (k) => keyed([Ground({ ...k, w: gw, d: 5.6, thick: 0.35 }), mobileCrane(k, kind)]),
});

const truckCrane = craneDef("truck", "Illustration of a truck crane: road truck cab and three-axle carrier, outriggers on pads, slewing superstructure with operator cab and counterweight, and a four-section telescopic boom with hook block.", 14, 10.4);
const rtCrane = craneDef("rt", "Illustration of a rough-terrain crane: two-axle carrier on large lugged tyres, outriggers on pads, a single operator cab on the superstructure and a telescopic boom with hook block.", 15, 9.6);
const atCrane = craneDef("at", "Illustration of an all-terrain crane: four-axle carrier with a low road cab, outriggers on pads, slewing superstructure with operator cab, and a five-section telescopic boom with hook block.", 12, 11.6);

// ---------------------------------------------------------------------------------------------------------------
// Crawler-mounted machines: lattice crawler crane, telescopic crawler crane, D-wall grab, trench cutter
// ---------------------------------------------------------------------------------------------------------------

/** Crawler base and upper works shared by the crawler-mounted machines. `boomNodes` go between house and cab. */
function crawlerUpper(k: Kit, boomNodes: ReactNode[], opts: { gantry?: boolean; reel?: boolean } = {}) {
  const c = k;
  return keyed([
    Crawler(k, 0.6, 5.6, 0.55, 2.95, 0.75, 1.0),
    Cyl(k, [3.0, 2.1, 1.0], "z", 0.15, 1.0),
    Box({ ...c, x: -0.2, y: 1.05, z: 1.15, w: 0.85, d: 2.1, h: 1.35 }),
    ...[1.5, 1.85, 2.2].map((z) => L(k, [-0.2, 3.15, z], [0.65, 3.15, z], 0.8)),
    Box({ ...c, x: 0.65, y: 1.25, z: 1.15, w: 3.0, d: 1.7, h: 1.25 }),
    ...steps(0.9, 2.2, 0.14).map((x) => L(k, [x, 2.95, 1.4], [x, 2.95, 2.1], 0.7)),
    ...(opts.reel ? [Cyl(k, [1.5, 0.95, 3.05], "y", 2.3, 0.65, { children: <>{[1.4, 2.6].map((y) => <g key={y}>{Band(k, [1.5, y, 3.05], 0.65, "y", 0.9)}</g>)}</> }), Box({ ...c, x: 1.2, y: 1.0, z: 2.4, w: 0.6, d: 2.2, h: 0.1 })] : []),
    ...(opts.gantry
      ? [
          ...[1.4, 2.8].flatMap((y) => [L(k, [2.9, y, 2.4], [1.7, 2.1, 4.8], 1.6), L(k, [0.4, y, 2.4], [1.7, 2.1, 4.8], 1.6)]),
          Disc(k, [1.7, 2.3, 4.8], 0.16, "y"),
        ]
      : []),
    ...boomNodes,
    Solid(k, [[3.3, 1.25], [4.4, 1.25], [4.45, 1.85], [4.3, 2.6], [3.35, 2.6]], 2.95, 3.6),
    GlassY(k, 3.45, 4.2, 1.6, 2.5, 3.6),
    Pane(k, [4.45, 1.88], [4.3, 2.57], 2.95, 3.6, 0.07),
    Beacon(k, 3.7, 3.25, 2.6),
  ]);
}

const crawlerCrane: ArtDef = {
  label: "Illustration of a lattice-boom crawler crane: crawler tracks, upper works with counterweight and cab, A-frame gantry, a long lattice boom held by pendants, and a hook block on the hoist rope.",
  u: 11,
  build: (k) => {
    const foot: XZ = [3.8, 2.0];
    const tip = toward(foot, rad(66), 14);
    return keyed([
      Ground({ ...k, w: 11.4, d: 5.2, thick: 0.35 }),
      crawlerUpper(k, [
        LatticeArm(k, foot, tip, 0.95, 1.6, 2.6, 18),
        ...[1.7, 2.5].map((y) => L(k, [1.7, y, 4.8], [tip[0] - 0.2, y, tip[1] + 0.3], 1)),
        Disc(k, [tip[0], 2.62, tip[1]], 0.3, "y"),
      ], { gantry: true }),
      hookBlock(k, tip[0] + 0.3, 2.1, tip[1] - 0.2, 3.2, 0.5),
    ]);
  },
};

const teleCrawlerCrane: ArtDef = {
  label: "Illustration of a telescopic crawler crane: crawler tracks, upper works with counterweight and cab, and a telescopic box boom on its luffing ram with a hook block.",
  u: 14,
  build: (k) => {
    const pivot: XZ = [1.2, 2.7];
    const boom = teleBoom(k, pivot, rad(58), [3.4, 3.0, 2.8, 2.6], 0.6, 1.8, 2.4);
    return keyed([
      Ground({ ...k, w: 9.6, d: 5.2, thick: 0.35 }),
      crawlerUpper(k, [...boom.nodes, Ram(k, [3.2, 1.6], toward(pivot, rad(58), 3.0), 2.1, 0.55, 0.32, 0.14)]),
      hookBlock(k, boom.tip[0] + 0.15, 2.1, boom.tip[1] - 0.1, 3.0, 0.45),
    ]);
  },
};

/** Guide walls each side of the trench line along y at x, with the open trench between them. */
function guideWalls(k: Kit, x: number, half: number) {
  const c = k;
  return keyed([
    <polygon key="t" points={k.iso.poly([x - half, 0.3, 0.01], [x + half, 0.3, 0.01], [x + half, 4.2, 0.01], [x - half, 4.2, 0.01])} fill={k.t.line} />,
    Box({ ...c, x: x - half - 0.35, y: 0.3, w: 0.35, d: 3.9, h: 0.25 }),
    Box({ ...c, x: x + half, y: 0.3, w: 0.35, d: 3.9, h: 0.25 }),
  ]);
}

const dWallGrab: ArtDef = {
  label: "Illustration of a hydraulic diaphragm-wall grab: crawler crane base with hose reel and lattice boom, and the tall rectangular grab with its clamshell jaws digging a trench between guide walls.",
  u: 13,
  build: (k) => {
    const c = k;
    const foot: XZ = [3.8, 2.0];
    const tip = toward(foot, rad(72), 9.5);
    const gx = tip[0] + 0.2;
    const xf = gx + 0.4;
    return keyed([
      Ground({ ...k, w: 10.4, d: 5.0, thick: 0.35 }),
      guideWalls(k, gx, 0.42),
      crawlerUpper(k, [
        LatticeArm(k, foot, tip, 0.9, 1.65, 2.55, 12),
        ...[1.75, 2.45].map((y) => L(k, [1.7, y, 4.8], [tip[0] - 0.2, y, tip[1] + 0.3], 1)),
        Disc(k, [tip[0], 2.57, tip[1]], 0.28, "y"),
      ], { gantry: true, reel: true }),
      ...[1.6, 2.6].map((y) => L(k, [tip[0] + 0.2, y, tip[1] - 0.1], [gx, y, 6.9], 1)),
      Path(k, [[1.5, 3.25, 3.4], [gx - 0.6, 3.3, 7.2], [gx - 0.4, 3.2, 6.6]], 1.4),
      Box({ ...c, x: gx - 0.4, y: 0.85, z: 1.6, w: 0.8, d: 2.5, h: 5.3 }),
      ...steps(2.2, 6.4, 1.05).map((z) => FaceX(k, xf, 0.95, z, 2.3, 0.06, k.t.top, 0.8)),
      L(k, [xf, 2.1, 1.65], [xf, 2.1, 6.85], 0.8),
      // clamshell jaws below the body, part-open
      PolyX(k, [[0.85, 1.6], [2.05, 1.6], [1.95, 0.8], [1.5, 0.15], [0.7, 0.45]], xf, k.t.side, 1.3),
      PolyX(k, [[2.15, 1.6], [3.35, 1.6], [3.5, 0.45], [2.7, 0.15], [2.25, 0.8]], xf, k.t.side, 1.3),
      ...[1.0, 1.3, 2.9, 3.2].map((y) => L(k, [xf, y, 0.35], [xf, y, 1.4], 0.7)),
    ]);
  },
};

const trenchCutter: ArtDef = {
  label: "Illustration of a trench cutter: crawler crane base with a large hose drum and lattice boom, and the tall cutter frame with its two pairs of toothed cutting wheels at the foot, working between guide walls.",
  u: 12,
  build: (k) => {
    const c = k;
    const foot: XZ = [3.8, 2.0];
    const tip = toward(foot, rad(74), 11);
    const gx = tip[0] + 0.2;
    const xf = gx + 0.5;
    const wheel = (y: number) =>
      keyed([
        DiscN(k, [xf + 0.02, y, 0.85], 0.68, [1, 0, 0], k.t.top, 1.3),
        ...Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return L(k, [xf + 0.02, y + Math.cos(a) * 0.68, 0.85 + Math.sin(a) * 0.68], [xf + 0.02, y + Math.cos(a) * 0.82, 0.85 + Math.sin(a) * 0.82], 1.6);
        }),
        DiscN(k, [xf + 0.03, y, 0.85], 0.25, [1, 0, 0], k.t.side, 1),
      ]);
    return keyed([
      Ground({ ...k, w: 10.6, d: 5.0, thick: 0.35 }),
      guideWalls(k, gx, 0.55),
      crawlerUpper(k, [
        LatticeArm(k, foot, tip, 0.9, 1.65, 2.55, 14),
        ...[1.75, 2.45].map((y) => L(k, [1.7, y, 4.8], [tip[0] - 0.2, y, tip[1] + 0.3], 1)),
        Disc(k, [tip[0], 2.57, tip[1]], 0.28, "y"),
      ], { gantry: true, reel: true }),
      ...[1.5, 2.7].map((y) => L(k, [tip[0] + 0.2, y, tip[1] - 0.1], [gx, y, 8.6], 1)),
      ...[2.95, 3.1].map((y) => Path(k, [[1.5, y, 3.6], [gx - 0.8, y + 0.1, 9.2], [gx - 0.5, y, 8.5]], 1.4)),
      Box({ ...c, x: gx - 0.5, y: 0.8, z: 1.7, w: 1.0, d: 2.6, h: 6.9 }),
      ...steps(2.4, 8.0, 1.4).map((z) => FaceX(k, xf, 0.9, z, 2.4, 0.06, k.t.top, 0.8)),
      ...[1.2, 3.0].map((y) => L(k, [xf, y, 1.75], [xf, y, 8.55], 0.8)),
      Box({ ...c, x: gx - 0.3, y: 1.7, z: 0.9, w: 0.6, d: 0.8, h: 0.85 }),
      wheel(1.35),
      wheel(2.85),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Luffing-jib tower crane and construction hoist
// ---------------------------------------------------------------------------------------------------------------
const luffingTower: ArtDef = {
  label: "Illustration of a luffing-jib tower crane: lattice mast on its footing, slewing unit with cab, short counter-jib with machinery and counterweight, an A-frame head, and a raised lattice jib on pendant ropes with a hook block.",
  u: 13,
  build: (k) => {
    const c = k;
    const mt = 9.0;
    const foot: XZ = [3.1, mt + 0.55];
    const tip = toward(foot, rad(60), 12);
    const apex: V3 = [2.4, 3.0, mt + 3.6];
    return keyed([
      Ground({ ...c, w: 11.2, d: 6.0, thick: 0.35 }),
      Box({ ...c, x: 1.5, y: 1.9, w: 2.2, d: 2.2, h: 0.45 }),
      Truss(k, [2.15, 2.55, 0.45], "z", mt - 0.45, 0.9, 12),
      ...steps(0.45, mt, (mt - 0.45) / 4).map((z) => FaceY(k, 2.15, 3.45, z - 0.04, 0.9, 0.08, k.t.side, 1)),
      Cyl(k, [2.6, 3.0, mt], "z", 0.14, 0.65),
      // counter-jib: machinery house, winch, counterweight blocks
      Box({ ...c, x: -1.7, y: 2.45, z: mt + 0.14, w: 4.4, d: 1.1, h: 0.28 }),
      ...[0, 1, 2].map((i) => Box({ ...c, x: -1.75 + i * 0.3, y: 2.4, z: mt - 0.9, w: 0.28, d: 1.2, h: 1.04 })),
      Box({ ...c, x: -0.6, y: 2.5, z: mt + 0.42, w: 1.3, d: 1.0, h: 0.75 }),
      ...steps(-0.45, 0.55, 0.15).map((x) => L(k, [x, 3.5, mt + 0.55], [x, 3.5, mt + 1.05], 0.7)),
      Cyl(k, [0.95, 2.55, mt + 0.75], "y", 0.9, 0.3),
      // A-frame head and the cab
      ...[2.55, 3.45].flatMap((y) => [L(k, [1.4, y, mt + 0.42], apex, 1.6), L(k, [3.3, y, mt + 0.42], apex, 1.6)]),
      L(k, apex, [-1.5, 3.0, mt + 0.42], 1),
      Solid(k, [[3.0, mt - 0.35], [3.8, mt - 0.35], [3.85, mt + 0.1], [3.75, mt + 0.6], [3.0, mt + 0.6]], 3.45, 4.15),
      GlassY(k, 3.1, 3.65, mt - 0.2, mt + 0.5, 4.15),
      Pane(k, [3.85, mt + 0.12], [3.75, mt + 0.58], 3.45, 4.15, 0.06),
      // jib, pendants and the hook
      LatticeArm(k, foot, tip, 0.85, 2.6, 3.4, 16),
      ...[2.75, 3.25].map((y) => L(k, [apex[0], y, apex[2]], [tip[0], y, tip[1] + 0.35], 1)),
      Disc(k, [tip[0], 3.42, tip[1]], 0.25, "y"),
      hookBlock(k, tip[0] + 0.25, 3.0, tip[1] - 0.1, 3.0, 0.45),
      Beacon(k, apex[0] - 0.1, 2.9, apex[2]),
    ]);
  },
};

const constructionHoist: ArtDef = {
  label: "Illustration of a construction hoist: a lattice mast tied to a building under construction, a mesh-sided passenger and materials cage with its drive units, landing gates at each floor and a fenced base enclosure.",
  u: 14,
  build: (k) => {
    const c = k;
    const cz = 4.6;
    const floors = [0, 3, 6, 9, 12];
    return keyed([
      Ground({ ...c, w: 8.2, d: 5.4, thick: 0.35 }),
      // building: slabs and columns, the face toward the hoist
      ...floors.slice(1).map((z) => Box({ ...c, x: 0.2, y: 0.4, z: z - 0.25, w: 2.8, d: 4.6, h: 0.25 })),
      ...[0.4, 2.0, 3.6, 5.0].flatMap((y) => floors.slice(0, -1).map((z) => Box({ ...c, x: 2.7, y: y - 0.0, z, w: 0.3, d: 0.0001 + 0.3, h: 2.75 }))),
      ...floors.slice(1).map((z) => FaceX(k, 3.0, 1.15, z - 1.95, 1.6, 1.85, k.t.top, 1)),
      ...floors.slice(1).flatMap((z) => steps(1.3, 2.6, 0.22).map((y) => L(k, [3.0, y, z - 1.9], [3.0, y, z - 0.15], 0.6))),
      // mast with wall ties
      Truss(k, [3.55, 1.5, 0.3], "z", 13.2, 0.6, 18),
      ...[4.0, 8.0, 12.0].map((z) => L(k, [3.0, 1.8, z], [3.55, 1.8, z], 1.6)),
      // base enclosure: mesh fence and buffer pad
      Box({ ...c, x: 3.3, y: 0.9, w: 3.0, d: 2.6, h: 0.3 }),
      ...steps(1.0, 3.4, 0.3).map((y) => L(k, [6.3, y, 0.3], [6.3, y, 2.3], 0.6)),
      Path(k, [[6.3, 0.9, 2.3], [6.3, 3.5, 2.3], [3.3, 3.5, 2.3]], 1.4),
      ...steps(3.5, 6.2, 0.3).map((x) => L(k, [x, 3.5, 0.3], [x, 3.5, 2.3], 0.6)),
      // the cage: roof drive units, mesh walls, door, roof rail
      Box({ ...c, x: 4.2, y: 1.05, z: cz, w: 1.6, d: 2.3, h: 2.4 }),
      ...steps(1.2, 3.25, 0.18).map((y) => L(k, [5.8, y, cz + 0.15], [5.8, y, cz + 2.25], 0.6)),
      FaceX(k, 5.8, 1.6, cz + 0.1, 1.2, 2.1, "none", 1.4),
      ...steps(4.35, 5.65, 0.18).map((x) => L(k, [x, 3.35, cz + 0.15], [x, 3.35, cz + 2.25], 0.6)),
      Box({ ...c, x: 4.25, y: 1.3, z: cz + 2.4, w: 0.7, d: 0.8, h: 0.5 }),
      Box({ ...c, x: 4.25, y: 2.3, z: cz + 2.4, w: 0.7, d: 0.8, h: 0.5 }),
      railing(k, 4.2, 5.8, 1.05, 3.35, cz + 2.4, 1.0, 0.8),
      FaceX(k, 5.8, 3.0, cz + 1.9, 0.2, 0.14, k.t.live),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Concrete equipment: truck-mounted and city pumps, trailer pump, placing boom, batching plant
// ---------------------------------------------------------------------------------------------------------------
function truckPump(k: Kit, o: { axles: number[]; x1: number; booms: [number, number][]; label?: string }) {
  const c = k;
  const y0 = 1.2;
  const y1 = 3.05;
  const yc = 2.1;
  const tx = o.x1 - 2.3;
  const zt = 2.55;
  const pts: XZ[] = [[tx, zt + 0.55]];
  for (const [len, ang] of o.booms) pts.push(toward(pts[pts.length - 1], rad(ang), len));
  const segs: ReactNode[] = [];
  pts.slice(1).forEach((p, i) => {
    const a = pts[i];
    const th = 0.42 * Math.pow(0.82, i);
    const half = 0.24 * Math.pow(0.85, i);
    segs.push(Beam(k, a, p, th, yc - half, yc + half));
    segs.push(Path(k, [[a[0], yc + half + 0.08, a[1] + th * 0.5], [p[0], yc + half + 0.08, p[1] + th * 0.5]], 1.8));
    segs.push(Disc(k, [p[0], yc + half + 0.01, p[1]], th * 0.45, "y"));
    if (i > 0) segs.push(Ram(k, toward(a, rad(o.booms[i - 1][1]) + Math.PI, 0.9), toward(a, rad(o.booms[i][1]), 0.9), yc + half + 0.1, 0.55, 0.15, 0.07));
  });
  const end = pts[pts.length - 1];
  return keyed([
    ...[o.x1 - 2.5, 0.9].map((x) => outrigger(k, x, y0, 1.6, -1, 0.85, 0.24)),
    tyres(k, o.axles, 1.05, 0.52, 0.42),
    Box({ ...c, x: 0.45, y: 1.55, z: 0.72, w: o.x1 - 2.0, d: 1.2, h: 0.28 }),
    // pump body with lockers, rear hopper with grille, water tank
    Box({ ...c, x: 0.7, y: y0 + 0.1, z: 1.0, w: tx - 1.15, d: y1 - y0 - 0.2, h: 0.75 }),
    ...steps(0.85, tx - 1.0, 1.0).map((x) => FaceY(k, x, y1 - 0.1, 1.08, 0.85, 0.55)),
    Box({ ...c, x: -0.15, y: 1.45, z: 0.7, w: 0.9, d: 1.3, h: 0.75 }),
    ...steps(0.0, 0.6, 0.15).map((x) => L(k, [x, 1.5, 1.45], [x, 2.7, 1.45], 0.8)),
    Cyl(k, [0.3, 2.75, 0.85], "y", 0.25, 0.14),
    // turret and boom
    Box({ ...c, x: tx - 0.45, y: 1.55, z: 1.0, w: 0.9, d: 1.1, h: zt - 1.0 }),
    Cyl(k, [tx, yc, zt], "z", 0.2, 0.55),
    Box({ ...c, x: tx - 0.4, y: yc - 0.35, z: zt + 0.2, w: 0.8, d: 0.7, h: 0.55 }),
    Ram(k, [tx + 0.3, zt + 0.35], toward(pts[0], rad(o.booms[0][1]), 1.6), yc + 0.3, 0.55, 0.22, 0.1),
    ...segs,
    Path(k, [[end[0], yc, end[1]], [end[0] + 0.05, yc, end[1] - 1.6], [end[0] + 0.2, yc, end[1] - 2.5]], 3),
    truckCab(k, o.x1 - 1.55, o.x1, y0, y1, 0.95, 2.95),
    Beacon(k, o.x1 - 0.9, 2.1, 2.95),
    tyres(k, o.axles, 2.75, 0.52, 0.42),
    guards(k, o.axles, 3.2, 0.52),
    ...[o.x1 - 2.5, 0.9].map((x) => outrigger(k, x, y1, 1.6, 1, 0.85, 0.24)),
  ]);
}

const truckPumpDef: ArtDef = {
  label: "Illustration of a truck-mounted concrete pump: four-axle truck with outriggers on pads, a rear hopper, and a four-section folding placing boom with its delivery pipe and end hose.",
  u: 12,
  build: (k) => keyed([Ground({ ...k, w: 11.6, d: 7.2, thick: 0.35 }), truckPump(k, { axles: [1.1, 2.35, 6.1, 7.3], x1: 8.9, booms: [[6.2, 72], [5.4, 18], [4.6, -32], [3.2, -78]] })]),
};

const cityPumpDef: ArtDef = {
  label: "Illustration of a city concrete pump: compact two-axle truck with outriggers, a rear hopper and a short three-section placing boom with its delivery pipe and end hose.",
  u: 15,
  build: (k) => keyed([Ground({ ...k, w: 9.0, d: 7.2, thick: 0.35 }), truckPump(k, { axles: [1.2, 4.9], x1: 6.6, booms: [[4.4, 70], [3.8, 12], [3.0, -60]] })]),
};

const trailerPump: ArtDef = {
  label: "Illustration of a trailer concrete pump: an enclosed power unit on a single-axle trailer with drawbar and jockey wheel, stabiliser legs, a rear hopper with grille and the delivery pipe outlet.",
  u: 28,
  build: (k) => {
    const c = k;
    const leg = (x: number, y: number) => keyed([L(k, [x, y, 0.75], [x, y, 0.1], 2.4), Disc(k, [x, y, 0.06], 0.14, "z")]);
    return keyed([
      Ground({ ...c, w: 6.6, d: 3.6, thick: 0.3 }),
      leg(0.7, 1.0),
      leg(3.6, 1.0),
      Cyl(k, [2.2, 0.85, 0.42], "y", 0.3, 0.42),
      Box({ ...c, x: 0.3, y: 1.1, z: 0.6, w: 3.9, d: 1.5, h: 0.22 }),
      // enclosure with louvres and service doors
      Box({ ...c, x: 0.95, y: 1.15, z: 0.82, w: 3.15, d: 1.4, h: 1.25 }),
      ...[1.1, 2.15, 3.1].map((x) => FaceY(k, x, 2.55, 0.95, 0.85, 1.0)),
      ...steps(1.05, 1.8, 0.1).map((z) => L(k, [1.2, 2.55, z], [1.85, 2.55, z], 0.6)),
      FaceX(k, 4.1, 1.35, 1.0, 1.0, 0.85),
      ...steps(1.1, 1.75, 0.1).map((z) => L(k, [4.1, 1.45, z], [4.1, 2.25, z], 0.6)),
      Cyl(k, [3.6, 1.5, 2.07], "z", 0.35, 0.06),
      // hopper at the back, delivery pipe outlet at the front
      Solid(k, [[0.0, 0.7], [0.95, 0.7], [0.95, 1.65], [-0.2, 1.65]], 1.25, 2.45),
      ...steps(-0.1, 0.8, 0.15).map((x) => L(k, [x, 1.25, 1.65], [x, 2.45, 1.65], 0.8)),
      Path(k, [[4.1, 2.25, 1.6], [4.45, 2.25, 1.6], [4.45, 2.25, 0.95], [4.8, 2.25, 0.95]], 3),
      Disc(k, [4.8, 2.25, 0.95], 0.12, "x"),
      // drawbar, jockey wheel, near legs and wheel
      Path(k, [[4.2, 1.3, 0.65], [5.6, 1.85, 0.6], [4.2, 2.4, 0.65]], 2.4),
      Disc(k, [5.75, 1.85, 0.6], 0.08, "z"),
      L(k, [5.3, 1.85, 0.62], [5.3, 1.85, 0.15], 2.2),
      Cyl(k, [5.25, 1.85, 0.1], "x", 0.1, 0.1),
      leg(0.7, 2.7),
      leg(3.6, 2.7),
      Cyl(k, [2.2, 2.6, 0.42], "y", 0.3, 0.42, { children: <>{Disc(k, [2.2, 2.9, 0.42], 0.24, "y", k.t.side, 1)}</> }),
      Disc(k, [2.2, 2.9, 0.42], 0.08, "y"),
    ]);
  },
};

const placingBoom: ArtDef = {
  label: "Illustration of a concrete placing boom: a cross base with ballast blocks, a tall column carrying the delivery pipe, slewing head with counterweight, and a three-section folding boom ending in a hose.",
  u: 14,
  build: (k) => {
    const c = k;
    const top = 6.4;
    const p0: XZ = [2.4, top + 0.5];
    const p1 = toward(p0, rad(22), 4.2);
    const p2 = toward(p1, rad(-8), 3.8);
    const p3 = toward(p2, rad(-38), 3.0);
    return keyed([
      Ground({ ...c, w: 11.4, d: 5.0, thick: 0.35 }),
      Box({ ...c, x: 0.6, y: 2.05, w: 3.6, d: 0.5, h: 0.35 }),
      Box({ ...c, x: 2.15, y: 0.5, w: 0.5, d: 3.6, h: 0.35 }),
      ...([[0.6, 2.0], [3.5, 2.0], [2.05, 0.45], [2.05, 3.35]] as [number, number][]).map(([x, y]) => Box({ ...c, x, y, z: 0.35, w: 0.7, d: 0.65, h: 0.55 })),
      Box({ ...c, x: 2.1, y: 2.0, z: 0.35, w: 0.6, d: 0.6, h: top - 0.35 }),
      ...steps(1.6, top - 0.6, 1.2).map((z) => FaceX(k, 2.7, 2.0, z, 0.6, 0.05, k.t.top, 0.8)),
      L(k, [2.7, 2.75, 0.4], [2.7, 2.75, top], 2.6),
      ladder(k, [1.85, 2.0, 0.4], [1.85, 2.0, top - 0.2], 0.4, "y"),
      // slewing head with counterweight arm
      Cyl(k, [2.4, 2.3, top], "z", 0.2, 0.5),
      Box({ ...c, x: 0.2, y: 2.05, z: top + 0.2, w: 2.6, d: 0.5, h: 0.3 }),
      Box({ ...c, x: 0.0, y: 1.9, z: top - 0.45, w: 0.7, d: 0.8, h: 0.75 }),
      Box({ ...c, x: 2.05, y: 1.95, z: top + 0.2, w: 0.7, d: 0.7, h: 0.55 }),
      Beam(k, p0, p1, 0.4, 2.1, 2.5),
      Beam(k, p1, p2, 0.32, 2.14, 2.46),
      Beam(k, p2, p3, 0.26, 2.17, 2.43),
      ...[[p0, p1], [p1, p2], [p2, p3]].map(([a, b]) => L(k, [a[0], 2.6, a[1] + 0.2], [b[0], 2.6, b[1] + 0.15], 1.8)),
      Ram(k, [2.7, top + 0.4], toward(p0, rad(22), 1.5), 2.55, 0.55, 0.16, 0.07),
      ...[p1, p2].map((p) => Disc(k, [p[0], 2.5, p[1]], 0.14, "y")),
      Path(k, [[p3[0], 2.3, p3[1]], [p3[0] + 0.05, 2.3, p3[1] - 1.4], [p3[0] + 0.2, 2.3, p3[1] - 2.2]], 3),
    ]);
  },
};

const batchingPlant: ArtDef = {
  label: "Illustration of a concrete batching plant: aggregate bins over a weigh conveyor, an inclined belt conveyor up to the mixer tower, two cement silos with screw conveyors, and a control cabin.",
  u: 11,
  build: (k) => {
    const c = k;
    const silo = (x: number, y: number) =>
      keyed([
        ...([[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]] as [number, number][]).map(([dx, dy]) => L(k, [x + dx, y + dy, 0], [x + dx, y + dy, 3.6], 1.5)),
        Cyl(k, [x, y, 2.4], "z", 1.4, 0.25, { r2: 1.15 }),
        Cyl(k, [x, y, 3.8], "z", 6.4, 1.15, { children: <>{[5.4, 7.4, 9.4].map((z) => <g key={z}>{Band(k, [x, y, z], 1.15, "z", 0.8)}</g>)}</> }),
        Cyl(k, [x, y, 10.2], "z", 0.3, 0.5, { r2: 0.35 }),
        railing(k, x - 0.6, x + 0.6, y - 0.6, y + 0.6, 10.2, 0.7, 0.6),
        ladder(k, [x + 0.82, y + 0.82, 0], [x + 0.82, y + 0.82, 10.2], 0.3, "y"),
      ]);
    return keyed([
      Ground({ ...c, w: 14.0, d: 8.0, thick: 0.35 }),
      silo(9.0, 1.6),
      silo(11.6, 1.6),
      ...[9.0, 11.6].map((x) => L(k, [x, 2.4, 2.6], [8.0, 3.6, 5.6], 3)),
      // mixer tower: frame, mixer, discharge chute
      ...([[6.6, 2.8], [8.6, 2.8], [6.6, 4.8], [8.6, 4.8]] as [number, number][]).map(([x, y]) => L(k, [x, y, 0], [x, y, 5.0], 1.8)),
      Box({ ...c, x: 6.5, y: 2.7, z: 3.0, w: 2.2, d: 2.2, h: 0.15 }),
      Box({ ...c, x: 6.8, y: 3.0, z: 3.15, w: 1.6, d: 1.6, h: 1.1 }),
      Box({ ...c, x: 6.5, y: 2.7, z: 5.0, w: 2.2, d: 2.2, h: 1.2 }),
      ...steps(6.7, 8.5, 0.3).map((x) => L(k, [x, 4.9, 5.1], [x, 4.9, 6.1], 0.7)),
      Path(k, [[7.6, 3.8, 3.0], [7.6, 3.8, 2.3], [7.9, 3.8, 1.9]], 4),
      // aggregate bins on legs and the weigh conveyor below them
      ...[0, 1, 2, 3].map((i) => keyed([
        ...([[0.4, 0.8], [1.8, 0.8], [0.4, 2.1], [1.8, 2.1]] as [number, number][]).map(([x, y]) => L(k, [x, y + i * 1.5, 0], [x, y + i * 1.5, 1.4], 1.3)),
        Cyl(k, [1.1, 1.45 + i * 1.5, 1.0], "z", 0.7, 0.18, { r2: 0.75 }),
        Box({ ...c, x: 0.3, y: 0.75 + i * 1.5, z: 1.7, w: 1.6, d: 1.45, h: 1.1 }),
      ])),
      Box({ ...c, x: 0.8, y: 1.0, z: 0.55, w: 0.6, d: 5.6, h: 0.25 }),
      // inclined belt conveyor up to the tower
      Beam(k, [1.2, 0.6], [6.9, 5.4], 0.35, 6.2, 6.8),
      ...steps(0.12, 0.92, 0.16).map((s) => L(k, [1.2 + 5.7 * s, 6.8, 0.6 + 4.8 * s - 0.17], [1.2 + 5.7 * s, 6.8, 0.2 + 4.8 * s * 0.5], 1)),
      Path(k, [[1.2, 6.55, 0.8], [1.2, 6.0, 0.8], [1.2, 5.6, 0.7]], 2),
      // control cabin
      Box({ ...c, x: 4.0, y: 5.6, w: 2.0, d: 1.6, h: 2.2 }),
      FaceY(k, 4.3, 7.2, 1.2, 1.3, 0.7),
      FaceY(k, 4.3, 7.2, 1.62, 0.18, 0.12, k.t.live),
      FaceX(k, 6.0, 6.0, 0, 0.7, 1.6),
    ]);
  },
};

export const LIFTING_ART: Record<string, ArtDef> = {
  "crane-truck": truckCrane,
  "crane-rough-terrain": rtCrane,
  "crane-all-terrain": atCrane,
  "crane-crawler": crawlerCrane,
  "crane-telescopic-crawler": teleCrawlerCrane,
  "tower-crane-luffing": luffingTower,
  "construction-hoist": constructionHoist,
  "concrete-pump-truck": truckPumpDef,
  "concrete-pump-city": cityPumpDef,
  "concrete-pump-trailer": trailerPump,
  "placing-boom": placingBoom,
  "batching-plant": batchingPlant,
  "d-wall-grab": dWallGrab,
  "trench-cutter": trenchCutter,
};

