"""Ustteki siralama icin buyuk net kucuk resimler: <ad>-mini.webp (840 px yukseklik)"""
import sys,json,numpy as np
from PIL import Image,ImageFilter
from prep import P,E
import glob
O=sys.argv[1]; MW={}
for k,n in P.items():
    f=E+f'i_{n}.png' if n else glob.glob(E+'i_270*')[0]
    al=Image.open(f).convert('RGBA').split()[3]; al=al.crop(al.point(lambda v:255*(v>128)).getbbox()); t=Image.open(f'tex/{k}.png').convert('RGB')
    a=np.asarray(al.resize(t.size,Image.BICUBIC).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)/255; a=np.clip((a-.5)*3.2+.42,0,1); a=a*a*(3-2*a)   # yumusak, tirtiksiz kenar
    im=t.copy(); im.putalpha(Image.fromarray(np.uint8(a*255))); w=round(840*im.width/im.height); pm=im.resize((w,840),Image.LANCZOS); pm.save(f'{O}/{k}-mini.webp',quality=86,method=6); MW[k]=w
json.dump(MW,open('mini.json','w')); print(MW)
