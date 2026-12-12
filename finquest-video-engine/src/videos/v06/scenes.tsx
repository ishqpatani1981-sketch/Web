import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, prog} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {blend, idle, pose} from '../../components/characters/rig';
import {ArrowPath, Bank, Card, Chest, Coin, Gear, Ground, Jar, Padlock, Scale, Shield} from '../../components/objects/Props';
import {Badge, Candle, CoinFlow, Cross, Doc, Ingot, Pipe, Txt} from '../../components/objects/Kit';
import {Counter, Headline, Kicker, Pill} from '../../components/typography/Type';
import {Burst, Twinkle} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;

/** The bank between a saver (left) and a borrower (right) with two coin streams. */
const GapStage: React.FC<{f: number; saverFlow?: number; borrowerFlow?: number; o?: number}> = ({f, saverFlow = 3, borrowerFlow = 8, o = 1}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    <Ground y={G} />
    <Bank x={540} y={G - 170} s={0.95} />
    <Figure x={130} y={G} scale={0.7} pose={idle(pose('stand'), f / 30)} facing={1} expression="neutral" />
    <Figure x={950} y={G} scale={0.7} pose={idle(pose('stand'), f / 30, 2)} facing={-1} expression="neutral" />
    <CoinFlow x1={380} y1={G - 120} x2={190} y2={G - 220} n={saverFlow} r={12} speed={0.9} arc={60} />
    <CoinFlow x1={890} y1={G - 220} x2={700} y2={G - 120} n={borrowerFlow} r={20} speed={1.2} arc={60} />
  </div>
);

// ---------------------------------------------------------------- 1. HOOK — the gap
export const Hook: React.FC = () => {
  const {f, word} = useScene();
  const little = word('hook', 'little');
  const more = word('hook', 'more');
  const gap = word('hook', 'gap');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4)} zoom={1 + prog(f, gap - 6, 30) * 0.05}>
        <GapStage f={f} saverFlow={f > little ? 3 : 0} borrowerFlow={f > more - 6 ? 8 : 0} />
        <Pill x={180} y={G - 330} text="You · a little" at={little} size={24} accent="green" dark />
        <Pill x={900} y={G - 330} text="Borrower · a lot more" at={more - 4} size={24} accent="red" dark />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, gap - 4, 10)}}>
          <path d="M260,520 L260,490 L820,490 L820,520" stroke={C.gold} strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
        <Txt x={540} y={430} text="The gap" size={72} color={C.gold} at={gap - 4} />
      </Camera>
      <Sfx name="coin" at={little} volume={0.3} />
      <Sfx name="coins" at={more - 4} volume={0.4} />
      <Sfx name="chime" at={gap - 2} volume={0.4} />
    </AbsoluteFill>
  );
};

