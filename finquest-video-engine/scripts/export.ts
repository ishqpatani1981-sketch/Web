/**
 * Export a video's script to the files the rest of the pipeline uses:
 *   content/scripts/<id>.json            full script data (read by build_voice.py)
 *   content/scripts/<id>.narration.txt   exact text to send to TTS
 *   content/scripts/<id>.hook-<h>.txt    alternative hook lines (A/B tests)
 *   content/storyboards/<id>.md          scene-by-scene storyboard
 *   content/metadata/<id>.md             titles, caption, hashtags, hooks, fact log
 *
 * Usage: npx tsx scripts/export.ts v01        (or "all")
 */
import fs from 'node:fs';
import path from 'node:path';
import type {VideoScript} from '../src/engine/types';

const root = path.resolve(__dirname, '..');
const w = (p: string, s: string) => {
  fs.mkdirSync(path.dirname(path.join(root, p)), {recursive: true});
  fs.writeFileSync(path.join(root, p), s);
};
const plain = (s: string) => s.replace(/[*+~]([^*+~]+)[*+~]/g, '$1').replace(/ \/ /g, ' ');

const exportOne = async (id: string) => {
  const mod = await import(path.join(root, 'src/videos', id, 'script.ts'));
  const s: VideoScript = mod.script;
  w(`content/scripts/${id}.json`, JSON.stringify(s, null, 2));
  w(`content/scripts/${id}.narration.txt`, s.beats.map((b) => b.say).join(' ') + '\n');
  s.hooks.slice(1).forEach((h) => w(`content/scripts/${id}.hook-${h.id}.txt`, h.say + '\n'));

  const words = s.beats.map((b) => b.say).join(' ').split(/\s+/).length;
  const sb: string[] = [
    `# ${String(s.number).padStart(2, '0')} — ${s.title}`,
    '',
    `**Concept:** ${s.concept}`,
    '',
    `**Mood / music:** ${s.mood} · **Narration:** ${words} words (~${Math.round((words / 165) * 60)}s at 165 wpm)`,
    '',
    '## Script',
    '',
    ...s.beats.map((b) => `- \`${b.id}\` ${b.say}${b.pause ? ` _(pause ${b.pause}s)_` : ''}`),
    '',
    '## Storyboard',
    '',
    '| # | Scene | Starts on | Transition in | What happens |',
    '|---|---|---|---|---|',
    ...s.scenes.map((sc, i) => `| ${i + 1} | ${sc.id} | \`${sc.from}\` | ${i === 0 ? '—' : sc.transition ?? 'fade'} | ${sc.board} |`),
    '',
  ];
  w(`content/storyboards/${id}.md`, sb.join('\n'));

  // which cut uses which hook (main = first hook; variants name theirs)
  const usedBy = (hid: string, i: number) =>
    [i === 0 ? 'main cut' : '', ...(s.variants ?? []).filter((v) => v.hook === hid).map((v) => v.id)].filter(Boolean);
  // caption footer: general-information note, plus a risk line when the video talks about investing
  const invests = s.beats.some((b) => /invest/i.test(b.say));
  const cap = s.publish.caption;
  const footer = [
    /advice/i.test(cap) ? '' : 'General info, not personal financial advice. Examples are illustrative.',
    invests && !/go down|can fall|fall as well/i.test(cap) ? 'Investments can go down as well as up.' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const md: string[] = [
    `# ${String(s.number).padStart(2, '0')} — ${s.title}`,
    '',
    '## Title options',
    ...s.publish.titles.map((t) => `- ${t}`),
    '',
    '## Caption',
    '',
    s.publish.caption,
    '',
    ...(footer ? [footer, ''] : []),
    '## Hashtags',
    '',
    s.publish.hashtags.join(' '),
    '',
    '## Hooks (first line)',
    '',
    ...s.hooks.map((h, i) => {
      const u = usedBy(h.id, i);
      return `${i + 1}. **${plain(h.show)}** — ${h.why}${u.length ? ` _(used in ${u.join(' and ')})_` : ''}`;
    }),
    '',
    `**Strongest:** ${s.hookPick}`,
    '',
    '## A/B variants',
    '',
    ...(s.variants ?? []).map((v) => `- **${s.id}-${v.id}** — ${v.label}`),
    '',
    '## Fact & calculation log',
    '',
    ...s.facts.map((f) => `- **${f.claim}** — ${f.check}`),
    '',
    '## Before you post',
    '',
    "- Turn on the platform's AI / synthetic-content label: the voiceover is AI-generated (Speko, Gradium voice).",
    '- Subtitles are burned in, so leave the platform\'s auto-captions off to avoid doubled text.',
    '- Upload the MP4 as it is: 1080×1920, 30 fps, H.264 + AAC, mixed to −14 LUFS. No logo or watermark is burned in.',
    '',
  ];
  w(`content/metadata/${id}.md`, md.join('\n'));
  console.log(`exported ${id}: ${s.beats.length} beats, ${s.scenes.length} scenes, ${words} words`);
};

const main = async () => {
  const arg = process.argv[2];
  if (!arg) throw new Error('usage: export.ts <id>|all');
  const ids = arg === 'all' ? fs.readdirSync(path.join(root, 'src/videos')).filter((d) => /^v\d\d/.test(d)) : [arg];
  for (const id of ids) await exportOne(id);
};
main();
