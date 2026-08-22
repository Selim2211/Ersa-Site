# -*- coding: utf-8 -*-
"""Urun fotograflarindan silindirik doku + yaricap profili uretir.

Sise bir donme cismi (solid of revolution). Telefonla cekilmis fotograflardan
  1) temizlenmis albedo,
  2) 360 derece acilmis doku (wrap texture),
  3) satir basina yaricap profili
cikarilir; main.js bunlari canvas'ta kati cisim olarak render eder.

Calistirma:  py tools/prep_urun.py [--preview]
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "kaynak-urun-fotolari")   # islenmemis telefon fotograflari
OUT = os.path.join(ROOT, "images", "urun")

TEXW = 1024        # doku genisligi = 360 derece
UPSCALE = 2        # kaynak fotograf kucuk; once buyutup sonra ornekliyoruz
MAX_THETA = 72.0   # bu acinin otesinde kaynak piksel ezik -> kullanma
LIGHT = -25.0      # sahne isigi (derece), render tarafiyla ayni

# Yalnizca on kare kullaniliyor. Ikinci kareyi korelasyonla hizalayip
# harmanlamak denendi: aci kestirimi guvenilir cikmadigi icin etiket ust uste
# binip hayalet yazi olusturuyordu. Etiket zaten ~140 derecelik yayi dolduruyor,
# kalan yay duz cam olarak uretiliyor.
PRODUCTS = [
    {"id": 1, "name": u"Kalsiyum · Magnezyum · Çinko · D Vitamini",
     "tint": "46, 75, 56", "frames": ["urun1_1.png"]},
    {"id": 2, "name": u"Glukozamin Kondroitin MSM",
     "tint": "150, 110, 66", "frames": ["urun2_1.png"]},
    {"id": 3, "name": u"Akgünlük (Boswellia Serrata)",
     "tint": "104, 88, 62", "frames": ["urun3_1.png"]},
]


# ---------------------------------------------------------------- temizlik
def load_clean(path):
    """RGBA fotografi acar: hale temizler, sisenin egikligini duzeltir,
    soguk mavi cast'i gri-dunya ile notralize eder. -> (rgb float, alpha float)"""
    im = Image.open(path).convert("RGBA")
    im = im.resize((im.width * UPSCALE, im.height * UPSCALE), Image.LANCZOS)

    a = np.asarray(im.getchannel("A"), dtype=np.float32) / 255.0
    # Kesim kenarindaki gri hale: alfayi 1px asindir, kismi pikselleri sertlestir
    a = np.minimum.reduce([a, np.roll(a, 1, 0), np.roll(a, -1, 0),
                           np.roll(a, 1, 1), np.roll(a, -1, 1)])
    a = np.clip((a - 0.35) / 0.5, 0, 1)

    # Telefon gurultusu / etiket tozu
    rgb_im = im.convert("RGB").filter(ImageFilter.MedianFilter(3))
    rgb = np.asarray(rgb_im, dtype=np.float32) / 255.0

    # --- egiklik: govde satirlarinin merkez cizgisine dogru fit
    ys, cs = [], []
    for y in range(a.shape[0]):
        xs = np.where(a[y] > 0.5)[0]
        if xs.size > 8:
            ys.append(y)
            cs.append(0.5 * (xs[0] + xs[-1]))
    if len(ys) > 20:
        ys = np.array(ys, dtype=np.float32)
        cs = np.array(cs, dtype=np.float32)
        k = np.polyfit(ys, cs, 1)[0]
        ang = math.degrees(math.atan(k))
        if abs(ang) > 0.3:
            rot = Image.fromarray((np.dstack([rgb, a]) * 255).astype(np.uint8), "RGBA")
            rot = rot.rotate(-ang, resample=Image.BICUBIC, expand=True,
                             fillcolor=(0, 0, 0, 0))
            arr = np.asarray(rot, dtype=np.float32) / 255.0
            rgb, a = arr[..., :3], arr[..., 3]

    # --- beyaz dengesi: kapak (ust bant) gri metal kabul edilir
    mask = a > 0.6
    top = int(mask.shape[0] * 0.16)
    sel = mask[:top]
    if sel.sum() > 200:
        m = rgb[:top][sel].reshape(-1, 3).mean(axis=0)
        gain = m.mean() / np.maximum(m, 1e-3)
        gain = np.clip(gain, 0.85, 1.20)
        gain = gain * np.array([1.02, 1.00, 0.97], dtype=np.float32)  # kreme dogru hafif sicaklik
        rgb = np.clip(rgb * gain, 0, 1)

    return rgb.astype(np.float32), a.astype(np.float32)


def smooth1d(v, k):
    pad = np.pad(v, k, mode="edge")
    ker = np.ones(2 * k + 1, dtype=np.float32) / (2 * k + 1)
    return np.convolve(pad, ker, mode="same")[k:-k]


