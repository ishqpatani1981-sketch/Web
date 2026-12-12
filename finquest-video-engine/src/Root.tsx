import React from 'react';
import {Composition, Folder, staticFile} from 'remotion';
import {FPS, H, W} from './engine/theme';
import {ShellProps, VideoShell} from './engine/VideoShell';
import type {Timing} from './engine/types';
import {VIDEOS} from './videos';
import {StyleSheet} from './dev/StyleSheet';
import {Cover} from './engine/Cover';

const timingPath = (id: string, variant: string) => `timing/${id}${variant === 'A' ? '' : '-' + variant}.json`;

const loadTiming = async (id: string, variant: string): Promise<Timing | null> => {
  try {
    const r = await fetch(staticFile(timingPath(id, variant)));
    if (!r.ok) return null;
    return (await r.json()) as Timing;
  } catch {
    return null;
  }
};

export const Root: React.FC = () => (
  <>
    <Folder name="finquest">
      {Object.values(VIDEOS).flatMap((entry) => {
        const vars = ['A', ...(entry.script.variants ?? []).map((v) => v.id)];
        return vars.map((variant) => {
          const id = `${entry.script.id}${variant === 'A' ? '' : '-' + variant}`;
          return (
            <Composition<any, ShellProps>
              key={id}
              id={id}
              component={(p: ShellProps) => <VideoShell {...p} entry={entry} />}
              width={W}
              height={H}
              fps={FPS}
              durationInFrames={FPS * 10}
              defaultProps={{videoId: entry.script.id, variant, timing: null, subtitles: true}}
              calculateMetadata={async ({props}) => {
                const timing = await loadTiming(entry.script.id, variant);
                return {
                  props: {...props, timing},
                  durationInFrames: timing ? Math.ceil(timing.duration * FPS) : FPS * 10,
                };
              }}
            />
          );
        });
      })}
    </Folder>
    <Folder name="covers">
      {Object.values(VIDEOS).map((entry) => (
        <Composition<any, ShellProps>
          key={entry.script.id}
          id={`${entry.script.id}-cover`}
          component={(p: ShellProps) => <Cover {...p} entry={entry} />}
          width={W}
          height={H}
          fps={FPS}
          durationInFrames={FPS * 10}
          defaultProps={{videoId: entry.script.id, variant: 'A', timing: null, subtitles: false, cover: true}}
          calculateMetadata={async ({props}) => {
            const timing = await loadTiming(entry.script.id, 'A');
            return {props: {...props, timing}, durationInFrames: timing ? Math.ceil(timing.duration * FPS) : FPS * 10};
          }}
        />
      ))}
    </Folder>
    <Folder name="dev">
      {[0, 1, 2].map((p) => (
        <Composition key={p} id={`style-${p}`} component={StyleSheet} width={W} height={H} fps={FPS} durationInFrames={60} defaultProps={{page: p}} />
      ))}
    </Folder>
  </>
);
