import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {blend, idle, pose} from '../../components/characters/rig';
import {Bus, Clock, Coin, Gamepad, Jar, Note, Phone, Place, Trainer} from '../../components/objects/Props';
import {Bar, CoinFlow, Cross, Stamp, SwipeCard, Txt} from '../../components/objects/Kit';
import {Counter, Kicker, Pill} from '../../components/typography/Type';
import {Burst, Twinkle} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

// ---------------------------------------------------------------- shared game board
// Budget £50 for the week. Needs: bus £15, lunches £16, top-up £10 = £41 → £9 left.
const BUDGET = 50;

type Item = {id: string; title: string; price: number; tag: 'NEED' | 'WANT'; icon: () => React.ReactNode};

const Ticket: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <Place x={x} y={y} s={s} w={260} h={160}>
    <path d="M-110,-56 L110,-56 L110,-18 Q90,-18 90,0 Q90,18 110,18 L110,56 L-110,56 L-110,18 Q-90,18 -90,0 Q-90,-18 -110,-18 Z" stroke={C.ink} strokeWidth={6} fill={C.fill} />
    <line x1={40} y1={-50} x2={40} y2={50} stroke={C.ink} strokeWidth={4} strokeDasharray="8 10" />
    <path d="M-50,-22 L-14,0 L-50,22 Z" stroke={C.ink} strokeWidth={5} fill="none" strokeLinejoin="round" />
  </Place>
);

const Lunchbox: React.FC<{x: number; y: number; s?: number; o?: number; accent?: string}> = ({x, y, s = 1, o = 1, accent = C.ink}) => (
  <Place x={x} y={y} s={s} o={o} w={240} h={170} tint={accent === C.green ? 'green' : 'ink'}>
    <rect x={-100} y={-30} width={200} height={100} rx={18} stroke={accent} strokeWidth={6} fill={C.fill} />
    <path d="M-40,-30 L-40,-56 Q-40,-66 -30,-66 L30,-66 Q40,-66 40,-56 L40,-30" stroke={accent} strokeWidth={6} fill="none" />
    <line x1={-100} y1={8} x2={100} y2={8} stroke={accent} strokeWidth={4} />
  </Place>
);

const ITEMS: Item[] = [
  {id: 'c1', title: 'Bus pass', price: 15, tag: 'NEED', icon: () => <Bus x={165} y={100} s={0.82} />},
  {id: 'c2', title: 'Trainers', price: 70, tag: 'WANT', icon: () => <Trainer x={165} y={110} s={0.95} />},
  {id: 'c3', title: 'Lunches', price: 16, tag: 'NEED', icon: () => <Lunchbox x={165} y={110} s={0.95} />},
  {id: 'c4', title: 'Top-up', price: 10, tag: 'NEED', icon: () => <Phone x={165} y={100} s={0.72} />},
  {id: 'c5', title: 'Cinema', price: 12, tag: 'WANT', icon: () => <Ticket x={165} y={105} s={0.95} />},
  {id: 'c6', title: 'Game skin', price: 8, tag: 'WANT', icon: () => <Gamepad x={165} y={105} s={0.85} />},
];
const left = (k: number) => BUDGET - ITEMS.slice(0, k).filter((i) => i.tag === 'NEED').reduce((a, i) => a + i.price, 0);

const CARD = {x: 540, y: 740};
const PILE = {WANT: 200, NEED: 860};
const PILE_Y = 900;

/** Slot of the k-th card in its pile (counted among cards with the same tag). */
const slot = (k: number) => {
  const item = ITEMS[k];
  const n = ITEMS.slice(0, k).filter((i) => i.tag === item.tag).length;
  return {x: PILE[item.tag] + (n % 2 ? 10 : -8), y: PILE_Y - n * 44, rot: item.tag === 'WANT' ? -8 + n * 5 : 7 - n * 5};
};

const MiniCard: React.FC<{k: number; o?: number}> = ({k, o = 1}) => {
  const it = ITEMS[k];
  const s = slot(k);
  return <SwipeCard x={s.x} y={s.y} rot={s.rot} s={0.32} o={o} title={it.title} price={`£${it.price}`} icon={it.icon()} tag={it.tag} tagAt={-99} />;
};

