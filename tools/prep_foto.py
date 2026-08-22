# -*- coding: utf-8 -*-
"""Ekip kareleri ve portre icin web varliklarini uretir.

Kaynak telefon fotograflari WhatsApp sikistirmasindan gecmis oldugu icin
once buyutulup netlestiriliyor, sonra hedef olcuye indiriliyor.

Olculer ekranda kaplanan alana gore secildi:
  ekip karesi  -> en fazla 260 CSS px (masaustu) / 60vw (mobil)  => 640 px yeter
  portre       -> en fazla 434 CSS px; mobilde ~338 px           => 1000 + 600 px

Calistirma:  py tools/prep_foto.py
"""
import glob, os
from PIL import Image, ImageOps, ImageFilter, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EKIP_SRC = os.path.join(ROOT, "Ekip ile fotolar")
PORTRE_SRC = os.path.join(ROOT, "profil foto")
IMG = os.path.join(ROOT, "images")

RATIO = 4 / 5.0
TOP_BIAS = 0.38          # dikey kirpmada yuzler ust bolgede kalsin


def crop_45(im):
    w, h = im.size
    if w / h > RATIO:                    # cok genis -> yanlardan kirp (merkez)
        nw = int(round(h * RATIO))
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = int(round(w / RATIO))           # cok uzun -> asagidan kirp (ust agirlikli)
    y = int(round((h - nh) * TOP_BIAS))
    return im.crop((0, y, w, y + nh))


def finish(im, w, h, contrast=1.06, color=1.07, bright=1.02):
    """Once 2x LANCZOS ile buyut, unsharp uygula, sonra hedefe indir:
    WhatsApp sikistirmasinin yumusattigi detay boylece daha temiz toparlaniyor."""
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=115, threshold=3))
    im = im.resize((w, h), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=60, threshold=2))
    im = ImageEnhance.Contrast(im).enhance(contrast)
    im = ImageEnhance.Color(im).enhance(color)
    return ImageEnhance.Brightness(im).enhance(bright)


def save(im, base, q=88):
    im.save(base + ".webp", "WEBP", quality=q, method=6)
    im.save(base + ".jpg", "JPEG", quality=q - 2, optimize=True, progressive=True)
    return os.path.getsize(base + ".webp") // 1024


def ekip():
    out = os.path.join(IMG, "ekip")
    os.makedirs(out, exist_ok=True)
    for f in glob.glob(os.path.join(out, "*")):
        os.remove(f)
    files = sorted(glob.glob(os.path.join(EKIP_SRC, "*.jpeg")) +
                   glob.glob(os.path.join(EKIP_SRC, "*.jpg")))
    for i, f in enumerate(files, 1):
        im = crop_45(ImageOps.exif_transpose(Image.open(f)).convert("RGB"))
        kb = save(finish(im, 640, 800), os.path.join(out, "ekip-%02d" % i))
        print("   ekip-%02d  640x800  %d KB" % (i, kb))
    return len(files)


def portre():
    src = sorted(glob.glob(os.path.join(PORTRE_SRC, "*.jpeg")) +
                 glob.glob(os.path.join(PORTRE_SRC, "*.jpg")))[0]
    p = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    w, h = p.size
    ch = int(round(w / RATIO))
    y0 = 150                              # alttaki yazi bandini disarida birakir
    p = p.crop((0, y0, w, min(y0 + ch, h)))
    for wide, tall, name in ((1000, 1250, "esra-portre"), (600, 750, "esra-portre-sm")):
        kb = save(finish(p, wide, tall, 1.05, 1.05, 1.03),
                  os.path.join(IMG, name), q=90)
        print("   %s  %dx%d  %d KB" % (name, wide, tall, kb))


if __name__ == "__main__":
    print("* ekip kareleri")
    n = ekip()
    print("  %d kare" % n)
    print("* portre")
    portre()
