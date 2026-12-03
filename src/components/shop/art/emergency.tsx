// Emergency-response equipment (2026 profile): fire trucks by type, fire-fighting robot, specialist rescue tools,
// water rescue, forest-fire tender and disaster-response vehicle. Red is used only on live parts: light bars,
// warning lamps, lit floodlights.
import type { ReactNode } from "react";
import { Box, Ground } from "@/components/art/iso-kit";
import { Band, Beam, Crawler, Cyl, Disc, FaceX, FaceY, L, LiveBlock, Path, PolyY, Ram, Solid, Tyre, type Kit, type V3 } from "./kit";
import { truckCab } from "./machines";
import { basket, guards, keyed, ladder, outrigger, rad, railing, steps, teleBoom, toward, tyres, type XZ } from "./parts";
import type { ArtDef } from "./scenes";

const Y0 = 1.45;
const Y1 = 3.25;
const YC = (Y0 + Y1) / 2;

type FireOpts = { axles: number[]; x1: number; crew?: boolean; r?: number; bodyH?: number; chevron?: boolean; zf?: number; jacks?: number[] };

/** Fire-truck chassis, locker body and cab; `mid` is drawn between the body and the near-side wheels. */
function fireBase(k: Kit, o: FireOpts, mid: ReactNode[]) {
  const c = k;
  const r = o.r ?? 0.5;
  const zf = o.zf ?? 0.68;
  const bodyH = o.bodyH ?? 1.55;
  const cabX = o.x1 - (o.crew ? 1.85 : 1.45);
  const lockerW = (cabX - 0.6) / Math.max(1, Math.round((cabX - 0.6) / 1.35));
  return keyed([
    ...(o.jacks ?? []).map((x) => outrigger(k, x, Y0, 1.0, -1, 0.5, 0.24)),
    tyres(k, o.axles, Y0 - 0.38, r, 0.4, { chevron: o.chevron }),
    Box({ ...c, x: 0.45, y: Y0, z: zf, w: cabX - 0.45, d: Y1 - Y0, h: bodyH }),
    ...steps(0.6, cabX - lockerW, lockerW).flatMap((x) => [
      FaceY(k, x, Y1, zf + 0.17, lockerW - 0.1, bodyH - 0.35),
      ...steps(zf + 0.3, zf + bodyH - 0.3, 0.09).map((z) => L(k, [x + 0.05, Y1, z], [x + lockerW - 0.15, Y1, z], 0.6)),
      L(k, [x + 0.15, Y1, zf + 0.24], [x + lockerW - 0.25, Y1, zf + 0.24], 1.6),
    ]),
    FaceY(k, 0.5, Y1, zf - 0.13, cabX - 0.5, 0.1),
    Disc(k, [0.47, Y1 - 0.02, zf + bodyH - 0.15], 0.07, "x", k.t.live, 0.6),
    ...mid,
    truckCab(k, cabX, o.x1, Y0, Y1, zf + 0.07, zf + 2.07, { crew: o.crew }),
    LiveBlock(k, cabX + 0.55, Y0 + 0.25, zf + 2.07, 0.32, Y1 - Y0 - 0.5, 0.14),
    FaceX(k, o.x1, Y0 + 0.05, zf + 0.17, 0.2, 0.14, k.t.live),
    FaceX(k, o.x1, Y1 - 0.25, zf + 0.17, 0.2, 0.14, k.t.live),
    tyres(k, o.axles, Y1, r, 0.4, { chevron: o.chevron }),
    guards(k, o.axles, Y1 + 0.42, r),
    ...(o.jacks ?? []).map((x) => outrigger(k, x, Y1, 1.0, 1, 0.5, 0.24)),
  ]);
}