const Zones: React.FC<{o?: number; hot?: 'WANT' | 'NEED' | null; glowP?: number}> = ({o = 1, hot = null, glowP = 0}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {(['WANT', 'NEED'] as const).map((z) => {
        const cx = PILE[z];
        const col = z === 'WANT' ? C.gold : C.ink;
        const on = hot === z ? glowP : 0;
        return <rect key={z} x={cx - 125} y={690} width={250} height={340} rx={34} fill="none" stroke={col} strokeWidth={4 + on * 3} strokeDasharray="14 14" opacity={0.35 + on * 0.6} />;
      })}
    </svg>
    <Kicker x={PILE.WANT} y={1065} text="← Want" color={C.gold} size={30} track={0.18} />
    <Kicker x={PILE.NEED} y={1065} text="Need →" color={C.ink} size={30} track={0.18} />
  </div>
);

const Budget: React.FC<{value: number; flash?: number; color?: string; o?: number}> = ({value, flash = 0, color, o = 1}) => (
  <Bar
    x={540}
    y={330}
    w={760}
    h={46}
    p={value / BUDGET}
    color={color ?? (value <= 10 ? C.green : C.gold)}
    title="Budget left this week"
    value={`£${Math.round(value)}`}
    flash={flash}
    o={o}
  />
);

/** Board state before card k is played. */
const Board: React.FC<{k: number; value?: number; hot?: 'WANT' | 'NEED' | null; glowP?: number; flash?: number; budgetColor?: string}> = ({k, value, hot, glowP, flash, budgetColor}) => (
  <>
    <Zones hot={hot} glowP={glowP} />
    {ITEMS.slice(0, k).map((_, i) => (
      <MiniCard key={i} k={i} />
    ))}
    <Budget value={value ?? left(k)} flash={flash} color={budgetColor} />
  </>
);

/** Card k: entrance chosen per card, swipe to its pile at `go`. */
const useSwipe = (k: number, go: number, f: number) => {
  const sw = prog(f, go, 16, EASE.inOut);
  const s = slot(k);
  const dir = ITEMS[k].tag === 'WANT' ? -1 : 1;
  return {
    sw,
    x: (x0: number) => lerp(x0, s.x, sw),
    y: (y0: number) => lerp(y0, s.y, sw) - Math.sin(sw * Math.PI) * 120,
    rot: (r0: number) => lerp(r0, s.rot, sw) + Math.sin(sw * Math.PI) * 22 * dir,
    s: (s0: number) => lerp(s0, 0.32, sw),
  };
};

const priceStr = (k: number, f: number, at: number) => (f >= at ? `£${ITEMS[k].price}` : undefined);

const drain = (k: number, f: number, at: number) => lerp(left(k), left(k + 1), prog(f, at, 18, EASE.inOut));

