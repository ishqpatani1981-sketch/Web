import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, STROKE, accentRGB, glow} from '../../engine/theme';

// Shared design language: white 6px outlines, near-black fills, rounded joins,
// controlled glow. Accent colours only where they mean something.

export type Base = {x: number; y: number; s?: number; rot?: number; o?: number; glowS?: number; color?: string};

export const Place: React.FC<Base & {w: number; h: number; tint?: keyof typeof accentRGB; children: React.ReactNode}> = ({
  x,
  y,
  s = 1,
  rot = 0,
  o = 1,
  glowS = 1,
  w,
  h,
  tint = 'ink',
  children,
}) => {
  const fid = `halo${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (o <= 0.001) return null;
  // Glow is drawn as a separate halo layer built from the line art only, and
  // the art is drawn once, crisp, on top. Text inside props is hidden from the
  // halo layer, so labels never glow (brand rule: crisp text, no glow).
  const col = accentRGB[tint];
  const k = Math.min(glowS, 1.4);
  const pad = Math.max(w, h) * 0.6 + 60;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`}
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        overflow: 'visible',
        opacity: o,
        transform: `rotate(${rot}deg) scale(${s})`,
        transformOrigin: '50% 50%',
      }}
    >
      {glowS > 0 ? (
        <>
          <defs>
            <style>{'.fq-halo text{display:none}'}</style>
            <filter id={fid} filterUnits="userSpaceOnUse" x={-w / 2 - pad} y={-h / 2 - pad} width={w + pad * 2} height={h + pad * 2} colorInterpolationFilters="sRGB">
              <feFlood floodColor={`rgb(${col})`} floodOpacity={0.42 * k} />
              <feComposite in2="SourceAlpha" operator="in" />
              <feGaussianBlur stdDeviation={3 * glowS} result="near" />
              <feFlood floodColor={`rgb(${col})`} floodOpacity={0.16 * k} />
              <feComposite in2="SourceAlpha" operator="in" />
              <feGaussianBlur stdDeviation={11 * glowS} result="far" />
              <feMerge>
                <feMergeNode in="far" />
                <feMergeNode in="near" />
              </feMerge>
            </filter>
          </defs>
          <g className="fq-halo" filter={`url(#${fid})`} strokeLinecap="round" strokeLinejoin="round">
            {children}
          </g>
        </>
      ) : null}
      <g strokeLinecap="round" strokeLinejoin="round">{children}</g>
    </svg>
  );
};

const line = (color = C.ink, w = STROKE.line) => ({stroke: color, strokeWidth: w, fill: C.fill});
const lineNF = (color = C.ink, w = STROKE.line) => ({stroke: color, strokeWidth: w, fill: 'none'});
const txt = (size: number, color = C.ink, weight = 800): React.SVGProps<SVGTextElement> => ({
  fontFamily: FONT.ui,
  fontWeight: weight,
  fontSize: size,
  fill: color,
  textAnchor: 'middle',
  dominantBaseline: 'central',
});

/** Gold coin. `spin` (deg) squashes it horizontally for a flip. */
export const Coin: React.FC<Base & {spin?: number; r?: number; symbol?: string}> = ({spin = 0, r = 34, symbol = '£', ...b}) => {
  const sx = Math.max(0.08, Math.abs(Math.cos((spin * Math.PI) / 180)));
  return (
    <Place {...b} w={r * 2 + 20} h={r * 2 + 20} tint="gold">
      <g transform={`scale(${sx},1)`}>
        <circle r={r} fill={C.gold} stroke={C.goldDeep} strokeWidth={3} />
        <circle r={r * 0.74} fill="none" stroke={C.goldDeep} strokeWidth={3} />
        {sx > 0.35 ? <text {...txt(r * 0.95, C.dark)} y={1}>{symbol}</text> : null}
      </g>
    </Place>
  );
};

