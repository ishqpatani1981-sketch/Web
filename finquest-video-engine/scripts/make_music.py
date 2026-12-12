"""Generate an original, royalty-free background music bed for a video.

Usage: python3 scripts/make_music.py --mood curious --seconds 52 --seed 1 --out public/music/v01.wav

Layers: detuned-saw pad, sub-bass pulse, glassy pluck arpeggio, soft kick/hat.
Moods change key, progression, tempo and which layers play. It is mixed to sit
under narration (the composition also ducks it while the voice speaks).
"""
import argparse
import os
import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

SR = 48000

MOODS = {
    # tempo, root midi, progression (chord tones as semitone offsets from root), layers
    'curious': dict(bpm=88, root=50, prog=[[0, 3, 7, 10, 14], [-4, 0, 3, 7, 10], [3, 7, 10, 15], [5, 9, 12, 17]], kick=True, hat=True, clap=False),
    'uplifting': dict(bpm=96, root=48, prog=[[0, 4, 7, 11], [-1, 2, 7, 11], [-3, 0, 4, 9], [-7, -3, 0, 4]], kick=True, hat=True, clap=False),
    'tense': dict(bpm=80, root=45, prog=[[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -4, 0, 5], [-5, -1, 2, 7]], kick=True, hat=False, clap=False),
    'playful': dict(bpm=108, root=53, prog=[[0, 4, 7, 12], [-5, -1, 2, 7], [-3, 0, 4, 9], [-7, -3, 0, 5]], kick=True, hat=True, clap=True),
    'warm': dict(bpm=84, root=51, prog=[[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]], kick=True, hat=False, clap=False),
}


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f):
    return sosfilt(butter(2, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f):
    return sosfilt(butter(2, f, btype='high', fs=SR, output='sos'), x)


def saw(f, tt, phase=0.0):
    return 2 * ((f * tt + phase) % 1.0) - 1


def verb(x, size=2.2, seed=3):
    n = int(SR * size)
    r = np.random.default_rng(seed).normal(0, 1, n) * np.exp(-np.arange(n) / SR * (5.5 / size))
    r = lp(r, 5000)
    r /= np.sqrt(np.sum(r ** 2))
    from scipy.signal import fftconvolve

    return fftconvolve(x, r)[: len(x)]


def build(mood, seconds, seed):
    cfg = MOODS[mood]
    rng = np.random.default_rng(seed)
    beat = 60 / cfg['bpm']
    bar = beat * 4
    chord_len = bar * 2
    total = int(SR * (seconds + 2))
    L = np.zeros(total)
    R = np.zeros(total)
    tt_all = np.arange(total) / SR
    prog = cfg['prog']
    # small seeded variation: rotate progression start
    rot = int(rng.integers(0, len(prog)))
    prog = prog[rot:] + prog[:rot]
    n_chords = int(np.ceil(seconds / chord_len)) + 1

    # --- pad ---
    pad = np.zeros(total)
    for c in range(n_chords):
        chord = prog[c % len(prog)]
        s0 = int(c * chord_len * SR)
        dur = chord_len + 1.2
        n = min(int(dur * SR), total - s0)
        if n <= 0:
            break
        tt = np.arange(n) / SR
        envl = np.minimum(1, tt / 0.9) * np.minimum(1, np.maximum(0, (dur - tt) / 1.2))
        seg = np.zeros(n)
        for k, off in enumerate(chord):
            f = mtof(cfg['root'] + 12 + off)
            for d in (-0.07, 0.0, 0.08):
                seg += saw(f * 2 ** (d / 12), tt, rng.random()) * 0.11
        seg = lp(seg, 900 + 300 * np.sin(c))
        pad[s0 : s0 + n] += seg * envl
    # --- sub bass pulse ---
    sub = np.zeros(total)
    nbeats = int(seconds / beat) + 4
    for b in range(nbeats):
        c = int(b * beat // chord_len)
        root = prog[c % len(prog)][0]
        if b % 2 == 0:
            s0 = int(b * beat * SR)
            n = min(int(beat * 1.9 * SR), total - s0)
            if n <= 0:
                break
            tt = np.arange(n) / SR
            f = mtof(cfg['root'] - 12 + root)
            sub[s0 : s0 + n] += np.sin(2 * np.pi * f * tt) * np.minimum(1, tt / 0.02) * np.exp(-tt * 1.6) * 0.55
    # --- pluck arpeggio (8ths) ---
    pl_l = np.zeros(total)
    pl_r = np.zeros(total)
    pattern = [0, 2, 1, 3, 2, 1, 3, 2]
    n8 = int(seconds / (beat / 2)) + 4
    for i in range(n8):
        if i < 16 and mood == 'tense':
            continue
        c = int(i * beat / 2 // chord_len)
        chord = prog[c % len(prog)]
        idx = pattern[i % len(pattern)] % len(chord)
        if rng.random() < 0.12:
            continue  # breathing gaps
        f = mtof(cfg['root'] + 24 + chord[idx])
        s0 = int(i * beat / 2 * SR)
        n = min(int(0.9 * SR), total - s0)
        if n <= 0:
            break
        tt = np.arange(n) / SR
        tone = (np.sin(2 * np.pi * f * tt) + 0.22 * np.sin(4 * np.pi * f * tt) + 0.06 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 6.5) * np.minimum(1, tt / 0.004)
        vel = 0.18 * (1.0 if i % 2 == 0 else 0.7)
        pan = 0.5 + 0.3 * np.sin(i * 0.9)
        pl_l[s0 : s0 + n] += tone * vel * (1 - pan)
        pl_r[s0 : s0 + n] += tone * vel * pan
    # ping-pong delay
    dly = int(beat * 0.75 * SR)
    for k in range(1, 4):
        g = 0.32 ** k
        if k % 2:
            pl_l[dly * k :] += pl_r[: total - dly * k] * g
            pl_r[dly * k :] += pl_l[: total - dly * k] * g * 0.5
        else:
            pl_r[dly * k :] += pl_l[: total - dly * k] * g
    # --- drums ---
    drums = np.zeros(total)
    duck = np.ones(total)
    start_drums = bar * 2
    for b in range(nbeats):
        tb = b * beat
        if tb < start_drums:
            continue
        s0 = int(tb * SR)
        if cfg['kick'] and b % 2 == 0:
            n = min(int(0.45 * SR), total - s0)
            if n <= 0:
                break
            tt = np.arange(n) / SR
            f = 95 * np.exp(-tt * 22) + 45
            drums[s0 : s0 + n] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * 0.6
            dn = min(int(0.35 * SR), total - s0)
            duck[s0 : s0 + dn] = np.minimum(duck[s0 : s0 + dn], 1 - 0.35 * np.exp(-np.arange(dn) / SR * 9))
        if cfg['clap'] and b % 4 in (1, 3):
            n = min(int(0.2 * SR), total - s0)
            tt = np.arange(n) / SR
            nz = sosfilt(butter(2, [900, 3000], btype='band', fs=SR, output='sos'), rng.normal(0, 1, n))
            drums[s0 : s0 + n] += nz * np.exp(-tt * 28) * 0.18
        if cfg['hat']:
            s1 = int((tb + beat / 2) * SR)
            n = min(int(0.06 * SR), total - s1)
            if n > 0:
                tt = np.arange(n) / SR
                drums[s1 : s1 + n] += hp(rng.normal(0, 1, n), 7000) * np.exp(-tt * 60) * 0.07

    pad *= duck
    wet = verb(pad * 0.6 + (pl_l + pl_r) * 0.5)
    L = pad * 0.8 + sub * 0.9 + pl_l + drums + wet * 0.45
    R = pad * 0.8 + sub * 0.9 + pl_r + drums + wet * 0.45
    out = np.stack([L, R], 1)[: int(SR * seconds)]
    # gentle fades
    fi = int(SR * 1.0)
    fo = int(SR * 2.0)
    out[:fi] *= np.linspace(0, 1, fi)[:, None]
    out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    # level: target RMS ~ -20 dBFS, soft-clip peaks
    rms = np.sqrt(np.mean(out ** 2)) + 1e-9
    out *= (10 ** (-20 / 20)) / rms
    out = np.tanh(out * 1.2) / 1.2
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--mood', default='curious', choices=list(MOODS))
    ap.add_argument('--seconds', type=float, required=True)
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    x = build(a.mood, a.seconds, a.seed)
    sf.write(a.out, x.astype(np.float32), SR, subtype='PCM_16')
    print('music', a.out, f'{a.seconds:.1f}s', a.mood)
