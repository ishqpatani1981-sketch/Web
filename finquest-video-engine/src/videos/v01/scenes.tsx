import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT, fmtGBP, glow, accentRGB} from '../../engine/theme';
import {EASE, clamp, keys, lerp, pop, prog, pulse, rnd} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {blend, idle, pose, walk} from '../../components/characters/rig';
import {Bench, Calendar, Clock, Coin, CoinStack, Ground, Hourglass, Jar, Note} from '../../components/objects/Props';
import {Counter, Headline, Kicker, Pill} from '../../components/typography/Type';
import {Chart} from '../../components/graphs/Chart';
import {Burst, Twinkle} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;
const val = (years: number) => 1000 * Math.pow(1.07, years);
const gbp = (v: number) => fmtGBP(v);
const gbp2 = (v: number) => fmtGBP(v, 2);

// ---------------------------------------------------------------- 1. HOOK
export const Hook: React.FC = () => {
  const {f, word, cue} = useScene();
  const land = 11;
  const fall = prog(f, -4, land + 4, EASE.in);
  const bounce = f > land ? Math.abs(Math.sin((f - land) / 5)) * 22 * Math.exp(-(f - land) / 7) : 0;
  const coinY = lerp(560, 820, fall) - bounce;
  const countA = word('hook', 'nearly', -0.1);
  const countB = word('hook', 'thousand.', 0.25);
  const counting = prog(f, countA, countB - countA, EASE.inOut);
  const value = lerp(1000, 19628.46, counting);
  const nobody = word('hook', 'nobody');
  const collapse = prog(f, nobody, 16, EASE.inOut);
  const ghostN = Math.max(1, counting * 22 * (1 - collapse));
  const ghostO = clamp(counting * 6) * (1 - collapse);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 5)} zoom={1 + counting * 0.04}>
        <Ground y={G} o={0.35} />
        {/* ghost tower: what the coin could become */}
        <CoinStack x={540} base={G - 14} n={ghostN} rx={92} gap={22} o={ghostO} />
        <Coin x={540} y={Math.min(coinY, G - 100)} r={92} spin={f < land ? f * 30 : 0} o={1 - ghostO} />
        {f < land ? (
          <div
            style={{
              position: 'absolute',
              left: 536,
              top: coinY - 260,
              width: 8,
              height: 220,
              background: 'linear-gradient(180deg, rgba(245,196,81,0), rgba(245,196,81,0.5))',
              borderRadius: 4,
            }}
          />
        ) : null}
        <Burst x={540} y={G - 30} at={land} color={C.ink} n={12} r={160} />
        <Counter
          x={540}
          y={300}
          label={counting > 0.02 ? 'Could become' : 'Invested once'}
          value={value}
          format={gbp}
          size={150}
          color={counting > 0.5 ? C.gold : C.ink}
          bump={countB}
        />
        <Twinkle x={830} y={340} at={countB} size={26} color={C.gold} />
        <Twinkle x={250} y={420} at={countB + 6} size={18} color={C.gold} />
        <Pill x={540} y={590} text="+ £0 added" at={nobody} accent="ink" dark />
      </Camera>
      <Sfx name="whoosh-soft" at={-6} volume={0.35} />
      <Sfx name="thud" at={land} volume={0.7} />
      <Sfx name="coin" at={land + 1} volume={0.45} />
      <Sfx name="riser" at={countA - 6} volume={0.3} />
      <Sfx name="chime" at={countB - 2} volume={0.45} />
      <Sfx name="pop" at={nobody} volume={0.45} />
    </AbsoluteFill>
  );
};

// Shared stage for "meet" and "assume" so the cut between them is seamless.
const SAM_X = 400;
const JAR_X = 720;
const JarStage: React.FC<{fill: number; children?: React.ReactNode}> = ({fill, children}) => (
  <>
    <Ground y={G} />
    <div style={{position: 'absolute', left: JAR_X - 120, top: G - 14, width: 240, height: 14, borderRadius: 8, background: 'rgba(255,255,255,0.12)'}} />
    <Jar x={JAR_X} y={G - 140} fill={fill} label="INVESTED" s={1.05} coinsSeed={1} />
    {children}
  </>
);

