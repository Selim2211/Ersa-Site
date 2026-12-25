import numpy as np
from PIL import Image,ImageFilter
def mm(a,r):
    from numpy.lib.stride_tricks import sliding_window_view as S
    lo=hi=a
    for ax in(0,1):
        p=[(0,0)]*3; p[ax]=(r,r)
        lo=S(np.pad(lo,p,'edge'),2*r+1,ax).min(-1); hi=S(np.pad(hi,p,'edge'),2*r+1,ax).max(-1)
    return lo,hi
def shock(a,r,g):
    """Kenari yerel en koyu/en acik degere dogru iter: yazi vektor gibi netlesir, halka olusmaz."""
    lum=a@np.array([.3,.59,.11],np.float32); lo,hi=mm(lum[...,None],r); d=(hi-lo)[...,0]
    t=np.clip((lum-lo[...,0])/np.maximum(d,1e-3),0,1); n=.5+np.clip((t-.5)*g,-.5,.5); n=n*n*(3-2*n)
    w=np.clip((d-14)/50,0,1)                      # duz ve yumusak yuzeylere dokunma
    clo,chi=mm(a,r); up=lum<0; out=a.copy()
    ct=np.clip((a-clo)/np.maximum(chi-clo,1e-3),0,1); cn=.5+np.clip((ct-.5)*g,-.5,.5); cn=cn*cn*(3-2*cn)
    return a*(1-w[...,None])+w[...,None]*(clo+(chi-clo)*cn)
def up(im,g=1.7):
    for r in(2,2):
        im=im.resize((im.width*2,im.height*2),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))
        im=Image.fromarray(shock(np.asarray(im.convert('RGB')).astype(np.float32),r,g).clip(0,255).astype(np.uint8))
    return im
if __name__=='__main__':
    import sys
    W=Image.new('RGB',(1800,1300)); 
    for i,(k,b) in enumerate({'cleanball':(60,60,210,276),'genel':(40,60,190,276),'kalsiyum':(30,130,230,418)}.items()):
        t=Image.open(f'tex/{k}.png').convert('RGB'); s=t.resize((t.width//2,t.height//2),Image.BOX).crop(b)
        W.paste(s.resize((600,864) ,Image.BICUBIC).resize((300,432)),(i*600,0)); W.paste(up(s).resize((600,864)),(i*600,433))
        W.paste(t.crop([2*q for q in b]).resize((300,432)),(i*600+300,0))
    W.save('../sr.png')
