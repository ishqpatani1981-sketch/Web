import React from 'react';
import {C, FONT, accentRGB, glow} from '../../engine/theme';

export type Series = {
  data: number[]; // y values at evenly spaced x
  color?: string;
  progress?: number; // 0..1 how much of the line is drawn
  width?: number;
  area?: boolean;
  dot?: boolean;
  label?: string; // label shown at the head
  dashed?: boolean;
  smooth?: boolean;
};

type Props = {
  x: number; // left of plot area
  y: number; // top of plot area
  w: number;
  h: number;
  max: number;
  min?: number;
  series: Series[];
  xTicks?: {at: number /*0..1*/; label: string}[];
  yLabel?: string;
  axes?: number; // axis opacity (0 hides)
  grid?: boolean;
  headFormat?: (v: number) => string;
};

const tint = (c: string) => (c === C.green ? accentRGB.green : c === C.red ? accentRGB.red : c === C.gold ? accentRGB.gold : accentRGB.ink);

/** Point at fractional index t (0..n-1) with linear interpolation. */
const at = (d: number[], t: number) => {
  const i = Math.min(d.length - 2, Math.max(0, Math.floor(t)));
  const k = t - i;
  return d[i] + (d[i + 1] - d[i]) * k;
};

/** Animated line chart: lines draw on, a glowing head tracks the latest value. */
export const Chart: React.FC<Props> = ({x, y, w, h, max, min = 0, series, xTicks = [], yLabel, axes = 1, grid = false, headFormat}) => {
  const px = (i: number, n: number) => x + (i / (n - 1)) * w;
  const py = (v: number) => y + h - ((v - min) / (max - min)) * h;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {axes > 0 ? (
        <g opacity={axes} stroke={C.inkSoft} strokeWidth={3} strokeLinecap="round">
          <line x1={x} y1={y - 20} x2={x} y2={y + h} />
          <line x1={x} y1={y + h} x2={x + w + 24} y2={y + h} />
          {grid
            ? [0.25, 0.5, 0.75].map((g) => <line key={g} x1={x} x2={x + w} y1={y + h - g * h} y2={y + h - g * h} strokeWidth={1.5} strokeDasharray="4 10" opacity={0.5} />)
            : null}
          {xTicks.map((t, i) => (
            <g key={i}>
              <line x1={x + t.at * w} x2={x + t.at * w} y1={y + h} y2={y + h + 12} />
              <text
                x={x + t.at * w}
                y={y + h + 44}
                fill={C.inkSoft}
                stroke="none"
                fontFamily={FONT.ui}
                fontWeight={700}
                fontSize={24}
                letterSpacing={3}
                textAnchor="middle"
              >
                {t.label}
              </text>
            </g>
          ))}
          {yLabel ? (
            <text x={x - 8} y={y - 40} fill={C.inkSoft} stroke="none" fontFamily={FONT.ui} fontWeight={800} fontSize={28} textAnchor="middle">
              {yLabel}
            </text>
          ) : null}
        </g>
      ) : null}
      {series.map((s, si) => {
        const n = s.data.length;
        const prog = Math.max(0, Math.min(1, s.progress ?? 1));
        const tEnd = prog * (n - 1);
        const pts: [number, number][] = [];
        for (let i = 0; i <= Math.floor(tEnd); i++) pts.push([px(i, n), py(s.data[i])]);
        if (tEnd > Math.floor(tEnd)) pts.push([px(tEnd, n), py(at(s.data, tEnd))]);
        if (pts.length < 2) return null;
        const color = s.color ?? C.ink;
        const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        const head = pts[pts.length - 1];
        const gid = `area${si}`;
        return (
          <g key={si}>
            {s.area ? (
              <>
                <defs>
                  <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <path d={`${d} L${head[0]},${y + h} L${pts[0][0]},${y + h} Z`} fill={`url(#${gid})`} />
              </>
            ) : null}
            <path
              d={d}
              stroke={color}
              strokeWidth={s.width ?? 7}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? '2 14' : undefined}
              style={{filter: glow(1, tint(color))}}
            />
            {s.dot !== false ? (
              <g style={{filter: glow(1.6, tint(color))}}>
                <circle cx={head[0]} cy={head[1]} r={13} fill={color} />
              </g>
            ) : null}
            {s.label || headFormat ? (
              <text
                x={head[0] + 22}
                y={head[1] - 22}
                fill={color}
                fontFamily={FONT.ui}
                fontWeight={800}
                fontSize={34}
                textAnchor="start"
              >
                {s.label ?? headFormat?.(at(s.data, tEnd))}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

/** Vertical bars that grow in sequence. */
export const Bars: React.FC<{
  x: number;
  base: number; // baseline y
  values: number[];
  max: number;
  h: number; // px height for max
  w: number; // total width
  gap?: number;
  reveal?: number; // how many bars visible (fractional ok)
  color?: (i: number) => string;
  fillOpacity?: number;
}> = ({x, base, values, max, h, w, gap = 0.3, reveal = 999, color = () => C.ink, fillOpacity = 0.14}) => {
  const n = values.length;
  const bw = w / n;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {values.map((v, i) => {
        const k = Math.max(0, Math.min(1, reveal - i));
        if (k <= 0) return null;
        const hh = (v / max) * h * (0.15 + 0.85 * k);
        const col = color(i);
        return (
          <rect
            key={i}
            x={x + i * bw + (bw * gap) / 2}
            y={base - hh}
            width={bw * (1 - gap)}
            height={hh}
            rx={Math.min(6, bw * 0.2)}
            fill={col}
            fillOpacity={fillOpacity + 0.3 * (1 - k)}
            stroke={col}
            strokeWidth={Math.max(2, Math.min(4, bw * 0.12))}
            opacity={k}
            style={{filter: glow(0.7, tint(col))}}
          />
        );
      })}
    </svg>
  );
};
