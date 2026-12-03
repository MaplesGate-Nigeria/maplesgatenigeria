// Foundation, mining and industrial equipment (2026 profile): pile-pressing machine, full-rotary casing rig,
// oscillator, horizontal directional drill, surface mining drill, mining dump truck, mobile crusher, forklifts.
// Real proportions, 1 unit ≈ 1 m; front at the larger x, near side (larger y) drawn last.
import { Box, Ground } from "@/components/art/iso-kit";
import { Band, Bar, Beacon, Beam, Crawler, Cyl, Disc, FaceX, FaceY, GlassY, L, Pane, Path, Ram, Solid, Tyre, type Kit } from "./kit";
import { keyed, ladder, rad, railing, steps, teleBoom, toward, type XZ } from "./parts";
import type { ArtDef } from "./scenes";

// ---------------------------------------------------------------------------------------------------------------
// Hydraulic pile-pressing machine (static pile driver)
// ---------------------------------------------------------------------------------------------------------------
const pilePress: ArtDef = {
  label: "Illustration of a hydraulic pile-pressing machine: long and short walking pontoons, the main frame with stacked counterweight blocks, the clamping box pressing a square concrete pile, an operator cab and a side crane.",
  u: 14,
  build: (k) => {
    const c = k;
    const crane = teleBoom(k, [3.9, 2.0], rad(38), [2.4, 2.0], 0.3, 3.85, 4.15);
    return keyed([
      Ground({ ...c, w: 11.0, d: 5.6, thick: 0.35 }),
      Box({ ...c, x: 3.6, y: 0.25, w: 1.8, d: 4.6, h: 0.32 }),
      Box({ ...c, x: 0.3, y: 0.45, w: 8.0, d: 0.6, h: 0.5 }),
      ...[1.2, 6.8].map((x) => Cyl(k, [x, 0.75, 0.5], "z", 0.6, 0.16)),
      Box({ ...c, x: 1.0, y: 1.0, z: 0.75, w: 6.6, d: 2.9, h: 0.7 }),
      ...steps(1.3, 7.0, 0.9).map((x) => FaceY(k, x, 3.9, 0.85, 0.7, 0.5, k.t.side, 0.8)),
      // counterweight stacks
      ...[1.3, 5.3].flatMap((x) => [0, 1, 2, 3].map((i) => Box({ ...c, x, y: 1.2, z: 1.45 + i * 0.36, w: 1.9, d: 2.5, h: 0.34 }))),
      // power house and cab
      Box({ ...c, x: 3.5, y: 1.2, z: 1.45, w: 1.5, d: 1.6, h: 1.0 }),
      ...steps(3.6, 4.9, 0.14).map((x) => L(k, [x, 2.8, 1.6], [x, 2.8, 2.3], 0.7)),
      // clamping box and the pile, at the front end
      Box({ ...c, x: 7.6, y: 1.55, z: 0.75, w: 1.35, d: 1.8, h: 3.1 }),
      ...[1.4, 2.4].map((z) => FaceX(k, 8.95, 1.65, z, 1.6, 0.08, k.t.top, 0.8)),
      ...[1.7, 3.2].map((y) => Ram(k, [8.95, 3.9], [8.95, 1.1], y, 0.5, 0.2, 0.09)),
      Box({ ...c, x: 8.05, y: 2.25, z: -0.3, w: 0.45, d: 0.45, h: 7.2 }),
      ...steps(1.5, 6.4, 1.6).map((z) => FaceX(k, 8.5, 2.25, z, 0.45, 0.04, k.t.top, 0.7)),
      Box({ ...c, x: 7.5, y: 1.45, z: 3.85, w: 1.55, d: 2.0, h: 0.25 }),
      // side crane on the near edge
      Cyl(k, [3.9, 4.0, 1.45], "z", 0.55, 0.22),
      ...crane.nodes,
      Ram(k, [4.2, 1.6], toward([3.9, 2.0], rad(38), 1.3), 4.2, 0.55, 0.12, 0.06),
      L(k, [crane.tip[0], 4.0, crane.tip[1]], [crane.tip[0], 4.0, crane.tip[1] - 1.4], 0.9),
      Path(k, [[crane.tip[0], 4.0, crane.tip[1] - 1.4], [crane.tip[0], 4.0, crane.tip[1] - 1.6], [crane.tip[0] + 0.12, 4.0, crane.tip[1] - 1.66]], 1.4),
      Solid(k, [[5.3, 1.45], [6.3, 1.45], [6.35, 1.95], [6.25, 2.6], [5.35, 2.6]], 3.2, 3.9),
      GlassY(k, 5.45, 6.15, 1.75, 2.5, 3.9),
      Pane(k, [6.35, 1.98], [6.25, 2.57], 3.2, 3.9, 0.06),
      Box({ ...c, x: 0.3, y: 3.85, w: 8.0, d: 0.6, h: 0.5 }),
      ...[1.2, 6.8].map((x) => Cyl(k, [x, 4.15, 0.5], "z", 0.6, 0.16)),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Full-rotary casing rig and oscillator (shared frame)
// ---------------------------------------------------------------------------------------------------------------
function casingMachine(k: Kit, full: boolean) {
  const c = k;
  const cx = 2.6;
  const cy = 2.4;
  const top = full ? 1.9 : 1.6;
  return keyed([
    // power pack beside the machine
    Box({ ...c, x: 4.8, y: 0.4, w: 1.6, d: 1.1, h: 1.3 }),
    ...steps(4.95, 6.25, 0.13).map((x) => L(k, [x, 1.5, 0.3], [x, 1.5, 1.0], 0.7)),
    Cyl(k, [5.2, 0.7, 1.3], "z", 0.35, 0.06),
    ...[0, 0.12, 0.24].map((d) => Path(k, [[4.8, 1.1 + d, 0.4], [4.2, 1.6 + d, 0.08], [3.8, 1.9 + d, 0.6]], 1)),
    // base frame, corner lift rams, top frame
    Box({ ...c, x: 1.0, y: 0.8, w: 3.2, d: 3.2, h: 0.35 }),
    ...([[1.25, 1.05], [3.95, 1.05], [1.25, 3.75], [3.95, 3.75]] as [number, number][]).map(([x, y]) => Cyl(k, [x, y, 0.35], "z", top - 0.35, 0.16)),
    Box({ ...c, x: 1.15, y: 0.95, z: top, w: 2.9, d: 2.9, h: 0.45 }),
    ...(full
      ? [
          Cyl(k, [cx, cy, top + 0.45], "z", 0.4, 1.3, { children: <>{Band(k, [cx, cy, top + 0.65], 1.3, "z", 0.9)}</> }),
          ...Array.from({ length: 6 }, (_, i) => {
            const a = -Math.PI / 4 + (i / 6) * Math.PI * 2;
            return Cyl(k, [cx + Math.cos(a) * 1.0, cy + Math.sin(a) * 1.0, top + 0.85], "z", 0.45, 0.17);
          }),
        ]
      : [
          Cyl(k, [cx, cy, top + 0.45], "z", 0.45, 0.95),
          Ram(k, [1.2, top + 0.65], [cx - 0.75, top + 0.65], cy + 0.95, 0.55, 0.24, 0.1),
          Ram(k, [4.15, top + 0.65], [cx + 0.9, top + 0.65], cy - 0.2, 0.55, 0.24, 0.1),
          Box({ ...c, x: cx - 0.2, y: cy + 0.9, z: top + 0.45, w: 0.4, d: 0.35, h: 0.45 }),
        ]),
    // the casing tube, with its joint and cutting teeth hidden below ground
    Cyl(k, [cx, cy, 0.0], "z", top + 3.4, 0.62, { children: <>{[top + 1.6, top + 2.8].map((z) => <g key={z}>{Band(k, [cx, cy, z], 0.62, "z", 1)}</g>)}</> }),
    Disc(k, [cx, cy, top + 3.4], 0.5, "z", k.t.side, 0.9),
  ]);
}

const casingRig: ArtDef = {
  label: "Illustration of a full-rotary casing rig: base frame with corner lift cylinders, a rotary table driven by six hydraulic motors turning a steel casing, and its hydraulic power pack.",
  u: 26,
  build: (k) => keyed([Ground({ ...k, w: 6.8, d: 5.0, thick: 0.3 }), casingMachine(k, true)]),
};

const oscillator: ArtDef = {
  label: "Illustration of a casing oscillator: base frame with corner lift cylinders, a clamping collar gripping a steel casing, two oscillating cylinders that twist it back and forth, and its hydraulic power pack.",
  u: 26,
  build: (k) => keyed([Ground({ ...k, w: 6.8, d: 5.0, thick: 0.3 }), casingMachine(k, false)]),
};

// ---------------------------------------------------------------------------------------------------------------
// Horizontal directional drilling rig
// ---------------------------------------------------------------------------------------------------------------
const hddRig: ArtDef = {
  label: "Illustration of a horizontal directional drilling rig: crawler tracks, engine housing, an inclined drill frame with the rotary carriage, rod loader, vices at the front, and the drill rod entering the ground.",
  u: 19,
  build: (k) => {
    const c = k;
    const a: XZ = [0.5, 2.3];
    const b: XZ = [7.0, 0.75];
    const at = (s: number): XZ => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    const head = at(0.35);
    return keyed([
      Ground({ ...c, w: 9.6, d: 4.6, thick: 0.35 }),
      // entry pit and anchor stakes
      <polygon key="pit" points={k.iso.poly([7.5, 1.6, 0.01], [8.5, 1.6, 0.01], [8.5, 2.6, 0.01], [7.5, 2.6, 0.01])} fill={k.t.line} />,
      Crawler(k, 1.0, 6.2, 0.9, 2.9, 0.5, 0.65),
      Box({ ...c, x: 1.0, y: 1.15, z: 0.65, w: 5.2, d: 2.0, h: 0.35 }),
      // engine housing at the rear
      Box({ ...c, x: 0.7, y: 1.1, z: 1.0, w: 2.1, d: 1.0, h: 1.2 }),
      ...steps(0.9, 2.6, 0.15).map((x) => L(k, [x, 2.1, 1.2], [x, 2.1, 1.95], 0.7)),
      Cyl(k, [1.2, 1.4, 2.2], "z", 0.5, 0.07),
      // rod loader with its stack of drill rods
      Box({ ...c, x: 2.0, y: 1.1, z: 2.0, w: 2.6, d: 0.7, h: 0.15 }),
      ...[0, 1, 2].flatMap((row) => [0, 1, 2].map((i) => Cyl(k, [2.05, 1.25 + i * 0.2, 2.2 + row * 0.18], "x", 2.5, 0.08))),
      // drill frame with rack, rotary carriage, vices, rod
      Beam(k, a, b, 0.32, 2.05, 2.55),
      Path(k, [[a[0], 2.6, a[1] + 0.17], [b[0], 2.6, b[1] + 0.17]], 1.2),
      ...steps(0.05, 0.95, 0.06).map((s) => L(k, [at(s)[0], 2.55, at(s)[1] + 0.12], [at(s)[0], 2.62, at(s)[1] + 0.2], 0.6)),
      Bar(k, [3.6, 1.0], at(0.55), 2.3, 0.18, 0.18),
      Box({ ...c, x: head[0] - 0.4, y: 1.95, z: head[1] + 0.15, w: 0.8, d: 0.7, h: 0.6 }),
      Disc(k, [head[0] + 0.4, 2.3, head[1] + 0.45], 0.2, "x"),
      ...[0.82, 0.92].map((s) => Box({ ...c, x: at(s)[0] - 0.15, y: 1.95, z: at(s)[1] + 0.12, w: 0.3, d: 0.7, h: 0.45 })),
      L(k, [head[0] + 0.4, 2.3, head[1] + 0.45], [7.9, 2.3, 0.05], 3),
      // operator station on the near side
      Box({ ...c, x: 4.6, y: 2.75, z: 1.0, w: 1.2, d: 0.9, h: 0.15 }),
      Box({ ...c, x: 4.75, y: 2.95, z: 1.15, w: 0.5, d: 0.5, h: 0.12 }),
      Solid(k, [[4.65, 1.15], [4.78, 1.15], [4.8, 1.7], [4.65, 1.7]], 2.95, 3.45),
      Box({ ...c, x: 5.4, y: 2.9, z: 1.15, w: 0.3, d: 0.6, h: 0.5 }),
      ...([[4.6, 2.75], [5.8, 2.75], [4.6, 3.65], [5.8, 3.65]] as [number, number][]).map(([x, y]) => L(k, [x, y, 1.15], [x, y, 2.6], 1.6)),
      Box({ ...c, x: 4.5, y: 2.65, z: 2.6, w: 1.4, d: 1.1, h: 0.08 }),
      Beacon(k, 5.2, 3.2, 2.68),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Surface mining drill (top-hammer / DTH crawler rig)
// ---------------------------------------------------------------------------------------------------------------
const miningDrill: ArtDef = {
  label: "Illustration of a surface mining drill rig: crawler tracks, engine and compressor housing, a cab with glazing, a tall feed mast with the drill rod and rod carousel, and a dust collector.",
  u: 17,
  build: (k) => {
    const c = k;
    const mx = 5.6;
    const top = 8.8;
    return keyed([
      Ground({ ...c, w: 8.2, d: 4.6, thick: 0.35 }),
      Crawler(k, 0.8, 5.2, 0.8, 2.8, 0.55, 0.75),
      Box({ ...c, x: 0.6, y: 1.05, z: 0.75, w: 4.4, d: 2.2, h: 0.3 }),
      // engine and compressor housing, dust collector, cab
      Box({ ...c, x: 0.5, y: 1.05, z: 1.05, w: 2.8, d: 2.2, h: 1.5 }),
      ...steps(0.7, 3.1, 0.15).map((x) => L(k, [x, 3.25, 1.3], [x, 3.25, 2.3], 0.7)),
      FaceX(k, 3.3, 1.2, 1.2, 0.9, 1.1),
      Cyl(k, [1.0, 1.4, 2.55], "z", 0.5, 0.08),
      Cyl(k, [3.8, 1.35, 1.05], "z", 1.3, 0.3),
      Cyl(k, [3.8, 1.35, 2.35], "z", 0.25, 0.3, { r2: 0.1 }),
      Solid(k, [[3.5, 1.05], [4.75, 1.05], [4.8, 1.65], [4.65, 2.8], [3.55, 2.8]], 2.25, 3.25),
      GlassY(k, 3.65, 4.55, 1.45, 2.65, 3.25),
      Pane(k, [4.8, 1.68], [4.65, 2.77], 2.25, 3.25, 0.08),
      Beacon(k, 4.0, 2.75, 2.8),
      // boom to the mast, then the mast, carousel, feed beam and rod
      Bar(k, [4.6, 1.0], [mx, 1.5], 1.9, 0.26, 0.24),
      Ram(k, [4.3, 1.3], [mx, 3.2], 2.0, 0.55, 0.2, 0.09),
      Box({ ...c, x: mx, y: 1.8, z: 0.35, w: 0.45, d: 0.55, h: top }),
      ...steps(1.6, top - 0.4, 1.4).map((z) => FaceX(k, mx + 0.45, 1.8, z, 0.55, 0.05, k.t.top, 0.8)),
      L(k, [mx + 0.45, 1.95, 0.4], [mx + 0.45, 1.95, top + 0.3], 0.8),
      Cyl(k, [mx - 0.3, 1.25, 3.0], "z", 3.2, 0.32, { children: <>{[3.8, 5.0].map((z) => <g key={z}>{Band(k, [mx - 0.3, 1.25, z], 0.32, "z", 0.8)}</g>)}</> }),
      Box({ ...c, x: mx + 0.45, y: 1.85, z: 5.6, w: 0.5, d: 0.45, h: 0.7 }),
      Cyl(k, [mx + 0.7, 2.08, 0.05], "z", 5.55, 0.06),
      Box({ ...c, x: mx + 0.45, y: 1.85, z: 0.4, w: 0.45, d: 0.45, h: 0.3 }),
      Box({ ...c, x: mx - 0.05, y: 1.75, z: top + 0.35, w: 0.55, d: 0.65, h: 0.25 }),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Mining dump truck (rigid haul truck)
// ---------------------------------------------------------------------------------------------------------------
const miningDump: ArtDef = {
  label: "Illustration of a rigid mining dump truck: giant tyres with dual rears, a dump body with a canopy over the cab, the upper deck with handrails, a diagonal access ladder and the radiator grille.",
  u: 14,
  build: (k) => {
    const c = k;
    const body: XZ[] = [[0.2, 2.2], [6.0, 2.2], [6.2, 2.9], [8.6, 4.4], [8.6, 4.75], [5.4, 4.75], [0.6, 4.2], [0.2, 3.6]];
    return keyed([
      Ground({ ...c, w: 11.0, d: 6.4, thick: 0.35 }),
      Tyre(k, 2.2, 0.35, 1.35, 0.85, { chevron: true, nuts: 10 }),
      Tyre(k, 6.9, 0.55, 1.35, 0.85, { chevron: true, nuts: 10 }),
      Box({ ...c, x: 1.0, y: 1.5, z: 1.2, w: 7.0, d: 2.8, h: 0.9 }),
      Solid(k, body, 1.1, 4.9),
      ...[1.5, 2.8, 4.1, 5.4].map((x) => L(k, [x, 4.9, 2.3], [x, 4.9, 2.3 + (x / 6) * 1.5 + 0.7], 1.2)),
      // front: radiator housing, upper deck, cab on the far side, rails and the diagonal ladder
      Box({ ...c, x: 7.5, y: 1.4, z: 1.4, w: 1.4, d: 3.0, h: 1.9 }),
      ...steps(1.6, 3.1, 0.12).map((z) => L(k, [8.9, 1.7, z], [8.9, 4.1, z], 0.8)),
      Box({ ...c, x: 7.4, y: 0.5, z: 3.3, w: 1.7, d: 4.8, h: 0.12 }),
      Solid(k, [[7.45, 3.42], [8.5, 3.42], [8.55, 3.9], [8.45, 4.4], [7.5, 4.4]], 0.6, 1.8),
      GlassY(k, 7.6, 8.35, 3.6, 4.3, 1.8),
      Pane(k, [8.55, 3.93], [8.45, 4.37], 0.6, 1.8, 0.06),
      railing(k, 7.45, 9.05, 2.0, 5.25, 3.42, 0.9, 0.9),
      ladder(k, [9.1, 3.2, 0.5], [9.1, 1.4, 3.3], 0.5, "x"),
      FaceX(k, 9.1, 4.4, 2.0, 0.5, 0.25, k.t.live),
      FaceX(k, 9.1, 1.7, 2.0, 0.5, 0.25, k.t.live),
      Tyre(k, 2.2, 4.25, 1.35, 0.85, { chevron: true, nuts: 10 }),
      Tyre(k, 6.9, 4.05, 1.35, 0.85, { chevron: true, nuts: 10 }),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Mobile crushing and screening plant (tracked jaw crusher)
// ---------------------------------------------------------------------------------------------------------------
const crusher: ArtDef = {
  label: "Illustration of a tracked mobile crushing and screening plant: a flared feed hopper over the vibrating feeder, the jaw crusher with its flywheel, a power unit, the main discharge conveyor onto a stockpile and a side conveyor.",
  u: 14,
  build: (k) => {
    const c = k;
    return keyed([
      Ground({ ...c, w: 12.6, d: 6.6, thick: 0.35 }),
      // stockpiles at the conveyor ends
      Cyl(k, [11.0, 2.3, 0], "z", 2.4, 1.6, { r2: 0.06 }),
      Crawler(k, 1.4, 7.0, 1.2, 3.2, 0.5, 0.7),
      Box({ ...c, x: 0.8, y: 1.45, z: 0.7, w: 6.8, d: 1.9, h: 0.6 }),
      // feed hopper with flared wings over the feeder
      Box({ ...c, x: 0.3, y: 1.4, z: 1.3, w: 2.6, d: 2.0, h: 1.0 }),
      Solid(k, [[0.0, 2.3], [3.0, 2.3], [3.0, 3.1], [-0.3, 3.3]], 0.9, 1.4),
      Solid(k, [[0.0, 2.3], [3.0, 2.3], [3.0, 3.1], [-0.3, 3.3]], 3.4, 3.9),
      Path(k, [[0.2, 1.5, 2.4], [1.0, 2.4, 2.75], [2.0, 2.0, 2.65], [2.8, 2.9, 2.5]], 1),
      // jaw crusher with flywheels
      Box({ ...c, x: 3.0, y: 1.55, z: 1.3, w: 1.6, d: 1.7, h: 2.0 }),
      Disc(k, [3.8, 3.3, 2.5], 0.85, "y"),
      Disc(k, [3.8, 3.3, 2.5], 0.2, "y", k.t.side),
      ...[0, 1, 2, 3].map((i) => L(k, [3.8, 3.3, 2.5], [3.8 + Math.cos(i * 1.57 + 0.4) * 0.8, 3.3, 2.5 + Math.sin(i * 1.57 + 0.4) * 0.8], 1)),
      // power unit
      Box({ ...c, x: 4.8, y: 1.45, z: 1.3, w: 2.0, d: 1.9, h: 1.3 }),
      ...steps(5.0, 6.6, 0.15).map((x) => L(k, [x, 3.35, 1.5], [x, 3.35, 2.3], 0.7)),
      Cyl(k, [5.3, 1.8, 2.6], "z", 0.45, 0.08),
      Beacon(k, 6.4, 2.0, 2.6),
      // main conveyor up to the stockpile
      Beam(k, [4.0, 0.9], [10.6, 3.6], 0.3, 2.0, 2.7),
      ...steps(0.1, 0.9, 0.11).map((s) => L(k, [4.0 + 6.6 * s, 2.35, 0.9 + 2.7 * s - 0.15], [4.0 + 6.6 * s, 2.35, 0.3 + 1.0 * s], 1)),
      Disc(k, [10.6, 2.72, 3.6], 0.2, "y"),
      // side conveyor out to the near side
      Cyl(k, [4.2, 6.4, 0], "z", 1.5, 0.95, { r2: 0.05 }),
      ...[3.95, 4.45].map((x) => L(k, [x, 3.4, 1.2], [x, 6.1, 2.25], 1.4)),
      ...steps(3.6, 5.9, 0.33).map((y) => L(k, [3.95, y, 1.2 + (y - 3.4) * 0.39], [4.45, y, 1.2 + (y - 3.4) * 0.39], 0.9)),
      L(k, [4.2, 5.2, 1.9], [4.2, 5.2, 0], 1.2),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Forklifts
// ---------------------------------------------------------------------------------------------------------------
function forklift(k: Kit, ic: boolean) {
  const c = k;
  const y0 = 1.0;
  const y1 = 2.2;
  const lift = 0.7;
  const post = (x: number, y: number, z0: number) => L(k, [x, y, z0], [x, y, 2.15], 2.2);
  return keyed([
    Tyre(k, 2.15, y0 - 0.25, 0.34, 0.25, { chevron: false, nuts: 6 }),
    Tyre(k, 0.65, y0 - 0.15, 0.28, 0.2, { nuts: 5 }),
    // body, counterweight, engine or battery hood
    Solid(k, [[0.15, 0.25], [2.3, 0.25], [2.3, 0.85], [0.35, 0.85], [0.15, 1.15], [0.05, 0.9]], y0, y1),
    Solid(k, [[-0.1, 0.25], [0.45, 0.25], [0.45, 1.25], [0.0, 1.25], [-0.1, 0.95]], y0 - 0.05, y1 + 0.05),
    Box({ ...c, x: 0.5, y: y0 + 0.1, z: 0.85, w: 1.1, d: y1 - y0 - 0.2, h: 0.25 }),
    ...(ic ? steps(0.65, 1.45, 0.1).map((x) => L(k, [x, y1 - 0.1, 0.9], [x, y1 - 0.1, 1.05], 0.7)) : [FaceY(k, 0.6, y1 - 0.1, 0.9, 0.9, 0.14), FaceY(k, 1.35, y1 - 0.1, 0.93, 0.1, 0.07, k.t.live, 0.6)]),
    // seat, steering column and wheel, overhead guard
    Box({ ...c, x: 0.75, y: y0 + 0.35, z: 1.1, w: 0.45, d: 0.5, h: 0.12 }),
    Solid(k, [[0.65, 1.1], [0.78, 1.1], [0.8, 1.55], [0.65, 1.55]], y0 + 0.35, y0 + 0.85),
    L(k, [1.75, (y0 + y1) / 2, 0.85], [1.55, (y0 + y1) / 2, 1.35], 1.8),
    Disc(k, [1.55, (y0 + y1) / 2, 1.37], 0.17, "z", "none", 1.5),
    post(0.6, y0 + 0.05, 1.1),
    post(1.95, y0 + 0.05, 0.85),
    ...(ic ? [Cyl(k, [0.35, y0 + 0.08, 1.15], "z", 1.15, 0.05), Path(k, [[0.35, y0 + 0.08, 2.3], [0.4, y0 + 0.08, 2.38], [0.5, y0 + 0.08, 2.36]], 1.8), Cyl(k, [-0.05, y0 + 0.2, 1.42], "y", y1 - y0 - 0.4, 0.17, { children: <>{Band(k, [-0.05, y0 + 0.5, 1.42], 0.17, "y", 0.8)}</> })] : []),
    // mast, carriage, forks, pallet and load
    Box({ ...c, x: 2.35, y: y0 + 0.1, z: 0.15, w: 0.12, d: 0.12, h: 2.35 }),
    Box({ ...c, x: 2.35, y: y1 - 0.22, z: 0.15, w: 0.12, d: 0.12, h: 2.35 }),
    ...[0.6, 1.5, 2.4].map((z) => L(k, [2.41, y0 + 0.16, z], [2.41, y1 - 0.16, z], 1.2)),
    Ram(k, [2.42, 0.3], [2.42, 1.7], (y0 + y1) / 2, 0.55, 0.12, 0.05),
    Box({ ...c, x: 2.47, y: y0 + 0.05, z: lift, w: 0.08, d: y1 - y0 - 0.1, h: 0.55 }),
    Box({ ...c, x: 2.55, y: y0 + 0.2, z: lift, w: 1.1, d: 0.12, h: 0.05 }),
    Box({ ...c, x: 2.6, y: y0 + 0.05, z: lift + 0.05, w: 1.15, d: y1 - y0 - 0.1, h: 0.14 }),
    Box({ ...c, x: 2.7, y: y0 + 0.12, z: lift + 0.19, w: 0.95, d: y1 - y0 - 0.24, h: 0.75 }),
    ...[0.3, 0.6].map((dx) => L(k, [2.7 + dx, y1 - 0.12, lift + 0.19], [2.7 + dx, y1 - 0.12, lift + 0.94], 0.7)),
    post(0.6, y1 - 0.05, 1.1),
    post(1.95, y1 - 0.05, 0.85),
    Box({ ...c, x: 0.5, y: y0 - 0.02, z: 2.15, w: 1.6, d: y1 - y0 + 0.04, h: 0.08 }),
    ...steps(0.75, 1.9, 0.22).map((x) => L(k, [x, y0, 2.23], [x, y1, 2.23], 0.7)),
    Beacon(k, 0.75, (y0 + y1) / 2, 2.23),
    Tyre(k, 0.65, y1 - 0.05, 0.28, 0.2, { nuts: 5 }),
    Tyre(k, 2.15, y1, 0.34, 0.25, { chevron: false, nuts: 6 }),
  ]);
}

const icForklift: ArtDef = {
  label: "Illustration of an internal-combustion forklift: counterbalanced body with engine hood louvres, an LPG bottle and exhaust stack behind the overhead guard, a mast with lift cylinder, and forks carrying a palletised load.",
  u: 46,
  build: (k) => keyed([Ground({ ...k, w: 4.6, d: 3.0, thick: 0.2 }), forklift(k, true)]),
};

const electricForklift: ArtDef = {
  label: "Illustration of an electric forklift: counterbalanced body with the battery compartment and charge lamp, overhead guard, a mast with lift cylinder, and forks carrying a palletised load.",
  u: 46,
  build: (k) => keyed([Ground({ ...k, w: 4.6, d: 3.0, thick: 0.2 }), forklift(k, false)]),
};

export const INDUSTRIAL_ART: Record<string, ArtDef> = {
  "pile-press": pilePress,
  "casing-rig": casingRig,
  oscillator,
  "hdd-rig": hddRig,
  "mining-drill": miningDrill,
  "mining-dump-truck": miningDump,
  crusher,
  "forklift-ic": icForklift,
  "forklift-electric": electricForklift,
};

