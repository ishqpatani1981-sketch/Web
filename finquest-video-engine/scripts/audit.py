"""Audit every rendered cut against the brief and write renders/AUDIT.md.

Checks, per MP4 in renders/video-XX/:
  delivery   H.264 High <= 4.2, yuv420p, 1080x1920, 30 fps constant, AAC 48 kHz stereo,
             moov atom before mdat (fast start), 35-65 s long
  loudness   integrated -14 LUFS +/- 0.5, true peak <= -1.0 dBTP (from qc/report*.txt)
  opening    something on screen at 0.0 s and visible motion inside the first second
  pacing     narration starts within 0.3 s, longest pause, words per minute,
             no "Welcome back" opener (from public/timing/<cut>.json)
  screen     longest stretch with nothing on screen; longest stretch with no motion;
             bright pixels in the platform-UI margins (top 250 px, bottom 440 px,
             right 150 px from y 700) -> the worst frame is saved for a manual look
  copy       publish.md has titles, caption, hashtags, 3 hooks + pick, fact log,
             a not-advice line, the AI-voice note, and uses £ (never $)

Usage: python3 scripts/audit.py            (all renders)
       python3 scripts/audit.py v03 v10    (some)
Needs ffmpeg/ffprobe and numpy. Frame checks decode at 2 fps, 270x480 grey.
"""
import glob, json, os, re, subprocess, sys

import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
W, H, FPS = 270, 480, 2          # analysis size (1/4 scale) and sample rate
S = 1080 / W                     # scale factor back to full-res pixels
SAFE = dict(top=250, bottom=1480, right=930)
SUB_BAND = (1240, 1420)          # burned-in subtitles live here; excluded from "empty" checks


def sh(args):
    return subprocess.run(args, capture_output=True, text=True, check=True).stdout


def probe(path):
    d = json.loads(sh(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]))
    v = next(s for s in d['streams'] if s['codec_type'] == 'video')
    a = next((s for s in d['streams'] if s['codec_type'] == 'audio'), {})
    return v, a, float(d['format']['duration'])


def faststart(path):
    """True if the moov atom comes before mdat (playback can start before download ends)."""
    order = []
    with open(path, 'rb') as fh:
        pos, size = 0, os.path.getsize(path)
        while pos < size and len(order) < 12:
            fh.seek(pos)
            hdr = fh.read(16)
            if len(hdr) < 8:
                break
            n = int.from_bytes(hdr[:4], 'big')
            kind = hdr[4:8].decode('latin-1')
            if n == 1:
                n = int.from_bytes(hdr[8:16], 'big')
            order.append(kind)
            if n < 8:
                break
            pos += n
    return 'moov' in order and 'mdat' in order and order.index('moov') < order.index('mdat')


def loudness(report):
    if not os.path.exists(report):
        return None, None
    t = open(report).read()
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', t)
    p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', t)
    return (float(i[-1]) if i else None), (float(p[-1]) if p else None)


def frames(path):
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)


def runs(mask):
    """Longest run of True in a boolean list, as (length, start index)."""
    best, cur, start, bstart = 0, 0, 0, 0
    for i, m in enumerate(mask):
        if m:
            if cur == 0:
                start = i
            cur += 1
            if cur > best:
                best, bstart = cur, start
        else:
            cur = 0
    return best, bstart


