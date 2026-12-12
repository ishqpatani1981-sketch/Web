import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Background, Grain} from '../components/fx/Background';
import {Subtitles} from '../components/typography/Subtitles';
import {SceneFrame, TDUR} from '../components/transitions/SceneFrame';
import {SceneProvider} from './scene';
import {ensureFonts} from './fonts';
import type {Timing, VideoScript} from './types';

export type SceneMap = Record<string, React.FC>;

export type VideoEntry = {
  script: VideoScript;
  scenes: SceneMap;
  /** Alternative opening scenes for A/B tests, keyed by VariantSpec.opening. */
  openings?: SceneMap;
  bg?: React.ComponentProps<typeof Background>;
};

export type ShellProps = {
  videoId: string;
  variant: string; // "A" = main cut
  timing: Timing | null;
  subtitles: boolean;
  /** For cover/thumbnail stills: hide subtitles and overlay a title. */
  cover?: boolean;
};

export const sceneWindows = (entry: VideoEntry, timing: Timing, fps: number, total: number) => {
  const specs = entry.script.scenes;
  const starts = specs.map((s, i) => {
    if (i === 0) return 0;
    const b = timing.beats.find((x) => x.id === s.from);
    if (!b) throw new Error(`Scene ${s.id} references missing beat ${s.from}`);
    return Math.max(1, Math.round((b.s - (s.lead ?? 0.12)) * fps));
  });
  return specs.map((s, i) => ({spec: s, start: starts[i], end: i < specs.length - 1 ? starts[i + 1] : total}));
};

/** Music gain with ducking under narration. */
const musicGain = (t: number, timing: Timing, base: number, duckTo: number) => {
  const pad = 0.12;
  const ramp = 0.28;
  let d = Infinity; // distance (s) to nearest speech segment, 0 if inside
  for (const [a, b] of timing.speech) {
    if (t >= a - pad && t <= b + pad) {
      d = 0;
      break;
    }
    d = Math.min(d, Math.abs(t - (a - pad)), Math.abs(t - (b + pad)));
  }
  const k = d === 0 ? 0 : Math.min(1, d / ramp); // 0 = ducked, 1 = full
  const fadeIn = Math.min(1, t / 0.6);
  const fadeOut = Math.min(1, Math.max(0, (timing.duration - t) / 1.6));
  return base * (duckTo + (1 - duckTo) * k) * fadeIn * fadeOut;
};

export const VideoShell: React.FC<ShellProps & {entry: VideoEntry}> = ({entry, variant, timing, subtitles, cover}) => {
  ensureFonts();
  const {fps, durationInFrames} = useVideoConfig();
  if (!timing) {
    return (
      <AbsoluteFill style={{background: '#000', color: '#fff', fontSize: 40, padding: 80, fontFamily: 'sans-serif'}}>
        Missing timing for {entry.script.id}. Run the narration pipeline (see docs/PRODUCTION.md).
      </AbsoluteFill>
    );
  }
  const v = entry.script.variants?.find((x) => x.id === variant);
  const windows = sceneWindows(entry, timing, fps, durationInFrames);
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <Background {...entry.bg} />
      {windows.map((w, i) => {
        let Comp = entry.scenes[w.spec.id];
        if (i === 0 && v?.opening && entry.openings?.[v.opening]) Comp = entry.openings[v.opening];
        if (!Comp) throw new Error(`No component for scene ${w.spec.id}`);
        const next = windows[i + 1];
        const outT = next ? next.spec.transition ?? 'fade' : null;
        const overlap = outT ? TDUR[outT] : 0;
        const dur = w.end - w.start;
        return (
          <Sequence key={w.spec.id} from={w.start} durationInFrames={dur + overlap} name={w.spec.id}>
            <SceneProvider value={{timing, start: w.start, dur, id: w.spec.id}}>
              <SceneFrame inT={i === 0 ? 'cut' : w.spec.transition ?? 'fade'} outT={outT} dur={dur}>
                <Comp />
              </SceneFrame>
            </SceneProvider>
          </Sequence>
        );
      })}
      <Grain />
      {cover ? null : <Subtitles subs={timing.subs} hidden={!subtitles} />}
      {cover ? null : (
        <>
          <Audio src={staticFile(timing.voice)} volume={1} />
          <Audio src={staticFile(timing.music)} volume={(f) => musicGain(f / fps, timing, 0.5, 0.28)} />
        </>
      )}
    </AbsoluteFill>
  );
};
