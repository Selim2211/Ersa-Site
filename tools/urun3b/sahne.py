"""Blender: blender -b -P sahne.py -- urun kareler(0,70,141|all) boyut ornek cikti
Her urun icin pose(t), t 0..1. Rastgelelik sabit tohumlu, kareler tekrar uretilebilir."""
import bpy,json,math,sys,os,random,time
import numpy as np
from mathutils import Vector,Matrix
A=sys.argv[sys.argv.index('--')+1:]; K,FR,SZ,SP,OUT=A[0],A[1],int(A[2]),int(A[3]),A[4]
N=142; H=os.path.dirname(os.path.abspath(__file__)); D=json.load(open(H+'/tex/sil.json'))[K]; U=100.
random.seed(7); R=random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
pi=math.pi; cl=lambda v,a=0.,b=1.:min(b,max(a,v)); ss=lambda t,a,b:(lambda x:x*x*(3-2*x))(cl((t-a)/(b-a)))
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(1,3,5))+(1,)
def mat(n,color='#ffffff',rough=.35,metal=0,trans=0,ior=1.45,coat=0,img=None,alpha=1,sss=0,emit=0,film=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes.get('Principled BSDF') or next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    def s(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    s('Base Color',lin(color)); s('Roughness',rough); s('Metallic',metal); s('Transmission Weight',trans); s('IOR',ior); s('Coat Weight',coat); s('Coat Roughness',.08); s('Alpha',alpha); s('Subsurface Weight',sss); s('Subsurface Radius',(.3,.2,.15)); s('Thin Film Thickness',film)
    if emit: s('Emission Color',lin(color)); s('Emission Strength',emit)
    if img:
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(H+'/tex/'+img); i.extension='EXTEND'; i.interpolation='Cubic'; t.links.new(i.outputs['Color'],b.inputs['Base Color'])
    return m
def ob(n,v,f,mats,smooth=True,uv=None,mi=None):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); [me.materials.append(m) for m in (mats if isinstance(mats,list) else [mats])]
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if mi is not None: me.polygons.foreach_set('material_index',mi)
    if uv is not None:
        l=me.uv_layers.new(); vi=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',vi); l.data.foreach_set('uv',np.asarray(uv)[vi].ravel())
    me.update(); o=bpy.data.objects.new(n,me); C.objects.link(o); return o
def empty(p=None):
    o=bpy.data.objects.new('e',None); C.objects.link(o); o.parent=p; return o
W,HH,ROW=D['w'],D['h'],D['rows']; Z=lambda y:(HH-y)/U
def body(y0,y1,power,depth,m,close=(True,True),seg=224,shrink=1.,step=1):
    """y0..y1 satirlari: dis hat fotograftan, kesit superelips. depth(y)=derinlik/genislik"""
    ys=list(range(y0,y1,step)); ys=ys if ys[-1]==y1-1 else ys+[y1-1]
    raw=np.array([ROW[y] for y in range(y0,y1)],float); sm=raw.copy()                 # piksel basamagi yuzeyde dalga yapmasin: duz yerde genis, kosede dar yumusatma
    if len(raw)>40:
        def gs(c,s_): k=np.exp(-.5*(np.arange(-3*s_,3*s_+1)/s_)**2); k/=k.sum(); p_=np.pad(c,3*s_,'reflect',reflect_type='odd'); return np.convolve(p_,k,'valid')
        for c in(0,1):
            g1,g2,g3=(gs(raw[:,c],s_) for s_ in(2,6,14)); w2=np.clip(1.6-np.abs(gs(raw[:,c]-g2,3)) *2.2-np.abs(g2-g1)*1.1,0,1); w3=np.clip(1.5-np.abs(g3-g2)*2.2,0,1)
            e_=np.minimum(np.arange(len(raw)),np.arange(len(raw))[::-1]); w2=gs(np.clip(w2,0,1),4)*np.clip((e_-10)/12,0,1); w3=gs(w3,8)*np.clip((e_-26)/20,0,1); m_=g1*(1-w2)+g2*w2; sm[:,c]=m_*(1-w3)+g3*w3
    v=[];uv=[];f=[];mi=[]
    for y in ys:
        l,r=sm[y-y0]; cx=(l+r)/2; hw=(r-l)/2*shrink; p=power(y) if callable(power) else power; d=hw*depth(y)
        for j in range(seg):
            a=2*pi*j/seg; c,s=math.cos(a),math.sin(a); x=math.copysign(abs(c)**(2/p),c)*hw; q=math.copysign(abs(s)**(2/p),s)*d
            v.append(((cx-W/2+x)/U,q/U,Z(y))); uv.append(((cx+x*.985)/W,1-(y+.5)/HH))
    n=len(ys)
    for i in range(n-1):
        for j in range(seg):
            j2=(j+1)%seg; f.append((i*seg+j,(i+1)*seg+j,(i+1)*seg+j2,i*seg+j2)); mi.append(0 if math.sin(2*pi*(j+.5)/seg)<0 else 1)
    for on,i in((close[0],0),(close[1],n-1)):
        if on: q=[i*seg+j for j in range(seg)]; f.append(q if i==0 else q[::-1]); mi.append(1)
    return ob('g',v,f,m,uv=uv,mi=mi)
F=mat('on',rough=.3,coat=.35,img=K+'.png'); BK=mat('arka',rough=.3,coat=.35,img=K+'_b.png'); MM=[F,BK]
Rt=empty(); PR=empty(Rt)
def add(o,p=PR): o.parent=p; return o
def cyl(r,z0,z1,m,p=PR,seg=64,x=0,y=0,r1=None):
    r1=r if r1 is None else r1; v=[(x+math.cos(2*pi*j/seg)*q,y+math.sin(2*pi*j/seg)*q,z) for z,q in((z0,r),(z1,r1)) for j in range(seg)]
    f=[(j,(j+1)%seg,seg+(j+1)%seg,seg+j) for j in range(seg)]+[list(range(seg))[::-1],list(range(seg,2*seg))]; o=ob('c',v,f,m,smooth=False); bv=o.modifiers.new('b','BEVEL'); bv.width=.02; bv.segments=3; o.parent=p; return o
def tube(pts,rad,m,p=Rt,seg=14,rfun=None):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=rad; cu.bevel_resolution=6; cu.use_fill_caps=True; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for i,q in enumerate(pts): sp.points[i].co=(*q,1); sp.points[i].radius=rfun(i/(len(pts)-1)) if rfun else 1
    sp.use_smooth=True; cu.materials.append(m); o=bpy.data.objects.new('t',cu); C.objects.link(o); o.parent=p; return o
def ball(r,m,p=Rt,s=(1,1,1),sub=4):
    import bmesh; b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=sub,radius=r); me=bpy.data.meshes.new('b'); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); o=bpy.data.objects.new('b',me); C.objects.link(o); o.scale=s; o.parent=p; return o
