"""Urun fotografindan: temiz doku (kenar tasmali, 2x), arka yuz dokusu, satir satir dis hat."""
import json,glob,os
import numpy as np
from PIL import Image,ImageFilter
E='../er/'
P={'cleanball':'112','genel':'105','gunes':'565','sprey':'135','macun':'188','damla':'161','banyo':'107','kalsiyum':'2024_yeni','sampuan':'198','kantaron':None}
out={}
for k,n in P.items():
    f=E+f'i_{n}.png' if n else glob.glob(E+'i_270*')[0]
    im=Image.open(f).convert('RGBA'); a=np.asarray(im).astype(float); al=a[...,3]; b=Image.fromarray(np.uint8(255*(al>128))).getbbox()
    a=a[b[1]:b[3],b[0]:b[2]]; al=a[...,3]/255; h,w=al.shape
    rgb=a[...,:3].copy(); rows=[]
    core=al>.97
    for y in range(h):
        xs=np.where(al[y]>.5)[0]
        if not len(xs): rows.append(rows[-1] if rows else [0,w]); continue
        rows.append([int(xs[0]),int(xs[-1])+1])
        c=np.where(core[y])[0]
        if len(c)>8 and k!='sprey' or (k=='sprey' and y>150 and len(c)>8):
            l,r=c[0]+3,c[-1]-3; rgb[y,:l]=rgb[y,l]; rgb[y,r:]=rgb[y,r]          # beyaz/koyu kenar sacagini temizle
        else: rgb[y]=rgb[y]*al[y][:,None]+np.array([226,232,238])*(1-al[y][:,None])
    big=Image.fromarray(np.uint8(rgb.clip(0,255))).resize((w*2,h*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,70,2)); big.save(f'tex/{k}.png')
    bk=np.zeros((h,8,3))                                                              # arka yuz: satirin kenar rengi
    for y,(l,r) in enumerate(rows):
        m=(r-l)//12; s=np.vstack([rgb[y,l+m//2:l+m+2],rgb[y,r-m-2:r-m//2]]); bk[y]=np.median(s,0)
    Image.fromarray(np.uint8(bk.clip(0,255))).save(f'tex/{k}_b.png')
    if k=='sprey': np.save('tex/sprey_a.npy',al)
    ws=np.array([r-l for l,r in rows],float); d=np.abs(np.diff(ws)); print(k,w,h,'genislik sicramalari',[(int(y),int(ws[y]),int(ws[y+1])) for y in np.where(d>5)[0]][:14])
    out[k]={'w':w,'h':h,'rows':rows}
json.dump(out,open('tex/sil.json','w'))
