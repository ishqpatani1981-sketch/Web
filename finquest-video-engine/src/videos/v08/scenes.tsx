import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {blend, idle, pose} from '../../components/characters/rig';
import {Calendar, Car, Card, Jar, Laptop, Phone, Place, Tag} from '../../components/objects/Props';
import {Bar, Txt} from '../../components/objects/Kit';
import {Counter, Kicker, Pill} from '../../components/typography/Type';
import {Burst} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;
const gbp = (v: number) => `£${Math.round(v).toLocaleString('en-GB')}`;

// ---------------------------------------------------------------- shared: the big balance
// Leo: assets £2,000 + £8,000 + £400 = £10,400; liabilities £6,000 + £500 = £6,500; net worth £3,900.
const PIV = {x: 540, y: 560};
const ARM = 300;
const HANG = 210;
const pans = (tilt: number) => {
  const a = (tilt * Math.PI) / 180;
  return {
    L: {x: PIV.x - ARM * Math.cos(a), y: PIV.y + ARM * Math.sin(a) + HANG},
    R: {x: PIV.x + ARM * Math.cos(a), y: PIV.y - ARM * Math.sin(a) + HANG},
  };
};
/** tilt > 0: left (OWN) pan goes down. */
const tiltFor = (own: number, owe: number) => (own + owe === 0 ? 0 : (14 * (own - owe)) / Math.max(own, owe));

const Balance: React.FC<{tilt: number; o?: number; labels?: number; labelL?: number; labelR?: number; glowL?: number; glowR?: number}> = ({tilt, o = 1, labels = 1, labelL = 1, labelR = 1, glowL = 0, glowR = 0}) => {
  const p = pans(tilt);
  const a = (tilt * Math.PI) / 180;
  const ends = {lx: PIV.x - ARM * Math.cos(a), ly: PIV.y + ARM * Math.sin(a), rx: PIV.x + ARM * Math.cos(a), ry: PIV.y - ARM * Math.sin(a)};
  const pan = (x: number, y: number, ex: number, ey: number, col: string, g: number) => (
    <g>
      <line x1={ex} y1={ey} x2={x - 110} y2={y} stroke={C.ink} strokeWidth={3} opacity={0.8} />
      <line x1={ex} y1={ey} x2={x + 110} y2={y} stroke={C.ink} strokeWidth={3} opacity={0.8} />
      <path d={`M${x - 130},${y} L${x + 130},${y} Q${x + 100},${y + 44} ${x},${y + 44} Q${x - 100},${y + 44} ${x - 130},${y} Z`} stroke={g > 0 ? col : C.ink} strokeWidth={6 + g * 2} fill={C.fill} strokeLinejoin="round" />
    </g>
  );
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.18))'}}>
        <path d={`M${PIV.x - 120},${G} L${PIV.x + 120},${G} L${PIV.x + 60},${G - 40} L${PIV.x - 60},${G - 40} Z`} stroke={C.ink} strokeWidth={6} fill={C.fill} strokeLinejoin="round" />
        <line x1={PIV.x} y1={G - 40} x2={PIV.x} y2={PIV.y} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={ends.lx} y1={ends.ly} x2={ends.rx} y2={ends.ry} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cx={PIV.x} cy={PIV.y} r={16} fill={C.ink} />
        {pan(p.L.x, p.L.y, ends.lx, ends.ly, C.gold, glowL)}
        {pan(p.R.x, p.R.y, ends.rx, ends.ry, C.red, glowR)}
      </svg>
      <div style={{opacity: labels}}>
        <Kicker x={p.L.x} y={p.L.y + 90} text="Own" color={C.gold} size={34} track={0.2} opacity={labelL} />
        <Kicker x={p.R.x} y={p.R.y + 90} text="Owe" color={C.red} size={34} track={0.2} opacity={labelR} />
      </div>
    </div>
  );
};

/** A red weight block with a label: liabilities. */
const Weight: React.FC<{x: number; y: number; s?: number; o?: number; text: string; sub?: string}> = ({x, y, s = 1, o = 1, text, sub}) => (
  <Place x={x} y={y} s={s} o={o} w={240} h={190} tint="red">
    <circle cx={0} cy={-62} r={18} stroke={C.red} strokeWidth={6} fill="none" />
    <path d="M-60,-44 L60,-44 L92,70 L-92,70 Z" stroke={C.red} strokeWidth={6} fill={C.fill} strokeLinejoin="round" />
    <text x={0} y={sub ? 6 : 22} textAnchor="middle" fill={C.red} fontSize={34} fontWeight={800} fontFamily={FONT.ui}>
      {text}
    </text>
    {sub ? (
      <text x={0} y={46} textAnchor="middle" fill={C.red} fontSize={22} fontWeight={700} fontFamily={FONT.ui} letterSpacing={2}>
        {sub}
      </text>
    ) : null}
  </Place>
);

