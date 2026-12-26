"""python film.py <ad> [kare,kare]  -> cik/<ad>-l.mp4 960x1280, -s.mp4 540x720 (30 kare/sn, basi sonuna baglanir)"""
import sys,os,subprocess,numpy as np
from PIL import Image
from scipy import ndimage as nd
from plan import P
N=180; W,H=960,1280; Q=1.2; T=2*np.pi; D,U=30.,100.
# etkiler (1152x1536 olcusunde, x,y merkez + yaricap)
F=dict(amir=[('duman',950,900,800,150,.34),('kor',1030,1030,150,80,.7),('su',1230,1536,3)],amira=[('golge',.10)],argan=[('golge',.13),('salla',70,900,190,220,6)],
ayaz=[('ates',120,400,170,260),('kor',120,430,260,330,.35)],bebek=[('su',820,960,2.2),('golge',.05)],cserum=[('golge',.10)],cvitamini=[('salla',150,170,330,260,6),('salla',900,130,330,260,6),('golge',.09)],
d3k2=[('golge',.13),('salla',1000,870,190,170,5)],ellosyonu=[('golge',.11)],elma=[('golge',.08)],frezya=[('salla',110,560,230,340,6),('golge',.07)],gardenya=[('golge',.11),('salla',160,300,420,300,5)],
hali=[('golge',.12)],jel=[('su',1130,1536,1.5),('golge',.05)],kahve=[('duman',190,850,560,150,.6),('bokeh',.3)],kirec=[('akis',915,890,850,1200,48),('salla',980,520,230,300,6)],kollajen=[('golge',.15)],
kolonya=[('deniz',640,900,.5)],kremyuzey=[('golge',.07)],kuzey=[('duman',130,760,500,210,.42),('duman',900,1430,300,200,.25)],magnezyum=[('golge',.13)],omega=[('deniz',240,640,.8),('salla',110,820,130,260,6)],
papatya=[('salla',110,1050,230,330,7),('salla',1010,930,230,360,7),('golge',.06)],poyraz=[('golge',.17),('salla',90,1160,210,230,8),('salla',330,180,380,260,5)],propolis=[('salla',990,960,190,220,6),('golge',.08)],
renkliler=[('salla',620,330,640,300,11),('golge',.06)],tul=[('salla',520,420,470,560,20),('golge',.07)],valens=[('bokeh',.75)],venus=[('su',1230,1536,4),('deniz',560,860,.45)],
yagcozucu=[('ates',110,890,90,34),('duman',150,640,430,130,.28),('bokeh',.15)],yuzjeli=[('su',1260,1536,4.5),('golge',.08)],altin=[('bokeh',.5)],moringa=[('duman',960,730,420,110,.55),('golge',.08)],
okyanus=[('su',1240,1536,4),('deniz',560,980,.6)],krizantem=[('golge',.09)],
gunes=[('deniz',285,560,.7),('golge',.05)],macun=[('golge',.09)],sampuan=[('duman',900,620,430,150,.35),('golge',.06)],kantaron=[('salla',170,720,230,330,7),('salla',830,1060,200,220,5),('golge',.08)],
genel=[('golge',.11),('salla',930,1090,190,200,4)],damla=[('salla',230,300,360,420,9),('golge',.10)],banyo=[('salla',170,600,200,260,5),('golge',.07)],sprey=[('salla',960,500,230,700,11),('salla',170,600,190,240,5),('golge',.08)],kalsiyum=[('golge',.12)])
yolu=lambda k:f'kes/{k}.png' if os.path.exists(f'kes/{k}.png') else f'ek/{k}.png'
def gurultu(tohum,w,h,ol,adet=26,yuk=0,z=1):
    """periyodik akan gurultu: islev(t) -> h x w, ort 0, std 1. ol: ortalama dalga boyu (px), yuk: dongude kac dalga yukari akar"""
    r=np.random.default_rng(tohum); a=r.uniform(0,T,adet); l=ol*r.uniform(.6,1.9,adet); ph=r.uniform(0,T,adet); m=r.integers(-z,z+1,adet); kx,ky=T/l*np.cos(a),T/l*np.sin(a)
    if yuk: ky=np.abs(ky)+T/ol*.35; m=np.maximum(1,np.round(yuk*ky*ol/T)).astype(int)
    else: m[m==0]=1
    x,y=np.arange(w),np.arange(h); ex=np.exp(1j*np.outer(x,kx)); ey=np.exp(1j*np.outer(y,ky)); g=l**.6; g=g/np.sqrt((g**2).sum()/2)
    return lambda t:((ey*(g*np.exp(1j*(ph+T*m*t))))@ex.T).real
