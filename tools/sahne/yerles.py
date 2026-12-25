# Boş sahneye ürün fotoğrafı yerleştirir: gölge, temas gölgesi, yansıma, ışık ve renk uyumu
import sys,numpy as np
from PIL import Image,ImageFilter
from concurrent.futures import ProcessPoolExecutor as PP
W,H=1200,1600
# ad:(foto, sahne, x, taban y, ürün boyu (karenin oranı), parlaklık, yansıma, cam, ayna)
U={
'argan':('309',0,.27,.70,.60,.97,.16,0,0),'papatya':('1791',0,.515,.70,.62,1,.16,0,0),'ellosyonu':('40',0,.765,.70,.56,.97,.16,0,0),
'kolonya':('1800',1,.275,.735,.62,1.02,.03,0,0),'cserum':('1780',1,.50,.735,.50,1,.03,0,0),'altin':('514',1,.725,.735,.56,.98,.03,0,0),
'bebek':('107',2,.265,.73,.58,.97,.06,0,0),'yuzjeli':('315',2,.525,.73,.56,.97,.06,0,0),
'frezya':('1688',3,.215,.735,.50,1,.08,.25,0),'venus':('1980',3,.485,.75,.50,1,.08,.4,0),'amira':('491',3,.76,.775,.52,1,.08,.45,0),
'kuzey':('31',4,.26,.73,.47,.92,.22,.1,0),'poyraz':('30',4,.51,.73,.47,.95,.22,.1,0),'amir':('493',4,.75,.73,.47,1,.22,.1,0),
'ayaz':('336',5,.245,.70,.47,.98,.2,.1,0),'valens':('1979',2,.765,.73,.50,1,.08,.4,0),'gardenya':('1712',5,.735,.70,.47,1,.2,.1,0),
'elma':('323',6,.28,.765,.66,.97,.14,0,0),'yagcozucu':('14',6,.565,.785,.66,.97,.14,0,0),'jel':('365',6,.805,.775,.66,.97,.14,0,0),
'renkliler':('1983',7,.205,.785,.66,.97,.07,0,0),'tul':('1660',7,.50,.785,.50,.97,.05,0,0),'hali':('7',7,.77,.785,.66,.95,.07,0,0),
'kirec':('2245',8,.41,.735,.62,.97,.05,0,0),'kremyuzey':('1831',8,.125,.775,.58,.97,.05,0,0),
'cvitamini':('600',9,.305,.78,.44,1,.07,0,0),'magnezyum':('2006',9,.505,.78,.44,1,.07,0,0),'omega':('400',9,.695,.80,.42,.97,.07,0,0),
'propolis':('404',10,.245,.76,.50,1,.2,0,0),'kahve':('1718',10,.49,.765,.50,.95,.2,0,0),'moringa':('411',10,.765,.76,.30,.95,.2,0,0),
'd3k2':('2004',11,.275,.74,.42,1,.06,0,0),'kollajen':('2242',11,.735,.74,.40,1,.06,0,0),
}
def G(a,r):
    im=Image.fromarray(np.uint8(np.clip(a,0,1)*255)); q=1 if r<9 else 4
    if q>1: im=im.reduce(q)
    im=im.filter(ImageFilter.GaussianBlur(r/q)); im=im.resize((a.shape[1],a.shape[0]),2) if q>1 else im
    return np.asarray(im,dtype=np.float32)/255
