# Films on the website

**Not used on the site since 2026-12-28** (replaced by the cut-outs in `public/people`). Kept for reference.

The short films in `public/film` are rendered with Blender 4.5 (Cycles, GPU). Working files, not part of the build.

1. `fetch.py` downloads the wood and light textures (Poly Haven, CC0). `screens.mjs` captures the real app screens and the sign.
2. `blender -b -P scene.py -- <scene> <out prefix> <width> <height> <samples> <first frame> <last frame>`
   Scenes: `shop` (home, wide), `shoptall` (home, phone), `shopback` (treat box), `foundwide` and `found` (night street).
3. `enc.sh` turns the frames into `name.mp4`, `name.webp` (last frame) and `name-first.webp`.

Paths inside point at `D:/tmp/render`; change them first. After rendering `shop` or `shoptall`, check that the QR decodes in every frame (a petal may cross it for a single frame; the last frame must scan). Never show a gain in reviews.
