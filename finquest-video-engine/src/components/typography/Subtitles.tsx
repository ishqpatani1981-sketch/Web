import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, LAYOUT} from '../../engine/theme';
import type {TSub} from '../../engine/types';

type Chunk = {words: TSub[]; s: number; e: number};

/** Group timed words into short, readable chunks (1–3 words, ≤ ~18 chars). */
export const chunkSubs = (subs: TSub[], maxWords = 3, maxChars = 18): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: TSub[] = [];
  const flush = () => {
    if (cur.length) chunks.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e});
    cur = [];
  };
  subs.forEach((w, i) => {
    const prev = subs[i - 1];
    const chars = cur.reduce((a, x) => a + x.t.length + 1, 0) + w.t.length;
    const newBeat = prev && prev.beat !== w.beat;
    const gap = prev ? w.s - prev.e : 0;
    const prevEnds = prev ? /[.!?]$/.test(prev.t) : false;
    const prevComma = prev ? /[,;:—]$/.test(prev.t) : false;
    if (cur.length && (w.brk || newBeat || prevEnds || gap > 0.35 || cur.length >= maxWords || chars > maxChars || (prevComma && cur.length >= 2))) flush();
    cur.push(w);
  });
  flush();
  // display window: from first word until the next chunk starts (bounded)
  return chunks.map((c, i) => {
    const next = chunks[i + 1];
    const e = next ? Math.min(next.s, c.e + 0.7) : c.e + 0.8;
    return {...c, s: c.s - 0.06, e};
  });
};

export const Subtitles: React.FC<{subs: TSub[]; y?: number; size?: number; hidden?: boolean}> = ({subs, y = LAYOUT.subtitleY, size = 68, hidden}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const chunks = useMemo(() => chunkSubs(subs), [subs]);
  if (hidden) return null;
  const c = chunks.find((k) => t >= k.s && t < k.e);
  if (!c) return null;
  const age = (t - c.s) * fps;
  const enter = Math.min(1, age / 4);
  const exitIn = (c.e - t) * fps;
  const exit = Math.min(1, exitIn / 3);
  return (
    <div
      style={{
        position: 'absolute',
        left: 540,
        top: y,
        width: LAYOUT.subtitleMaxW,
        transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * enter})`,
        opacity: Math.min(enter, exit),
        textAlign: 'center',
        fontFamily: FONT.ui,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.12,
        letterSpacing: -size * 0.01,
      }}
    >
      {c.words.map((w, i) => {
        const spoken = t >= w.s - 0.02;
        const col = w.style ? C[w.style] : C.ink;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: i < c.words.length - 1 ? size * 0.26 : 0,
              color: col,
              opacity: spoken ? 1 : 0.38,
              WebkitTextStroke: `${size * 0.13}px rgba(0,0,0,0.92)`,
              paintOrder: 'stroke fill',
              textShadow: '0 5px 0 rgba(0,0,0,0.55)',
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};
