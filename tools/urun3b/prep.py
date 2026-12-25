"""Urun fotografindan: 4x net doku (vektor amblem + yazi netlestirme), arka yuz dokusu, satir satir dis hat."""
import json,glob,sys
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
from sr import up,shock
E='../er/'; Q=4
P={'cleanball':'112','genel':'105','gunes':'565','sprey':'135','macun':'188','damla':'161','banyo':'107','kalsiyum':'2024_yeni','sampuan':'198','kantaron':None}
# amblem kutusu, web adresi kutusu (1x, urun kirpmasina gore), renk, donus
A={'cleanball':((62,68,216,164),(102,166,173,176),(255,255,255),0),'genel':((58,132,162,196),(72,207,148,217),(24,28,92),0),'gunes':((75,100,194,172),(90,175,177,187),(58,42,24),0),
'sprey':((111,280,200,333),(122,336,188,347),(24,28,92),0),'macun':((38,323,136,483),(136,372,146,442),(255,255,255),90),'damla':((56,133,154,190),(70,202,140,214),(24,28,92),0),
'banyo':((59,143,160,200),(73,213,147,225),(24,28,92),0),'kalsiyum':((76,129,172,207),None,(247,236,228),0),'sampuan':((64,157,180,223),(80,227,163,240),(24,28,92),0),'kantaron':((29,196,126,258),(43,259,110,271),(128,128,126),0)}
em=Image.open('amb.png').convert('L').point(lambda v:255-v); em=em.crop(em.getbbox())
NES={'genel':((71,307,116,322),(88,317,154,333)),'damla':((69,296,112,314),(84,307,147,322)),'banyo':((72,310,116,327),(87,320,152,336))}
def yaz(x,ang):
    f=ImageFont.truetype('C:/Windows/Fonts/ARIALNBI.TTF',160); b=f.getbbox(x); i=Image.new('L',(b[2]-b[0]+8,b[3]-b[1]+8)); ImageDraw.Draw(i).text((4-b[0],4-b[1]),x,255,font=f); i=i.rotate(ang,expand=True,resample=Image.BICUBIC); return i.crop(i.getbbox())
def url(cw):
    f=ImageFont.truetype('C:/Windows/Fonts/ARIALNB.TTF',160); b=f.getbbox('www.ersag.com.tr'); i=Image.new('L',(b[2]-b[0],b[3]-b[1])); ImageDraw.Draw(i).text((-b[0],-b[1]),'www.ersag.com.tr',255,font=f); return i
def box(x,r,ax):
    p=[(0,0)]*x.ndim; p[ax]=(r+1,r); c=np.cumsum(np.pad(x,p,'edge').astype(np.float64),ax); n=x.shape[ax]; return ((np.take(c,range(2*r+1,2*r+1+n),ax)-np.take(c,range(0,n),ax))/(2*r+1)).astype(np.float32)
def fit(sig,mask,b,rot,rng):                           # maskeyi fotograftaki yerine oturt (normalize ilinti)
    x0,y0,x1,y1=map(float,b); mk=mask.rotate(rot,expand=True) if rot else mask; best=-1;p=[x0,y0,x1,y1]; h,w=sig.shape
    def sc(q):
        X0,Y0,X1,Y1=q; W_,H_=X1-X0,Y1-Y0
        if W_<8 or H_<4: return -1
        t=np.asarray(mk.transform((w,h),Image.AFFINE,(mk.width/W_,0,-X0*mk.width/W_,0,mk.height/H_,-Y0*mk.height/H_),Image.BILINEAR) if 0 else place(mk,q,(w,h),1)).astype(np.float32)/255
        l,u,r,d=max(0,int(X0)-3),max(0,int(Y0)-3),int(X1)+4,int(Y1)+4; a=t[u:d,l:r]; c=sig[u:d,l:r]; a=a-a.mean(); c=c-c.mean(); return float((a*c).sum()/np.sqrt((a*a).sum()*(c*c).sum()+1e-6))
    best=sc(p)
    for st in(rng,rng/2,1,.5,.25):
        go=True
        while go:
            go=False
            for mv in((1,0,1,0),(0,1,0,1),(1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1)):
                for s in(st,-st):
                    q=[a+s*m for a,m in zip(p,mv)]; v=sc(q)
                    if v>best+1e-5: best,p,go=v,q,True
    return [float(z) for z in p],float(best)
def place(mk,q,size,k):
    X0,Y0,X1,Y1=[v*k for v in q]; w=max(1,round((X1-X0)*4)); h=max(1,round((Y1-Y0)*4)); s=mk.resize((w,h),Image.LANCZOS if k>1 else Image.BOX); c=Image.new('L',(size[0]*4,size[1]*4)); c.paste(s,(round(X0*4),round(Y0*4))); return c.resize(size,Image.BOX)
