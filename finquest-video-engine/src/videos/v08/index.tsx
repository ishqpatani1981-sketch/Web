import type {VideoEntry} from '../../engine/VideoShell';
import {script} from './script';
import * as S from './scenes';

export const v08: VideoEntry = {
  script,
  scenes: {hook: S.Hook, idea: S.Idea, asset: S.Asset, liability: S.Liability, leoassets: S.LeoAssets, leoliab: S.LeoLiab, net: S.Net, car: S.CarCatch, some: S.Some, end: S.End},
  openings: {lookRich: S.LookRich},
  bg: {shafts: [0.5, 0.18], seed: 8},
};
