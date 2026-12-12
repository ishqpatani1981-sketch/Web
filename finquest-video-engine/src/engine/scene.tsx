import React, {createContext, useContext} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {TBeat, Timing} from './types';

type SceneCtx = {
  timing: Timing;
  start: number; // absolute frame where the scene begins
  dur: number; // scene length in frames (excluding exit overlap)
  id: string;
};

const Ctx = createContext<SceneCtx | null>(null);
export const SceneProvider = Ctx.Provider;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9£%]/g, '');

/**
 * Hook for scene components. Everything is in frames *relative to the scene*.
 *   const {f, cue, word, dur} = useScene();
 *   cue('growth')         -> frame where beat "growth" starts
 *   cue('growth', 0.5)    -> half a second later
 *   end('growth')         -> frame where beat "growth" ends
 *   word('growth', 'interest') -> frame where that word is spoken
 */
export const useScene = () => {
  const ctx = useContext(Ctx);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!ctx) throw new Error('useScene outside a scene');
  const beat = (id: string): TBeat => {
    const b = ctx.timing.beats.find((x) => x.id === id);
    if (!b) throw new Error(`Unknown beat "${id}" in scene ${ctx.id}`);
    return b;
  };
  const toLocal = (sec: number) => Math.round(sec * fps) - ctx.start;
  const cue = (id: string, offset = 0) => toLocal(beat(id).s + offset);
  const end = (id: string, offset = 0) => toLocal(beat(id).e + offset);
  const word = (id: string, w: string | number, offset = 0) => {
    const b = beat(id);
    if (typeof w === 'number') {
      const ww = b.words[Math.min(w, b.words.length - 1)];
      return toLocal((ww ? ww.s : b.s) + offset);
    }
    const target = norm(w);
    // 1) exact word  2) hyphenated / multi-word sequence ("fifty-two" spoken as "fifty" "two")  3) prefix match
    let hit = b.words.find((x) => norm(x.t) === target);
    const parts = w.split(/[-\s]+/).map(norm).filter(Boolean);
    if (!hit && parts.length > 1) {
      const i = b.words.findIndex((_, k) => parts.every((p, j) => b.words[k + j] && norm(b.words[k + j].t) === p));
      if (i >= 0) hit = b.words[i];
    }
    if (!hit) hit = b.words.find((x) => norm(x.t).startsWith(target) || (target.startsWith(norm(x.t)) && norm(x.t).length > 2));
    return toLocal((hit ? hit.s : b.s) + offset);
  };
  return {f: frame, fps, dur: ctx.dur, cue, end, word, sec: (s: number) => Math.round(s * fps)};
};