/** Banknote. */
export const Note: React.FC<Base & {value?: string; accent?: string}> = ({value = '£20', accent = C.ink, ...b}) => (
  <Place {...b} w={200} h={110}>
    <rect x={-90} y={-46} width={180} height={92} rx={10} {...line(accent, 5)} />
    <rect x={-78} y={-34} width={156} height={68} rx={6} {...lineNF(accent, 2.5)} opacity={0.6} />
    <circle cx={-44} cy={0} r={20} {...lineNF(accent, 3)} />
    <text {...txt(34, accent)} x={36} y={2}>{value}</text>
  </Place>
);

export const Wallet: React.FC<Base & {open?: number}> = ({open = 0, ...b}) => (
  <Place {...b} w={220} h={170}>
    <rect x={-90} y={-58} width={180} height={124} rx={18} {...line()} />
    <path d={`M-90,-30 L60,${-58 - open * 30}`} {...lineNF(C.ink, 4)} opacity={0.4} />
    <rect x={30} y={-20} width={76} height={48} rx={12} {...line()} />
    <circle cx={56} cy={4} r={7} fill={C.ink} />
  </Place>
);

export const Bank: React.FC<Base & {label?: string}> = ({label = 'BANK', ...b}) => (
  <Place {...b} w={360} h={330}>
    <path d="M-160,-70 L0,-150 L160,-70 Z" {...line()} />
    <text {...txt(30, C.ink)} y={-92}>{label}</text>
    <rect x={-150} y={-66} width={300} height={22} rx={4} {...line()} />
    {[-110, -37, 37, 110].map((cx) => (
      <rect key={cx} x={cx - 14} y={-40} width={28} height={150} rx={6} {...line()} />
    ))}
    <rect x={-160} y={112} width={320} height={22} rx={4} {...line()} />
    <rect x={-176} y={136} width={352} height={22} rx={4} {...line()} />
  </Place>
);

/** Glass jar with gold contents. fill 0..1. */
export const Jar: React.FC<Base & {fill?: number; label?: string; accent?: string; coinsSeed?: number}> = ({fill = 0, label, accent = C.gold, coinsSeed = 3, ...b}) => {
  const h = 210;
  const top = -h / 2 + 30;
  const level = h / 2 - 8 - fill * (h - 44);
  const rows = Math.floor((h / 2 - 8 - level) / 16);
  return (
    <Place {...b} w={220} h={280} tint={fill > 0 ? 'gold' : 'ink'}>
      <defs>
        <clipPath id={`jarclip${coinsSeed}`}>
          <rect x={-74} y={top} width={148} height={h - 34} rx={26} />
        </clipPath>
      </defs>
      <g clipPath={`url(#jarclip${coinsSeed})`}>
        <rect x={-80} y={level} width={160} height={h} fill={accent} opacity={0.22} />
        {Array.from({length: Math.max(0, rows)}).map((_, r) =>
          Array.from({length: 5}).map((__, c) => (
            <ellipse key={`${r}-${c}`} cx={-58 + c * 29 + (r % 2) * 12} cy={h / 2 - 16 - r * 16} rx={14} ry={6} fill={accent} stroke={C.goldDeep} strokeWidth={2} />
          )),
        )}
        {fill > 0 ? <line x1={-80} x2={80} y1={level} y2={level} stroke={accent} strokeWidth={3} /> : null}
      </g>
      <rect x={-78} y={top - 4} width={156} height={h - 26} rx={30} {...lineNF()} />
      <rect x={-62} y={-h / 2 + 4} width={124} height={26} rx={8} {...line()} />
      {label ? <text {...txt(26, C.ink, 800)} y={18} opacity={0.9}>{label}</text> : null}
    </Place>
  );
};

