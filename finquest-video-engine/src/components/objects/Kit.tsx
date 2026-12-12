import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, STROKE, accentRGB, glow} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog, rnd} from '../../engine/anim';
import {Place, type Base} from './Props';

// Second prop set (videos 02–10): HUD bars, receipts, cards, dials, tracks,
// weather and household objects. Same line language as Props.tsx.

const line = (color: string = C.ink, w = STROKE.line) => ({stroke: color, strokeWidth: w, fill: C.fill});
const lineNF = (color: string = C.ink, w = STROKE.line) => ({stroke: color, strokeWidth: w, fill: 'none'});
const tintOf = (c: string): keyof typeof accentRGB => (c === C.gold ? 'gold' : c === C.green ? 'green' : c === C.red ? 'red' : 'ink');

const label = (size: number, color: string = C.ink, weight = 800): React.CSSProperties => ({
  fontFamily: FONT.ui,
  fontWeight: weight,
  fontSize: size,
  color,
  whiteSpace: 'nowrap',
  lineHeight: 1,
});

/** Game-style HUD progress bar ("quest bar", fund meter, budget meter). */
export const Bar: React.FC<{
  x: number; // centre
  y: number; // centre
  w: number;
  h?: number;
  p: number; // 0..1 fill
  color?: string;
  title?: string;
  value?: string;
  segments?: number;
  flash?: number; // 0..1 white flash
  o?: number;
}> = ({x, y, w, h = 46, p, color = C.gold, title, value, segments = 0, flash = 0, o = 1}) => {
  if (o <= 0.001) return null;
  const pp = clamp(p);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, opacity: o}}>
      {title || value ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: -h * 0.95 - 12, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
          <span style={{...label(Math.round(h * 0.5), C.inkSoft, 700), letterSpacing: h * 0.1, textTransform: 'uppercase'}}>{title}</span>
          <span style={{...label(Math.round(h * 0.95), color), fontFamily: FONT.num, fontVariantNumeric: 'tabular-nums'}}>{value}</span>
        </div>
      ) : null}
      <div
        style={{
          position: 'relative',
          width: w,
          height: h,
          borderRadius: h / 2,
          border: `5px solid ${C.ink}`,
          background: C.fill,
          overflow: 'hidden',
          filter: glow(0.6, accentRGB.ink),
        }}
      >
        <div style={{position: 'absolute', left: 4, top: 4, bottom: 4, width: `calc(${pp * 100}% - 8px)`, borderRadius: h / 2, background: color, boxShadow: `0 0 18px rgba(${accentRGB[tintOf(color)]},0.55)`}} />
        {segments > 1
          ? Array.from({length: segments - 1}, (_, i) => (
              <div key={i} style={{position: 'absolute', top: 0, bottom: 0, left: ((i + 1) / segments) * w - 2, width: 3, background: 'rgba(5,5,5,0.55)'}} />
            ))
          : null}
        {flash > 0 ? <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.8}} /> : null}
      </div>
    </div>
  );
};

export type ReceiptLine = {l: string; r: string; at: number; color?: string; cut?: number /* frame it is cut away */};

