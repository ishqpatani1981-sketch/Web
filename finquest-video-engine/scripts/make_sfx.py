"""Synthesise FINQUEST's original sound-effect library into public/sfx/*.wav.

Everything is generated from oscillators and filtered noise, so the sounds are
original and free of third-party licences. Run: python3 scripts/make_sfx.py
"""
import os
import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'sfx')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(11)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.002, d=0.2, curve=4.0):
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) * curve / max(d, 1e-4))
    return e


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return sosfilt(sos, x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


def verb(x, size=0.35, mix=0.22, seed=0):
    n = int(SR * size)
    r = np.random.default_rng(seed).normal(0, 1, n) * np.exp(-np.arange(n) / SR * (6 / size))
    r = lp(r, 6000)
    dry = np.concatenate([x, np.zeros(n)])
    wet = np.convolve(x, r)[: len(dry)]
    wet = np.pad(wet, (0, len(dry) - len(wet)))
    wet = wet / (np.max(np.abs(wet)) + 1e-9) * np.max(np.abs(x))
    return dry * (1 - mix) + wet * mix


def save(name, x, peak=0.89):
    x = np.asarray(x, dtype=np.float64)
    fade = min(len(x), int(SR * 0.01))
    x[-fade:] *= np.linspace(1, 0, fade)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    sf.write(os.path.join(OUT, name + '.wav'), np.stack([x, x], 1).astype(np.float32), SR, subtype='PCM_16')


def bell(freqs, amps, dur, decay):
    tt = t(dur)
    return sum(a * np.sin(2 * np.pi * f * tt + rng.random()) * np.exp(-tt * decay * (1 + i * 0.6)) for i, (f, a) in enumerate(zip(freqs, amps)))


def coin(pitch=1.0):
    # inharmonic metallic partials + a tiny click
    base = 2350 * pitch
    x = bell([base, base * 1.51, base * 2.27, base * 2.92, base * 4.1], [1, 0.6, 0.45, 0.3, 0.15], 0.6, 7)
    click = bp(rng.normal(0, 1, len(x)), 3000, 9000) * env(len(x), 0.0005, 0.01, 6) * 0.6
    return verb(x + click, 0.3, 0.18)


save('coin', coin())
# a few coins landing
c = np.zeros(int(SR * 0.9))
for i, (off, p) in enumerate([(0, 1.0), (0.07, 1.08), (0.15, 0.94), (0.26, 1.03)]):
    s = coin(p) * (0.9 - i * 0.12)
    o = int(off * SR)
    c[o : o + len(s)] += s[: len(c) - o]
save('coins', c)

# chime: soft major arpeggio bells (milestone)
x = np.zeros(int(SR * 1.6))
for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
    s = bell([f, f * 2, f * 3.01], [1, 0.25, 0.08], 1.4, 3.2)
    o = int(i * 0.075 * SR)
    x[o : o + len(s)] += s[: len(x) - o] * (0.9 - i * 0.1)
save('chime', verb(x, 0.8, 0.3))

# success: warm rising two-note with pad
tt = t(1.3)
x = np.zeros(len(tt))
for i, f in enumerate([523.25, 783.99]):
    o = int(i * 0.12 * SR)
    seg = tt[: len(tt) - o]
    s = (np.sin(2 * np.pi * f * seg) + 0.3 * np.sin(4 * np.pi * f * seg)) * np.exp(-seg * 3)
    x[o:] += s
save('success', verb(x, 0.9, 0.35))

# whoosh: band-passed noise sweep
for name, d, lo0, lo1, gain in [('whoosh', 0.55, 300, 2400, 1.0), ('whoosh-soft', 0.7, 200, 1200, 0.7)]:
    n = int(SR * d)
    noise = rng.normal(0, 1, n)
    out = np.zeros(n)
    blocks = 40
    for b in range(blocks):
        a, z = b * n // blocks, (b + 1) * n // blocks
        k = b / blocks
        fc = lo0 + (lo1 - lo0) * np.sin(np.pi * k)
        out[a:z] = bp(noise, fc * 0.6, fc * 1.6)[a:z]
    shape = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    save(name, out * shape * gain)

# pop: short sine blip with pitch drop (UI pop-ins)
tt = t(0.14)
f = 900 * np.exp(-tt * 18) + 380
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.001, 0.05, 5)
save('pop', x, 0.7)

# click: very short tick for counters
tt = t(0.04)
x = bp(rng.normal(0, 1, len(tt)), 2500, 7000) * env(len(tt), 0.0003, 0.008, 5)
save('click', x, 0.6)

