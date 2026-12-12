"""Offline forced alignment (pocketsphinx) -> compact words.json.

  python3 scripts/align_words.py public/voice/raw/v02.wav content/scripts/v02.narration.txt public/voice/raw/v02.words.json

Gives per-word [word, start_ms, end_ms] for the exact narration text, so no paid
transcription call is needed. Words missing from the CMU dictionary are given a
rough letter-based pronunciation so alignment can continue.
"""
import json, re, subprocess, sys
import numpy as np
from pocketsphinx import Decoder

wav, txt, out = sys.argv[1:4]
text = open(txt).read()
raw_words = re.findall(r"[A-Za-z0-9£%'’-]+", text.replace('’', "'"))

def clean(w):
    return re.sub(r"[^a-z']", '', w.lower().replace('-', ' ')).strip("'")

pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
d = Decoder(samprate=16000, bestpath=False, loglevel='FATAL')

LETTER = {'a': 'AE', 'b': 'B', 'c': 'K', 'd': 'D', 'e': 'EH', 'f': 'F', 'g': 'G', 'h': 'HH', 'i': 'IH', 'j': 'JH', 'k': 'K', 'l': 'L', 'm': 'M', 'n': 'N', 'o': 'AA', 'p': 'P', 'q': 'K', 'r': 'R', 's': 'S', 't': 'T', 'u': 'AH', 'v': 'V', 'w': 'W', 'x': 'K S', 'y': 'Y', 'z': 'Z'}
tokens = []  # (display_word, dict_word)
for w in raw_words:
    parts = [p for p in re.split(r"[-\s]+", w) if p]
    for p in parts:
        c = clean(p)
        if not c:
            continue
        if d.lookup_word(c) is None:
            phones = ' '.join(LETTER.get(ch, '') for ch in c if ch in LETTER).split()
            d.add_word(c, ' '.join(phones), True)
        tokens.append((p, c))

d.set_align_text(' '.join(c for _, c in tokens))
d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
d.set_alignment()
d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
al = [(seg.name, seg.start, seg.duration) for seg in d.get_alignment() if seg.name not in ('<sil>', '<s>', '</s>', '(NULL)')]
res = []
ti = 0
for name, st, du in al:
    name = re.sub(r'\(\d+\)$', '', name)
    while ti < len(tokens) and tokens[ti][1] != name:
        ti += 1
    if ti >= len(tokens):
        break
    res.append([tokens[ti][0], st * 10, (st + du) * 10])
    ti += 1
print(f'aligned {len(res)}/{len(tokens)} words')
json.dump(res, open(out, 'w'))
