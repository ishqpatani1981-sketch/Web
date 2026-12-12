import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {idle, pose} from '../../components/characters/rig';
import {Basket, Calendar, Card, Cup, Envelope, Ground, Jar, Note} from '../../components/objects/Props';
import {Badge, CoinFlow, Lane, Pipe, Stamp, Txt} from '../../components/objects/Kit';
import {Headline, Kicker, Pill} from '../../components/typography/Type';
import {Burst} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;
const TOP = {y: 270, h: 450};
const BOT = {y: 770, h: 450};
const mid = (l: {y: number; h: number}) => l.y + l.h / 2 + 20;
const ALEX = [40, 0, 25, 0, 0, 35, 0, 20, 0, 60, 0, 45];
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

/** Shop icons sitting on a lane's pipe. */
const Shops: React.FC<{y: number; o?: number}> = ({y, o = 1}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    <Cup x={470} y={y - 70} s={0.55} steam={false} />
    <Basket x={620} y={y - 70} s={0.45} />
    <Card x={770} y={y - 70} s={0.5} />
  </div>
);

// ---------------------------------------------------------------- 1. HOOK — twins, one difference
export const Hook: React.FC = () => {
  const {f, word} = useScene();
  const saves = word('hook', 'saves');
  const diff = word('hook', 'difference');
  const grow = prog(f, saves, 40, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4)} zoom={1 + prog(f, diff - 10, 30) * 0.05}>
        <Ground y={G} />
        <Figure x={440} y={G} pose={idle(pose('stand'), f / 30)} facing={-1} expression="neutral" />
        <Figure x={640} y={G} pose={idle(pose('stand'), f / 30, 2)} facing={1} expression="neutral" />
        <Jar x={190} y={G - 140} fill={grow * 0.16} label="SAVED" s={0.9} />
        <Jar x={890} y={G - 140} fill={grow * 0.55} label="SAVED" s={0.9} />
        <Kicker x={540} y={420} text="Same wage · same bills" at={2} size={30} color={C.ink} />
        <Txt x={890} y={G - 330} text="3×" size={72} color={C.gold} at={saves + 30} />
        <Pill x={540} y={560} text="Only one difference" at={diff - 2} size={32} accent="gold" />
      </Camera>
      <Sfx name="pop" at={2} volume={0.3} />
      <Sfx name="coins" at={saves + 10} volume={0.35} />
      <Sfx name="pop" at={diff - 2} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. MEET — two lanes, £400 each