export const Clock: React.FC<Base & {hours?: number; minutes?: number}> = ({hours = 2, minutes = 0, ...b}) => (
  <Place {...b} w={200} h={200}>
    <circle r={82} {...line()} />
    {Array.from({length: 12}).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={Math.sin(a) * 66} y1={-Math.cos(a) * 66} x2={Math.sin(a) * 74} y2={-Math.cos(a) * 74} stroke={C.ink} strokeWidth={i % 3 === 0 ? 5 : 3} />;
    })}
    <line x1={0} y1={0} x2={Math.sin(((hours % 12) / 12) * Math.PI * 2) * 40} y2={-Math.cos(((hours % 12) / 12) * Math.PI * 2) * 40} stroke={C.ink} strokeWidth={7} />
    <line x1={0} y1={0} x2={Math.sin((minutes / 60) * Math.PI * 2) * 60} y2={-Math.cos((minutes / 60) * Math.PI * 2) * 60} stroke={C.ink} strokeWidth={5} />
    <circle r={7} fill={C.ink} />
  </Place>
);

export const Calendar: React.FC<Base & {top?: string; big?: string; accent?: string}> = ({top = 'YEAR', big = '1', accent = C.ink, ...b}) => (
  <Place {...b} w={220} h={230}>
    <rect x={-90} y={-80} width={180} height={176} rx={16} {...line()} />
    <path d="M-90,-36 L90,-36" {...lineNF()} />
    <line x1={-46} y1={-98} x2={-46} y2={-66} stroke={C.ink} strokeWidth={8} />
    <line x1={46} y1={-98} x2={46} y2={-66} stroke={C.ink} strokeWidth={8} />
    <text {...txt(22, C.inkSoft, 700)} y={-58} letterSpacing={4}>{top}</text>
    <text {...txt(big.length > 2 ? 54 : 76, accent)} y={30}>{big}</text>
  </Place>
);

export const House: React.FC<Base & {lit?: number}> = ({lit = 0, ...b}) => (
  <Place {...b} w={260} h={250}>
    <path d="M-100,-10 L0,-100 L100,-10" {...lineNF(C.ink, 7)} />
    <rect x={60} y={-90} width={22} height={50} rx={3} {...line()} />
    <rect x={-80} y={-20} width={160} height={130} rx={6} {...line()} />
    <rect x={-22} y={40} width={44} height={70} rx={4} {...line()} />
    <rect x={-64} y={4} width={34} height={34} rx={3} {...line()} fill={lit ? `rgba(245,196,81,${0.7 * lit})` : C.fill} />
    <rect x={30} y={4} width={34} height={34} rx={3} {...line()} fill={lit ? `rgba(245,196,81,${0.7 * lit})` : C.fill} />
  </Place>
);

export type BasketItem = 'bread' | 'milk' | 'apple' | 'cheese' | 'eggs' | 'pasta';
const Item: React.FC<{k: BasketItem; x: number; y: number}> = ({k, x, y}) => {
  const st = line(C.ink, 4);
  switch (k) {
    case 'bread':
      return <path transform={`translate(${x},${y})`} d="M-30,14 L-30,-6 Q-30,-26 0,-26 Q30,-26 30,-6 L30,14 Z" {...st} />;
    case 'milk':
      return (
        <g transform={`translate(${x},${y})`}>
          <path d="M-16,30 L-16,-20 L-8,-34 L8,-34 L16,-20 L16,30 Z" {...st} />
          <line x1={-16} y1={-6} x2={16} y2={-6} stroke={C.ink} strokeWidth={3} />
        </g>
      );
    case 'apple':
      return (
        <g transform={`translate(${x},${y})`}>
          <circle r={19} {...st} />
          <path d="M0,-18 Q4,-30 12,-32" {...lineNF(C.ink, 4)} />
        </g>
      );
    case 'cheese':
      return <path transform={`translate(${x},${y})`} d="M-26,16 L-26,-6 L26,-20 L26,16 Z" {...st} />;
    case 'eggs':
      return (
        <g transform={`translate(${x},${y})`}>
          <rect x={-30} y={-4} width={60} height={20} rx={5} {...st} />
          <ellipse cx={-14} cy={-8} rx={10} ry={13} {...st} />
          <ellipse cx={12} cy={-8} rx={10} ry={13} {...st} />
        </g>
      );
    case 'pasta':
      return (
        <g transform={`translate(${x},${y})`}>
          <rect x={-18} y={-30} width={36} height={60} rx={6} {...st} />
          <line x1={-10} y1={-10} x2={10} y2={-10} stroke={C.ink} strokeWidth={3} />
        </g>
      );
  }
};