// ---------------------------------------------------------------- 1. HOOK
export const Hook: React.FC = () => {
  const {f, word, cue} = useScene();
  const fifty = cue('hook');
  const six = word('hook', 'six');
  const afford = word('hook', 'afford');
  const ready = word('hook', 'ready');
  const snap = pop(f, fifty, 30, 10, 260);
  const fill = prog(f, fifty + 4, 14);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 7)} zoom={1 + prog(f, ready - 4, 20) * 0.04}>
        <Bar x={540} y={330} w={760} h={46} p={fill} color={f > afford ? C.red : C.gold} title="Your week" value="£50" flash={prog(f, afford, 4) * (1 - prog(f, afford + 6, 10))} />
        <Note x={540} y={lerp(-120, 470, clamp(snap))} rot={lerp(-25, -4, clamp(snap))} s={1.1} value="£50" accent={C.gold} o={1 - prog(f, six - 6, 10)} />
        {ITEMS.map((it, i) => {
          const a = six + i * 3;
          const p = prog(f, a, 14, EASE.out);
          const ang = (i - 2.5) * 11;
          const flipT = clamp((f - (a + 12)) / 8);
          const scaleX = Math.abs(Math.cos(flipT * Math.PI));
          const face = flipT > 0.5;
          const x = 540 + Math.sin((ang * Math.PI) / 180) * 760 * p;
          const y = 1260 - Math.cos((ang * Math.PI) / 180) * 520 * p;
          return (
            <div key={it.id} style={{position: 'absolute', inset: 0, transform: `scaleX(${scaleX})`, transformOrigin: `${x}px ${y}px`, opacity: clamp(p * 3)}}>
              <SwipeCard
                x={x}
                y={y}
                rot={ang * p}
                s={0.48}
                title={face ? it.title : ''}
                price={face ? `£${it.price}` : undefined}
                icon={face ? it.icon() : <div style={{textAlign: 'center', fontFamily: FONT.ui, fontWeight: 800, fontSize: 150, color: C.inkSoft}}>?</div>}
              />
            </div>
          );
        })}
        <Pill x={540} y={480} text="All six: £131" at={afford} size={40} accent="red" out={ready - 2} />
        <Pill x={540} y={480} text="Ready?" at={ready} size={52} accent="gold" />
      </Camera>
      <Sfx name="register" at={fifty} volume={0.4} />
      <Sfx name="whoosh" at={six} volume={0.4} />
      {ITEMS.map((_, i) => (
        <Sfx key={i} name="tap" at={six + i * 3 + 12} volume={0.22} />
      ))}
      <Sfx name="error" at={afford} volume={0.3} />
      <Sfx name="pop" at={ready} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. RULES