// ---------------------------------------------------------------- 2. MEET
export const Meet: React.FC = () => {
  const {f, word, cue} = useScene();
  const walkEnd = 34;
  const x = lerp(-90, SAM_X, prog(f, 0, walkEnd, EASE.soft));
  const walking = f < walkEnd;
  const throwAt = word('meet', 'Invests', 0.25);
  const land = throwAt + 16;
  const flyT = clamp((f - throwAt) / 16);
  const p = walking ? walk(f / 17) : f < throwAt - 6 ? idle(pose('hold'), f / 30) : blend(pose('hold'), pose('give'), prog(f, throwAt - 6, 8));
  const hx = SAM_X + 78,
    hy = G - 190;
  const cx = lerp(hx, JAR_X, flyT);
  const cy = lerp(hy, G - 300, flyT) - Math.sin(flyT * Math.PI) * 160 + (f > land - 4 ? (f - (land - 4)) * 14 : 0);
  const fill = prog(f, land, 14) * 0.16;
  const sixteen = word('meet', 'Sixteen');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 1)}>
        <JarStage fill={fill} />
        <Figure
          x={x}
          y={G}
          pose={p}
          expression="happy"
          hand={f < throwAt ? <Coin x={0} y={-6} r={30} spin={0} /> : undefined}
        />
        {f >= throwAt && f < land + 6 ? <Coin x={cx} y={Math.min(cy, G - 200)} r={30} spin={f * 25} o={f > land ? 1 - (f - land) / 6 : 1} /> : null}
        <Burst x={JAR_X} y={G - 220} at={land} color={C.gold} n={10} r={110} />
        <Kicker x={x} y={G - 380} text="Sam" at={word('meet', 'Sam')} size={30} color={C.ink} />
        <Kicker x={x} y={G - 336} text="Age 16" at={sixteen} size={24} />
        <Counter x={540} y={300} label="Invested" value={f >= land ? 1000 : 0} format={gbp} size={120} at={word('meet', 'thousand')} bump={land} />
      </Camera>
      <Sfx name="step" at={4} volume={0.25} />
      <Sfx name="step" at={13} volume={0.25} />
      <Sfx name="step" at={22} volume={0.25} />
      <Sfx name="step" at={31} volume={0.25} />
      <Sfx name="whoosh-soft" at={throwAt} volume={0.3} />
      <Sfx name="coin" at={land} volume={0.6} />
      <Sfx name="pop" at={sixteen} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. ASSUME
export const Assume: React.FC = () => {
  const {f, word} = useScene();
  const seven = word('assume', 'seven');
  const hypo = word('assume', 'Hypothetical');
  const think = prog(f, hypo - 4, 10);
  const arrowP = prog(f, seven, 18);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 1)} zoom={1 + prog(f, 0, 120, EASE.soft) * 0.05}>
        <JarStage fill={0.16 + prog(f, seven, 30) * 0.05} />
        <Figure x={SAM_X} y={G} pose={idle(blend(pose('stand'), pose('think'), think), f / 30)} expression={think > 0.5 ? 'focused' : 'neutral'} />
        <Counter x={540} y={300} value={1000} label="Invested" format={gbp} size={120} />
        <Pill x={JAR_X} y={G - 400} text="+7% a year" at={seven} accent="green" />
        {/* rising arrow */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(1, accentRGB.green)}}>
          <path
            d={`M${JAR_X + 130},${G - 120} L${JAR_X + 130},${G - 120 - 170 * arrowP}`}
            stroke={C.green}
            strokeWidth={7}
            strokeLinecap="round"
            opacity={arrowP}
          />
          {arrowP > 0.9 ? <path d={`M${JAR_X + 112},${G - 272} L${JAR_X + 130},${G - 292} L${JAR_X + 148},${G - 272}`} stroke={C.green} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </svg>
        <Kicker x={540} y={540} text="Hypothetical · not guaranteed" at={hypo} size={26} color={C.inkSoft} />
      </Camera>
      <Sfx name="pop" at={seven} volume={0.5} />
      <Sfx name="whoosh-soft" at={seven + 2} volume={0.2} />
      <Sfx name="click" at={hypo} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- coin tree helpers
type Node = {x: number; y: number; r: number; label?: string; parent?: number; color?: string};
const ROOT: Node = {x: 540, y: 860, r: 110, label: '£1,000'};
const A: Node = {x: 790, y: 610, r: 54, label: '+£70', parent: 0};
const B: Node = {x: 300, y: 610, r: 54, label: '+£70', parent: 0};
const A1: Node = {x: 870, y: 430, r: 30, label: '+£4.90', parent: 1};

const Stem: React.FC<{from: Node; to: Node; p: number; color?: string; w?: number}> = ({from, to, p, color = C.green, w = 6}) => {
  if (p <= 0) return null;
  const mx = (from.x + to.x) / 2;
  const my = Math.max(from.y, to.y) - 10;
  const d = `M${from.x},${from.y - from.r * 0.6} Q${mx},${my} ${to.x},${to.y + to.r * 0.8}`;
  const len = Math.hypot(to.x - from.x, to.y - from.y) * 1.25;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(0.9, accentRGB.green)}}>
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
    </svg>
  );
};

