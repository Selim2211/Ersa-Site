# urun maskesi: resmi siluet -> kenara oturt -> graph cut -> yumusak alfa. mas/<ad>.png (1152x1536)
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from scipy import ndimage as nd
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import maximum_flow,breadth_first_order
q=1152/243
B=dict(amir=(62,77,174,237),amira=(79,55,166,263),argan=(77,46,167,262),ayaz=(58,67,183,250),bebek=(81,67,162,264),cserum=(93,65,147,240),cvitamini=(68,73,179,276),d3k2=(63,91,171,246),ellosyonu=(78,69,170,278),elma=(121,50,190,283),frezya=(57,61,181,266),gardenya=(59,61,186,267),hali=(86,44,157,267),jel=(92,54,164,277),kahve=(74,56,225,280),kirec=(76,52,148,278),kollajen=(35,98,162,266),kolonya=(82,66,161,274),kremyuzey=(85,57,151,242),kuzey=(58,67,187,252),magnezyum=(57,74,169,274),omega=(79,97,201,259),papatya=(78,43,161,269),poyraz=(64,77,180,241),propolis=(100,70,160,266),renkliler=(86,70,155,266),tul=(63,121,169,271),valens=(83,87,158,242),venus=(73,56,175,244),yagcozucu=(86,52,157,279),yuzjeli=(75,62,166,260))
B={k:tuple(v*q for v in b) for k,b in B.items()}; B['altin']=(387,375,800,1251); B['moringa']=(51,700,780,1204); B['okyanus']=(362,460,772,1060); B['krizantem']=(370,434,772,1104); B.update(gunes=(418,442,737,1167),macun=(395,250,808,1291),sampuan=(253,267,653,1229),kantaron=(457,267,704,1241),genel=(413,226,736,1226),damla=(549,413,825,1303),banyo=(463,294,722,1116),sprey=(374,327,698,1241),kalsiyum=(413,570,742,1182))
U={'argan':'309','papatya':'1791','ellosyonu':'40','kolonya':'1800','cserum':'1780','altin':'514','bebek':'107','yuzjeli':'315','frezya':'1688','venus':'1980','amira':'491','kuzey':'31','poyraz':'30','amir':'493','ayaz':'336','valens':'1979','gardenya':'1712','elma':'323','yagcozucu':'14','jel':'365','renkliler':'1983','tul':'1660','hali':'7','kirec':'2245','kremyuzey':'1831','cvitamini':'600','magnezyum':'2006','omega':'400','propolis':'404','kahve':'1718','moringa':'411','d3k2':'2004','kollajen':'2242'}
import os
def yolu(k): return f'kes/{k}.png' if os.path.exists(f'kes/{k}.png') else f'ek/{k}.png'
def sil(k):
    a=Image.open(f'../kat2/i{U[k]}.png' if k in U else f'ref/h_{k}.png').convert('RGBA').getchannel('A'); return a.crop(a.point(lambda v:255*(v>90)).getbbox()).point(lambda v:255*(v>90))
def koy(s,b,W,H):
    x0,y0,x1,y1=b; c=Image.new('L',(W,H)); w,h=max(4,round(x1-x0)),max(4,round(y1-y0)); c.paste(s.resize((w,h),1),(round(x0),round(y0))); return np.asarray(c)>127
