import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, LAYOUT} from '../../engine/theme';
import {EASE, clamp, lerp, pop, prog} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {blend, idle, pose} from '../../components/characters/rig';
import {Coin, Hourglass, Wallet} from '../../components/objects/Props';
import {Ball, Txt} from '../../components/objects/Kit';
import {Counter, Kicker, Pill} from '../../components/typography/Type';
import {Burst} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

// ---------------------------------------------------------------- maths (hypothetical, end-of-month deposits)
// £100/month, monthly compounding. 7%: Ella (18–28, held to 65) £228,988 · Noah (28–65) £209,654.
// 6%: Ella £150,057 · Noah £163,131. Non-stop 18–65 at 7%: £438,643.
const pot = (age: number, start: number, stop: number, rate = 0.07) => {
  if (age <= start) return 0;
  const i = rate / 12;
  const k = Math.round((Math.min(age, stop) - start) * 12 * 1000) / 1000;
  const after = Math.max(0, age - stop) * 12;
  return ((100 * (Math.pow(1 + i, k) - 1)) / i) * Math.pow(1 + i, after);
};
const ELLA = (age: number, r = 0.07) => pot(age, 18, 28, r);
const NOAH = (age: number, r = 0.07) => pot(age, 28, 65, r);
const ballR = (v: number) => (v <= 0 ? 0 : 12 + Math.sqrt(v / 229000) * 64);
const k = (v: number) => `£${Math.round(v / 1000).toLocaleString('en-GB')}k`;
const gbp = (v: number) => `£${Math.round(v).toLocaleString('en-GB')}`;

// ---------------------------------------------------------------- the lifetime track
const X0 = 130;
const X1 = 910;
const ageX = (a: number) => X0 + ((a - 18) / 47) * (X1 - X0);
const LANE = {ella: 600, noah: 900};

const Track: React.FC<{o?: number; noah?: number; ticks?: number[]; labels?: number}> = ({o = 1, noah = 1, ticks = [18, 28, 65], labels = 1}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {(['ella', 'noah'] as const).map((l) => (
        <g key={l} opacity={l === 'noah' ? noah : 1}>
          <line x1={X0} y1={LANE[l]} x2={X1} y2={LANE[l]} stroke={C.ink} strokeWidth={4} opacity={0.35} strokeLinecap="round" />
          {ticks.map((a) => (
            <line key={a} x1={ageX(a)} y1={LANE[l] - 12} x2={ageX(a)} y2={LANE[l] + 12} stroke={C.ink} strokeWidth={4} opacity={0.6} />
          ))}
        </g>
      ))}
      <line x1={X1} y1={LANE.ella - 260} x2={X1} y2={LANE.noah + 40} stroke={C.gold} strokeWidth={4} strokeDasharray="12 10" opacity={0.6} />
    </svg>
    <div style={{opacity: labels}}>
      {ticks.map((a) => (
        <Txt key={a} x={ageX(a)} y={LANE.noah + 70} text={String(a)} size={30} color={C.inkSoft} align="center" num />
      ))}
    </div>
    <Kicker x={X0 - 10} y={LANE.ella - 230} text="Ella" align="left" size={28} color={C.gold} />
    <Kicker x={X0 - 10} y={LANE.noah - 230} text="Noah" align="left" size={28} opacity={noah} />
  </div>
);