def yap(k):
    foto,sn,cx,by,boy,par,yan,cam,ayna=U[k]
    s=Image.open(f's{sn}.webp').convert('RGB')
    if ayna: s=s.transpose(0); cx=1-cx
    sw,sh=s.size; cw=int(sw*.335); ch=cw*4//3; x0=int(np.clip(cx*sw-cw/2,0,sw-cw)); y0=int(np.clip(by*sh-ch*(.86 if sn in (2,5,9) else .80),0,sh-ch))
    f=W/cw; bg=s.crop((x0,y0,x0+cw,y0+ch)).resize((W,H),1); B=np.asarray(bg,dtype=np.float32)/255
    px,py=(cx*sw-x0)*f,(by*sh-y0)*f
    a=Image.open(f'i{foto}.png').convert('RGBA'); a=a.crop(a.getchannel('A').point(lambda v:255*(v>40)).getbbox())
    h=int(boy*H); w=int(a.width*h/a.height)
    # öndeki saydam kenarları çarparak büyüt (beyaz hale olmasın)
    n=np.asarray(a,dtype=np.float32)/255; pm=Image.fromarray(np.uint8(np.dstack([n[...,:3]*n[...,3:],n[...,3:]])*255),'RGBA')
    r=np.asarray(pm.resize((w,h),1),dtype=np.float32)/255; al=r[...,3]; c=np.clip(r[...,:3]/np.maximum(al,.02)[...,None],0,1)
    ci=Image.fromarray(np.uint8(c*255)).filter(ImageFilter.UnsharpMask(2.2,70,2)); c=np.asarray(ci,dtype=np.float32)/255
    al=np.asarray(Image.fromarray(np.uint8(al*255)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)),dtype=np.float32)/255
    X,Y=int(px-w/2),int(py-h); P=np.zeros((H,W,3),np.float32); A=np.zeros((H,W),np.float32)
    ya,yb=max(0,Y),min(H,Y+h); xa,xb=max(0,X),min(W,X+w); P[ya:yb,xa:xb]=c[ya-Y:yb-Y,xa-X:xb-X]; A[ya:yb,xa:xb]=al[ya-Y:yb-Y,xa-X:xb-X]
    # düşen gölge: silüet sağa yatar, uzaklaştıkça yumuşar
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); eg,ky=.085,1.15
    sol,sag=np.argmax(A[int(py-h*.12)]>.5),W-np.argmax(A[int(py-h*.12)][::-1]>.5)
    der=(sag-sol)*.16                                   # tabanın derinliği (perspektif)
    d1=np.zeros((H,W),np.float32)
    for j in np.linspace(-.5,.5,9):                     # tabanın derinliği boyunca birkaç silüet
        t=(yy-(py-6+j*der))/eg                          # gölgedeki noktanın ürün üstündeki yüksekliği
        ux=xx-ky*t; vy=py-t; ok=(t>=0)&(t<h)
        vi=np.clip(vy,0,H-1).astype(int); ui=np.clip(ux,0,W-1).astype(int); d1=np.maximum(d1,np.where(ok,A[vi,ui],0))
    u=np.clip((xx-px)/(h*1.1),0,1); sh1=G(d1,5)*(1-u)+G(d1,20)*u; sh1*=.62*(1-.5*u)
    # temas gölgesi
    # ürünün alt kenarını izler (eğik tabanlı kutu ve şişelerde de yere oturur)
    alt=np.clip((yy-(py-h*.10))/(h*.05),0,1); kay=lambda dx,dy:np.roll(np.roll(A*alt,dy,0),dx,1)
    t1,t2,t3=G(kay(3,3),2.5),G(kay(8,5),8),G(kay(20,5),24)
    R=B*(1-sh1[...,None]*np.array([.92,.96,1.0])*.95)*(1-.62*t1[...,None])*(1-.42*t2[...,None])*(1-.30*t3[...,None])
    if yan:                                             # parlak yüzeyde yansıma
        t=np.clip(2*py-yy,0,H-1).astype(int); ref=P[t,xx.astype(int)]; ra=A[t,xx.astype(int)]*(yy>=py)*np.clip(1-(yy-py)/(h*.30),0,1)
        # yalnızca üst yüzeyde kalsın (ön kenara taşmasın)
        ra=G(ra,4)*yan; R=R*(1-ra[...,None])+np.stack([G(ref[...,i],4) for i in range(3)],-1)*ra[...,None]*.9
    # ışık: soldan gelir; renk sahnenin ortalamasından
    cev=B[max(0,Y):int(py),:].reshape(-1,3).mean(0); lum=cev.mean(); ton=cev/lum; ton=1+(ton-1)*.22
    z=np.clip((xx-X)/w,0,1); isik=1.05-.30*np.clip((z-.35)/.65,0,1)**1.4-.10*np.clip(.12-z,0,1)/.12
    dik=1-.10*np.clip((yy-(py-h*.25))/(h*.25),0,1)
    k_=par*(.86+.20*np.clip(lum/.55,0,1)); Q=P*isik[...,None]*dik[...,None]*k_*ton
    if cam:                                             # cam: açık, renksiz yerlerden arka plan görünsün
        doy=P.max(-1)-P.min(-1); m=np.clip((P.min(-1)-.45)/.4,0,1)*np.clip(1-doy*2.2,0,1)*cam
        bl=np.stack([G(B[...,i],9) for i in range(3)],-1); Q=Q*(1-m[...,None])+Q*np.clip(bl*1.25,0,1.1)*m[...,None]
    kenar=np.clip(1-G(A,7),0,1)*A*.55; bl=np.stack([G(B[...,i],22) for i in range(3)],-1); Q=Q*(1-kenar[...,None]*.6)+bl*kenar[...,None]*.6
    R=R*(1-A[...,None])+np.clip(Q,0,1)*A[...,None]
    # ortak son dokunuş: hafif kontrast ve film greni
    R=np.clip(R,0,1); R=R+.05*(R-.5)*(1-np.abs(2*R-1)); g=np.random.default_rng(7).normal(0,.008,(H,W,1)); R=np.clip(R+g,0,1)
    Image.fromarray(np.uint8(R*255)).save(f'son/{k}.png'); return k
if __name__=='__main__':
    import os; os.makedirs('son',exist_ok=True); K=sys.argv[1:] or list(U)
    with PP(6) as p: list(p.map(yap,K))
    t=Image.new('RGB',(min(8,len(K))*244,-(-len(K)//8)*325))
    for i,k in enumerate(K): t.paste(Image.open(f'son/{k}.png').resize((240,320),1),(i%8*244,i//8*325))
    t.save('levha.png')