/** Shopping basket. `items` are drawn sitting inside; `show` = how many are visible. */
export const Basket: React.FC<Base & {items?: BasketItem[]; show?: number}> = ({items = ['bread', 'milk', 'apple', 'cheese', 'eggs'], show = 99, ...b}) => {
  const slots = [-62, -20, 22, 62, 0];
  return (
    <Place {...b} w={280} h={240}>
      <path d="M-70,-30 Q0,-130 70,-30" {...lineNF(C.ink, 6)} />
      {items.slice(0, Math.max(0, Math.floor(show))).map((k, i) => (
        <Item key={i} k={k} x={slots[i % slots.length]} y={-24 - (i >= 4 ? 30 : 0)} />
      ))}
      <path d="M-110,-20 L110,-20 L88,90 L-88,90 Z" {...line()} />
      {[-60, -20, 20, 60].map((x) => (
        <line key={x} x1={x} y1={-6} x2={x * 0.82} y2={76} stroke={C.ink} strokeWidth={3} opacity={0.5} />
      ))}
    </Place>
  );
};

export const Percent: React.FC<Base & {accent?: string}> = ({accent = C.ink, ...b}) => (
  <Place {...b} w={160} h={160}>
    <circle r={64} {...line(accent)} />
    <text {...txt(70, accent)} y={4}>%</text>
  </Place>
);

export const Phone: React.FC<Base & {crack?: number; screen?: React.ReactNode}> = ({crack = 0, screen, ...b}) => (
  <Place {...b} w={140} h={250}>
    <rect x={-56} y={-104} width={112} height={208} rx={18} {...line()} />
    <line x1={-14} y1={-90} x2={14} y2={-90} stroke={C.ink} strokeWidth={4} />
    {screen}
    {crack > 0 ? (
      <path
        d="M-30,-60 L-6,-24 L-26,6 L4,30 L-8,64 M-6,-24 L26,-40 M4,30 L34,18"
        {...lineNF(C.red, 3.5)}
        strokeDasharray={400}
        strokeDashoffset={400 * (1 - crack)}
      />
    ) : null}
  </Place>
);

export const Cup: React.FC<Base & {steam?: boolean}> = ({steam = true, ...b}) => {
  const f = useCurrentFrame();
  return (
    <Place {...b} w={160} h={200}>
      <path d="M-44,-36 L44,-36 L34,64 L-34,64 Z" {...line()} />
      <rect x={-52} y={-52} width={104} height={18} rx={6} {...line()} />
      <rect x={-40} y={-4} width={80} height={30} rx={3} {...lineNF(C.ink, 3)} opacity={0.6} />
      {steam
        ? [-16, 4, 22].map((x, i) => (
            <path
              key={i}
              d={`M${x},-62 q-8,-12 0,-24 q8,-12 0,-24`}
              {...lineNF(C.ink, 3)}
              opacity={0.3 + 0.3 * Math.sin(f / 9 + i * 2)}
              transform={`translate(0,${-((f / 2 + i * 7) % 10)})`}
            />
          ))
        : null}
    </Place>
  );
};

