import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog} from '../../engine/anim';
import {ArrowPath, Basket, Calendar, Coin, Note, Tag} from '../../components/objects/Props';
import {Bar, Dial, Txt} from '../../components/objects/Kit';
import {Headline, Kicker, Pill} from '../../components/typography/Type';
import {Chart} from '../../components/graphs/Chart';
import {Burst} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;
const price = (years: number) => 20 * Math.pow(1.03, years);
const money = (v: number) => `£${v.toFixed(2)}`;

/** Conveyor belt with rollers; `shift` scrolls the year ticks (px). */
const Conveyor: React.FC<{y: number; shift: number; years?: number; labelFrom?: number; o?: number}> = ({y, shift, years = 12, labelFrom = 0, o = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o}}>
    <rect x={40} y={y} width={1000} height={46} rx={23} fill={C.fill} stroke={C.ink} strokeWidth={6} />
    {Array.from({length: 9}, (_, i) => (
      <circle key={i} cx={100 + i * 110} cy={y + 23} r={12} fill="none" stroke={C.ink} strokeWidth={4} transform={`rotate(${shift * 2} ${100 + i * 110} ${y + 23})`} strokeDasharray="10 8" />
    ))}
    {Array.from({length: years + 1}, (_, i) => {
      const x = 540 + i * 360 - shift;
      if (x < 20 || x > 1060) return null;
      return (
        <g key={i}>
          <line x1={x} x2={x} y1={y + 60} y2={y + 84} stroke={C.ink} strokeWidth={4} />
          <text x={x} y={y + 112} fill={C.inkSoft} fontFamily={FONT.ui} fontWeight={700} fontSize={26} textAnchor="middle" letterSpacing={4}>
            {i + labelFrom === 0 ? 'TODAY' : `YEAR ${i + labelFrom}`}
          </text>
        </g>
      );
    })}
  </svg>
);

// ---------------------------------------------------------------- 1. HOOK — the shrinking note
export const Hook: React.FC = () => {
  const {f, word} = useScene();
  const shrink = word('hook', 'shrinking');
  const paper = word('hook', 'paper');
  const buy = word('hook', 'buy');
  const s = lerp(3.2, 1.7, prog(f, shrink - 10, 40, EASE.inOut));
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4)}>
        <Note x={540} y={620} s={s} value="£20" />
        <ArrowPath x1={900} y1={420} x2={900} y2={780} p={prog(f, shrink, 14)} color={C.red} w={8} />
        <Kicker x={540} y={330} text="Not the paper" at={paper} size={30} />
        <Basket x={540} y={1010} s={1.25} />
        <Pill x={540} y={1180} text="What it can buy" at={buy - 4} size={30} accent="gold" />
      </Camera>
      <Sfx name="paper" at={2} volume={0.4} />
      <Sfx name="whoosh-soft" at={shrink - 6} volume={0.4} rate={0.8} />
      <Sfx name="pop" at={buy - 4} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. BASKET — today's price
export const BasketScene: React.FC = () => {
  const {f, word} = useScene();
  const twenty = word('basket', 'twenty');
  const items = Math.floor(prog(f, 4, 40) * 6);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 1)} zoom={1.02}>
        <Conveyor y={G - 10} shift={0} />
        <Basket x={540} y={G - 130} s={1.35} show={items} items={['bread', 'milk', 'apple', 'cheese', 'eggs', 'pasta']} />
        <Tag x={540} y={560} text="£20.00" accent={C.gold} s={1.8} o={prog(f, twenty, 10)} />
        <Kicker x={540} y={420} text="Same basket" at={6} size={28} />
      </Camera>
      {[8, 15, 22, 29, 36].map((t) => (
        <Sfx key={t} name="pop" at={t} volume={0.25} rate={1 + t / 60} />
      ))}
      <Sfx name="register" at={twenty} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. RISE — one year later
