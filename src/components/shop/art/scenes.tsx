// Product illustrations, one per shop subcategory (2026 profile), plus a generic crate. Hand-built isometric line art
// on the shared kit: navy monoline on paper, hatched shadow faces, red only on live elements (lit windows, running
// lamps, beacons, current). They stand in for photos until real ones are uploaded, and always carry an
// "Illustration" label where they show, so nobody mistakes one for a photo of the actual machine.
import type { ReactNode } from "react";
import { Baobab, Box, GableRoof, Ground, Hut, PanelRow, PowerLine, WindowY } from "@/components/art/iso-kit";
import { Band, Cyl, Disc, FaceX, FaceY, L, lift, Path, S, type Kit, type V3 } from "./kit";
import { EARTHMOVING_ART } from "./earthmoving";
import { EMERGENCY_ART } from "./emergency";
import { FARM_ART } from "./farm";
import { INDUSTRIAL_ART } from "./industrial";
import { LIFTING_ART } from "./lifting";
import { POWER_ART } from "./power";
import { drillingRig, excavator, fireTruck, scissorLift, towerCrane, tractor, tractorCab, truckMixer } from "./machines";

export type ArtDef = { label: string; u: number; build: (k: Kit) => ReactNode };

const keyed = (nodes: ReactNode[]) => nodes.map((n, i) => <g key={i}>{n}</g>);
const range = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(Number(v.toFixed(3)));
  return out;
};

// ---------------------------------------------------------------------------------------------------------------
// Shared machines
// ---------------------------------------------------------------------------------------------------------------

/** Soundproof canopy generator set, long side facing right: doors, control panel with a running lamp, louvres. */
function canopySet(k: Kit, x: number, y: number, len: number) {
  const c = k;
  const W = 2.2;
  const H = 1.8;
  const right = x + W + 0.05;
  return keyed([
    Box({ ...c, x, y, w: W + 0.1, d: len + 0.1, h: 0.38 }),
    Box({ ...c, x: x + 0.05, y: y + 0.05, z: 0.38, w: W, d: len, h: H }),
    // right face: door, control panel (lamp = live), louvres
    FaceX(k, right, y + 0.3, 0.6, 1.2, 1.4),
    L(k, [right, y + 1.3, 1.25], [right, y + 1.3, 1.45], 1.6),
    FaceX(k, right, y + 1.75, 1.15, 0.9, 0.7),
    FaceX(k, right, y + 1.9, 1.32, 0.22, 0.16, k.t.live),
    FaceX(k, right, y + 2.25, 1.32, 0.22, 0.16),
    ...range(0.7, 1.95, 0.16).map((z) => L(k, [right, y + 2.95, z], [right, y + len - 0.25, z], 1)),
    // front (hatched) face: radiator grille
    FaceY(k, x + 0.4, y + len + 0.05, 0.62, W - 0.8, 1.35),
    ...range(0.78, 1.85, 0.15).map((z) => L(k, [x + 0.45, y + len + 0.05, z], [x + W - 0.45, y + len + 0.05, z], 0.9)),
    // exhaust with rain cap
    Cyl(k, [x + 0.65, y + 0.8, 0.38 + H], "z", 0.55, 0.12),
    L(k, [x + 0.5, y + 0.8, 0.38 + H + 0.62], [x + 0.85, y + 0.8, 0.38 + H + 0.5], 1.4),
  ]);
}


// ---------------------------------------------------------------------------------------------------------------
// Solar
// ---------------------------------------------------------------------------------------------------------------