def dup(o,p=Rt): n=o.copy(); C.objects.link(n); n.parent=p; return n
def petal(L,Wd,m,cup=.25,curl=.2,n=10):
    v=[];f=[]
    for i in range(n+1):
        t=i/n; w=Wd*math.sin(pi*(t**.75)*.96+.06)*.5
        for j in range(-3,4): u=j/3; v.append((u*w,L*t,cup*w*u*u*1.6+curl*L*t*t+.02*math.cos(u*9)*t))
    for i in range(n):
        for j in range(6): a=i*7+j; f.append((a,a+1,a+8,a+7))
    o=ob('p',v,f,m); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.012; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1; return o
def flower(n,L,Wd,m,cm,cr,p=Rt,layers=1,st=None):
    e=empty(p); e['ps']=1; hub=[]
    for l in range(layers):
        for i in range(n):
            h=empty(e); h.rotation_euler=(0,0,2*pi*(i+l*.5)/n); q=petal(L*(1-.18*l),Wd,m); q.parent=h; hub.append((q,l))
    c=ball(cr,cm,e,(1,1,.55),3)
    if st:
        for i in range(26): a=i*2.4; rr=cr*(.5+R.random()*.7); tube([(0,0,0),(math.cos(a)*rr,math.sin(a)*rr,L*.28),(math.cos(a)*rr*1.7,math.sin(a)*rr*1.7,L*(.38+.1*R.random()))],.006,st,e)
    return e,hub
def bloom(fl,o):
    for q,l in fl[1]: q.rotation_euler=(1.35-1.05*o+.25*l,0,0)
def leaf(L,Wd,m): return petal(L,Wd,m,cup=.5,curl=.12,n=12)
Wh=mat('beyaz','#f4f6f7',.28,coat=.4); Neck=mat('boyun','#e9edf0',.35); Cream=mat('krem','#fffdf6',.32,sss=.25,coat=.3)
Glass=mat('su','#ffffff',.0,trans=1,ior=1.33); Leaf=mat('yaprak','#4f9a2f',.45,sss=.1,coat=.2); LeafD=mat('yaprak2','#2f7d3a',.45,coat=.2)
OV=lambda d:(lambda y:d)
floor=None; sun=None; extra={}
def lights(col='#ffffff',k=1.):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; g=w.node_tree.nodes['Background'] if 'Background' in w.node_tree.nodes else w.node_tree.nodes.new('ShaderNodeBackground'); g.inputs[0].default_value=(.90,.94,1,1); g.inputs[1].default_value=.27
    def area(loc,size,e,c='#ffffff',sy=None):
        l=bpy.data.lights.new('a','AREA'); l.energy=e*k; l.color=lin(c)[:3]; l.shape='RECTANGLE'; l.size=size; l.size_y=sy or size; o=bpy.data.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,3.2))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
    return [area((-5.5,-6.5,7.5),3.6,690),area((-6.8,-2.2,3.4),.7,170,sy=7),area((6.5,-3.0,3.8),1.0,330,sy=7),area((2.5,6,7),4,560,col),area((0,-10,2.5),6,150)]
pose=None
# ---- on urun -------------------------------------------------------------
if K in('cleanball','gunes','macun'):
    sp={'cleanball':512,'gunes':509,'macun':519}[K]
    dep=lambda y:cl(.05+(y/sp)**.8*.95,.05,1); T=body(0,sp,2.2,dep,MM); T.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.36; add(T)
    capE=empty(PR); add(body(sp,HH,2,OV(1),MM),capE); nr=(ROW[sp+20][1]-ROW[sp+20][0])/U*.24; cyl(nr,Z(sp+42),Z(sp-2),Neck)
