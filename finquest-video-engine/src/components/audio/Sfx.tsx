import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

/** Names of the procedurally generated, original SFX in public/sfx (see scripts/make_sfx.py). */
export type SfxName =
  | 'coin'
  | 'coins'
  | 'chime'
  | 'success'
  | 'whoosh'
  | 'whoosh-soft'
  | 'pop'
  | 'tick'
  | 'impact'
  | 'riser'
  | 'error'
  | 'tap'
  | 'paper'
  | 'thud'
  | 'click'
  | 'crack'
  | 'rain'
  | 'register'
  | 'step'
  | 'swell';

/** Plays a sound effect at a scene-relative frame. */
export const Sfx: React.FC<{name: SfxName; at: number; volume?: number; rate?: number}> = ({name, at, volume = 0.6, rate = 1}) => {
  if (!Number.isFinite(at)) return null;
  return (
    <Sequence from={Math.round(at)} durationInFrames={150} layout="none" name={`sfx:${name}`}>
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} playbackRate={rate} />
    </Sequence>
  );
};