export const Rise: React.FC = () => {
  const {f, word} = useScene();
  const three = word('rise', 'three');
  const next = word('rise', 'Next');
  const sixty = word('rise', 'sixty');
  const shift = lerp(0, 360, prog(f, next, 26, EASE.inOut));
  const v = f >= sixty ? price(1) : 20;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 2)} zoom={1.02}>
        <Conveyor y={G - 10} shift={shift} />
        <Basket x={540} y={G - 130 + Math.sin(prog(f, next, 26) * Math.PI) * -12} s={1.35} items={['bread', 'milk', 'apple', 'cheese', 'eggs', 'pasta']} />
        <Burst x={540} y={560} at={sixty} color={C.red} n={8} r={160} />
        <Tag x={540} y={560} text={money(v)} accent={f >= sixty ? C.red : C.gold} s={1.8} />
        <Pill x={540} y={330} text="Imagine · +3% a year" at={three} size={30} accent="red" />
      </Camera>
      <Sfx name="click" at={three} volume={0.35} />
      <Sfx name="whoosh-soft" at={next} volume={0.35} />
      <Sfx name="register" at={sixty} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. TEN — fast-forward a decade
export const Ten: React.FC = () => {
  const {f, word} = useScene();
  const eighty = word('ten', 'eighty-eight');
  const span = Math.max(30, eighty - 2);
  const run = prog(f, 0, span, EASE.inOut);
  const yr = 1 + run * 9;
  // the year shown is the conveyor tick nearest the basket; `ticks` holds the frame each new year (2…10) first shows
  const yearAt = (fr: number) => Math.round(1 + 9 * prog(fr, 0, span, EASE.inOut));
  const ticks = Array.from({length: 9}, (_, i) => {
    for (let fr = 0; fr <= span; fr++) if (yearAt(fr) >= i + 2) return fr;
    return span;
  });
  const shift = 360 + run * 9 * 360;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 3)} zoom={1.02 + run * 0.03}>
        <Conveyor y={G - 10} shift={shift} />
        {/* ghost baskets trailing behind, each with its old price */}
        {[1, 2, 3].map((k) => {
          const y0 = yr - k;
          if (y0 < 0) return null;
          return (
            <div key={k} style={{position: 'absolute', inset: 0, opacity: 0.22 / k}}>
              <Basket x={540 - k * 260} y={G - 130} s={1.0} />
            </div>
          );
        })}
        <Basket x={540} y={G - 130} s={1.35} items={['bread', 'milk', 'apple', 'cheese', 'eggs', 'pasta']} />
        <Burst x={540} y={560} at={eighty} color={C.red} n={12} r={200} />
        {/* the tag steps with the year label (and the tick SFX) so every frame shows a true pair: Year n → 20 × 1.03^n */}
        <Tag x={540} y={560} text={money(price(yearAt(f)))} accent={C.red} s={1.8} />
        <Txt x={540} y={380} text={`Year ${yearAt(f)}`} size={44} color={C.inkSoft} />
      </Camera>
      {ticks.map((at, i) => (
        <Sfx key={i} name="tick" at={at} volume={0.25} />
      ))}
      <Sfx name="impact" at={eighty} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. NAME — inflation
export const Name: React.FC = () => {
  const {f, word} = useScene();
  const inflate = prog(f, 0, 24, EASE.back);
  const less = word('name', 'less');
  const each = word('name', 'each');
  const k = prog(f, each, less - each + 10, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 4)}>
        <div style={{position: 'absolute', left: 540, top: 430, transform: `translate(-50%,-50%) scale(${lerp(0.6, 1, inflate)}, ${lerp(0.4, 1, inflate)})`, fontFamily: FONT.ui, fontWeight: 800, fontSize: 132, color: C.ink, letterSpacing: 6}}>
          INFLATION
        </div>
        <Coin x={300} y={850} r={lerp(110, 72, k)} />
        <Txt x={300} y={1030} text="£1" size={44} color={C.gold} />
        <ArrowPath x1={440} y1={850} x2={590} y2={850} p={prog(f, each, 10)} color={C.inkSoft} w={6} />
        {/* what £1 buys: a slice of a loaf that gets thinner */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={640} y={760} width={lerp(240, 170, k)} height={180} rx={24} fill={C.fill} stroke={C.ink} strokeWidth={6} />
          <rect x={640} y={760} width={lerp(240, 170, k)} height={180} rx={24} fill="rgba(245,196,81,0.18)" stroke="none" />
        </svg>
        <Txt x={760} y={1030} text="buys a little less" size={36} color={C.inkSoft} at={less - 6} />
      </Camera>
      <Sfx name="swell" at={0} volume={0.35} />
      <Sfx name="whoosh-soft" at={each} volume={0.3} />
    </AbsoluteFill>
  );
};