if K=='cleanball':
    lights('#eaffc0'); Mint=LeafD; PR.location.z=1.7
    pts=[]; n=260
    for i in range(n):                                     # krema: asagidan yukari daralan sarmal
        q=i/(n-1); a=q*4.6*2*pi; r=.8*(1-q)**.8; pts.append((math.cos(a)*r,math.sin(a)*r,.24+q*1.55))
    cr=tube(pts,.27,Cream,Rt,rfun=lambda q:1-.72*q**1.5); str_=tube([(0,0,1.8),(0,0,2.6)],.12,Cream)
    lv=[]
    for i in range(11): e=empty(Rt); q=leaf(.85+.3*R.random(),.5,LeafD if i%3 else Leaf); q.parent=e; lv.append((e,q,i))
    da=[flower(14,.42,.15,Wh,mat('sari','#f2b51d',.7),.13) for i in range(4)]
    def pose(t):
        o=ss(t,.16,.4); PR.rotation_euler=(0,.0+.10*math.sin(t*5),-.62+.80*ss(t,0,.9)); PR.location.z=.0+2.15*ss(t,.08,.34)
        capE.location=(1.75*o,-.55*o,-1.95*ss(t,.18,.4)+.0); capE.rotation_euler=(0,0,-5*o)
        g=ss(t,.4,.82); cr.data.bevel_factor_end=g; cr.hide_render=g<=.002; zz=.24+g*1.55
        str_.hide_render=not(.0<g<.995); str_.data.splines[0].points[0].co=(pts[int(g*(n-1))][0],pts[int(g*(n-1))][1],zz,1); str_.data.splines[0].points[1].co=(0,0,Z(512)-.42+PR.location.z,1)
        for e,q,i in lv:
            a=i*2.399+t*2.2; r=2.0+.55*math.sin(i*1.7); z=.6+(i/10)*5.8; k=ss(t,.02+i*.03,.3+i*.04); e.location=(math.cos(a)*r*(1.6-.6*k),abs(math.sin(a))*r*.9+.3,z+1.2*(1-k)); q.rotation_euler=(i+t*3,i*.8+t*2,i*2.1); e.scale=[k]*3
        for i,fl in enumerate(da): bloom(fl,1.1); a=i*1.7+.6-t*1.6; k=ss(t,.3+i*.08,.6+i*.08); fl[0].location=(math.cos(a)*2.0,.5+abs(math.sin(a))*1.1,1.2+i*1.5); fl[0].rotation_euler=(1.2,t*2+i,.4*i); fl[0].scale=[max(k,.001)]*3
if K=='gunes':
    L=lights('#ffd58a',.5); SunM=mat('gunes','#ffab1f',.4,emit=1.35); sb=ball(.62,SunM); rays=empty(Rt)
    for i in range(14): e=empty(rays); e.rotation_euler=(0,2*pi*i/14,0); r=ball(.07,SunM,e,(1,1,3.2 if i%2 else 2.1),3); r.location=(0,0,1.12 if i%2 else 1.0)
    kl=bpy.data.lights.new('k','AREA'); kl.shape='DISK'; kl.size=1.3; kl.energy=1100; kl.color=lin('#ffd9a0')[:3]; ko=bpy.data.objects.new('k',kl); C.objects.link(ko)
    sand=mat('kum','#e9cf9f',.95); fl=cyl(3.0,-.16,0,sand,Rt,96); tx=sand.node_tree; nz=tx.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=38; bp=tx.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.45; tx.links.new(nz.outputs[0],bp.inputs['Height']); tx.links.new(bp.outputs[0],next(x for x in tx.nodes if x.type=='BSDF_PRINCIPLED').inputs['Normal'])
    sm=[]
    for i in range(1): pt=[(-1.75+3.5*j/200,-1.72+.42*math.sin(j/200*pi*7)-.12*math.sin(j/200*pi),.1) for j in range(201)]; sm.append(tube(pt,.17,Cream,Rt,rfun=lambda q:(.5+.5*math.sin(pi*cl(q,.04,.96))**.5)))
    [setattr(s,'scale',(1,1,.75)) for s in sm]
    def pose(t):
        a=pi*(1.02-.80*ss(t,0,1)); x,z=math.cos(a)*3.0,2.6+math.sin(a)*4.0; sb.location=rays.location=(x,1.9,z); rays.rotation_euler=(0,t*1.6,0)
        ko.location=(math.cos(a)*7,-5.2,2.6+math.sin(a)*6.5); ko.rotation_euler=(Vector((0,0,3))-ko.location).to_track_quat('-Z','Y').to_euler(); kl.energy=420+620*math.sin(a)
        PR.rotation_euler=(0,0,.5-.85*ss(t,0,1))
        for i,s in enumerate(sm): g=ss(t,.28,.8); s.data.bevel_factor_end=g; s.hide_render=g<.004
