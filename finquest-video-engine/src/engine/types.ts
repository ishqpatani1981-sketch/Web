// Pure data types — no React here, so Node scripts can import video scripts.

export type Accent = 'gold' | 'green' | 'red';

/**
 * One narration sentence/phrase. `say` is exactly what the voice speaks
 * (numbers spelled out for reliable pronunciation). `show` is the subtitle
 * text; mark words with *gold*, +green+ or ~red~ to colour them, and use
 * " / " to force a subtitle line break.
 */
export type Beat = {
  id: string;
  say: string;
  show?: string;
  /** Extra silence (seconds) inserted after this beat — use before reveals. */
  pause?: number;
};

export type TransitionName =
  | 'cut'
  | 'fade'
  | 'slide-left'
  | 'slide-up'
  | 'zoom-in'
  | 'zoom-out'
  | 'iris'
  | 'wipe'
  | 'blur'
  | 'flash';

export type SceneSpec = {
  id: string;
  /** Beat that opens this scene. The scene runs until the next scene's beat. */
  from: string;
  transition?: TransitionName;
  /** Seconds the visual leads the narration (default 0.12). */
  lead?: number;
  /** One-line storyboard description (exported to content/storyboards). */
  board: string;
};

export type Hook = {
  id: string;
  say: string;
  show: string;
  why: string;
};

export type VariantSpec = {
  id: string; // e.g. "B"
  label: string;
  /** Replace the first beat's narration with another hook. */
  hook?: string; // Hook.id
  /** Alternative opening scene component key (registered in the video's index). */
  opening?: string;
  /** Voice speed multiplier (pacing test). */
  speed?: number;
  /** Multiplier for scripted pauses (pacing test). */
  pauseScale?: number;
  maxGap?: number;
};

export type Mood = 'curious' | 'uplifting' | 'tense' | 'playful' | 'warm';

export type VideoScript = {
  id: string; // "v01"
  number: number;
  slug: string;
  title: string; // working title
  concept: string; // the visual idea in one sentence
  mood: Mood;
  beats: Beat[];
  scenes: SceneSpec[];
  /** Seconds after the last word before the video ends. */
  outro?: number;
  /** Narration tempo multiplier applied to the TTS take (1 = as generated). */
  speed?: number;
  /** Longest silence kept between phrases, seconds (default 0.3). */
  maxGap?: number;
  hooks: Hook[]; // hooks[0] is the one used in the main cut
  hookPick: string; // which hook is strongest and why
  variants?: VariantSpec[];
  publish: {
    titles: string[];
    caption: string;
    hashtags: string[];
    cover: {lines: string[]; scene: string; at: number /* seconds into scene */};
  };
  facts: {claim: string; check: string}[]; // financial accuracy log
};

// ---- Timing produced by scripts/build_voice.py ----
export type TWord = {t: string; s: number; e: number};
export type TBeat = {id: string; s: number; e: number; words: TWord[]};
export type TSub = {t: string; s: number; e: number; style?: Accent; brk?: boolean; beat: string};
export type Timing = {
  id: string;
  variant: string;
  duration: number;
  voice: string; // path under public/
  music: string; // path under public/
  beats: TBeat[];
  subs: TSub[];
  speech: [number, number][]; // voiced segments for ducking
};