def is_(k):
    im=Image.open(yolu(k)).convert('RGB'); D=2.0; W,H=576,768; sm=im.resize((W,H),1); a=np.asarray(sm).astype(float); lab=np.asarray(sm.convert('LAB')).astype(float)
    g=sum(np.hypot(nd.gaussian_gradient_magnitude(lab[...,i],1.2),0)**2 for i in range(3))**.5; g=np.minimum(g/np.percentile(g,97),1); g=nd.gaussian_filter(g,1.5)
    s=sil(k); b=[v/D for v in B[k]]
    def sc(b):
        m=koy(s,b,W,H); e=m^nd.binary_erosion(m); return g[e].mean() if e.any() else 0
    best=sc(b)
    for st in(8,4,2,1):
        go=True;n=0
        while go and n<40:
            go=False;n+=1
            for mv in((1,0,1,0),(0,1,0,1),(1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1),(1,0,-1,0)):
                for sg in(st,-st):
                    c=[x+sg*m for x,m in zip(b,mv)]
                    if any(abs(x-y/D)>16 for x,y in zip(c,B[k])): continue
                    v=sc(c)
                    if v>best+1e-4: best,b,go=v,c,True
    m=koy(s,b,W,H); r=11 if k not in('amira','venus','valens','frezya','gardenya','kuzey','poyraz','amir','ayaz','omega','moringa','kahve','d3k2') else 15
    ic=nd.binary_erosion(m,iterations=r); dis=~nd.binary_dilation(m,iterations=r); bil=~(ic|dis)
    # renk modeli: yerel (en yakin kesin ic / dis komsularin ortalamasi)
    def yerel(M,sg):
        w=nd.gaussian_filter(M.astype(float),sg)+1e-6; mu=np.stack([nd.gaussian_filter(lab[...,i]*M,sg)/w for i in range(3)],-1); va=sum(nd.gaussian_filter(lab[...,i]**2*M,sg)/w-mu[...,i]**2 for i in range(3)); return ((lab-mu)**2).sum(-1)/(va+60)+np.log(va+60)*.7
    dF,dB=yerel(ic&nd.binary_dilation(m,iterations=1),14),yerel(dis,14); t=np.clip((dB-dF),-6,6)
    dist=nd.distance_transform_edt(m)-nd.distance_transform_edt(~m); t=t*.55+np.clip(dist/r,-1,1)*3.0
    idx=-np.ones((H,W),int); ys,xs=np.where(bil); n=len(ys); idx[ys,xs]=np.arange(n); S,T=n,n+1; R=[];C=[];V=[]
    K=100; cp=lambda x:np.int64(np.clip(x,0,1e4)*K)
    tt=t[ys,xs]; R+=[np.full(n,S),np.arange(n)]; C+=[np.arange(n),np.full(n,T)]; V+=[cp(tt),cp(-tt)]
    for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
        y0,x0=slice(0,H-dy),slice(max(0,-dx),W-max(0,dx)); y1,x1=slice(dy,H),slice(max(0,dx),W+min(0,dx))
        d=((lab[y0,x0]-lab[y1,x1])**2).sum(-1); w=9*np.exp(-d/(2*55.))/(1.414 if dx and dy else 1)+.15; i0,i1=idx[y0,x0].ravel(),idx[y1,x1].ravel(); w=cp(w.ravel()); L0,L1=(ic[y0,x0]).ravel(),(ic[y1,x1]).ravel()
        o=(i0>=0)&(i1>=0); R+=[i0[o],i1[o]]; C+=[i1[o],i0[o]]; V+=[w[o],w[o]]
        for p,qv,L,Dd in((i0,i1,L1,None),(i1,i0,L0,None)):
            o=(p>=0)&(qv<0)&L; R.append(np.full(o.sum(),S)); C.append(p[o]); V.append(w[o]); o=(p>=0)&(qv<0)&~L; R.append(p[o]); C.append(np.full(o.sum(),T)); V.append(w[o])
    G=csr_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(C))),shape=(n+2,n+2)); G.sum_duplicates(); G=csr_matrix((G.data.astype(np.int32),G.indices,G.indptr),shape=G.shape)
    f=maximum_flow(G,S,T).flow; res=G-f; res.data[res.data<0]=0; res.eliminate_zeros(); o=breadth_first_order(res,S,return_predecessors=False); o=o[o<n]; z=ic.copy(); z[ys[o],xs[o]]=True
    z=nd.binary_opening(nd.binary_closing(z,iterations=2),iterations=2); l,c=nd.label(z); z=l==(1+np.argmax(nd.sum(z,l,range(1,c+1)))); z=nd.binary_fill_holes(z)
    big=np.asarray(Image.fromarray(np.uint8(z*255)).resize((1152,1536),3)).astype(float)/255; big=nd.gaussian_filter(big,2.6); al=np.clip((big-.5)*3.4+.42,0,1); Image.fromarray(np.uint8(al*255)).save(f'mas/{k}.png'); return k,round(best,2),round(float((z^m).sum()/m.sum()),3)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    L=sys.argv[1:] or list(B)
    with ProcessPoolExecutor(6) as e:
        for r in e.map(is_,L): print(*r,end=' | ',flush=True)
    A=L; W=Image.new('RGB',(9*220,4*296))
    for i,k in enumerate(A):
        a=np.asarray(Image.open(yolu(k)).convert('RGB').resize((217,289),1)).astype(float); m=np.asarray(Image.open(f'mas/{k}.png').resize((217,289),1)).astype(float)[...,None]/255; W.paste(Image.fromarray(np.uint8(a*m+(a*.25+np.array([255,0,180])*.45)*(1-m))),(i%9*220,i//9*296))
    W.save('MM2.jpg',quality=92)
