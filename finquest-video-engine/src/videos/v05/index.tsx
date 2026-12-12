import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v05: VideoEntry = {
  script,
  scenes: {hook: S.Hook, meet: S.Meet, alex: S.Alex, alexyear: S.AlexYear, jordan: S.Jordan, jordanyear: S.JordanYear, why: S.Why, name: S.Name, how: S.How, end: S.End},
  openings: {orderFirst: S.OrderFirst},
  bg: {shafts: [0.25, 0.75], seed: 5},
};
