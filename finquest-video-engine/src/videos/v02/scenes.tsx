import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useScene} from '../../engine/scene';
import {C, LAYOUT, fmtGBP} from '../../engine/theme';
import {EASE, clamp, lerp, prog} from '../../engine/anim';
import {Figure} from '../../components/characters/Figure';
import {blend, idle, pose, walk} from '../../components/characters/rig';
import {ArrowPath, Bus, Calendar, Clock, Gamepad, Ground, Jar, Note, Padlock, Phone, Tag, Trainer, Wallet, Wrench} from '../../components/objects/Props';
import {Badge, Bar, Lane, Rewind, Stamp, Txt} from '../../components/objects/Kit';
import {Counter, Headline, Kicker, Pill} from '../../components/typography/Type';
import {Burst, Twinkle} from '../../components/fx/Particles';
import {Camera, drift} from '../../components/camera/Camera';
import {Sfx} from '../../components/audio/Sfx';

const G = LAYOUT.ground;
const gbp = (v: number) => fmtGBP(v);

/** The quest HUD used across the video (top of frame). */
const QuestHUD: React.FC<{value: number; y?: number; o?: number; flash?: number; w?: number}> = ({value, y = 360, o = 1, flash = 0, w = 800}) => (
  <Bar x={540} y={y} w={w} h={50} p={value / 1000} title="Quest · first £1,000" value={gbp(value)} segments={4} flash={flash} o={o} />
);

// ---------------------------------------------------------------- 1. HOOK — phone drop
export const Hook: React.FC = () => {
  const {f, word} = useScene();
  const land = word('hook', 'smashes', 0.05);
  const fall = prog(f, -6, land + 6, EASE.in);
  const y = lerp(150, G - 170, fall);
  const crack = prog(f, land, 10);
  const shake = f > land && f < land + 10 ? Math.sin(f * 3.1) * (10 - (f - land)) * 1.6 : 0;
  const price = word('hook', 'one');
  const ask = word('hook', 'Do');
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4)} y={960 + shake} zoom={1 + prog(f, ask, 40) * 0.05}>
        <Ground y={G} o={0.35} />
        <Phone x={540} y={y} s={1.7} rot={lerp(-38, -6, fall) + (f > land ? Math.sin((f - land) / 2) * 6 * Math.exp(-(f - land) / 6) : 0)} crack={crack} />
        <Burst x={540} y={G - 40} at={land} color={C.ink} n={14} r={190} />
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '760px 470px', transform: `rotate(${Math.sin((f - price) / 6) * 10 * Math.exp(-Math.max(0, f - price) / 20)}deg)`}}>
          <Tag x={760} y={560} text="£150" accent={C.red} s={1.5} o={prog(f, price, 10)} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, price, 10)}}>
            <line x1={760} y1={470} x2={760} y2={510} stroke={C.ink} strokeWidth={4} />
          </svg>
        </div>
        <Kicker x={760} y={650} text="Screen repair" at={price + 4} size={24} />
        <Pill x={540} y={330} text="Do you have it?" at={ask} size={40} />
      </Camera>
      <Sfx name="whoosh" at={-4} volume={0.35} />
      <Sfx name="crack" at={land} volume={0.8} />
      <Sfx name="thud" at={land} volume={0.5} />
      <Sfx name="register" at={price} volume={0.35} />
      <Sfx name="pop" at={ask} volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. MEET — new quest
