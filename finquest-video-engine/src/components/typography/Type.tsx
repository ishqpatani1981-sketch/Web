import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, accentRGB} from '../../engine/theme';
import {EASE, clamp, pop, prog} from '../../engine/anim';
import {parseMarkup} from '../../engine/markup';

const accentColor = (a?: 'gold' | 'green' | 'red' | 'ink') => (a && a !== 'ink' ? C[a] : C.ink);

/** Light pill label: dark, wide-tracked caps on a white capsule. Crisp, no glow. */
export const Pill: React.FC<{
  x: number;
  y: number;
  text: string;
  at?: number; // frame it pops in
  out?: number; // frame it leaves
  size?: number;
  accent?: 'gold' | 'green' | 'red' | 'ink';
  dark?: boolean; // outlined dark variant
  anchor?: 'center' | 'left';
}> = ({x, y, text, at = 0, out, size = 30, accent = 'ink', dark = false, anchor = 'center'}) => {
  const f = useCurrentFrame();
  const s = pop(f, at, 30, 14, 220);
  const o = clamp(s * 1.4) * (out !== undefined ? 1 - prog(f, out, 8) : 1);
  if (o <= 0.001) return null;
  const bg = dark ? 'rgba(10,10,10,0.92)' : accentColor(accent);
  const fg = dark ? accentColor(accent) : C.dark;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${anchor === 'center' ? '-50%' : '0'}, -50%) scale(${0.85 + 0.15 * s})`,
        opacity: o,
        background: bg,
        color: fg,
        border: dark ? `3px solid ${accentColor(accent)}` : 'none',
        borderRadius: 999,
        padding: `${size * 0.42}px ${size * 0.95}px`,
        fontFamily: FONT.ui,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: size * 0.13,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        lineHeight: 1,
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      }}
    >
      {text}
    </div>
  );
};

/** Small tracked label (kicker). */
export const Kicker: React.FC<{x: number; y: number; text: string; at?: number; size?: number; color?: string; align?: 'center' | 'left' | 'right'; opacity?: number; track?: number; weight?: number}> = ({
  x,
  y,
  text,
  at = 0,
  size = 26,
  color = C.inkSoft,
  align = 'center',
  opacity = 1,
  track = 0.28,
  weight = 700,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 14);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0'}, ${(1 - p) * 10}px)`,
        opacity: p * opacity,
        fontFamily: FONT.ui,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: size * track,
        color,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        textAlign: align,
      }}
    >
      {text}
    </div>
  );
};

/** Big number that counts between values. Label sits above it. */
export const Counter: React.FC<{
  x: number;
  y: number;
  value: number;
  label?: string;
  at?: number;
  format?: (v: number) => string;
  size?: number;
  color?: string;
  align?: 'center' | 'left' | 'right';
  bump?: number; // frame for a small emphasis bump
  opacity?: number;
}> = ({x, y, value, label, at = 0, format = (v) => Math.round(v).toLocaleString('en-GB'), size = 120, color = C.ink, align = 'center', bump, opacity = 1}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 16);
  const b = bump !== undefined ? Math.max(0, Math.sin(clamp((f - bump) / 10) * Math.PI)) : 0;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${tx}, 0)`, opacity: p * opacity, textAlign: align}}>
      {label ? (
        <div
          style={{
            fontFamily: FONT.ui,
            fontWeight: 700,
            fontSize: size * 0.22,
            letterSpacing: size * 0.06,
            color: C.inkSoft,
            textTransform: 'uppercase',
            marginBottom: size * 0.04,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: FONT.num,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1,
          color,
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: -size * 0.02,
          transform: `translateY(${(1 - p) * 16}px) scale(${1 + b * 0.08})`,
          transformOrigin: align === 'center' ? '50% 60%' : align === 'left' ? '0% 60%' : '100% 60%',
          whiteSpace: 'nowrap',
        }}
      >
        {format(value)}
      </div>
    </div>
  );
};

/** Large statement text, revealed word by word. */
export const Headline: React.FC<{
  x: number;
  y: number;
  text: string; // *gold* +green+ ~red~ markup supported
  at?: number;
  size?: number;
  width?: number;
  stagger?: number;
  align?: 'center' | 'left';
  weight?: number;
  out?: number;
}> = ({x, y, text, at = 0, size = 84, width = 860, stagger = 3, align = 'center', weight = 800, out}) => {
  const f = useCurrentFrame();
  const words = parseMarkup(text);
  const fadeOut = out !== undefined ? 1 - prog(f, out, 10) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%)`,
        textAlign: align,
        fontFamily: FONT.ui,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: -size * 0.02,
        color: C.ink,
        opacity: fadeOut,
      }}
    >
      {words.map((w, i) => {
        const p = prog(f, at + i * stagger, 12, EASE.out);
        return (
          <React.Fragment key={i}>
            {w.brk ? <br /> : null}
            <span
              style={{
                display: 'inline-block',
                opacity: p,
                transform: `translateY(${(1 - p) * 0.35 * size}px)`,
                color: w.style ? C[w.style] : C.ink,
                marginRight: size * 0.24,
              }}
            >
              {w.t}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export {accentRGB};