export const Rules: React.FC = () => {
  const {f, word} = useScene();
  const need = word('rules', 'need');
  const want = word('rules', 'want');
  const zIn = prog(f, 0, 12);
  // demo card leans right on "need", left on "want", returns to centre
  const lean = need <= f && f < want ? prog(f, need, 10) : f >= want ? 1 - prog(f, want, 10) * 2 + prog(f, want + 22, 10) : 0;
  const x = CARD.x + lean * 170;
  return (
    <AbsoluteFill>
      <Zones o={zIn} hot={f >= want ? 'WANT' : f >= need ? 'NEED' : null} glowP={f >= want ? prog(f, want, 8) : prog(f, need, 8)} />
      <Budget value={BUDGET} />
      <SwipeCard x={x} y={CARD.y} rot={lean * 12} s={0.85} title="" icon={<div style={{textAlign: 'center', fontFamily: FONT.ui, fontWeight: 800, fontSize: 170, color: C.inkSoft}}>?</div>} />
      <Sfx name="whoosh-soft" at={need} volume={0.35} />
      <Sfx name="whoosh-soft" at={want} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. CARD 1 — bus pass: drops in from the top
export const C1: React.FC = () => {
  const {f, word} = useScene();
  const k = 0;
  const price = word('c1', 'fifteen');
  const tag = word('c1', 'need');
  const sw = useSwipe(k, tag + 10, f);
  const drop = pop(f, 0, 30, 12, 200);
  const y0 = lerp(-300, CARD.y, clamp(drop)) + (1 - clamp(drop)) * 0;
  return (
    <AbsoluteFill>
      <Board k={k} value={drain(k, f, tag + 18)} hot="NEED" glowP={prog(f, tag + 18, 8)} />
      <SwipeCard x={sw.x(CARD.x)} y={sw.y(y0)} rot={sw.rot(lerp(8, 0, clamp(drop)))} s={sw.s(1)} title="Bus pass" price={priceStr(k, f, price)} icon={ITEMS[k].icon()} tag="NEED" tagAt={tag} />
      <Pill x={540} y={470} text="To college" at={word('c1', 'college')} out={tag + 6} size={30} accent="ink" dark />
      <Sfx name="thud" at={4} volume={0.35} />
      <Sfx name="coin" at={price} volume={0.35} />
      <Sfx name="whoosh-soft" at={tag + 10} volume={0.35} />
      <Sfx name="click" at={tag + 26} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. CARD 2 — trainers: skids in from the right, budget flashes red
export const C2: React.FC = () => {
  const {f, word} = useScene();
  const k = 1;
  const price = word('c2', 'seventy');
  const tag = word('c2', 'want');
  const fine = word('c2', 'fine');
  const sw = useSwipe(k, fine + 4, f);
  const skid = prog(f, 0, 16, EASE.out);
  const over = prog(f, price + 4, 6) * (1 - prog(f, tag + 4, 12));
  return (
    <AbsoluteFill>
      <Board k={k} hot="WANT" glowP={prog(f, fine + 18, 8)} flash={over * 0.6} budgetColor={over > 0.05 ? C.red : undefined} />
      <SwipeCard x={sw.x(lerp(1300, CARD.x, skid))} y={sw.y(CARD.y)} rot={sw.rot(lerp(24, -3, skid) + Math.sin(f / 3) * (1 - skid) * 4)} s={sw.s(1)} title="Trainers" price={priceStr(k, f, price)} icon={ITEMS[k].icon()} tag="WANT" tagAt={tag} />
      <Pill x={540} y={470} text="£70 > £35 left" at={price + 6} out={tag + 4} size={34} accent="red" />
      {/* the current pair, fine */}
      <Trainer x={540} y={1060} s={0.6} o={prog(f, word('c2', 'current'), 8) * (1 - prog(f, fine + 30, 10))} />
      <Kicker x={540} y={1150} text="Current pair: fine" at={word('c2', 'current')} size={22} color={C.green} opacity={1 - prog(f, fine + 30, 10)} />
      <Sfx name="whoosh" at={0} volume={0.35} />
      <Sfx name="error" at={price + 4} volume={0.3} />
      <Sfx name="whoosh-soft" at={fine + 4} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. CARD 3 — lunches: flips over in place, packed lunch alternative
export const C3: React.FC = () => {
  const {f, word} = useScene();
  const k = 2;
  const price = word('c3', 'sixteen');
  const tag = word('c3', 'need');
  const packed = Math.max(word('c3', 'packed'), tag + 24);
  const sw = useSwipe(k, tag + 10, f);
  const flip = prog(f, 0, 14, EASE.inOut);
  const sx = Math.abs(Math.cos(flip * Math.PI));
  const face = flip > 0.5;
  const x = sw.x(CARD.x);
  const y = sw.y(CARD.y);
  return (
    <AbsoluteFill>
      <Board k={k} value={drain(k, f, tag + 18)} hot="NEED" glowP={prog(f, tag + 18, 8)} />
      <div style={{position: 'absolute', inset: 0, transform: `scaleX(${face ? sx : sx})`, transformOrigin: `${x}px ${y}px`}}>
        <SwipeCard
          x={x}
          y={y}
          rot={sw.rot(0)}
          s={sw.s(1)}
          title={face ? 'Lunches' : ''}
          price={face ? priceStr(k, f, price) : undefined}
          icon={face ? ITEMS[k].icon() : <div style={{textAlign: 'center', fontFamily: FONT.ui, fontWeight: 800, fontSize: 170, color: C.inkSoft}}>?</div>}
          tag="NEED"
          tagAt={tag}
        />
      </div>
      <Lunchbox x={540} y={620} s={1.1 * clamp(pop(f, packed, 30, 12, 220), 0, 1.2)} o={prog(f, packed, 6)} accent={C.green} />
      <Pill x={540} y={790} text="Packed lunch: cheaper" at={packed + 4} size={26} accent="green" />
      <Sfx name="paper" at={2} volume={0.35} />
      <Sfx name="coin" at={price} volume={0.35} />
      <Sfx name="whoosh-soft" at={tag + 10} volume={0.35} />
      <Sfx name="pop" at={packed} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. CARD 4 — top-up: hovers undecided, then slides to NEED
export const C4: React.FC = () => {
  const {f, word} = useScene();
  const k = 3;
  const price = word('c4', 'ten');
  const tricky = word('c4', 'tricky');
  const work = word('c4', 'work');
  const safe = word('c4', 'safe');
  const counts = word('c4', 'counts');
  const sw = useSwipe(k, counts + 6, f);
  const rise = prog(f, 0, 18, EASE.out);
  const unsure = prog(f, tricky, 8) * (1 - prog(f, counts - 4, 10));
  const sway = Math.sin(((f - tricky) / 30) * Math.PI * 1.6) * 150 * unsure;
  return (
    <AbsoluteFill>
      <Board k={k} value={drain(k, f, counts + 14)} hot={sway < -40 ? 'WANT' : sway > 40 ? 'NEED' : f > counts ? 'NEED' : null} glowP={Math.min(1, Math.abs(sway) / 150) + prog(f, counts + 14, 8)} />
      <SwipeCard
        x={sw.x(CARD.x + sway)}
        y={sw.y(lerp(1500, CARD.y, rise))}
        rot={sw.rot(sway / 18)}
        s={sw.s(1)}
        title="Top-up"
        price={priceStr(k, f, price)}
        icon={ITEMS[k].icon()}
        tag={f < counts ? '?' : 'NEED'}
        tagAt={f < counts ? tricky : counts}
      />
      <Pill x={400} y={470} text="Work" at={work} out={counts + 6} size={34} accent="ink" />
      <Pill x={680} y={470} text="Safety" at={safe} out={counts + 6} size={34} accent="ink" />
      <Sfx name="whoosh-soft" at={0} volume={0.3} />
      <Sfx name="coin" at={price} volume={0.35} />
      <Sfx name="tick" at={tricky} volume={0.3} />
      <Sfx name="tick" at={tricky + 12} volume={0.3} />
      <Sfx name="chime" at={counts} volume={0.3} />
      <Sfx name="whoosh-soft" at={counts + 6} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. CARD 5 — cinema: spins in, a "good want"
export const C5: React.FC = () => {
  const {f, word} = useScene();
  const k = 4;
  const price = word('c5', 'twelve');
  const tag = word('c5', 'want');
  const good = word('c5', 'good');
  const sw = useSwipe(k, good + 26, f);
  const spin = pop(f, 0, 30, 14, 150);
  const heart = pop(f, good, 30, 9, 220);
  return (
    <AbsoluteFill>
      <Board k={k} hot="WANT" glowP={prog(f, good + 40, 8)} />
      <SwipeCard x={sw.x(CARD.x)} y={sw.y(CARD.y)} rot={sw.rot((1 - clamp(spin)) * -320)} s={sw.s(clamp(spin, 0, 1.2))} title="Cinema" price={priceStr(k, f, price)} icon={ITEMS[k].icon()} tag="WANT" tagAt={tag} />
      {heart > 0.01 ? (
        <Place x={sw.x(CARD.x) + 150} y={sw.y(CARD.y) - 230} s={clamp(heart, 0, 1.3) * (1 - sw.sw)} w={120} h={110} tint="gold">
          <path d="M0,34 C-60,-6 -44,-50 -16,-46 C-6,-44 0,-36 0,-28 C0,-36 6,-44 16,-46 C44,-50 60,-6 0,34 Z" stroke={C.gold} strokeWidth={6} fill="none" strokeLinejoin="round" />
        </Place>
      ) : null}
      <Pill x={540} y={470} text="A good want" at={good} size={32} accent="gold" dark />
      <Sfx name="whoosh" at={0} volume={0.35} />
      <Sfx name="coin" at={price} volume={0.35} />
      <Sfx name="pop" at={good} volume={0.35} />
      <Sfx name="whoosh-soft" at={good + 26} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. CARD 6 — game skin: tossed in from bottom-left, quick swipe
export const C6: React.FC = () => {
  const {f, word} = useScene();
  const k = 5;
  const price = word('c6', 'eight');
  const tag = word('c6', 'want');
  const sw = useSwipe(k, tag + 8, f);
  const t = prog(f, 0, 14, EASE.out);
  return (
    <AbsoluteFill>
      <Board k={k} hot="WANT" glowP={prog(f, tag + 22, 8)} />
      <SwipeCard x={sw.x(lerp(-200, CARD.x, t))} y={sw.y(lerp(1700, CARD.y, t) - Math.sin(t * Math.PI) * 200)} rot={sw.rot(lerp(-60, 4, t))} s={sw.s(1)} title="Game skin" price={priceStr(k, f, price)} icon={ITEMS[k].icon()} tag="WANT" tagAt={tag} />
      <Sfx name="whoosh" at={0} volume={0.35} />
      <Sfx name="coin" at={price} volume={0.35} />
      <Sfx name="whoosh-soft" at={tag + 8} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. TALLY — needs line up and add to £41
export const Tally: React.FC = () => {
  const {f, word} = useScene();
  const needs = [0, 2, 3];
  const sum = word('tally', 'forty-one');
  const leaves = word('tally', 'leaves');
  const lift = prog(f, 0, 20, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera x={540} y={lerp(960, 920, lift)} zoom={lerp(1, 0.96, lift)}>
        <Zones o={1 - lift * 0.7} />
        {[1, 4, 5].map((k) => (
          <MiniCard key={k} k={k} o={1 - lift} />
        ))}
        {needs.map((k, i) => {
          const s = slot(k);
          const p = prog(f, 4 + i * 4, 18, EASE.inOut);
          const tx = 260 + i * 280;
          return (
            <React.Fragment key={k}>
              <SwipeCard x={lerp(s.x, tx, p)} y={lerp(s.y, 700, p)} rot={lerp(s.rot, 0, p)} s={lerp(0.32, 0.6, p)} title={ITEMS[k].title} price={`£${ITEMS[k].price}`} icon={ITEMS[k].icon()} />
              {i > 0 ? <Txt x={tx - 140} y={700} text="+" size={70} color={C.inkSoft} at={20 + i * 4} align="center" /> : null}
            </React.Fragment>
          );
        })}
        <Counter x={540} y={960} value={41 * prog(f, sum - 2, 14)} format={(v) => `= £${Math.round(v)}`} at={sum - 2} size={120} label="Needs" />
      </Camera>
      <Budget value={9} color={C.green} flash={prog(f, leaves, 4) * (1 - prog(f, leaves + 4, 10)) * 0.5} />
      <Pill x={540} y={470} text="£9 left" at={leaves} size={44} accent="green" />
      <Sfx name="swell" at={0} volume={0.3} />
      <Sfx name="coins" at={sum} volume={0.35} />
      <Sfx name="success" at={leaves} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. CHOICE — what fits in £9?
export const Choice: React.FC = () => {
  const {f, word} = useScene();
  const cinema = word('choice', 'cinema');
  const fit = word('choice', 'fit');
  const skin = word('choice', 'skin');
  const does = word('choice', 'does');
  const keep = word('choice', 'keep');
  const slotIn = prog(f, 0, 12);
  // cinema: approach, bounce back
  const cApp = prog(f, cinema, 14, EASE.inOut);
  const cBack = prog(f, fit + 4, 14, EASE.out);
  const cx = lerp(220, lerp(460, 220, cBack), cApp);
  // skin: slides in and clicks
  const sIn = prog(f, skin, 16, EASE.inOut);
  const sx = lerp(860, 540, sIn);
  const fade = 1 - prog(f, keep - 4, 10);
  return (
    <AbsoluteFill>
      <Budget value={9} color={C.green} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: slotIn * fade}}>
        <rect x={540 - 110} y={700 - 140} width={220} height={280} rx={28} fill="none" stroke={C.green} strokeWidth={5} strokeDasharray="16 12" />
      </svg>
      <Kicker x={540} y={510} text="£9 slot" color={C.green} size={26} opacity={fade} />
      <SwipeCard x={cx} y={700} rot={lerp(-6, 0, cApp) + Math.sin(cBack * Math.PI) * -10} s={0.55} o={fade} title="Cinema" price="£12" icon={ITEMS[4].icon()} dim={prog(f, fit, 6) * 0.6} />
      <Cross x={cx} y={700} size={140} p={prog(f, fit, 10) * fade} />
      <SwipeCard x={sx} y={700} s={0.55} o={prog(f, skin - 4, 6) * fade} title="Game skin" price="£8" icon={ITEMS[5].icon()} />
      {f > does ? <Stamp x={540} y={890} text="Fits" at={does + 4} color={C.green} size={54} rot={-6} out={keep - 4} /> : null}
      {/* or: keep it */}
      <Jar x={540} y={760} s={1.5} fill={prog(f, keep + 6, 30) * 0.45} label="SAVED" accent={C.green} o={prog(f, keep, 10)} />
      <CoinFlow x1={540} y1={360} x2={540} y2={640} n={f > keep + 2 ? 5 : 0} r={16} speed={1} o={prog(f, keep, 8)} />
      <Pill x={540} y={1000} text="Or keep the £9" at={keep} size={36} accent="green" dark />
      <Sfx name="whoosh-soft" at={cinema} volume={0.3} />
      <Sfx name="error" at={fit} volume={0.35} />
      <Sfx name="whoosh-soft" at={skin} volume={0.3} />
      <Sfx name="click" at={does + 4} volume={0.45} />
      <Sfx name="coins" at={keep + 4} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. LESSON — wants go on top of needs
const Block: React.FC<{x: number; y: number; w?: number; text: string; color?: string; o?: number; rot?: number}> = ({x, y, w = 360, text, color = C.ink, o = 1, rot = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - 38,
      width: w,
      height: 76,
      borderRadius: 18,
      border: `6px solid ${color}`,
      background: '#0C0C0C',
      opacity: o,
      transform: `rotate(${rot}deg)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT.ui,
      fontWeight: 800,
      fontSize: 34,
      color,
    }}
  >
    {text}
  </div>
);

export const Lesson: React.FC = () => {
  const {f, word} = useScene();
  const G = LAYOUT.ground;
  const bad = word('lesson', 'bad');
  const after = word('lesson', 'after');
  const pick = word('lesson', 'pick');
  const worth = word('lesson', 'worth');
  const place = prog(f, after - 4, 20, EASE.inOut);
  const sx = 620;
  const choose = prog(f, pick, 14);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 11)} zoom={1 + prog(f, pick, 40) * 0.04}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={60} y1={G} x2={1020} y2={G} stroke={C.ink} strokeWidth={4} opacity={0.4} />
        </svg>
        {['Bus pass', 'Lunches', 'Top-up'].map((t, i) => (
          <Block key={t} x={sx} y={G - 42 - i * 84} text={t} o={prog(f, i * 4, 10)} />
        ))}
        {/* the want lowered on top */}
        <Block x={sx + lerp(-200, 0, place)} y={lerp(G - 560, G - 42 - 3 * 84, place)} rot={lerp(-10, 0, place)} text="A want" color={C.gold} o={prog(f, bad - 2, 8)} />
        <Figure x={250} y={G} scale={0.85} pose={blend(pose('hold'), pose('give'), place)} facing={1} expression="happy" />
        {/* candidates to pick from */}
        {['Cinema', 'Game skin'].map((t, i) => (
          <Block key={t} x={sx + (i ? 130 : -130)} y={G - 520 - (i === 1 ? choose * 30 : 0)} w={230} text={t} color={C.gold} o={choose * (i === 1 ? 1 : 1 - prog(f, worth, 10) * 0.6)} />
        ))}
        {f > worth ? <Twinkle x={sx + 130} y={G - 570} at={worth} /> : null}
      </Camera>
      <Pill x={540} y={360} text="Needs first" at={after} size={36} accent="ink" />
      <Sfx name="tap" at={0} volume={0.3} />
      <Sfx name="click" at={after + 16} volume={0.4} />
      <Sfx name="pop" at={pick} volume={0.3} />
      <Sfx name="chime" at={worth} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 12. TRICK — the 48-hour rule
export const Trick: React.FC = () => {
  const {f, word, end} = useScene();
  const wait = word('trick', 'wait');
  const forgot = word('trick', 'forgotten');
  const want = end('trick') - 10;
  const run = prog(f, wait + 6, forgot - wait + 14, EASE.inOut);
  const hours = 48 * (1 - run);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 12)}>
        <Clock x={540} y={520} s={1.4} hours={(run * 48) % 12} minutes={(run * 48 * 60) % 60} o={prog(f, 0, 10)} />
        <Counter x={540} y={760} value={hours} format={(v) => `${Math.ceil(v)}h`} at={wait} size={110} color={C.gold} label="Waiting" />
        <div style={{position: 'absolute', inset: 0, filter: `blur(${run * 6}px)`}}>
          <SwipeCard x={540} y={1110 + run * 20} s={0.5} o={prog(f, 0, 10) * (1 - run * 0.92)} title="Trainers" price="£70" icon={ITEMS[1].icon()} />
        </div>
        {f > want ? <Stamp x={540} y={1110} text="WANT" at={want} color={C.gold} size={64} rot={-8} /> : null}
      </Camera>
      <Sfx name="tick" at={wait + 6} volume={0.25} />
      <Sfx name="tick" at={wait + 20} volume={0.25} />
      <Sfx name="tick" at={wait + 34} volume={0.25} />
      <Sfx name="whoosh-soft" at={forgot} volume={0.3} />
      <Sfx name="thud" at={want} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 13. END — which would you cut?
export const End: React.FC = () => {
  const {f, word} = useScene();
  const which = word('end', 'which');
  const cut = word('end', 'cut');
  return (
    <AbsoluteFill>
      {ITEMS.map((it, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const p = pop(f, i * 2, 30, 13, 200);
        const wig = Math.sin(((f - which - i * 4) / 30) * Math.PI * 3) * 4 * prog(f, which + i * 4, 6) * (1 - prog(f, which + i * 4 + 14, 6));
        return (
          <SwipeCard key={it.id} x={540 + (col - 1) * 230} y={560 + row * 300} rot={wig} s={0.58 * clamp(p, 0, 1.1)} title={it.title} price={`£${it.price}`} icon={it.icon()} tag={it.tag} tagAt={-99} />
        );
      })}
      <Pill x={540} y={1050} text="Which would YOU cut?" at={cut - 6} size={42} accent="gold" />
      <Sfx name="whoosh-soft" at={0} volume={0.3} />
      <Sfx name="pop" at={cut - 6} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B) — speed round with a one-second timer
export const SpeedRound: React.FC = () => {
  const {f, word, end} = useScene();
  const need = word('hook', 'need');
  const one = word('hook', 'one');
  const stop = end('hook');
  const per = 14;
  const idx = Math.max(0, Math.floor((f - need) / per));
  const local = (f - need) % per;
  const it = ITEMS[idx % ITEMS.length];
  const ring = 1 - clamp(local / per);
  const swipeDir = idx % 2 ? -1 : 1;
  const out = prog(f, need + (idx + 1) * per - 5, 5, EASE.in);
  return (
    <AbsoluteFill>
      <Zones o={prog(f, need, 8)} hot={null} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, one, 6) * (1 - prog(f, stop, 8))}}>
        <circle cx={540} cy={360} r={60} fill="none" stroke={C.inkSoft} strokeWidth={8} opacity={0.3} />
        <circle cx={540} cy={360} r={60} fill="none" stroke={C.gold} strokeWidth={8} strokeDasharray={`${2 * Math.PI * 60 * ring} 999`} transform="rotate(-90 540 360)" strokeLinecap="round" />
      </svg>
      <Txt x={540} y={362} text="1s" size={40} color={C.gold} at={one} align="center" num />
      {f >= need ? (
        <SwipeCard x={CARD.x + out * 420 * swipeDir} y={CARD.y} rot={out * 18 * swipeDir} s={1} o={1 - out * 0.6} title={it.title} price={`£${it.price}`} icon={it.icon()} />
      ) : null}
      {Array.from({length: 6}).map((_, i) => (
        <Sfx key={i} name="whoosh-soft" at={need + (i + 1) * per - 5} volume={0.22} />
      ))}
      <Sfx name="tick" at={one} volume={0.35} />
    </AbsoluteFill>
  );
};