/** Till receipt that prints line by line; paper grows downward from `y`. */
export const Receipt: React.FC<{x: number; y: number; w?: number; lines: ReceiptLine[]; head?: string; total?: {l: string; r: string; at: number; color?: string}; rowH?: number; o?: number}> = ({
  x,
  y,
  w = 560,
  lines,
  head = 'RECEIPT',
  total,
  rowH = 74,
  o = 1,
}) => {
  const f = useCurrentFrame();
  const shown = lines.map((ln) => prog(f, ln.at, 10, EASE.out));
  const visibleRows = shown.reduce((a, s) => a + s, 0);
  const tp = total ? prog(f, total.at, 10) : 0;
  const h = 120 + visibleRows * rowH + (total ? tp * (rowH + 40) : 0) + 30;
  const teeth = Math.round(w / 28);
  const zig = Array.from({length: teeth + 1}, (_, i) => `${(i / teeth) * w},${h + (i % 2 ? 14 : 0)}`).join(' ');
  if (o <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, opacity: o}}>
      <svg width={w} height={h + 20} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: glow(0.7, accentRGB.ink)}}>
        <polygon points={`0,0 ${w},0 ${zig.split(' ').reverse().join(' ')}`} fill="#0E0E0E" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <line x1={30} x2={w - 30} y1={96} y2={96} stroke={C.ink} strokeWidth={3} strokeDasharray="8 10" opacity={0.5} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', ...label(34, C.ink, 800), letterSpacing: 10}}>{head}</div>
      {lines.map((ln, i) => {
        const s = shown[i];
        if (s <= 0) return null;
        const cut = ln.cut !== undefined ? prog(f, ln.cut, 14, EASE.in) : 0;
        const top = 120 + lines.slice(0, i).reduce((a, _, k) => a + shown[k], 0) * rowH;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 36,
              right: 36,
              top,
              height: rowH,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              opacity: s * (1 - cut),
              transform: `translate(${cut * 260}px, ${(1 - s) * -12 + cut * 120}px) rotate(${cut * 14}deg)`,
            }}
          >
            <span style={{...label(36, C.ink, 700)}}>{ln.l}</span>
            <span style={{...label(40, ln.color ?? C.ink), fontFamily: FONT.num}}>{ln.r}</span>
          </div>
        );
      })}
      {total && tp > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            top: 130 + visibleRows * rowH,
            paddingTop: 18,
            borderTop: `4px solid ${C.ink}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: tp,
          }}
        >
          <span style={{...label(40, C.ink, 800), letterSpacing: 4}}>{total.l}</span>
          <span style={{...label(58, total.color ?? C.red), fontFamily: FONT.num, transform: `scale(${1 + 0.15 * (1 - tp)})`}}>{total.r}</span>
        </div>
      ) : null}
    </div>
  );
};

/** Rotated rubber stamp that slams in. */
export const Stamp: React.FC<{x: number; y: number; text: string; at: number; color?: string; size?: number; rot?: number; out?: number}> = ({x, y, text, at, color = C.gold, size = 64, rot = -8, out}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = pop(f, at, 30, 11, 260);
  const fade = out !== undefined ? 1 - prog(f, out, 8) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(1.8, 1, clamp(s))})`,
        opacity: clamp(s * 2) * fade,
        border: `6px solid ${color}`,
        borderRadius: 14,
        padding: `${size * 0.16}px ${size * 0.34}px`,
        ...label(size, color, 800),
        letterSpacing: size * 0.08,
        textTransform: 'uppercase',
        background: 'rgba(5,5,5,0.85)',
      }}
    >
      {text}
    </div>
  );
};