/** Runner + snowball in a lane. `age` = where the ball is; `runner` = where the person is (or null). */
const Runner: React.FC<{f: number; lane: 'ella' | 'noah'; age: number; runAge: number | null; v: number; sit?: number; o?: number}> = ({f, lane, age, runAge, v, sit = 0, o = 1}) => {
  const y = LANE[lane];
  const r = ballR(v);
  const walking = runAge !== null && sit < 0.5;
  const bob = walking ? Math.abs(Math.sin(f / 3)) * 6 : 0;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {r > 0 ? <Ball x={ageX(age) + 4} y={y - r} r={r} spin={age * 60} /> : null}
      {runAge !== null ? (
        <Figure
          x={ageX(runAge) - (r > 0 && Math.abs(ageX(runAge) - ageX(age)) < r + 40 ? r + 40 : 0)}
          y={y - bob}
          scale={0.55}
          pose={sit > 0 ? blend(pose('push'), pose('sit'), sit) : walking ? blend(pose('push'), pose('stand'), Math.abs(Math.sin(f / 5)) * 0.4) : pose('stand')}
          facing={1}
          expression={lane === 'ella' ? 'happy' : 'determined'}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- 1. HOOK — the race
export const Hook: React.FC = () => {
  const {f, word} = useScene();
  const ten = word('hook', 'ten');
  const stopped = word('hook', 'stopped');
  const noahW = word('hook', 'noah');
  const thirty = word('hook', 'thirty');
  const example = word('hook', 'example');
  const more = word('hook', 'more');
  const eAge = lerp(18, 28, prog(f, 4, stopped - 4, EASE.inOut));
  const eBall = lerp(eAge, 65, prog(f, stopped + 6, more - stopped - 10, EASE.inOut));
  const nAge = lerp(28, 65, prog(f, noahW, example - noahW, EASE.inOut));
  const sit = prog(f, stopped, 10);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 9)}>
        <Track noah={prog(f, noahW - 6, 8)} />
        <Runner f={f} lane="ella" age={eBall} runAge={eAge} v={ELLA(eBall)} sit={sit} />
        <Runner f={f} lane="noah" age={nAge} runAge={f >= noahW - 4 ? nAge : null} v={NOAH(nAge)} o={prog(f, noahW - 6, 8)} />
      </Camera>
      <Pill x={ageX(23)} y={LANE.ella - 200} text="10 years" at={ten} out={noahW} size={30} accent="gold" dark />
      <Pill x={ageX(46)} y={LANE.noah - 220} text="37 years" at={thirty} out={more} size={30} accent="ink" dark />
      <Pill x={ageX(65) - 60} y={LANE.ella - 240} text="?!" at={more} size={48} accent="gold" />
      <Sfx name="step" at={6} volume={0.25} />
      <Sfx name="thud" at={stopped} volume={0.25} />
      <Sfx name="whoosh-soft" at={stopped + 6} volume={0.3} />
      <Sfx name="step" at={noahW} volume={0.25} />
      <Sfx name="pop" at={more} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. ASSUME — the rules card
export const Assume: React.FC = () => {
  const {f, word} = useScene();
  const hyp = word('assume', 'hypothetical');
  const both = word('assume', 'both');
  const hundred = word('assume', 'hundred');
  const seven = word('assume', 'seven');
  const real = word('assume', 'real');
  const card = pop(f, 0, 30, 14, 200);
  const wig = prog(f, real, 40, EASE.inOut);
  const pts = Array.from({length: 26}).map((_, i) => {
    const x = 250 + i * 23;
    const y = 1000 - i * 6 + Math.sin(i * 1.7) * 38 + Math.sin(i * 0.7) * 22;
    return `${i ? 'L' : 'M'}${x},${y}`;
  });
  const n = Math.max(2, Math.round(wig * pts.length));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 380, width: 780, height: 760, borderRadius: 40, border: `5px solid ${C.ink}`, background: 'rgba(12,12,12,0.9)', transform: `scale(${clamp(card, 0, 1.05)})`, transformOrigin: '540px 760px'}} />
      <Kicker x={540} y={440} text="Hypothetical" color={C.gold} size={30} at={hyp} />
      <Kicker x={540} y={492} text="Ella  ·  Noah" color={C.inkSoft} size={24} at={both} />
      {/* drip of £100 coins */}
      {[0, 1, 2].map((i) => {
        const t = ((f - hundred) / 24 + i / 3) % 1;
        return f > hundred ? <Coin key={i} x={320} y={540 + t * 120} r={22} o={Math.sin(t * Math.PI)} spin={f * 10} /> : null;
      })}
      <Txt x={400} y={600} text="£100 a month" size={52} color={C.ink} at={hundred} align="left" num />
      <Pill x={540} y={760} text="+7% a year" at={seven} size={50} accent="green" />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, real, 6)}}>
        <path d={pts.slice(0, n).join(' ')} stroke={C.green} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Kicker x={540} y={1080} text="Real returns go up and down" size={22} color={C.inkSoft} at={real + 6} />
      <Sfx name="paper" at={0} volume={0.35} />
      <Sfx name="coin" at={hundred} volume={0.35} />
      <Sfx name="chime" at={seven} volume={0.3} />
      <Sfx name="whoosh-soft" at={real} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. ELLA — 18 to 28, dropping coins
