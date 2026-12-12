import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog, rnd} from '../../engine/anim';
import {Figure, handPos} from '../../components/characters/Figure';
import {blend, idle, pose} from '../../components/characters/rig';
import {Basket, Bus, Calendar, Card, Cloud, Coin, Envelope, Gamepad, House, Padlock, Phone, Place, Trainer, Umbrella, Wrench} from '../../components/objects/Props';
import {Bar, Boiler, Cross, Txt, Window} from '../../components/objects/Kit';
import {Counter, Kicker, Pill} from '../../components/typography/Type';
import {Burst, Twinkle} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;

// ---------------------------------------------------------------- rain field with an optional umbrella shelter
const Rain: React.FC<{o?: number; color?: string; x0?: number; x1?: number; top?: number; bottom?: number; shelter?: {x: number; y: number; r: number} | null; n?: number; seed?: number}> = ({
  o = 1,
  color = C.ink,
  x0 = 40,
  x1 = 1040,
  top = 280,
  bottom = G,
  shelter = null,
  n = 46,
  seed = 1,
}) => {
  const f = useCurrentFrame();
  if (o <= 0.01) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
      {Array.from({length: n}).map((_, i) => {
        const r = rnd(i * 7 + seed);
        const x = x0 + r * (x1 - x0);
        const span = bottom - top;
        const y = top + ((f * (26 + r * 10) + r * 997) % span);
        const stop = shelter && Math.abs(x - shelter.x) < shelter.r ? shelter.y - Math.sqrt(Math.max(0, shelter.r * shelter.r - (x - shelter.x) ** 2)) * 0.55 : bottom;
        if (y > stop) {
          // splash
          const t = clamp((y - stop) / 40);
          return t < 1 ? <circle key={i} cx={x} cy={stop - 4} r={4 + t * 10} fill="none" stroke={color} strokeWidth={2} opacity={(1 - t) * 0.6} /> : null;
        }
        return <line key={i} x1={x} y1={y} x2={x - 5} y2={y + 30} stroke={color} strokeWidth={3} strokeLinecap="round" opacity={0.55} />;
      })}
    </svg>
  );
};

/** Priya holding an umbrella (open 0..1) in her front hand. */
const Priya: React.FC<{x: number; f: number; open?: number; umbrella?: boolean; accent?: string; usize?: number; poseName?: Parameters<typeof pose>[0]; expression?: 'neutral' | 'happy' | 'worried' | 'sad' | 'determined'; walk?: number}> = ({
  x,
  f,
  open = 1,
  umbrella = true,
  accent = C.gold,
  usize = 1,
  poseName = 'stand',
  expression = 'neutral',
  walk = 0,
}) => {
  const p = umbrella ? blend(pose(poseName), pose('hold'), 0.9) : pose(poseName);
  const pp = walk ? blend(p, pose('push'), Math.abs(Math.sin(f / 6)) * 0.25 * walk) : idle(p, f / 30);
  const sc = 0.75;
  const [hx, hy] = handPos(x, G, pp, sc, 1);
  return (
    <>
      <Figure x={x} y={G} scale={sc} pose={pp} facing={1} expression={expression} />
      {umbrella ? <Umbrella x={hx + 18 * usize} y={hy - 120 * usize * 0.9} s={usize * 0.9} open={open} accent={accent} /> : null}
    </>
  );
};

const Briefcase: React.FC<{x: number; y: number; s?: number; o?: number; color?: string}> = ({x, y, s = 1, o = 1, color = C.ink}) => (
  <Place x={x} y={y} s={s} o={o} w={200} h={160}>
    <rect x={-80} y={-40} width={160} height={100} rx={14} stroke={color} strokeWidth={6} fill={C.fill} />
    <path d="M-26,-40 L-26,-58 Q-26,-66 -18,-66 L18,-66 Q26,-66 26,-58 L26,-40" stroke={color} strokeWidth={6} fill="none" />
    <line x1={-80} y1={0} x2={80} y2={0} stroke={color} strokeWidth={4} />
  </Place>
);

const Bulb: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <Place x={x} y={y} s={s} o={o} w={140} h={180}>
    <path d="M-40,10 Q-56,-12 -50,-36 Q-40,-76 0,-78 Q40,-76 50,-36 Q56,-12 40,10 Q30,24 28,40 L-28,40 Q-30,24 -40,10 Z" stroke={C.ink} strokeWidth={6} fill={C.fill} strokeLinejoin="round" />
    <line x1={-24} y1={56} x2={24} y2={56} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <line x1={-16} y1={70} x2={16} y2={70} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
  </Place>
);