if K=='macun':
    lights('#bfeaff'); bl=mat('firca','#1c86b4',.2,coat=.6); br=mat('kil','#ffffff',.5); br2=mat('kil2','#2aa7c9',.5); st=mat('mint','#24a07c',.3,sss=.2,coat=.3)
    BR=empty(Rt); hd=tube([(-3.2,0,-.45),(-2.2,0,-.12),(-1.2,0,.0),(1.0,0,0)],.13,bl,BR,rfun=lambda q:1.5 if q<.4 else (1.0 if q<.7 else 1.9)); hd.scale=(1,1.25,.75)
    cu=[cyl(.028,.05,.52,br2 if (i+j)%5==0 else br,BR,8,x=-.62+i*.105,y=-.21+j*.105) for i in range(16) for j in range(5)]
    pt=[]
    for j in range(121): q=j/120; pt.append((.88-1.42*q,.09*math.sin(q*15),.62+.10*math.sin(q*15+1.2)+.05))
    pa=[tube([(x+dx,y+dy,z+dz) for x,y,z in pt],r,m,BR,rfun=lambda q:1 if q<.9 else 1-.75*((q-.9)/.1)) for dx,dy,dz,r,m in((0,0,0,.17,Cream),(0,-.10,.10,.105,st),(0,.10,.10,.105,st))]
    str_=tube([(0,0,0),(0,0,1)],.15,Cream); bb=[ball(.05+.12*R.random(),mat('kopuk%d'%i,'#ffffff',.02,trans=1,ior=1.12,film=380+40*i)) for i in range(14)]
    def pose(t):
        PR.location=(.6,0,1.55+.9*ss(t,.05,.3)); PR.rotation_euler=(0,0,-.55+.8*ss(t,0,1)); o=ss(t,.12,.34); capE.location=(1.35*o,1.1*o,(-.02-PR.location.z)*o); capE.rotation_euler=(0,0,-3*o)
        i0=ss(t,.1,.36); BR.location=(-7+7.3*i0+1.35*ss(t,.42,.78)-.55,-.0,.42); g=ss(t,.42,.78); tip=PR.location.x
        for s in pa: s.data.bevel_factor_end=g; s.hide_render=g<.004
        k=min(120,int(g*120)); p=Vector(pt[k])+BR.location; str_.hide_render=not(.004<g<.99); str_.data.splines[0].points[0].co=(*p,1); str_.data.splines[0].points[1].co=(tip,0,PR.location.z+Z(519)-.42,1)
        for i,b in enumerate(bb): a=i*2.4; k=ss(t,.55+i*.018,.75+i*.018); b.location=(math.cos(a)*(1.6+.5*math.sin(i)),.5+.6*math.sin(a),.8+i*.32+1.2*(t-.6)); b.scale=[max(k,.001)]*3
if K in('genel','damla','banyo'):
    sp={'genel':64,'damla':64,'banyo':63}[K]; add(body(sp,HH,lambda y:2.2+2.6*ss(y,sp,sp+70),lambda y:.98-.34*ss(y,sp+6,sp+60),MM)); capE=empty(PR); add(body(0,sp,2,OV(1),MM),capE); cyl(.38,Z(sp+4),Z(18),Neck)
if K=='genel':
    lights('#ffd3ef'); g=mat('parke','#b98556',.5); t_=g.node_tree; P_=next(x for x in t_.nodes if x.type=='BSDF_PRINCIPLED'); br=t_.nodes.new('ShaderNodeTexBrick'); tc=t_.nodes.new('ShaderNodeTexCoord'); t_.links.new(tc.outputs['Object'],br.inputs['Vector'])
    for k_,v_ in(('Scale',1.0),('Mortar Size',.008),('Brick Width',2.4),('Row Height',.42)): br.inputs[k_].default_value=v_
    br.inputs['Color1'].default_value=lin('#c79461'); br.inputs['Color2'].default_value=lin('#a8733f'); br.inputs['Mortar'].default_value=lin('#5f3c1e'); nz=t_.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3; mp=t_.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.6,9,1); t_.links.new(tc.outputs['Object'],mp.inputs[0]); t_.links.new(mp.outputs[0],nz.inputs['Vector'])
    gr=t_.nodes.new('ShaderNodeSeparateXYZ'); t_.links.new(tc.outputs['Object'],gr.inputs[0]); mr=t_.nodes.new('ShaderNodeMapRange'); t_.links.new(gr.outputs['X'],mr.inputs['Value']); mr.inputs['To Min'].default_value=0; mr.inputs['To Max'].default_value=1
    mx=t_.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs['A'].default_value=(1,1,1,1)
    cs=[x for x in mx.inputs if x.type=='RGBA']; co=[x for x in mx.outputs if x.type=='RGBA'][0]; fa=[x for x in mx.inputs if x.type=='VALUE'][0]
    t_.links.new(mr.outputs[0],fa); t_.links.new(br.outputs['Color'],cs[0]); cs[1].default_value=lin('#a79b8d'); t_.links.new(co,P_.inputs['Base Color'])
    m2=t_.nodes.new('ShaderNodeMapRange'); t_.links.new(mr.outputs[0],m2.inputs['Value']); m2.inputs['To Min'].default_value=.06; m2.inputs['To Max'].default_value=.75; t_.links.new(m2.outputs[0],P_.inputs['Roughness'])
    fl=cyl(3.0,-.2,0,g,Rt,128); pk=mat('pembe','#d3489f',.5,sss=.15); ye=mat('orta','#e8b02a',.8); fs=[flower(12,.62+.12*(i%3),.2,pk,ye,.16,layers=2) for i in range(7)]; dr=[ball(.05+.08*R.random(),Glass) for i in range(22)]
    def pose(t):
        PR.rotation_euler=(0,0,.6-.95*ss(t,0,1)); w=-3.6+7.4*ss(t,.12,.72); mr.inputs['From Min'].default_value=w-.35; mr.inputs['From Max'].default_value=w+.35
        PR.location.z=.25*math.sin(ss(t,0,.25)*pi)
        for i,q in enumerate(fs): a=[2.9,3.75,-.35,.25,.9,2.2,-.95][i]; x=math.cos(a)*(2.3-.2*(i%2)); y=math.sin(a)*1.75-.1; s_=t; g_=ss(w-x,.1,1.5); q[0].location=(x,y,.18+.12*(i%2)); q[0].rotation_euler=(.55 if y<0 else .8,.35*math.copysign(1,x),i); q[0].scale=[max(g_,.001)]*3; bloom(q,g_)
        for i,b in enumerate(dr): a=i*2.4; r=1.5+1.2*((i*.37)%1); x=math.cos(a)*r; g_=ss(w-x,0,.6)*(1-.6*ss(w-x,2.5,5)); b.location=(x,math.sin(a)*r*.8-.3,.06); b.scale=(max(g_,.001),max(g_,.001),max(g_*.55,.001))