/** Small rising-chart icon (investments). */
const Spark: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <Place x={x} y={y} s={s} o={o} w={200} h={150} tint="gold">
    <rect x={-84} y={-60} width={168} height={120} rx={14} stroke={C.ink} strokeWidth={6} fill={C.fill} />
    <path d="M-62,34 L-26,6 L4,18 L56,-34" stroke={C.gold} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M36,-36 L58,-36 L58,-14" stroke={C.gold} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Place>
);

const drop = (f: number, at: number, from = 380) => {
  const t = pop(f, at, 30, 12, 200);
  return {o: prog(f, at, 4), dy: (1 - clamp(t)) * -from};
};

// ---------------------------------------------------------------- 1. HOOK — the £8,000 car he owns £2,000 of
export const Hook: React.FC = () => {
  const {f, word, cue} = useScene();
  const eight = word('hook', 'eight');
  const only = word('hook', 'only');
  const two = word('hook', 'two');
  const chain = prog(f, only - 6, 12, EASE.in);
  const split = prog(f, two, 20, EASE.inOut);
  const shake = f > only + 6 && f < only + 16 ? Math.sin(f * 2.4) * 6 : 0;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 8)} zoom={1.02 + prog(f, cue('hook'), 150) * 0.05}>
        <Car x={540 + shake} y={760} s={1.6} o={prog(f, 0, 6)} />
        <Tag x={720} y={560} s={1.1} text={gbp(8000)} accent={C.gold} o={prog(f, eight, 6)} rot={-8} />
        {/* chain + finance weight */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: chain}}>
          {Array.from({length: 9}).map((_, i) => (
            <ellipse key={i} cx={420} cy={lerp(-200, 640, chain) - 95 - i * 32} rx={10} ry={18} stroke={C.red} strokeWidth={5} fill="none" />
          ))}
        </svg>
        <Weight x={420} y={lerp(-200, 640, chain)} s={1.05} text={gbp(6000)} sub="FINANCE" o={chain} />
        {/* ownership split bar */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, two - 4, 8)}}>
          <rect x={160} y={1000} width={760} height={50} rx={25} fill={C.fill} stroke={C.ink} strokeWidth={5} />
          <rect x={163} y={1003} width={754 * 0.25 * split} height={44} rx={22} fill={C.gold} />
          <rect x={163 + 754 * 0.25} y={1003} width={754 * 0.75 * split} height={44} rx={0} fill={C.red} opacity={0.75} />
        </svg>
        <Txt x={160} y={960} text={`Owns ${gbp(2000)}`} size={34} color={C.gold} at={two + 6} align="left" />
        <Txt x={920} y={960} text={`Owes ${gbp(6000)}`} size={34} color={C.red} at={two + 10} align="right" />
      </Camera>
      <Sfx name="whoosh" at={0} volume={0.35} />
      <Sfx name="coin" at={eight} volume={0.4} />
      <Sfx name="thud" at={only + 6} volume={0.55} />
      <Sfx name="riser" at={two - 4} volume={0.25} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. IDEA — the balance appears