# tick: clock tick (wood-ish)
tt = t(0.09)
x = (np.sin(2 * np.pi * 1700 * tt) * 0.6 + bp(rng.normal(0, 1, len(tt)), 1500, 5000)) * env(len(tt), 0.0005, 0.02, 6)
save('tick', x, 0.7)

# impact: low thump + air for reveals
tt = t(1.6)
f = 110 * np.exp(-tt * 9) + 42
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2)
air = lp(rng.normal(0, 1, len(tt)), 900) * np.exp(-tt * 7) * 0.35
save('impact', verb(boom + air, 1.2, 0.25))

# thud: small soft landing
tt = t(0.35)
f = 160 * np.exp(-tt * 20) + 60
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14) + lp(rng.normal(0, 1, len(tt)), 600) * np.exp(-tt * 30) * 0.4
save('thud', x)

# riser: noise + rising tone, ~1.4s, ends abruptly (lead into a reveal)
tt = t(1.4)
f = 180 + 900 * (tt / tt[-1]) ** 2
tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
nz = hp(rng.normal(0, 1, len(tt)), 2000) * 0.5
shape = (tt / tt[-1]) ** 2.2
save('riser', (tone + nz) * shape, 0.7)

# error: soft two-tone descending buzz (mistakes, losses)
tt = t(0.5)
x = np.zeros(len(tt))
for i, fr in enumerate([392, 311]):
    o = int(i * 0.16 * SR)
    seg = tt[: len(tt) - o]
    sq = np.sign(np.sin(2 * np.pi * fr * seg)) * 0.25 + np.sin(2 * np.pi * fr * seg)
    x[o:] += lp(sq, 2500) * np.exp(-seg * 9)
save('error', x, 0.6)

# tap: contactless card beep
tt = t(0.22)
x = np.sin(2 * np.pi * 2093 * tt) * (tt < 0.11) * env(len(tt), 0.002, 0.2, 1)
save('tap', lp(x, 6000), 0.55)

# register: bright "ka-ching" style bell pair (original)
x = np.zeros(int(SR * 1.2))
s1 = bell([2637, 3951, 5274], [1, 0.4, 0.2], 1.0, 4)
s2 = bell([3136, 4699, 6272], [1, 0.4, 0.2], 1.0, 3.5)
x[: len(s1)] += s1 * 0.8
o = int(0.09 * SR)
x[o : o + len(s2)] += s2[: len(x) - o]
save('register', verb(x, 0.5, 0.25), 0.75)

# paper: rustle (receipts)
tt = t(0.6)
nz = rng.normal(0, 1, len(tt))
grains = (rng.random(len(tt)) < 0.004).astype(float)
grains = np.convolve(grains, np.hanning(400), 'same')
x = bp(nz, 1800, 8000) * (0.3 + grains) * np.sin(np.pi * tt / tt[-1])
save('paper', x, 0.5)

# crack: glass/screen crack
tt = t(0.5)
x = bp(rng.normal(0, 1, len(tt)), 2500, 12000) * np.exp(-tt * 25)
for k in range(6):
    o = int(rng.random() * 0.12 * SR)
    seg = len(tt) - o
    x[o:] += np.sin(2 * np.pi * (3000 + rng.random() * 3000) * tt[:seg]) * np.exp(-tt[:seg] * 40) * 0.4
save('crack', x, 0.65)

# rain: 3s loopable light rain
tt = t(3.0)
x = bp(rng.normal(0, 1, len(tt)), 800, 9000) * 0.25
drops = (rng.random(len(tt)) < 0.0015).astype(float)
x += bp(np.convolve(drops, np.hanning(60), 'same') * rng.normal(0, 1, len(tt)), 2000, 9000)
save('rain', x, 0.5)

# step: soft footstep
tt = t(0.18)
x = lp(rng.normal(0, 1, len(tt)), 700) * np.exp(-tt * 40) + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 35) * 0.6
save('step', x, 0.5)

# swell: gentle cinematic swell (soft pad crescendo) for takeaways
tt = t(2.2)
x = np.zeros(len(tt))
for f in [261.63, 329.63, 392.0, 523.25]:
    x += lp(np.sign(np.sin(2 * np.pi * f * tt)) * 0.2 + np.sin(2 * np.pi * f * 1.003 * tt), 1600)
x *= (tt / tt[-1]) ** 1.5 * np.exp(-np.maximum(0, tt - 1.9) * 20)
save('swell', verb(x, 1.0, 0.3), 0.6)

print('sfx:', sorted(os.listdir(OUT)))