if K=='damla':
    lights('#cfeeff'); nr,na=150,200; v=[(0,0,0)]+[(math.cos(2*pi*j/na)*3.1*(i+1)/nr,math.sin(2*pi*j/na)*3.1*(i+1)/nr,0) for i in range(nr) for j in range(na)]
    f=[(0,1+j,1+(j+1)%na) for j in range(na)]+[(1+i*na+j,1+(i+1)*na+j,1+(i+1)*na+(j+1)%na,1+i*na+(j+1)%na) for i in range(nr-1) for j in range(na)]
    wm=mat('havuz','#0f7fb0',.03,trans=.35,ior=1.33,coat=1); wo=ob('su',v,f,wm); base=np.array(v); dish=mat('kase','#eaf6fb',.15,coat=.8); cyl(3.22,-.5,-.12,dish,Rt,128); rim=tube([(math.cos(a/64*2*pi)*3.14,math.sin(a/64*2*pi)*3.14,-.02) for a in range(65)],.1,dish)
    dp=[ball(.27,mat('dml','#7fd4f2',.0,trans=1,ior=1.33),sub=5) for i in range(2)]; me=dp[0].data
    for d in dp:
        for q in d.data.vertices:
            if q.co.z>0: k_=1-.86*(q.co.z/.27)**1.3; q.co.x*=k_; q.co.y*=k_; q.co.z*=2.1
    sat=[ball(.035+.05*R.random(),Glass) for i in range(26)]; HIT=[(.38,(-1.55,-1.55)),(.62,(1.5,-1.75))]; PR.location.y=.35
    def pose(t):
        PR.rotation_euler=(0,0,-.5+.8*ss(t,0,1)); z=np.zeros(len(base)); r0=np.hypot(base[:,0],base[:,1]-.35); z+=.008*np.sin(r0*9-t*30)
        for i,(h,(x,y)) in enumerate(HIT):
            d=dp[i]; q=(t-(h-.26))/.26; d.location=(x,y,6.6-6.4*cl(q)**2+.1); d.hide_render=not(0<=q<1); d.scale=[ss(q,0,.12)+.001]*3
            if t>h:
                e=(t-h)*6.5; r=np.hypot(base[:,0]-x,base[:,1]-y); z+=.17*np.exp(-e*.55)*np.exp(-((r-e*1.15)/.62)**2)*np.cos((r-e*1.15)*9); z+=.45*np.exp(-(r/.2)**2)*math.sin(cl((t-h)/.11)*pi)*1.2
            for j in range(13):
                s_=sat[i*13+j]; u=(t-h)/.17; a=j*2*pi/13+i; s_.hide_render=not(0<u<1); s_.location=(x+math.cos(a)*(.2+.75*u),y+math.sin(a)*(.2+.75*u),(1.5+.7*((j*.61)%1))*u*(1-u)*2.4)
        c=base.copy(); c[:,2]=z-.06; wo.data.vertices.foreach_set('co',c.ravel()); wo.data.update()
if K=='banyo':
    lights('#e3cbff'); tl=mat('fayans','#f3f6fa',.08,coat=1); 
    for i in range(-5,6):
        for j in range(-5,6):
            if math.hypot(i,j)*.6<2.95: o=cyl(.0001,0,.001,tl,Rt,4); bpy.data.objects.remove(o); q=ob('k',[(i*.6+a*.285,j*.6+b*.285,c) for c in(-.14,0) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],tl,smooth=False); b_=q.modifiers.new('b','BEVEL'); b_.width=.03; b_.segments=3; q.parent=Rt
    fm=mat('kop','#ffffff',.25,sss=.4); bu=[mat('bal%d'%i,'#ffffff',.0,trans=1,ior=1.06,film=300+70*i) for i in range(5)]
    foam=[ball(.05+.20*R.random()**2.2,fm,sub=3) for i in range(330)]; fp=[(1.12+1.5*R.random()**.8,R.random()*2*pi,R.random()) for i in foam]; bub=[ball(.10+.30*R.random()**2,bu[i%5],sub=5) for i in range(34)]; bp_=[(R.random()*2*pi,1.45+1.1*R.random(),R.random(),R.random()) for i in bub]
    def pose(t):
        PR.rotation_euler=(0,0,.55-.9*ss(t,0,1))
        for i,(o,(r,a,z)) in enumerate(zip(foam,fp)): g_=ss(t,.06+.35*(r-1.15)/1.35+.1*z,.3+.35*(r-1.15)/1.35+.12*z)*(1-ss(t,.72+.12*z,.95+.05*z)); y=math.sin(a)*r*.85; o.location=(math.cos(a)*r,y,.04+.42*z*max(0,2.3-r)); o.scale=[max(g_,.001)]*3
        for o,(a,r,p,q) in zip(bub,bp_): u=t*1.25-.12-.55*p; a2=(a%pi)*.9+.15+.35*math.sin(t*4+q*6); o.hide_render=not 0<u<1; o.location=(math.cos(a2)*r,math.sin(a2)*r*.8+.55,.2+7*u); o.scale=[max(min(1,u*6)*(1-ss(u,.93,1)),.001)]*3