export const Meet: React.FC = () => {
  const {f, word} = useScene();
  const four = word('meet', 'four');
  const slide = prog(f, four - 4, 18, EASE.out);
  return (
    <AbsoluteFill>
      <Lane y={TOP.y} h={TOP.h} title="ALEX" />
      <Lane y={BOT.y} h={BOT.h} title="JORDAN" />
      {[TOP, BOT].map((l, i) => (
        <React.Fragment key={i}>
          <Figure x={150} y={l.y + l.h - 40} scale={0.62} pose={idle(pose('stand'), f / 30, i)} expression="neutral" />
          <Note x={lerp(-200, 560, slide)} y={mid(l)} s={1.1} value="£400" />
          <Kicker x={560} y={mid(l) + 90} text="Left after bills · monthly" at={four + 10} size={20} />
        </React.Fragment>
      ))}
      <Sfx name="whoosh-soft" at={four - 4} volume={0.35} />
      <Sfx name="paper" at={four + 12} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. ALEX — leftovers at the end
export const Alex: React.FC = () => {
  const {f, word} = useScene();
  const end = word('alex', 'end');
  const y = mid(TOP);
  return (
    <AbsoluteFill>
      <Lane y={TOP.y} h={TOP.h} title="ALEX · SAVES WHAT'S LEFT" active={1} />
      <Lane y={BOT.y} h={BOT.h} title="JORDAN" active={0} o={0.45} />
      <Pipe d={`M100,${y} L860,${y}`} p={prog(f, 0, 14)} color={C.gold} />
      <Shops y={y} />
      <CoinFlow x1={110} y1={y} x2={780} y2={y} n={7} r={16} speed={1.4} o={prog(f, 10, 10)} />
      <Jar x={930} y={y - 20} s={0.62} fill={0.03} label="" />
      <Txt x={930} y={y + 130} text="End of month" size={24} color={C.inkSoft} at={end} />
      <Figure x={150} y={TOP.y + TOP.h - 40} scale={0.62} pose={idle(pose('relaxed'), f / 30)} expression="neutral" />
      <Sfx name="whoosh-soft" at={0} volume={0.3} />
      <Sfx name="coins" at={12} volume={0.2} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. ALEX'S YEAR — mostly zeros
export const AlexYear: React.FC = () => {
  const {f, word} = useScene();
  const most = word('alexyear', 'Most');
  const total = word('alexyear', 'two');
  const every = Math.max(4, (most + 30) / 12);
  const sum = ALEX.reduce((a, v, i) => a + (f >= i * every ? v : 0), 0);
  return (
    <AbsoluteFill>
      <Lane y={TOP.y} h={TOP.h} title="ALEX · SAVES WHAT'S LEFT" active={1} />
      <Lane y={BOT.y} h={BOT.h} title="JORDAN" active={0} o={0.45} />
      {ALEX.map((v, i) => {
        const s = pop(f, i * every, 30, 13, 220);
        const zero = v === 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 95 + (i % 6) * 118,
              top: TOP.y + 90 + Math.floor(i / 6) * 150,
              width: 104,
              height: 130,
              borderRadius: 18,
              border: `4px solid ${zero ? C.red : C.ink}`,
              background: zero ? 'rgba(255,92,92,0.08)' : 'rgba(255,255,255,0.04)',
              transform: `scale(${clamp(s)}) rotateY(${(1 - clamp(s)) * 90}deg)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.ui,
              fontWeight: 800,
            }}
          >
            <span style={{fontSize: 20, color: C.inkSoft, letterSpacing: 3}}>{MONTHS[i]}</span>
            <span style={{fontSize: 34, color: zero ? C.red : C.ink}}>£{v}</span>
          </div>
        );
      })}
      <Jar x={930} y={mid(TOP) - 20} s={0.62} fill={(sum / 720) * 0.6} label="" />
      <Txt x={930} y={mid(TOP) + 130} text={`£${sum}`} size={44} color={C.gold} num />
      <Stamp x={930} y={TOP.y + 70} text="£225" at={total} size={40} color={C.gold} rot={6} />
      {ALEX.map((v, i) => (
        <Sfx key={i} name={v ? 'coin' : 'tick'} at={Math.round(i * every)} volume={v ? 0.25 : 0.2} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. JORDAN — the payday valve
export const Jordan: React.FC = () => {
  const {f, word} = useScene();
  const payday = word('jordan', 'payday');
  const sixty = word('jordan', 'sixty');
  const rest = word('jordan', 'rest');
  const y = mid(BOT);
  const branch = prog(f, sixty - 4, 14);
  return (
    <AbsoluteFill>
      <Lane y={TOP.y} h={TOP.h} title="ALEX" active={0} o={0.45} />
      <Lane y={BOT.y} h={BOT.h} title="JORDAN · SAVES FIRST" active={1} color={C.gold} />
      <Pipe d={`M100,${y} L860,${y}`} color={C.gold} />
      <Pipe d={`M300,${y} L300,${y + 130} L420,${y + 130}`} p={branch} color={C.green} w={12} />
      <Shops y={y} />
      <Calendar x={300} y={y - 120} s={0.48} top="PAYDAY" big="1" accent={C.gold} o={prog(f, payday - 4, 8)} />
      <Jar x={490} y={y + 120} s={0.55} fill={prog(f, sixty + 10, 16) * 0.06} label="" accent={C.green} />
      <Txt x={610} y={y + 140} text="£60 → savings" size={30} color={C.green} align="left" at={sixty} />
      <CoinFlow x1={300} y1={y} x2={300} y2={y + 120} n={3} r={14} speed={1.2} o={branch * (1 - prog(f, rest, 10))} />
      <CoinFlow x1={320} y1={y} x2={780} y2={y} n={6} r={16} speed={1.4} o={prog(f, rest, 10)} />
      <Figure x={150} y={BOT.y + BOT.h - 40} scale={0.62} pose={idle(pose('relaxed'), f / 30, 3)} expression="happy" />
      <Kicker x={380} y={y - 130} text="Automatic" at={word('jordan', 'automatically')} size={20} color={C.gold} align="left" />
      <Sfx name="tick" at={payday} volume={0.4} />
      <Sfx name="click" at={sixty - 4} volume={0.45} />
      <Sfx name="coins" at={sixty + 6} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. JORDAN'S YEAR — steady £60s
export const JordanYear: React.FC = () => {
  const {f, word} = useScene();
  const total = word('jordanyear', 'seven');
  const every = Math.max(3, (total - 6) / 12);
  const n = ALEX.filter((_, i) => f >= i * every).length;
  return (
    <AbsoluteFill>
      <Lane y={TOP.y} h={TOP.h} title="ALEX" active={0.3} o={0.8} />
      <Lane y={BOT.y} h={BOT.h} title="JORDAN · SAVES FIRST" active={1} color={C.gold} />
      <Jar x={930} y={mid(TOP) - 20} s={0.62} fill={(225 / 720) * 0.6} label="" />
      <Txt x={930} y={mid(TOP) + 130} text="£225" size={44} color={C.ink} num />
      {MONTHS.map((m, i) => {
        const s = pop(f, i * every, 30, 13, 220);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 95 + (i % 6) * 118,
              top: BOT.y + 90 + Math.floor(i / 6) * 150,
              width: 104,
              height: 130,
              borderRadius: 18,
              border: `4px solid ${C.green}`,
              background: 'rgba(74,222,128,0.1)',
              transform: `translateY(${(1 - clamp(s)) * -40}px)`,
              opacity: clamp(s * 1.5),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.ui,
              fontWeight: 800,
            }}
          >
            <span style={{fontSize: 20, color: C.inkSoft, letterSpacing: 3}}>{m}</span>
            <span style={{fontSize: 34, color: C.green}}>£60</span>
          </div>
        );
      })}
      <Jar x={930} y={mid(BOT) - 20} s={0.62} fill={(n * 60 / 720) * 0.6} label="" accent={C.green} />
      <Txt x={930} y={mid(BOT) + 130} text={`£${n * 60}`} size={44} color={C.green} num />
      <Stamp x={930} y={BOT.y + 70} text="3.2×" at={total + 14} size={44} color={C.gold} rot={-6} />
      <Burst x={930} y={mid(BOT)} at={total} color={C.green} n={12} r={150} />
      {MONTHS.map((_, i) => (
        <Sfx key={i} name="tick" at={Math.round(i * every)} volume={0.25} />
      ))}
      <Sfx name="success" at={total} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. WHY — spending expands
export const Why: React.FC = () => {
  const {f, word} = useScene();
  const fill = word('why', 'fill');
  const shrinks = word('why', 'shrinks');
  const box = lerp(700, 560, prog(f, shrinks, 18, EASE.inOut));
  const bubble = Math.min(box - 40, lerp(200, 700, prog(f, 0, fill + 10, EASE.out)));
  const bx = 540 - 700 / 2;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 7)}>
        <Txt x={540} y={330} text="Your account" size={34} color={C.inkSoft} />
        <div style={{position: 'absolute', left: bx, top: 420, width: box, height: 520, borderRadius: 40, border: `6px solid ${C.ink}`, boxShadow: '0 0 24px rgba(255,255,255,0.12)'}} />
        <div
          style={{
            position: 'absolute',
            left: bx + 20,
            top: 440,
            width: bubble,
            height: 480,
            borderRadius: 30,
            background: 'rgba(255,92,92,0.16)',
            border: `4px dashed ${C.red}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT.ui,
            fontWeight: 800,
            fontSize: 38,
            color: C.red,
            letterSpacing: 4,
          }}
        >
          SPENDING
        </div>
        <div style={{position: 'absolute', left: bx + 560 + 30, top: 420, width: lerp(0, 120, prog(f, shrinks, 18)), height: 520, borderRadius: 30, background: 'rgba(74,222,128,0.16)', border: `4px solid ${C.green}`, opacity: prog(f, shrinks, 10)}} />
        <Txt x={bx + 650} y={980} text="Saved first" size={28} color={C.green} at={shrinks + 6} />
      </Camera>
      <Sfx name="swell" at={0} volume={0.3} />
      <Sfx name="click" at={shrinks} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. NAME — future me is a bill
export const Name: React.FC = () => {
  const {f, word} = useScene();
  const bill = word('name', 'bill');
  const future = word('name', 'future');
  const bills = ['RENT', 'BILLS', 'PHONE'];
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 8)}>
        <Headline x={540} y={360} text="Pay *yourself* first" at={2} size={86} />
        {bills.map((b, i) => (
          <Envelope key={b} x={540 + (i - 1) * 10} y={1020 - i * 90} s={1.6} label={b} o={prog(f, bill - 10 + i * 4, 8)} />
        ))}
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${lerp(-500, 0, prog(f, future - 6, 16, EASE.back))}px)`}}>
          <Envelope x={540} y={720} s={1.7} label="FUTURE ME" accent={C.gold} o={prog(f, future - 6, 6)} />
        </div>
        <Badge x={790} y={640} r={44} accent={C.gold} o={prog(f, future + 12, 8)}>
          <path d="M-18,2 L-5,15 L20,-13" stroke={C.gold} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Badge>
        <Kicker x={540} y={560} text="Paid first" at={future + 12} size={26} color={C.gold} />
      </Camera>
      <Sfx name="paper" at={bill - 10} volume={0.3} />
      <Sfx name="paper" at={bill - 6} volume={0.3} />
      <Sfx name="paper" at={bill - 2} volume={0.3} />
      <Sfx name="whoosh-soft" at={future - 6} volume={0.35} />
      <Sfx name="success" at={future + 12} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. HOW — the standing order
export const How: React.FC = () => {
  const {f, word} = useScene();
  const standing = word('how', 'standing');
  const amount = word('how', 'amount');
  const ten = word('how', 'ten');
  const on = prog(f, ten + 4, 8);
  const row = (label: string, value: string, at: number, color: string = C.ink) => (
    <div style={{display: 'flex', justifyContent: 'space-between', padding: '26px 0', borderBottom: '2px solid rgba(255,255,255,0.12)', opacity: prog(f, at, 10), fontFamily: FONT.ui}}>
      <span style={{fontSize: 34, fontWeight: 700, color: C.inkSoft}}>{label}</span>
      <span style={{fontSize: 38, fontWeight: 800, color}}>{value}</span>
    </div>
  );
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 2, 9)} zoom={lerp(0.96, 1, prog(f, 0, 20))}>
        <div style={{position: 'absolute', left: 170, top: 330, width: 740, height: 760, borderRadius: 60, border: `6px solid ${C.ink}`, background: '#0B0B0B', boxShadow: '0 0 30px rgba(255,255,255,0.1)'}}>
          <div style={{padding: '50px 56px'}}>
            <div style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 46, color: C.ink, marginBottom: 20}}>New standing order</div>
            {row('From', 'Current account', standing)}
            {row('To', 'Savings', standing + 6)}
            {row('When', 'Every payday', standing + 12, C.gold)}
            {row('Amount', f >= ten ? '£10' : '£—', amount, C.green)}
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 40, opacity: prog(f, ten, 8)}}>
              <span style={{fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, color: C.ink}}>Switch on</span>
              <div style={{width: 130, height: 70, borderRadius: 35, background: on > 0.5 ? C.green : 'rgba(255,255,255,0.15)', position: 'relative'}}>
                <div style={{position: 'absolute', top: 7, left: lerp(7, 67, on), width: 56, height: 56, borderRadius: 28, background: '#fff'}} />
              </div>
            </div>
          </div>
        </div>
        <Kicker x={540} y={1160} text="Start with an amount you won't miss" at={amount} size={24} />
      </Camera>
      <Sfx name="tap" at={standing} volume={0.35} />
      <Sfx name="tap" at={standing + 12} volume={0.3} />
      <Sfx name="tap" at={ten} volume={0.35} />
      <Sfx name="click" at={ten + 4} volume={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. END — flip the order
export const End: React.FC = () => {
  const {f, word} = useScene();
  const second = word('end', 'Spend', 0);
  const strike = prog(f, second - 6, 10);
  const pill = (x: number, y: number, t: string, color: string, o: number) => (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', padding: '18px 40px', borderRadius: 50, border: `5px solid ${color}`, fontFamily: FONT.ui, fontWeight: 800, fontSize: 48, color, opacity: o, letterSpacing: 4}}>{t}</div>
  );
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 2, 10)}>
        {pill(330, 560, 'SPEND', C.inkSoft, prog(f, 2, 10))}
        <Txt x={540} y={560} text="→" size={70} color={C.inkSoft} at={6} />
        {pill(750, 560, 'SAVE', C.inkSoft, prog(f, 8, 10))}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={170} y1={560} x2={lerp(170, 910, strike)} y2={560} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
        </svg>
        {pill(330, 820, 'SAVE', C.gold, prog(f, second, 10))}
        <Txt x={540} y={820} text="→" size={70} color={C.gold} at={second + 4} />
        {pill(750, 820, 'SPEND', C.ink, prog(f, second + 8, 10))}
        <Kicker x={540} y={1000} text="Same money · different order" at={second + 16} size={26} color={C.ink} />
      </Camera>
      <Sfx name="error" at={second - 6} volume={0.3} />
      <Sfx name="chime" at={second + 8} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B: "order on payday")
export const OrderFirst: React.FC = () => {
  const {f, word} = useScene();
  const order = word('hook', 'order');
  const swap = prog(f, order + 10, 16, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 11)}>
        <Calendar x={540} y={460} s={1.1} top="PAYDAY" big="1" accent={C.gold} />
        <div style={{position: 'absolute', left: 540, top: lerp(780, 980, swap), transform: 'translate(-50%,-50%)', fontFamily: FONT.ui, fontWeight: 800, fontSize: 64, color: C.ink}}>SPEND</div>
        <div style={{position: 'absolute', left: 540, top: lerp(980, 780, swap), transform: 'translate(-50%,-50%)', fontFamily: FONT.ui, fontWeight: 800, fontSize: 64, color: C.gold}}>SAVE</div>
      </Camera>
      <Sfx name="whoosh-soft" at={order + 10} volume={0.4} />
    </AbsoluteFill>
  );
};
