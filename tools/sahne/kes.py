# kareyi ikiye bol, dikisi bul, urunu ortalayarak 3:4 kirp -> kes/<ad>.png
import sys,numpy as np
from PIL import Image
C={'d0':('kuzey','ayaz'),'d1':('kahve','kollajen'),'g1':('argan','papatya'),'g2':('ellosyonu','yuzjeli'),'g3':('kolonya','cserum'),'g4':('','bebek'),'g5':('frezya','gardenya'),'g6':('venus','amira'),'g7':('poyraz','amir'),'g8':('valens','d3k2'),
'g9':('elma','yagcozucu'),'g10':('jel','kirec'),'g11':('renkliler','tul'),'g12':('hali','kremyuzey'),'g13':('cvitamini','magnezyum'),'g14':('omega','propolis'),'g15':('altin','moringa')}
# urunun yatay merkezi (yarim kare icinde 0..1); kahve gibi yana kayanlar icin
MX=dict(kahve=.62,elma=.62,kolonya=.54,propolis=.52,kollajen=.40,valens=.53,argan=.50,yagcozucu=.53,moringa=.445)
for d,(l,r) in C.items():
    try: im=Image.open(d+'.png').convert('RGB')
    except Exception: continue
    a=np.asarray(im).astype(float); w,h=im.size; m=w//2
    g=np.abs(np.diff(a[:,m-40:m+40].mean(-1),axis=1)).mean(0); idx=np.where(g>max(12,g.max()*.35))[0]; s0,s1=m-40+idx.min(),m-40+idx.max()+1
    print(d,(w,h),'dikis',s0,s1)
    for k,x0,x1 in((l,0,s0-3),(r,s1+4,w)):
        if not k: continue
        W=x1-x0; cw=int(h*3/4); cx=x0+MX.get(k,.5)*W; q=int(min(max(cx-cw/2,x0),x1-cw)); im.crop((q,0,q+cw,h)).save(f'kes/{k}.png')
