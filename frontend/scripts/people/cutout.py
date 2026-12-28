"""
Turns the studio photos (AI-made, one person on one flat colour) into cut-outs for the site.

  python cutout.py <folder with <name>-src.png and <name>-mask.png> <out folder> [name ...]

The mask comes from rembg (isnet-general-use). Here the edge is cleaned: the old backdrop colour is
taken out of half-transparent pixels, so hair has no halo on another colour. The hero's blank board
also gets the printed sign with a real QR to /demo, and the result is decoded again as a check.
"""
import os, sys
import cv2, numpy as np, qrcode
from PIL import Image, ImageDraw, ImageFont

SRC, OUT = sys.argv[1], sys.argv[2]
NAMES = sys.argv[3:]
FONT = os.path.join(os.path.dirname(__file__), "..", "..", "src", "fonts", "aneklatin-800.ttf")
SCALE = 1.5
URL = "https://revyu.co.in/demo"

def backdrop(img, a):
    """Second-order fit of the lit backdrop, so its colour is known behind every edge pixel."""
    h, w = a.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); x /= w; y /= h
    A = np.stack([np.ones_like(x), x, y, x*x, y*y, x*y], -1)
    m = a < 0.01
    idx = np.flatnonzero(m)[::97]
    c, *_ = np.linalg.lstsq(A.reshape(-1, 6)[idx], img.reshape(-1, 3)[idx], rcond=None)
    return (A.reshape(-1, 6) @ c).reshape(h, w, 3)

def cut(name):
    img = np.asarray(Image.open(f"{SRC}/{name}-src.png").convert("RGB")).astype(np.float32)
    a = np.asarray(Image.open(f"{SRC}/{name}-mask.png").convert("L")).astype(np.float32) / 255
    a = np.clip((a - 0.06) / 0.88, 0, 1)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8))
    keep = [i for i in range(1, n) if st[i, 4] > 0.004 * a.size]
    a = a * cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((9, 9))).astype(np.float32)
    B = backdrop(img, a)
    aa = np.maximum(a, 0.12)[..., None]
    F = np.where(a[..., None] < 0.98, (img - (1 - aa) * B) / aa, img)
    # Pixels that are nearly all backdrop borrow the nearest solid colour instead of a noisy guess.
    solid = (a > 0.9).astype(np.uint8)
    _, lbl = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(solid); lut = np.zeros((lbl.max() + 1, 2), int); lut[lbl[ys, xs]] = np.stack([ys, xs], 1)
    near = img[lut[lbl][..., 0], lut[lbl][..., 1]]
    k = np.clip((a - 0.15) / 0.6, 0, 1)[..., None]
    F = np.clip(F * k + near * (1 - k), 0, 255)
    if name == "rv_mobile":  # violet light caught in dark curls: pull it back to neutral near the edge
        band = cv2.dilate((a < 0.97).astype(np.uint8), np.ones((37, 37))) > 0
        band[int(a.shape[0] * 0.46):] = False
        lim = np.maximum(F[..., 0], F[..., 1]) + 4; spill = band & (F[..., 2] > lim)
        F[..., 2] = np.where(spill, F[..., 1] + 2, F[..., 2]); F[..., 0] = np.where(spill, np.minimum(F[..., 0], F[..., 1] + 14), F[..., 0])
    rgba = np.dstack([F, a * 255]).astype(np.uint8)
    size = (int(rgba.shape[1] * SCALE), int(rgba.shape[0] * SCALE))
    return Image.fromarray(rgba).resize(size, Image.LANCZOS)

def sign(w, h):
    k = 3; W, H = w * k, h * k
    s = Image.new("RGB", (W, H), "#ffffff"); d = ImageDraw.Draw(s)
    f = lambda px: ImageFont.truetype(FONT, int(px))
    top = int(H * 0.17); d.rectangle((0, 0, W, top), fill="#07301f")
    d.text((W / 2, top / 2), "Sharma Sweets", font=f(W * 0.118), fill="#ffffff", anchor="mm")
    d.text((W / 2, top + H * 0.062), "Scan to share your experience", font=f(W * 0.058), fill="#14241c", anchor="mm")
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0); q.add_data(URL); q.make(fit=True)
    m = q.get_matrix(); n = len(m); side = int(W * 0.78); c = side / n; x0 = (W - side) / 2; y0 = top + H * 0.115
    for r in range(n):
        for col in range(n):
            if m[r][col]: d.rectangle((x0 + col * c, y0 + r * c, x0 + (col + 1) * c - 1, y0 + (r + 1) * c - 1), fill="#0b1711")
    d.text((W / 2, H * 0.945), "Works with any phone camera", font=f(W * 0.045), fill="#46574e", anchor="mm")
    return s

