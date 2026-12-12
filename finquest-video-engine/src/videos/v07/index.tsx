import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v07: VideoEntry = {
  script,
  scenes: {hook: S.Hook, rules: S.Rules, c1: S.C1, c2: S.C2, c3: S.C3, c4: S.C4, c5: S.C5, c6: S.C6, tally: S.Tally, choice: S.Choice, lesson: S.Lesson, trick: S.Trick, end: S.End},
  openings: {speedRound: S.SpeedRound},
  bg: {shafts: [0.5, 0.2], seed: 7},
};