const Trophy: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <Place x={x} y={y} s={s} o={o} w={200} h={220}>
    <path d="M-56,-80 L56,-80 L50,-10 Q40,30 0,34 Q-40,30 -50,-10 Z" stroke={C.inkSoft} strokeWidth={6} fill={C.fill} strokeLinejoin="round" />
    <path d="M-54,-60 Q-90,-60 -86,-30 Q-82,-6 -48,-6 M54,-60 Q90,-60 86,-30 Q82,-6 48,-6" stroke={C.inkSoft} strokeWidth={6} fill="none" />
    <line x1={0} y1={34} x2={0} y2={64} stroke={C.inkSoft} strokeWidth={6} />
    <rect x={-40} y={64} width={80} height={24} rx={6} stroke={C.inkSoft} strokeWidth={6} fill={C.fill} />
  </Place>
);

const Street: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <line x1={40} y1={G} x2={1040} y2={G} stroke={C.ink} strokeWidth={4} opacity={0.4} strokeLinecap="round" />
  </svg>
);

// ---------------------------------------------------------------- 1. HOOK — the storm with no invite
export const Hook: React.FC = () => {
  const {f, word, cue} = useScene();
  const invites = word('hook', 'invites');
  const neither = word('hook', 'neither');
  const broken = word('hook', 'broken');
  const roll = prog(f, cue('hook'), 30, EASE.out);
  const flash = prog(f, invites, 3) * (1 - prog(f, invites + 3, 10));
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 1)} x={540 + Math.sin(f * 2.1) * 6 * flash} zoom={1 + prog(f, broken, 30) * 0.05}>
        <Calendar x={300} y={600} s={1.1} top="TODAY" big="—" o={1 - prog(f, neither, 10) * 0.7} />
        <Kicker x={300} y={760} text="No events" size={22} color={C.inkSoft} opacity={1 - prog(f, neither, 10)} />
        <Cloud x={lerp(1340, 720, roll)} y={470} s={1.3} rain={prog(f, invites, 8)} dark />
        <Rain o={prog(f, invites, 10) * 0.8} x0={560} x1={900} top={540} seed={2} n={24} />
        <Boiler x={600} y={960} s={0.9} broken={prog(f, broken + 6, 10)} flame={1 - prog(f, broken + 6, 10)} />
        <Cross x={600} y={920} size={130} p={prog(f, broken + 10, 10)} />
      </Camera>
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.25}} />
      <Sfx name="whoosh" at={0} volume={0.3} />
      <Sfx name="crack" at={invites} volume={0.5} />
      <Sfx name="rain" at={invites + 2} volume={0.25} />
      <Sfx name="error" at={broken + 8} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. MEET — Priya, January, £600
export const Meet: React.FC = () => {
  const {f, word} = useScene();
  const meet = word('meet', 'priya');
  const twenty = word('meet', 'twenty');
  const jan = word('meet', 'january');
  const breaks = word('meet', 'breaks');
  const six = word('meet', 'six');
  const env = pop(f, six, 30, 11, 220);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 2)}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, 0, 10)}}>
          <path d={`M90,${G} L90,${G - 680} L990,${G - 680} L990,${G}`} stroke={C.ink} strokeWidth={5} fill="none" opacity={0.35} strokeLinejoin="round" />
        </svg>
        <Street />
        <Window x={560} y={G - 470} s={0.9} snow={prog(f, jan, 10)} />
        <Boiler x={830} y={G - 300} s={0.8} broken={prog(f, breaks, 10)} flame={1 - prog(f, breaks, 12)} />
        <Priya x={260} f={f} umbrella={false} poseName={f > breaks + 6 ? 'surprised' : 'relaxed'} expression={f > breaks + 6 ? 'worried' : 'happy'} />
        <Kicker x={260} y={G + 60} text="Priya · 23" size={24} at={twenty} />
        <Envelope x={560} y={lerp(-200, G - 140, clamp(env))} s={1.2} rot={lerp(-20, -4, clamp(env))} label="£600" accent={C.red} o={prog(f, six, 4)} />
      </Camera>
      <Pill x={560} y={G - 760} text="January" at={jan} size={30} accent="ink" dark />
      <Sfx name="pop" at={meet} volume={0.3} />
      <Sfx name="thud" at={breaks} volume={0.4} />
      <Sfx name="error" at={breaks + 4} volume={0.25} />
      <Sfx name="paper" at={six + 4} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. WITHOUT — card + interest, month after month
