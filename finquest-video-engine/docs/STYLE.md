# FINQUEST style system

## Look

- **Stage:** a near-black background (`#050505`) with:
  - two soft light shafts, set per video in `index.tsx` → `bg.shafts`;
  - a faint dot grid, drifting dust and a vignette;
  - pre-baked film grain.

  This is all in `src/components/fx/Background.tsx`.
- **Line art:**
  - White 6 px outlines with rounded joins over near-black fills.
  - Characters are a simple rigged figure with a round head, minimal face, thick limbs and a far-side limb tone for depth, in `components/characters/`.
- **Glow:** controlled glow on line art only (`theme.glow`). **Text never glows.** This is a standing brand rule: crisp, high-quality type. Props built on `Place` draw their glow as a separate halo from the line art, so any `<text>` inside a prop stays crisp; don't put a CSS `filter` on anything that contains text.
- **Accents** are used only when they mean something:
  - Gold `#F5C451`: money and milestones.
  - Green `#4ADE80`: growth and good outcomes.
  - Red `#FF5C5C`: losses, mistakes and costs.
- **Type:** Manrope for UI and numbers, with tabular figures for counters. Always use `FONT.ui` / `FONT.num`; a hard-coded family (e.g. Inter) is not loaded and falls back to a system font.
  - Kickers are small uppercase with wide tracking. Use `track={0}` for numbers.
  - Subtitle colour follows the script markup.
- **Motion:**
  - Spring pops for arrivals and eased camera drift.
  - Pick one transition per scene: cut, fade, slide, zoom, iris, wipe or blur.
  - Every scene should introduce a new visual idea. Do not repeat the same animation across scenes.
- **Safe areas:** see `SAFE` in `theme.ts`. The platform UI covers the top ~200 px, the bottom ~420 px and the right-hand column.
- **Logo:** none is used. The brand brief asks for no opening logo or watermark. If you want an end-card logo, put the **real logo file** in `public/brand/` (SVG or PNG) and render it with `<Img src={staticFile('brand/…')}/>`. Never use a typeset imitation.

## Sound

- **Voice:** Speko → Gradium, voice "Freddie" (`s_k3kLBbgeK9-xUg`). It is a clear UK male voice, and every video uses the same one so the brand sounds consistent.
  - Speed is set per video, 1.0–1.07.
  - Silences longer than `maxGap` are compressed, and scripted `pause`s are added before reveals.
- **Music:** original procedural beds from `scripts/make_music.py`. The `mood` value in `script.ts` picks one of curious, uplifting, tense, playful or warm.
  - Each bed is ducked under the narration and loops for the exact video length.
- **Sound effects:** an original synthesised library from `scripts/make_sfx.py`:
  - chime, click, coin, coins, crack, error, impact, paper, pop, rain, register, riser, step, success, swell, tap, thud, tick, whoosh, whoosh-soft.
  - Keep each effect at 0.2–0.5 volume so it never masks the voice.
- **Master:** two-pass EBU R128 loudnorm to −14 LUFS / −1.5 dBTP.

## Restyle checklist

1. Edit the colours, fonts or glow in `src/engine/theme.ts`. Fonts are loaded in `src/engine/fonts.ts` from `public/fonts/`.
2. For a different stage, edit `Background.tsx` or the `bg` settings per video.
3. For a different voice, change the voice id in `scripts/tts.ts` (or pass `--voice`), then re-voice every video.
4. For a different music palette, edit `MOODS` in `make_music.py`, then run `build_voice.py` again for each video.
5. Re-render, then check the contact sheets.