export const Meet: React.FC = () => {
  const {f, word} = useScene();
  const stop = 30;
  const x = lerp(1180, 520, prog(f, 0, stop, EASE.soft));
  const quest = word('meet', 'quest');
  const hud = prog(f, quest - 4, 14, EASE.back);
  const p = f < stop ? walk(f / 16) : f < quest ? idle(pose('stand'), f / 30) : blend(pose('stand'), pose('pointUp'), prog(f, quest, 8));
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 4, 1)}>
        <Ground y={G} />
        <Figure x={x} y={G} pose={p} facing={-1} expression="determined" />
        <Kicker x={x} y={G - 470} text="Maya · 17" at={word('meet', 'Maya')} size={30} color={C.ink} />
        <Pill x={x} y={G - 395} text="Weekend job" at={word('meet', 'weekend')} size={24} dark />
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - hud) * -260}px)`, opacity: clamp(hud * 2)}}>
          <QuestHUD value={0} y={420} />
        </div>
        <Stamp x={540} y={560} text="New quest" at={quest + 6} size={40} color={C.gold} rot={-4} out={quest + 50} />
      </Camera>
      <Sfx name="step" at={6} volume={0.2} />
      <Sfx name="step" at={15} volume={0.2} />
      <Sfx name="step" at={24} volume={0.2} />
      <Sfx name="whoosh-soft" at={quest - 4} volume={0.4} />
      <Sfx name="success" at={quest + 6} volume={0.3} rate={1.2} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. PLAN — £20 goes first
export const Plan: React.FC = () => {
  const {f, word} = useScene();
  const go = word('plan', 'goes');
  const sep = word('plan', 'separate');
  const before = word('plan', 'before');
  const fly = (start: number) => prog(f, start, 22, EASE.inOut);
  const notes = [go, go + 26];
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 2)}>
        <Ground y={G} />
        <QuestHUD value={0} y={420} o={0.35} />
        <Figure x={250} y={G} pose={idle(pose('hold'), f / 30)} expression="neutral" hand={<Wallet x={0} y={0} s={0.45} open={prog(f, go - 6, 8)} />} />
        <ArrowPath x1={360} y1={G - 250} x2={720} y2={G - 300} p={prog(f, go - 8, 16)} curve={-0.3} dashed color={C.inkSoft} w={5} />
        <Jar x={800} y={G - 140} fill={prog(f, notes[0] + 22, 10) * 0.08 + prog(f, notes[1] + 22, 10) * 0.08} label="SAVINGS" s={1.05} />
        <Padlock x={800} y={G - 300} s={0.6} o={prog(f, before, 10)} accent={C.gold} />
        {notes.map((n, i) => {
          const t = fly(n);
          if (f < n || t >= 1) return null;
          return <Note key={i} x={lerp(340, 800, t)} y={lerp(G - 240, G - 200, t) - Math.sin(t * Math.PI) * 230} s={0.6} rot={t * 20 - 10} value="£20" />;
        })}
        <Pill x={800} y={G - 420} text="Auto · every week" at={sep} size={26} accent="gold" />
        <Kicker x={250} y={G - 400} text="Before she can spend it" at={before} size={22} />
      </Camera>
      <Sfx name="whoosh-soft" at={notes[0]} volume={0.35} />
      <Sfx name="paper" at={notes[0] + 20} volume={0.35} />
      <Sfx name="whoosh-soft" at={notes[1]} volume={0.3} />
      <Sfx name="paper" at={notes[1] + 20} volume={0.3} />
      <Sfx name="click" at={before} volume={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. PROGRESS — weeks fill
export const Progress: React.FC = () => {
  const {f, word} = useScene();
  const w10 = word('progress', 'two');
  const w25 = word('progress', 'five');
  const w50 = word('progress', 'one');
  const weekNow = f < w10 ? lerp(1, 10, prog(f, 0, w10, EASE.soft)) : f < w25 ? lerp(10, 25, prog(f, w10 + 4, w25 - w10 - 4, EASE.inOut)) : lerp(25, 50, prog(f, w25 + 4, w50 - w25 - 4, EASE.inOut));
  const week = Math.round(weekNow);
  const value = f < w10 ? week * 20 : f < w25 ? (f < w10 + 4 ? 200 : week * 20) : week * 20;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 3)} zoom={1.02}>
        <Txt x={540} y={300} text={`WEEK ${week}`} size={44} color={C.inkSoft} num />
        <QuestHUD value={value} y={470} w={860} />
        {/* 50 week dots */}
        {Array.from({length: 50}, (_, i) => {
          const c = i % 10;
          const r = Math.floor(i / 10);
          const on = i < week;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 170 + c * 76,
                top: 640 + r * 76,
                width: 44,
                height: 44,
                borderRadius: 22,
                border: `4px solid ${on ? C.gold : 'rgba(255,255,255,0.3)'}`,
                background: on ? C.gold : 'transparent',
                transform: `scale(${on ? 1 + 0.25 * Math.max(0, 1 - (weekNow - i) * 2) : 0.85})`,
                boxShadow: on ? '0 0 14px rgba(245,196,81,0.5)' : undefined,
              }}
            />
          );
        })}
        <Pill x={300} y={1080} text="Week 10 · £200" at={w10} size={24} accent="gold" dark />
        <Pill x={780} y={1080} text="Week 25 · £500" at={w25} size={24} accent="gold" dark />
        <Twinkle x={960} y={470} at={w50 + 6} size={30} color={C.gold} />
      </Camera>
      {Array.from({length: 12}, (_, i) => (
        <Sfx key={i} name="tick" at={Math.round(i * (w50 / 12))} volume={0.18} />
      ))}
      <Sfx name="coin" at={w10} volume={0.45} />
      <Sfx name="coin" at={w25} volume={0.5} />
      <Sfx name="coins" at={w50} volume={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. COMPLETE — level up
export const Complete: React.FC = () => {
  const {f} = useScene();
  const fl = clamp(1 - f / 10);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 4)} zoom={1 + prog(f, 0, 40) * 0.04}>
        <Ground y={G} o={0.3} />
        <QuestHUD value={1000} y={470} w={860} flash={fl} />
        <Stamp x={540} y={660} text="Quest complete" at={2} size={66} color={C.gold} />
        <Figure x={540} y={G} pose={blend(pose('stand'), pose('cheer'), prog(f, 0, 10, EASE.back))} expression="happy" />
        <Burst x={540} y={470} at={1} color={C.gold} n={20} r={340} />
        <Burst x={540} y={G - 300} at={6} color={C.gold} n={12} r={180} seed={4} />
        <Twinkle x={250} y={600} at={8} size={28} color={C.gold} />
        <Twinkle x={830} y={760} at={12} size={22} color={C.gold} />
      </Camera>
      <Sfx name="success" at={0} volume={0.6} />
      <Sfx name="swell" at={0} volume={0.3} />
    </AbsoluteFill>
  );
};

// Shared two-lane stage for the rewind section.
const TOP = {y: 300, h: 450};
const BOT = {y: 790, h: 450};
const laneGround = (l: {y: number; h: number}) => l.y + l.h - 50;

// ---------------------------------------------------------------- 6. REWIND — two timelines
export const RewindScene: React.FC = () => {
  const {f, word} = useScene();
  const two = word('rewind', 'Two');
  const vhs = 1 - prog(f, two - 10, 12);
  const scrub = Math.max(0, 1 - f / 26);
  const split = prog(f, two - 4, 16, EASE.inOut);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - split, transform: `translateX(${Math.sin(f * 1.7) * 14 * scrub}px)`}}>
        <QuestHUD value={lerp(1000, 0, prog(f, 0, 26, EASE.inOut))} y={470} w={860} />
        <Figure x={lerp(540, 900, prog(f, 0, 26))} y={G} pose={walk(-f / 6)} facing={1} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: split}}>
        <Lane y={TOP.y} h={TOP.h} title="No savings" active={1} />
        <Lane y={BOT.y} h={BOT.h} title="£1,000 saved" active={1} color={C.gold} />
        {[TOP, BOT].map((l, i) => (
          <React.Fragment key={i}>
            <Figure x={330} y={laneGround(l)} pose={idle(pose('surprised'), f / 30, i)} scale={0.72} expression="surprised" />
            <Phone x={620} y={laneGround(l) - 120} s={0.9} rot={-10} crack={1} />
          </React.Fragment>
        ))}
      </div>
      <Rewind p={vhs * prog(f, 0, 4)} />
      <Sfx name="whoosh" at={0} volume={0.5} rate={0.7} />
      <Sfx name="crack" at={two + 2} volume={0.35} />
      <Sfx name="crack" at={two + 8} volume={0.3} rate={0.9} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. WITHOUT — red lane
export const Without: React.FC = () => {
  const {f, word} = useScene();
  const borrow = word('without', 'borrowing');
  const stress = word('without', 'stress');
  const debt = word('without', 'debt');
  const extra = word('without', 'extra');
  const g = laneGround(TOP);
  const months = Math.floor(clamp((f - extra) / 40) * 3);
  return (
    <AbsoluteFill>
      <Lane y={TOP.y} h={TOP.h} title="No savings" active={1} color={C.red} />
      <Lane y={BOT.y} h={BOT.h} title="£1,000 saved" active={0} color={C.gold} o={0.5} />
      <Figure x={250} y={g} pose={blend(pose('stand'), pose('slump'), prog(f, stress, 14))} scale={0.72} expression="worried" />
      <Pill x={560} y={TOP.y + 120} text="Borrowing" at={borrow} size={26} accent="red" dark />
      <Pill x={560} y={TOP.y + 200} text="Stress" at={stress} size={26} accent="red" dark />
      <Pill x={560} y={TOP.y + 280} text="Debt + interest" at={debt} size={26} accent="red" dark />
      {Array.from({length: 3}, (_, i) => (
        <Txt key={i} x={830} y={TOP.y + 130 + i * 90} text={`Month ${i + 1}: + interest`} size={26} color={C.red} align="center" o={i < months || (i === 0 && f > extra) ? 1 : 0} />
      ))}
      <Figure x={330} y={laneGround(BOT)} pose={pose('stand')} scale={0.72} opacity={0.35} />
      <Phone x={620} y={laneGround(BOT) - 120} s={0.9} rot={-10} crack={1} o={0.35} />
      <Sfx name="error" at={borrow} volume={0.35} />
      <Sfx name="error" at={stress} volume={0.3} rate={0.9} />
      <Sfx name="error" at={debt} volume={0.35} rate={0.8} />
      <Sfx name="tick" at={extra + 2} volume={0.3} />
      <Sfx name="tick" at={extra + 42} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. WITH — gold lane
export const With: React.FC = () => {
  const {f, word} = useScene();
  const pays = word('with', 'pays');
  const drops = word('with', 'drops');
  const g = laneGround(BOT);
  const value = lerp(1000, 850, prog(f, drops, 20, EASE.inOut));
  return (
    <AbsoluteFill>
      <Lane y={TOP.y} h={TOP.h} title="No savings" active={0} o={0.45} />
      <Figure x={250} y={laneGround(TOP)} pose={pose('slump')} scale={0.72} expression="worried" opacity={0.35} />
      <Lane y={BOT.y} h={BOT.h} title="£1,000 saved" active={1} color={C.gold} />
      <Figure x={250} y={g} pose={blend(pose('stand'), pose('tap'), prog(f, pays - 6, 8))} scale={0.72} expression={f > pays + 10 ? 'happy' : 'neutral'} />
      <Phone x={400} y={g - 170} s={0.55} rot={-4} crack={1} o={prog(f, pays - 8, 8)} />
      <Bar x={720} y={BOT.y + 190} w={420} h={40} p={value / 1000} value={gbp(value)} title="Quest bar" />
      <Pill x={720} y={BOT.y + 300} text="Paid · £150" at={pays + 4} size={26} accent="green" />
      <Sfx name="tap" at={pays} volume={0.5} />
      <Sfx name="register" at={pays + 4} volume={0.35} />
      <Sfx name="whoosh-soft" at={drops} volume={0.3} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. REFILL — 8 weeks
export const Refill: React.FC = () => {
  const {f, word} = useScene();
  const full = word('refill', 'full');
  const wk = Math.min(8, 1 + Math.floor(prog(f, 0, full - 2, EASE.inOut) * 8));
  const value = Math.min(1000, 850 + wk * 20);
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 5)}>
        <Calendar x={540} y={760} top="WEEK" big={`${wk}`} s={1.4} accent={wk === 8 ? C.gold : C.ink} />
        <QuestHUD value={value} y={470} w={860} flash={f >= full ? clamp(1 - (f - full) / 10) : 0} />
        <Burst x={540} y={470} at={full} color={C.gold} n={14} r={260} />
      </Camera>
      {Array.from({length: 7}, (_, i) => (
        <Sfx key={i} name="paper" at={Math.round(((i + 1) / 8) * (full - 2))} volume={0.25} />
      ))}
      <Sfx name="chime" at={full} volume={0.5} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. POINT — options
export const Point: React.FC = () => {
  const {f, word} = useScene();
  const stuff = word('point', 'stuff');
  const options = word('point', 'options');
  const fade = 1 - prog(f, stuff + 6, 12);
  const fan = prog(f, options - 4, 16, EASE.out);
  const doors = [
    {x: 230, y: 560, label: 'Repairs', icon: <Wrench x={0} y={0} s={0.45} glowS={0} />},
    {x: 540, y: 470, label: 'Travel', icon: <Bus x={0} y={0} s={0.42} glowS={0} />},
    {x: 850, y: 560, label: 'Time', icon: <Clock x={0} y={0} s={0.45} glowS={0} hours={f / 8} />},
  ];
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 6)}>
        <Ground y={G} />
        <Figure x={540} y={G} pose={idle(pose(f > options ? 'cheer' : 'stand'), f / 30)} expression="happy" />
        <Bar x={540} y={G - 420} w={320} h={34} p={1} value="£1,000" />
        <Trainer x={300} y={540} s={0.9} o={fade} />
        <Gamepad x={780} y={540} s={0.9} o={fade} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(f, stuff, 8) * fade}}>
          <line x1={210} y1={600} x2={390} y2={480} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          <line x1={690} y1={600} x2={870} y2={480} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
        </svg>
        {doors.map((d, i) => {
          const t = clamp(fan * 1.4 - i * 0.2);
          if (t <= 0) return null;
          return (
            <React.Fragment key={d.label}>
              <ArrowPath x1={540} y1={G - 470} x2={lerp(540, d.x, t)} y2={lerp(G - 470, d.y + 110, t)} p={1} color={C.gold} w={5} curve={0} />
              <div style={{position: 'absolute', inset: 0, opacity: t}}>
                <Badge x={d.x} y={d.y} r={82} accent={C.gold} s={lerp(0.6, 1, t)} />
                <div style={{position: 'absolute', left: d.x, top: d.y, transform: `scale(${lerp(0.6, 1, t)})`, transformOrigin: '0 0'}}>{d.icon}</div>
                <Txt x={d.x} y={d.y - 125} text={d.label} size={32} color={C.gold} />
              </div>
            </React.Fragment>
          );
        })}
      </Camera>
      <Sfx name="whoosh-soft" at={stuff + 6} volume={0.3} />
      <Sfx name="swell" at={options - 6} volume={0.3} />
      <Sfx name="pop" at={options} volume={0.4} />
      <Sfx name="pop" at={options + 4} volume={0.35} rate={1.1} />
      <Sfx name="pop" at={options + 8} volume={0.3} rate={1.2} />
    </AbsoluteFill>
  );
};

/** Warning triangle that shrinks into a small "hassle" tag. */
const Warning: React.FC<{x: number; y: number; s: number; color: string; o?: number}> = ({x, y, s, color, o = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o}}>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0,-150 L170,140 L-170,140 Z" fill={C.fill} stroke={color} strokeWidth={14} strokeLinejoin="round" />
      <line x1={0} y1={-50} x2={0} y2={50} stroke={color} strokeWidth={22} strokeLinecap="round" />
      <circle cx={0} cy={95} r={13} fill={color} />
    </g>
  </svg>
);

// ---------------------------------------------------------------- 11. END
export const End: React.FC = () => {
  const {f, word} = useScene();
  const into = word('end', 'into');
  const inconv = word('end', 'inconveniences');
  const what = word('end', 'What');
  const shrink = prog(f, into, 18, EASE.inOut);
  const s = lerp(1.25, 0.32, shrink);
  const col = shrink < 0.5 ? C.red : C.inkSoft;
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 7)}>
        <Warning x={540} y={lerp(720, 640, shrink)} s={s} color={col} o={1 - prog(f, what + 2, 10)} />
        <Kicker x={540} y={lerp(980, 740, shrink)} text={shrink < 0.5 ? 'Emergency' : 'Inconvenience'} size={lerp(40, 28, shrink)} color={col} opacity={1 - prog(f, what + 2, 10)} />
        <Pill x={540} y={860} text="£1,000 saved" at={into + 20} size={28} accent="gold" out={what + 4} />
        <Headline x={540} y={760} text="What would *yours* / protect you from?" at={what + 18} size={80} />
      </Camera>
      <Sfx name="error" at={2} volume={0.3} />
      <Sfx name="whoosh-soft" at={into} volume={0.35} />
      <Sfx name="pop" at={inconv} volume={0.3} />
      <Sfx name="chime" at={what + 18} volume={0.35} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ALT OPENING (variant B: method-first)
export const CountUp: React.FC = () => {
  const {f, word} = useScene();
  const fifty = word('hook', 'Fifty');
  const thousand = word('hook', 'thousand');
  const span = Math.max(18, thousand - fifty);
  const N = 12;
  const v = 20 * Math.round((20 + 980 * prog(f, fifty, span, EASE.inOut)) / 20); // whole £20 notes
  return (
    <AbsoluteFill>
      <Camera {...drift(f, 3, 8)}>
        {Array.from({length: N}).map((_, i) => {
          const t0 = i === 0 ? -99 : fifty + (i * span) / N;
          const k = prog(f, t0, 8, EASE.out);
          if (k <= 0) return null;
          const jx = Math.sin(i * 2.7) * 12;
          const rot = i === 0 ? Math.sin(f / 10) * 4 * (1 - prog(f, fifty, 10)) : Math.sin(i * 1.9) * 5;
          return <Note key={i} x={540 + jx} y={lerp(560, 880 - i * 16, k)} s={1.35} rot={rot} o={k} value="£20" />;
        })}
        <Counter x={540} y={400} value={v} at={2} size={140} color={C.gold} label="Saved" format={(x) => `£${Math.round(x).toLocaleString('en-GB')}`} bump={thousand} />
        <Kicker x={540} y={1010} text="× 50 weeks" at={fifty} size={34} color={C.gold} />
      </Camera>
      <Burst x={540} y={740} at={thousand} color={C.gold} />
      <Sfx name="paper" at={2} volume={0.4} />
      <Sfx name="coins" at={thousand} volume={0.4} />
    </AbsoluteFill>
  );
};