def profile(a):
    """Satir basina merkez ve yaricap; simetrik + dikeyde yumusatilmis."""
    h = a.shape[0]
    c = np.full(h, np.nan, dtype=np.float32)
    r = np.full(h, np.nan, dtype=np.float32)
    for y in range(h):
        xs = np.where(a[y] > 0.5)[0]
        if xs.size > 4:
            c[y] = 0.5 * (xs[0] + xs[-1])
            r[y] = 0.5 * (xs[-1] - xs[0])
    good = ~np.isnan(r)
    y0 = int(np.argmax(good))
    y1 = int(h - 1 - np.argmax(good[::-1]))
    idx = np.arange(h)
    c = np.interp(idx, idx[good], c[good]).astype(np.float32)
    r = np.interp(idx, idx[good], r[good]).astype(np.float32)
    return smooth1d(c, 5), smooth1d(r, 7), y0, y1


# ---------------------------------------------------------------- unwrap
def unwrap(rgb, a, c, r, offset_deg):
    """Fotografi silindirik dokuya acar. Donen: (renk*agirlik toplami, agirlik)"""
    h, w = a.shape
    acc = np.zeros((h, TEXW, 3), dtype=np.float32)
    wgt = np.zeros((h, TEXW), dtype=np.float32)
    rows = np.arange(h)

    for j in range(TEXW):
        th = (j * 360.0 / TEXW) - offset_deg
        th = (th + 180.0) % 360.0 - 180.0
        if abs(th) > MAX_THETA:
            continue
        tr = math.radians(th)
        x = c + r * math.sin(tr)
        xi = np.floor(x).astype(np.int32)
        f = (x - xi).astype(np.float32)
        xi = np.clip(xi, 0, w - 2)
        col = rgb[rows, xi] * (1 - f)[:, None] + rgb[rows, xi + 1] * f[:, None]
        av = a[rows, xi] * (1 - f) + a[rows, xi + 1] * f

        # Fotograftaki egrilik golgesini kismen geri al -> duz albedo'ya yaklas.
        # Tam bolme fotografi patlatiyor; yumusak katsayi yeterli.
        col = col / (0.80 + 0.20 * math.cos(tr))
        wcol = (math.cos(tr) ** 1.5) * (av > 0.75)
        acc[:, j] = col * wcol[:, None]
        wgt[:, j] = wcol
    return acc, wgt


def gray(t):
    return t[..., 0] * .3 + t[..., 1] * .59 + t[..., 2] * .11


def best_offset(base_tex, base_w, rgb, a, c, r):
    """Ikinci kareyi, ortusen bolgedeki korelasyonu maksimize eden aciya oturtur."""
    bg = gray(base_tex)
    best, best_score = 0.0, -2.0
    for off in range(-90, 91, 2):
        acc, wg = unwrap(rgb, a, c, r, off)
        m = (wg > 0.25) & (base_w > 0.25)
        if m.sum() < 8000:
            continue
        x = gray(acc)[m]
        y = bg[m]
        x = x - x.mean()
        y = y - y.mean()
        d = math.sqrt(float((x * x).sum()) * float((y * y).sum()))
        s = float((x * y).sum()) / d if d > 1e-6 else -1
        if s > best_score:
            best_score, best = s, float(off)
    return best, best_score


def hblur(img, k):
    """Dairesel yatay kutu bulanikligi."""
    pad = np.concatenate([img[:, -k:], img, img[:, :k]], axis=1)
    ker = np.ones(2 * k + 1, dtype=np.float32) / (2 * k + 1)
    out = np.empty_like(img)
    for ch in range(img.shape[2]):
        sm = np.apply_along_axis(lambda v: np.convolve(v, ker, mode="same"),
                                 1, pad[..., ch])
        out[..., ch] = sm[:, k:-k]
    return out


