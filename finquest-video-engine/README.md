# FINQUEST video engine

A reusable production engine for 9:16 personal-finance explainers. It uses deep black backgrounds, crisp white line-art characters, accent colour only where it carries meaning, narration-synced subtitles, and original music and sound effects. It is built on [Remotion](https://www.remotion.dev/) (React → MP4).

Every video is code:
- A script file holds the narration, storyboard, hooks, A/B variants, publishing copy and fact log.
- A scenes file holds the animation.

The engine handles voice, timing, subtitles, music, mixing, loudness, QC and export.

## Batch 1

| # | Video | Visual concept | Main cut | B variant |
|---|---|---|---|---|
| 01 | Compound interest (benchmark) | Snowball of coins rolling up a 44-year graph | 60.9 s | 61.0 s (C: 56.5 s) |
| 02 | Why your first £1,000 matters | Quest HUD: padlocked jar fills week by week, then a VHS "rewind" compares with and without | 48.4 s | 48.4 s |
| 03 | The cost of small spending | 260 coffee cups tile the screen; a receipt totals £1,680 | 56.2 s | 54.3 s |
| 04 | What is inflation | The same £20 note buys a shrinking basket on a conveyor | 55.4 s | 57.1 s |
| 05 | Pay yourself first | Twins, two pipes: leftovers vs a valve that saves first | 51.7 s | 49.2 s |
| 06 | How banks make money | 1600s goldsmith workshop becomes a modern bank; loans create deposits | 57.3 s | 55.7 s |
| 07 | Needs vs wants | Swipe-card game show with a £50 budget meter | 52.3 s | 51.2 s |
| 08 | Assets vs liabilities | Giant balance scale: OWN vs OWE, Leo's net worth | 61.6 s | 59.7 s |
| 09 | Why time matters when investing | Two-lane race: Ella and Noah push snowballs to 65 | 61.2 s | 57.6 s |
| 10 | Emergency fund | Storm, broken boiler, a gold umbrella | 50.2 s | 50.7 s |

Rendered files go to `renders/video-XX/`:
- `FINQUEST_XX_<slug>.mp4` is the main cut. `_B.mp4` (and `_C.mp4` for 01) are the A/B variants.
- `cover.png`, `publish.md` (titles, caption, hashtags, hooks, fact log), `script.json`, `narration.txt` and `storyboard.md`.
- `qc/`, holding the contact sheet and the loudness/format report for each cut.

The MP4s are not in git: each is over GitHub's 100 MB file limit. Re-create them with `npx tsx scripts/render.ts all B C`; allow about 8–12 minutes per cut on 4 cores.

## Quick start

```bash
npm install                                  # Node 18+
pip install numpy scipy soundfile pocketsphinx   # audio tools (Python 3.10+); ffmpeg on PATH
npm run studio                               # live preview of every composition
npx tsx scripts/render.ts v01                # render one video (main cut)
npx tsx scripts/render.ts v01 v02 v03 B      # several videos + their B variants, one bundle
npx tsx scripts/stills.ts v07 --every 60     # QC contact sheet of frames → out/stills/
python3 scripts/audit.py                     # audit every render against the brief → renders/AUDIT.md
```

`public/voice/*.wav` (processed narration) and `public/music/*.wav` are build outputs and are not committed. Recreate them before rendering a fresh checkout:

```bash
for v in v01 v02 v03 v04 v05 v06 v07 v08 v09 v10; do python3 scripts/build_voice.py $v; done
python3 scripts/build_voice.py v01 --variant B   # repeat for each variant you render
```

## Docs

- [docs/PRODUCTION.md](docs/PRODUCTION.md): make a new video, change a script, re-voice, render, QC and publish.
- [docs/STYLE.md](docs/STYLE.md): the visual and audio identity and how to restyle it.
- [docs/TESTING.md](docs/TESTING.md): A/B tests for hooks, openings, pacing, duration and format.
- [docs/CREDENTIALS.md](docs/CREDENTIALS.md): external services, what is missing, and licences.

## Layout

```
src/engine/        theme (colours, type, safe areas), timing hooks, video shell, subtitles markup
src/components/    characters (rig + poses), props, Kit (receipts, bars, swipe cards…), charts, camera, transitions, fx, audio
src/videos/vXX/    script.ts (words + storyboard + metadata), scenes.tsx (animation), index.tsx (registration)
scripts/           export, tts, align_words, build_voice, make_music, make_sfx, make_grain, render, stills, audit, experiments
public/            fonts, grain, sfx, voice/raw (TTS takes + word timings), timing (built timelines)
content/           exported scripts, narration text, storyboards, publishing metadata
experiments/       A/B registry + analytics template (fill with real platform exports only)
renders/           finished deliverables (MP4s are large; see docs/PRODUCTION.md → Delivery)
```
