import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v04: VideoEntry = {
  script,
  scenes: {hook: S.Hook, basket: S.BasketScene, rise: S.Rise, ten: S.Ten, name: S.Name, flip: S.Flip, real: S.Real, target: S.Target, savings: S.Savings, end: S.End},
  openings: {basketFirst: S.BasketFirst},
  bg: {shafts: [0.35, 0.8], seed: 4},
};
