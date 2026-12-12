/**
 * Render finished deliverables for one or more videos.
 *
 *   npx tsx scripts/render.ts v01            main cut
 *   npx tsx scripts/render.ts v01 B C        main cut + variants
 *   npx tsx scripts/render.ts v01 --only B   variant only
 *   npx tsx scripts/render.ts v02 v03 v04    several videos, one bundle (main cuts)
 *   npx tsx scripts/render.ts all            every registered video (main cut)
 *   npx tsx scripts/render.ts all B C        every video + whichever of B/C it defines
 *   RENDER_CONCURRENCY=3 …                   leave a core free (default 4)
 *   add --frames 0-120 for a quick partial test render (to out/)
 *
 * Output: renders/video-XX/FINQUEST_XX_<slug>[_<variant>].mp4 (H.264, 1080x1920,
 * 30fps, AAC 48k, loudness-normalised to -14 LUFS / -1.5 dBTP), cover.png,
 * QC contact sheet + loudness report, script/storyboard/metadata copies.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const root = path.resolve(__dirname, '..');
const SHELL = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(SHELL) ? SHELL : undefined;

const args = process.argv.slice(2);
const framesArg = args.includes('--frames') ? args[args.indexOf('--frames') + 1] : null;
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const idArg = positional[0];
if (!idArg) throw new Error('usage: render.ts <id...|all> [variants...]');
const idList = positional.filter((a) => /^v\d+$/.test(a));
const variantList = positional.filter((a) => /^[A-Z]$/.test(a));

const sh = (cmd: string, a: string[]) => execFileSync(cmd, a, {stdio: ['ignore', 'pipe', 'pipe']}).toString();

const loudnorm = (input: string, output: string) => {
  // two-pass EBU R128 normalisation; video stream copied untouched
  const res = execFileSync('bash', ['-c', `ffmpeg -hide_banner -nostats -i "${input}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 >/dev/null | sed -n '/^{/,/^}/p'`]).toString();
  const m = JSON.parse(res);
  const filter = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  sh('ffmpeg', ['-v', 'error', '-y', '-i', input, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '16M', '-bufsize', '32M', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-profile:v', 'high', '-level', '4.2', '-af', filter, '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', output]);
};

const report = (file: string) => {
  const out = execFileSync('bash', ['-c', `ffmpeg -hide_banner -nostats -i "${file}" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p'`]).toString();
  const probe = sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate', '-of', 'compact', file]);
  return `${probe}\n${out}`;
};

const contactSheet = (file: string, outPng: string, duration: number) => {
  const n = Math.ceil(duration);
  const cols = 10;
  const rows = Math.ceil(n / cols);
  sh('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `fps=1,scale=216:384,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=${cols}x${rows}`, '-frames:v', '1', outPng]);
};

const main = async () => {
  const {VIDEOS} = await import(path.join(root, 'src/videos/index.ts'));
  const ids: string[] = idArg === 'all' ? Object.keys(VIDEOS) : idList;
  console.log('bundling…');
  const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
  for (const id of ids) {
    const entry = VIDEOS[id];
    const s = entry.script;
    const num = String(s.number).padStart(2, '0');
    const dir = path.join(root, 'renders', `video-${num}`);
    fs.mkdirSync(path.join(dir, 'qc'), {recursive: true});
    // skip variants this video doesn't define, so `all B C` works across the batch
    const has = (v: string) => v === 'A' || (s.variants ?? []).some((x: {id: string}) => x.id === v);
    const wanted = (only ? [only] : ['A', ...variantList]).filter((v) => {
      if (!has(v)) console.log(`${id}: no variant ${v}, skipped`);
      return has(v);
    });
    for (const variant of wanted) {
      const compId = variant === 'A' ? id : `${id}-${variant}`;
      const comp = await selectComposition({serveUrl, id: compId, inputProps: {}, browserExecutable});
      const tmp = path.join(root, 'out', `${compId}.raw.mp4`);
      fs.mkdirSync(path.dirname(tmp), {recursive: true});
      const t0 = Date.now();
      let last = -1;
      await renderMedia({
        serveUrl,
        composition: comp,
        codec: 'h264',
        crf: 16,
        pixelFormat: 'yuv420p',
        x264Preset: 'medium',
        audioCodec: 'aac',
        audioBitrate: '320k',
        outputLocation: tmp,
        browserExecutable,
        concurrency: Number(process.env.RENDER_CONCURRENCY ?? 4),
        imageFormat: 'jpeg',
        jpegQuality: 95,
        frameRange: framesArg ? (framesArg.split('-').map(Number) as [number, number]) : undefined,
        onProgress: ({progress}) => {
          const p = Math.floor(progress * 20);
          if (p !== last) {
            last = p;
            process.stdout.write(`\r${compId} ${Math.round(progress * 100)}%   `);
          }
        },
      });
      console.log(`\n${compId} rendered in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      if (framesArg) {
        console.log('partial render at', tmp);
        continue;
      }
      const final = path.join(dir, `FINQUEST_${num}_${s.slug}${variant === 'A' ? '' : '_' + variant}.mp4`);
      loudnorm(tmp, final);
      const dur = comp.durationInFrames / comp.fps;
      contactSheet(final, path.join(dir, 'qc', `contact${variant === 'A' ? '' : '_' + variant}.png`), dur);
      fs.writeFileSync(path.join(dir, 'qc', `report${variant === 'A' ? '' : '_' + variant}.txt`), report(final));
      fs.rmSync(tmp);
      console.log('→', path.relative(root, final));
    }
    if (!only && !framesArg) {
      // cover still from the chosen scene/time
      const timing = JSON.parse(fs.readFileSync(path.join(root, 'public/timing', `${id}.json`), 'utf8'));
      const sc = s.scenes.find((x: any) => x.id === s.publish.cover.scene);
      const b = timing.beats.find((x: any) => x.id === sc.from);
      const frame = Math.round((b.s - (sc.lead ?? 0.12) + s.publish.cover.at) * 30);
      const cover = await selectComposition({serveUrl, id: `${id}-cover`, inputProps: {}, browserExecutable});
      await renderStill({serveUrl, composition: cover, frame, output: path.join(dir, 'cover.png'), browserExecutable, imageFormat: 'png'});
      for (const [src, dst] of [
        [`content/scripts/${id}.json`, 'script.json'],
        [`content/scripts/${id}.narration.txt`, 'narration.txt'],
        [`content/storyboards/${id}.md`, 'storyboard.md'],
        [`content/metadata/${id}.md`, 'publish.md'],
      ]) {
        const p = path.join(root, src);
        if (fs.existsSync(p)) fs.copyFileSync(p, path.join(dir, dst));
      }
    }
  }
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
