import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v03: VideoEntry = {
  script,
  scenes: {hook: S.Hook, meet: S.Meet, coffee: S.Coffee, snack: S.Snack, sub: S.Sub, total: S.Total, feel: S.Feel, rule: S.Rule, fair: S.Fair, cut: S.Cut, end: S.End},
  openings: {monthly: S.Monthly},
  bg: {shafts: [0.62], seed: 3, grid: true},
};