export const Idea: React.FC = () => {
  const {f, word} = useScene();
  const assets = word('idea', 'assets');
  const liab = word('idea', 'liabilities');
  const build = prog(f, 0, 18, EASE.out);
  const wob = Math.sin(f / 6) * 6 * (1 - prog(f, 0, 50));
  return (
    <AbsoluteFill>
      <Camera x={540} y={lerp(800, 900, build)} zoom={lerp(1.35, 1, build)}>
        <Balance tilt={wob} labels={0} glowL={prog(f, assets, 8)} glowR={prog(f, liab, 8)} />
        <Pill x={pans(wob).L.x} y={1010} text="Assets" at={assets} size={40} accent="gold" />
        <Pill x={pans(wob).R.x} y={1010} text="Liabilities" at={liab} size={40} accent="red" />
      </Camera>
      <Sfx name="swell" at={0} volume={0.3} />
      <Sfx name="pop" at={assets} volume={0.35} />
      <Sfx name="pop" at={liab} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. ASSET — what you own (camera on the left pan)
export const Asset: React.FC = () => {
  const {f, word} = useScene();
  const own = word('asset', 'own');
  const sav = word('asset', 'savings');
  const inv = word('asset', 'investments');
  const sell = word('asset', 'sell');
  const p = pans(4);
  const push = prog(f, 0, 24, EASE.inOut);
  const hover = (i: number) => Math.sin(f / 14 + i) * 8;
  return (
    <AbsoluteFill>
      <Camera x={lerp(540, 400, push)} y={900} zoom={lerp(1, 1.15, push)}>
        <Balance tilt={4} glowL={prog(f, own, 8)} labelR={1 - push} />
        <Jar x={p.L.x - 140} y={p.L.y - 260 + hover(0)} s={0.6} fill={0.6} o={prog(f, sav, 6)} />
        <Spark x={p.L.x + 20} y={p.L.y - 300 + hover(1)} s={0.75} o={prog(f, inv, 6)} />
        <Laptop x={p.L.x + 190} y={p.L.y - 230 + hover(2)} s={0.55} o={prog(f, sell - 10, 6)} />
        <Tag x={p.L.x + 210} y={p.L.y - 340} s={0.7} text="Sell" accent={C.gold} o={prog(f, sell, 6)} rot={8} />
      </Camera>
      <Pill x={540} y={330} text="Asset = you own it + it has value" at={own} size={32} accent="gold" dark />
      <Sfx name="pop" at={sav} volume={0.3} />
      <Sfx name="pop" at={inv} volume={0.3} />
      <Sfx name="pop" at={sell - 10} volume={0.3} />
      <Sfx name="coin" at={sell} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. LIABILITY — what you owe (camera on the right pan, weights on chains)
export const Liability: React.FC = () => {
  const {f, word} = useScene();
  const owe = word('liability', 'owe');
  const loans = word('liability', 'loans');
  const fin = word('liability', 'finance');
  const card = word('liability', 'credit');
  const p = pans(-4);
  const push = prog(f, 0, 24, EASE.inOut);
  const hang = (at: number) => lerp(-500, 0, prog(f, at, 14, EASE.in));
  const sway = (at: number) => Math.sin((f - at) / 6) * 6 * Math.exp(-Math.max(0, f - at - 14) / 25);
  const items: [number, string, React.ReactNode][] = [
    [loans, 'LOAN', null],
    [fin, 'CAR', null],
    [card, 'CARD', null],
  ];
  return (
    <AbsoluteFill>
      <Camera x={lerp(540, 680, push)} y={900} zoom={lerp(1, 1.15, push)}>
        <Balance tilt={-4} glowR={prog(f, owe, 8)} labelL={1 - push} />
        {items.map(([at, t], i) => {
          const x = p.R.x - 200 + i * 140;
          const y = p.R.y - 330 + hang(at);
          return (
            <div key={t} style={{position: 'absolute', inset: 0, transform: `rotate(${sway(at)}deg)`, transformOrigin: `${x}px ${y - 120}px`}}>
              <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, at, 4)}}>
                <line x1={x} y1={y - 120} x2={x} y2={y - 62} stroke={C.red} strokeWidth={4} strokeDasharray="10 8" />
              </svg>
              <Weight x={x} y={y} s={0.7} text={t} o={prog(f, at, 4)} />
            </div>
          );
        })}
      </Camera>
      <Pill x={540} y={330} text="Liability = money you owe" at={owe} size={32} accent="red" dark />
      <Sfx name="thud" at={loans + 12} volume={0.35} />
      <Sfx name="thud" at={fin + 12} volume={0.35} />
      <Sfx name="thud" at={card + 12} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. LEO'S ASSETS — items drop on the OWN pan
const AssetLoad: React.FC<{f: number; at: [number, number, number]; tilt: number}> = ({f, at, tilt}) => {
  const p = pans(tilt);
  const j = drop(f, at[0]);
  const c = drop(f, at[1]);
  const l = drop(f, at[2]);
  return (
    <>
      <Jar x={p.L.x - 80} y={p.L.y - 60 + j.dy} s={0.42} fill={0.6} o={j.o} />
      <Car x={p.L.x + 20} y={p.L.y - 150 + c.dy} s={0.55} o={c.o} />
      <Laptop x={p.L.x + 85} y={p.L.y - 40 + l.dy} s={0.35} o={l.o} />
    </>
  );
};
const LiabLoad: React.FC<{f: number; at: [number, number]; tilt: number}> = ({f, at, tilt}) => {
  const p = pans(tilt);
  const a = drop(f, at[0]);
  const b = drop(f, at[1]);
  return (
    <>
      <Weight x={p.R.x - 40} y={p.R.y - 62 + a.dy} s={0.75} text="£6,000" o={a.o} />
      <Weight x={p.R.x + 80} y={p.R.y - 40 + b.dy} s={0.5} text="£500" o={b.o} />
    </>
  );
};

export const LeoAssets: React.FC = () => {
  const {f, word} = useScene();
  const sav = word('leoassets', 'savings');
  const car = word('leoassets', 'car');
  const lap = word('leoassets', 'laptop');
  const ten = word('leoassets', 'ten');
  const own = (f >= sav + 8 ? 2000 : 0) + (f >= car + 8 ? 8000 : 0) + (f >= lap + 8 ? 400 : 0);
  const tt = tiltFor(own, 0) * prog(f, sav + 8, 20);
  const total = 2000 * prog(f, sav + 8, 12) + 8000 * prog(f, car + 8, 12) + 400 * prog(f, lap + 8, 12);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 9)}>
        <Balance tilt={tt} glowL={prog(f, ten, 8)} />
        <AssetLoad f={f} at={[sav, car, lap]} tilt={tt} />
        <Figure x={405} y={G} scale={0.55} pose={idle(blend(pose('stand'), pose('point'), prog(f, car, 10)), f / 30)} facing={-1} expression="happy" />
        <Kicker x={405} y={G + 50} text="Leo" size={24} />
        <Counter x={pans(tt).L.x} y={300} value={total} format={gbp} size={84} color={C.gold} label="Owns" bump={ten} />
      </Camera>
      <Sfx name="thud" at={sav + 8} volume={0.3} />
      <Sfx name="thud" at={car + 8} volume={0.45} />
      <Sfx name="thud" at={lap + 8} volume={0.25} />
      <Sfx name="register" at={ten} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. LEO'S LIABILITIES — weights pull the other side back
export const LeoLiab: React.FC = () => {
  const {f, word, end} = useScene();
  const fin = word('leoliab', 'six');
  const card = word('leoliab', 'five');
  const total = end('leoliab') - 45; // "Six thousand five hundred." (second mention)
  const owe = 6000 * prog(f, fin + 8, 14) + 500 * prog(f, card + 8, 14);
  const tt = tiltFor(10400, owe);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 10)}>
        <Balance tilt={tt} glowR={prog(f, fin, 8)} />
        <AssetLoad f={f} at={[-99, -99, -99]} tilt={tt} />
        <LiabLoad f={f} at={[fin, card]} tilt={tt} />
        <Figure x={405} y={G} scale={0.55} pose={idle(blend(pose('stand'), pose('surprised'), prog(f, fin + 8, 10)), f / 30)} facing={1} expression="worried" />
        <Counter x={pans(tt).L.x} y={300} value={10400} format={gbp} size={64} color={C.gold} label="Owns" />
        <Counter x={pans(tt).R.x} y={300} value={owe} format={gbp} size={84} color={C.red} label="Owes" bump={total} />
      </Camera>
      <Sfx name="thud" at={fin + 8} volume={0.5} />
      <Sfx name="thud" at={card + 8} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. NET — the subtraction
export const Net: React.FC = () => {
  const {f, word} = useScene();
  const sub = word('net', 'subtract');
  const nw = word('net', 'net');
  const three = word('net', 'three');
  const zoom = prog(f, 0, 24, EASE.inOut);
  const rise = prog(f, three, 24, EASE.out);
  return (
    <AbsoluteFill>
      <Camera x={540} y={lerp(960, 1100, zoom)} zoom={lerp(1, 0.85, zoom)}>
        <div style={{opacity: 1 - zoom * 0.65}}>
          <Balance tilt={tiltFor(10400, 6500)} labels={0} />
          <AssetLoad f={f} at={[-99, -99, -99]} tilt={tiltFor(10400, 6500)} />
          <LiabLoad f={f} at={[-99, -99]} tilt={tiltFor(10400, 6500)} />
        </div>
        {/* net-worth column rising out of the pivot */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={500} y={PIV.y - 260 * rise} width={80} height={260 * rise} rx={14} fill={C.gold} opacity={0.9} />
        </svg>
      </Camera>
      <Txt x={920} y={380} text="£10,400" size={72} color={C.gold} at={sub} align="right" num />
      <Txt x={920} y={470} text="− £6,500" size={72} color={C.red} at={sub + 10} align="right" num />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, nw - 6, 8)}}>
        <line x1={920 - 340 * prog(f, nw - 6, 12)} y1={530} x2={920} y2={530} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      </svg>
      <Counter x={920} y={620} value={3900 * prog(f, three, 20)} format={gbp} at={three - 2} size={96} color={C.gold} align="right" bump={three + 20} />
      <Pill x={540} y={1010} text="Net worth" at={nw} size={44} accent="gold" />
      {f > three + 20 ? <Burst x={540} y={PIV.y - 260} at={three + 20} color={C.gold} /> : null}
      <Sfx name="tick" at={sub} volume={0.3} />
      <Sfx name="tick" at={sub + 10} volume={0.3} />
      <Sfx name="success" at={three + 18} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. CAR — value falls, the finance remains (illustrative)
export const CarCatch: React.FC = () => {
  const {f, word} = useScene();
  const catchW = word('car', 'catch');
  const loses = word('car', 'loses');
  const fin = word('car', 'finance');
  const paid = word('car', 'paid');
  const yr = prog(f, loses, 60, EASE.inOut);
  const year = Math.min(2, Math.floor(yr * 2.999));
  const carV = 8000 - 2800 * yr; // £8,000 → £5,200 (illustrative)
  const owe = 6000 - 1400 * yr; // illustrative repayments
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 13)}>
        <Calendar x={230} y={520} s={0.9} top="YEAR" big={String(year)} o={prog(f, loses - 6, 8)} />
        <Car x={700} y={530} s={1.0 - yr * 0.12} o={1 - yr * 0.35} />
        <Bar x={540} y={830} w={780} h={52} p={carV / 8000} color={C.gold} title="Car value" value={gbp(carV)} o={prog(f, catchW, 8)} />
        <Bar x={540} y={990} w={780} h={52} p={owe / 8000} color={C.red} title="Finance owed" value={gbp(owe)} o={prog(f, fin - 4, 8)} flash={prog(f, paid, 4) * (1 - prog(f, paid + 4, 10)) * 0.5} />
        <Kicker x={540} y={1080} text="Illustrative figures" size={18} color={C.inkSoft} at={loses} />
      </Camera>
      <Pill x={540} y={330} text="The catch" at={catchW} size={38} accent="red" />
      <Sfx name="tick" at={loses + 20} volume={0.3} />
      <Sfx name="tick" at={loses + 40} volume={0.3} />
      <Sfx name="thud" at={paid} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. SOME — grow vs shrink