/** Goldsmith's workshop counter. */
const Counter1600: React.FC<{o?: number}> = ({o = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
    <g stroke={C.ink} strokeWidth={6} fill={C.fill} strokeLinejoin="round">
      <rect x={300} y={G - 260} width={700} height={50} rx={8} />
      <rect x={330} y={G - 210} width={640} height={210} rx={6} />
      {[440, 560, 680, 800].map((x) => (
        <line key={x} x1={x} y1={G - 190} x2={x} y2={G - 20} strokeWidth={4} opacity={0.5} />
      ))}
    </g>
  </svg>
);

// ---------------------------------------------------------------- 2. GOLD — 1600s goldsmiths
export const Gold: React.FC = () => {
  const {f, word} = useScene();
  const stored = word('gold', 'stored');
  const receipts = word('gold', 'receipts');
  const hand = prog(f, stored, 20, EASE.inOut);
  const back = prog(f, receipts - 10, 18, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 1)}>
        <Ground y={G} />
        <Counter1600 />
        <Candle x={380} y={G - 340} s={0.8} />
        <Scale x={760} y={G - 400} s={0.5} tilt={Math.sin(f / 20) * 4} />
        <Figure x={890} y={G - 260} scale={0.7} pose={idle(pose('stand'), f / 30)} facing={-1} expression="focused" />
        <Figure x={150} y={G} pose={blend(pose('give'), pose('hold'), back)} facing={1} expression="neutral" hand={hand < 0.05 ? <Ingot x={0} y={0} s={0.5} /> : undefined} />
        {hand > 0.05 && hand < 1 ? <Ingot x={lerp(240, 560, hand)} y={lerp(G - 200, G - 300, hand) - Math.sin(hand * Math.PI) * 80} s={0.5} /> : null}
        {hand >= 1 ? <Ingot x={560} y={G - 300} s={0.5} /> : null}
        <Doc x={lerp(700, 260, back)} y={lerp(G - 330, G - 250, back)} s={0.45} title="RECEIPT" o={prog(f, receipts - 12, 6)} />
        <Kicker x={540} y={380} text="London · 1600s" at={2} size={34} color={C.gold} />
      </Camera>
      <Sfx name="whoosh-soft" at={0} volume={0.3} />
      <Sfx name="thud" at={stored + 20} volume={0.4} />
      <Sfx name="paper" at={receipts - 10} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. NOTICE — lend some out
export const Notice: React.FC = () => {
  const {f, word} = useScene();
  const once = word('notice', 'once');
  const lent = word('notice', 'lent');
  const interest = word('notice', 'interest');
  const out = prog(f, lent, 20, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 2)}>
        <Ground y={G} />
        <Chest x={540} y={G - 130} s={1.4} open={1} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Ingot key={i} x={470 + (i % 3) * 70} y={G - 250 - Math.floor(i / 3) * 40} s={0.45} o={i === 4 ? 1 - out : 1} />
        ))}
        {/* customers: only one comes back at a time */}
        {[0, 1, 2, 3].map((i) => (
          <Figure key={i} x={110 + i * 70} y={G} scale={0.45} pose={pose('stand')} opacity={i === 1 && f > once ? 1 : 0.3} />
        ))}
        <Kicker x={215} y={G + 60} text="Rarely all at once" at={once} size={20} />
        <Figure x={930} y={G} scale={0.7} pose={blend(pose('stand'), pose('reach'), out)} facing={-1} expression="happy" />
        {out > 0 && out < 1 ? <Ingot x={lerp(620, 880, out)} y={G - 250 - Math.sin(out * Math.PI) * 120} s={0.45} /> : null}
        <Coin x={lerp(880, 650, prog(f, interest, 18))} y={G - 330} r={22} o={prog(f, interest, 6)} spin={f * 20} />
        <Pill x={820} y={G - 470} text="+ interest" at={interest} size={26} accent="gold" />
      </Camera>
      <Sfx name="tick" at={once} volume={0.3} />
      <Sfx name="whoosh-soft" at={lent} volume={0.35} />
      <Sfx name="coin" at={interest + 16} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. SPREAD — the machine
export const Spread: React.FC = () => {
  const {f, word} = useScene();
  const savers = word('spread', 'savers');
  const borrowers = word('spread', 'borrowers');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 3)}>
        <Kicker x={540} y={330} text="Today" at={0} size={34} color={C.ink} />
        <Bank x={540} y={760} s={1.05} label="BANK" />
        <Pipe d="M110,1080 L320,1080 L320,900 L400,900" p={prog(f, savers - 6, 14)} color={C.green} />
        <Pipe d="M680,900 L760,900 L760,1080 L970,1080" p={prog(f, borrowers - 6, 14)} color={C.red} />
        <Txt x={190} y={1160} text="Savers get" size={28} color={C.inkSoft} at={savers} />
        <Txt x={190} y={1010} text="3%" size={72} color={C.green} at={savers + 4} />
        <Txt x={890} y={1160} text="Borrowers pay" size={28} color={C.inkSoft} at={borrowers} />
        <Txt x={890} y={1010} text="7%" size={72} color={C.red} at={borrowers + 4} />
        <Kicker x={540} y={1220} text="Example rates" at={savers + 10} size={22} />
      </Camera>
      <Sfx name="whoosh-soft" at={0} volume={0.3} />
      <Sfx name="click" at={savers + 4} volume={0.4} />
      <Sfx name="click" at={borrowers + 4} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. EXAMPLE — £10,000