def fill_gaps(tex, wgt, radii):
    """Etiketin ulasmadigi arka yayi duz cam olarak uretir.

    Etiket satirlarinda gercek cam rengi bilinmiyor; sisenin etiketsiz
    satirlarindan (omuz alti / etiket ustu ve dip) ornekleniyor, dikeyde
    en yakin cam satirlari arasinda interpole ediliyor. Boylece arka taraf
    yazi hayaleti degil, duz kahverengi cam olarak okunuyor."""
    h = tex.shape[0]
    covered = wgt > 0.06
    out = tex.copy()

    # Etiket bandi: parlak satirlarin ilkinden sonuncusuna kadar olan araliK.
    # Cam ornekleri YALNIZCA bu bandin disindan alinir; aksi halde etiketteki
    # mavi/turuncu seritler arka yuze yatay bant olarak siziyor.
    lum = np.array([gray(out[y][covered[y]]).mean() if covered[y].sum() > 8 else 1.0
                    for y in range(h)], dtype=np.float32)
    # Kapak da parlak; etiket aramasi omuz hizasinin ALTINDA baslar,
    # yoksa gumus kapak "etiket" sayilip arka yuzde kahverengiye boyaniyor.
    shoulder = int(np.argmax(radii > radii.max() * 0.93))
    # Etiket satiri = parlak (beyaz alan) VEYA mavimsi (uzerindeki lacivert
    # serit). Mavi serit koyu oldugu icin parlaklik testine takilmiyordu ve
    # arka yuze halka gibi siziyordu.
    blueish = np.zeros(h, dtype=bool)
    for y in range(h):
        if covered[y].sum() > 8:
            px = out[y][covered[y]]
            blueish[y] = px[:, 2].mean() > px[:, 0].mean() * 1.02
    labelish = (lum > 0.45) | blueish
    labelish[:shoulder + 1] = False
    idxs = np.where(labelish)[0]
    if idxs.size > 10:
        lab0, lab1 = max(shoulder + 1, int(idxs[0]) - 3), min(h - 1, int(idxs[-1]) + 3)
    else:
        lab0, lab1 = h, h
    plain_rows = np.array([y for y in range(h)
                           if not (lab0 <= y <= lab1) and covered[y].sum() > 8],
                          dtype=np.int32)
    if plain_rows.size < 8:
        plain_rows = np.array([int(np.argmin(lum))], dtype=np.int32)

    # Etiketsiz satirlarin (kapak, boyun, omuz, dip) temsili rengi: eksen
    # etrafinda ayni malzeme dondugu icin arka yuzde de bu renk gecerli.
    # En koyu %40 aliniyor ki on yuzdeki parlama arkaya tasinmasin.
    gcol = np.zeros((plain_rows.size, 3), dtype=np.float32)
    for i, y in enumerate(plain_rows):
        px = out[y][covered[y]]
        k = max(1, int(px.shape[0] * 0.4))
        order = np.argsort(gray(px))[:k]
        gcol[i] = px[order].mean(axis=0)
    gcol = np.stack([smooth1d(gcol[:, ch], 6) for ch in range(3)], axis=1)

    # Etiket bandinda gercek cam rengi bilinmiyor: bandin alt/ust komsularindan
    # dikey interpolasyon. Diger satirlar kendi rengini korur.
    rows = np.arange(h)
    back = np.stack([np.interp(rows, plain_rows, gcol[:, ch]) for ch in range(3)],
                    axis=1).astype(np.float32)
    # Dipte hafif koyulasma — cam kalinlasir
    vshade = 1.0 - 0.10 * np.clip((rows - h * 0.75) / (h * 0.25), 0, 1)
    back = back * vshade[:, None]

    # Dikis: agirlik dustukce cama yumusak gecis (smoothstep).
    # Genis rampa bilincli — etiket kelime ortasindan kesilmek yerine
    # sisenin egrisi boyunca cama karisarak biter.
    t = np.clip(wgt / 0.62, 0, 1)
    t = t * t * (3 - 2 * t)
    out = out * t[..., None] + back[:, None, :] * (1 - t[..., None])
    return np.clip(out, 0, 1)


# ---------------------------------------------------------------- render
def render(tex, radii, cap_y, angle_deg):
    """Kati cismi verilen acida cizer (JS tarafiyla ayni matematik)."""
    h = tex.shape[0]
    maxr = float(radii.max())
    W = int(math.ceil(maxr * 2)) + 4
    out = np.zeros((h, W, 4), dtype=np.float32)
    cx = W / 2.0
    thL = math.radians(LIGHT)
    xs_all = np.arange(W, dtype=np.float32) - cx + 0.5
    warm = np.array([1.0, .96, .88], dtype=np.float32)

    for y in range(h):
        r = float(radii[y])
        if r < 1:
            continue
        t = np.clip(xs_all / r, -1, 1)
        inside = np.abs(xs_all) <= r + 0.5
        th = np.arcsin(t)
        u = ((angle_deg + np.degrees(th)) % 360.0) / 360.0 * TEXW
        u0 = np.floor(u).astype(np.int32) % TEXW
        u1 = (u0 + 1) % TEXW
        f = (u - np.floor(u))[:, None]
        alb = tex[y, u0] * (1 - f) + tex[y, u1] * f

        cosL = np.clip(np.cos(th - thL), 0, 1)
        diffuse = 0.62 + 0.38 * cosL
        fres = 1.0 - 0.30 * np.abs(t) ** 3
        metal = cap_y[0] <= y <= cap_y[1]
        # Cam mat, kapak metalik: parlama darligi ve siddeti buna gore
        spec = (0.34 * cosL ** 22) if metal else (0.13 * cosL ** 60 + 0.07 * cosL ** 8)
        rim = 0.10 * np.clip((np.abs(t) - 0.90) / 0.10, 0, 1) * (t > 0)

        col = alb * (diffuse * fres)[:, None] + (spec + rim)[:, None] * warm
        cov = np.clip(r + 0.5 - np.abs(xs_all), 0, 1) * inside
        out[y, :, :3] = np.clip(col, 0, 1)
        out[y, :, 3] = cov
    return out