export const Some: React.FC = () => {
  const {f, word} = useScene();
  const grow = word('some', 'grow');
  const fall = word('some', 'fall');
  const others = word('some', 'others');
  const shrink = word('some', 'shrink');
  // a wiggly but rising line, drawn on
  const pts = [0, 30, 10, 60, 45, 95, 70, 120, 90, 150, 130, 175];
  const draw = prog(f, grow - 4, 50, EASE.inOut);
  const n = Math.max(2, Math.ceil(draw * pts.length));
  const X = (i: number) => 140 + i * 72;
  const Y = (v: number) => 640 - v * 1.6;
  const seg = pts.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(' ');
  const slide = prog(f, others, 40, EASE.in);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 8px rgba(80,220,140,0.35))'}}>
        <line x1={120} y1={660} x2={960} y2={660} stroke={C.ink} strokeWidth={4} opacity={0.5} />
        <path d={seg} stroke={C.green} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {pts.slice(0, n).map((v, i) =>
          i > 0 && v < pts[i - 1] && f > fall ? <line key={i} x1={X(i - 1)} y1={Y(pts[i - 1])} x2={X(i)} y2={Y(v)} stroke={C.red} strokeWidth={8} strokeLinecap="round" /> : null,
        )}
      </svg>
      <Kicker x={130} y={690} text="Investments · can rise and fall" align="left" size={22} color={C.green} at={grow} />
      {/* red slope: cars and phones slide down */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, others - 6, 8)}}>
        <line x1={140} y1={820} x2={940} y2={1060} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Car x={lerp(260, 640, slide)} y={lerp(770, 880, slide) - 10} s={0.5} rot={16} o={prog(f, others - 4, 6)} />
      <Phone x={lerp(420, 820, slide)} y={lerp(800, 930, slide) - 30} s={0.4} rot={16} o={prog(f, word('some', 'phones'), 6)} />
      <Kicker x={920} y={1100} text="Usually lose value" align="right" size={22} color={C.red} at={shrink} />
      <Sfx name="whoosh-soft" at={grow} volume={0.3} />
      <Sfx name="error" at={fall} volume={0.2} />
      <Sfx name="whoosh" at={others} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. END — looking rich vs being wealthy
