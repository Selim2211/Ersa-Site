"""142 PNG kare -> images/urun/<ad>-l.mp4 (1204x1400), <ad>-s.mp4 (1032x1200), <ad>.webp, 30 kare/sn H.264.
Kullanim: py video.py <kare klasoru> images/urun <ad...>. Zemin, bolum rengiyle birlestirilir; sonda kisa bekleme ve basa yumusak gecis var."""
import sys,os,subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
F,O=sys.argv[1],sys.argv[2]; N,W,H,HOLD,FADE=142,1204,1400,15,15
BG={'lacivert':(0x13,0x23,0x5b),'sis':(0xdf,0xeb,0xe8),'yesil':(0x36,0x6b,0x65)}
KBG=dict(cleanball='lacivert',genel='sis',gunes='yesil',sprey='lacivert',macun='sis',damla='yesil',banyo='lacivert',kalsiyum='sis',sampuan='yesil',kantaron='lacivert')
CATCH={'cleanball','sprey','macun','kalsiyum','sampuan','kantaron'}
x=np.minimum(np.arange(W),np.arange(W)[::-1])/182.; y=(np.arange(H)[::-1])/98.; e=np.minimum(np.clip(x,0,1)[None,:],np.clip(y,0,1)[:,None]); e=(e*e*(3-2*e)).astype(np.float32)
STILL=dict(cleanball=130,genel=118,gunes=100,sprey=100,macun=124,damla=95,banyo=88,kalsiyum=106,sampuan=130,kantaron=118)
def grade(c):                                               # hafif doygunluk ve kontrast: etiket renkleri kaynaga yaklasir
    c=c/255.; l=(c@np.array([.2126,.7152,.0722],np.float32))[...,None]; c=(l+1.16*(c-l)).clip(0,1); return (c*.82+c*c*(3-2*c)*.18)*255
def fr(k,i):
    a=np.asarray(Image.open(f'{F}/{k}-{i:03d}.png').convert('RGBA')).astype(np.float32); al=a[...,3]
    if k in CATCH:                                         # golge zemini kare kenarinda yumusakca biter
        dark=1-np.clip(a[...,:3].max(-1)/26.,0,1); al=al*(1-dark*(1-e)); al=np.where(dark>.5,np.clip(al-5,0,255),al)
    al=(al/255)[...,None]; return grade(a[...,:3])*al+np.array(BG[KBG[k]],np.float32)*(1-al)
def enc(p,sz,crf):
    vf=f'scale={sz}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p'
    return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf',vf,'-c:v','libx264','-preset','slow','-crf',str(crf),'-profile:v','high','-g','60','-threads','4','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-color_range','tv','-movflags','+faststart','-an',p],stdin=subprocess.PIPE)
def one(k):
    if not os.path.exists(f'{F}/{k}-{N-1:03d}.png'): return k+' eksik'
    E=[enc(f'{O}/{k}-l.mp4','1204:1400',21),enc(f'{O}/{k}-s.mp4','1032:1200',24)]
    Image.fromarray(fr(k,STILL[k]).clip(0,255).astype(np.uint8)).save(f'{O}/{k}.webp',quality=86,method=6)
    def put(a):
        b=(a+.5).clip(0,255).astype(np.uint8).tobytes()
        for q in E: q.stdin.write(b)
    with ThreadPoolExecutor(4) as ex:
        head=list(ex.map(lambda i:fr(k,i),range(FADE))); last=None    # dongu FADE. kareden baslar, sonda bas karelere karisir
        for s in range(FADE,N,24):
            for last in ex.map(lambda i:fr(k,i),range(s,min(N,s+24))): put(last)
    for _ in range(HOLD): put(last)
    for i in range(FADE): t=(i+1)/(FADE+1); t=t*t*(3-2*t); put(last*(1-t)+head[i]*t)
    for q in E: q.stdin.close(); assert q.wait()==0
    return f'{k} l {os.path.getsize(f"{O}/{k}-l.mp4")//1024} KB  s {os.path.getsize(f"{O}/{k}-s.mp4")//1024} KB'
for k in sys.argv[3:]: print(one(k),flush=True)
