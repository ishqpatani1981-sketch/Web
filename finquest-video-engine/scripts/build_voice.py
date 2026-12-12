"""Turn raw TTS narration + word timestamps into the timeline a video renders from.

Inputs (per video id):
  content/scripts/<id>.json                 exported by scripts/export.ts
  public/voice/raw/<id>.wav                 TTS output for <id>.narration.txt
  public/voice/raw/<id>.words.json          [{text,start_ms,end_ms}] word timings
  public/voice/raw/<id>.hook-<h>.wav/.words.json   (optional, for hook variants)

Outputs:
  public/voice/<id>[-<V>].wav               cleaned narration with scripted pauses
  public/music/<id>[-<V>].wav               original music bed of matching length
  public/timing/<id>[-<V>].json             beat/word/subtitle timeline (seconds)

Usage: python3 scripts/build_voice.py v01 [--variant B]
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
from make_music import build as build_music, SR as MSR  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SR = 48000

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()


def int_words(n):
    n = int(n)
    if n < 20:
        return [ONES[n]]
    if n < 100:
        return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        return [ONES[n // 100], 'hundred'] + (int_words(n % 100) if n % 100 else [])
    for div, name in ((10 ** 9, 'billion'), (10 ** 6, 'million'), (1000, 'thousand')):
        if n >= div:
            return int_words(n // div) + [name] + (int_words(n % div) if n % div else [])
    return [str(n)]


def norm_tokens(tok):
    """Normalise one written token to a list of spoken-form words."""
    t = tok.lower().replace('’', "'")
    pounds = '£' in t
    pct = '%' in t
    t = re.sub(r'[^a-z0-9.\']', '', t.replace(',', ''))
    t = t.strip('.').strip("'")
    if not t:
        return []
    m = re.fullmatch(r'(\d+)(?:\.(\d+))?', t)
    if m:
        out = int_words(m.group(1))
        if pounds:
            out.append('pounds')
        if m.group(2):
            if pounds:
                out += int_words(m.group(2))
            else:
                out += ['point'] + [ONES[int(c)] for c in m.group(2)]
        if pct:
            out.append('percent')
        return out
    m = re.fullmatch(r'(\d+)(st|nd|rd|th|s)', t)
    if m:
        return int_words(m.group(1))
    return [t.replace("'", '')]


def load_words(path):
    data = json.load(open(path))
    if isinstance(data, dict):
        data = data.get('words', data)
    out = []
    for w in data:
        if isinstance(w, list):  # compact [text, start_ms, end_ms]
            out.append((w[0], w[1] / 1000, w[2] / 1000))
            continue
        s = w.get('start_ms', w.get('start', 0) * 1000) / 1000
        e = w.get('end_ms', w.get('end', 0) * 1000) / 1000
        out.append((w.get('text', w.get('word', '')), s, e))
    return out


def align(beats_say, words):
    """Return per-beat list of (word, start, end) for every spoken word in the script."""
    # expand transcript into normalised sub-words with split timings
    tr = []
    for text, s, e in words:
        subs = norm_tokens(text)
        if not subs:
            continue
        d = (e - s) / len(subs)
        for i, sw in enumerate(subs):
            tr.append((sw, s + i * d, s + (i + 1) * d))
    sp = []  # (beat index, raw word, norm word, token index)
    ti = 0
    for bi, say in enumerate(beats_say):
        for raw in say.split():
            for nw in norm_tokens(raw) or ['']:
                sp.append((bi, raw, nw, ti))
            ti += 1
    a = [x[2] for x in sp]
    b = [x[0] for x in tr]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    times = [None] * len(sp)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (tr[blk.b + k][1], tr[blk.b + k][2])
    matched = sum(1 for t in times if t)
    # interpolate unmatched
    known = [i for i, t in enumerate(times) if t]
    if not known:
        raise SystemExit('alignment failed: no words matched')
    for i in range(len(times)):
        if times[i]:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        if prev is None:
            t0 = max(0.0, times[nxt][0] - 0.25 * (nxt - i))
            times[i] = (t0, t0 + 0.2)
        elif nxt is None:
            t0 = times[prev][1] + 0.2 * (i - prev - 1)
            times[i] = (t0, t0 + 0.2)
        else:
            span0, span1 = times[prev][1], times[nxt][0]
            frac0 = (i - prev) / (nxt - prev + 1)
            frac1 = (i - prev + 1) / (nxt - prev + 1)
            times[i] = (span0 + (span1 - span0) * frac0, span0 + (span1 - span0) * frac1)
    # collapse sub-words back into raw words per beat
    per = [[] for _ in beats_say]
    i = 0
    while i < len(sp):
        bi, raw, _, tix = sp[i]
        j = i
        while j + 1 < len(sp) and sp[j + 1][3] == tix:
            j += 1
        per[bi].append((raw, times[i][0], times[j][1]))
        i = j + 1
    return per, matched / max(1, len(sp))


def parse_show(show):
    """Split subtitle text into words. *gold*, +green+, ~red~ may span several words; " / " forces a break."""
    out = []
    brk = False
    style = None
    for tok in show.split():
        if tok == '/':
            brk = True
            continue
        cur = style
        m = re.match(r'^([*+~])(.*)$', tok)
        if m and style is None and m.group(2):
            cur = {'*': 'gold', '+': 'green', '~': 'red'}[m.group(1)]
            tok = m.group(2)
            style = cur
        closing = re.match(r'^(.*?)([*+~])([.,!?:;…—]*)$', tok)
        if closing and style is not None:
            tok = closing.group(1) + closing.group(3)
            style = None
        out.append({'t': tok, 'style': cur, 'brk': brk})
        brk = False
    return out


def map_display(disp, spoken):
    """Give display words timings by proportional position within the spoken words."""
    if not spoken:
        return []
    if len(disp) == len(spoken):
        return [dict(d, s=sp[1], e=sp[2]) for d, sp in zip(disp, spoken)]
    lens = np.array([max(1, len(w[0])) for w in spoken], float)
    cum = np.concatenate([[0], np.cumsum(lens)]) / lens.sum()

    def time_at(frac):
        k = np.searchsorted(cum, frac, side='right') - 1
        k = min(max(k, 0), len(spoken) - 1)
        inner = (frac - cum[k]) / max(1e-9, cum[k + 1] - cum[k])
        s, e = spoken[k][1], spoken[k][2]
        return s + (e - s) * min(1, max(0, inner))

    dl = np.array([max(1, len(d['t'])) for d in disp], float)
    dcum = np.concatenate([[0], np.cumsum(dl)]) / dl.sum()
    out = []
    for i, d in enumerate(disp):
        out.append(dict(d, s=float(time_at(dcum[i])), e=float(time_at(min(1, dcum[i + 1]) - 1e-6))))
    return out


def compress_silence(x, max_gap=0.32, floor_db=-42.0):
    """Shorten every silence longer than max_gap to max_gap. Returns (audio, time_map)."""
    hop = int(SR * 0.01)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (np.max(rms) + 1e-12))
    silent = db < floor_db
    keep = np.ones(len(x), bool)
    i = 0
    while i < n:
        if silent[i]:
            j = i
            while j < n and silent[j]:
                j += 1
            run = (j - i) * hop / SR
            if run > max_gap:
                # keep half of max_gap at each edge, drop the middle
                a = i * hop + int(max_gap / 2 * SR)
                b = j * hop - int(max_gap / 2 * SR)
                keep[a:b] = False
            i = j
        else:
            i += 1
    idx = np.flatnonzero(keep)
    # time map: old sample -> new sample (cumulative count of kept samples)
    cum = np.cumsum(keep)

    def tmap(t):
        k = min(len(cum) - 1, max(0, int(t * SR)))
        return cum[k] / SR

    # tiny crossfades at splice points to avoid clicks
    y = x[idx].copy()
    jumps = np.flatnonzero(np.diff(idx) > 1)
    for jpt in jumps:
        a = max(0, jpt - 96)
        b = min(len(y), jpt + 96)
        y[a:b] *= np.concatenate([np.linspace(1, 0.2, jpt - a), np.linspace(0.2, 1, b - jpt)])
    return y, tmap


def ffmpeg(args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, check=True)


def read_wav(path, speed=1.0):
    if speed != 1.0:
        tmp = tempfile.mktemp(suffix='.wav')
        ffmpeg(['-i', path, '-af', f'atempo={speed}', '-ar', str(SR), '-ac', '1', tmp])
        path = tmp
    else:
        tmp = tempfile.mktemp(suffix='.wav')
        ffmpeg(['-i', path, '-ar', str(SR), '-ac', '1', tmp])
        path = tmp
    x, sr = sf.read(path)
    return x.astype(np.float64)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('id')
    ap.add_argument('--variant', default='A')
    ap.add_argument('--raw', default=None, help='override raw wav path')
    a = ap.parse_args()
    vid = a.id
    script = json.load(open(os.path.join(ROOT, 'content/scripts', f'{vid}.json')))
    variant = next((v for v in script.get('variants', []) if v['id'] == a.variant), {}) if a.variant != 'A' else {}
    speed = variant.get('speed', script.get('speed', 1.0))
    pscale = variant.get('pauseScale', 1.0)
    suffix = '' if a.variant == 'A' else f'-{a.variant}'

    raw_wav = a.raw or os.path.join(ROOT, 'public/voice/raw', f'{vid}.wav')
    words = load_words(os.path.join(ROOT, 'public/voice/raw', f'{vid}.words.json'))
    beats = [dict(b) for b in script['beats']]
    hook = None
    if variant.get('hook'):
        hook = next(h for h in script['hooks'] if h['id'] == variant['hook'])
    per, score = align([b['say'] for b in beats], words)
    print(f'alignment match rate {score:.0%}')
    if score < 0.8:
        print('WARNING: low alignment match — check the transcript against the script')

    audio = read_wav(raw_wav, speed)
    per = [[(w, s / speed, e / speed) for (w, s, e) in p] for p in per]
    max_gap = variant.get('maxGap', script.get('maxGap', 0.3))
    before = len(audio) / SR
    audio, tmap = compress_silence(audio, max_gap)
    per = [[(w, tmap(s), tmap(e)) for (w, s, e) in p] for p in per]
    print(f'silence tightened {before:.2f}s -> {len(audio) / SR:.2f}s')

    # cut points halfway between beats
    starts = [p[0][1] for p in per]
    ends = [p[-1][2] for p in per]
    cuts = [max(0.0, starts[0] - 0.08)]
    for i in range(len(per) - 1):
        cuts.append((ends[i] + starts[i + 1]) / 2)
    cuts.append(min(len(audio) / SR, ends[-1] + 0.25))

    segs = []  # (audio array, words rel, beat id)
    for i, b in enumerate(beats):
        s0, s1 = cuts[i], cuts[i + 1]
        seg = audio[int(s0 * SR) : int(s1 * SR)]
        rel = [(w, s - s0, e - s0) for (w, s, e) in per[i]]
        segs.append([seg, rel, b])

    if hook:
        hw = load_words(os.path.join(ROOT, 'public/voice/raw', f'{vid}.hook-{hook["id"]}.words.json'))
        hp, hscore = align([hook['say']], hw)
        print(f'hook alignment {hscore:.0%}')
        ha = read_wav(os.path.join(ROOT, 'public/voice/raw', f'{vid}.hook-{hook["id"]}.wav'), speed)
        hp = [[(w, s / speed, e / speed) for (w, s, e) in p] for p in hp]
        ha, hmap = compress_silence(ha, max_gap)
        hp = [[(w, hmap(s), hmap(e)) for (w, s, e) in p] for p in hp]
        h0 = max(0, hp[0][0][1] - 0.08)
        h1 = min(len(ha) / SR, hp[0][-1][2] + 0.18)
        segs[0] = [ha[int(h0 * SR) : int(h1 * SR)], [(w, s - h0, e - h0) for (w, s, e) in hp[0]], dict(beats[0], say=hook['say'], show=hook['show'])]

    lead_in = 0.12
    t = lead_in
    out = [np.zeros(int(lead_in * SR))]
    tbeats, subs, speech = [], [], []
    for seg, rel, b in segs:
        bw = [{'t': w, 's': round(t + s, 3), 'e': round(t + e, 3)} for (w, s, e) in rel]
        tbeats.append({'id': b['id'], 's': bw[0]['s'], 'e': bw[-1]['e'], 'words': bw})
        disp = parse_show(b.get('show') or b['say'])
        for d in map_display(disp, [(x['t'], x['s'], x['e']) for x in bw]):
            subs.append({'t': d['t'], 's': round(d['s'], 3), 'e': round(d['e'], 3), 'style': d['style'], 'brk': d['brk'], 'beat': b['id']})
        out.append(seg)
        t += len(seg) / SR
        pause = (b.get('pause') or 0) * pscale
        if pause > 0:
            out.append(np.zeros(int(pause * SR)))
            t += pause
    outro = script.get('outro', 1.8)
    out.append(np.zeros(int(outro * SR)))
    voice = np.concatenate(out)
    duration = len(voice) / SR

    # speech segments for music ducking
    allw = sorted([(w['s'], w['e']) for b in tbeats for w in b['words']])
    for s, e in allw:
        if speech and s - speech[-1][1] < 0.3:
            speech[-1][1] = max(speech[-1][1], e)
        else:
            speech.append([s, e])

    os.makedirs(os.path.join(ROOT, 'public/voice'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'public/timing'), exist_ok=True)
    tmp = tempfile.mktemp(suffix='.wav')
    sf.write(tmp, voice.astype(np.float32), SR)
    vpath = f'voice/{vid}{suffix}.wav'
    # clean-up chain: rumble cut, gentle compression, broadcast-style loudness
    ffmpeg(['-i', tmp, '-af', 'highpass=f=70,acompressor=threshold=-21dB:ratio=2.2:attack=6:release=140:makeup=2,loudnorm=I=-16:TP=-2:LRA=9', '-ar', str(SR), '-ac', '1', os.path.join(ROOT, 'public', vpath)])
    # loudnorm can pad; pin exact length
    v2, _ = sf.read(os.path.join(ROOT, 'public', vpath))
    v2 = np.pad(v2, (0, max(0, len(voice) - len(v2))))[: len(voice)]
    sf.write(os.path.join(ROOT, 'public', vpath), v2.astype(np.float32), SR, subtype='PCM_16')

    mpath = f'music/{vid}{suffix}.wav'
    os.makedirs(os.path.join(ROOT, 'public/music'), exist_ok=True)
    m = build_music(script['mood'], duration, seed=script['number'])
    sf.write(os.path.join(ROOT, 'public', mpath), m.astype(np.float32), MSR, subtype='PCM_16')

    timing = {'id': vid, 'variant': a.variant, 'duration': round(duration, 3), 'voice': vpath, 'music': mpath, 'beats': tbeats, 'subs': subs, 'speech': [[round(s, 3), round(e, 3)] for s, e in speech]}
    json.dump(timing, open(os.path.join(ROOT, 'public/timing', f'{vid}{suffix}.json'), 'w'), indent=1)
    print(f'{vid}{suffix}: {duration:.2f}s, {len(tbeats)} beats, {len(subs)} subtitle words')
    for b in tbeats:
        print(f"  {b['id']:<12} {b['s']:6.2f} – {b['e']:6.2f}")


if __name__ == '__main__':
    main()