export const End: React.FC = () => {
  const {f, word} = useScene();
  const owns = word('end', 'owns');
  const owe = word('end', 'owe');
  const looking = word('end', 'looking');
  const reveal = prog(f, owe, 16, EASE.out);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 14)}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={60} y1={G} x2={1020} y2={G} stroke={C.ink} strokeWidth={4} opacity={0.4} />
        </svg>
        {/* left: flashy car, hidden weights (generic debts, same labels as the definition scene; not Leo's figures) */}
        <Car x={300} y={G - 90} s={0.85} o={prog(f, 0, 8)} />
        <Figure x={160} y={G} scale={0.7} pose={idle(pose('cheer'), f / 30)} facing={1} expression="happy" />
        {[0, 1, 2].map((i) => (
          <Weight key={i} x={220 + i * 120} y={G + 110} s={0.5} text={['LOAN', 'CAR', 'CARD'][i]} o={reveal} />
        ))}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: reveal}}>
          {[0, 1, 2].map((i) => (
            <line key={i} x1={220 + i * 120} y1={G - 30} x2={220 + i * 120} y2={G + 60} stroke={C.red} strokeWidth={4} strokeDasharray="8 8" />
          ))}
        </svg>
        {/* right: plain jar, steady */}
        <Figure x={900} y={G} scale={0.7} pose={idle(pose('relaxed'), f / 30, 2)} facing={-1} expression="neutral" />
        <Jar x={760} y={G - 90} s={0.75} fill={0.7} o={prog(f, owns, 8)} />
      </Camera>
      <Kicker x={290} y={780} text="Looks rich" color={C.ink} size={28} at={looking} />
      <Kicker x={830} y={780} text="Is wealthy" color={C.gold} size={28} at={looking + 10} />
      <Pill x={540} y={640} text="Check what they owe" at={owe} size={36} accent="red" dark />
      <Sfx name="thud" at={owe} volume={0.35} />
      <Sfx name="chime" at={looking + 10} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B) — the flashy things with hidden weights
