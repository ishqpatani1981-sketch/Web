# Production guide

The pipeline for one video:

```
script.ts ──export──▶ narration.txt ──TTS──▶ raw.wav ──align──▶ words.json
                                                    │
                              build_voice.py ◀──────┘   (pauses, speed, music bed, subtitle timeline)
                                    │
               public/timing/<id>.json ──▶ scenes.tsx (animation keyed to spoken words)
                                    │
                         render.ts ──▶ MP4 (H.264, −14 LUFS) + cover + QC sheet + report
```

## Make the next video (v11 example)

1. **Copy a video folder.**

   ```bash
   cp -r src/videos/v07 src/videos/v11
   ```

   Then rename the export in `index.tsx` to `v11` and add it to `src/videos/index.ts`.

2. **Write `script.ts`.**
   - `beats` holds the narration, one phrase per beat. Give each beat:
     - `say`: what the voice speaks. Spell numbers out ("six hundred pounds") so TTS reads them correctly.
     - `show`: the subtitle. Use `£600`, `*gold*` for money, `+green+` for growth, `~red~` for loss, and ` / ` for a line break.
   - Aim for 35–65 seconds, which is roughly 150–185 words at speed 1.0–1.07.
   - Never open with a greeting or a logo. The first line must create tension, a question or a number.
   - `scenes` is the storyboard. Each scene starts on a beat (`from`), with a transition and a one-line `board` description. Change the visual at least every 3–5 seconds.
   - `hooks` holds three options; `hooks[0]` is used in the main cut. `hookPick` explains why it is strongest.
   - `variants` lists the A/B versions (see TESTING.md).
   - `publish` holds the titles, caption, hashtags and cover (scene + seconds + up to three lines).
   - `facts` logs every number and claim, with how it was checked. Label hypotheticals, never promise returns, and don't invent statistics or quotes. Give the source for any official figure (ONS, Bank of England, FSCS, MoneyHelper…).

3. **Export the script.**

   ```bash
   npx tsx scripts/export.ts v11
   ```

   This writes `content/scripts/v11.narration.txt`, the hook texts, the storyboard and the metadata.

4. **Voice it.**

   ```bash
   SPEKO_API_KEY=… npx tsx scripts/tts.ts v11
   ```

   Alternatively, use the Speko MCP connector (`audio.synthesize`, voice `s_k3kLBbgeK9-xUg`, provider `gradium`) and save the result with `python3 scripts/save_tts.py <result> v11`. Then align it:

   ```bash
   python3 scripts/align_words.py public/voice/raw/v11.wav content/scripts/v11.narration.txt public/voice/raw/v11.words.json
   ```

   Listen to the take, or transcribe it and compare it with the script. Re-voice any word the transcript gets wrong. Record the synthesis id and QC note in `public/voice/raw/manifest.json`.

5. **Build the timeline.**

   ```bash
   python3 scripts/build_voice.py v11
   ```

   It prints each beat's start and end times. Those times are what you animate against.

6. **Animate `scenes.tsx`.** Export one component per storyboard scene and map it in `index.tsx`. Inside a scene:
   - `const {f, word, cue, end} = useScene();` gives you:
     - `f`: the frame relative to the scene.
     - `word('beatId', 'six')`: the frame where that word is spoken. Hyphenated numbers like "forty-one" work.
     - `cue` and `end`: the beat's start and end frames.
   - Build from `components/`:
     - `Figure` with poses: stand, relaxed, think, surprised, cheer, point, pointUp, hold, give, slump, sit, sitThink, shrug, push, reach, catchRain, tap, kneel.
     - Props: Coin, Jar, Bank, Card, Phone, Car, House, Umbrella, Cloud…
     - Kit: Bar, Receipt, Stamp, SwipeCard, Dial, Ball, Boiler, Window, Pipe, CoinFlow, Txt…
     - Type: Pill, Kicker, Counter, Headline.
     - Camera, Sfx, and the Burst and Twinkle particles.
   - Keep anything important inside `SAFE` (y 250–1480, x 90–930), above the subtitle band (y ≈ 1325).
   - Don't reuse the same animation in two scenes. Vary the entrances, the camera moves and the reveals.

7. **QC with stills.**

   ```bash
   npx tsx scripts/stills.ts v11 --every 50 --scale 0.3
   ```

   Open `out/stills/v11_sheet.png` and fix any overlaps, clipping or text collisions. Re-check the specific frames you changed.

8. **Render.**

   ```bash
   npx tsx scripts/render.ts v11 B
   ```

   Check `renders/video-11/qc/contact.png` and `report.txt`:
   - Loudness −14 LUFS, true peak ≤ −1.5 dBTP.
   - 1080×1920, 30 fps.

9. **Audit against the brief.**

   ```bash
   python3 scripts/audit.py v11
   ```

   It checks the delivery spec (codec, profile, frame rate, fast start, 35–65 s), loudness, that something moves in the first second, pauses and pace, empty or frozen stretches, content in the platform-UI margins, and the publish copy (hooks, hashtags, not-advice line, AI-voice note). Results go to `renders/AUDIT.md`. A "check margin" flag saves the frame to `out/audit/`: line art may cross a margin, text should not.

## Change a script after it is voiced

- **Subtitles only** (`show`): edit, then re-run `export.ts` and `build_voice.py`. No new audio is needed.
- **Spoken words** (`say`): the voice must be regenerated for that video, which is a paid call. Alternatively, generate only the changed beat and splice it in by hand. Re-run the alignment and `build_voice.py`, then re-check any `word()` cues the change moved.
- **Pacing:** use `speed`, `maxGap`, the beat `pause` values and `outro` in `script.ts`, then run `build_voice.py`. No new audio is needed.
- **Scene timing:** scenes follow the narration automatically. Retime animation by changing which word it keys on.

## Change the style

See [STYLE.md](STYLE.md). Colours, fonts, glow, safe areas and stroke widths live in `src/engine/theme.ts`, and changing them restyles every video. Music moods live in `scripts/make_music.py`, and sound effects in `scripts/make_sfx.py`.

## Delivery

- MP4s are H.264 High@4.2, yuv420p, AAC 48 kHz 256 kbps, normalised to −14 LUFS integrated and −1.5 dBTP, with faststart.
- They contain no logos or watermarks.
- When uploading, follow each platform's AI-content disclosure. The narration is AI-generated (Speko → Gradium). TikTok and YouTube ask creators to label realistic AI-generated audio.
- The repository stores the source. The finished MP4s are attached to a draft GitHub release on the working branch, so the git history and Vercel builds stay small.
