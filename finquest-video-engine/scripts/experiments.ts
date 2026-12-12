/**
 * A/B testing framework for FINQUEST videos.
 *
 *   npx tsx scripts/experiments.ts sync              rebuild experiments/registry.json from every script's variants
 *   npx tsx scripts/experiments.ts template          write experiments/analytics_template.csv (headers only)
 *   npx tsx scripts/experiments.ts compare <csv>     compare variants using YOUR exported analytics → experiments/report.md
 *
 * What can be tested (each is a field on VariantSpec in src/engine/types.ts):
 *   hook         a different first line (needs its own TTS clip: scripts/tts.ts <id> --hook <h>)
 *   opening      a different first scene (component registered in the video's index.tsx `openings`)
 *   speed        narration tempo (narration style / pacing)
 *   pauseScale   longer or shorter scripted pauses (pacing)
 *   maxGap       how much natural silence is kept (pacing)
 * Duration and format tests: duration follows from speed/pauseScale/script cuts; format
 * (platform, posting time, caption) is recorded per row in the analytics CSV.
 *
 * Honesty rules: this tool never invents numbers. It only reads metrics you export
 * from TikTok / YouTube / Instagram analytics. It makes no claims about how any
 * platform's recommendation system works; it reports what your own data shows,
 * with sample sizes and a plain significance test, and says when data is too thin.
 */
import fs from 'node:fs';
import path from 'node:path';
import type {VideoScript} from '../src/engine/types';

const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'experiments');
fs.mkdirSync(dir, {recursive: true});

const COLUMNS = [
  'date', // YYYY-MM-DD the numbers were exported
  'platform', // tiktok | youtube_shorts | instagram_reels | …
  'video_id', // v01 … (from the file name FINQUEST_01_… → v01)
  'variant', // A (main cut) | B | C …
  'posted_at', // ISO time posted (format/timing tests)
  'views',
  'avg_watch_seconds',
  'completion_rate', // 0–1 share of views that watched to the end (as the platform reports it)
  'three_second_views', // views that lasted ≥ 3 s (hook hold); leave blank if not reported
  'likes',
  'comments',
  'shares',
  'saves',
  'follows',
];

type Row = Record<string, string>;

const loadScripts = async () => {
  const ids = fs.readdirSync(path.join(root, 'src/videos')).filter((d) => /^v\d+$/.test(d)).sort();
  const out: VideoScript[] = [];
  for (const id of ids) out.push((await import(path.join(root, 'src/videos', id, 'script.ts'))).script);
  return out;
};

const sync = async () => {
  const file = path.join(dir, 'registry.json');
  const prev: any[] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const keep = new Map(prev.map((e) => [e.id, e]));
  const reg = (await loadScripts()).flatMap((s) =>
    (s.variants ?? []).map((v) => {
      const changes: string[] = [];
      if (v.hook) changes.push(`hook ${s.hooks[0].id} → ${v.hook}: "${s.hooks.find((h) => h.id === v.hook)?.say}"`);
      if (v.opening) changes.push(`opening scene → ${v.opening}`);
      if (v.speed) changes.push(`voice speed × ${v.speed}`);
      if (v.pauseScale) changes.push(`pauses × ${v.pauseScale}`);
      if (v.maxGap !== undefined) changes.push(`max gap ${v.maxGap}s`);
      const num = String(s.number).padStart(2, '0');
      const old = keep.get(`${s.id}-${v.id}`) ?? {};
      return {
        id: `${s.id}-${v.id}`,
        video: s.id,
        control: `renders/video-${num}/FINQUEST_${num}_${s.slug}.mp4`,
        treatment: `renders/video-${num}/FINQUEST_${num}_${s.slug}_${v.id}.mp4`,
        label: v.label,
        changes,
        hypothesis: old.hypothesis ?? `${v.label}: the change improves the hook-hold (3-second) rate without lowering completion.`,
        primaryMetric: old.primaryMetric ?? (v.hook || v.opening ? 'three_second_rate' : 'completion_rate'),
        status: old.status ?? 'planned', // planned → live → concluded
        notes: old.notes ?? '',
      };
    }),
  );
  fs.writeFileSync(file, JSON.stringify(reg, null, 2) + '\n');
  console.log(`${reg.length} experiments → ${path.relative(root, file)}`);
};

const template = () => {
  const file = path.join(dir, 'analytics_template.csv');
  fs.writeFileSync(file, COLUMNS.join(',') + '\n');
  console.log('wrote', path.relative(root, file), '— fill one row per video/variant/platform export; never estimate.');
};