def screen_checks(path, out_png):
    fr = frames(path)
    sb0, sb1 = int(SUB_BAND[0] / S), int(SUB_BAND[1] / S)
    body = np.concatenate([fr[:, :sb0], fr[:, sb1:]], axis=1)          # frame minus the subtitle band
    ink = (body > 110).mean(axis=(1, 2))                                # share of bright pixels
    empty_len, empty_at = runs(list(ink < 0.0008))
    # motion measured on bright pixels only, so film grain does not count as movement
    motion = []
    for i in range(len(body) - 1):
        u = (body[i] > 60) | (body[i + 1] > 60)
        motion.append(float(np.abs(body[i + 1] - body[i])[u].mean()) if u.any() else 0.0)
    still_len, still_at = runs([m < 1.0 for m in motion])
    t, b, r = int(SAFE['top'] / S), int(SAFE['bottom'] / S), int(SAFE['right'] / S)
    margin = np.maximum.reduce([
        (fr[:, :t] > 150).mean(axis=(1, 2)),
        (fr[:, b:] > 150).mean(axis=(1, 2)),
        (fr[:, int(700 / S):b, r:] > 150).mean(axis=(1, 2)),     # right-hand button column
    ])
    worst = int(margin.argmax())
    # save the worst margin frame (full frame, quarter size) for a manual look
    try:
        from PIL import Image
        img = Image.fromarray(fr[worst].astype(np.uint8)).convert('RGB')
        from PIL import ImageDraw
        dr = ImageDraw.Draw(img)
        dr.rectangle([0, t, r, b], outline=(80, 200, 120))
        img.save(out_png)
    except Exception:
        pass
    first_ink = float((fr[0] > 110).mean())
    motion_1s = float(np.abs(fr[min(2, len(fr) - 1)] - fr[0]).mean())
    return dict(
        first_ink=first_ink, motion_1s=motion_1s,
        empty=empty_len / FPS, empty_at=empty_at / FPS,
        still=(still_len) / FPS, still_at=still_at / FPS,
        margin=float(margin[worst]), margin_at=worst / FPS,
    )


def pacing(cut):
    p = os.path.join(ROOT, 'public', 'timing', f'{cut}.json')
    if not os.path.exists(p):
        return None
    d = json.load(open(p))
    words = [w for b in d['beats'] for w in b['words']]
    gaps = [words[i + 1]['s'] - words[i]['e'] for i in range(len(words) - 1)]
    speech = sum(e - s for s, e in d['speech'])
    first = ' '.join(w['t'] for w in words[:3]).lower()
    return dict(start=words[0]['s'], max_gap=max(gaps), wpm=len(words) / (speech / 60),
                tail=d['duration'] - words[-1]['e'], welcome='welcome' in first)


def copy_checks(md):
    t = open(md).read() if os.path.exists(md) else ''
    sec = lambda name: re.search(rf'^## {name}', t, re.M) is not None
    hooks = re.findall(r'^\d\. \*\*', t.split('## Hooks', 1)[1] if '## Hooks' in t else '', re.M)
    tags = re.findall(r'(?<!\w)#\w+', t.split('## Hashtags', 1)[1].split('##', 1)[0] if '## Hashtags' in t else '')
    caption = t.split('## Caption', 1)[1].split('##', 1)[0] if '## Caption' in t else ''
    issues = []
    for name in ('Title options', 'Caption', 'Hashtags', 'Hooks', 'A/B variants', 'Fact & calculation log', 'Before you post'):
        if not sec(name):
            issues.append(f'no "{name}"')
    if len(hooks) < 3:
        issues.append(f'{len(hooks)} hooks')
    if '**Strongest:**' not in t:
        issues.append('no hook pick')
    if not 3 <= len(tags) <= 10:
        issues.append(f'{len(tags)} hashtags')
    if not re.search(r'advice', caption, re.I):
        issues.append('caption lacks a not-advice line')
    if '$' in t:
        issues.append('uses $')
    if '£' not in t:
        issues.append('no £')
    if 'AI' not in t:
        issues.append('no AI-voice note')
    return issues


