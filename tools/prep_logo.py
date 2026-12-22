# -*- coding: utf-8 -*-
"""Logolari hazirlar.  Calistirma: py tools/prep_logo.py
Ersag: ekran goruntusunun kenarlari alt-piksel hassasiyetle izlenip SVG'ye cevrilir (her boyutta net).
Cigli Buro: cok renkli oldugu icin kaynak cozunurlugunde kirpilip webp yazilir."""
import numpy as np
from PIL import Image, ImageFilter

K = 4                                              # izleme oncesi buyutme
src = Image.open("ersağ logo/Screenshot_1.png").convert("RGB").crop((8, 60, 452, 400))
im = src.convert("L").resize((src.width * K, src.height * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
g = np.asarray(im, float)
f = np.pad((255 - g) / (255 - np.percentile(g, 1)), 1) - .5   # >0 murekkep

# Marching squares: kenar kesisimleri (h: yatay kenar, v: dikey kenar) ve hucre baglantilari
b = f > 0
code = b[:-1, :-1] * 1 + b[:-1, 1:] * 2 + b[1:, 1:] * 4 + b[1:, :-1] * 8
SEG = {1: "LT", 2: "TR", 3: "LR", 4: "RB", 5: "LTRB", 6: "TB", 7: "LB", 8: "BL", 9: "BT", 10: "TRBL", 11: "BR", 12: "RL", 13: "RT", 14: "TL"}
def edge(s, y, x):
    return {"T": ("h", y, x), "B": ("h", y + 1, x), "L": ("v", y, x), "R": ("v", y, x + 1)}[s]
def point(e):
    t, y, x = e
    if t == "h": a, c = f[y, x], f[y, x + 1]; return x + a / (a - c), float(y)
    a, c = f[y, x], f[y + 1, x]; return float(x), y + a / (a - c)
adj = {}
for y, x in zip(*np.nonzero((code > 0) & (code < 15))):
    s = SEG[int(code[y, x])]
    for i in range(0, len(s), 2):
        p, q = edge(s[i], y, x), edge(s[i + 1], y, x)
        adj.setdefault(p, []).append(q); adj.setdefault(q, []).append(p)

def rdp(p, tol):
    keep = np.zeros(len(p), bool); keep[[0, -1]] = True; st = [(0, len(p) - 1)]
    while st:
        i, j = st.pop()
        if j < i + 2: continue
        d = p[j] - p[i]; n = np.hypot(*d) or 1
        w = p[i + 1:j] - p[i]
        e = np.abs(d[0] * w[:, 1] - d[1] * w[:, 0]) / n if n > 1e-6 and np.any(d) else np.hypot(w[:, 0], w[:, 1])
        k = int(e.argmax())
        if e[k] > tol: keep[i + 1 + k] = True; st += [(i, i + 1 + k), (i + 1 + k, j)]
    return p[keep]

paths, seen = [], set()
for s in adj:
    if s in seen: continue
    loop, cur, prev = [], s, None
    while cur not in seen:
        seen.add(cur); loop.append(point(cur))
        nx = [n for n in adj[cur] if n != prev and n not in seen]
        if not nx: break
        prev, cur = cur, nx[0]
    p = np.array(loop)
    if len(p) < 40: continue                       # sikistirma kiri
    w = np.exp(-np.arange(-6, 7) ** 2 / (2 * 2.2 ** 2)); w /= w.sum()
    p = sum(np.roll(p, i - 6, 0) * c for i, c in enumerate(w))
    h = len(p) // 2
    paths.append(np.vstack([rdp(p[:h + 1], .22), rdp(np.vstack([p[h:], p[:1]]), .22)[1:-1]]) / K)
al = np.vstack(paths); o = al.min(0) - 1; size = al.max(0) - o + 1
d = "".join("M" + "L".join("%.2f %.2f" % tuple(q - o) for q in p) + "Z" for p in paths)
W, H = size
open("images/logo-ersag.svg", "w").write(
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*4:.0f}" height="{H*4:.0f}" viewBox="0 0 {W:.2f} {H:.2f}"><path fill="#393185" fill-rule="evenodd" d="{d}"/></svg>')
print("ersag", len(paths), "yol", len(d) // 1024, "KB", f"{W*4:.0f}x{H*4:.0f}")

c = Image.open("ersağ logo/WhatsApp Image 2026-08-22 at 12.24.00 (1).jpeg").convert("RGB")
box = c.convert("L").point(lambda v: 255 * (v < 225)).getbbox()
c = c.crop(box).point(lambda v: 255 if v > 240 else v)
c.save("images/logo-cigli.webp", quality=92, method=6); print("cigli", c.size)
