import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, STROKE, glow} from '../../engine/theme';
import {L, Pose, PoseName, POSES, solve} from './rig';

export type Expression = 'neutral' | 'happy' | 'surprised' | 'worried' | 'determined' | 'sad' | 'focused';

type Props = {
  x: number;
  y: number; // ground line
  pose?: Pose | PoseName;
  scale?: number;
  facing?: 1 | -1;
  expression?: Expression;
  color?: string;
  backColor?: string;
  opacity?: number;
  glowStrength?: number;
  /** Rendered at the front hand (stays upright when facing left). */
  hand?: React.ReactNode;
  /** Rendered at the back hand. */
  handBack?: React.ReactNode;
  /** Optional small marker floating above the head (e.g. "?", "!"). */
  above?: React.ReactNode;
  blinkSeed?: number;
  /** Ground shadow. */
  shadow?: boolean;
};

const pts = (p: [number, number][]) => p.map((q) => q.join(',')).join(' ');

/** The FINQUEST character: rounded white figure with a simple, expressive face. */
export const Figure: React.FC<Props> = ({
  x,
  y,
  pose = 'stand',
  scale = 1,
  facing = 1,
  expression = 'neutral',
  color = C.ink,
  backColor,
  opacity = 1,
  glowStrength = 1,
  hand,
  handBack,
  above,
  blinkSeed = 0,
  shadow = true,
}) => {
  const frame = useCurrentFrame();
  const p: Pose = typeof pose === 'string' ? (POSES[pose] as Pose) : pose;
  const j = solve(p);
  const back = backColor ?? (color === C.ink ? C.back : color);
  const headTilt = p.lean + p.head;
  // auto blink roughly every 3.4s, offset per character
  const cyc = (frame + blinkSeed * 37) % 102;
  const blink = cyc < 4 && expression !== 'happy';

  const eyes = () => {
    const ex1 = 7,
      ex2 = 19,
      ey = -3;
    const dark = C.dark;
    if (expression === 'happy')
      return (
        <g stroke={dark} strokeWidth={3.4} fill="none" strokeLinecap="round">
          <path d={`M${ex1 - 4},${ey + 1} Q${ex1},${ey - 5} ${ex1 + 4},${ey + 1}`} />
          <path d={`M${ex2 - 4},${ey + 1} Q${ex2},${ey - 5} ${ex2 + 4},${ey + 1}`} />
          <path d={`M${ex1 + 2},${ey + 11} Q${(ex1 + ex2) / 2 + 2},${ey + 17} ${ex2 + 2},${ey + 10}`} />
        </g>
      );
    if (blink)
      return (
        <g stroke={dark} strokeWidth={3.2} strokeLinecap="round">
          <line x1={ex1 - 3.5} y1={ey} x2={ex1 + 3.5} y2={ey} />
          <line x1={ex2 - 3.5} y1={ey} x2={ex2 + 3.5} y2={ey} />
        </g>
      );
    const big = expression === 'surprised';
    return (
      <g fill={dark}>
        <ellipse cx={ex1} cy={ey} rx={big ? 4.6 : 3.5} ry={big ? 6.4 : 5.2} />
        <ellipse cx={ex2} cy={ey} rx={big ? 4.6 : 3.5} ry={big ? 6.4 : 5.2} />
        {big ? <ellipse cx={(ex1 + ex2) / 2 + 2} cy={ey + 15} rx={3.6} ry={4.6} /> : null}
        {expression === 'worried' || expression === 'sad' ? (
          <g stroke={dark} strokeWidth={3} strokeLinecap="round" fill="none">
            <line x1={ex1 - 5} y1={ey - 9} x2={ex1 + 4} y2={ey - 12} />
            <line x1={ex2 - 4} y1={ey - 12} x2={ex2 + 5} y2={ey - 9} />
            {expression === 'sad' ? <path d={`M${ex1 + 2},${ey + 15} Q${(ex1 + ex2) / 2 + 2},${ey + 10} ${ex2 + 2},${ey + 15}`} /> : null}
          </g>
        ) : null}
        {expression === 'determined' || expression === 'focused' ? (
          <g stroke={dark} strokeWidth={3} strokeLinecap="round">
            <line x1={ex1 - 5} y1={ey - 12} x2={ex1 + 4} y2={ey - 9} />
            <line x1={ex2 - 4} y1={ey - 9} x2={ex2 + 5} y2={ey - 12} />
          </g>
        ) : null}
      </g>
    );
  };

  const handF = j.armF[2];
  const handB = j.armB[2];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 0,
        height: 0,
        opacity,
      }}
    >
      {shadow ? (
        <div
          style={{
            position: 'absolute',
            left: -52 * scale,
            top: -6 * scale,
            width: 104 * scale,
            height: 12 * scale,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(255,255,255,0.18), rgba(255,255,255,0) 70%)',
            opacity: Math.max(0, 1 - (p.lift ?? 0) / 60),
          }}
        />
      ) : null}
      <div style={{position: 'absolute', left: 0, top: 0, transform: `scale(${scale * facing}, ${scale})`, transformOrigin: '0 0'}}>
        <svg
          width={400}
          height={420}
          viewBox="-200 -380 400 420"
          style={{position: 'absolute', left: -200, top: -380, overflow: 'visible', filter: glowStrength > 0 ? glow(glowStrength) : undefined}}
        >
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polyline points={pts(j.legB)} stroke={back} strokeWidth={STROKE.limb} />
            <polyline points={pts(j.armB)} stroke={back} strokeWidth={STROKE.limb} />
            <line x1={j.hip[0]} y1={j.hip[1] - 8} x2={j.neck[0]} y2={j.neck[1] + 6} stroke={color} strokeWidth={STROKE.torso} />
            <polyline points={pts(j.legF)} stroke={color} strokeWidth={STROKE.limb} />
          </g>
          <g transform={`translate(${j.head[0]},${j.head[1]}) rotate(${headTilt})`}>
            <circle r={L.headR} fill={color} />
            {eyes()}
          </g>
          <polyline points={pts(j.armF)} stroke={color} strokeWidth={STROKE.limb} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
        {handBack ? (
          <div style={{position: 'absolute', left: handB[0], top: handB[1], transform: `scale(${facing}, 1)`}}>{handBack}</div>
        ) : null}
        {hand ? <div style={{position: 'absolute', left: handF[0], top: handF[1], transform: `scale(${facing}, 1)`}}>{hand}</div> : null}
        {above ? (
          <div style={{position: 'absolute', left: j.head[0], top: j.head[1] - 70, transform: `scale(${facing}, 1)`}}>{above}</div>
        ) : null}
      </div>
    </div>
  );
};

/** Where the front hand of a posed figure lands in scene coordinates. */
export const handPos = (x: number, y: number, pose: Pose | PoseName, scale = 1, facing: 1 | -1 = 1) => {
  const p: Pose = typeof pose === 'string' ? (POSES[pose] as Pose) : pose;
  const j = solve(p);
  return [x + j.armF[2][0] * scale * facing, y + j.armF[2][1] * scale] as const;
};
