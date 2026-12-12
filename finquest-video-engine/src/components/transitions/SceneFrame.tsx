import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, prog} from '../../engine/anim';
import type {TransitionName} from '../../engine/types';

export const TDUR: Record<TransitionName, number> = {
  cut: 0,
  fade: 12,
  'slide-left': 16,
  'slide-up': 16,
  'zoom-in': 14,
  'zoom-out': 14,
  iris: 16,
  wipe: 14,
  blur: 12,
  flash: 8,
};

type Style = React.CSSProperties;

const enter = (t: TransitionName, p: number): Style => {
  switch (t) {
    case 'cut':
      return {};
    case 'fade':
      return {opacity: p};
    case 'slide-left':
      return {transform: `translateX(${(1 - p) * 1080}px)`};
    case 'slide-up':
      return {transform: `translateY(${(1 - p) * 700}px)`, opacity: p};
    case 'zoom-in':
      return {transform: `scale(${0.82 + 0.18 * p})`, opacity: p};
    case 'zoom-out':
      return {transform: `scale(${1.3 - 0.3 * p})`, opacity: p};
    case 'iris':
      return {clipPath: `circle(${p * 125}% at 50% 48%)`};
    case 'wipe':
      return {clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`};
    case 'blur':
      return {filter: `blur(${(1 - p) * 24}px)`, opacity: p};
    case 'flash':
      return {opacity: p};
  }
};

const exit = (t: TransitionName, p: number): Style => {
  switch (t) {
    case 'cut':
      return {};
    case 'fade':
      return {opacity: 1 - p};
    case 'slide-left':
      return {transform: `translateX(${-p * 1080}px)`};
    case 'slide-up':
      return {transform: `translateY(${-p * 700}px)`, opacity: 1 - p};
    case 'zoom-in':
      return {transform: `scale(${1 + 0.6 * p})`, opacity: 1 - p};
    case 'zoom-out':
      return {transform: `scale(${1 - 0.25 * p})`, opacity: 1 - p};
    case 'iris':
      return {opacity: 1 - p * 0.6};
    case 'wipe':
      return {opacity: 1 - p * 0.5};
    case 'blur':
      return {filter: `blur(${p * 24}px)`, opacity: 1 - p};
    case 'flash':
      return {opacity: 1 - p};
  }
};

/** Wraps a scene: applies its own entrance and the next scene's matching exit. */
export const SceneFrame: React.FC<{inT: TransitionName; outT: TransitionName | null; dur: number; children: React.ReactNode}> = ({inT, outT, dur, children}) => {
  const f = useCurrentFrame();
  const di = TDUR[inT];
  const pIn = di ? prog(f, 0, di, EASE.inOut) : 1;
  const dOut = outT ? TDUR[outT] : 0;
  const pOut = outT && dOut ? prog(f, dur, dOut, EASE.inOut) : 0;
  const a = pIn < 1 ? enter(inT, pIn) : {};
  const b = pOut > 0 && outT ? exit(outT, pOut) : {};
  const style: Style = {
    ...a,
    ...b,
    transform: [a.transform, b.transform].filter(Boolean).join(' ') || undefined,
    opacity: (a.opacity === undefined ? 1 : (a.opacity as number)) * (b.opacity === undefined ? 1 : (b.opacity as number)),
    filter: [a.filter, b.filter].filter(Boolean).join(' ') || undefined,
  };
  const flash = inT === 'flash' ? Math.max(0, 1 - f / 9) * 0.35 : 0;
  return (
    <AbsoluteFill style={style}>
      {children}
      {flash > 0 ? <AbsoluteFill style={{background: '#fff', opacity: flash}} /> : null}
    </AbsoluteFill>
  );
};