export const Ella: React.FC = () => {
  const {f, word} = useScene();
  const starts = word('ella', 'starts');
  const stops = word('ella', 'stops');
  const twelve = word('ella', 'twelve');
  const age = lerp(18, 28, prog(f, starts, stops - starts + 6, EASE.inOut));
  const sit = prog(f, stops + 6, 10);
  const put = (age - 18) * 1200;
  return (
    <AbsoluteFill>
      <Camera x={lerp(400, 540, prog(f, stops, 30))} y={860} zoom={lerp(1.25, 1, prog(f, stops, 30))}>
        <Track noah={0} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={ageX(18)} y1={LANE.ella} x2={ageX(age)} y2={LANE.ella} stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
        </svg>
        {/* coins dropped along the way */}
        {Array.from({length: 10}).map((_, i) => {
          const a = 18.5 + i;
          return age > a ? <Coin key={i} x={ageX(a)} y={LANE.ella + 34} r={11} o={0.85} /> : null;
        })}
        <Runner f={f} lane="ella" age={age} runAge={age} v={ELLA(age)} sit={sit} />
      </Camera>
      <Counter x={540} y={330} value={put} format={gbp} label="Ella put in" size={90} color={C.gold} bump={twelve} />
      <Pill x={540} y={1110} text="Stops adding at 28" at={stops} size={30} accent="ink" dark />
      {Array.from({length: 5}).map((_, i) => (
        <Sfx key={i} name="coin" at={starts + 8 + i * Math.round((stops - starts) / 5)} volume={0.18} />
      ))}
      <Sfx name="thud" at={stops + 6} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. NOAH — 28 to 65
export const Noah: React.FC = () => {
  const {f, word} = useScene();
  const starts = word('noah', 'starts');
  const until = word('noah', 'sixty');
  const forty = word('noah', 'forty');
  const age = lerp(28, 65, prog(f, starts, until - starts + 20, EASE.inOut));
  const put = (age - 28) * 1200;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 4)}>
        <Track noah={prog(f, 0, 10)} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={ageX(18)} y1={LANE.ella} x2={ageX(28)} y2={LANE.ella} stroke={C.gold} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          <line x1={ageX(28)} y1={LANE.noah} x2={ageX(age)} y2={LANE.noah} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        </svg>
        {Array.from({length: 37}).map((_, i) => {
          const a = 28.5 + i;
          return age > a ? <Coin key={i} x={ageX(a)} y={LANE.noah + 34} r={8} o={0.8} /> : null;
        })}
        <Runner f={f} lane="ella" age={28} runAge={28} v={ELLA(28)} sit={1} o={0.55} />
        <Runner f={f} lane="noah" age={age} runAge={age} v={NOAH(age)} />
      </Camera>
      <Counter x={540} y={330} value={put} format={gbp} label="Noah put in" size={90} color={C.ink} bump={forty} />
      {Array.from({length: 6}).map((_, i) => (
        <Sfx key={i} name="coin" at={starts + 6 + i * 16} volume={0.15} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. FINISH — Noah's pot at 65
export const Finish: React.FC = () => {
  const {f, word} = useScene();
  const two = word('finish', 'two');
  const eRoll = prog(f, 0, 90, EASE.inOut);
  const eAge = lerp(28, 58, eRoll);
  return (
    <AbsoluteFill>
      <Camera x={540} y={lerp(860, 900, prog(f, 0, 20))} zoom={lerp(1, 0.94, prog(f, 0, 20))}>
        <Track />
        <Runner f={f} lane="ella" age={eAge} runAge={28} v={ELLA(eAge)} sit={1} o={0.7} />
        <Runner f={f} lane="noah" age={65} runAge={65} v={NOAH(65)} />
      </Camera>
      <Counter x={ageX(65) - 170} y={LANE.noah - 220} value={209654 * prog(f, two - 4, 20)} format={(v) => `≈ ${k(v)}`} at={two - 4} size={70} color={C.ink} align="right" label="Noah at 65" />
      <Sfx name="success" at={two} volume={0.3} />
      <Sfx name="whoosh-soft" at={4} volume={0.25} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. ELLA END — bigger, from a quarter of the money
export const EllaEnd: React.FC = () => {
  const {f, word} = useScene();
  const two = word('ellaend', 'two');
  const quarter = word('ellaend', 'quarter');
  const eAge = lerp(58, 65, prog(f, 0, two, EASE.out));
  const bars = prog(f, quarter - 8, 18, EASE.out);
  return (
    <AbsoluteFill>
      <Camera x={540} y={900} zoom={0.94}>
        <Track o={1 - bars * 0.75} />
        <Runner f={f} lane="ella" age={eAge} runAge={28} v={ELLA(eAge)} sit={1} o={1 - bars * 0.5} />
        <Runner f={f} lane="noah" age={65} runAge={65} v={NOAH(65)} o={1 - bars} />
      </Camera>
      <Counter x={ageX(65) - 30} y={LANE.ella - 330} value={228988 * prog(f, two - 2, 20)} format={(v) => `≈ ${k(v)}`} at={two - 2} size={70} color={C.gold} align="right" label="Ella at 65" bump={two + 24} />
      {/* put-in comparison */}
      <div style={{position: 'absolute', inset: 0, opacity: bars}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={180} y={1080 - 360 * 0.27 * bars} width={180} height={360 * 0.27 * bars} rx={14} fill={C.gold} />
          <rect x={720} y={1080 - 360 * bars} width={180} height={360 * bars} rx={14} fill="none" stroke={C.ink} strokeWidth={6} />
        </svg>
        <Txt x={270} y={1130} text="£12,000" size={38} color={C.gold} align="center" num />
        <Txt x={810} y={1130} text="£44,400" size={38} color={C.ink} align="center" num />
        <Kicker x={540} y={1000} text="Put in" size={24} color={C.inkSoft} />
      </div>
      <Pill x={270} y={900} text="27%" at={quarter + 8} size={40} accent="gold" />
      {f > two + 24 ? <Burst x={ageX(65)} y={LANE.ella - 80} at={two + 24} color={C.gold} /> : null}
      <Sfx name="riser" at={two - 20} volume={0.2} />
      <Sfx name="success" at={two + 22} volume={0.35} />
      <Sfx name="pop" at={quarter + 8} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. WHY — the ten extra years
export const Why: React.FC = () => {
  const {f, word} = useScene();
  const early = word('why', 'early');
  const ten = word('why', 'ten');
  const comp = word('why', 'compound');
  const zoom = prog(f, 0, 30, EASE.inOut);
  const spin = f * 8;
  return (
    <AbsoluteFill>
      <Camera x={lerp(540, ageX(27), zoom)} y={lerp(900, 760, zoom)} zoom={lerp(0.94, 1.35, zoom)}>
        <Track labels={1 - zoom} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={ageX(18)} y={LANE.ella - 140} width={(ageX(28) - ageX(18)) * prog(f, ten, 14)} height={420} rx={12} fill={C.gold} opacity={0.08} />
          <rect x={ageX(28) + 4} y={LANE.noah - 60} width={(ageX(38) - ageX(28)) * prog(f, ten, 14)} height={50} rx={10} fill="none" stroke={C.inkSoft} strokeWidth={2} strokeDasharray="6 6" />
        </svg>
        <Ball x={ageX(18) + (ageX(28) - ageX(18)) * ((f / 70) % 1)} y={LANE.ella - ballR(ELLA(18 + 10 * ((f / 70) % 1)))} r={ballR(ELLA(18 + 10 * ((f / 70) % 1)))} spin={spin} o={prog(f, early, 8)} />
        <Txt x={ageX(23)} y={LANE.noah - 30} text="Noah: not started" size={22} color={C.inkSoft} align="center" at={ten + 8} />
      </Camera>
      <Pill x={540} y={290} text="+10 extra years" at={ten} size={40} accent="gold" />
      <Kicker x={540} y={365} text="Time to compound" size={24} color={C.gold} at={comp} />
      <Sfx name="swell" at={0} volume={0.25} />
      <Sfx name="pop" at={ten} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. HONEST — the rate slider
export const Honest: React.FC = () => {
  const {f, word} = useScene();
  const close = word('honest', 'close');
  const six = word('honest', 'six');
  const edge = word('honest', 'edge');
  const t = prog(f, six, 24, EASE.inOut);
  const rate = lerp(0.07, 0.06, t);
  const e = ELLA(65, rate);
  const n = NOAH(65, rate);
  const H = 520;
  const max = 240000;
  return (
    <AbsoluteFill>
      {/* slider */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={240} y1={420} x2={840} y2={420} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={0.4} />
        <circle cx={lerp(780, 600, t)} cy={420} r={26} fill={C.dark} stroke={C.ink} strokeWidth={6} />
        {/* pots */}
        <rect x={250} y={1060 - (e / max) * H} width={200} height={(e / max) * H} rx={16} fill={C.gold} />
        <rect x={630} y={1060 - (n / max) * H} width={200} height={(n / max) * H} rx={16} fill="none" stroke={C.ink} strokeWidth={6} />
        <line x1={200} y1={1060} x2={880} y2={1060} stroke={C.ink} strokeWidth={4} opacity={0.5} />
      </svg>
      <Txt x={lerp(780, 600, t)} y={350} text={`${(rate * 100).toFixed(1)}%`} size={44} color={C.green} align="center" num />
      <Counter x={350} y={1060 - (e / max) * H - 90} value={e} format={(v) => `≈ ${k(v)}`} size={56} color={C.gold} label="Ella" />
      <Counter x={730} y={1060 - (n / max) * H - 90} value={n} format={(v) => `≈ ${k(v)}`} size={56} color={C.ink} label="Noah" bump={edge} />
      <Pill x={540} y={1150} text="It's close" at={close} out={six} size={34} accent="ink" dark />
      <Pill x={540} y={1150} text="At 6%, Noah edges ahead" at={edge} size={32} accent="ink" />
      <Sfx name="tick" at={six} volume={0.3} />
      <Sfx name="tick" at={six + 12} volume={0.3} />
      <Sfx name="chime" at={edge} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. POINT — 10 years vs 37 years of work
export const Point: React.FC = () => {
  const {f, word} = useScene();
  const ten = word('point', 'ten');
  const work = word('point', 'work');
  const thirty = word('point', 'thirty');
  const yr = (at: number) => prog(f, at, 20, EASE.out);
  const rows = [
    {y: 560, name: 'Ella', years: 10, color: C.gold, at: ten},
    {y: 860, name: 'Noah', years: 37, color: C.ink, at: thirty},
  ];
  return (
    <AbsoluteFill>
      {rows.map((r) => (
        <React.Fragment key={r.name}>
          <Kicker x={150} y={r.y - 90} text={r.name} align="left" size={28} color={r.color} at={r.at - 10} />
          <div style={{position: 'absolute', left: 150, top: r.y - 30, height: 60, width: 780 * (r.years / 37) * yr(r.at), borderRadius: 16, opacity: prog(f, r.at, 4), background: r.name === 'Ella' ? C.gold : 'transparent', border: r.name === 'Ella' ? 'none' : `6px solid ${C.ink}`}} />
          <Txt x={150 + 780 * (r.years / 37) * yr(r.at) + 20} y={r.y} text={`${r.years} years`} size={40} color={r.color} at={r.at + 6} align="left" num />
        </React.Fragment>
      ))}
      <Pill x={540} y={1100} text="Similar results at 6% or 7%" at={work + 6} size={30} accent="ink" dark />
      <Sfx name="whoosh-soft" at={ten} volume={0.3} />
      <Sfx name="whoosh" at={thirty} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. BEST — early AND consistent
export const Best: React.FC = () => {
  const {f, word} = useScene();
  const early = word('best', 'early');
  const keep = word('best', 'keep');
  const run = prog(f, 0, 70, EASE.inOut);
  const age = lerp(18, 65, run);
  const v = pot(age, 18, 65);
  return (
    <AbsoluteFill>
      <Camera x={540} y={900} zoom={0.94}>
        <Track o={0.4} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <line x1={ageX(18)} y1={LANE.ella + 150} x2={ageX(age)} y2={LANE.ella + 150} stroke={C.green} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 16" />
        </svg>
        <Ball x={ageX(age)} y={LANE.ella + 150 - ballR(v) * 0.82} r={ballR(v) * 0.82} spin={age * 50} />
        <Figure x={ageX(age) - ballR(v) * 0.82 - 40} y={LANE.ella + 150} scale={0.5} pose={blend(pose('push'), pose('stand'), Math.abs(Math.sin(f / 5)) * 0.4)} facing={1} expression="determined" opacity={0.85} />
      </Camera>
      <Counter x={540} y={330} value={v} format={(x) => `≈ ${k(x)}`} size={84} color={C.gold} label="18 → 65, never stops" />
      <Pill x={330} y={1150} text="Early" at={early} size={40} accent="gold" />
      <Pill x={700} y={1150} text="+ Consistent" at={keep} size={40} accent="green" />
      <Kicker x={540} y={1230} text="Hypothetical · 7% a year" size={18} color={C.inkSoft} at={early} />
      <Sfx name="riser" at={0} volume={0.2} />
      <Sfx name="pop" at={early} volume={0.3} />
      <Sfx name="pop" at={keep} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. END — money refills, time doesn't
export const End: React.FC = () => {
  const {f, word} = useScene();
  const money = word('end', 'money');
  const time = word('end', 'time');
  const sand = prog(f, 0, 80, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 15)}>
        <Wallet x={330} y={760} s={1.4} open={prog(f, money, 10)} />
        {[0, 1, 2, 3].map((i) => {
          const t = prog(f, money + 4 + i * 5, 14, EASE.in);
          return <Coin key={i} x={330 + (i - 1.5) * 26} y={lerp(420, 720, t)} r={22} o={t > 0 && t < 1 ? 1 : 0} spin={f * 12} />;
        })}
        <Hourglass x={760} y={760} s={1.6} t={sand} />
        <Kicker x={330} y={960} text="Can refill" size={26} color={C.green} at={money + 20} />
        <Kicker x={760} y={960} text="Can't" size={26} color={C.red} at={time} />
      </Camera>
      <Sfx name="coins" at={money + 10} volume={0.3} />
      <Sfx name="thud" at={time} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B) — 10 years earlier vs 3× the money
export const TenEarlier: React.FC = () => {
  const {f, word} = useScene();
  const ten = word('hook', 'ten');
  const matter = word('hook', 'matter');
  const three = word('hook', 'three');
  const gap = prog(f, ten, 18, EASE.inOut);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 22)}>
        <Track labels={1} noah={1} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <rect x={ageX(18)} y={LANE.ella - 30} width={(ageX(28) - ageX(18)) * gap} height={60} rx={14} fill={C.gold} opacity={0.85} />
          <rect x={ageX(28)} y={LANE.noah - 30} width={(ageX(65) - ageX(28)) * prog(f, three, 24, EASE.inOut)} height={60} rx={14} fill="none" stroke={C.ink} strokeWidth={6} />
        </svg>
        <Txt x={ageX(23)} y={LANE.ella - 70} text="10 years earlier" size={32} color={C.gold} at={ten + 8} align="center" />
        <Txt x={ageX(46)} y={LANE.noah - 70} text="3.7× the money put in" size={32} color={C.ink} at={three + 10} align="center" />
      </Camera>
      <Pill x={540} y={330} text="Which wins?" at={matter} size={42} accent="gold" />
      <Sfx name="whoosh-soft" at={ten} volume={0.3} />
      <Sfx name="whoosh" at={three} volume={0.3} />
      <Sfx name="pop" at={matter} volume={0.3} />
    </AbsoluteFill>
  );
};