const miniGrid: ArtDef = {
  label: "Illustration of a solar mini-grid: panel rows, a battery house and a live line to a village home.",
  u: 24,
  build: (k) => {
    const c = k;
    return keyed([
      Ground({ ...c, w: 7.4, d: 4.6, thick: 0.35 }),
      PanelRow({ iso: k.iso, t: k.t, x: 0.4, y: 0.4, len: 3.2, cols: 5 }),
      PanelRow({ iso: k.iso, t: k.t, x: 0.4, y: 1.6, len: 3.2, cols: 5 }),
      Box({ ...c, x: 4.4, y: 0.5, w: 1.3, d: 1.0, h: 1.0 }),
      FaceX(k, 5.7, 0.72, 0.32, 0.18, 0.42, k.t.live),
      FaceY(k, 4.65, 1.5, 0, 0.5, 0.7),
      Hut({ ...c, cx: 6.0, cy: 3.5, r: 0.52, h: 0.58, roof: 0.62 }),
      PowerLine({ iso: k.iso, t: k.t, h: 1.5, poles: [[4.9, 2.1], [5.3, 3.0]], animate: false }),
      Baobab({ ...c, x: 1.4, y: 3.7, s: 0.55 }),
    ]);
  },
};

const homeBusinessSolar: ArtDef = {
  label: "Illustration of solar for homes and businesses: panels on a house roof and on a shop's flat roof, with lit windows.",
  u: 24,
  build: (k) => {
    const c = k;
    const roof = lift(k.iso, 1.4);
    // panels laid on the house's front roof slope (eave y 4.4 at z 1.2, ridge y 3.5 at z 2.0)
    const slopeZ = (y: number) => 1.2 + (0.8 * (4.4 - y)) / 0.9;
    const pv = (x0: number, x1: number, y0: number, y1: number): V3[] => [
      [x0, y0, slopeZ(y0)],
      [x1, y0, slopeZ(y0)],
      [x1, y1, slopeZ(y1)],
      [x0, y1, slopeZ(y1)],
    ];
    return keyed([
      Ground({ ...c, w: 8.4, d: 5.2, thick: 0.35 }),
      // shop with a flat roof
      Box({ ...c, x: 4.4, y: 0.8, w: 3.2, d: 2.6, h: 1.4 }),
      FaceY(k, 4.75, 3.4, 0.35, 1.5, 0.65, k.t.live),
      ...[5.25, 5.75].map((x) => L(k, [x, 3.4, 0.35], [x, 3.4, 1.0], 1)),
      FaceY(k, 6.55, 3.4, 0, 0.6, 1.0),
      FaceX(k, 7.6, 1.1, 0.5, 0.7, 0.5),
      PanelRow({ iso: roof, t: k.t, x: 4.65, y: 1.0, len: 2.7, depth: 0.75, hi: 0.5, lo: 0.2, cols: 5 }),
      PanelRow({ iso: roof, t: k.t, x: 4.65, y: 2.2, len: 2.7, depth: 0.75, hi: 0.5, lo: 0.2, cols: 5 }),
      // house with a gable roof and roof panels
      Box({ ...c, x: 0.6, y: 2.6, w: 2.4, d: 1.8, h: 1.2 }),
      FaceY(k, 0.9, 4.4, 0.35, 0.5, 0.45, k.t.live),
      FaceY(k, 1.75, 4.4, 0, 0.5, 0.85),
      FaceX(k, 3.0, 3.1, 0.4, 0.5, 0.45),
      GableRoof({ ...c, x: 0.6, y: 2.6, z: 1.2, w: 2.4, d: 1.8, rise: 0.8 }),
      <polygon key="pv" points={k.iso.poly(...pv(0.85, 2.75, 3.62, 4.28))} fill={k.t.top} {...S(k.t, 1.2)} />,
      ...[1.33, 1.8, 2.28].map((x) => L(k, [x, 3.62, slopeZ(3.62)], [x, 4.28, slopeZ(4.28)], 0.9)),
      L(k, [0.85, 3.95, slopeZ(3.95)], [2.75, 3.95, slopeZ(3.95)], 0.9),
    ]);
  },
};