/** Roof monitor: a base, a swivel and a raised barrel with nozzle. */
function monitor(k: Kit, x: number, y: number, z: number, ang = 30, len = 0.8) {
  const tip = toward([x, z + 0.35], rad(ang), len);
  return keyed([
    Cyl(k, [x, y, z], "z", 0.25, 0.12),
    Disc(k, [x, y + 0.13, z + 0.3], 0.08, "y"),
    Beam(k, [x, z + 0.35], tip, 0.12, y - 0.06, y + 0.06),
    Cyl(k, [tip[0], y, tip[1]], "x", 0.18, 0.07, { r2: 0.04 }),
  ]);
}

const fireDef = (label: string, u: number, gw: number, gd: number, draw: (k: Kit) => ReactNode): ArtDef => ({
  label,
  u,
  build: (k) => keyed([Ground({ ...k, w: gw, d: gd, thick: 0.35 }), draw(k)]),
});

const aerialPlatform = fireDef(
  "Illustration of an aerial platform fire truck: crew cab with a lit light bar, locker body, outriggers on pads, a turntable with folding lower boom and telescopic upper boom, and a rescue basket with a water monitor.",
  14, 10.2, 5.4,
  (k) => {
    const pivot: XZ = [1.5, 2.65];
    const lowTip = toward(pivot, rad(72), 4.2);
    const upper = teleBoom(k, lowTip, rad(42), [3.0, 2.6], 0.36, YC - 0.2, YC + 0.2);
    const jib = toward(upper.tip, rad(0), 0.8);
    return fireBase(k, { axles: [1.55, 2.75, 6.25], x1: 7.15, crew: true, jacks: [1.0, 4.6] }, [
      Cyl(k, [1.5, YC, 2.23], "z", 0.25, 0.75),
      Box({ ...k, x: 0.9, y: YC - 0.5, z: 2.48, w: 1.2, d: 1.0, h: 0.45 }),
      Beam(k, pivot, lowTip, 0.45, YC - 0.26, YC + 0.26),
      Ram(k, [2.1, 2.6], toward(pivot, rad(72), 2.2), YC + 0.3, 0.55, 0.22, 0.1),
      ...upper.nodes,
      Ram(k, toward(lowTip, rad(250), 1.0), toward(lowTip, rad(42), 1.6), YC + 0.25, 0.55, 0.18, 0.08),
      Beam(k, upper.tip, jib, 0.2, YC - 0.1, YC + 0.1),
      basket(k, jib[0] - 0.1, YC - 0.85, jib[1] - 0.9, 0.9, 1.7, 1.05),
      monitor(k, jib[0] + 0.6, YC + 0.6, jib[1] + 0.2, 10, 0.5),
    ]);
  },
);

const waterTower = fireDef(
  "Illustration of a water-tower fire truck: crew cab with a lit light bar, locker body, outriggers on pads, and a raised telescopic water tower boom carrying the waterway pipe to a monitor nozzle at its tip.",
  15, 10.2, 5.4,
  (k) => {
    const pivot: XZ = [1.0, 2.7];
    const boom = teleBoom(k, pivot, rad(52), [3.2, 2.9, 2.6], 0.42, YC - 0.24, YC + 0.24);
    return fireBase(k, { axles: [1.55, 2.75, 6.25], x1: 7.15, crew: true, jacks: [1.0, 4.6] }, [
      Box({ ...k, x: 0.55, y: YC - 0.45, z: 2.23, w: 1.0, d: 0.9, h: 0.5 }),
      ...boom.nodes,
      Path(k, [[pivot[0], YC + 0.3, pivot[1] + 0.3], [boom.tip[0], YC + 0.3, boom.tip[1] + 0.25]], 2),
      Ram(k, [2.6, 2.3], toward(pivot, rad(52), 2.6), YC + 0.3, 0.55, 0.24, 0.1),
      monitor(k, boom.tip[0], YC, boom.tip[1], -20, 0.6),
    ]);
  },
);