export const Example: React.FC = () => {
  const {f, word} = useScene();
  const pays = word('example', 'pays');
  const collects = word('example', 'collects');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 4)}>
        <div style={{position: 'absolute', left: 340, top: 420, width: 400, height: 200, borderRadius: 30, border: `6px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.num, fontWeight: 800, fontSize: 80, color: C.ink}}>£10,000</div>
        {Array.from({length: 3}, (_, i) => (
          <Coin key={i} x={lerp(540, 200, prog(f, pays + i * 4, 14, EASE.out))} y={lerp(620, 820 + i * 70, prog(f, pays + i * 4, 14, EASE.out))} r={30} o={prog(f, pays + i * 4, 4)} />
        ))}
        {Array.from({length: 7}, (_, i) => (
          <Coin key={i} x={lerp(980, 820 + (i % 2) * 60, prog(f, collects + i * 3, 14, EASE.out))} y={lerp(1060, 780 + Math.floor(i / 2) * 70, prog(f, collects + i * 3, 14, EASE.out))} r={30} o={prog(f, collects + i * 3, 4)} />
        ))}
        <Txt x={200} y={720} text="Pays out £300" size={36} color={C.green} at={pays + 8} />
        <Txt x={850} y={720} text="Collects £700" size={36} color={C.red} at={collects + 8} />
      </Camera>
      <Sfx name="coin" at={pays + 10} volume={0.35} />
      <Sfx name="coins" at={collects + 10} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. GAP — margin, then costs
export const Gap: React.FC = () => {
  const {f, word} = useScene();
  const margin = word('gap', 'margin');
  const staff = word('gap', 'staff');
  const systems = word('gap', 'systems');
  const loans = word('gap', 'loans');
  const bites = [staff, systems, loans];
  const coinsLeft = 4 - bites.filter((b) => f > b + 6).length;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 5)} zoom={1.03}>
        {Array.from({length: 4}, (_, i) => {
          const t = prog(f, 4 + i * 5, 14, EASE.in);
          return <Coin key={i} x={480 + i * 40} y={lerp(300, 770 - i * 6, t)} r={30} o={i < coinsLeft ? 1 : 1 - prog(f, bites[3 - i - 0] ?? 0, 8)} />;
        })}
        <Jar x={540} y={860} s={1.2} fill={0.12} label="MARGIN" />
        <Txt x={540} y={440} text="£400" size={90} color={C.gold} num at={2} />
        <Kicker x={540} y={520} text="Interest margin" at={margin} size={26} color={C.gold} />
        <Figure x={200} y={1130} scale={0.55} pose={pose('stand')} opacity={prog(f, staff, 8)} />
        <Txt x={200} y={1180} text="Staff" size={28} color={C.inkSoft} at={staff} />
        <Gear x={880} y={1010} s={0.7} spin={f * 3} o={prog(f, systems, 8)} />
        <Txt x={880} y={1180} text="Systems" size={28} color={C.inkSoft} at={systems} />
        <Cross x={540} y={1100} size={70} p={prog(f, loans, 12)} />
        <Txt x={540} y={1180} text="Bad loans" size={28} color={C.red} at={loans} />
      </Camera>
      {[4, 9, 14, 19].map((t) => (
        <Sfx key={t} name="coin" at={t + 12} volume={0.3} />
      ))}
      <Sfx name="error" at={staff + 4} volume={0.2} />
      <Sfx name="error" at={systems + 4} volume={0.2} />
      <Sfx name="error" at={loans + 4} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. FEES
export const Fees: React.FC = () => {
  const {f, word} = useScene();
  const card = word('fees', 'card');
  const over = word('fees', 'overdrafts');
  // each fee token slides in on the rail; the card moves on into the bank (its label fading)
  // before the overdraft arrives, so the two labels never share the spot
  const slideIn = (at: number) => lerp(-200, 380, prog(f, at, 22, EASE.out));
  const cardGo = Math.min(card + 40, over - 8);
  const cardX = slideIn(card) + prog(f, cardGo, 18, EASE.inOut) * 320;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 6)}>
        <Bank x={820} y={760} s={0.85} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={0} y={1000} width={720} height={30} rx={15} fill={C.fill} stroke={C.ink} strokeWidth={5} />
        </svg>
        <Card x={cardX} y={930} s={0.8} />
        <Txt x={cardX} y={830} text="Card payments" size={30} color={C.ink} at={card} o={1 - prog(f, cardGo, 10)} />
        <Badge x={slideIn(over)} y={930} r={56} accent={C.red} o={prog(f, over - 4, 6)}>
          <line x1={-24} x2={24} y1={0} y2={0} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
        </Badge>
        <Txt x={slideIn(over)} y={830} text="Overdrafts" size={30} color={C.red} at={over} />
        <Pill x={540} y={360} text="+ Fees" at={0} size={40} accent="gold" />
      </Camera>
      <Sfx name="whoosh-soft" at={card} volume={0.3} />
      <Sfx name="whoosh-soft" at={over} volume={0.3} />
      <Sfx name="register" at={cardGo + 14} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. TWIST — loans create deposits
export const Twist: React.FC = () => {
  const {f, word} = useScene();
  const simply = word('twist', 'simply');
  const loan = word('twist', 'loan');
  const fresh = word('twist', 'new', 0);
  const deposit = word('twist', 'deposit');
  const myth = 1 - prog(f, loan - 10, 12);
  const appear = prog(f, deposit - 6, 16, EASE.back);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 7)}>
        <div style={{position: 'absolute', inset: 0, opacity: myth}}>
          <Jar x={280} y={760} s={1} fill={0.4} label="SAVERS" />
          <ArrowPath x1={420} y1={760} x2={700} y2={760} p={prog(f, 4, 14)} color={C.inkSoft} />
          <Figure x={840} y={900} scale={0.7} pose={pose('reach')} facing={-1} />
          <Cross x={540} y={760} size={420} p={prog(f, simply, 14)} />
          <Kicker x={540} y={480} text="Myth: just lending your savings" at={0} size={24} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - myth}}>
          <Doc x={300} y={760} s={1.3} title="LOAN" />
          <ArrowPath x1={440} y1={760} x2={620} y2={760} p={prog(f, fresh - 6, 10)} color={C.gold} />
          <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(0.6, 1, clamp(appear))})`, transformOrigin: '800px 760px', opacity: clamp(appear * 1.5)}}>
            <Card x={800} y={760} s={1.2} accent={C.gold} />
            <Txt x={800} y={900} text="New deposit" size={36} color={C.gold} />
          </div>
          <Twinkle x={900} y={660} at={deposit} size={30} color={C.gold} />
          <Twinkle x={700} y={860} at={deposit + 5} size={20} color={C.gold} />
          <Kicker x={540} y={1150} text="Bank of England · Money creation, 2014" at={deposit} size={20} />
        </div>
      </Camera>
      <Sfx name="error" at={simply + 6} volume={0.35} />
      <Sfx name="whoosh" at={loan - 10} volume={0.35} />
      <Sfx name="swell" at={deposit - 10} volume={0.35} />
      <Sfx name="chime" at={deposit} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. LIMITS — rules and capital