function pumpingScene(k: Kit, domestic: boolean) {
  const c = k;
  const live = k.t.live;
  const legs: [number, number][] = [[5.4, 0.8], [6.6, 0.8], [5.4, 2.0], [6.6, 2.0]];
  return keyed([
    Ground({ ...c, w: 8.2, d: 5.0, thick: 0.35 }),
    PanelRow({ iso: k.iso, t: k.t, x: 0.5, y: 0.5, len: 3.0, cols: 4 }),
    PanelRow({ iso: k.iso, t: k.t, x: 0.5, y: 1.7, len: 3.0, cols: 4 }),
    // live cable from the array to the pump head
    Path(k, [[3.5, 2.75, 0], [4.2, 2.75, 0], [4.2, 2.45, 0]], 2, { stroke: live, strokeDasharray: "4 5" }),
    Box({ ...c, x: 4.0, y: 1.95, w: 0.5, d: 0.5, h: 0.45 }),
    Cyl(k, [4.25, 2.2, 0.45], "z", 0.25, 0.12),
    // tank stand
    ...legs.map(([x, y]) => L(k, [x, y, 0], [x, y, 1.6], 1.4)),
    L(k, [5.4, 2.0, 0.2], [6.6, 2.0, 1.4], 0.9),
    L(k, [6.6, 0.8, 0.2], [6.6, 2.0, 1.4], 0.9),
    // pump main up to the tank
    Path(k, [[4.5, 2.2, 0.3], [5.95, 2.2, 0.3], [5.95, 2.2, 1.66]], 2),
    Box({ ...c, x: 5.25, y: 0.65, z: 1.6, w: 1.5, d: 1.5, h: 0.12 }),
    Cyl(k, [6.0, 1.4, 1.72], "z", 1.1, 0.66, { children: <>{Band(k, [6.0, 1.4, 2.08], 0.66, "z")}{Band(k, [6.0, 1.4, 2.45], 0.66, "z")}</> }),
    ...(domestic
      ? [
          // outlet down to a home and a standpipe tap
          Path(k, [[6.4, 2.05, 1.72], [6.4, 2.05, 0], [6.4, 3.4, 0], [3.4, 3.4, 0]], 1.6),
          Box({ ...c, x: 1.0, y: 2.9, w: 2.4, d: 1.6, h: 1.1 }),
          FaceY(k, 1.3, 4.5, 0.35, 0.5, 0.42, k.t.live),
          FaceY(k, 2.2, 4.5, 0, 0.5, 0.8),
          GableRoof({ ...c, x: 1.0, y: 2.9, z: 1.1, w: 2.4, d: 1.6, rise: 0.7 }),
          L(k, [5.0, 3.4, 0], [5.0, 3.4, 0.9], 2.2),
          Path(k, [[5.0, 3.4, 0.9], [5.25, 3.4, 0.9], [5.25, 3.4, 0.72]], 2),
          Box({ ...c, x: 4.95, y: 3.25, w: 0.5, d: 0.5, h: 0.08 }),
        ]
      : [
          // outlet down to the field, then drip lines along the crop rows
          Path(k, [[6.4, 2.05, 1.72], [6.4, 2.05, 0], [6.4, 4.4, 0]], 1.6),
          ...[3.45, 3.85, 4.25].flatMap((y) => [
            L(k, [0.9, y, 0], [6.4, y, 0], 1),
            ...range(1.1, 6.1, 0.5).map((x) => Path(k, [[x - 0.08, y - 0.04, 0.22], [x, y, 0], [x + 0.08, y + 0.04, 0.22]], 1)),
          ]),
        ]),
  ]);
}

const waterPumping: ArtDef = {
  label: "Illustration of solar water pumping for irrigation: panels power a borehole pump that fills a raised tank feeding drip lines in a field.",
  u: 24,
  build: (k) => pumpingScene(k, false),
};

const waterPumpingDomestic: ArtDef = {
  label: "Illustration of solar water pumping for domestic use: panels power a borehole pump that fills a raised tank piped to a home and a standpipe tap.",
  u: 24,
  build: (k) => pumpingScene(k, true),
};