const rescueTruck = fireDef(
  "Illustration of a rescue fire truck: crew cab with a lit light bar, tall roller-shutter locker body, roof equipment boxes and ladder rack, a folded floodlight mast and a front winch.",
  17, 8.8, 5.0,
  (k) =>
    keyed([
      fireBase(k, { axles: [1.55, 5.85], x1: 7.15, crew: true, bodyH: 1.95 }, [
        Box({ ...k, x: 0.8, y: Y0 + 0.1, z: 2.63, w: 1.6, d: 0.8, h: 0.35 }),
        Box({ ...k, x: 2.6, y: Y0 + 0.1, z: 2.63, w: 1.4, d: 0.8, h: 0.35 }),
        ladder(k, [0.7, Y1 - 0.65, 2.7], [5.0, Y1 - 0.65, 2.7], 0.45, "y", 0.35),
        Cyl(k, [3.9, Y0 + 0.45, 2.75], "x", 1.2, 0.08),
        LiveBlock(k, 5.05, Y0 + 0.25, 2.63, 0.2, 0.6, 0.18),
      ]),
      Box({ ...k, x: 7.15, y: 2.0, z: 0.55, w: 0.25, d: 0.7, h: 0.3 }),
      Cyl(k, [7.25, 2.05, 0.7], "y", 0.6, 0.1),
    ]),
);

const foamTanker = fireDef(
  "Illustration of a foam and water tank fire truck: crew cab with a lit light bar, locker body around the water and foam tanks, roof hatches, a roof-mounted monitor and a rear hose reel.",
  17, 8.8, 5.0,
  (k) =>
    fireBase(k, { axles: [1.55, 2.75, 6.25], x1: 7.15, crew: true, bodyH: 1.6 }, [
      Box({ ...k, x: 0.6, y: Y0 + 0.15, z: 2.28, w: 4.55, d: Y1 - Y0 - 0.3, h: 0.08 }),
      ...[1.5, 3.2].map((x) => Cyl(k, [x, YC, 2.36], "z", 0.12, 0.3)),
      railing(k, 0.6, 5.1, Y0 + 0.1, Y1 - 0.1, 2.36, 0.4, 1.2),
      monitor(k, 4.6, YC, 2.36, 25, 0.9),
      Cyl(k, [0.2, Y0 + 0.4, 1.2], "y", Y1 - Y0 - 0.8, 0.42, { children: <>{Band(k, [0.2, YC, 1.2], 0.42, "y", 0.8)}</> }),
    ]),
);

const lightingTruck = fireDef(
  "Illustration of a lighting-tower fire truck: crew cab with a lit light bar, locker body with generator louvres, and a raised telescopic mast carrying a bank of lit floodlights.",
  15, 8.8, 5.0,
  (k) => {
    const mx = 2.2;
    const top = 8.6;
    return fireBase(k, { axles: [1.55, 5.85], x1: 7.15, crew: true }, [
      ...steps(3.3, 4.8, 0.13).map((x) => L(k, [x, Y1, 1.0], [x, Y1, 1.9], 0.6)),
      Box({ ...k, x: mx - 0.3, y: YC - 0.3, z: 2.23, w: 0.6, d: 0.6, h: 0.3 }),
      Cyl(k, [mx, YC, 2.53], "z", 2.2, 0.2),
      Cyl(k, [mx, YC, 4.7], "z", 2.0, 0.15),
      Cyl(k, [mx, YC, 6.7], "z", top - 6.7, 0.11),
      Box({ ...k, x: mx - 0.08, y: YC - 1.1, z: top, w: 0.16, d: 2.2, h: 0.12 }),
      ...[-0.85, -0.3, 0.25, 0.8].map((dy) => keyed([Box({ ...k, x: mx - 0.18, y: YC + dy - 0.2, z: top + 0.12, w: 0.36, d: 0.4, h: 0.4 }), FaceX(k, mx + 0.18, YC + dy - 0.15, top + 0.17, 0.3, 0.3, k.t.live)])),
    ]);
  },
);