def board(im):
    """Finds the blank white board and prints the sign on it, keeping its light and the fingers on top."""
    rgb = np.asarray(im)[..., :3].astype(np.float32); g = rgb.mean(-1); sat = rgb.max(-1) - rgb.min(-1)
    H, W = g.shape
    # The board is the only large area that is white AND perfectly smooth; cloth beside it has folds.
    smooth = cv2.GaussianBlur(np.abs(cv2.Laplacian(cv2.GaussianBlur(g, (0, 0), 1.5), cv2.CV_32F)), (0, 0), 4) < 0.5
    white = ((g > 200) & (sat < 24) & smooth).astype(np.uint8); white[: int(H * 0.48)] = 0
    white = cv2.morphologyEx(white, cv2.MORPH_OPEN, np.ones((41, 41)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(white); i = 1 + int(np.argmax(st[1:, 4]))
    core = lab == i
    ys, xs = np.nonzero(core)
    # Walk out from the smooth core to the real edges: the first strong step in brightness on each side.
    x0, x1, y0, y1 = np.percentile(xs, 2), np.percentile(xs, 98), np.percentile(ys, 2), np.percentile(ys, 98)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    gb = cv2.GaussianBlur(g, (0, 0), 1.2)
    def edge(px, py, dx, dy):
        prof = np.array([gb[int(np.clip(py + dy * t, 0, H - 1)), int(np.clip(px + dx * t, 0, W - 1))] for t in range(-30, 90)])
        step = np.abs(np.diff(prof)); hits = np.flatnonzero(step > 9)
        return None if len(hits) == 0 else hits[0] - 30
    def side(points, dx, dy):
        pts = [(px + dx * t, py + dy * t) for px, py in points if (t := edge(px, py, dx, dy)) is not None]
        return cv2.fitLine(np.float32(pts), cv2.DIST_HUBER, 0, 0.01, 0.01).ravel()
    vs, hs = np.linspace(0.12, 0.88, 40), np.linspace(0.1, 0.9, 40)
    L = side([(x0, y0 + (y1 - y0) * v) for v in vs], -1, 0); R = side([(x1, y0 + (y1 - y0) * v) for v in vs], 1, 0)
    T = side([(x0 + (x1 - x0) * v, y0) for v in hs], 0, -1); B = side([(x0 + (x1 - x0) * v, y1) for v in hs], 0, 1)
    def meet(a, b):
        t = np.linalg.solve(np.array([[a[0], -b[0]], [a[1], -b[1]]]), np.array([b[2] - a[2], b[3] - a[3]]))
        return [a[2] + a[0] * t[0], a[3] + a[1] * t[0]]
    q = np.float32([meet(L, T), meet(R, T), meet(R, B), meet(L, B)]); print("board", q.round().tolist())
    w, h = int(np.linalg.norm(q[1] - q[0])), int(np.linalg.norm(q[3] - q[0]))
    s = np.asarray(sign(w, h))
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [s.shape[1], 0], [s.shape[1], s.shape[0]], [0, s.shape[0]]]), q)
    # supersample so the small type stays clean
    S = np.diag([2.0, 2.0, 1.0]); warped = cv2.warpPerspective(s, S @ M, (W * 2, H * 2), flags=cv2.INTER_AREA, borderValue=(255, 255, 255))
    warped = cv2.resize(warped, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    quad = cv2.fillConvexPoly(np.zeros((H, W), np.uint8), q.round().astype(np.int32), 1)
    paper = cv2.morphologyEx(((g > 165) & (sat < 34) & (quad > 0)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5)))
    inside = cv2.GaussianBlur(paper.astype(np.float32), (0, 0), 0.9)[..., None]
    light = np.clip(cv2.GaussianBlur(g, (0, 0), 6) / 238, 0.8, 1.04)[..., None]
    out = rgb * (1 - inside) + np.clip(warped * 246 * light, 0, 255) * inside
    a = np.asarray(im)[..., 3]
    return Image.fromarray(np.dstack([out, a]).astype(np.uint8))

for name in NAMES:
    im = cut(name)
    if name == "rv_hero":
        im = board(im)
        flat = Image.new("RGB", im.size, "#ffb81c"); flat.paste(im, mask=im.getchannel("A"))
        for w in (im.width, 520, 400):
            t = cv2.cvtColor(np.asarray(flat.resize((w, int(flat.height * w / flat.width)), Image.LANCZOS)), cv2.COLOR_RGB2BGR)
            if w < 900: t = cv2.resize(t, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            print("QR at", w, "->", cv2.QRCodeDetector().detectAndDecode(t)[0] or "NOT READ")
    box = im.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    im = im.crop((box[0], box[1], box[2], im.height if box[3] > im.height - 12 else box[3]))
    im.save(f"{OUT}/{name.replace('rv_', '')}.webp", quality=84, alpha_quality=90, method=6)
    print(name, im.size, os.path.getsize(f"{OUT}/{name.replace('rv_', '')}.webp") // 1024, "KB")
