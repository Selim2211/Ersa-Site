import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F='C:/Windows/Fonts/'
def sil(a,x0,x1,yb,yb2,sag,ust,alt):
    """yazi seridini (tabani parabol) cevresinden iceri yayilan renkle doldurur (Laplace)"""
    X0,X1=int(x0)-6,int(x1)+7; Y0,Y1=int(min(yb,yb2)-ust)-6,int(max(yb,yb2)+max(sag,0)+alt)+7; r=a[Y0:Y1,X0:X1].copy(); yy,xx=np.mgrid[Y0:Y1,X0:X1]; u=np.clip((xx-x0)/(x1-x0),0,1); t=yb+(yb2-yb)*u+sag*(1-(2*u-1)**2)
    m=(yy>t-ust)&(yy<t+alt)&(xx>=x0)&(xx<=x1); r[m]=r[~m].mean(0) if (~m).any() else 0
    for _ in range(2500):
        n=(np.roll(r,1,0)+np.roll(r,-1,0)+np.roll(r,1,1)+np.roll(r,-1,1))/4; r[m]=n[m]
    g=np.random.default_rng(3).normal(0,1.6,r.shape[:2])[...,None]; r=np.where(m[...,None],r+g,r); a[Y0:Y1,X0:X1]=r
def yaz(a,s,font,x0,x1,yb,yb2,sag,renk,boy,S=6,yat=1.,yum=.55):
    """s'yi x0..x1 arasina, taban cizgisi yb->yb2, ortada sag kadar asagi yaylanarak yazar"""
    f=ImageFont.truetype(F+font,int(boy*S)); tw=f.getlength(s); k=(x1-x0)*S/tw; H,W=a.shape[:2]; X0,Y0=int(x0)-12,int(min(yb,yb2)-boy*1.4); w,h=int(x1-x0)+24,int(boy*2.2+abs(sag)+abs(yb2-yb)); L=Image.new('L',(w*S,h*S))
    for i,ch in enumerate(s):
        l=f.getlength(s[:i+1])-f.getlength(ch); u=(l+f.getlength(ch)/2)/tw; y=yb+(yb2-yb)*u+sag*(1-(2*u-1)**2); eg=np.degrees(np.arctan(((yb2-yb)-sag*4*(2*u-1))/(x1-x0)))
        g=Image.new('L',(int(boy*S*2.4),int(boy*S*2.4))); ImageDraw.Draw(g).text((boy*S*.8,boy*S*1.6),ch,255,font=f,anchor='ls'); g=g.rotate(-eg,resample=3,center=(boy*S*.8,boy*S*1.6))
        if abs(k-1)>.01: g=g.resize((max(1,int(g.width*k)),g.height),1)
        px=((x0-X0)*S+l*k-boy*S*.8*k); py=(y-Y0)*S-boy*S*1.6; L.paste(Image.composite(Image.new('L',g.size,255),Image.new('L',g.size,0),g),(int(px),int(py)),g)
    m=np.asarray(L.resize((w,h),1).filter(ImageFilter.GaussianBlur(yum))).astype(float)[...,None]/255; r=a[Y0:Y0+h,X0:X0+w]; a[Y0:Y0+h,X0:X0+w]=r*(1-m)+np.array(renk,float)*m
def ac(k): return np.asarray(Image.open(f'kes/{k}.png').convert('RGB')).astype(float).copy()
def kay(k,a): Image.fromarray(np.uint8(a.clip(0,255))).save(f'kes/{k}.png')
if __name__=='__main__':
    import subprocess; subprocess.run(['py','kes.py'],capture_output=True)
    a=ac('altin'); ox=530-103   # kirpma kaymasi: 0..1356 icinde ortadan
    dx=565-103; sil(a,dx-3,dx+262,942,943,7,24,8); yaz(a,'Soyulabilen Altın Maske','candaraz.ttf',dx+2,dx+256,942,943,7,(196,158,92),29); kay('altin',a)
    b=ac('kremyuzey'); sil(b,559,612,768,768,0,12,17); yaz(b,'gardenya','candarai.ttf',561,609,768,768,0,(226,218,238),13.5,yum=.45); yaz(b,'esintili','candarai.ttf',573,609,781,781,0,(226,218,238),13.5,yum=.45); kay('kremyuzey',b)
    c=ac('renkliler'); sil(c,563,634,851.5,857.5,0,11,4); sil(c,542,651,861.5,870.5,0,11,3.5); yaz(c,'RENKLİLER İÇİN','ARIALNI.TTF',566,631,851.5,857.5,0,(232,224,240),11.5,yum=.4); yaz(c,'ÜRETİLMİŞ ÖZEL FORMÜL','ARIALNI.TTF',545,648,861.5,870.5,0,(232,224,240),11.5,yum=.4); kay('renkliler',c)
    W=Image.new('RGB',(1500,800)); W.paste(Image.open('kes/altin.png').crop((400,820,800,990)).resize((900,382),1),(0,0)); W.paste(Image.open('kes/kremyuzey.png').crop((500,700,700,860)).resize((500,400),1),(0,390)); W.paste(Image.open('kes/renkliler.png').crop((400,760,720,900)).resize((900,394),1),(510,390)); W.paste(Image.open('kes/altin.png').resize((288,384),1),(910,0)); W.save('Z2.jpg',quality=93)