/** Simple bed silhouette. */
const Bed: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${x},${y})`} stroke={C.ink} strokeWidth={6} fill={C.fill} strokeLinejoin="round">
      <rect x={-330} y={-150} width={60} height={230} rx={10} />
      <rect x={-270} y={-60} width={560} height={80} rx={14} />
      <rect x={-250} y={-100} width={140} height={44} rx={20} />
      <line x1={-260} y1={20} x2={-260} y2={80} />
      <line x1={280} y1={20} x2={280} y2={80} />
    </g>
  </svg>
);

// ---------------------------------------------------------------- 6. FLIP — under the bed
export const Flip: React.FC = () => {
  const {f, word} = useScene();
  const under = word('flip', 'under');
  const ten = word('flip', 'ten');
  const only = word('flip', 'only');
  const fourteen = word('flip', 'fourteen');
  const slideIn = prog(f, under - 4, 16, EASE.inOut);
  const slideOut = prog(f, only - 10, 16, EASE.inOut);
  const yrs = Math.round(prog(f, ten, only - ten - 10) * 10);
  const noteX = lerp(200, 560, slideIn);
  const noteY = lerp(640, 905, slideIn);
  const showBar = prog(f, only, 12);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 5)}>
        <Bed x={560} y={900} />
        <div style={{position: 'absolute', inset: 0, opacity: slideOut > 0 ? 1 : 1 - slideIn * 0.85}}>
          <Note x={slideOut > 0 ? lerp(560, 300, slideOut) : noteX} y={slideOut > 0 ? lerp(905, 600, slideOut) : noteY} s={0.8} value="£20" rot={-4} />
        </div>
        <Calendar x={820} y={470} top="YEARS" big={`${yrs}`} s={0.9} o={prog(f, ten - 4, 8) * (1 - showBar)} />
        <div style={{position: 'absolute', inset: 0, opacity: showBar}}>
          <Bar x={540} y={1150} w={760} h={46} p={lerp(1, 14.88 / 20, prog(f, fourteen, 24, EASE.inOut))} color={C.gold} title="What £20 buys (today's prices)" value={f >= fourteen ? '£14.88' : '£20.00'} />
        </div>
        <Kicker x={300} y={480} text="Same note" at={only - 4} size={26} />
      </Camera>
      <Sfx name="whoosh-soft" at={under - 4} volume={0.35} />
      {Array.from({length: 5}, (_, i) => (
        <Sfx key={i} name="paper" at={ten + i * 6} volume={0.2} />
      ))}
      <Sfx name="whoosh-soft" at={only - 10} volume={0.3} />
      <Sfx name="error" at={fourteen} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. REAL — October 2022
export const Real: React.FC = () => {
  const {f, word} = useScene();
  const oct = word('real', 'October');
  const eleven = word('real', 'eleven');
  const fastest = word('real', 'fastest');
  const grow = prog(f, eleven - 4, 26, EASE.out);
  const base = 1080;
  const scale = 58; // px per percentage point
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 6)}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={160} x2={920} y1={base} y2={base} stroke={C.ink} strokeWidth={5} />
          <rect x={260} y={base - 2 * scale} width={180} height={2 * scale} rx={12} fill="rgba(74,222,128,0.18)" stroke={C.green} strokeWidth={6} opacity={prog(f, 4, 12)} />
          <rect x={640} y={base - 11.1 * scale * grow} width={180} height={11.1 * scale * grow} rx={12} fill="rgba(255,92,92,0.18)" stroke={C.red} strokeWidth={6} />
        </svg>
        <Txt x={350} y={base - 2 * scale - 50} text="2%" size={52} color={C.green} at={4} />
        <Txt x={350} y={base + 50} text="Target" size={30} color={C.inkSoft} at={4} />
        <Txt x={730} y={base - 11.1 * scale * grow - 54} text="11.1%" size={72} color={C.red} num o={grow} />
        <Txt x={730} y={base + 50} text="Oct 2022" size={30} color={C.inkSoft} at={oct} />
        <Pill x={540} y={300} text="UK prices · 12-month rise" at={oct} out={fastest - 2} size={26} dark />
        <Kicker x={540} y={1170} text="Source: ONS · CPI" at={eleven} size={22} />
        <Pill x={540} y={300} text="Fastest in over 40 years" at={fastest + 4} size={28} accent="red" />
      </Camera>
      <Sfx name="click" at={oct} volume={0.35} />
      <Sfx name="riser" at={eleven - 14} volume={0.35} />
      <Sfx name="impact" at={eleven + 18} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. TARGET — the dial
export const Target: React.FC = () => {
  const {f, word} = useScene();
  const two = word('target', 'two');
  const normal = word('target', 'normal');
  const lot = word('target', 'lot', 0.3);
  const v = f < two ? lerp(0, 2, prog(f, 0, two)) : f < lot ? 2 + Math.sin(f / 5) * 0.15 : lerp(2, 10.5, prog(f, lot, 14, EASE.out)) + Math.sin(f / 2) * 0.3;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 7)}>
        <Dial x={540} y={720} s={1.5} value={v} max={12} ticks={[0, 2, 6, 12]} zones={[{from: 1, to: 3, color: C.green}, {from: 6, to: 12, color: C.red}]} />
        <Kicker x={540} y={300} text="Bank of England target" at={2} size={28} color={C.ink} />
        <Pill x={360} y={1020} text="A little is normal" at={normal} size={26} accent="green" dark />
        <Pill x={740} y={1020} text="A lot hurts" at={lot} size={26} accent="red" dark />
      </Camera>
      <Sfx name="tick" at={two} volume={0.4} />
      <Sfx name="pop" at={normal} volume={0.3} />
      <Sfx name="error" at={lot} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. SAVINGS — the race
export const Savings: React.FC = () => {
  const {f, word} = useScene();
  const slower = word('savings', 'slower');
  const losing = word('savings', 'losing');
  const p = prog(f, 0, Math.max(40, slower + 10), EASE.inOut);
  const yrs = 10;
  const sav = Array.from({length: yrs + 1}, (_, i) => 100 * Math.pow(1.01, i));
  const prices = Array.from({length: yrs + 1}, (_, i) => 100 * Math.pow(1.03, i));
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 8)}>
        <Chart
          x={150}
          y={420}
          w={620}
          h={560}
          min={95}
          max={140}
          series={[
            {data: prices, color: C.red, progress: p, width: 8, label: 'Prices +3%', smooth: true},
            {data: sav, color: C.ink, progress: p, width: 8, label: 'Savings +1%', smooth: true},
          ]}
          xTicks={[
            {at: 0, label: 'Now'},
            {at: 1, label: '10 yrs'},
          ]}
        />
        <Pill x={540} y={330} text="Hypothetical rates" at={2} size={24} dark />
        <Pill x={540} y={1150} text="Buying power lost" at={losing} size={30} accent="red" />
      </Camera>
      <Sfx name="whoosh-soft" at={2} volume={0.3} />
      <Sfx name="error" at={losing} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. END
export const End: React.FC = () => {
  const {f, word} = useScene();
  const ask = word('end', 'Ask');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 2, 9)}>
        <Note x={330} y={1000} s={1.1} value="£20" o={prog(f, 2, 10)} />
        <Txt x={540} y={1000} text="=" size={80} color={C.inkSoft} at={6} />
        <Basket x={760} y={1000} s={1.0} />
        <Headline x={540} y={560} text="Don't ask how much / money you have." at={2} size={70} />
        <Headline x={540} y={760} text="Ask what it *can buy.*" at={ask - 4} size={84} />
      </Camera>
      <Sfx name="chime" at={ask} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B: basket price)
export const BasketFirst: React.FC = () => {
  const {f, word} = useScene();
  const later = word('hook', 'later');
  const same = word('hook', 'same');
  const move = prog(f, later - 6, 16, EASE.inOut);
  const pr = clamp(pop(f, later), 0, 1.2);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 10)}>
        <Basket x={lerp(540, 290, move)} y={lerp(900, 880, move)} s={lerp(1.6, 1.15, move)} />
        <Tag x={lerp(540, 290, move)} y={lerp(560, 650, move)} text="£20.00" accent={C.gold} s={lerp(1.8, 1.3, move)} />
        <Basket x={790} y={880} s={1.15 * pr} o={prog(f, later, 6)} />
        <Tag x={790} y={650} text="£26.88" accent={C.red} s={1.3 * pr} o={prog(f, later + 4, 6)} />
        <Kicker x={290} y={1040} text="Then" at={later} size={26} color={C.gold} />
        <Kicker x={790} y={1040} text="10 years on" at={later + 4} size={26} color={C.red} />
      </Camera>
      <Kicker x={540} y={1190} text="Example: prices up 3% a year" at={same} size={28} color={C.inkSoft} />
      <Sfx name="register" at={later} volume={0.4} />
    </AbsoluteFill>
  );
};