export const LookRich: React.FC = () => {
  const {f, word} = useScene();
  const rich = word('hook', 'rich');
  const poor = word('hook', 'poorer');
  const sink = prog(f, poor, 16, EASE.in);
  const items = [
    {node: (o: number) => <Car x={540} y={560 + sink * 40} s={1.2} o={o} />, at: 0},
    {node: (o: number) => <Phone x={250} y={800 + sink * 40} s={0.8} o={o} />, at: 8},
    {node: (o: number) => <Laptop x={830} y={820 + sink * 40} s={0.7} o={o} />, at: 16},
  ];
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 21)} zoom={1 + prog(f, poor, 30) * 0.05}>
        {items.map((it, i) => (
          <React.Fragment key={i}>{it.node(prog(f, it.at, 8))}</React.Fragment>
        ))}
        {f > rich ? <Burst x={540} y={560} at={rich} color={C.gold} n={12} r={260} /> : null}
        {[250, 540, 830].map((x, i) => (
          <React.Fragment key={x}>
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: sink}}>
              <line x1={x} y1={900 + sink * 40} x2={x} y2={980} stroke={C.red} strokeWidth={4} strokeDasharray="8 8" />
            </svg>
            <Weight x={x} y={lerp(1250, 1040, sink)} s={0.55} text="OWED" o={sink} />
          </React.Fragment>
        ))}
      </Camera>
      <Pill x={540} y={330} text="Looks rich?" at={rich} size={40} accent="gold" />
      <Sfx name="chime" at={rich} volume={0.3} />
      <Sfx name="thud" at={poor} volume={0.5} />
    </AbsoluteFill>
  );
};