def to_img(arr):
    return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), "RGBA")


# ---------------------------------------------------------------- ana akis
def build(p, preview=None):
    frames = [os.path.join(SRC, f) for f in p["frames"]]
    rgb0, a0 = load_clean(frames[0])
    c0, r0, y0, y1 = profile(a0)

    # govdeye kirp
    rgb0, a0 = rgb0[y0:y1 + 1], a0[y0:y1 + 1]
    c0, r0 = c0[y0:y1 + 1], r0[y0:y1 + 1]
    H = rgb0.shape[0]

    tex, tot = unwrap(rgb0, a0, c0, r0, 0.0)

    for f in frames[1:]:
        rgbk, ak = load_clean(f)
        ck, rk, ky0, ky1 = profile(ak)
        rgbk, ak = rgbk[ky0:ky1 + 1], ak[ky0:ky1 + 1]
        ck, rk = ck[ky0:ky1 + 1], rk[ky0:ky1 + 1]
        # ayni yukseklige olcekle
        im = to_img(np.dstack([rgbk, ak])).resize((rgbk.shape[1], H), Image.LANCZOS)
        arr = np.asarray(im, dtype=np.float32) / 255.0
        rgbk, ak = arr[..., :3], arr[..., 3]
        idx = np.linspace(0, ck.shape[0] - 1, H)
        ck = np.interp(idx, np.arange(ck.shape[0]), ck).astype(np.float32)
        rk = np.interp(idx, np.arange(rk.shape[0]), rk).astype(np.float32)

        base = np.divide(tex, np.maximum(tot, 1e-4)[..., None])
        off, score = best_offset(base, tot, rgbk, ak, ck, rk)
        print("   %s -> ofset %+.0f derece (korelasyon %.3f)"
              % (os.path.basename(f), off, score))
        acc, wgt = unwrap(rgbk, ak, ck, rk, off)
        tex = tex + acc
        tot = tot + wgt

    texn = np.divide(tex, np.maximum(tot, 1e-4)[..., None])
    texn = fill_gaps(texn, tot, r0)

    # kapak: omuz hizasina kadar olan ust bolge
    maxr = float(r0.max())
    shoulder = int(np.argmax(r0 > maxr * 0.93))
    cap_y = (0, max(4, shoulder))

    os.makedirs(OUT, exist_ok=True)
    tid = p["id"]
    Image.fromarray((np.clip(texn, 0, 1) * 255).astype(np.uint8), "RGB") \
        .save(os.path.join(OUT, "urun%d-wrap.webp" % tid), "WEBP", quality=92, method=6)

    still = render(texn, r0, cap_y, 0.0)
    to_img(still).save(os.path.join(OUT, "urun%d-still.webp" % tid), "WEBP",
                       quality=92, method=6)

    meta = {
        "name": p["name"], "tint": p["tint"],
        "texW": TEXW, "texH": int(H), "light": LIGHT,
        "capY": [int(cap_y[0]), int(cap_y[1])],
        "maxR": round(maxr, 2),
        "radii": [round(float(v), 2) for v in r0],
    }
    with open(os.path.join(OUT, "urun%d.json" % tid), "w", encoding="utf-8") as fh:
        json.dump(meta, fh, ensure_ascii=False, separators=(",", ":"))

    print("   doku %dx%d, yaricap max %.0f, kapak 0..%d"
          % (TEXW, H, maxr, cap_y[1]))

    if preview is not None:
        for ang in (0, 45, 90, 135, 180):
            preview.append((p["id"], ang, render(texn, r0, cap_y, float(ang))))


if __name__ == "__main__":
    prev = [] if "--preview" in sys.argv else None
    for prod in PRODUCTS:
        print("* urun %d" % prod["id"])
        build(prod, prev)
    if prev:
        cell_h = max(x[2].shape[0] for x in prev) + 20
        cell_w = max(x[2].shape[1] for x in prev) + 20
        sheet = Image.new("RGB", (cell_w * 5, cell_h * 3), (239, 231, 213))
        for i, (pid, ang, arr) in enumerate(prev):
            im = to_img(arr)
            sheet.paste(im, ((i % 5) * cell_w + 10, (i // 5) * cell_h + 10), im)
        out = os.path.join(os.environ.get("TEMP", "."), "urun_preview.png")
        sheet.save(out)
        print("onizleme:", out)
