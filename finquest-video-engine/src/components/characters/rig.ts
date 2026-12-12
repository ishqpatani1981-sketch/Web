// FINQUEST character rig. Side-view figure, all angles in degrees.
// Limb angles are measured from "hanging straight down"; positive = toward
// the direction the figure faces. Elbow/knee angles are relative bends.

export type Pose = {
  lean: number; // torso tilt (+ forward)
  head: number; // head tilt relative to torso
  armF: [number, number]; // front arm [shoulder, elbow]
  armB: [number, number]; // back arm
  legF: [number, number]; // front leg [hip, knee]  (knee negative = bends back)
  legB: [number, number];
  lift?: number; // px raised off the ground (jumps)
};

export const L = {
  torso: 96,
  shoulder: 86, // shoulder height along torso
  neck: 38, // neck→head centre
  headR: 31,
  upperArm: 54,
  foreArm: 52,
  thigh: 64,
  shin: 62,
};

export const POSES = {
  stand: {lean: 0, head: 0, armF: [6, 8], armB: [-6, 10], legF: [4, -2], legB: [-4, -2]},
  relaxed: {lean: -1, head: -2, armF: [10, 14], armB: [-8, 12], legF: [6, -3], legB: [-6, -2]},
  think: {lean: 2, head: -8, armF: [40, 140], armB: [40, 70], legF: [5, -2], legB: [-5, -2]},
  surprised: {lean: -6, head: -8, armF: [150, 25], armB: [-150, -25], legF: [8, -6], legB: [-8, -6]},
  cheer: {lean: -3, head: -10, armF: [165, 10], armB: [-165, -10], legF: [10, -8], legB: [-10, -8]},
  point: {lean: 3, head: -4, armF: [108, 0], armB: [-10, 16], legF: [8, -3], legB: [-6, -2]},
  pointUp: {lean: 0, head: -14, armF: [150, 0], armB: [-8, 14], legF: [6, -3], legB: [-6, -2]},
  hold: {lean: 2, head: 4, armF: [62, 38], armB: [52, 48], legF: [5, -2], legB: [-5, -2]},
  give: {lean: 6, head: 2, armF: [88, 6], armB: [76, 14], legF: [14, -4], legB: [-8, -6]},
  slump: {lean: 14, head: 18, armF: [4, 2], armB: [-2, 4], legF: [2, -6], legB: [-2, -6]},
  sit: {lean: -4, head: 0, armF: [40, 44], armB: [30, 50], legF: [90, -92], legB: [84, -88]},
  sitThink: {lean: 4, head: -6, armF: [30, 132], armB: [48, 60], legF: [90, -92], legB: [84, -88]},
  shrug: {lean: -2, head: 8, armF: [35, 110], armB: [-35, -110], legF: [5, -2], legB: [-5, -2]},
  push: {lean: 18, head: -4, armF: [96, 6], armB: [88, 14], legF: [34, -10], legB: [-30, -18]},
  reach: {lean: 4, head: -12, armF: [140, 6], armB: [-10, 20], legF: [4, -2], legB: [-14, -4], lift: 4},
  catchRain: {lean: -2, head: -18, armF: [150, -12], armB: [-6, 12], legF: [6, -3], legB: [-6, -2]},
  tap: {lean: 4, head: 6, armF: [74, 46], armB: [-8, 12], legF: [6, -2], legB: [-6, -2]},
  kneel: {lean: 6, head: 6, armF: [40, 40], armB: [10, 20], legF: [88, -88], legB: [-4, -86]},
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix2 = (a: [number, number], b: [number, number], t: number): [number, number] => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

export const blend = (a: Pose, b: Pose, t: number): Pose => ({
  lean: mix(a.lean, b.lean, t),
  head: mix(a.head, b.head, t),
  armF: mix2(a.armF, b.armF, t),
  armB: mix2(a.armB, b.armB, t),
  legF: mix2(a.legF, b.legF, t),
  legB: mix2(a.legB, b.legB, t),
  lift: mix(a.lift ?? 0, b.lift ?? 0, t),
});

export const pose = (name: PoseName): Pose => POSES[name] as Pose;

/** Walk cycle. phase in cycles (1 = full stride pair). */
export const walk = (phase: number, energy = 1): Pose => {
  const p = phase * Math.PI * 2;
  const s = Math.sin(p);
  const kF = -6 - 34 * Math.max(0, Math.sin(p + Math.PI * 0.55));
  const kB = -6 - 34 * Math.max(0, Math.sin(p + Math.PI * 1.55));
  return {
    lean: 4 * energy,
    head: -2,
    legF: [26 * s * energy, kF * energy],
    legB: [-26 * s * energy, kB * energy],
    armF: [-20 * s * energy, 18 + 8 * energy],
    armB: [20 * s * energy, 18 + 8 * energy],
    lift: Math.abs(Math.cos(p)) * 4 * energy,
  };
};

/** Run cycle. */
export const run = (phase: number, energy = 1): Pose => {
  const p = phase * Math.PI * 2;
  const s = Math.sin(p);
  const kF = -20 - 80 * Math.max(0, Math.sin(p + Math.PI * 0.6));
  const kB = -20 - 80 * Math.max(0, Math.sin(p + Math.PI * 1.6));
  return {
    lean: 14 * energy,
    head: -8,
    legF: [44 * s * energy, kF * energy],
    legB: [-44 * s * energy, kB * energy],
    armF: [-46 * s * energy, 92],
    armB: [46 * s * energy, 92],
    lift: Math.abs(Math.cos(p)) * 16 * energy,
  };
};

/** Subtle breathing / weight shift layered on any pose. */
export const idle = (base: Pose, t: number, seed = 0): Pose => ({
  ...base,
  lean: base.lean + Math.sin(t * 1.6 + seed) * 1.2,
  head: base.head + Math.sin(t * 1.1 + seed * 2) * 2,
  armF: [base.armF[0] + Math.sin(t * 1.6 + seed) * 2, base.armF[1]],
  armB: [base.armB[0] - Math.sin(t * 1.6 + seed) * 2, base.armB[1]],
});

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number, len: number) => [Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len] as const;

