import {Easing, interpolate, spring} from 'remotion';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.5, 0, 0.75, 0),
  soft: Easing.bezier(0.33, 1, 0.68, 1),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};

/** 0→1 progress between frame `start` and `start+dur` with easing. */
export const prog = (frame: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(frame, [start, start + Math.max(1, dur)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

/** Map frame through keyframes [[f, v], ...] with easing between each pair. */
export const keys = (frame: number, kf: [number, number][], ease = EASE.inOut) => {
  if (frame <= kf[0][0]) return kf[0][1];
  for (let i = 0; i < kf.length - 1; i++) {
    const [f0, v0] = kf[i];
    const [f1, v1] = kf[i + 1];
    if (frame <= f1) return v0 + (v1 - v0) * ease(clamp((frame - f0) / Math.max(1, f1 - f0)));
  }
  return kf[kf.length - 1][1];
};

export const pop = (frame: number, start: number, fps = 30, damping = 13, stiffness = 170) =>
  spring({frame: frame - start, fps, config: {damping, stiffness, mass: 0.7}});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth 0→1→0 pulse centred on `at` lasting `dur` frames. */
export const pulse = (frame: number, at: number, dur = 12) => {
  const t = (frame - at) / dur;
  if (t < 0 || t > 1) return 0;
  return Math.sin(Math.PI * t);
};

/** Fade in at `a` and out at `b` (frames), `d` frames each side. */
export const window = (frame: number, a: number, b: number, d = 8) =>
  Math.min(prog(frame, a, d, EASE.soft), 1 - prog(frame, b - d, d, EASE.soft));

/** Deterministic pseudo-random in [0,1). */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Continuous value-noise wobble for idle motion. */
export const wobble = (t: number, seed = 1) =>
  Math.sin(t * 0.9 + seed) * 0.6 + Math.sin(t * 2.3 + seed * 3.1) * 0.3 + Math.sin(t * 5.1 + seed * 7.7) * 0.1;