export const Card: React.FC<Base & {accent?: string}> = ({accent = C.ink, ...b}) => (
  <Place {...b} w={220} h={150}>
    <rect x={-100} y={-62} width={200} height={124} rx={14} {...line(accent)} />
    <rect x={-74} y={-28} width={38} height={30} rx={5} {...lineNF(accent, 3.5)} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${48 + i * 11},-38 a${14 + i * 10},${14 + i * 10} 0 0 1 0,${28 + i * 20}`} transform={`translate(0,${-i * 10 + 10})`} {...lineNF(accent, 3.5)} />
    ))}
    <line x1={-74} y1={30} x2={20} y2={30} stroke={accent} strokeWidth={4} opacity={0.6} />
  </Place>
);

export const Umbrella: React.FC<Base & {open?: number; accent?: string}> = ({open = 1, accent = C.ink, ...b}) => {
  const w = 30 + 130 * open;
  return (
    <Place {...b} w={340} h={300} tint={accent === C.gold ? 'gold' : 'ink'}>
      <path d={`M${-w},0 Q${-w},${-w * 0.95} 0,${-w * 0.95} Q${w},${-w * 0.95} ${w},0 Q${w * 0.67},-20 ${w * 0.33},0 Q0,-20 ${-w * 0.33},0 Q${-w * 0.67},-20 ${-w},0 Z`} {...line(accent)} />
      <line x1={0} y1={-w * 0.95} x2={0} y2={120} stroke={accent} strokeWidth={6} />
      <path d="M0,120 q0,22 -20,22 q-16,0 -16,-16" {...lineNF(accent, 6)} />
    </Place>
  );
};

export const Cloud: React.FC<Base & {rain?: number; dark?: boolean}> = ({rain = 0, dark = false, ...b}) => {
  const f = useCurrentFrame();
  return (
    <Place {...b} w={360} h={360}>
      {rain > 0
        ? Array.from({length: 14}).map((_, i) => {
            const x = -120 + (i % 7) * 40 + (i > 6 ? 20 : 0);
            const y = ((f * 14 + i * 37) % 200) + 40;
            return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 26} stroke={C.ink} strokeWidth={3} opacity={0.6 * rain} />;
          })
        : null}
      <path
        d="M-130,30 Q-160,30 -160,0 Q-160,-36 -120,-38 Q-110,-90 -50,-84 Q-20,-120 30,-100 Q80,-110 96,-60 Q150,-60 150,-12 Q150,30 110,30 Z"
        {...line(C.ink)}
        fill={dark ? '#141414' : C.fill}
      />
    </Place>
  );
};

export const Car: React.FC<Base & {smoke?: number; wheel?: number}> = ({smoke = 0, wheel = 0, ...b}) => {
  const f = useCurrentFrame();
  return (
    <Place {...b} w={380} h={220}>
      <path d="M-160,40 L-160,0 Q-150,-20 -110,-24 L-70,-74 Q-60,-84 -40,-84 L60,-84 Q80,-84 92,-70 L130,-24 Q166,-20 166,10 L166,40 Z" {...line()} />
      <path d="M-56,-70 L-90,-26 L-6,-26 L-6,-70 Z" {...lineNF(C.ink, 4)} />
      <path d="M8,-70 L8,-26 L104,-26 L72,-70 Z" {...lineNF(C.ink, 4)} />
      {[-100, 104].map((cx) => (
        <g key={cx} transform={`translate(${cx},44) rotate(${wheel})`}>
          <circle r={32} {...line()} />
          <line x1={-18} y1={0} x2={18} y2={0} stroke={C.ink} strokeWidth={4} />
          <line x1={0} y1={-18} x2={0} y2={18} stroke={C.ink} strokeWidth={4} />
        </g>
      ))}
      {smoke > 0
        ? [0, 1, 2].map((i) => {
            const k = ((f / 40 + i / 3) % 1) * smoke;
            return <circle key={i} cx={140 + k * 30} cy={-40 - k * 120} r={14 + k * 30} {...lineNF(C.ink, 3)} opacity={(1 - k) * 0.6} />;
          })
        : null}
    </Place>
  );
};

export const Laptop: React.FC<Base & {crack?: number}> = ({crack = 0, ...b}) => (
  <Place {...b} w={300} h={220}>
    <rect x={-100} y={-90} width={200} height={130} rx={10} {...line()} />
    <path d="M-130,50 L130,50 L114,72 L-114,72 Z" {...line()} />
    {crack > 0 ? <path d="M-60,-70 L-20,-30 L-40,0 L10,20 M-20,-30 L40,-50" {...lineNF(C.red, 4)} strokeDasharray={300} strokeDashoffset={300 * (1 - crack)} /> : null}
  </Place>
);

/** Balance scale. tilt in degrees (+ = right side down). Slots render in pans. */
export const Scale: React.FC<Base & {tilt?: number; left?: React.ReactNode; right?: React.ReactNode}> = ({tilt = 0, left, right, ...b}) => {
  const a = (tilt * Math.PI) / 180;
  const lx = -150 * Math.cos(a),
    ly = -150 * Math.sin(a) - 120;
  const rx = 150 * Math.cos(a),
    ry = 150 * Math.sin(a) - 120;
  const pan = (x: number, y: number, slot: React.ReactNode) => (
    <g transform={`translate(${x},${y})`}>
      <line x1={0} y1={0} x2={-60} y2={90} stroke={C.ink} strokeWidth={3} />
      <line x1={0} y1={0} x2={60} y2={90} stroke={C.ink} strokeWidth={3} />
      <g transform="translate(0,60)">{slot}</g>
      <path d="M-80,90 L80,90 Q60,124 0,124 Q-60,124 -80,90 Z" {...line()} />
    </g>
  );
  return (
    <Place {...b} w={520} h={440}>
      <path d="M-70,200 L70,200 L40,176 L-40,176 Z" {...line()} />
      <line x1={0} y1={176} x2={0} y2={-120} stroke={C.ink} strokeWidth={8} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={C.ink} strokeWidth={8} />
      <circle cy={-120} r={12} fill={C.ink} />
      {pan(lx, ly, left)}
      {pan(rx, ry, right)}
    </Place>
  );
};

export const Shield: React.FC<Base & {accent?: string; label?: string}> = ({accent = C.gold, label, ...b}) => (
  <Place {...b} w={220} h={250} tint={accent === C.gold ? 'gold' : accent === C.green ? 'green' : 'ink'}>
    <path d="M0,-100 L84,-70 Q84,40 0,100 Q-84,40 -84,-70 Z" {...line(accent, 7)} />
    {label ? <text {...txt(40, accent)} y={-4}>{label}</text> : <path d="M-30,0 L-6,24 L34,-22" {...lineNF(accent, 9)} />}
  </Place>
);

export const Hourglass: React.FC<Base & {t?: number}> = ({t = 0, ...b}) => (
  <Place {...b} w={160} h={230}>
    <line x1={-56} y1={-96} x2={56} y2={-96} stroke={C.ink} strokeWidth={8} />
    <line x1={-56} y1={96} x2={56} y2={96} stroke={C.ink} strokeWidth={8} />
    <path d="M-44,-90 Q-44,-30 -6,0 Q-44,30 -44,90 L44,90 Q44,30 6,0 Q44,-30 44,-90 Z" {...line()} />
    <path d={`M${-34 * (1 - t)},${-80 + 60 * t} L${34 * (1 - t)},${-80 + 60 * t} L0,-6 Z`} fill={C.gold} opacity={0.8} />
    <path d={`M-36,84 L36,84 L${30 * t},${84 - 50 * t} L${-30 * t},${84 - 50 * t} Z`} fill={C.gold} opacity={0.8} />
  </Place>
);

export const Tag: React.FC<Base & {text: string; accent?: string}> = ({text, accent = C.ink, ...b}) => (
  <Place {...b} w={220} h={110} tint={accent === C.red ? 'red' : accent === C.green ? 'green' : 'ink'}>
    <path d="M-90,-34 L50,-34 L84,0 L50,34 L-90,34 Q-98,34 -98,26 L-98,-26 Q-98,-34 -90,-34 Z" {...line(accent, 5)} />
    <circle cx={52} cy={0} r={7} {...lineNF(accent, 3)} />
    <text {...txt(36, accent)} x={-26} y={2}>{text}</text>
  </Place>
);

export const Envelope: React.FC<Base & {label?: string; accent?: string}> = ({label = 'BILL', accent = C.ink, ...b}) => (
  <Place {...b} w={220} h={160} tint={accent === C.red ? 'red' : 'ink'}>
    <rect x={-90} y={-58} width={180} height={116} rx={10} {...line(accent)} />
    <path d="M-90,-50 L0,8 L90,-50" {...lineNF(accent, 5)} />
    <text {...txt(26, accent)} y={36}>{label}</text>
  </Place>
);

export const Gear: React.FC<Base & {spin?: number}> = ({spin = 0, ...b}) => (
  <Place {...b} w={160} h={160}>
    <g transform={`rotate(${spin})`}>
      {Array.from({length: 8}).map((_, i) => (
        <rect key={i} x={-10} y={-62} width={20} height={24} rx={4} {...line()} transform={`rotate(${i * 45})`} />
      ))}
      <circle r={44} {...line()} />
      <circle r={14} {...line()} />
    </g>
  </Place>
);

export const Padlock: React.FC<Base & {accent?: string; open?: number}> = ({accent = C.ink, open = 0, ...b}) => (
  <Place {...b} w={160} h={200}>
    <path d={`M-34,-10 L-34,-48 Q-34,-84 0,-84 Q34,-84 34,-48 L34,${-10 - open * 30}`} {...lineNF(accent, 8)} />
    <rect x={-56} y={-14} width={112} height={92} rx={14} {...line(accent)} />
    <circle cy={24} r={9} fill={accent} />
  </Place>
);

export const Trainer: React.FC<Base> = (b) => (
  <Place {...b} w={260} h={150}>
    <path d="M-110,40 L-110,-10 Q-100,-40 -70,-44 L-20,-44 Q0,-14 40,-6 Q100,4 112,26 L112,40 Z" {...line()} />
    <line x1={-110} y1={24} x2={112} y2={24} stroke={C.ink} strokeWidth={4} />
    <path d="M-40,-30 L-20,-16 M-30,-40 L-6,-24" {...lineNF(C.ink, 3.5)} />
  </Place>
);

export const Gamepad: React.FC<Base> = (b) => (
  <Place {...b} w={260} h={170}>
    <path d="M-80,-50 L80,-50 Q120,-50 120,0 Q124,60 90,60 Q70,60 50,30 L-50,30 Q-70,60 -90,60 Q-124,60 -120,0 Q-120,-50 -80,-50 Z" {...line()} />
    <path d="M-72,-10 L-40,-10 M-56,-26 L-56,6" {...lineNF(C.ink, 6)} />
    <circle cx={52} cy={-18} r={8} fill={C.ink} />
    <circle cx={74} cy={2} r={8} fill={C.ink} />
  </Place>
);

export const Bus: React.FC<Base> = (b) => (
  <Place {...b} w={300} h={200}>
    <rect x={-130} y={-70} width={260} height={130} rx={18} {...line()} />
    {[-96, -40, 16, 72].map((x) => (
      <rect key={x} x={x} y={-52} width={44} height={40} rx={5} {...lineNF(C.ink, 4)} />
    ))}
    <circle cx={-80} cy={64} r={22} {...line()} />
    <circle cx={80} cy={64} r={22} {...line()} />
  </Place>
);

export const Wrench: React.FC<Base> = (b) => (
  <Place {...b} w={200} h={200}>
    <path d="M-60,70 L30,-20 M30,-20 a34,34 0 1 1 30,-30 l-22,8 l-8,22 z" {...line()} />
  </Place>
);

export const Chest: React.FC<Base & {open?: number; accent?: string}> = ({open = 0, accent = C.ink, ...b}) => (
  <Place {...b} w={260} h={220}>
    <rect x={-110} y={-20} width={220} height={110} rx={10} {...line(accent)} />
    <g transform={`rotate(${-open * 40}, -110, -20)`}>
      <path d="M-110,-20 L-110,-50 Q-110,-90 0,-90 Q110,-90 110,-50 L110,-20 Z" {...line(accent)} />
    </g>
    <rect x={-16} y={-30} width={32} height={34} rx={5} {...line(accent)} />
  </Place>
);

/** Arrow drawn from (x1,y1) to (x2,y2) with draw-on progress p. Absolute coords. */
export const ArrowPath: React.FC<{x1: number; y1: number; x2: number; y2: number; p?: number; color?: string; curve?: number; w?: number; dashed?: boolean}> = ({
  x1,
  y1,
  x2,
  y2,
  p = 1,
  color = C.ink,
  curve = 0,
  w = 6,
  dashed,
}) => {
  const mx = (x1 + x2) / 2 - (y2 - y1) * curve;
  const my = (y1 + y2) / 2 + (x2 - x1) * curve;
  const len = Math.hypot(x2 - x1, y2 - y1) * (1 + Math.abs(curve) * 0.8);
  // head direction at end of quadratic
  const ang = Math.atan2(y2 - my, x2 - mx);
  const hx = x2,
    hy = y2;
  return (
    <svg style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(0.8, color === C.green ? accentRGB.green : color === C.red ? accentRGB.red : color === C.gold ? accentRGB.gold : accentRGB.ink)}} width={1080} height={1920}>
      <path
        d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`}
        stroke={color}
        strokeWidth={w}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={dashed ? '2 16' : len}
        strokeDashoffset={dashed ? 0 : len * (1 - p)}
        opacity={dashed ? p : 1}
      />
      {p > 0.96 ? (
        <path
          d={`M${hx - Math.cos(ang - 0.5) * 26},${hy - Math.sin(ang - 0.5) * 26} L${hx},${hy} L${hx - Math.cos(ang + 0.5) * 26},${hy - Math.sin(ang + 0.5) * 26}`}
          stroke={color}
          strokeWidth={w}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
};

/** Dashed floor line. */
export const Ground: React.FC<{y: number; x1?: number; x2?: number; o?: number; dash?: string}> = ({y, x1 = -40, x2 = 1120, o = 0.45, dash = '14 12'}) => (
  <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1920}>
    <line x1={x1} x2={x2} y1={y} y2={y} stroke={C.ink} strokeWidth={3} strokeDasharray={dash} opacity={o} />
  </svg>
);

