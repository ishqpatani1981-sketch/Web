import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v09: VideoEntry = {
  script,
  scenes: {hook: S.Hook, assume: S.Assume, ella: S.Ella, noah: S.Noah, finish: S.Finish, ellaend: S.EllaEnd, why: S.Why, honest: S.Honest, point: S.Point, best: S.Best, end: S.End},
  openings: {tenEarlier: S.TenEarlier},
  bg: {shafts: [0.5, 0.22], seed: 9},
};
