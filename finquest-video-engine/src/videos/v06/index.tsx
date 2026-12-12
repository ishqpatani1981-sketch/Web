import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v06: VideoEntry = {
  script,
  scenes: {hook: S.Hook, gold: S.Gold, notice: S.Notice, spread: S.Spread, example: S.Example, gap: S.Gap, fees: S.Fees, twist: S.Twist, limits: S.Limits, safe: S.Safe, end: S.End},
  openings: {freeAccount: S.FreeAccount},
  bg: {shafts: [0.5, 0.15], seed: 6},
};