/** Game card (needs-vs-wants). */
export const SwipeCard: React.FC<{x: number; y: number; rot?: number; s?: number; o?: number; title: string; price?: string; icon?: React.ReactNode; tag?: 'NEED' | 'WANT' | '?'; tagAt?: number; dim?: number}> = ({
  x,
  y,
  rot = 0,
  s = 1,
  o = 1,
  title,
  price,
  icon,
  tag,
  tagAt = 0,
  dim = 0,
}) => {
  const f = useCurrentFrame();
  if (o <= 0.001) return null;
  const W = 330,
    Hh = 430;
  const tagS = tag ? pop(f, tagAt, 30, 12, 240) : 0;
  const tagColor = tag === 'WANT' ? C.gold : tag === 'NEED' ? C.ink : C.inkSoft;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - W / 2,
        top: y - Hh / 2,
        width: W,
        height: Hh,
        transform: `rotate(${rot}deg) scale(${s})`,
        opacity: o,
        borderRadius: 34,
        border: `6px solid ${C.ink}`,
        background: '#0C0C0C',
        boxShadow: '0 30px 60px rgba(0,0,0,0.6), 0 0 26px rgba(255,255,255,0.12)',
        filter: dim ? `brightness(${1 - dim * 0.55})` : undefined,
      }}
    >
      <div style={{position: 'absolute', left: 0, right: 0, top: 40, height: 200}}>{icon}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', ...label(40, C.ink, 800)}}>{title}</div>
      {price ? <div style={{position: 'absolute', left: 0, right: 0, top: 322, textAlign: 'center', ...label(64, C.gold, 800), fontFamily: FONT.num}}>{price}</div> : null}
      {tag && tagS > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 22,
            transform: `translate(-50%,0) rotate(${tag === 'WANT' ? -10 : 10}deg) scale(${lerp(1.7, 1, clamp(tagS))})`,
            opacity: clamp(tagS * 2),
            border: `5px solid ${tagColor}`,
            borderRadius: 12,
            padding: '6px 18px',
            background: 'rgba(5,5,5,0.9)',
            ...label(40, tagColor, 800),
            letterSpacing: 4,
          }}
        >
          {tag}
        </div>
      ) : null}
    </div>
  );
};

/** Semicircle gauge (inflation target dial). value maps 0..max onto 180°. */
export const Dial: React.FC<Base & {value: number; max: number; zones?: {from: number; to: number; color: string}[]; ticks?: number[]; unit?: string}> = ({
  value,
  max,
  zones = [],
  ticks = [],
  unit = '%',
  ...b
}) => {
  const R = 210;
  const ang = (v: number) => Math.PI + (clamp(v / max) * Math.PI);
  const pt = (v: number, r: number) => [Math.cos(ang(v)) * r, Math.sin(ang(v)) * r];
  const arc = (a: number, c: number, r: number) => {
    const [x1, y1] = pt(a, r);
    const [x2, y2] = pt(c, r);
    return `M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}`;
  };
  const [nx, ny] = pt(value, R - 40);
  return (
    <Place {...b} w={560} h={320}>
      <g transform="translate(0,110)">
        {zones.map((z, i) => (
          <path key={i} d={arc(z.from, z.to, R - 12)} stroke={z.color} strokeWidth={22} fill="none" opacity={0.85} />
        ))}
        <path d={arc(0, max, R + 14)} {...lineNF(C.ink, 6)} />
        {ticks.map((t) => {
          const [a1, b1] = pt(t, R + 14);
          const [a2, b2] = pt(t, R + 40);
          const [tx, ty] = pt(t, R + 72);
          return (
            <g key={t}>
              <line x1={a1} y1={b1} x2={a2} y2={b2} stroke={C.ink} strokeWidth={4} />
              <text x={tx} y={ty} fontFamily={FONT.ui} fontWeight={800} fontSize={30} fill={C.ink} textAnchor="middle" dominantBaseline="central">
                {t}
                {unit}
              </text>
            </g>
          );
        })}
        <line x1={0} y1={0} x2={nx} y2={ny} stroke={C.ink} strokeWidth={10} />
        <circle r={22} {...line()} />
      </g>
    </Place>
  );
};

/** Horizontal lane for stacked split-screen stories. */
export const Lane: React.FC<{y: number; h: number; title: string; active?: number; color?: string; o?: number}> = ({y, h, title, active = 1, color = C.ink, o = 1}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: y, height: h, opacity: o}}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 36,
        border: `4px solid rgba(255,255,255,${0.12 + 0.4 * active})`,
        background: `rgba(255,255,255,${0.015 + 0.03 * active})`,
      }}
    />
    <div style={{position: 'absolute', left: 30, top: 24, ...label(28, color, 800), letterSpacing: 6, opacity: 0.5 + 0.5 * active}}>{title}</div>
  </div>
);

