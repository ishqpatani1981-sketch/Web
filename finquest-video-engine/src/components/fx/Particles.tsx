import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, accentRGB, glow} from '../../engine/theme';
import {rnd} from '../../engine/anim';
import {Coin} from '../objects/Props';

/** Radial sparkle burst at frame `at`. */
export const Burst: React.FC<{x: number; y: number; at: number; color?: string; n?: number; r?: number; seed?: number}> = ({x, y, at, color = C.gold, n = 14, r = 140, seed = 1}) => {
  const f = useCurrentFrame();
  const t = (f - at) / 22;
  if (t < 0 || t > 1) return null;
  const tintKey = color === C.gold ? 'gold' : color === C.green ? 'green' : color === C.red ? 'red' : 'ink';
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(1, accentRGB[tintKey])}}>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + rnd(i + seed) * 0.4;
        const d = r * (0.4 + 0.6 * rnd(i * 3 + seed)) * (1 - Math.pow(1 - t, 3));
        const len = 16 * (1 - t);
        const cx = x + Math.cos(a) * d;
        const cy = y + Math.sin(a) * d;
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(a) * len}
            y2={cy + Math.sin(a) * len}
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={1 - t}
          />
        );
      })}
      <circle cx={x} cy={y} r={20 + 60 * t} fill="none" stroke={color} strokeWidth={3} opacity={(1 - t) * 0.7} />
    </svg>
  );
};

/** Four-point twinkle star. */
export const Twinkle: React.FC<{x: number; y: number; at: number; size?: number; color?: string}> = ({x, y, at, size = 22, color = C.ink}) => {
  const f = useCurrentFrame();
  const t = (f - at) / 18;
  if (t < 0 || t > 1) return null;
  const s = Math.sin(t * Math.PI) * size;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(1)}}>
      <path d={`M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s} Z`} fill={color} />
    </svg>
  );
};

/** Coins falling from above into a target, staggered. */
export const CoinRain: React.FC<{from: number; to: number; x: number; spread?: number; yTop?: number; yLand: number; n?: number; every?: number; seed?: number; r?: number}> = ({
  from,
  to,
  x,
  spread = 120,
  yTop = 200,
  yLand,
  n = 10,
  every,
  seed = 2,
  r = 26,
}) => {
  const f = useCurrentFrame();
  const gap = every ?? Math.max(2, (to - from) / n);
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const start = from + i * gap;
        const t = (f - start) / 16;
        if (t < 0 || t > 1.15) return null;
        const cx = x + (rnd(i + seed) - 0.5) * spread;
        const cy = yTop + (yLand - yTop) * Math.min(1, t * t);
        return <Coin key={i} x={cx} y={cy} r={r} spin={f * 18 + i * 40} o={t > 1 ? 1 - (t - 1) / 0.15 : 1} />;
      })}
    </>
  );
};