if K=='kalsiyum':
    lights('#ffd9b0',1.05); F.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.22; add(body(53,HH,2,OV(1),MM)); capE=empty(PR); mk_=mat('kapak2','#d3d7db',.24,metal=1); mt=[mk_,mk_]; add(body(0,53,2,OV(1),mt),capE); am=mat('cam','#3a1508',.05,coat=1); cyl(.86,Z(56),Z(22),am); cyl(.74,Z(23),Z(21.5),mat('ic','#160803',.6))
    cw=mat('kapsul','#fbfaf4',.16,coat=.7,sss=.1); cap=[]
    for i in range(26): o=tube([(0,0,-.16),(0,0,.16)],.135,cw); o.data.use_fill_caps=True; e=empty(Rt); o.parent=e; a_=ball(.135,cw,e,sub=3); a_.location=(0,0,.16); b_=ball(.135,cw,e,sub=3); b_.location=(0,0,-.16); s_=cyl(.139,-.012,.012,mat('dik%d'%i,'#dedbd0',.3),e,32); cap.append(e)
    def pose(t):
        PR.rotation_euler=(0,0,-.32+.55*ss(t,0,1)); o=ss(t,.08,.34); capE.location=(1.15*ss(t,.2,.42),.0,1.95*o+.1*math.sin(t*7)*o); capE.rotation_euler=(0,.55*ss(t,.2,.42),-8*ss(t,.05,.3))
        for i,e in enumerate(cap):
            u=ss(t,.26+i*.016,.60+i*.016); a=i*2.399+u*4.2+t*1.2; a=a if math.sin(a)>-.35 or u<.6 else a+ss(u,.6,1)*(1.2 if math.cos(a)>0 else -1.2); r=(.12+(1.75+.55*math.sin(i*1.9))*ss(u,.25,1)); z1=.55+5.2*((i*.618)%1); zt=5.6+.7*math.sin(i); z=(1-u)**2*4.3+2*u*(1-u)*(zt+1.4)+u*u*z1; e.location=(math.cos(a)*r,math.sin(a)*r*.9+(.0 if u<.4 else .1),z); e.rotation_euler=(i+u*6,i*1.3+u*4+t*2,i*.7); e.scale=[1.0 if u>.01 else .001]*3
if K=='sampuan':
    lights('#ffe2a6'); add(body(68,HH,2.4,lambda y:.98-.4*ss(y,74,130),MM)); capE=empty(PR); add(body(0,68,2,OV(1),MM),capE); cyl(.38,Z(74),Z(20),Neck)
    hm=mat('bal','#f0960f',.02,trans=.85,ior=1.48,coat=.6); n=520; pts=[]
    for i in range(n): q=i/(n-1); a=q*1.62*2*pi-2.5; w_=ss(q,.24,.70); r=2.05-1.0*ss(q,.45,.9)+.05*math.sin(q*23); pts.append((math.cos(a)*r,math.sin(a)*r*.92,.2+w_*4.95+.05*math.sin(q*19)))
    hn=tube(pts,.17,hm,rfun=lambda q:(.95+.13*math.sin(q*34)+.25*math.sin(q*pi))*(1 if q>.02 else q/.02)); tip=ball(.23,hm,sub=4); hd=[ball(.07+.12*R.random(),hm,sub=4) for i in range(12)]
    lf=[]; wax=mat('mum','#f2a51c',.35,sss=.25,coat=.3); inb=mat('icbal','#ffbf3d',.05,coat=1,sss=.2); sb_=ball(.18,hm,sub=4)
    for i in range(3):                                       # bal petegi parcasi
        e=empty(Rt)
        for hx,hy in((0,0),(1,0),(-1,0),(.5,.866),(-.5,.866),(.5,-.866),(-.5,-.866),(1.5,.866))[:8 if i==1 else 7]:
            q=.40; x0,y0=hx*q,hy*q; ro,ri=q*.575,q*.46; P6=lambda rr,z:[(x0+rr*math.cos(pi/6+j*pi/3),y0+rr*math.sin(pi/6+j*pi/3),z) for j in range(6)]
            v=P6(ro,-.13)+P6(ro,.13)+P6(ri,.13)+P6(ri,-.02); f=[(j,(j+1)%6,6+(j+1)%6,6+j) for j in range(6)]+[(6+j,6+(j+1)%6,12+(j+1)%6,12+j) for j in range(6)]+[(12+j,12+(j+1)%6,18+(j+1)%6,18+j) for j in range(6)]+[tuple(range(6))[::-1]]
            o=ob('pt',v,f,wax,smooth=False); w=o.modifiers.new('b','BEVEL'); w.width=.014; w.segments=2; o.parent=e
            o=ob('pi',P6(ri*.99,.075),[tuple(range(6))],inb,smooth=False); o.parent=e
        lf.append(e)
    def pose(t):
        PR.rotation_euler=(0,0,.5-.8*ss(t,0,1)); g_=ss(t,.05,.86)*.999; hn.data.bevel_factor_end=max(g_,.002); hn.hide_render=g_<.004; k=int(g_*(n-1)); tip.location=pts[k]; tip.hide_render=g_<.01; sb_.location=pts[0]; sb_.hide_render=g_<.01
        for i,b in enumerate(hd): kk=int((i+.5)/12*(n-1)); q=ss(g_,(i+.5)/12,(i+.5)/12+.12); b.location=(pts[kk][0]*1.18,pts[kk][1]*1.18,max(.1,pts[kk][2]-.2-.25*q)-.1*math.sin(t*5+i)); b.scale=[max(q,.001)]*3
        for i,e in enumerate(lf): k=ss(t,.25+i*.18,.5+i*.18); e.location=((-1.95,1.9,-1.8)[i],(.55,.9,1.0)[i],(1.3,3.6,4.3)[i]); e.rotation_euler=(1.3+.1*math.sin(t*5+i),(.25,-.3,-.2)[i]+.1*math.sin(t*4+i),(.45,-.5,.4)[i]); e.scale=[max(k,.001)]*3