/** Rolling gold "snowball" — a growing pot. */
export const Ball: React.FC<Base & {r: number; spin?: number}> = ({r, spin = 0, ...b}) => (
  <Place {...b} w={r * 2 + 30} h={r * 2 + 30} tint="gold">
    <circle r={r} fill={C.gold} stroke={C.goldDeep} strokeWidth={Math.max(4, r * 0.05)} />
    <g transform={`rotate(${spin})`} opacity={0.5}>
      <path d={`M${-r * 0.7},${-r * 0.2} Q0,${-r * 0.5} ${r * 0.7},${-r * 0.2}`} stroke={C.goldDeep} strokeWidth={Math.max(3, r * 0.05)} fill="none" />
      <path d={`M${-r * 0.6},${r * 0.35} Q0,${r * 0.05} ${r * 0.6},${r * 0.35}`} stroke={C.goldDeep} strokeWidth={Math.max(3, r * 0.05)} fill="none" />
    </g>
    <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.16} fill="#fff" opacity={0.35} />
  </Place>
);

/** Wall boiler with flame window. broken 0..1 adds a red cross and smoke. */
export const Boiler: React.FC<Base & {broken?: number; flame?: number}> = ({broken = 0, flame = 1, ...b}) => {
  const f = useCurrentFrame();
  const fl = flame * (1 + 0.12 * Math.sin(f / 2.3));
  return (
    <Place {...b} w={260} h={360}>
      <rect x={-100} y={-150} width={200} height={260} rx={24} {...line()} />
      <rect x={-50} y={-110} width={100} height={60} rx={10} {...line(C.ink, 4)} />
      <circle cx={-48} cy={70} r={14} {...line(C.ink, 4)} />
      <circle cx={0} cy={70} r={14} {...line(C.ink, 4)} />
      <line x1={-60} y1={110} x2={-60} y2={160} stroke={C.ink} strokeWidth={6} />
      <line x1={0} y1={110} x2={0} y2={160} stroke={C.ink} strokeWidth={6} />
      <line x1={60} y1={110} x2={60} y2={160} stroke={C.ink} strokeWidth={6} />
      {fl > 0.05 ? <path d={`M0,${-10} Q${18 * fl},${-30 * fl} 0,${-62 * fl} Q${-18 * fl},${-30 * fl} 0,-10 Z`} fill={C.gold} stroke="none" opacity={clamp(fl)} transform="translate(0,-10)" /> : null}
      {broken > 0 ? (
        <g opacity={broken} stroke={C.red} strokeWidth={12}>
          <line x1={-34} y1={-114} x2={34} y2={-46} />
          <line x1={34} y1={-114} x2={-34} y2={-46} />
        </g>
      ) : null}
      {broken > 0
        ? [0, 1, 2].map((i) => {
            const t = ((f / 40 + i / 3) % 1) * broken;
            return <circle key={i} cx={70 + Math.sin(t * 6 + i) * 10} cy={-160 - t * 120} r={10 + t * 26} fill="none" stroke={C.inkSoft} strokeWidth={4} opacity={(1 - t) * 0.7} />;
          })
        : null}
    </Place>
  );
};

/** Candle with a flickering flame. */
export const Candle: React.FC<Base> = (b) => {
  const f = useCurrentFrame();
  const k = 1 + 0.12 * Math.sin(f / 2.1) + 0.06 * Math.sin(f / 0.9);
  return (
    <Place {...b} w={120} h={260} tint="gold">
      <rect x={-22} y={-40} width={44} height={150} rx={6} {...line()} />
      <line x1={0} y1={-40} x2={0} y2={-58} stroke={C.ink} strokeWidth={4} />
      <path d={`M0,-60 Q${16 * k},${-84 * k} 0,${-118 * k} Q${-16 * k},${-84 * k} 0,-60 Z`} fill={C.gold} />
      <circle cy={-80} r={60 * k} fill={C.gold} opacity={0.08} />
    </Place>
  );
};

