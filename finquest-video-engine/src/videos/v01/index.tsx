import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v01: VideoEntry = {
  script,
  scenes: {
    hook: S.Hook,
    meet: S.Meet,
    assume: S.Assume,
    year1: S.Year1,
    year2: S.Year2,
    name: S.Name,
    wait: S.Wait,
    reveal: S.Reveal,
    twist: S.Twist,
    why: S.Why,
    risk: S.Risk,
    secret: S.Secret,
    end: S.End,
  },
  openings: {graphFirst: S.GraphFirst},
  bg: {shafts: [0.3, 0.72], seed: 1},
};
