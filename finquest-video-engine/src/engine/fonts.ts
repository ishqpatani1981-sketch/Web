import {continueRender, delayRender, staticFile} from 'remotion';

let started = false;

/** Loads the self-hosted brand fonts once and blocks rendering until ready. */
export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('fonts');
  const faces = [400, 500, 600, 700, 800].map(
    (w) => new FontFace('Manrope', `url(${staticFile(`fonts/manrope-latin-${w}-normal.woff2`)}) format('woff2')`, {weight: String(w)}),
  );
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch((e) => {
      console.error('font load failed', e);
      continueRender(handle);
    });
};