/** Window with optional falling snow (January). */
export const Window: React.FC<Base & {snow?: number}> = ({snow = 0, ...b}) => {
  const f = useCurrentFrame();
  return (
    <Place {...b} w={260} h={300}>
      <rect x={-110} y={-130} width={220} height={260} rx={10} {...line()} />
      <line x1={0} y1={-130} x2={0} y2={130} stroke={C.ink} strokeWidth={5} />
      <line x1={-110} y1={0} x2={110} y2={0} stroke={C.ink} strokeWidth={5} />
      {snow > 0
        ? Array.from({length: 16}, (_, i) => {
            const r = rnd(i + 3);
            const yy = -120 + (((f * (0.9 + r * 0.8)) / 1.2 + r * 260) % 245);
            const xx = -100 + r * 200 + Math.sin(f / 18 + i) * 6;
            return <circle key={i} cx={xx} cy={yy} r={4 + r * 3} fill={C.ink} stroke="none" opacity={snow * 0.8} />;
          })
        : null}
    </Place>
  );
};

/** Document with text lines and an optional heading (loan, rule book). */
export const Doc: React.FC<Base & {title?: string; accent?: string}> = ({title = 'LOAN', accent = C.ink, ...b}) => (
  <Place {...b} w={220} h={280}>
    <path d="M-80,-110 L50,-110 L80,-80 L80,110 L-80,110 Z" {...line()} />
    <path d="M50,-110 L50,-80 L80,-80" {...lineNF(C.ink, 4)} />
    <text y={-62} fontFamily={FONT.ui} fontWeight={800} fontSize={30} fill={accent} textAnchor="middle" dominantBaseline="central">
      {title}
    </text>
    {[-14, 18, 50, 82].map((yy, i) => (
      <line key={yy} x1={-52} x2={i === 3 ? 10 : 52} y1={yy} y2={yy} stroke={C.ink} strokeWidth={5} opacity={0.6} />
    ))}
  </Place>
);

/** Gold bar / ingot. */
export const Ingot: React.FC<Base> = (b) => (
  <Place {...b} w={200} h={110} tint="gold">
    <path d="M-70,30 L-50,-24 L50,-24 L70,30 Z" fill={C.gold} stroke={C.goldDeep} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-50,-24 L-40,-6 L40,-6 L50,-24" fill="none" stroke={C.goldDeep} strokeWidth={3} opacity={0.6} />
  </Place>
);

/** Flowing pipe: a path with marching dashes to show money flow direction. */
export const Pipe: React.FC<{d: string; color?: string; w?: number; speed?: number; o?: number; p?: number}> = ({d, color = C.gold, w = 14, speed = 1, o = 1, p = 1}) => {
  const f = useCurrentFrame();
  if (o <= 0.001) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o}}>
      <path d={d} stroke="rgba(255,255,255,0.25)" strokeWidth={w + 14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      <path d={d} stroke={C.fill} strokeWidth={w + 4} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      {p >= 0.999 ? (
        <path d={d} stroke={color} strokeWidth={w * 0.55} fill="none" strokeLinecap="round" strokeDasharray="18 26" strokeDashoffset={-f * 3 * speed} style={{filter: glow(0.8, accentRGB[tintOf(color)])}} />
      ) : null}
    </svg>
  );
};

/** Small round icon badge (white outline circle + child glyph). */
export const Badge: React.FC<Base & {r?: number; children?: React.ReactNode; accent?: string}> = ({r = 60, children, accent = C.ink, ...b}) => (
  <Place {...b} w={r * 2 + 20} h={r * 2 + 20} tint={tintOf(accent)}>
    <circle r={r} {...line(accent)} />
    {children}
  </Place>
);

