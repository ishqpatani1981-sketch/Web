import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v02: VideoEntry = {
  script,
  scenes: {
    hook: S.Hook,
    meet: S.Meet,
    plan: S.Plan,
    progress: S.Progress,
    complete: S.Complete,
    rewind: S.RewindScene,
    without: S.Without,
    with: S.With,
    refill: S.Refill,
    point: S.Point,
    end: S.End,
  },
  openings: {countUp: S.CountUp},
  bg: {shafts: [0.5], seed: 2},
};