def is_(k):
    n=P[k]
    f=E+f'i_{n}.png' if n else glob.glob(E+'i_270*')[0]
    im=Image.open(f).convert('RGBA'); a=np.asarray(im).astype(float); al=a[...,3]; b=Image.fromarray(np.uint8(255*(al>128))).getbbox()
    a=a[b[1]:b[3],b[0]:b[2]]; al=a[...,3]/255; h,w=al.shape
    rgb=a[...,:3].copy(); rows=[]; core=al>.97
    for y in range(h):
        xs=np.where(al[y]>.5)[0]
        if not len(xs): rows.append(rows[-1] if rows else [0,w]); continue
        rows.append([int(xs[0]),int(xs[-1])+1]); c=np.where(core[y])[0]
        if len(c)>8 and k!='sprey' or (k=='sprey' and y>150 and len(c)>8):
            l,r=c[0]+3,c[-1]-3; rgb[y,:l]=rgb[y,l]; rgb[y,r:]=rgb[y,r]
        else: rgb[y]=rgb[y]*al[y][:,None]+np.array([226,232,238])*(1-al[y][:,None])
    base=Image.fromarray(np.uint8(rgb.clip(0,255)))
    if k in('genel','damla','banyo'): base=Image.fromarray(np.uint8(np.asarray(base)*.5+np.asarray(base.filter(ImageFilter.MedianFilter(3)))*.5))   # palet gurultusu
    emk=em.filter(ImageFilter.MaxFilter(9 if k in('genel','damla','banyo','sampuan','sprey','kantaron') else 5))
    big=np.asarray(up(base)).astype(np.float32); eb,ub,col,rot=A[k]; col=np.array(col,np.float32)
    for bx,src,rg in((eb,emk,4.),(ub,url(0),3.)):
        if not bx: continue
        x0,y0,x1,y1=bx; pad=6; m=np.zeros((h,w),bool); m[max(0,y0-pad):y1+pad,x0-pad:x1+pad]=True
        g=np.asarray(base).astype(np.float32); sig=1-np.minimum(np.abs(g-col).mean(-1)/np.percentile(np.abs(g-col).mean(-1)[m],90),1)
        q,v=fit(sig,src,bx,rot,rg); mk=src.rotate(rot,expand=True) if rot else src
        t=np.asarray(place(mk,q,(w*Q,h*Q),Q)).astype(np.float32)/255
        X0,Y0,X1,Y1=[int(c*Q) for c in q]; e_=9 if src is emk else 7; X0-=e_;X1+=e_;Y0-=e_;Y1+=e_
        if src is not emk and v<.45: print('  adres oturmadi',k,round(v,2)); continue
        L_=np.median(big[Y0:Y1,X0-6:X0],1); R_=np.median(big[Y0:Y1,X1:X1+6],1); sm=lambda c:box(box(c,14,0),14,0)     # alani iki yan kenardan duz gecisle doldur
        u=np.linspace(0,1,X1-X0,dtype=np.float32)[None,:,None]; fl=big.copy(); fl[Y0:Y1,X0:X1]=sm(L_)[:,None]*(1-u)+sm(R_)[:,None]*u; ink=col
        if k!='kalsiyum' and src is emk:                 # ust ve alt kenar da tutsun, kutu izi kalmasin
            vv=np.linspace(0,1,Y1-Y0,dtype=np.float32)[:,None,None]; hs=lambda r_:np.stack([box(box(r_[None,:,c],12,1),12,1)[0] for c in range(3)],-1); g_=fl[Y0:Y1,X0:X1]
            dt=hs(np.median(big[Y0-6:Y0,X0:X1],0))-g_[0]; db=hs(np.median(big[Y1:Y1+4,X0:X1],0))-g_[-1]; ed=np.clip(np.minimum(u,1-u)*12,0,1); fl[Y0:Y1,X0:X1]=g_+(dt[None]*(1-vv)+db[None]*vv)*ed
        big=fl*(1-t[...,None])+ink*t[...,None]; print(k,'amblem' if src is emk else 'adres',[round(c,1) for c in q],round(v,2))
    if k in NES:
        g=np.asarray(base).astype(np.float32); ts=[]
        for x,bx in zip(('Yeni Nesil','Temizlik Ürünü'),NES[k]):
            x0,y0,x1,y1=bx; sig=np.clip(1-g.mean(-1)/235,0,1)
            v,q,an=max((lambda r:(r[1],r[0],an))(fit(sig,yaz(x,an),bx,0,2.)) for an in range(0,15,2)); print(k,x,an,[round(c,1) for c in q],round(v,2))
            ts.append(np.asarray(place(yaz(x,an),q,(w*Q,h*Q),Q)).astype(np.float32)/255)
        t=np.maximum(*ts); near=np.asarray(Image.fromarray(np.uint8(t*255)).filter(ImageFilter.MaxFilter(35)))>20; lum=big.mean(-1); sat=big.max(-1)-big.min(-1); white=np.median(big[near&(lum>225)],0)
        er=near&((lum<243)&(sat<70)); er=np.asarray(Image.fromarray(np.uint8(er)*255).filter(ImageFilter.MaxFilter(7)))>0; er&=near; big[er]=white; big=big*(1-t[...,None])+np.array([22,22,30],np.float32)*t[...,None]
    Image.fromarray(np.uint8(big.clip(0,255))).save(f'tex/{k}.png')
    bk=np.zeros((h,8,3))
    for y,(l,r) in enumerate(rows): m=(r-l)//12; s=np.vstack([rgb[y,l+m//2:l+m+2],rgb[y,r-m-2:r-m//2]]); bk[y]=np.median(s,0)
    Image.fromarray(np.uint8(bk.clip(0,255))).save(f'tex/{k}_b.png')
    if k=='sprey': np.save('tex/sprey_a.npy',al)
    return {'w':w,'h':h,'rows':rows}
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(8) as ex: json.dump(dict(zip(P,ex.map(is_,P))),open('tex/sil.json','w'))
