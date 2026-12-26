# Çekim klasörünü kurar: ek/ (fotoğraf), mas/ (ürün kesimi), t2/ (kareler), cik/ (filmler). tools/sahne içinde çalıştırın: py hazirla.py
import glob,os
from PIL import Image
for d in ('ek','mas','t2','cik'): os.makedirs(d,exist_ok=True)
for p in glob.glob('maske/*.webp'):
    k=os.path.basename(p)[:-5]; Image.open(p).convert('L').save(f'mas/{k}.png'); Image.open(f'../../images/sahne/{k}.webp').convert('RGB').resize((1152,1536),1).save(f'ek/{k}.png')
for k in ('dilim','dilim_b'): Image.open(k+'.webp').save(k+'.png')