export const Limits: React.FC = () => {
  const {f, word} = useScene();
  const capital = word('limits', 'capital');
  const repay = word('limits', 'repay');
  const blocks = Math.floor(prog(f, capital - 4, 20) * 6);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 8)}>
        <Doc x={220} y={640} s={1} title="RULES" />
        <Padlock x={220} y={830} s={0.6} accent={C.gold} o={prog(f, 4, 8)} />
        {Array.from({length: 6}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 470 + (i % 3) * 150, top: 1000 - Math.floor(i / 3) * 70, width: 140, height: 62, borderRadius: 10, border: `5px solid ${C.gold}`, background: 'rgba(245,196,81,0.12)', opacity: i < blocks ? 1 : 0}} />
        ))}
        <Txt x={695} y={1110} text="Capital" size={34} color={C.gold} at={capital} />
        <Bank x={695} y={790} s={0.75} o={1} />
        <Pill x={695} y={420} text="Able to repay depositors" at={repay} size={26} accent="green" dark />
      </Camera>
      {Array.from({length: 6}, (_, i) => (
        <Sfx key={i} name="tap" at={capital - 4 + i * 3} volume={0.25} />
      ))}
      <Sfx name="click" at={4} volume={0.4} />
      <Sfx name="success" at={repay} volume={0.25} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. SAFE — FSCS shield
export const Safe: React.FC = () => {
  const {f, word} = useScene();
  const prot = word('safe', 'protected');
  const amount = word('safe', 'hundred');
  const shield = prog(f, prot - 4, 16, EASE.back);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 9)}>
        <Chest x={540} y={940} s={1.3} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(0.5, 1, clamp(shield))})`, transformOrigin: '540px 820px', opacity: clamp(shield * 2)}}>
          <Shield x={540} y={760} s={1.6} label="FSCS" accent={C.gold} />
        </div>
        <Counter x={540} y={330} label="Eligible deposits protected up to" value={f >= amount ? 120000 : 0} format={(v) => `£${Math.round(v).toLocaleString('en-GB')}`} size={110} color={C.gold} at={amount - 4} bump={amount} />
        <Kicker x={540} y={1150} text="Per person · per banking licence · from 1 Dec 2025" at={amount + 10} size={20} />
      </Camera>
      <Sfx name="swell" at={prot - 6} volume={0.3} />
      <Sfx name="impact" at={amount} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. END — how much comes back
export const End: React.FC = () => {
  const {f, word} = useScene();
  const compare = word('end', 'compare');
  const you = word('end', 'you', 0);
  const widen = prog(f, compare, 50, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 2, 10)}>
        <GapStage f={f} saverFlow={Math.round(lerp(3, 6, widen))} borrowerFlow={8} />
        <Headline x={540} y={430} text="How much comes back / to *you?*" at={you - 20} size={74} />
      </Camera>
      <Sfx name="coins" at={compare + 20} volume={0.3} />
      <Sfx name="chime" at={you} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B: question)
export const FreeAccount: React.FC = () => {
  const {f, word} = useScene();
  const free = word('hook', 'free');
  const how = word('hook', 'how');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 11)}>
        <Card x={540} y={720} s={2} />
        <Pill x={540} y={960} text="£0 fees" at={free} size={34} accent="green" />
        <Txt x={540} y={420} text="So how?" size={90} color={C.gold} at={how} />
      </Camera>
      <Sfx name="pop" at={free} volume={0.3} />
    </AbsoluteFill>
  );
};