if K=='kantaron':
    lights('#ffe9b8'); add(body(90,HH,lambda y:2+3.2*ss(y,144,170),lambda y:1-.12*ss(y,144,170),MM)); capE=empty(PR); add(body(0,90,2,OV(1),MM),capE); cyl(.17,Z(92),Z(50),Neck); nz_=cyl(.24,Z(52),Z(26),Wh)
    ym=mat('kantaron_','#ffc21c',.5,sss=.15); fs=[flower(5,.62,.42,ym,mat('or','#d98a00',.6),.09,st=mat('stm','#ffcf3a',.5)) for i in range(9)]; lf=[(e:=empty(Rt),q:=leaf(.7,.26,Leaf),setattr(q,'parent',e)) for i in range(10)]
    def pose(t):
        PR.rotation_euler=(0,0,-.55+.85*ss(t,0,1)); o=ss(t,.5,.72); capE.location=(1.0*o,-.1*o,.95*o); capE.rotation_euler=(0,.6*o,-2*o)
        for i,q in enumerate(fs): a=(-.45 if i%2 else pi+.45)+((i*.9)%1)*(1 if i%2 else -1)*1.1+.5*math.sin(t*3+i); z=.45+i*.62; k=ss(t,.02+i*.065,.26+i*.065); q[0].location=(math.cos(a)*(1.75-.05*i),(math.sin(a)*1.35+.1 if math.sin(a)>-.3 or t<.55 else math.sin(a)*1.35+.1+ss(t,.55,.8)*0),z); q[0].rotation_euler=(1.25-.3*math.sin(a),.0,a+pi/2+pi); q[0].scale=[max(k,.001)]*3; bloom(q,ss(t,.1+i*.065,.42+i*.065))
        for i,(e,q,_) in enumerate(lf): a=(-.2 if i%2 else pi+.2)+((i*.7)%1)*(1 if i%2 else -1)*1.2+.4*math.sin(t*3+i); z=.2+i*.56; e.location=(math.cos(a)*1.55,math.sin(a)*1.3+.1,z); q.rotation_euler=(.6,.3*math.sin(i),a-pi/2+.5); e.scale=[max(ss(t,.02+i*.06,.22+i*.06),.001)]*3