const CoinNode: React.FC<{n: Node; at: number; f: number; highlight?: number}> = ({n, at, f, highlight = 0}) => {
  const s = pop(f, at, 30, 11, 180);
  if (f < at) return null;
  return (
    <>
      {highlight > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: n.x - n.r * 1.6,
            top: n.y - n.r * 1.6,
            width: n.r * 3.2,
            height: n.r * 3.2,
            borderRadius: '50%',
            border: `4px solid ${C.gold}`,
            opacity: highlight,
            transform: `scale(${1 + 0.06 * Math.sin(f / 4)})`,
            boxShadow: '0 0 30px rgba(245,196,81,0.35)',
          }}
        />
      ) : null}
      <Coin x={n.x} y={n.y} r={n.r * s} />
      {n.label ? (
        <div
          style={{
            position: 'absolute',
            left: n.x,
            top: n.y + n.r + 18,
            transform: 'translateX(-50%)',
            fontFamily: FONT.ui,
            fontWeight: 800,
            fontSize: Math.max(30, n.r * 0.7),
            color: n.parent === undefined ? C.ink : C.gold,
            opacity: s,
            whiteSpace: 'nowrap',
          }}
        >
          {n.label}
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- 4. YEAR 1
export const Year1: React.FC = () => {
  const {f, word} = useScene();
  const seventy = word('year1', 'seventy');
  const stemP = prog(f, seventy - 10, 14);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 2)}>
        <Calendar x={210} y={360} top="YEAR" big="1" s={0.9} />
        <Counter x={800} y={270} label="Total" value={f >= seventy + 4 ? 1070 : 1000} format={gbp} size={92} align="center" bump={seventy + 4} />
        <Stem from={ROOT} to={A} p={stemP} />
        <CoinNode n={ROOT} at={0} f={f} />
        <CoinNode n={A} at={seventy + 2} f={f} />
        <Burst x={A.x} y={A.y} at={seventy + 2} color={C.gold} n={10} r={90} />
      </Camera>
      <Sfx name="paper" at={2} volume={0.4} />
      <Sfx name="coin" at={seventy + 2} volume={0.6} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. YEAR 2
export const Year2: React.FC = () => {
  const {f, word} = useScene();
  const two = word('year2', 'two');
  const sev4 = word('year2', 'seventy-four');
  const growing = word('year2', 'growing');
  const lastYear = word('year2', 'last');
  const flip = prog(f, two - 6, 8);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 2)} zoom={1 + prog(f, lastYear, 40, EASE.inOut) * 0.05} x={540 + prog(f, lastYear, 40, EASE.inOut) * 50} y={960 - prog(f, lastYear, 40, EASE.inOut) * 30}>
        <Stem from={ROOT} to={A} p={1} />
        <Stem from={ROOT} to={B} p={prog(f, sev4 - 8, 12)} />
        <Stem from={A} to={A1} p={prog(f, sev4 - 2, 10)} color={C.gold} w={5} />
        <CoinNode n={ROOT} at={-30} f={f} />
        <CoinNode n={A} at={-30} f={f} />
        <CoinNode n={B} at={sev4 + 2} f={f} />
        <CoinNode n={A1} at={sev4 + 8} f={f} highlight={prog(f, lastYear, 10)} />
        <Burst x={A1.x} y={A1.y} at={sev4 + 8} color={C.gold} n={8} r={70} />
      </Camera>
        <div style={{opacity: 1 - flip}}>
          <Calendar x={210} y={360} top="YEAR" big="1" s={0.9} />
        </div>
        <div style={{opacity: flip, transform: `translateY(${(1 - flip) * -20}px)`}}>
          <Calendar x={210} y={360} top="YEAR" big="2" s={0.9} />
        </div>
        <Counter
          x={800}
          y={270}
          label="Total"
          value={f >= sev4 + 10 ? 1144.9 : 1070}
          format={(v) => (v % 1 ? gbp2(v) : gbp(v))}
          size={92}
          bump={sev4 + 10}
        />
      <Pill x={540} y={1190} text="Growth on last year's growth" at={growing} size={22} accent="gold" />
      <Sfx name="paper" at={two - 6} volume={0.4} />
      <Sfx name="coin" at={sev4 + 2} volume={0.55} />
      <Sfx name="coin" at={sev4 + 8} volume={0.45} rate={1.25} />
      <Sfx name="pop" at={growing} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. NAME — coin family tree
