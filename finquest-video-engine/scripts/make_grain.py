"""Generate film-grain tiles (W+256 x H+256) used by the Grain overlay."""
import numpy as np, os, zlib, struct
W, H = 1080 + 256, 1920 + 256
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'grain')
os.makedirs(out, exist_ok=True)

def write_png(path, arr):
    h, w = arr.shape
    raw = b''.join(b'\x00' + arr[y].tobytes() for y in range(h))
    def chunk(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    open(path, 'wb').write(png)

rng = np.random.default_rng(7)
for i in range(4):
    n = rng.normal(0, 1, (H, W))
    # slightly soften so grain reads as film, not digital noise
    n = (n + np.roll(n, 1, 0) * 0.35 + np.roll(n, 1, 1) * 0.35) / 1.25
    a = np.clip(128 + n * 60, 0, 255).astype(np.uint8)
    write_png(os.path.join(out, f'grain{i}.png'), a)
print('grain ok')