def main():
    want = set(a for a in sys.argv[1:] if re.match(r'^v\d+$', a))
    rows, notes = [], []
    os.makedirs(os.path.join(ROOT, 'out', 'audit'), exist_ok=True)
    for mp4 in sorted(glob.glob(os.path.join(ROOT, 'renders', 'video-*', 'FINQUEST_*.mp4'))):
        d = os.path.dirname(mp4)
        num = os.path.basename(d).split('-')[1]
        vid = f'v{num}'
        if want and vid not in want:
            continue
        m = re.search(r'_([A-Z])\.mp4$', mp4)
        var = m.group(1) if m else None
        cut = f'{vid}-{var}' if var else vid
        v, a, dur = probe(mp4)
        spec = []
        if v.get('codec_name') != 'h264' or v.get('profile') != 'High' or int(v.get('level', 99)) > 42:
            spec.append(f"video {v.get('codec_name')} {v.get('profile')} L{v.get('level')}")
        if v.get('pix_fmt') != 'yuv420p':
            spec.append(v.get('pix_fmt'))
        if (v.get('width'), v.get('height')) != (1080, 1920):
            spec.append(f"{v.get('width')}x{v.get('height')}")
        if v.get('r_frame_rate') != '30/1' or v.get('avg_frame_rate') != '30/1':
            spec.append(f"fps {v.get('avg_frame_rate')}")
        if a.get('codec_name') != 'aac' or a.get('sample_rate') != '48000' or a.get('channels') != 2:
            spec.append(f"audio {a.get('codec_name')} {a.get('sample_rate')} {a.get('channels')}ch")
        if not faststart(mp4):
            spec.append('no faststart')
        if not 35 <= dur <= 65:
            spec.append(f'duration {dur:.1f}s')
        lu, tp = loudness(os.path.join(d, 'qc', f'report_{var}.txt' if var else 'report.txt'))
        if lu is None or abs(lu + 14) > 0.5:
            spec.append(f'loudness {lu}')
        if tp is None or tp > -1.0:
            spec.append(f'true peak {tp}')
        pc = pacing(cut)
        sc = screen_checks(mp4, os.path.join(ROOT, 'out', 'audit', f'{cut}_margin.png'))
        flags = []
        if sc['first_ink'] < 0.002:
            flags.append('empty first frame')
        if sc['motion_1s'] < 0.6:
            flags.append('no motion in first second')
        if sc['empty'] >= 1.0:
            flags.append(f"empty {sc['empty']:.1f}s @{sc['empty_at']:.1f}s")
        if sc['still'] >= 3.0:
            flags.append(f"static {sc['still']:.1f}s @{sc['still_at']:.1f}s")
        if sc['margin'] > 0.01:
            flags.append(f"check margin @{sc['margin_at']:.1f}s ({sc['margin'] * 100:.1f}%)")
        if pc:
            if pc['start'] > 0.3:
                flags.append(f"speech starts {pc['start']:.2f}s")
            if pc['max_gap'] > 1.2:
                flags.append(f"pause {pc['max_gap']:.2f}s")
            if pc['welcome']:
                flags.append('opens with "welcome"')
        copy = copy_checks(os.path.join(d, 'publish.md')) if not var else []
        rows.append((cut, dur, lu, tp, spec, pc, sc, flags, copy))
        print(cut, 'ok' if not (spec or flags or copy) else '; '.join(spec + flags + copy), flush=True)

    out = ['# Render audit', '',
           'Generated by `python3 scripts/audit.py` from the rendered files, their QC reports, timing and publish copy.',
           'Every row is checked against the brief: delivery spec, loudness, opening, pacing, on-screen safe areas and publish copy.', '',
           '| Cut | Length | Loudness | True peak | Delivery spec | Speech starts | Longest pause | Words/min | Empty / static (longest) | UI-margin content | Result |',
           '|---|---|---|---|---|---|---|---|---|---|---|']
    for cut, dur, lu, tp, spec, pc, sc, flags, copy in rows:
        res = '✓' if not (spec or flags or copy) else '⚠ ' + '; '.join(spec + flags + copy)
        out.append(
            f"| {cut} | {dur:.1f} s | {lu} LUFS | {tp} dBTP | {'✓' if not spec else '✗'} | "
            f"{pc['start']:.2f} s | {pc['max_gap']:.2f} s | {pc['wpm']:.0f} | "
            f"{sc['empty']:.1f} s / {sc['still']:.1f} s | {sc['margin'] * 100:.2f}% | {res} |" if pc else
            f"| {cut} | {dur:.1f} s | {lu} | {tp} | {'✓' if not spec else '✗'} | – | – | – | – | – | {res} |")
    out += ['', 'Delivery spec = H.264 High ≤ 4.2, yuv420p, 1080×1920, constant 30 fps, AAC 48 kHz stereo, fast start, 35–65 s; '
            'loudness −14 ± 0.5 LUFS and true peak ≤ −1.0 dBTP. "UI-margin content" is the share of bright pixels in the worst '
            'sampled frame inside the areas platform buttons and captions cover (top 250 px, bottom 440 px, right 150 px from y 700); '
            'line art may pass through them, text should not. The worst frame of each cut is saved to `out/audit/` for a look.', '']
    open(os.path.join(ROOT, 'renders', 'AUDIT.md'), 'w').write('\n'.join(out))
    print('wrote renders/AUDIT.md')


if __name__ == '__main__':
    main()
