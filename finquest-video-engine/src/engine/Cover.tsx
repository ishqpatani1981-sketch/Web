import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from './theme';
import {parseMarkup} from './markup';
import {ShellProps, VideoEntry, VideoShell} from './VideoShell';

/** Thumbnail: a frame of the video with a bold, crisp title (no glow). */
export const Cover: React.FC<ShellProps & {entry: VideoEntry}> = (p) => {
  const lines = p.entry.script.publish.cover.lines;
  return (
    <AbsoluteFill>
      <VideoShell {...p} cover subtitles={false} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.55) 26%, rgba(0,0,0,0) 42%)'}} />
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 300,
          fontFamily: FONT.ui,
          fontWeight: 800,
          fontSize: 104,
          lineHeight: 1.02,
          letterSpacing: -3,
          color: C.ink,
          textAlign: 'center',
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>
            {parseMarkup(l).map((w, j) => (
              <span key={j} style={{color: w.style ? C[w.style] : C.ink}}>
                {w.t + ' '}
              </span>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