/** Scissors (opening/closing). */
export const Scissors: React.FC<Base & {open?: number}> = ({open = 0.5, ...b}) => {
  const a = 8 + open * 22;
  return (
    <Place {...b} w={260} h={200}>
      <g transform={`rotate(${-a})`}>
        <path d="M0,0 L120,-6" {...lineNF(C.ink, 10)} />
        <circle cx={-46} cy={-8} r={26} {...line()} />
      </g>
      <g transform={`rotate(${a})`}>
        <path d="M0,0 L120,6" {...lineNF(C.ink, 10)} />
        <circle cx={-46} cy={8} r={26} {...line()} />
      </g>
      <circle r={7} fill={C.ink} />
    </Place>
  );
};

/** Big red ✕ that draws itself across a region. */
export const Cross: React.FC<{x: number; y: number; size?: number; p: number; color?: string}> = ({x, y, size = 160, p, color = C.red}) => {
  if (p <= 0) return null;
  const a = clamp(p * 2);
  const b2 = clamp(p * 2 - 1);
  const s = size / 2;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(0.9, accentRGB[tintOf(color)])}}>
      <line x1={x - s} y1={y - s} x2={lerp(x - s, x + s, a)} y2={lerp(y - s, y + s, a)} stroke={color} strokeWidth={14} strokeLinecap="round" />
      {b2 > 0 ? <line x1={x + s} y1={y - s} x2={lerp(x + s, x - s, b2)} y2={lerp(y - s, y + s, b2)} stroke={color} strokeWidth={14} strokeLinecap="round" /> : null}
    </svg>
  );
};

/** Plain positioned text (no tracking) for numbers and labels. */
export const Txt: React.FC<{x: number; y: number; text: string; size?: number; color?: string; weight?: number; align?: 'center' | 'left' | 'right'; at?: number; o?: number; num?: boolean}> = ({
  x,
  y,
  text,
  size = 40,
  color = C.ink,
  weight = 800,
  align = 'center',
  at = -999,
  o = 1,
  num,
}) => {
  const f = useCurrentFrame();
  const p = at > -999 ? prog(f, at, 12) : 1;
  if (p * o <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0'}, calc(-50% + ${(1 - p) * 12}px))`,
        opacity: p * o,
        textAlign: align,
        ...label(size, color, weight),
        fontFamily: num ? FONT.num : FONT.ui,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {text}
    </div>
  );
};

/** VHS rewind overlay: scanlines, tracking band, ◀◀ glyph. */
export const Rewind: React.FC<{p: number}> = ({p}) => {
  const f = useCurrentFrame();
  if (p <= 0.001) return null;
  const band = ((f * 37) % 2200) - 200;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: p, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 6px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: band, height: 90, background: 'rgba(255,255,255,0.08)', filter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: 90, top: 260, ...label(64, C.ink, 800), letterSpacing: -8, opacity: Math.floor(f / 8) % 2 ? 1 : 0.4}}>◀◀</div>
      <div style={{position: 'absolute', right: 150, top: 272, ...label(40, C.ink, 700), letterSpacing: 6}}>REWIND</div>
    </div>
  );
};

/** Coin stream between two points (n coins travelling along a straight line). */
export const CoinFlow: React.FC<{x1: number; y1: number; x2: number; y2: number; n?: number; r?: number; speed?: number; o?: number; arc?: number}> = ({x1, y1, x2, y2, n = 6, r = 20, speed = 1, o = 1, arc = 0}) => {
  const f = useCurrentFrame();
  if (o <= 0.001) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const t = ((f * 0.02 * speed + i / n) % 1 + 1) % 1;
        const x = lerp(x1, x2, t);
        const y = lerp(y1, y2, t) - Math.sin(t * Math.PI) * arc;
        const fade = Math.min(1, t * 6, (1 - t) * 6);
        return (
          <svg key={i} width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o * fade}}>
            <circle cx={x} cy={y} r={r} fill={C.gold} stroke={C.goldDeep} strokeWidth={3} />
            <text x={x} y={y + 1} fontFamily={FONT.ui} fontWeight={800} fontSize={r * 1.05} fill={C.goldDeep} textAnchor="middle" dominantBaseline="central">
              £
            </text>
          </svg>
        );
      })}
    </>
  );
};