def ikiz(r,H,W,J,sg):
    a=[nd.gaussian_filter(r.normal(size=(H//10,W//10)),sg) for _ in range(2)]; return [J(q/q.std()*.8) for q in a]
def kodla(k,cl=22,cs=23):
    R=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-pix_fmt','yuv420p','-movflags','+faststart','-an']; X=['-c:v','libx264','-preset','slow','-g','180','-keyint_min','180','-sc_threshold','0','-x264-params','ipratio=1.1:pbratio=1.1:aq-mode=3']
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'ana/{k}.mp4',*X,'-crf',str(cl),'-maxrate','4000k','-bufsize','8000k',*R,f'cik/{k}-l.mp4','-vf','scale=540:720:flags=lanczos,unsharp=3:3:0.35',*X,'-crf',str(cs),'-maxrate','1300k','-bufsize','2600k',*R,f'cik/{k}-s.mp4'],check=True)
def main(k,kareler=None):
    src=np.asarray(Image.open(yolu(k)).convert('RGB')).astype(np.float32)/255; pre=[nd.spline_filter(src[...,c],3,output=np.float32) for c in range(3)]
    ma=np.asarray(Image.open(f'mas/{k}.png').resize((W,H),1)).astype(np.float32)/255; y,x=np.mgrid[0:H,0:W].astype(np.float32); X,Y=x*Q,y*Q
    uz=nd.distance_transform_edt(ma<.5)*Q; dis=np.clip((uz-4)/110,0,1); dis=dis*dis*(3-2*dis)          # urunun kendisi hic oynamaz
    tab=np.where(ma.max(1)>.5)[0].max()*Q; yh=P[k]['yh']; # paralaks derinligi: urunun tabani 0, ufuk en uzak, on taraf yakin
    der=np.clip((tab-Y)/(tab-yh),-.9,1); dep=np.where(der>0,13*np.maximum(der,0)**1.5,6*der); par=dep/(D+dep)*dis
    fx=F.get(k,[]); lum=src.mean(-1); lumk=np.asarray(Image.fromarray(np.uint8(lum*255)).resize((W,H),1)).astype(np.float32)/255; J=lambda a:np.asarray(Image.fromarray(a.astype(np.float32),'F').resize((W,H),2)); hz=[]
    b0=ma>.5; bx=np.where(b0.any(0))[0]; bw=bx.max()-bx.min()
    for j,e in enumerate(fx):
        ad=e[0]
        if ad=='golge': n=gurultu(j+3,W//8,H//8,46,14); hz.append(lambda t,n=n,s=e[1]:('c',1+s*np.clip(J(n(t)),-1.6,1.6)*.75))
        elif ad=='salla':
            cx,cy,rx,ry,a=e[1:]; w=np.exp(-(((X-cx)/rx)**2+((Y-cy)/ry)**2)*1.1)*dis; f1=np.sin; hz.append(lambda t,w=w,a=a,cx=cx:('d',w*a*(f1(T*t+X/230)*.7+f1(2*T*t+X/140+Y/260)*.42),w*a*.35*f1(T*t+X/170+1.2)))
        elif ad=='su':
            y0,y1,a=e[1:]; w=np.clip((Y-y0)/120,0,1)*dis*np.clip((1560-Y)/90,0,1); per=.35+1.1*np.clip((Y-y0)/max(1,y1-y0),0,1)
            hz.append(lambda t,w=w,a=a,per=per:('d',w*a*per*(np.sin(Y/24/per+T*3*t+X/170)*.6+np.sin(Y/38/per-T*2*t+X/120)*.5),w*a*per*.5*np.sin(X/90+Y/30/per+T*3*t)))
        elif ad=='deniz':
            y0,y1,s=e[1:]; w=np.clip((Y-y0)/70,0,1)*np.clip((y1-Y)/90,0,1)*dis; pr=.4+.9*np.clip((Y-y0)/(y1-y0),0,1); hz.append(lambda t,w=w,pr=pr:('d',w*2.0*pr*np.sin(Y/26/pr+T*2*t+X/160),w*2.0*pr*np.sin(X/95+Y/34+T*2*t)))
            r=np.random.default_rng(j+9); A,B=ikiz(r,H,W,J,2.4); pk=nd.gaussian_filter(np.clip((lumk-nd.gaussian_filter(lumk,16))*5,0,1),3)*w
            hz.append(lambda t,pk=pk,A=A,B=B,s=s:('c',1+s*.5*pk*np.clip(A*np.cos(T*3*t)+B*np.sin(T*3*t),-1.6,1.6)))
        elif ad=='bokeh':
            r=np.random.default_rng(j+5); A,B=ikiz(r,H,W,J,2.4); pk=nd.gaussian_filter(np.clip((nd.gaussian_filter(lumk,3)-nd.gaussian_filter(lumk,45)-.05)*5,0,1),2)*dis; hz.append(lambda t,pk=pk,A=A,B=B,s=e[1]:('c',1+s*.55*pk*np.clip(A*np.cos(T*2*t)+B*np.sin(T*2*t),-1.6,1.6)))
        elif ad=='kor':
            cx,cy,rx,ry,s=e[1:]; w=np.exp(-(((X-cx)/rx)**2+((Y-cy)/ry)**2)); n=gurultu(j+31,W//8,H//8,16,18,z=3); im=np.asarray(Image.open(yolu(k)).convert('RGB').resize((W,H),1)).astype(np.float32)/255; kz=np.clip((im[...,0]-im[...,2])*2.2,0,1)*w; hz.append(lambda t,kz=kz,n=n,s=s:('c',1+s*kz*(J(n(t))*.55+.25*np.sin(T*5*t)*np.sin(T*3*t+1))))
        elif ad=='ates':
            cx,cy,rx,ry=e[1:]; w=np.exp(-(((X-cx)/rx)**4+((Y-cy)/ry)**4))*dis; n1=gurultu(j+41,W//4,H//4,max(10,ry/5),18,yuk=5); n2=gurultu(j+42,W//4,H//4,max(10,ry/5),18,yuk=6); a=min(15,ry*.10+2)
            hz.append(lambda t,w=w,n1=n1,n2=n2,a=a:('d',w*a*J(n1(t)),w*a*1.5*J(n2(t)))); hz.append(lambda t,w=w,n1=n1:('c',1+w*.16*J(n1(t))+w*.10*np.sin(T*7*t)*np.sin(T*4*t)))
        elif ad=='akis':
            xa,ya,xb,yb,hw=e[1:]; u=np.clip((Y-ya)/(yb-ya),0,1); mx=xa+(xb-xa)*u**.7; w=np.exp(-((X-mx)/hw)**4)*np.clip((Y-ya+10)/40,0,1)*np.clip((yb+60-Y)/90,0,1)*np.clip(uz/40,0,1); n=gurultu(j+51,W//2,H//2,26,20,yuk=1); 
            def ak(t,w=w): q=np.sin(Y/13-T*14*t+X/9)*.6+np.sin(Y/29-T*9*t+X/21)*.6; return ('d',w*2.2*np.sin(Y/24-T*10*t),w*5.5*q)
            hz.append(ak); hz.append(lambda t,w=w:('c',1+w*.13*np.sin(Y/16-T*13*t+X/11)))
        elif ad=='duman':
            cx,cy,h,rw,s=e[1:]; u=(cy-Y)/h; ge=rw*(.35+.75*np.clip(u,0,1)); n1=gurultu(j+61,W//4,H//4,34,22,yuk=2); n2=gurultu(j+62,W//4,H//4,70,16,yuk=1); n3=gurultu(j+63,W//4,H//4,52,16,yuk=2)
            zar=np.clip(u/.12,0,1)*np.clip((1.05-u)/.6,0,1)
            def du(t,zar=zar,ge=ge,s=s,cx=cx,u=u):
                yol=cx+rw*.35*np.clip(u,0,1)*J(n2(t))*.8; q=(X-yol)/ge; ip=1-np.abs(J(n1(t))*.55+q*1.1+J(n3(t))*.35); return ('s',s*zar*np.exp(-q*q*1.6)*np.clip(ip,0,1)**2.6*np.clip(uz/14,0,1))
            wd=zar*np.exp(-((X-cx)/ge)**2)*dis; hz.append(lambda t,wd=wd:('d',wd*7*J(n3(t)),wd*5*J(n2(t)))); hz.append(du)
    kay=kareler or range(N); pr=None; out=[]
    if not kareler:
        os.makedirs('ana',exist_ok=True); pr=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','6','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-an',f'ana/{k}.mp4'],stdin=subprocess.PIPE)
    icm=nd.gaussian_filter(np.clip(ma*2-1,0,1),3)
    for i in kay:
        t=i/N; cxm,czm=.34*np.sin(T*t)*U,.16*np.sin(T*t+1.1)*U; dx=par*cxm*1.5; dy=-par*czm*1.5; C=np.ones((H,W),np.float32); S=None
        for h_ in hz:
            r=h_(t)
            if r[0]=='d': dx=dx+r[1]; dy=dy+r[2]
            elif r[0]=='c': C=C*r[1]
            else: S=r[1] if S is None else S+r[1]
        im=np.stack([nd.map_coordinates(p,(Y-dy,X-dx),order=3,prefilter=False,mode='nearest') for p in pre],-1); im=im*C[...,None]
        # urunun ustunden gecen isik suzmesi
        g=(t*1.9-.25); sw=np.exp(-(((x-bx.min())/bw+(y/H-.5)*.55-g*1.5+.1)/.10)**2); im=im+(1-im)*(sw*icm*.15)[...,None]
        if S is not None: S=np.clip(S,0,.8)[...,None]; im=im+(1-im)*S*np.array([1,.985,.96],np.float32)
        p_=f't2/{k}-{i:03d}.png'
        if os.path.exists(p_): o=np.asarray(Image.open(p_).convert('RGBA').resize((W,H),2)).astype(np.float32)/255; a=o[...,3:]; im=im*(1-a)+o[...,:3]*a
        elif not kareler: raise SystemExit(f'EKSIK {p_}')
        b=np.uint8(np.clip(im+(np.random.default_rng(i).random((H,W,1))-.5)/255,0,1)*255+.5)
        if pr: pr.stdin.write(b.tobytes())
        else: Image.fromarray(b).save(f'cik/{k}-{i:03d}.jpg',quality=92); out.append(b)
    if pr:
        pr.stdin.close(); pr.wait(); kodla(k); print(k,'bitti',*(os.path.getsize(f'cik/{k}-{q}.mp4')//1024 for q in 'ls'),'KB',flush=True)
if __name__=='__main__': main(sys.argv[1],[int(v) for v in sys.argv[2].split(',')] if len(sys.argv)>2 else None)
