# External services, credentials and licences

This page says what each outside service is for, what is missing, and what was actually done with it. Nothing here was faked. Where a credential was missing, the integration exists and stops with a clear `MISSING CREDENTIAL` message.

## Voice (text-to-speech)

| Route | Status | What it needs |
|---|---|---|
| Speko MCP connector, provider **Gradium**, voice "Freddie" (`s_k3kLBbgeK9-xUg`) | **Used.** Every narration and hook clip in `public/voice/raw/` came from here. Synthesis ids are in `public/voice/raw/manifest.json`. | Nothing more for the existing clips |
| `scripts/tts.ts --provider speko` (REST, `POST https://api.speko.dev/v1/synthesize`) | Written; **not run end to end** | `SPEKO_API_KEY` in the environment, and `api.speko.dev` reachable from the machine that runs it. It was not on this cloud session's network allowlist. |
| `scripts/tts.ts --provider elevenlabs --voice <id>` | Written; **not run end to end** | `ELEVENLABS_API_KEY`, plus a voice id from your ElevenLabs voice library |
| ElevenLabs MCP connector | Not used: the free-tier character quota was exhausted (about 30 characters left) | A paid plan or the next quota reset |
| ElevenLabs via Speko routing | Not used: it needs Speko credit beyond the free balance (Speko asked for a $5 top-up) | Top up Speko credit |

To re-voice a script without the MCP connector:

```bash
export SPEKO_API_KEY=sk_...        # never commit this
npx tsx scripts/export.ts v11      # writes content/scripts/v11.narration.txt from the script
npx tsx scripts/tts.ts v11         # main narration (add --hook b for a hook clip)
python3 scripts/build_voice.py v11
```

`tts.ts` refuses to overwrite an existing clip without `--force`, and runs the word aligner straight after.

**Listen-check before publishing.** Machine transcription confirmed every clip matches its script word for word. Still listen to each final MP4 once. Watch "Ella" in v09 especially: the aligner heard it once as "Ellie".

## Audio rights and disclosure

- **Narration.** Speko's terms allow commercial use of synthesised output (ads, social, monetised video) with no attribution. The output is your data. You must not imitate a real person.
- **AI disclosure.** The narration is synthetic. Turn on the platform's AI / synthetic-content label when you upload (YouTube "Altered or synthetic content", TikTok "AI-generated content"). Instagram may ask too.
- **Music and SFX** are generated procedurally by `scripts/make_music.py` and `scripts/make_sfx.py` (numpy/scipy). No samples, loops or third-party recordings are used, so there is nothing to license.
- **Fonts.** Manrope (SIL Open Font License), in `public/fonts/`.
- **Reference videos.** Used for inspiration only. No frames, audio, scripts, characters or branding from them are in this project.

## Logo

No logo file was supplied, so the videos carry **no logo and no watermark**. A typeset imitation is deliberately not used. To add one, put the real file (SVG or a transparent PNG) in `public/brand/`, then follow the "Logo" section of [STYLE.md](STYLE.md).

## Fact-checking

Each video's facts are logged in `script.ts` → `facts` (and in `publish.md`), with the check performed. Figures that depend on outside sources were checked against primary pages:

- FSCS deposit protection rose to **£120,000 on 1 December 2025** (Bank of England PRA; FSCS).
- UK CPI inflation peaked at **11.1% in October 2022** (ONS).
- **3–6 months** of essential costs as an emergency-fund guide (MoneyHelper; NS&I).

Re-check these before republishing: limits and rates change.

## Analytics

There is no platform analytics API integration, so no engagement numbers exist in this repo. Export real numbers from each platform's dashboard into `experiments/analytics_template.csv`, then run `npx tsx scripts/experiments.ts compare <csv>`. See [TESTING.md](TESTING.md).

## Local dependencies

| Tool | Why | Install |
|---|---|---|
| Node 18+ | Remotion, scripts | nodejs.org |
| Chrome / Chromium | Remotion renderer | Remotion downloads it on first render (the scripts use `/opt/pw-browsers/...` headless shell when present) |
| ffmpeg 6+ | mixing, loudness, delivery encode, QC | `apt install ffmpeg` / `brew install ffmpeg` |
| Python 3.10+ with numpy, scipy, soundfile, pocketsphinx | music, SFX, grain, word alignment | `pip install numpy scipy soundfile pocketsphinx` |