type TNode = {x: number; y: number; r: number; gen: number; px: number; py: number};
const tree: TNode[] = (() => {
  const out: TNode[] = [{x: 540, y: 1000, r: 70, gen: 0, px: 540, py: 1000}];
  const grow = (i: number, ang: number, spread: number, len: number) => {
    const n = out[i];
    if (n.gen >= 5) return;
    for (const k of [-1, 1]) {
      const a = ang + (k * spread) / 2 + (rnd(i * 7 + k) - 0.5) * 0.2;
      const c: TNode = {x: n.x + Math.sin(a) * len, y: n.y - Math.cos(a) * len, r: Math.max(9, n.r * 0.68), gen: n.gen + 1, px: n.x, py: n.y};
      out.push(c);
      grow(out.length - 1, a, spread * 0.72, len * 0.78);
    }
  };
  grow(0, 0, 1.9, 220);
  return out;
})();

export const Name: React.FC = () => {
  const {f, word} = useScene();
  const comp = word('name', 'compounding');
  const genAt = (g: number) => comp - 6 + g * 6;
  const zoom = 1.12 - prog(f, comp, 50, EASE.inOut) * 0.16;
  return (
    <AbsoluteFill>
      <Camera x={540} y={820} zoom={zoom}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(0.9, accentRGB.green)}}>
          {tree.slice(1).map((n, i) => {
            const p = prog(f, genAt(n.gen) - 4, 8);
            if (p <= 0) return null;
            return <line key={i} x1={n.px} y1={n.py} x2={lerp(n.px, n.x, p)} y2={lerp(n.py, n.y, p)} stroke={C.green} strokeWidth={Math.max(2, 7 - n.gen)} strokeLinecap="round" opacity={0.85} />;
          })}
        </svg>
        {tree.map((n, i) => {
          const s = pop(f, genAt(n.gen), 30, 12, 200);
          if (f < genAt(n.gen)) return null;
          return <Coin key={i} x={n.x} y={n.y} r={n.r * s} glowS={n.gen > 3 ? 0.6 : 1} />;
        })}
      </Camera>
      <Pill x={540} y={360} text="Compounding" at={comp} size={40} />
      <Kicker x={540} y={445} text="Growth on growth" at={word('name', 'Growth')} size={28} color={C.ink} />
      {[0, 1, 2, 3, 4, 5].map((g) => (
        <Sfx key={g} name="coin" at={genAt(g)} volume={0.22 + g * 0.04} rate={1 + g * 0.08} />
      ))}
      <Sfx name="swell" at={comp - 10} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7–9 shared age chart
const BX0 = 290;
const BX1 = 935;
const BMAX = 640;
const N = 45; // ages 16..60
const barX = (i: number) => BX0 + ((BX1 - BX0) / N) * (i + 0.5);
const barH = (i: number) => (val(i) / val(44)) * BMAX;

