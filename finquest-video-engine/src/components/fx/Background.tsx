import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, H, W} from '../../engine/theme';
import {rnd} from '../../engine/anim';

type Props = {
  /** Horizontal centres of the soft light shafts (0..1 of width). */
  shafts?: number[];
  /** 0..1 overall brightness of the shafts. */
  light?: number;
  grid?: boolean;
  dust?: boolean;
  seed?: number;
};

/** Deep-black stage: soft light shafts, faint dot grid, drifting dust, vignette, film grain. */
export const Background: React.FC<Props> = ({shafts = [0.28, 0.7], light = 1, grid = true, dust = true, seed = 1}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* light shafts */}
      {shafts.map((x, i) => {
        const drift = Math.sin(t * 0.23 + i * 2.1 + seed) * 26;
        const breathe = 0.85 + 0.15 * Math.sin(t * 0.4 + i * 1.7);
        const w = 300 + 90 * ((i + seed) % 3);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x * W - w / 2 + drift,
              top: -260,
              width: w,
              height: H * 0.92,
              transform: `rotate(${(i % 2 ? -1 : 1) * (4 + i)}deg)`,
              transformOrigin: '50% 0%',
              background: `linear-gradient(180deg, rgba(255,255,255,${0.085 * light * breathe}) 0%, rgba(255,255,255,${0.035 * light * breathe}) 45%, rgba(255,255,255,0) 100%)`,
              filter: 'blur(38px)',
            }}
          />
        );
      })}
      {/* floor glow */}
      <div
        style={{
          position: 'absolute',
          left: -200,
          right: -200,
          top: H * 0.5,
          height: H * 0.5,
          background: 'radial-gradient(ellipse at 50% 20%, rgba(255,255,255,0.035), rgba(0,0,0,0) 60%)',
        }}
      />
      {grid ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <pattern id="fq-dots" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="1.5" fill="rgba(255,255,255,0.075)" />
            </pattern>
            <radialGradient id="fq-dotmask" cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#fff" stopOpacity="1" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id="fq-mask">
              <rect width={W} height={H} fill="url(#fq-dotmask)" />
            </mask>
          </defs>
          <rect width={W} height={H} fill="url(#fq-dots)" mask="url(#fq-mask)" />
        </svg>
      ) : null}
      {dust ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 28}).map((_, i) => {
            const sx = rnd(i * 3.1 + seed) * W;
            const sp = 6 + rnd(i * 7.3 + seed) * 16;
            const y = (H - ((t * sp + rnd(i * 1.7 + seed) * H) % H)) % H;
            const x = sx + Math.sin(t * 0.5 + i) * 18;
            const r = 1 + rnd(i * 5.9) * 1.8;
            const o = 0.08 + 0.22 * rnd(i * 2.3) * (0.6 + 0.4 * Math.sin(t * 1.3 + i));
            return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={o} />;
          })}
        </svg>
      ) : null}
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.72) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Film grain overlay — pre-baked noise tiles shifted every frame. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const f = useCurrentFrame();
  const tile = f % 4;
  const ox = Math.floor(rnd(f * 1.3) * 256);
  const oy = Math.floor(rnd(f * 2.7) * 256);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity, overflow: 'hidden'}}>
      {/* grain tiles are (W+256)x(H+256) so any offset still covers the frame */}
      <Img
        src={staticFile(`grain/grain${tile}.png`)}
        style={{position: 'absolute', left: -ox, top: -oy, width: W + 256, height: H + 256}}
      />
    </AbsoluteFill>
  );
};
