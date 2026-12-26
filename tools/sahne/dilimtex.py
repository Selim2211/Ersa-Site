import numpy as np
from PIL import Image,ImageFilter
S=1024; y,x=np.mgrid[0:S,0:S]; X,Y=(x-S/2)/(S/2),(y-S/2)/(S/2); r=np.hypot(X,Y); th=np.arctan2(Y,X); rng=np.random.default_rng(4); n=11
ed=np.sort(np.linspace(0,2*np.pi,n,endpoint=False)+rng.uniform(-.07,.07,n)); a=(th-ed[0])%(2*np.pi); e2=np.append(ed-ed[0],2*np.pi); i=np.clip(np.searchsorted(e2,a,side='right')-1,0,n-1); lo,hi=e2[i],e2[i+1]
d=np.minimum(a-lo,hi-a)*np.maximum(r,.02)      # zara uzaklik
rf=.865+.012*np.sin(th*5+1)+.008*np.sin(th*11); seg=np.clip((d-.008)/.012,0,1)*np.clip((rf-r)/.016,0,1)*np.clip((r-.085)/.03,0,1)
kr=np.clip(((hi-lo)*r/2-d)/.02,0,1)
# meyve etinin lifleri: merkezden disa uzayan damlaciklar
def lif(fa,fr,t): 
    g=np.random.default_rng(t).normal(size=(int(fr),int(fa))); u=(th%(2*np.pi))/(2*np.pi)*fa; v=r*fr*.98; w=v+.6*np.sin(u*1.7); iu,iv=np.floor(u).astype(int),np.floor(w).astype(int); fu,fv=u-iu,w-iv; fu,fv=fu*fu*(3-2*fu),fv*fv*(3-2*fv); G=lambda q,p:g[np.clip(q,0,int(fr)-1),p%int(fa)]
    return (G(iv,iu)*(1-fu)+G(iv,iu+1)*fu)*(1-fv)+(G(iv+1,iu)*(1-fu)+G(iv+1,iu+1)*fu)*fv
f=lif(150,9,1)*.6+lif(260,16,2)*.4+lif(70,5,3)*.35; f=f/f.std()
et=np.stack([np.full_like(r,248.),142+18*f+26*(r-.4),18+13*f],-1); et=et+np.clip(f-1.05,0,1)[...,None]*np.array([6,62,80]); et=et*(1-.10*np.clip(1-d/.05,0,1)[...,None])
pith=np.stack([np.full_like(r,254.),226-26*np.clip((r-.90)/.04,0,1),168-70*np.clip((r-.90)/.04,0,1)],-1); kab=np.array([243.,126,14]); c=pith*(1-seg[...,None])+et*seg[...,None]; k=np.clip((r-.945)/.012,0,1)[...,None]; c=c*(1-k)+kab*k
Image.fromarray(np.uint8(np.clip(c,0,255))).filter(ImageFilter.GaussianBlur(.9)).save('dilim.png'); Image.fromarray(np.uint8(np.clip(120+30*f*seg+40*seg,0,255))).filter(ImageFilter.GaussianBlur(1.2)).save('dilim_b.png')