export type Joints = {
  hip: [number, number];
  neck: [number, number];
  shoulder: [number, number];
  head: [number, number];
  armF: [number, number][]; // shoulder, elbow, hand
  armB: [number, number][];
  legF: [number, number][]; // hip, knee, foot
  legB: [number, number][];
};

/** Forward kinematics. Output is in local px with y down and feet on y=0. */
export const solve = (p: Pose): Joints => {
  const hip: [number, number] = [0, 0];
  const up = (deg: number, len: number): [number, number] => [Math.sin(rad(deg)) * len, -Math.cos(rad(deg)) * len];
  const neckV = up(p.lean, L.torso);
  const neck: [number, number] = [hip[0] + neckV[0], hip[1] + neckV[1]];
  const shV = up(p.lean, L.shoulder);
  const shoulder: [number, number] = [shV[0], shV[1]];
  const headV = up(p.lean + p.head, L.neck);
  const head: [number, number] = [neck[0] + headV[0], neck[1] + headV[1]];

  const limb = (origin: [number, number], a: [number, number], l1: number, l2: number, base: number) => {
    const d1 = dir(base + a[0], l1);
    const j1: [number, number] = [origin[0] + d1[0], origin[1] + d1[1]];
    const d2 = dir(base + a[0] + a[1], l2);
    const j2: [number, number] = [j1[0] + d2[0], j1[1] + d2[1]];
    return [origin, j1, j2];
  };
  const armF = limb(shoulder, p.armF, L.upperArm, L.foreArm, p.lean);
  const armB = limb(shoulder, p.armB, L.upperArm, L.foreArm, p.lean);
  const legF = limb(hip, p.legF, L.thigh, L.shin, 0);
  const legB = limb(hip, p.legB, L.thigh, L.shin, 0);

  // drop everything so the lowest foot touches y=0, then apply lift
  const low = Math.max(legF[2][1], legB[2][1], legF[1][1], legB[1][1]);
  const dy = -low - (p.lift ?? 0);
  const sh = (pt: [number, number]): [number, number] => [pt[0], pt[1] + dy];
  return {
    hip: sh(hip),
    neck: sh(neck),
    shoulder: sh(shoulder),
    head: sh(head),
    armF: armF.map(sh),
    armB: armB.map(sh),
    legF: legF.map(sh),
    legB: legB.map(sh),
  };
};