const AgeBars: React.FC<{reveal: number; f: number; dimTo?: number; goldFrom?: number; glowLast?: number}> = ({reveal, f, dimTo = -1, goldFrom = 99, glowLast = 0}) => {
  const bw = ((BX1 - BX0) / N) * 0.68;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <line x1={BX0 - 10} x2={BX1 + 10} y1={G} y2={G} stroke={C.inkSoft} strokeWidth={3} />
      {[0, 10, 20, 30, 44].map((i) => (
        <g key={i} opacity={reveal >= i - 0.5 ? 1 : 0.35}>
          <line x1={barX(i)} x2={barX(i)} y1={G + 4} y2={G + 18} stroke={C.inkSoft} strokeWidth={3} />
          <text x={barX(i)} y={G + 52} fill={C.inkSoft} fontFamily={FONT.ui} fontWeight={700} fontSize={26} textAnchor="middle">
            {16 + i}
          </text>
        </g>
      ))}
      {Array.from({length: N}).map((_, i) => {
        const k = clamp(reveal - i);
        if (k <= 0) return null;
        const h = barH(i) * (0.2 + 0.8 * EASE.out(k));
        const gold = i >= goldFrom;
        const dim = i <= dimTo;
        const col = gold ? C.gold : C.ink;
        const isLast = i === Math.floor(reveal - 0.01) || i === 44;
        return (
          <rect
            key={i}
            x={barX(i) - bw / 2}
            y={G - h}
            width={bw}
            height={h}
            rx={3}
            fill={col}
            fillOpacity={dim ? 0.12 : gold ? 0.55 : 0.32}
            stroke={col}
            strokeOpacity={dim ? 0.35 : 1}
            strokeWidth={2.5}
            style={{filter: isLast && glowLast > 0 ? glow(1.6 * glowLast, gold ? accentRGB.gold : accentRGB.ink) : undefined}}
          />
        );
      })}
    </svg>
  );
};

const AgeHeader: React.FC<{age: number; value: number; bump?: number; gold?: boolean; o?: number}> = ({age, value, bump, gold, o = 1}) => (
  <>
    <Counter x={260} y={250} label="Age" value={age} size={104} bump={bump} opacity={o} />
    <Counter x={700} y={250} label="Balance" value={value} format={gbp} size={104} bump={bump} color={gold ? C.gold : C.ink} opacity={o} />
  </>
);