const parseCsv = (txt: string): Row[] => {
  const lines = txt.split(/\r?\n/).filter((l) => l.trim());
  const split = (l: string) => {
    const out: string[] = [];
    let cur = '';
    let q = false;
    for (const ch of l) {
      if (ch === '"') q = !q;
      else if (ch === ',' && !q) {
        out.push(cur);
        cur = '';
      } else cur += ch;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const head = split(lines[0]);
  return lines.slice(1).map((l) => Object.fromEntries(split(l).map((v, i) => [head[i], v])));
};

const n = (v: string | undefined) => (v === undefined || v === '' ? NaN : Number(v));

/** Two-proportion z-test (two-sided). Returns p-value. */
const zTest = (x1: number, n1: number, x2: number, n2: number) => {
  const p = (x1 + x2) / (n1 + n2);
  const se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  if (!se) return 1;
  const z = (x2 / n2 - x1 / n1) / se;
  // normal CDF via erf approximation (Abramowitz–Stegun 7.1.26)
  const t = 1 / (1 + 0.3275911 * (Math.abs(z) / Math.SQRT2));
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-(z * z) / 2);
  return 1 - erf;
};

const MIN_VIEWS = 1000; // per arm; below this the report says "not enough data"

const compare = (csvPath: string) => {
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const missing = COLUMNS.filter((c) => !(c in (rows[0] ?? {})));
  if (missing.length) console.warn('CSV is missing columns:', missing.join(', '));
  const reg: any[] = JSON.parse(fs.readFileSync(path.join(dir, 'registry.json'), 'utf8'));
  const agg = (video: string, variant: string, platform: string) => {
    const rs = rows.filter((r) => r.video_id === video && r.variant === variant && r.platform === platform);
    const views = rs.reduce((a, r) => a + (n(r.views) || 0), 0);
    const sum = (k: string) => rs.reduce((a, r) => a + (n(r[k]) || 0), 0);
    const wavg = (k: string) => (views ? rs.reduce((a, r) => a + (n(r[k]) || 0) * (n(r.views) || 0), 0) / views : NaN);
    const three = rs.every((r) => r.three_second_views !== '') ? sum('three_second_views') : NaN;
    return {rows: rs.length, views, three, completion: wavg('completion_rate'), watch: wavg('avg_watch_seconds'), shares: sum('shares'), saves: sum('saves'), follows: sum('follows')};
  };
  const pct = (v: number) => (Number.isFinite(v) ? `${(v * 100).toFixed(1)}%` : '—');
  const out: string[] = ['# FINQUEST experiment report', '', `Source: \`${path.basename(csvPath)}\` (${rows.length} rows). Generated ${new Date().toISOString().slice(0, 10)}.`, '', `Minimum ${MIN_VIEWS} views per arm before any call is made. p-values are two-sided two-proportion z-tests; treat p < 0.05 as "likely real", anything else as "no clear difference".`, ''];
  for (const e of reg) {
    const platforms = [...new Set(rows.filter((r) => r.video_id === e.video).map((r) => r.platform))];
    if (!platforms.length) continue;
    out.push(`## ${e.id} — ${e.label}`, '', `Changes: ${e.changes.join('; ')}`, `Primary metric: **${e.primaryMetric}**`, '');
    out.push('| Platform | Arm | Views | 3-s hold | Completion | Avg watch | Shares/1k | Saves/1k |', '|---|---|---|---|---|---|---|---|');
    for (const p of platforms) {
      const a = agg(e.video, 'A', p);
      const b = agg(e.video, e.id.split('-')[1], p);
      for (const [arm, m] of [['A', a], ['B', b]] as const)
        out.push(`| ${p} | ${arm} | ${m.views} | ${pct(m.three / m.views)} | ${pct(m.completion)} | ${Number.isFinite(m.watch) ? m.watch.toFixed(1) + ' s' : '—'} | ${m.views ? ((m.shares / m.views) * 1000).toFixed(1) : '—'} | ${m.views ? ((m.saves / m.views) * 1000).toFixed(1) : '—'} |`);
      let verdict: string;
      if (a.views < MIN_VIEWS || b.views < MIN_VIEWS) verdict = `not enough data (need ≥ ${MIN_VIEWS} views per arm)`;
      else {
        const metric = e.primaryMetric === 'three_second_rate' && Number.isFinite(a.three) && Number.isFinite(b.three) ? 'three' : 'completion';
        const xa = metric === 'three' ? a.three : a.completion * a.views;
        const xb = metric === 'three' ? b.three : b.completion * b.views;
        const pv = zTest(xa, a.views, xb, b.views);
        const d = xb / b.views - xa / a.views;
        verdict = `${metric === 'three' ? '3-s hold' : 'completion'} ${d >= 0 ? '+' : ''}${(d * 100).toFixed(1)} pts for B, p = ${pv.toFixed(3)} → ${pv < 0.05 ? (d > 0 ? 'B likely better' : 'A likely better') : 'no clear difference'}`;
      }
      out.push('', `**${p}:** ${verdict}`, '');
    }
  }
  out.push('', 'Caveats: arms posted at different times or to different audiences are not a clean test. Post both arms within the same window, change one thing at a time, and record anything unusual in experiments/registry.json → notes.');
  const file = path.join(dir, 'report.md');
  fs.writeFileSync(file, out.join('\n') + '\n');
  console.log('wrote', path.relative(root, file));
};

const cmd = process.argv[2];
if (cmd === 'sync') sync();
else if (cmd === 'template') template();
else if (cmd === 'compare' && process.argv[3]) compare(process.argv[3]);
else console.log('usage: experiments.ts sync | template | compare <analytics.csv>');
