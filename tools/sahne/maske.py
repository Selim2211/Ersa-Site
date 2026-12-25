# ürün kalıpları: tek dosyada 8 sütunluk dizi (saydamlık = ürün)
import sys,io,re,json,numpy as np
sys.path.insert(0,'tools/sahne')   # site klasöründe çalıştırın: py tools/sahne/maske.py (i<ürün no>.png fotoğrafları tools/sahne içinde olmalı)
import yerles as Y
from PIL import Image,ImageDraw,ImageFilter
w0,h0=240,320; C='tools/sahne/'
ES={'genel':[(103,50),(106,48),(133,48),(136,70),(146,76),(152,90),(152,250),(145,255),(92,255),(86,250),(86,90),(92,76),(103,70)],
'damla':[(129,88),(157,88),(157,106),(168,112),(171,122),(171,266),(165,271),(121,271),(115,266),(115,122),(119,112),(129,106)],
'banyo':[(112,62),(135,62),(135,80),(146,84),(150,94),(150,228),(144,232),(102,232),(97,228),(97,94),(101,84),(112,80)],
'sprey':[(77,88),(82,72),(100,68),(130,70),(139,82),(128,92),(128,118),(146,142),(146,254),(140,258),(98,258),(93,254),(93,142),(107,118),(104,100),(85,110)],
'sampuan':[(77,57),(113,57),(113,78),(130,86),(135,100),(130,130),(134,165),(130,200),(134,250),(126,256),(58,256),(51,250),(55,200),(51,165),(55,130),(50,100),(60,86),(77,78)],
'gunes':[(87,92),(153,92),(141,220),(139,243),(103,246),(100,220)],'macun':[(82,52),(166,56),(150,240),(148,268),(100,268),(98,240)],
'kantaron':[(107,56),(133,56),(135,118),(146,120),(146,254),(140,259),(102,259),(97,254),(97,120),(105,118)],
'kalsiyum':[(95,118),(146,118),(146,134),(154,145),(154,238),(146,246),(95,246),(87,238),(87,145),(95,134)],
'krizantem':[(100,92),(139,92),(135,128),(155,145),(162,170),(155,205),(145,231),(95,231),(84,205),(77,170),(84,145),(105,128)],
'okyanus':[(102,96),(135,96),(135,132),(162,136),(158,216),(150,221),(85,221),(80,216),(76,136),(102,132)]}
M={}
for k,p in ES.items():
    m=Image.new('L',(w0*4,h0*4)); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in p],fill=255); M[k]=m.resize((w0,h0),1).filter(ImageFilter.GaussianBlur(.8))
for k,(foto,sn,cx,by,boy,*_) in Y.U.items():
    sw,sh=2720,1536; cw=int(sw*.335); ch=cw*4//3; x0=int(np.clip(cx*sw-cw/2,0,sw-cw)); y0=int(np.clip(by*sh-ch*(.86 if sn in (2,5,9) else .80),0,sh-ch)); f=w0/cw
    a=Image.open(C+f'i{foto}.png').convert('RGBA').getchannel('A'); a=a.crop(a.point(lambda v:255*(v>40)).getbbox()); h=round(boy*h0); w=round(a.width*h/a.height)
    m=Image.new('L',(w0,h0)); m.paste(a.resize((w,h),1),(round((cx*sw-x0)*f-w/2),round((by*sh-y0)*f-h))); M[k]=m
K=sorted(M); W=Image.new('LA',(8*w0,-(-len(K)//8)*h0),(255,0))
for i,k in enumerate(K): W.paste(Image.merge('LA',(Image.new('L',(w0,h0),255),M[k])),(i%8*w0,i//8*h0))
W.convert('RGBA').save('images/sahne/maske.webp',quality=60,alpha_quality=70,method=6); print(len(K),W.size,json.dumps(K))