const educationHealthcare: ArtDef = {
  label: "Illustration of hybrid energy for a school and a clinic sharing a solar array and battery, joined by a live line.",
  u: 20,
  build: (k) => {
    const c = k;
    const [cx, cy] = k.iso.p(7.8, 5.25, 0.85);
    return keyed([
      Ground({ ...c, w: 9, d: 7 }),
      PanelRow({ iso: k.iso, t: k.t, x: 0.6, y: 0.6, len: 3.6, cols: 5 }),
      PanelRow({ iso: k.iso, t: k.t, x: 0.6, y: 1.8, len: 3.6, cols: 5 }),
      Box({ ...c, x: 5, y: 0.7, w: 1.4, d: 0.9, h: 0.9 }),
      FaceX(k, 6.4, 0.95, 0.3, 0.16, 0.4, k.t.live),
      Baobab({ ...c, x: 8.2, y: 0.9, s: 0.75 }),
      Box({ ...c, x: 0.8, y: 3.8, w: 3.2, d: 1.6, h: 1.1, children: keyed([0, 1, 2, 3].map((i) => WindowY({ iso: k.iso, t: k.t, x: 1.1 + i * 0.75, y: 5.4, z: 0.35, w: 0.38, h: 0.45 }))) }),
      FaceY(k, 1.1, 5.4, 0.35, 0.38, 0.45, k.t.live),
      GableRoof({ ...c, x: 0.8, y: 3.8, z: 1.1, w: 3.2, d: 1.6, rise: 0.7 }),
      Box({ ...c, x: 5.4, y: 4.2, w: 2.4, d: 1.6, h: 1 }),
      WindowY({ iso: k.iso, t: k.t, x: 5.7, y: 5.8, z: 0.3, w: 0.5, h: 0.42 }),
      FaceX(k, 7.8, 4.5, 0.3, 0.45, 0.42, k.t.live),
      <g key="cross" stroke={k.t.line} strokeWidth="2.2" strokeLinecap="square">
        <line x1={cx} y1={cy - 7} x2={cx} y2={cy + 7} />
        <line x1={cx - 6} y1={cy - 3.5} x2={cx + 6} y2={cy + 3.5} />
      </g>,
      PowerLine({ iso: k.iso, t: k.t, h: 1.8, poles: [[6.8, 2.2], [4.6, 3.2], [2.4, 3.4]], animate: false }),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Power generating sets
// ---------------------------------------------------------------------------------------------------------------

const dieselGenerator: ArtDef = {
  label: "Illustration of a soundproof-canopy diesel generator on its fuel-tank base, with the running lamp lit.",
  u: 26,
  build: (k) => keyed([Ground({ ...k, w: 4.6, d: 7.2, thick: 0.35 }), canopySet(k, 1.1, 0.9, 5.2)]),
};

const gasGenerator: ArtDef = {
  label: "Illustration of a gas generator fed from a horizontal gas tank on saddles, with the running lamp lit.",
  u: 24,
  build: (k) => {
    const c = k;
    const tank: V3 = [1.7, 1.0, 1.05];
    return keyed([
      Ground({ ...c, w: 7.0, d: 6.2, thick: 0.35 }),
      Box({ ...c, x: 1.2, y: 1.6, w: 1.0, d: 0.3, h: 0.45 }),
      Box({ ...c, x: 1.2, y: 3.8, w: 1.0, d: 0.3, h: 0.45 }),
      Cyl(k, tank, "y", 3.7, 0.75, { children: <>{Band(k, [1.7, 1.35, 1.05], 0.75, "y")}{Band(k, [1.7, 4.35, 1.05], 0.75, "y")}</> }),
      Cyl(k, [1.7, 2.75, 1.78], "z", 0.25, 0.1),
      Disc(k, [1.7, 2.75, 2.08], 0.17, "z"),
      // supply pipe with a valve wheel
      L(k, [2.36, 2.85, 1.4], [3.75, 2.85, 1.4], 2.2),
      Disc(k, [3.05, 2.85, 1.4], 0.16, "x"),
      canopySet(k, 3.7, 1.0, 4.0),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Equipment & machinery
// ---------------------------------------------------------------------------------------------------------------







// ---------------------------------------------------------------------------------------------------------------
// Agricultural equipment
// ---------------------------------------------------------------------------------------------------------------


const discHarrow: ArtDef = {
  label: "Illustration of a disc harrow: two gangs of discs under a frame with a hitch, beside freshly worked furrows.",
  u: 26,
  build: (k) => {
    const c = k;
    const ys = range(1.35, 3.35, 0.4);
    const gang = (x: number) => [L(k, [x, 1.2, 0.45], [x, 3.5, 0.45], 1.6), ...ys.map((y) => <g key={y}>{Disc(k, [x, y, 0.45], 0.42, "y")}{Disc(k, [x, y + 0.01, 0.45], 0.2, "y", k.t.side, 1)}</g>)];
    const beam = (x: number, y: number, w: number, d: number) => Box({ ...c, x, y, z: 0.95, w, d, h: 0.16 });
    return keyed([
      Ground({ ...c, w: 7.0, d: 4.6, thick: 0.35 }),
      ...range(1.0, 3.8, 0.28).map((y) => L(k, [0.25, y, 0], [1.55, y, 0], 0.9)),
      ...gang(2.4),
      ...gang(3.8),
      ...[1.5, 3.2].flatMap((y) => [L(k, [2.0, y, 0.95], [2.4, y, 0.5], 1.4), L(k, [4.25, y, 0.95], [3.8, y, 0.5], 1.4)]),
      beam(1.9, 1.1, 2.5, 0.16),
      beam(1.9, 1.1, 0.16, 2.6),
      beam(4.25, 1.1, 0.16, 2.6),
      beam(1.9, 3.54, 2.5, 0.16),
      L(k, [4.4, 1.6, 1.03], [5.85, 2.3, 0.65], 2),
      L(k, [4.4, 3.0, 1.03], [5.85, 2.3, 0.65], 2),
      L(k, [4.33, 2.3, 1.11], [4.9, 2.3, 1.7], 1.6),
      L(k, [4.9, 2.3, 1.7], [5.85, 2.3, 0.65], 1),
      Disc(k, [5.9, 2.3, 0.65], 0.1, "z"),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Fallback
// ---------------------------------------------------------------------------------------------------------------

const crate: ArtDef = {
  label: "Illustration of a crated product on a pallet.",
  u: 30,
  build: (k) => {
    const c = k;
    return keyed([
      Ground({ ...c, w: 4.0, d: 4.0, thick: 0.3 }),
      Box({ ...c, x: 0.9, y: 0.9, w: 2.2, d: 2.2, h: 0.25 }),
      Box({ ...c, x: 0.95, y: 0.95, z: 0.25, w: 2.1, d: 2.1, h: 1.6 }),
      ...[0.65, 1.05, 1.45].map((z) => L(k, [3.05, 0.95, z], [3.05, 3.05, z], 1)),
      L(k, [3.05, 0.95, 0.25], [3.05, 3.05, 1.85], 1.3),
      ...[0.65, 1.05, 1.45].map((z) => L(k, [0.95, 3.05, z], [3.05, 3.05, z], 1)),
    ]);
  },
};

/** Keyed by category slug (subcategories from the 2026 profile); top-level categories borrow one of them. */
export const ART: Record<string, ArtDef> = {
  "solar-mini-grids": miniGrid,
  "home-business-solar": homeBusinessSolar,
  "solar-water-pumping": waterPumping,
  "solar-water-pumping-domestic": waterPumpingDomestic,
  "education-healthcare-energy": educationHealthcare,
  "diesel-generators": dieselGenerator,
  "gas-generators": gasGenerator,
  "earthmoving-construction": excavator,
  "mobile-elevating-work-platforms": scissorLift,
  "lifting-equipment": towerCrane,
  "concrete-equipment": truckMixer,
  "foundation-mining-industrial": drillingRig,
  "emergency-response-equipment": fireTruck,
  tractors: tractor,
  "agricultural-implements": discHarrow,
  generic: crate,
  ...POWER_ART,
  ...EARTHMOVING_ART,
  ...LIFTING_ART,
  ...INDUSTRIAL_ART,
  ...EMERGENCY_ART,
  ...FARM_ART,
  "tractor-cab": tractorCab,
};

export const TOP_LEVEL_ART: Record<string, string> = {
  solar: "solar-mini-grids",
  "power-generating-sets": "diesel-generators",
  "equipment-machinery": "earthmoving-construction",
  "agricultural-equipment": "tractors",
};
