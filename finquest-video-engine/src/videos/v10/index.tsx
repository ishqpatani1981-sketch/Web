import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v10: VideoEntry = {
  script,
  scenes: {hook: S.Hook, meet: S.Meet, without: S.Without, with: S.With, what: S.What, where: S.Where, howmuch: S.HowMuch, start: S.Start, refill: S.Refill, end: S.End},
  openings: {boringAccount: S.BoringAccount},
  bg: {shafts: [0.5, 0.2], seed: 10},
};
