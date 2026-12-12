import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, FONT, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog, rnd} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {blend, idle, pose, walk} from '../../components/characters/rig';
import {Coin, Cup, Envelope, Ground, Jar, Phone, Tag, Wallet} from '../../components/objects/Props';
import {Badge, Receipt, Scissors, Stamp, Txt, type ReceiptLine} from '../../components/objects/Kit';
import {Headline, Kicker, Pill} from '../../components/typography/Type';
import {Burst, Twinkle} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;

// ---------------------------------------------------------------- 1. HOOK — one cup, two prices
export const Hook: React.FC = () => {
  const {f, word} = useScene();
  const or = word('hook', 'nine');
  const count = word('hook', 'Depends');
  const flip = prog(f, or - 4, 10, EASE.inOut);
  const sx = Math.abs(Math.cos(flip * Math.PI));
  const red = flip > 0.5;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4)} zoom={1 + prog(f, 0, 160, EASE.soft) * 0.06}>
        <Cup x={430} y={760} s={2.2} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scaleX(${Math.max(0.04, sx)})`, transformOrigin: '760px 600px'}}>
          <Tag x={760} y={600} text={red ? '£910' : '£3.50'} accent={red ? C.red : C.gold} s={1.7} />
        </div>
        <Kicker x={760} y={700} text={red ? 'Per year' : 'Per cup'} size={26} color={red ? C.red : C.inkSoft} at={0} />
        <Pill x={540} y={1060} text="Depends how you count" at={count} size={30} dark />
        <Burst x={760} y={600} at={or + 2} color={C.red} n={10} r={150} />
      </Camera>
      <Sfx name="pop" at={2} volume={0.35} />
      <Sfx name="whoosh-soft" at={or - 4} volume={0.4} />
      <Sfx name="register" at={or + 2} volume={0.5} />
      <Sfx name="click" at={count} volume={0.35} />
    </AbsoluteFill>
  );
};

/** Simple shop front. */
const Shop: React.FC<{x: number; o?: number}> = ({x, o = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
    <g transform={`translate(${x},${G})`} stroke={C.ink} strokeWidth={6} fill={C.fill} strokeLinejoin="round">
      <rect x={-170} y={-420} width={340} height={420} rx={10} />
      <path d="M-190,-420 L190,-420 L170,-350 L-170,-350 Z" />
      {[-130, -50, 30, 110].map((xx) => (
        <line key={xx} x1={xx} y1={-420} x2={xx + 20} y2={-350} strokeWidth={4} />
      ))}
      <rect x={-60} y={-260} width={120} height={260} rx={6} />
      <text x={0} y={-385} fill={C.ink} stroke="none" fontFamily={FONT.ui} fontWeight={800} fontSize={34} textAnchor="middle" dominantBaseline="central" letterSpacing={6}>
        COFFEE
      </text>
    </g>
  </svg>
);

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

// ---------------------------------------------------------------- 2. MEET — Jay's weekday
export const Meet: React.FC = () => {
  const {f, word} = useScene();
  const x = lerp(-100, 800, prog(f, 0, 80, EASE.soft));
  const weekday = word('meet', 'weekday');
  const hasCup = x > 560;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 1)}>
        <Ground y={G} />
        <Shop x={560} />
        <Figure x={x} y={G} pose={walk(f / 16)} expression="happy" hand={hasCup ? <Cup x={0} y={-10} s={0.38} /> : undefined} />
        <Kicker x={x} y={G - 560} text="Jay" at={word('meet', 'Jay')} size={30} color={C.ink} />
        {DAYS.map((d, i) => {
          const on = prog(f, weekday + i * 4, 8);
          return (
            <React.Fragment key={d}>
              <div
                style={{
                  position: 'absolute',
                  left: 200 + i * 170 - 50,
                  top: 330,
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  border: `5px solid ${on > 0.5 ? C.gold : 'rgba(255,255,255,0.35)'}`,
                  background: on > 0.5 ? 'rgba(245,196,81,0.18)' : 'transparent',
                  transform: `scale(${1 + 0.2 * Math.sin(on * Math.PI)})`,
                }}
              />
              <Txt x={200 + i * 170} y={380} text={d} size={26} color={on > 0.5 ? C.gold : C.inkSoft} />
            </React.Fragment>
          );
        })}
      </Camera>
      {[6, 15, 24, 33, 42, 51, 60, 69].map((t) => (
        <Sfx key={t} name="step" at={t} volume={0.18} />
      ))}
      {DAYS.map((_, i) => (
        <Sfx key={i} name="tick" at={weekday + i * 4} volume={0.3} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. COFFEE — 260 cups
export const Coffee: React.FC = () => {
  const {f, word} = useScene();
  const five = word('coffee', 'five');
  const weeks = word('coffee', 'fifty-two');
  const total = word('coffee', 'Nine');
  const rows = 1 + Math.floor(prog(f, weeks - 4, total - weeks + 2, EASE.inOut) * 51);
  const cols = f < five ? 1 : 5;
  const shown = Math.min(260, rows * cols);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 2)}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: shown}, (_, i) => {
            // 260 cups as a 13 x 20 grid once all weeks are in; a single row of 5 before that
            const big = rows <= 1;
            const cx = big ? 540 + ((i % 5) - 2) * 150 : 230 + (i % 13) * 48;
            const cy = big ? 620 : 440 + Math.floor(i / 13) * 28;
            const s = big ? 1 : 0.27;
            return (
              <g key={i} transform={`translate(${cx},${cy}) scale(${s})`}>
                <path d="M-34,-40 L34,-40 L26,44 L-26,44 Z" fill={C.fill} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
                <rect x={-40} y={-56} width={80} height={16} rx={6} fill={C.fill} stroke={C.ink} strokeWidth={6} />
              </g>
            );
          })}
        </svg>
        <Txt x={540} y={330} text="£3.50" size={64} color={C.gold} num at={2} />
        <Txt x={540} y={1150} text={`× 5 days${f > weeks ? ' × 52 weeks' : ''}`} size={46} color={C.ink} num at={five} />
        <Stamp x={540} y={1050} text="£910 a year" at={total + 4} size={58} color={C.red} rot={-5} />
      </Camera>
      <Sfx name="pop" at={five} volume={0.35} />
      <Sfx name="whoosh" at={weeks - 4} volume={0.3} />
      <Sfx name="register" at={total + 4} volume={0.5} />
    </AbsoluteFill>
  );
};

const baseLines = (coffeeAt: number, snackAt: number, subAt: number, cut?: number): ReceiptLine[] => [
  {l: 'Coffee', r: '£910.00', at: coffeeAt},
  {l: 'Snack', r: '£650.00', at: snackAt, cut},
  {l: 'Subscription', r: '£119.88', at: subAt, cut: cut !== undefined ? cut + 8 : undefined},
];

// ---------------------------------------------------------------- 4. SNACK — receipt starts printing
export const Snack: React.FC = () => {
  const {f, word} = useScene();
  const six = word('snack', 'six');
  const two = word('snack', 'two');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 3)} y={lerp(900, 960, prog(f, 0, 90))}>
        <Receipt x={540} y={260} w={640} lines={baseLines(0, six, 9999).slice(0, 2)} head="YEAR OF HABITS" />
        <Txt x={540} y={760} text="£2.50 × 260" size={52} color={C.gold} num at={two} />
        <Kicker x={540} y={830} text="Every weekday snack" at={two + 6} size={24} />
      </Camera>
      <Sfx name="tick" at={0} volume={0.3} />
      <Sfx name="register" at={six} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. SUB — the forgotten app
export const Sub: React.FC = () => {
  const {f, word} = useScene();
  const forgot = word('sub', 'forgot');
  const month = word('sub', 'month');
  const year = word('sub', 'nineteen');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 4)}>
        <Receipt x={540} y={260} w={640} lines={baseLines(-99, -99, year).slice(0, 3)} head="YEAR OF HABITS" />
        <Phone
          x={300}
          y={950}
          s={1.15}
          rot={-6}
          screen={
            <g>
              <rect x={-30} y={-40} width={60} height={60} rx={14} fill={C.fill} stroke={C.gold} strokeWidth={5} />
              <path d="M-8,-22 L14,-10 L-8,2 Z" fill={C.gold} />
            </g>
          }
        />
        <Pill x={300} y={1140} text="Forgotten" at={forgot} size={24} dark />
        {Array.from({length: 12}, (_, i) => {
          const t = prog(f, month + i * 2, 12, EASE.out);
          if (t <= 0) return null;
          const a = (-80 + i * 14) * (Math.PI / 180);
          return <Txt key={i} x={300 + Math.cos(a) * 260 * t + 300 * t} y={950 + Math.sin(a) * 200 * t} text="£9.99" size={34} color={C.red} num o={1 - prog(f, year, 10)} />;
        })}
      </Camera>
      <Sfx name="pop" at={forgot} volume={0.35} />
      {Array.from({length: 6}, (_, i) => (
        <Sfx key={i} name="tick" at={month + i * 4} volume={0.22} />
      ))}
      <Sfx name="register" at={year} volume={0.45} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. TOTAL — the stamp and the months
export const Total: React.FC = () => {
  const {f, word} = useScene();
  const tot = word('total', 'one');
  const roughly = word('total', 'Roughly');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 5)} zoom={lerp(1.08, 1, prog(f, 0, 20, EASE.out))}>
        <Receipt x={540} y={230} w={640} lines={baseLines(-99, -99, -99)} head="YEAR OF HABITS" total={{l: 'TOTAL', r: '≈ £1,680', at: tot}} />
        {Array.from({length: 12}, (_, i) => {
          const t = pop(f, roughly + i * 2, 30, 13, 220);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 120 + (i % 6) * 142,
                top: 880 + Math.floor(i / 6) * 118,
                width: 124,
                height: 98,
                borderRadius: 18,
                border: `4px solid ${C.red}`,
                background: 'rgba(255,92,92,0.1)',
                transform: `scale(${clamp(t)})`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT.ui,
                fontWeight: 800,
                color: C.red,
              }}
            >
              <span style={{fontSize: 18, letterSpacing: 3, color: C.inkSoft}}>{['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][i]}</span>
              <span style={{fontSize: 32}}>£140</span>
            </div>
          );
        })}
      </Camera>
      <Sfx name="impact" at={tot} volume={0.5} />
      <Sfx name="register" at={tot + 2} volume={0.4} />
      {Array.from({length: 6}, (_, i) => (
        <Sfx key={i} name="pop" at={roughly + i * 4} volume={0.2} rate={1 + i * 0.05} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. FEEL — trickle vs one bill
export const Feel: React.FC = () => {
  const {f, word} = useScene();
  const big = word('feel', 'big');
  const drop = prog(f, big - 8, 10, EASE.in);
  const shocked = f > big;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 6)} y={960 + (f > big && f < big + 8 ? Math.sin(f * 3) * 8 : 0)}>
        <Ground y={G} />
        <Figure x={380} y={G} pose={shocked ? blend(pose('stand'), pose('surprised'), prog(f, big, 6)) : idle(pose('hold'), f / 30)} expression={shocked ? 'surprised' : 'happy'} hand={!shocked ? <Wallet x={0} y={0} s={0.42} open={1} /> : undefined} />
        {!shocked
          ? Array.from({length: 8}, (_, i) => {
              const t = ((f - i * 9) % 70) / 70;
              if (f < i * 9 || t < 0) return null;
              return <Coin key={i} x={470 + rnd(i) * 20} y={lerp(G - 200, G - 20, Math.min(1, t * 1.6))} r={14} spin={f * 20} o={1 - t} />;
            })
          : null}
        <Envelope x={720} y={lerp(-200, G - 160, drop)} s={1.6} label="£1,680" accent={C.red} />
        <Burst x={720} y={G - 40} at={big + 2} color={C.ink} n={12} r={180} />
        <Kicker x={720} y={G - 360} text="One big bill" at={big + 4} size={26} color={C.red} />
      </Camera>
      <Sfx name="coin" at={6} volume={0.18} />
      <Sfx name="coin" at={24} volume={0.15} rate={1.2} />
      <Sfx name="coin" at={42} volume={0.15} rate={0.9} />
      <Sfx name="thud" at={big + 2} volume={0.7} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. RULE — × 260
export const Rule: React.FC = () => {
  const {f, word} = useScene();
  const times = word('rule', 'times');
  const year = word('rule', 'year');
  const examples = [
    ['£1', '£260'],
    ['£2.50', '£650'],
    ['£3.50', '£910'],
  ];
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 2, 7)}>
        <div
          style={{
            position: 'absolute',
            left: 130,
            top: 300,
            width: 820,
            height: 330,
            borderRadius: 40,
            border: `6px solid ${C.ink}`,
            background: '#0B0B0B',
            boxShadow: '0 0 30px rgba(255,255,255,0.1)',
          }}
        />
        <Txt x={540} y={390} text="Weekday habit" size={44} color={C.ink} at={0} />
        <Txt x={540} y={475} text="× 260" size={92} color={C.gold} num at={times} />
        <Txt x={540} y={570} text="= its cost for the year" size={40} color={C.inkSoft} at={year} />
        {examples.map(([a, b], i) => {
          const at = times + 16 + i * 10;
          return (
            <React.Fragment key={a}>
              <Txt x={380} y={760 + i * 110} text={a} size={56} color={C.ink} num align="right" at={at} />
              <Txt x={540} y={760 + i * 110} text="→" size={56} color={C.inkSoft} at={at} />
              <Txt x={700} y={760 + i * 110} text={b} size={56} color={C.red} num align="left" at={at + 4} />
            </React.Fragment>
          );
        })}
      </Camera>
      <Sfx name="click" at={times} volume={0.45} />
      {examples.map((_, i) => (
        <Sfx key={i} name="tap" at={times + 20 + i * 10} volume={0.3} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. FAIR — choose on purpose
export const Fair: React.FC = () => {
  const {f, word} = useScene();
  const love = word('fair', 'love');
  const purpose = word('fair', 'purpose');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 8)}>
        <Ground y={G} />
        <Figure x={300} y={G} pose={idle(pose('hold'), f / 30)} expression="happy" hand={<Cup x={0} y={-10} s={0.42} />} />
        <Badge x={300} y={520} r={70} accent={C.gold} o={prog(f, love, 10)} s={lerp(0.6, 1, prog(f, love, 10, EASE.back))}>
          <path d="M-28,2 L-8,22 L30,-20" stroke={C.gold} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Badge>
        <Kicker x={300} y={630} text="Chosen" at={love + 2} size={24} color={C.gold} />
        <Txt x={760} y={560} text="Snack" size={40} color={C.inkSoft} at={6} />
        <Txt x={760} y={780} text="Subscription" size={40} color={C.inkSoft} at={12} />
        <Txt x={940} y={560} text="?" size={60} color={C.inkSoft} at={purpose} />
        <Txt x={990} y={780} text="?" size={60} color={C.inkSoft} at={purpose + 4} />
        <Pill x={760} y={960} text="Chosen on purpose?" at={purpose + 6} size={26} dark />
      </Camera>
      <Sfx name="success" at={love} volume={0.3} />
      <Sfx name="pop" at={purpose} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. CUT — scissors
export const Cut: React.FC = () => {
  const {f, word} = useScene();
  const drop = word('cut', 'Drop');
  const back = word('cut', 'seven');
  const cutAt = drop + 14;
  const sx = lerp(120, 1000, prog(f, drop, 30, EASE.inOut));
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 9)}>
        <Receipt x={540} y={230} w={640} lines={baseLines(-99, -99, -99, cutAt)} head="YEAR OF HABITS" />
        <Scissors x={sx} y={420} s={0.9} open={0.5 + 0.5 * Math.sin(f / 2)} o={prog(f, drop - 4, 6) * (1 - prog(f, drop + 34, 8))} />
        <Jar x={540} y={1000} fill={prog(f, back, 20) * 0.6} label="BACK" accent={C.green} s={1.1} />
        <Txt x={540} y={760} text="+£770 a year" size={72} color={C.green} num at={back} />
        <Kicker x={540} y={840} text="Almost · £769.88" at={back + 6} size={22} />
        <Twinkle x={720} y={760} at={back + 4} size={26} color={C.green} />
      </Camera>
      <Sfx name="paper" at={cutAt} volume={0.5} />
      <Sfx name="paper" at={cutAt + 8} volume={0.45} />
      <Sfx name="coins" at={back} volume={0.45} />
      <Sfx name="success" at={back + 4} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. END
export const End: React.FC = () => {
  const {f, word} = useScene();
  const spread = word('end', 'spread');
  const fold = prog(f, 4, 26, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 2, 10)}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 330px', transform: `scaleY(${lerp(1, 0.12, fold)})`, opacity: 1 - fold}}>
          <Receipt x={540} y={230} w={640} lines={baseLines(-99, -99, -99)} head="YEAR OF HABITS" total={{l: 'TOTAL', r: '≈ £1,680', at: -99}} />
        </div>
        <Headline x={540} y={760} text="Small spending / isn't small." at={8} size={82} />
        <Headline x={540} y={940} text="It's just *spread out.*" at={spread - 6} size={82} />
      </Camera>
      <Sfx name="paper" at={4} volume={0.4} />
      <Sfx name="chime" at={spread} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B: "you" hook)
export const Monthly: React.FC = () => {
  const {f, word} = useScene();
  const notice = word('hook', 'noticing');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 11)}>
        <Txt x={540} y={700} text="£140" size={220} color={C.red} num at={4} />
        <Kicker x={540} y={860} text="every month" at={10} size={34} />
        <Wallet x={540} y={1040} s={1.1} open={prog(f, notice, 10)} />
      </Camera>
      <Sfx name="register" at={4} volume={0.4} />
    </AbsoluteFill>
  );
};