/** Side-on stack of coins (ellipses). base = y of the bottom coin. */
export const CoinStack: React.FC<{x: number; base: number; n: number; rx?: number; gap?: number; o?: number; color?: string; label?: string}> = ({
  x,
  base,
  n,
  rx = 60,
  gap,
  o = 1,
  color = C.gold,
  label,
}) => {
  const ry = rx * 0.26;
  const g = gap ?? ry * 0.9;
  const count = Math.max(0, Math.floor(n));
  const partial = n - count;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o}}>
      <g style={{filter: glow(0.8, accentRGB.gold)}}>
      {Array.from({length: count + (partial > 0.01 ? 1 : 0)}).map((_, i) => {
        const cy = base - i * g - (i === count ? (1 - partial) * 30 : 0);
        const op = i === count ? partial : 1;
        return (
          <g key={i} opacity={op}>
            <path d={`M${x - rx},${cy} L${x - rx},${cy + ry * 0.7} A${rx},${ry} 0 0 0 ${x + rx},${cy + ry * 0.7} L${x + rx},${cy}`} fill={C.goldDeep} stroke={C.goldDeep} strokeWidth={2} />
            <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill={color} stroke={C.goldDeep} strokeWidth={2.5} />
          </g>
        );
      })}
      </g>
      {label ? (
        <text x={x} y={base + ry + 52} fill={C.ink} fontFamily={FONT.ui} fontWeight={800} fontSize={38} textAnchor="middle">
          {label}
        </text>
      ) : null}
    </svg>
  );
};

/** Simple park bench (side view). x = centre, y = ground. */
export const Bench: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(0.7)}}>
    <g transform={`translate(${x},${y}) scale(${s})`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={-110} y1={-62} x2={110} y2={-62} />
      <line x1={-90} y1={-62} x2={-90} y2={0} />
      <line x1={90} y1={-62} x2={90} y2={0} />
      <line x1={-110} y1={-130} x2={-110} y2={-62} opacity={0.7} />
      <line x1={-110} y1={-128} x2={60} y2={-128} opacity={0.7} />
    </g>
  </svg>
);