const forestFire = fireDef(
  "Illustration of a forest-fire tender: a high-clearance 4×4 with lugged off-road tyres, single cab with a lit light bar, bull bar, a compact tank body with lockers and a roof monitor.",
  20, 7.8, 5.0,
  (k) =>
    keyed([
      fireBase(k, { axles: [1.35, 4.65], x1: 5.9, r: 0.58, chevron: true, zf: 0.95, bodyH: 1.3 }, [
        monitor(k, 3.6, YC, 2.25, 25, 0.8),
        railing(k, 0.6, 4.2, Y0 + 0.1, Y1 - 0.1, 2.25, 0.35, 1.2),
      ]),
      Path(k, [[5.95, Y0 + 0.1, 0.75], [6.25, Y0 + 0.1, 0.75], [6.25, Y0 + 0.1, 1.7], [6.0, Y0 + 0.1, 1.9]], 2),
      Path(k, [[5.95, Y1 - 0.1, 0.75], [6.25, Y1 - 0.1, 0.75], [6.25, Y1 - 0.1, 1.7], [6.0, Y1 - 0.1, 1.9]], 2),
      ...[0.95, 1.3, 1.65].map((z) => L(k, [6.25, Y0 + 0.1, z], [6.25, Y1 - 0.1, z], 1.4)),
    ]),
);

const disasterResponse = fireDef(
  "Illustration of a disaster-response vehicle: a 6×6 heavy rescue truck on off-road tyres, crew cab with a lit light bar, locker body, a folded knuckle-boom loader crane behind the cab and a floodlight bar.",
  16, 9.4, 5.0,
  (k) =>
    fireBase(k, { axles: [1.4, 2.6, 6.3], x1: 7.6, crew: true, chevron: true, r: 0.55, zf: 0.8 }, [
      Box({ ...k, x: 5.25, y: YC - 0.35, z: 2.35, w: 0.45, d: 0.7, h: 1.4 }),
      Beam(k, [5.5, 3.6], [1.8, 3.2], 0.35, YC - 0.2, YC + 0.2),
      Beam(k, [1.9, 3.0], [4.6, 2.75], 0.3, YC - 0.17, YC + 0.17),
      Ram(k, [5.35, 2.6], [4.3, 3.45], YC + 0.25, 0.55, 0.18, 0.08),
      Path(k, [[4.6, YC, 2.75], [4.6, YC, 2.45], [4.75, YC, 2.35]], 1.6),
      LiveBlock(k, 0.6, Y0 + 0.3, 2.35, 0.25, 1.2, 0.16),
    ]),
);

