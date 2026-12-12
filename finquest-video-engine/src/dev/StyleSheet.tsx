import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Background, Grain} from '../components/fx/Background';
import {Figure} from '../components/characters/Figure';
import {pose, walk, run} from '../components/characters/rig';
import {Bank, Basket, Calendar, Card, Clock, Coin, Cup, Ground, House, Jar, Note, Phone, Umbrella, Wallet, Scale, Shield, Car, Hourglass, Tag, Percent} from '../components/objects/Props';
import {Counter, Kicker, Pill} from '../components/typography/Type';
import {Chart} from '../components/graphs/Chart';
import {ensureFonts} from '../engine/fonts';
import {C} from '../engine/theme';

/** Visual reference sheet for the FINQUEST design system (render as a still). */
export const StyleSheet: React.FC<{page: number}> = ({page}) => {
  ensureFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      {page === 0 ? (
        <>
          <Kicker x={540} y={300} text="Character system" />
          <Ground y={760} />
          <Figure x={140} y={760} pose="stand" />
          <Figure x={330} y={760} pose={walk(f / 30)} />
          <Figure x={540} y={760} pose={run(f / 24)} expression="determined" />
          <Figure x={760} y={760} pose="think" expression="focused" />
          <Figure x={950} y={760} pose="surprised" expression="surprised" />
          <Ground y={1220} />
          <Figure x={140} y={1220} pose="sit" expression="happy" />
          <Figure x={330} y={1220} pose="hold" hand={<Coin x={0} y={0} r={26} />} />
          <Figure x={540} y={1220} pose="point" />
          <Figure x={760} y={1220} pose="cheer" expression="happy" />
          <Figure x={950} y={1220} pose="slump" expression="sad" facing={-1} />
          <Ground y={1680} />
          <Figure x={200} y={1680} pose="kneel" expression="worried" />
          <Figure x={420} y={1680} pose="shrug" />
          <Figure x={640} y={1680} pose="push" expression="determined" />
          <Figure x={860} y={1680} pose="give" hand={<Note x={30} y={0} s={0.5} />} />
        </>
      ) : null}
      {page === 1 ? (
        <>
          <Kicker x={540} y={260} text="Props" />
          <Coin x={150} y={420} r={40} />
          <Note x={380} y={420} />
          <Wallet x={680} y={420} s={0.8} />
          <Bank x={540} y={720} s={0.8} />
          <Jar x={160} y={760} fill={0.55} s={0.9} />
          <Clock x={900} y={720} s={0.9} hours={4} minutes={10} />
          <Calendar x={170} y={1080} big="2026" top="YEAR" />
          <House x={440} y={1070} lit={1} />
          <Basket x={760} y={1070} s={0.85} />
          <Phone x={150} y={1400} crack={1} />
          <Cup x={330} y={1400} />
          <Card x={560} y={1400} accent={C.gold} />
          <Umbrella x={860} y={1420} s={0.7} accent={C.gold} />
          <Scale x={300} y={1720} s={0.55} tilt={-10} />
          <Shield x={560} y={1700} s={0.7} />
          <Car x={790} y={1700} s={0.6} smoke={1} />
          <Hourglass x={980} y={1700} s={0.6} t={0.4} />
          <Tag x={900} y={1080} text="£3.50" s={0.7} accent={C.red} />
          <Percent x={950} y={420} s={0.6} accent={C.green} />
        </>
      ) : null}
      {page === 2 ? (
        <>
          <Counter x={540} y={330} label="Invested" value={19628} format={(v) => '£' + Math.round(v).toLocaleString('en-GB')} />
          <Pill x={540} y={620} text="Growth on growth" />
          <Pill x={300} y={720} text="-£140 / month" accent="red" dark />
          <Pill x={760} y={720} text="+7% a year" accent="green" />
          <Chart
            x={150}
            y={820}
            w={760}
            h={380}
            max={20000}
            series={[{data: Array.from({length: 45}, (_, i) => 1000 * Math.pow(1.07, i)), color: C.gold, area: true, progress: 1}]}
            xTicks={[{at: 0, label: '16'}, {at: 0.5, label: '38'}, {at: 1, label: '60'}]}
            yLabel="£"
            headFormat={(v) => '£' + Math.round(v).toLocaleString('en-GB')}
          />
          <div style={{position: 'absolute', left: 540, top: 1325, transform: 'translate(-50%,-50%)', fontFamily: 'Manrope', fontWeight: 800, fontSize: 68, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill'}}>
            Growth on <span style={{color: C.gold}}>growth.</span>
          </div>
        </>
      ) : null}
      <Grain />
    </AbsoluteFill>
  );
};
