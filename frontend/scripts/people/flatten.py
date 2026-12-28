"""
Evens out a photo's lit backdrop to one exact colour so the picture sits on a page panel with no seam.
  python flatten.py <photo> <#hex> <out.webp> [size]
"""
import sys
import numpy as np
from PIL import Image
src, hexc, out = sys.argv[1:4]; size = int(sys.argv[4]) if len(sys.argv) > 4 else 1400
T = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
I = np.asarray(Image.open(src).convert("RGB")).astype(np.float32); h, w, _ = I.shape
y, x = np.mgrid[0:h, 0:w].astype(np.float32); x /= w; y /= h
A = np.stack([np.ones_like(x), x, y, x*x, y*y, x*y, x**3, y**3], -1).reshape(-1, 8); P = I.reshape(-1, 3)
ref = np.median(np.concatenate([I[:40].reshape(-1, 3), I[:, :20].reshape(-1, 3), I[:, -20:].reshape(-1, 3)]), 0)
m = np.abs(P - ref).max(1) < 40
for tol in (22, 14, 9, 7):                       # keep only pixels that agree with a smooth backdrop
    c, *_ = np.linalg.lstsq(A[m][::23], P[m][::23], rcond=None); B = A @ c
    m = np.abs(P - B).max(1) < tol
B = B.reshape(h, w, 3); d = np.abs(I - B).max(-1)
O = I * (T / np.maximum(B, 20))
k = np.clip((d - 7) / 13, 0, 1)[..., None]       # noise in the backdrop goes to the exact colour, shadows stay
O = O * k + T * (1 - k)
Image.fromarray(np.clip(O, 0, 255).astype(np.uint8)).resize((size, int(size * h / w)), Image.LANCZOS).save(out, quality=86, method=6)
print(out, "backdrop pixels", round(float(m.mean()), 2))