if K=='sprey':
    lights('#c9fbff'); add(body(135,HH,2,OV(1),MM)); al=np.load(H+'/tex/sprey_a.npy')[:136]; al=np.pad(al,2); QF=3   # tetik: alfa 3x buyutulup yumusatilir, kenar basamagi kalmaz
    def rs(a_,n_,ax): x_=(np.arange(a_.shape[ax]*n_)+.5)/n_-.5; i0=np.clip(np.floor(x_).astype(int),0,a_.shape[ax]-1); i1=np.minimum(i0+1,a_.shape[ax]-1); w_=np.clip(x_-i0,0,1); w_=w_[:,None] if ax==0 else w_[None]; return np.take(a_,i0,ax)*(1-w_)+np.take(a_,i1,ax)*w_
    al=rs(rs(al,QF,0),QF,1); kk=np.exp(-.5*(np.arange(-6,7)/2.2)**2); kk/=kk.sum()
    for ax_ in(0,1): al=np.apply_along_axis(lambda c_:np.convolve(c_,kk,'same'),ax_,al)
    mk=al>.5; d=np.where(mk,999.,0.)
    for _ in range(78):
        q=d.copy()
        for dy,dx,c in((1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414)): q=np.minimum(q,np.roll(np.roll(d,dy,0),dx,1)+c)
        d=np.where(mk,q,0)
    d=d/QF
    hp=mat('tetik',rough=.12,coat=.6,img='sprey.png'); wb=W; lever=lambda x,y:x<100 and y>44 and (y-44)>(x-60)*-.2
    cx_=lambda X_,Y_:X_/W
    def inflate(sel,p):
        idx={};v=[];uv=[];f=[]
        hh,ww=d.shape
        def vt(y,x,s):
            k_=(y,x,s)
            if k_ not in idx:
                n_=[d[yy,xx] for yy in(y-1,y) for xx in(x-1,x) if 0<=yy<hh and 0<=xx<ww]; e_=min(n_); th=math.sqrt(max(e_,0))*2.7 if e_>0 else 0; th=min(th,15)
                if e_<=0: k_=(y,x,0)
                if k_ in idx: idx[(y,x,s)]=idx[k_]; return idx[k_]
                idx[k_]=len(v); idx[(y,x,s)]=len(v); X_,Y_=x/QF-2,y/QF-2; v.append(((X_-W/2)/U,-s*th/U if e_>0 else 0,(HH-Y_)/U)); uv.append((cx_(X_,Y_),1-Y_/HH))
            return idx[k_]
        for y in range(hh):
            for x in range(ww):
                if mk[y,x] and sel(x/QF-2,y/QF-2): f.append((vt(y,x,1),vt(y+1,x,1),vt(y+1,x+1,1),vt(y,x+1,1))); f.append((vt(y,x,-1),vt(y,x+1,-1),vt(y+1,x+1,-1),vt(y+1,x,-1)))
        o=ob('tet',v,f,hp,uv=uv); s_=o.modifiers.new('s','SMOOTH'); s_.factor=.5; s_.iterations=14; o.parent=p; return o
    inflate(lambda x,y:not lever(x,y-(3 if x>72 else 0)),PR); pv=empty(PR); px,pz=(98-W/2)/U,Z(46); pv.location=(px,0,pz); lo=inflate(lever,pv); lo.location=(-px,0,-pz); 
    ax=-W/2/U; mm=mat('sis','#ffffff',.6,sss=.3,emit=.35); vm=mat('mor','#6f7fd0',.5,sss=.2); src=ball(.021,mm,sub=2); mist=[]
    for i in range(3200): o=dup(src); mist.append((o,R.random()**.6,(R.random()-.5),(R.random()-.5),.3+1.1*R.random()**3,R.random()))
    lil=[flower(6,.95,.3,vm,mat('lo','#f3e3a0',.6),.08,st=mat('ls','#e9d27a',.5)) for i in range(4)]
    def pose(t):
        PR.location.x=.75; PR.rotation_euler=(0,0,-.30+.5*ss(t,0,1)); pr=0
        for c in(.24,.56): u=(t-c)/.16; pr=max(pr,math.sin(cl(u)*pi))
        pv.rotation_euler=(0,-.30*pr,0); a=PR.rotation_euler.z; nx=Vector((math.cos(a),math.sin(a),0)); org=Vector((.75,0,Z(24)))+nx*((44-W/2)/U)
        for o,r,u1,u2,s_,ph in mist:
            c=.27 if ph<.5 else .59; q=(t-c-.10*((ph*7)%1))/.36; o.hide_render=not 0<q<1
            if 0<q<1: e=1-(1-q)**2.6; L_=2.6*r*e; w_=.95*L_/2.6+.01; o.location=org-nx*L_+Vector((0,u1*1.4*w_*(1-.5*r),u2*1.5*w_-.55*q*q*r)); o.scale=[s_*(1-q)**.5+.001]*3
        for i,q in enumerate(lil): k=ss(t,.4+i*.09,.7+i*.09); q[0].location=((-1.9,-2.35,-1.5,2.35)[i],(.5,1.2,1.6,1.1)[i],(1.0,2.5,3.7,1.2)[i]+.1*math.sin(t*5+i)); q[0].rotation_euler=(1.0,(-.3,-.2,.2,.4)[i],i+.4*t); q[0].scale=[max(k,.001)]*3; bloom(q,k)
# ---- golge yakalayan zemin, kamera, render -------------------------------
if K not in('genel','gunes','damla','banyo'):
    p=ob('zemin',[(-9,-9,-.005),(9,-9,-.005),(9,9,-.005),(-9,9,-.005)],[(0,1,2,3)],mat('zem','#ffffff',1),smooth=False); next(x for x in p.data.materials[0].node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value=0; p.is_shadow_catcher=True
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); C.objects.link(cam); S.camera=cam; cd.lens=85; top={'cleanball':9.3,'macun':9.4,'kalsiyum':7.9,'kantaron':7.4,'gunes':8.5,'genel':8.1,'damla':9.0,'banyo':8.1}.get(K,7.7); cz=top/2-(1.35 if K=='damla' else .85 if K in('genel','gunes','damla','banyo') else .45)
cam.location=(0,-23.5*(top/8.0),cz+(4.6 if K=='damla' else 2.6)); cam.rotation_euler=(Vector((0,0,cz))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.sensor_fit='VERTICAL'; cd.sensor_height=2*85*(top/2+.12)/(cam.location-Vector((0,0,cz))).length
r=S.render; r.engine='CYCLES'; r.resolution_x=int(SZ*.86); r.resolution_y=SZ; r.film_transparent=True; c=S.cycles; c.film_transparent_glass=True; c.samples=SP; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.max_bounces=10; c.transparent_max_bounces=10; c.caustics_refractive=False; c.caustics_reflective=False; c.sample_clamp_indirect=6; r.use_persistent_data=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'; c.denoising_use_gpu=True; c.pixel_filter_type='BLACKMAN_HARRIS'; c.filter_width=1.2
try:
    pf=bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type='OPTIX'; pf.get_devices(); [setattr(d_,'use',d_.type=='OPTIX') for d_ in pf.devices]; c.device='GPU'
except Exception as ex: print('GPU yok',ex)
S.view_settings.view_transform='Standard'; S.view_settings.exposure=-.34 if K!='gunes' else -.62; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
fr=range(N) if FR=='all' else [int(x) for x in FR.split(',')]
for i in fr:
    t0=time.time(); p_=f'{OUT}/{K}-{i:03d}.png'
    if FR=='all' and os.path.exists(p_): continue
    pose(i/(N-1)); r.filepath=p_; bpy.ops.render.render(write_still=True); print(f'KARE {K} {i} {time.time()-t0:.1f}s',flush=True)
