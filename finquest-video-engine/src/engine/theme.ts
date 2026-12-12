// FINQUEST visual identity — single source of truth for colour, type and layout.
// Change values here to restyle every video.

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
  bg: '#050505',
  bgLift: '#0c0c0c',
  ink: '#FFFFFF', // line art + characters
  inkSoft: 'rgba(255,255,255,0.62)',
  inkFaint: 'rgba(255,255,255,0.28)',
  inkGhost: 'rgba(255,255,255,0.10)',
  fill: '#0A0A0A', // inside of line-art objects
  back: '#BDBDBD', // far-side limbs (depth)
  // Accents — only when they mean something.
  gold: '#F5C451', // money, milestones
  goldDeep: '#C9962B',
  green: '#4ADE80', // growth, good outcome
  red: '#FF5C5C', // loss, mistake, cost
  dark: '#0B0B0B', // text on light pills, eyes
};

export const FONT = {
  ui: 'Manrope',
  num: 'Manrope',
};

// Layout for a 1080x1920 frame. Platform UI (TikTok / Reels / Shorts) covers
// the top ~200px, the bottom ~420px and a column on the right from ~y700.
export const SAFE = {
  top: 250,
  bottom: 1480,
  left: 90,
  right: 930, // keep key content left of the action buttons
};

export const LAYOUT = {
  ground: 1110, // y of the dashed floor line
  counterY: 430, // big numbers / kickers
  subtitleY: 1325, // centre of subtitle band
  subtitleMaxW: 800,
};

export const STROKE = {
  line: 6, // object outlines
  thin: 3,
  limb: 21,
  torso: 42,
};

// Controlled glow for line art only. Text never glows (brand rule: crisp text).
export const glow = (strength = 1, color = '255,255,255') =>
  `drop-shadow(0 0 ${6 * strength}px rgba(${color},${0.42 * Math.min(strength, 1.4)})) drop-shadow(0 0 ${22 * strength}px rgba(${color},${0.16 * Math.min(strength, 1.4)}))`;

export const accentRGB = {
  ink: '255,255,255',
  gold: '245,196,81',
  green: '74,222,128',
  red: '255,92,92',
};

export const fmtGBP = (v: number, dp = 0) =>
  (v < 0 ? '-£' : '£') +
  Math.abs(v).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp});