// ---------------------------------------------------------------- 7. WAIT
export const Wait: React.FC = () => {
  const {f, word} = useScene();
  const t26 = word('wait', 'Twenty-six');
  const t36 = word('wait', 'Thirty-six');
  const t46 = word('wait', 'Forty-six');
  const reveal = keys(f, [
    [8, 0.6],
    [t26 + 4, 10.99],
    [t36 + 4, 20.99],
    [t46 + 4, 30.99],
  ]);
  const idx = Math.min(44, Math.floor(reveal));
  const snap = f < t26 + 4 ? idx : f < t36 + 4 ? (idx >= 10 ? 10 : idx) : f < t46 + 4 ? (idx >= 20 ? 20 : idx) : 30;
  const shown = f < t26 + 4 ? idx : snap;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 3)}>
        <Bench x={150} y={G} />
        <Figure x={138} y={G} pose={idle(pose('sit'), f / 30, 1)} expression="neutral" blinkSeed={2} />
        <Clock x={150} y={G - 420} s={0.7} hours={(f / 8) % 12} minutes={(f * 7.5) % 60} />
        <AgeBars reveal={reveal} f={f} glowLast={1} />
        <AgeHeader age={16 + shown} value={val(shown)} bump={[t26, t36, t46].find((t) => f >= t + 4 && f < t + 16)} />
      </Camera>
      {[t26, t36, t46].map((t, i) => (
        <Sfx key={i} name="pop" at={t + 4} volume={0.45} rate={1 + i * 0.1} />
      ))}
      {Array.from({length: Math.floor((t46 - 8) / 8)}).map((_, i) => (
        <Sfx key={`t${i}`} name="tick" at={8 + i * 8} volume={0.12} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. REVEAL
export const Reveal: React.FC = () => {
  const {f, word} = useScene();
  const sixty = word('reveal', 'sixty');
  const land = word('reveal', 'Nineteen');
  const reveal = keys(f, [
    [0, 30.99],
    [sixty, 32],
    [land, 44.99],
  ], EASE.in);
  const idx = Math.min(44, Math.floor(reveal));
  const pull = prog(f, sixty - 4, land - sixty + 14, EASE.inOut);
  const surprise = prog(f, land - 2, 8);
  return (
    <AbsoluteFill>
      <Camera x={lerp(560, 540, pull)} y={lerp(1000, 900, pull)} zoom={lerp(1.07, 0.93, pull)}>
        <Bench x={150} y={G} />
        <Figure
          x={surprise > 0.5 ? 175 : 138}
          y={G}
          pose={surprise > 0.5 ? blend(pose('stand'), pose('surprised'), surprise) : idle(pose('sit'), f / 30, 1)}
          expression={surprise > 0.5 ? 'surprised' : 'neutral'}
          blinkSeed={2}
        />
        <AgeBars reveal={reveal} f={f} glowLast={1} goldFrom={f >= land ? 44 : 99} />
        <AgeHeader age={16 + idx} value={f >= land ? 19628.46 : val(idx)} bump={land} gold={f >= land} />
        <Burst x={barX(44)} y={G - BMAX} at={land} color={C.gold} n={16} r={170} />
        <Twinkle x={barX(44) - 60} y={G - BMAX - 40} at={land + 6} color={C.gold} />
        <Twinkle x={barX(40)} y={G - BMAX + 120} at={land + 12} color={C.gold} size={16} />
      </Camera>
      <Sfx name="riser" at={sixty - 30} volume={0.45} />
      <Sfx name="impact" at={land} volume={0.75} />
      <Sfx name="coins" at={land + 2} volume={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. TWIST
const Bracket: React.FC<{x: number; y1: number; y2: number; color: string; p: number; label: string; sub: string; side: 'left' | 'right'; lx?: number; ly?: number}> = ({x, y1, y2, color, p, label, sub, side, lx, ly}) => {
  if (p <= 0) return null;
  const yy = lerp(y1, y2, p);
  const dx = side === 'left' ? -18 : 18;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(1, color === C.gold ? accentRGB.gold : accentRGB.ink)}}>
        <path d={`M${x},${y1} L${x + dx},${y1} L${x + dx},${yy} L${x},${yy}`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: lx ?? (side === 'left' ? x + dx - 16 : x + dx + 16),
          top: ly ?? (y1 + yy) / 2,
          transform: `translate(${side === 'left' || lx !== undefined ? '-100%' : '0'}, -50%)`,
          textAlign: side === 'left' || lx !== undefined ? 'right' : 'left',
          opacity: clamp(p * 2 - 0.6),
          fontFamily: FONT.ui,
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{fontWeight: 800, fontSize: 46, color}}>{label}</div>
        <div style={{fontWeight: 700, fontSize: 22, letterSpacing: 4, color: C.inkSoft, textTransform: 'uppercase'}}>{sub}</div>
      </div>
    </>
  );
};

export const Twist: React.FC = () => {
  const {f, word} = useScene();
  const last = word('twist', 'last');
  const first = word('twist', 'first');
  const twice = word('twist', 'twice');
  const right = prog(f, last, 22, EASE.inOut);
  const left = prog(f, first - 4, 18, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera x={560} y={900} zoom={0.93}>
        <AgeBars reveal={45} f={f} dimTo={f > last ? 29 : -1} goldFrom={f > last ? 31 : 99} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <line x1={BX0} x2={BX1} y1={G - barH(30)} y2={G - barH(30)} stroke={C.inkSoft} strokeWidth={2} strokeDasharray="6 10" opacity={right} />
          <line x1={BX0} x2={barX(30)} y1={G - barH(0)} y2={G - barH(0)} stroke={C.inkSoft} strokeWidth={2} strokeDasharray="6 10" opacity={left} />
        </svg>
        <Bracket x={barX(44) + 14} y1={G - barH(30)} y2={G - BMAX} color={C.gold} p={right} label="+£12,016" sub="Ages 46–60" side="right" lx={barX(40) - 14} ly={G - BMAX + 52} />
        <Bracket x={barX(30) - 14} y1={G - barH(0)} y2={G - barH(30)} color={C.ink} p={left} label="+£6,612" sub="Ages 16–46" side="left" />
        <Kicker x={540} y={240} text="Same £1,000 · same 7%" at={2} size={26} />
      </Camera>
      <Pill x={540} y={470} text="Almost 2×" at={twice} accent="gold" size={36} />
      <Sfx name="whoosh" at={last - 2} volume={0.35} />
      <Sfx name="pop" at={first} volume={0.35} />
      <Sfx name="chime" at={twice} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. WHY
export const Why: React.FC = () => {
  const {f, word} = useScene();
  const bigger = word('why', 'bigger');
  const more = word('why', 'more');
  const dropL = clamp((f - bigger) / 14);
  const dropR = clamp((f - more) / 14);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 4)}>
        <Ground y={G} />
        <CoinStack x={280} base={G - 16} n={3} rx={70} gap={18} label="£1,000" />
        <CoinStack x={640} base={G - 16} n={Math.min(26, 5 + f * 0.8)} rx={70} gap={18} label="£15,000" />
        <Pill x={280} y={G - 250} text="+7%" accent="green" at={4} size={30} />
        <Pill x={640} y={G - 640} text="+7%" accent="green" at={10} size={30} />
        {/* new growth dropping on each pile */}
        {f >= bigger ? <Coin x={280} y={lerp(G - 400, G - 92, dropL * dropL)} r={26} /> : null}
        {f >= more ? <Coin x={640} y={lerp(G - 900, G - 545, dropR * dropR)} r={60} /> : null}
        <Kicker x={330} y={G - 112} text="+£70" at={bigger + 14} size={40} color={C.gold} align="left" track={0} weight={800} />
        <Kicker x={725} y={G - 572} text="+£1,050" at={more + 14} size={44} color={C.gold} align="left" track={0} weight={800} />
      </Camera>
      <Sfx name="coin" at={bigger + 14} volume={0.4} rate={1.2} />
      <Sfx name="thud" at={more + 14} volume={0.6} />
      <Sfx name="coins" at={more + 15} volume={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. RISK
const bumpy: number[] = (() => {
  const r = [-0.17, 0.1, -0.09, 0.14, 0.21, -0.05, 0.12, 0.08, -0.22, 0.27, 0.06, 0.11, -0.03, 0.15, 0.09, -0.12, 0.18, 0.04, 0.1, -0.08, 0.13, 0.07, -0.27, 0.24, 0.12, 0.05, 0.1, -0.06, 0.16, 0.03, 0.09, -0.11, 0.14, 0.08, 0.02, 0.12, -0.15, 0.2, 0.06, 0.1, -0.04, 0.11, 0.07, 0.05];
  const v = [1000];
  r.forEach((x) => v.push(v[v.length - 1] * (1 + x)));
  return v;
})();

export const Risk: React.FC = () => {
  const {f, word} = useScene();
  const smooth = word('risk', 'smooth');
  const fall = word('risk', 'fall');
  const less = word('risk', 'less');
  const drawP = prog(f, smooth - 10, 120, EASE.inOut);
  const dipFlash = pulse(f, fall, 16);
  const max = 24000;
  const x0 = 130,
    y0 = 560,
    w = 640,
    h = 480;
  const putInY = y0 + h - (1000 / max) * h;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 5)}>
        <Chart
          x={x0}
          y={y0}
          w={w}
          h={h}
          max={max}
          series={[
            {data: Array.from({length: 45}, (_, i) => val(i)), color: C.gold, progress: 1, dot: false, width: 5},
            {data: bumpy, color: C.ink, progress: drawP, width: 6},
          ]}
          xTicks={[
            {at: 0, label: '16'},
            {at: 1, label: '60'},
          ]}
          yLabel="£"
        />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <rect x={x0} y={y0 - 10} width={w} height={h + 10} fill="#050505" opacity={0.55 - drawP * 0.2} />
          <line x1={x0} x2={x0 + w} y1={putInY} y2={putInY} stroke={C.red} strokeWidth={3} strokeDasharray="8 10" opacity={prog(f, less - 6, 10)} />
          {/* highlight early dips below what was put in */}
          {[1, 3].map((i) => (
            <circle key={i} cx={x0 + (i / 44) * w} cy={y0 + h - (bumpy[i] / max) * h} r={20 + dipFlash * 8} fill="none" stroke={C.red} strokeWidth={4} opacity={prog(f, fall, 8) * (drawP > i / 44 ? 1 : 0)} style={{filter: glow(1, accentRGB.red)}} />
          ))}
        </svg>
        <Kicker x={x0 + w} y={putInY + 18} text="What you put in" at={less - 4} size={20} color={C.red} align="right" />
        <Kicker x={x0 + w - 4} y={y0 + 10} text="Smooth 7% (example)" at={0} size={20} color={C.gold} align="right" opacity={0.8} />
        <Figure x={870} y={G + 20} scale={0.8} pose={idle(pose(f > fall ? 'shrug' : 'stand'), f / 30)} expression={f > fall ? 'worried' : 'neutral'} facing={-1} />
        <Pill x={540} y={360} text="Not guaranteed" at={less + 10} accent="red" dark size={32} />
      </Camera>
      <Sfx name="whoosh-soft" at={smooth - 10} volume={0.3} />
      <Sfx name="error" at={fall} volume={0.4} />
      <Sfx name="thud" at={less} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 12. SECRET
export const Secret: React.FC = () => {
  const {f, word} = useScene();
  const big = word('secret', 'big');
  const time = word('secret', 'time');
  const noteIn = prog(f, 4, 14);
  const strike = prog(f, big, 10);
  const noteOut = prog(f, time - 10, 10);
  const glass = prog(f, time - 6, 16, EASE.back);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 6)}>
        <div style={{opacity: noteIn * (1 - noteOut), transform: `scale(${0.9 + 0.1 * noteIn})`}}>
          <Note x={540} y={820} s={2.2} value="£££" />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: glow(1, accentRGB.red)}}>
            <line x1={300} y1={940} x2={300 + 480 * strike} y2={940 - 240 * strike} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          </svg>
          <Kicker x={540} y={1010} text="A big amount" at={8} size={26} />
        </div>
        {f > time - 8 ? <Hourglass x={540} y={820} s={2.1 * glass} t={prog(f, time, 60, EASE.soft) * 0.6} glowS={1.2} /> : null}
        <Headline x={540} y={430} text="It's *time.*" at={time} size={120} stagger={4} />
      </Camera>
      <Sfx name="whoosh-soft" at={4} volume={0.25} />
      <Sfx name="error" at={big} volume={0.25} />
      <Sfx name="swell" at={time - 30} volume={0.4} />
      <Sfx name="chime" at={time} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 13. END
export const End: React.FC = () => {
  const {f, word, dur} = useScene();
  const walkDist = 4.2; // px per frame
  const samX = 260 + f * walkDist;
  const camX = 540 + f * walkDist;
  const steps = Math.floor(f / 9);
  const lift = word('end', 'Let');
  const stop = lift + 16;
  const walking = f < stop;
  const finalX = 260 + stop * walkDist;
  const sx = walking ? samX : finalX;
  return (
    <AbsoluteFill>
      <Camera x={walking ? camX : 540 + stop * walkDist} y={960}>
        <Ground y={G} x1={-200} x2={3000} />
        {Array.from({length: steps}).map((_, i) => {
          const x = 260 + i * 9 * walkDist - 40;
          const age = i;
          return <Coin key={i} x={x} y={G - 34 - Math.min(40, age * 2)} r={10 + Math.min(26, age * 1.3)} o={0.95} glowS={0.7} />;
        })}
        <Figure x={sx} y={G} pose={walking ? walk(f / 17) : idle(pose('stand'), f / 30)} expression="happy" />
      </Camera>
      <Headline x={540} y={430} text="Start small. / Start *early.*" at={word('end', 'Start')} size={96} stagger={5} />
      <Kicker x={540} y={1215} text="Example maths · 7% a year assumed · not financial advice" at={lift} size={19} color={C.inkSoft} />
      <Sfx name="success" at={lift} volume={0.4} />
      {Array.from({length: Math.floor(stop / 9)}).map((_, i) => (
        <Sfx key={i} name="coin" at={i * 9 + 4} volume={0.12} rate={1.2 + (i % 3) * 0.1} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B)
export const GraphFirst: React.FC = () => {
  const {f, word} = useScene();
  const draw = prog(f, 0, 26, EASE.inOut);
  const last = word('hook', 'last');
  const first = word('hook', 'first');
  const right = prog(f, last, 18, EASE.inOut);
  const left = prog(f, first - 4, 16, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera x={560} y={900} zoom={0.93}>
        <AgeBars reveal={draw * 45} f={f} dimTo={f > last ? 29 : -1} goldFrom={f > last ? 31 : 99} glowLast={1 - draw} />
        <Bracket x={barX(44) + 14} y1={G - barH(30)} y2={G - BMAX} color={C.gold} p={right} label="+£12,016" sub="Last 14 years" side="right" />
        <Bracket x={barX(30) - 14} y1={G - barH(0)} y2={G - barH(30)} color={C.ink} p={left} label="+£6,612" sub="First 30 years" side="left" />
      </Camera>
      <Sfx name="whoosh" at={0} volume={0.4} />
      <Sfx name="chime" at={last + 10} volume={0.4} />
    </AbsoluteFill>
  );
};