export const Without: React.FC = () => {
  const {f, word} = useScene();
  const credit = word('without', 'credit');
  const interest = word('without', 'interest');
  const months = word('without', 'months');
  const swipe = prog(f, credit, 14, EASE.inOut);
  const m = Math.floor(clamp((f - interest) / 8, 0, 6));
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 3)}>
        <Street />
        <Cloud x={420} y={480} s={1.4} dark />
        <Rain color={C.red} o={prog(f, 0, 10)} x0={150} x1={720} top={560} seed={3} />
        <Priya x={420} f={f} umbrella={false} poseName="slump" expression="sad" />
        <Card x={lerp(980, 760, swipe)} y={560} s={1.1} rot={lerp(20, -6, swipe)} accent={C.red} o={prog(f, credit - 2, 6)} />
        {/* month ticker: a red coin per month */}
        {Array.from({length: 6}).map((_, i) => (
          <React.Fragment key={i}>
            <Coin x={760} y={G - 30 - i * 34} r={30} o={i < m ? 1 : 0} />
            <div style={{position: 'absolute', left: 806, top: G - 48 - i * 34, opacity: i < m ? 0.8 : 0, fontFamily: FONT.ui, fontWeight: 700, fontSize: 20, color: C.red}}>{`month ${i + 1}`}</div>
          </React.Fragment>
        ))}
      </Camera>
      <Pill x={540} y={330} text="+ Interest" at={interest} size={40} accent="red" />
      <Kicker x={540} y={420} text="Month after month" size={24} color={C.red} at={months} />
      <Sfx name="rain" at={0} volume={0.25} />
      <Sfx name="register" at={credit + 10} volume={0.3} />
      {Array.from({length: 6}).map((_, i) => (
        <Sfx key={i} name="tick" at={interest + 8 * (i + 1)} volume={0.2} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. WITH — the umbrella opens, the storm passes
export const With: React.FC = () => {
  const {f, word} = useScene();
  const fund = word('with', 'emergency');
  const pays = word('with', 'pays');
  const passes = word('with', 'passes');
  const open = prog(f, fund, 14, EASE.out);
  const clear = prog(f, passes, 30, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 4)}>
        <Street />
        <Cloud x={lerp(420, 1300, clear)} y={480} s={1.4} dark />
        <Rain color={C.red} o={1 - clear} x0={150} x1={720} top={560} seed={3} shelter={open > 0.6 ? {x: 450, y: G - 400, r: 150} : null} />
        <Priya x={420} f={f} open={open} poseName="stand" expression={f > pays ? 'happy' : 'determined'} />
        <Kicker x={460} y={G - 430} text="Fund" size={22} color={C.gold} at={fund + 10} opacity={open} />
      </Camera>
      <Pill x={540} y={330} text="£600 paid ✓" at={pays} size={40} accent="green" />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 30%, rgba(255,214,120,0.10), transparent 60%)', opacity: clear}} />
      <Sfx name="whoosh-soft" at={fund} volume={0.35} />
      <Sfx name="success" at={pays} volume={0.3} />
      <Sfx name="swell" at={passes} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. WHAT — only for real surprises
export const What: React.FC = () => {
  const {f, word} = useScene();
  const only = word('what', 'only');
  const rep = word('what', 'repairs');
  const job = word('what', 'losing');
  const bills = word('what', 'sudden');
  const zoom = prog(f, 0, 20, EASE.out);
  const panel = (at: number) => pop(f, at, 30, 12, 220);
  return (
    <AbsoluteFill>
      <Umbrella x={540} y={lerp(900, 840, zoom)} s={lerp(1.6, 2.6, zoom)} open={1} accent={C.gold} />
      <Wrench x={300} y={720} s={clamp(panel(rep), 0, 1.15) * 0.8} o={prog(f, rep, 4)} />
      <Briefcase x={540} y={700} s={clamp(panel(job), 0, 1.15) * 0.85} o={prog(f, job, 4)} />
      <Envelope x={780} y={720} s={clamp(panel(bills), 0, 1.15) * 0.7} o={prog(f, bills, 4)} label="BILL" />
      <Pill x={300} y={810} text="Repairs" size={20} accent="gold" dark at={rep} />
      <Pill x={540} y={810} text="Job loss" size={20} accent="gold" dark at={job} />
      <Pill x={780} y={810} text="Sudden bills" size={20} accent="gold" dark at={bills} />
      <Pill x={540} y={330} text="Real surprises only" at={only} size={40} accent="gold" />
      <Sfx name="pop" at={rep} volume={0.3} />
      <Sfx name="pop" at={job} volume={0.3} />
      <Sfx name="pop" at={bills} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. WHERE — easy to reach, separate, not invested
export const Where: React.FC = () => {
  const {f, word} = useScene();
  const easy = word('where', 'easy');
  const sep = word('where', 'separate');
  const sav = word('where', 'savings');
  const inv = word('where', 'investments');
  const down = word('where', 'down');
  const split = prog(f, sep, 16, EASE.inOut);
  const draw = prog(f, inv, 40, EASE.inOut);
  const pts = [0, 30, 20, 50, 70, 60, 90, 40, -10, -30];
  const n = Math.max(2, Math.ceil(draw * pts.length));
  const X = (i: number) => 600 + i * 38;
  const Y = (v: number) => 1010 - v * 2;
  return (
    <AbsoluteFill>
      {/* savings box with open padlock; spending card slides apart */}
      <div style={{position: 'absolute', left: 140 - split * 10, top: 440, width: 340, height: 300, borderRadius: 30, border: `5px solid ${C.ink}`, background: 'rgba(12,12,12,0.9)', opacity: prog(f, 0, 10)}} />
      <Padlock x={310 - split * 10} y={560} s={0.9} open={prog(f, easy, 12)} />
      <Kicker x={310 - split * 10} y={700} text="Emergency savings" size={20} color={C.gold} at={easy} />
      <Card x={lerp(450, 780, split)} y={600} s={1} o={prog(f, sep - 6, 8)} />
      <Kicker x={lerp(450, 780, split)} y={700} text="Spending" size={20} at={sep + 6} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: split}}>
        <line x1={560} y1={450} x2={560} y2={740} stroke={C.ink} strokeWidth={4} strokeDasharray="10 10" opacity={0.5} />
      </svg>
      <Pill x={310} y={380} text="Savings ✓" at={sav} size={32} accent="green" />
      {/* investments dip at the worst moment */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, inv - 4, 8)}}>
        <line x1={580} y1={1040} x2={960} y2={1040} stroke={C.ink} strokeWidth={4} opacity={0.4} />
        <path d={pts.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(' ')} stroke={f > down ? C.red : C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Kicker x={770} y={1090} text="Investments" size={20} at={inv} />
      <Pill x={780} y={860} text="Could be down when needed" at={down} size={26} accent="red" dark />
      <Sfx name="click" at={easy + 6} volume={0.35} />
      <Sfx name="whoosh-soft" at={sep} volume={0.3} />
      <Sfx name="error" at={down} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. HOW MUCH — 3 to 6 months of essentials
export const HowMuch: React.FC = () => {
  const {f, word} = useScene();
  const guide = word('howmuch', 'guide');
  const three = word('howmuch', 'three');
  const six = word('howmuch', 'six');
  const ess = word('howmuch', 'essential');
  const pack = prog(f, guide, 16, EASE.inOut);
  const icons = [
    (x: number, y: number, s: number) => <House x={x} y={y} s={s * 0.5} />,
    (x: number, y: number, s: number) => <Bulb x={x} y={y} s={s * 0.55} />,
    (x: number, y: number, s: number) => <Basket x={x} y={y} s={s * 0.45} />,
    (x: number, y: number, s: number) => <Bus x={x} y={y} s={s * 0.35} />,
  ];
  const months = f < three ? 1 : f < six ? 1 + Math.min(2, Math.floor((f - three) / 4)) : 3 + Math.min(3, Math.floor((f - six) / 4));
  const block = (i: number) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return {x: 250 + col * 290, y: 780 + row * 230};
  };
  return (
    <AbsoluteFill>
      {icons.map((ic, i) => {
        const sx = 180 + i * 240;
        const b = block(0);
        return <React.Fragment key={i}>{ic(lerp(sx, b.x - 60 + (i % 2) * 120, pack), lerp(560, b.y - 50 + Math.floor(i / 2) * 100, pack), lerp(1, 0.6, pack))}</React.Fragment>;
      })}
      {Array.from({length: months}).map((_, i) => {
        const b = block(i);
        const p = i === 0 ? pack : pop(f, i < 3 ? three + (i - 1) * 4 : six + (i - 3) * 4, 30, 12, 220);
        return (
          <div key={i} style={{position: 'absolute', left: b.x - 120, top: b.y - 100, width: 240, height: 200, borderRadius: 24, border: `5px solid ${i < 3 ? C.gold : C.ink}`, background: i === 0 ? 'transparent' : 'rgba(12,12,12,0.92)', transform: `scale(${clamp(p, 0, 1.1)})`, opacity: clamp(p * 2)}}>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: -44, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 700, fontSize: 22, color: C.inkSoft}}>{`Month ${i + 1}`}</div>
          </div>
        );
      })}
      <Counter x={540} y={330} value={months} format={(v) => `${Math.round(v)} month${Math.round(v) > 1 ? 's' : ''}`} at={guide} size={84} color={C.gold} label="A common guide" />
      <Kicker x={540} y={1215} text="of essential costs" size={24} color={C.inkSoft} at={ess} />
      <Sfx name="pop" at={three} volume={0.3} />
      <Sfx name="pop" at={six} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. START — a first £500 umbrella
export const Start: React.FC = () => {
  const {f, word} = useScene();
  const huge = word('start', 'huge');
  const smaller = word('start', 'smaller');
  const five = word('start', 'five');
  const shrink = prog(f, smaller, 18, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 5)}>
        <Street />
        <Rain color={C.ink} o={0.8} top={320} shelter={{x: 470, y: G - 380 + shrink * 40, r: lerp(380, 150, shrink)}} seed={5} />
        <Umbrella x={470} y={G - 360} s={lerp(2.2, 0.9, shrink)} open={1} accent={shrink > 0.5 ? C.gold : C.inkSoft} o={prog(f, huge - 4, 8)} />
        <Figure x={430} y={G} scale={0.75} pose={blend(pose('stand'), pose('hold'), 0.9)} facing={1} expression={f > five ? 'happy' : 'worried'} />
      </Camera>
      <Kicker x={540} y={290} text="6 months of costs" size={26} color={C.inkSoft} at={huge} opacity={1 - shrink} />
      <Pill x={540} y={330} text="First £500" at={five} size={46} accent="gold" />
      <Kicker x={540} y={420} text="Covers a lot of common surprises" size={22} color={C.gold} at={five + 14} />
      <Sfx name="rain" at={0} volume={0.2} />
      <Sfx name="whoosh-soft" at={smaller} volume={0.3} />
      <Sfx name="coin" at={five} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. REFILL — use it, top it back up
export const Refill: React.FC = () => {
  const {f, word} = useScene();
  const use = word('refill', 'use');
  const refill = word('refill', 'refill');
  const umb = word('refill', 'umbrella');
  const trophy = word('refill', 'trophy');
  const level = 1 - 0.65 * prog(f, use + 4, 14, EASE.inOut) + 0.65 * prog(f, refill + 4, 50, EASE.inOut);
  return (
    <AbsoluteFill>
      <Bar x={540} y={360} w={760} h={50} p={level} color={level > 0.95 ? C.green : C.gold} title="Emergency fund" value={`${Math.round(level * 100)}%`} />
      {[0, 1, 2, 3, 4].map((i) => {
        const t = prog(f, refill + 6 + i * 9, 14, EASE.in);
        return <Coin key={i} x={540 + (i - 2) * 60} y={lerp(160, 330, t)} r={18} o={t > 0 && t < 1 ? 1 : 0} />;
      })}
      <Umbrella x={340} y={820} s={1.3} open={lerp(1, 0.2, prog(f, use, 10)) + 0.8 * prog(f, refill + 30, 14)} accent={C.gold} />
      <Trophy x={760} y={820} s={1.2} o={prog(f, 0, 10)} />
      <Cross x={760} y={820} size={170} p={prog(f, trophy, 10)} />
      <Kicker x={340} y={1060} text="Tool" size={26} color={C.gold} at={umb} />
      <Kicker x={760} y={1060} text="Not a trophy" size={26} color={C.red} at={trophy} />
      <Sfx name="whoosh-soft" at={use} volume={0.3} />
      <Sfx name="coins" at={refill + 8} volume={0.3} />
      <Sfx name="thud" at={trophy} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. END — carry an umbrella
export const End: React.FC = () => {
  const {f, word} = useScene();
  const carry = word('end', 'carry');
  const umb = word('end', 'umbrella');
  const x = lerp(220, 620, prog(f, 0, 80, EASE.inOut));
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 6)}>
        <Street />
        <Rain o={0.85} top={280} shelter={{x: x + 40, y: G - 390, r: 150}} seed={7} n={56} />
        <Priya x={x} f={f} open={1} expression="happy" walk={1} />
      </Camera>
      <Pill x={540} y={340} text="Carry an umbrella" at={carry} size={42} accent="gold" />
      {f > umb ? <Burst x={x + 40} y={G - 520} at={umb} color={C.gold} n={10} r={110} /> : null}
      <Sfx name="rain" at={0} volume={0.25} />
      <Sfx name="chime" at={umb} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- B opening (hook C): the boring account
/** Flashy spending apps bounce for attention; the plain savings tile just sits
 *  there (zzz). On "saves you" the apps drop away and the dull tile lights up. */
export const BoringAccount: React.FC = () => {
  const {f, word} = useScene();
  const boring = word('hook', 'boring');
  const saves = word('hook', 'saves');
  const fade = prog(f, saves, 14, EASE.inOut);
  const lift = prog(f, saves, 16, EASE.out);
  const tiles: {x: number; at: number; icon: (o: number, s: number) => React.ReactNode}[] = [
    {x: 250, at: 0, icon: (o, sc) => <Trainer x={250} y={560} s={0.9 * sc} o={o} />},
    {x: 540, at: 4, icon: (o, sc) => <Gamepad x={540} y={560} s={0.9 * sc} o={o} />},
    {x: 830, at: 8, icon: (o, sc) => <Phone x={830} y={560} s={0.55 * sc} o={o} />},
  ];
  const zzz = prog(f, boring, 6) * (1 - prog(f, saves - 4, 8));
  return (
    <AbsoluteFill>
      {tiles.map((t, i) => {
        const sc = clamp(pop(f, t.at), 0, 1.25);
        const bob = Math.sin((f + i * 9) / 6) * 9 * (1 - fade);
        return (
          <div key={i} style={{position: 'absolute', inset: 0, transform: `translate(0px, ${bob + fade * 70}px) rotate(${fade * (i - 1) * 6}deg)`, transformOrigin: `${t.x}px 560px`, opacity: 1 - fade * 0.8}}>
            <div style={{position: 'absolute', left: t.x - 112, top: 448, width: 224, height: 224, borderRadius: 52, border: `5px solid ${C.ink}`, background: C.fill, transform: `scale(${sc})`}} />
            {t.icon(sc > 0.05 ? 1 : 0, sc)}
            <Twinkle x={t.x + 96} y={462} at={t.at + 12} size={24} color={C.gold} />
          </div>
        );
      })}
      {/* the boring one: grey, flat line, asleep — until it is the one that helps */}
      <div style={{position: 'absolute', left: 540 - 240, top: 850 - lift * 24, width: 480, height: 230, transform: `scale(${1 + lift * 0.08})`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 40, border: `5px solid ${C.inkFaint}`, background: C.fill}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: 40, border: `5px solid ${C.gold}`, opacity: lift, boxShadow: `0 0 34px rgba(245,196,81,${0.35 * lift})`}} />
        <div style={{position: 'absolute', left: 40, top: 34, fontFamily: FONT.ui, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: lift > 0.5 ? C.gold : C.inkSoft}}>SAVINGS</div>
        <svg width={480} height={230} style={{position: 'absolute', inset: 0}}>
          <line x1={40} x2={440} y1={150} y2={150} stroke={lift > 0.5 ? C.gold : C.inkSoft} strokeWidth={6} strokeLinecap="round" />
        </svg>
      </div>
      {['z', 'z', 'z'].map((z, i) => {
        const t = ((f - boring) / 30 + i / 3) % 1;
        return f > boring ? (
          <div key={i} style={{position: 'absolute', left: 790 + i * 22 + t * 30, top: 820 - t * 110, opacity: zzz * Math.sin(t * Math.PI), fontFamily: FONT.ui, fontWeight: 800, fontSize: 34 + i * 8, color: C.inkSoft}}>
            {z}
          </div>
        ) : null;
      })}
      <Kicker x={540} y={1150} text="Emergency fund" at={saves + 6} size={30} color={C.gold} />
      <Sfx name="pop" at={0} volume={0.3} />
      <Sfx name="pop" at={4} volume={0.3} />
      <Sfx name="pop" at={8} volume={0.3} />
      <Sfx name="whoosh-soft" at={saves} volume={0.3} />
      <Sfx name="chime" at={saves + 6} volume={0.35} />
    </AbsoluteFill>
  );
};