// ---------------------------------------------------------------------------------------------------------------
// Fire-fighting robot
// ---------------------------------------------------------------------------------------------------------------
const fireRobot: ArtDef = {
  label: "Illustration of a tracked fire-fighting robot: rubber tracks, an armoured body with camera and lamps, a remote-controlled water monitor on top and the fire hose coupled at the back.",
  u: 52,
  build: (k) => {
    const c = k;
    const yc = 1.25;
    return keyed([
      Ground({ ...c, w: 4.2, d: 2.6, thick: 0.15 }),
      Path(k, [[0.6, yc, 0.25], [0.2, yc + 0.2, 0.05], [0.05, yc + 0.8, 0.02], [0.1, 2.3, 0.02]], 3),
      Crawler(k, 0.7, 2.6, 0.55, 1.55, 0.3, 0.42),
      Box({ ...c, x: 0.75, y: 0.8, z: 0.32, w: 1.8, d: 0.85, h: 0.38 }),
      Solid(k, [[0.75, 0.7], [2.55, 0.7], [2.55, 0.8], [2.25, 0.92], [0.85, 0.92]], 0.85, 1.6),
      Cyl(k, [0.62, yc, 0.42], "x", 0.18, 0.1),
      Cyl(k, [1.7, yc, 0.92], "z", 0.12, 0.22),
      Box({ ...c, x: 1.55, y: yc - 0.12, z: 1.04, w: 0.3, d: 0.24, h: 0.2 }),
      Beam(k, [1.75, 1.15], [2.45, 1.55], 0.14, yc - 0.07, yc + 0.07),
      Cyl(k, [2.45, yc, 1.55], "x", 0.3, 0.09, { r2: 0.05 }),
      Box({ ...c, x: 2.3, y: 0.9, z: 0.92, w: 0.16, d: 0.16, h: 0.14 }),
      Disc(k, [2.46, 0.98, 0.99], 0.04, "x", k.t.top, 0.6),
      FaceX(k, 2.55, 0.9, 0.5, 0.14, 0.1, k.t.live),
      FaceX(k, 2.55, 1.46, 0.5, 0.14, 0.1, k.t.live),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Specialist rescue equipment: hydraulic power unit, hose reel, spreader and cutter
// ---------------------------------------------------------------------------------------------------------------
const rescueTools: ArtDef = {
  label: "Illustration of specialist hydraulic rescue equipment: a portable power unit in its frame, a twin-hose reel, and a spreader and a cutter laid out on a mat.",
  u: 58,
  build: (k) => {
    const c = k;
    const flat = (pts: XZ[], z: number, fill = k.t.top) => <polygon points={k.iso.poly(...pts.map(([x, y]) => [x, y, z] as V3))} fill={fill} stroke={k.t.line} strokeWidth={1.2} />;
    const frame = (x: number, y: number, w: number, d: number, h: number) =>
      keyed([
        ...([[x, y], [x + w, y], [x, y + d], [x + w, y + d]] as [number, number][]).map(([a, b]) => L(k, [a, b, 0.02], [a, b, h], 2.2)),
        Path(k, [[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h], [x, y, h]], 2.2),
      ]);
    return keyed([
      Ground({ ...c, w: 3.6, d: 2.6, thick: 0.12 }),
      flat([[1.5, 1.1], [3.3, 1.1], [3.3, 2.4], [1.5, 2.4]], 0.01, k.t.side),
      // power unit
      Box({ ...c, x: 0.32, y: 0.32, z: 0.05, w: 0.5, d: 0.6, h: 0.32 }),
      Cyl(k, [0.57, 0.5, 0.37], "z", 0.08, 0.1),
      Cyl(k, [0.82, 0.75, 0.22], "x", 0.04, 0.1),
      frame(0.28, 0.28, 0.58, 0.68, 0.48),
      // hose reel
      Disc(k, [1.25, 0.35, 0.3], 0.27, "y"),
      Cyl(k, [1.25, 0.38, 0.3], "y", 0.3, 0.17),
      Disc(k, [1.25, 0.68, 0.3], 0.27, "y", "none", 1.2),
      ...[0.73, 0.78].map((y) => Path(k, [[1.25, y, 0.08], [1.4, y + 0.4, 0.02], [1.75, y + 0.65, 0.02], [1.9, 1.55, 0.06]], 1.6)),
      // spreader: body, handle, two arms open
      Cyl(k, [1.75, 1.55, 0.08], "x", 0.55, 0.07),
      Path(k, [[1.85, 1.55, 0.15], [1.85, 1.55, 0.3], [2.15, 1.55, 0.3], [2.15, 1.55, 0.15]], 1.8),
      flat([[2.3, 1.5], [2.95, 1.32], [2.98, 1.38], [2.3, 1.58]], 0.08),
      flat([[2.3, 1.52], [2.95, 1.75], [2.92, 1.82], [2.3, 1.6]], 0.08),
      // cutter: body and curved blades
      Cyl(k, [1.75, 2.05, 0.08], "x", 0.5, 0.07),
      flat([[2.25, 2.0], [2.6, 1.95], [2.75, 2.02], [2.55, 2.05]], 0.08),
      flat([[2.25, 2.1], [2.6, 2.18], [2.75, 2.12], [2.55, 2.08]], 0.08),
      Path(k, [[1.25, 0.8, 0.06], [1.4, 1.5, 0.02], [1.75, 2.05, 0.06]], 1.4),
    ]);
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Water rescue: inflatable rescue boat on its trailer
// ---------------------------------------------------------------------------------------------------------------
const waterRescue: ArtDef = {
  label: "Illustration of water-rescue equipment: a rigid inflatable rescue boat with outboard motor, grab lines and console, on a road trailer.",
  u: 34,
  build: (k) => {
    const c = k;
    const yc = 1.6;
    // The collar tube: a U-shaped loop, drawn as a wide outlined stroke in two halves (far half before the deck kit).
    const half = (side: 1 | -1): V3[] => [
      [0.55, yc + side * 0.5, 0.95],
      [3.2, yc + side * 0.5, 0.95],
      ...[0.25, 0.5, 0.75, 1].map((s): V3 => [3.2 + 1.1 * Math.sin((s * Math.PI) / 2), yc + side * 0.5 * Math.cos((s * Math.PI) / 2), 0.95]),
    ];
    const tube = (side: 1 | -1) =>
      keyed([
        Path(k, half(side), Math.round(0.5 * k.iso.u), { strokeLinecap: "round", strokeLinejoin: "round" }),
        Path(k, half(side), Math.round(0.5 * k.iso.u) - 3, { stroke: k.t.top, strokeLinecap: "round", strokeLinejoin: "round" }),
        ...[1.4, 2.4].map((x) => L(k, [x, yc + side * 0.5, 0.95 - 0.2], [x, yc + side * 0.5, 0.95 + 0.2], 0.8)),
      ]);
    return keyed([
      Ground({ ...c, w: 5.6, d: 3.2, thick: 0.2 }),
      Tyre(k, 1.9, 0.8, 0.3, 0.18, { nuts: 5 }),
      Path(k, [[0.4, 1.05, 0.5], [4.3, 1.05, 0.5], [5.0, yc, 0.45], [4.3, 2.15, 0.5], [0.4, 2.15, 0.5]], 2.2),
      L(k, [5.0, yc, 0.45], [5.0, yc, 0.15], 2),
      Cyl(k, [4.95, yc, 0.08], "x", 0.12, 0.08),
      // hull, far half of the tube, deck and console, near half
      Solid(k, [[0.6, 0.85], [3.6, 0.85], [4.4, 0.95], [4.2, 1.15], [0.6, 1.15]], yc - 0.45, yc + 0.45),
      tube(-1),
      Box({ ...c, x: 1.8, y: yc - 0.25, z: 1.0, w: 0.5, d: 0.5, h: 0.5 }),
      PolyY(k, [[2.3, 1.5], [2.45, 1.75], [1.85, 1.75], [1.8, 1.5]], yc + 0.25),
      Box({ ...c, x: 1.0, y: yc - 0.3, z: 1.0, w: 0.5, d: 0.6, h: 0.3 }),
      // outboard motor on the transom
      Box({ ...c, x: 0.2, y: yc - 0.2, z: 1.0, w: 0.4, d: 0.4, h: 0.55 }),
      Box({ ...c, x: 0.3, y: yc - 0.07, z: 0.45, w: 0.14, d: 0.14, h: 0.55 }),
      tube(1),
      Path(k, steps(0.8, 3.4, 0.4).map((x, i): V3 => [x, yc + 0.74, 0.95 + (i % 2 ? 0.0 : 0.06)]), 0.9),
      Tyre(k, 1.9, 2.2, 0.3, 0.18, { nuts: 5 }),
    ]);
  },
};

export const EMERGENCY_ART: Record<string, ArtDef> = {
  "fire-aerial-platform": aerialPlatform,
  "fire-water-tower": waterTower,
  "fire-rescue": rescueTruck,
  "fire-foam-tanker": foamTanker,
  "fire-lighting-tower": lightingTruck,
  "fire-robot": fireRobot,
  "rescue-tools": rescueTools,
  "water-rescue": waterRescue,
  "forest-fire-tender": forestFire,
  "disaster-response": disasterResponse,
};
