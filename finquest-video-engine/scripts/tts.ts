/**
 * Generate narration with a TTS provider's REST API (no MCP needed), then
 * align word timings offline. Writes exactly what build_voice.py expects:
 *
 *   public/voice/raw/<id>.wav            (or <id>.hook-<h>.wav)
 *   public/voice/raw/<id>.words.json     (offline forced alignment)
 *
 * Usage:
 *   SPEKO_API_KEY=sk_live_… npx tsx scripts/tts.ts v11              main narration
 *   SPEKO_API_KEY=sk_live_… npx tsx scripts/tts.ts v11 --hook b     an alternative hook
 *   ELEVENLABS_API_KEY=…    npx tsx scripts/tts.ts v11 --provider elevenlabs --voice <voice_id>
 *
 * Defaults match the batch-1 voice: Speko → Gradium, voice "Freddie"
 * (s_k3kLBbgeK9-xUg). Credentials are read from the environment only and are
 * never written to disk. Every call is billed by the provider: the script
 * refuses to overwrite an existing take unless you pass --force.
 *
 * Status: written against the documented REST APIs (Speko POST /v1/synthesize,
 * ElevenLabs POST /v1/text-to-speech/{voice_id}). Batch 1 was voiced through
 * the Speko MCP connector instead, so this script has not been run end to end:
 * set the key and allow the API host in your network before first use.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k: string, d?: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const id = args[0];
if (!id || id.startsWith('--')) throw new Error('usage: tts.ts <id> [--hook b] [--provider speko|elevenlabs] [--voice id] [--force]');
const hook = opt('--hook');
const provider = opt('--provider', 'speko')!;
const force = args.includes('--force');

const name = hook ? `${id}.hook-${hook}` : id;
const textFile = path.join(root, 'content/scripts', hook ? `${id}.hook-${hook}.txt` : `${id}.narration.txt`);
if (!fs.existsSync(textFile)) throw new Error(`${textFile} missing — run: npx tsx scripts/export.ts ${id}`);
const text = fs.readFileSync(textFile, 'utf8').trim();
const outWav = path.join(root, 'public/voice/raw', `${name}.wav`);
if (fs.existsSync(outWav) && !force) {
  console.error(`${path.relative(root, outWav)} exists. Not re-generating (billed). Pass --force to replace it.`);
  process.exit(1);
}

/** Wrap raw 16-bit mono PCM in a WAV header. */
const pcmToWav = (pcm: Buffer, rate: number) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

const saveAudio = (bytes: Buffer, contentType: string) => {
  fs.mkdirSync(path.dirname(outWav), {recursive: true});
  const pcm = /pcm|l16/i.exec(contentType);
  if (pcm) {
    const rate = Number(/rate=(\d+)/.exec(contentType)?.[1] ?? 24000);
    fs.writeFileSync(outWav, pcmToWav(bytes, rate));
    return;
  }
  // mp3 / ogg / wav: normalise to 48 kHz mono 16-bit WAV with ffmpeg
  const tmp = outWav + '.src';
  fs.writeFileSync(tmp, bytes);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-ac', '1', '-ar', '48000', '-sample_fmt', 's16', outWav]);
  fs.rmSync(tmp);
};

const speko = async () => {
  const key = process.env.SPEKO_API_KEY;
  if (!key) throw new Error('MISSING CREDENTIAL: set SPEKO_API_KEY (Speko dashboard → API keys).');
  const res = await fetch(process.env.SPEKO_API_URL ?? 'https://api.speko.dev/v1/synthesize', {
    method: 'POST',
    headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      text,
      intent: {language: 'en', optimizeFor: 'accuracy'},
      voice: opt('--voice', 's_k3kLBbgeK9-xUg'),
      workload: 'narration',
      constraints: {allowedProviders: {tts: [opt('--tts', 'gradium')]}},
    }),
  });
  if (!res.ok) throw new Error(`Speko ${res.status}: ${await res.text()}`);
  return {bytes: Buffer.from(await res.arrayBuffer()), type: res.headers.get('x-speko-audio-format') ?? res.headers.get('content-type') ?? ''};
};

const elevenlabs = async () => {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('MISSING CREDENTIAL: set ELEVENLABS_API_KEY (ElevenLabs → Profile → API keys).');
  const voice = opt('--voice');
  if (!voice) throw new Error('--voice <voice_id> is required for ElevenLabs (pick one in the ElevenLabs voice library).');
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=pcm_24000`, {
    method: 'POST',
    headers: {'xi-api-key': key, 'Content-Type': 'application/json'},
    body: JSON.stringify({text, model_id: opt('--model', 'eleven_multilingual_v2')}),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  return {bytes: Buffer.from(await res.arrayBuffer()), type: 'audio/pcm;rate=24000'};
};

const main = async () => {
  console.log(`synthesising ${name} (${text.split(/\s+/).length} words) via ${provider}…`);
  const {bytes, type} = provider === 'elevenlabs' ? await elevenlabs() : await speko();
  saveAudio(bytes, type);
  console.log('saved', path.relative(root, outWav));
  const words = outWav.replace(/\.wav$/, '.words.json');
  const txt = path.join(root, 'out', `${name}.align.txt`);
  fs.mkdirSync(path.dirname(txt), {recursive: true});
  fs.writeFileSync(txt, text);
  execFileSync('python3', [path.join(root, 'scripts/align_words.py'), outWav, txt, words], {stdio: 'inherit'});
  console.log(`next: python3 scripts/build_voice.py ${id}${hook ? ' --variant <V>' : ''}`);
  console.log('QC: listen to the take, or transcribe it and compare with the script, before rendering.');
};

main().catch((e) => {
  console.error(String(e.message ?? e));
  process.exit(1);
});
