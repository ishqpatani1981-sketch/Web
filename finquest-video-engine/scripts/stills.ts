/**
 * Quick visual QC without a full render: renders chosen frames to PNG and tiles them.
 *
 *   npx tsx scripts/stills.ts v02 30 120 400        -> out/stills/v02_sheet.png
 *   npx tsx scripts/stills.ts v02 --every 45        -> one frame every 45 frames
 *   npx tsx scripts/stills.ts v01 630 --scale 0.5
 */
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const ROOT = path.resolve(__dirname, '..');
const BROWSER = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

const main = async () => {
  const args = process.argv.slice(2);
  const comp = args[0];
  const every = args.includes('--every') ? Number(args[args.indexOf('--every') + 1]) : 0;
  const scale = args.includes('--scale') ? Number(args[args.indexOf('--scale') + 1]) : 0.4;
  let frames = args.slice(1).filter((a, i, all) => !a.startsWith('--') && !['--every', '--scale'].includes(all[i - 1])).map(Number).filter((n) => !Number.isNaN(n));
  if (every) frames = [];
  const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
  const browserExecutable = fs.existsSync(BROWSER) ? BROWSER : undefined;
  const composition = await selectComposition({serveUrl, id: comp, inputProps: {}, browserExecutable});
  if (every) for (let f = 8; f < composition.durationInFrames; f += every) frames.push(f);
  const dir = path.join(ROOT, 'out/stills');
  fs.mkdirSync(dir, {recursive: true});
  const files: string[] = [];
  for (const frame of frames) {
    const output = path.join(dir, `${comp}_${frame}.png`);
    await renderStill({composition, serveUrl, frame, output, scale, browserExecutable, imageFormat: 'png'});
    files.push(output);
  }
  const cols = Math.min(files.length, 6);
  const rows = Math.ceil(files.length / cols);
  const sheet = path.join(dir, `${comp}_sheet.png`);
  const inputs = files.flatMap((f) => ['-i', f]);
  const pad = cols * rows - files.length;
  const filter =
    files.map((_, i) => `[${i}:v]drawtext=text='${frames[i]}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(';') +
    ';' +
    files.map((_, i) => `[v${i}]`).join('') +
    `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) === 0 ? '0' : Array.from({length: i % cols}, () => 'w0').join('+')}_${Math.floor(i / cols) === 0 ? '0' : Array.from({length: Math.floor(i / cols)}, () => 'h0').join('+')}`).join('|')}${pad ? ':fill=black' : ''}`;
  if (files.length === 1) fs.copyFileSync(files[0], sheet);
  else execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filter, sheet]);
  console.log(sheet);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
