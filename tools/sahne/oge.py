"""blender -b --factory-startup -P oge.py -- <ad> <kareler|all> <olcek%> <ornek> <klasor>"""
import bpy,math,sys,os,random,json,time,bmesh
from mathutils import Vector,Euler
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from plan import P
K,FR,SC,SP,OUT=(lambda a:(a[0],a[1],int(a[2]),int(a[3]),a[4]))(sys.argv[sys.argv.index('--')+1:]); C=P[K]; N=180; pi=math.pi; T=2*pi
B=json.load(open(H+'/kutu.json'))[K]; x0,y0,x1,y1=B; U=100.; D=30.; YC=y1; YH=C['yh']; HC=(YC-YH)/U; PX=((x0+x1)/2-576)/U; PH=(y1-y0)/U; PW=(x1-x0)/U
R=random.Random(sum(map(ord,K))); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; CO=S.collection
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(1,3,5))+(1,)
def mat(c,rough=.4,metal=0,trans=0,ior=1.45,coat=0,sss=0,emit=0,film=0,alpha=1,var=0,veins=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; t=m.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    def s(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    s('Base Color',lin(c)); s('Roughness',rough); s('Metallic',metal); s('Transmission Weight',trans); s('IOR',ior); s('Coat Weight',coat); s('Coat Roughness',.05); s('Alpha',alpha); s('Subsurface Weight',sss); s('Subsurface Radius',(.3,.2,.12)); s('Subsurface Scale',.25)
    if emit: s('Emission Color',lin(c)); s('Emission Strength',emit)
    if film: s('Thin Film Thickness',film); s('Thin Film IOR',1.38)
    if var or veins:   # dibe dogru koyulasan, damarli yaprak
        uv=t.nodes.new('ShaderNodeUVMap'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(uv.outputs[0],sx.inputs[0]); cr=t.nodes.new('ShaderNodeValToRGB'); l=lin(c); cr.color_ramp.elements[0].color=tuple(v*(1-var) for v in l[:3])+(1,); cr.color_ramp.elements[1].color=l; cr.color_ramp.elements[1].position=.65
        t.links.new(sx.outputs[1],cr.inputs[0]); nz=t.nodes.new('ShaderNodeTexWave'); nz.inputs['Scale'].default_value=9 if veins else 6; nz.inputs['Distortion'].default_value=1.5; t.links.new(uv.outputs[0],nz.inputs['Vector']); bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.18 if veins else .1; bp.inputs['Distance'].default_value=.03; t.links.new(nz.outputs[1],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); t.links.new(cr.outputs[0],b.inputs['Base Color'])
    return m
def ob(v,f,m,uv=None,smooth=True,name='o'):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); [me.materials.append(q) for q in (m if isinstance(m,list) else [m])]; me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons))
    if uv:
        l=me.uv_layers.new()
        for p in me.polygons:
            for li,vi in zip(p.loop_indices,p.vertices): l.data[li].uv=uv[vi]
    me.update(); o=bpy.data.objects.new(name,me); CO.objects.link(o); return o
def empty(p=None): o=bpy.data.objects.new('e',None); CO.objects.link(o); o.parent=p; return o
def dup(o,p=None): n=o.copy(); CO.objects.link(n); n.parent=p; return n
def ball(r,m,s=(1,1,1),sub=4):
    b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=sub,radius=r); me=bpy.data.meshes.new('b'); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); o=bpy.data.objects.new('b',me); CO.objects.link(o); o.scale=s; return o
def tube(pts,rad,m,p=None,rfun=None,cyc=False):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=rad; cu.bevel_resolution=6; cu.use_fill_caps=not cyc; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=cyc
    for i,q in enumerate(pts): sp.points[i].co=(*q,1); sp.points[i].radius=rfun(i/(len(pts)-1)) if rfun else 1
    sp.use_smooth=True; cu.materials.append(m); o=bpy.data.objects.new('t',cu); CO.objects.link(o); o.parent=p; return o
def petal(L,W,m,cup=.3,curl=.3,twist=.2,n=14,uc=.75,k=5):
    """uc: en genis yer (buyuk = uca yakin)"""
    v=[];f=[];uv=[]; e=1/max(uc,.2)
    for i in range(n+1):
        t=i/n; w=W*.5*max(math.sin(pi*min(1,(t*.965+.02)**(1/ (1.6-uc)) )),.03)
        for j in range(-k,k+1): u=j/k; a=twist*(t-.5)*1.6; x=u*w; z=cup*W*u*u*.9+curl*L*(t-.45)**2*1.6+.03*W*math.sin(u*7+t*5)*t; v.append((x*math.cos(a)-z*math.sin(a),L*(t-.5),x*math.sin(a)+z*math.cos(a))); uv.append((j/k*.5+.5,t))
    q=2*k+1
    for i in range(n):
        for j in range(2*k): a=i*q+j; f.append((a,a+1,a+q+1,a+q))
    o=ob(v,f,m,uv); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.012; s=o.modifiers.new('u','SUBSURF'); s.levels=s.render_levels=1; return o
L=[]            # (nesne, islev(t))
def ekle(o,fn): L.append((o,fn))
ZT,ZB=(YC-0)/U+1.0,-(1536-YC)/U-1.2    # gorunen alanin ustu ve alti (urun duzleminde)
def kac(Z,a):   # urunun onunden gecerken etiketin altina ya da ustune kayar
    f=max(0,(1-math.sin(a))/2-.25)/.75; f=f*f*(3-2*f); return Z+f*((PH*.05 if Z<PH*.56 else PH*.96)-Z)
def yol(tip,i,n,r=None):
    """i. ogenin donguye tam oturan yolu: t(0..1) -> (konum, buyume)"""
    ph=(i*.618034+.13)%1; q=(i*.381966+.37*((i*7)%5)/5)%1; dep=(-6.5+ (i*2.7)%11.0); a0=R.random()*T; am=.35+.6*R.random(); hz=1 if i%3 else 1
    if tip=='dus':
        X=-5.4+10.8*q
        def fn(t):
            u=(t*hz+ph)%1; z=ZT+.6-(ZT-ZB+1.4)*u; return Vector((X*(1+dep/D)+am*math.sin(T*(t+ph)+a0)+.35*math.sin(2*T*t+a0),dep,z*(1+dep/D*.6))),1
    elif tip=='yuksel':
        X=-5.4+10.8*q
        def fn(t):
            u=(t*hz+ph)%1; z=ZB-.4+(ZT-ZB+1.2)*u; return Vector((X*(1+dep/D)+am*.8*math.sin(T*(t+ph)+a0),dep,z)),min(1,u*7)
    elif tip=='ruzgar':
        Z=.6+(ZT-1.6)*((i*.71)%1)
        def fn(t):
            u=(t+ph)%1; x=-7.2+14.4*u; return Vector((x*(1+max(dep,0)/D),dep,Z+1.0*math.sin(u*pi*2+a0)+.5*math.sin(u*T*2+a0)-1.6*u)),1
    else:   # yorunge: urunun onunden arkasindan
        rr=PW/2+(1.0+1.1*((i*.53)%1) if r is None else r); Z=PH*(.10+.86*((i+.5)/n)); s=1
        def fn(t): a=T*(s*t)+i*2.39996; return Vector((PX+math.cos(a)*rr,math.sin(a)*rr*1.0,kac(Z,a)+.18*math.sin(T*t*2+i*1.3))),1
    return fn
def don(o,i,h=1):
    a,b,c=R.random()*T,R.random()*T,R.random()*T; q=[1,1,2][i%3]*h; w=R.choice((-1,1)); return lambda t:Euler((a+w*T*q*t,b+.6*math.sin(T*t+c),c+T*t*R0[i%2]))
R0=(1,-1)
G=dict(yaprak=1.35,dalyaprak=1.3,yuvyaprak=1.55,balon=1.12,dilim=1.6,cekirdek=1.35,kar=1.35,kristal=1.45,inci=1.2,altin=1.25,pamuk=1.3,kor=1.3)
def hareket(o,i,p,d,s=1.):
    s*=G.get(ad,1)*(1.0+.5*(i%7==3))
    def fn(t): v,g=p(t); o.location=v; o.scale=[max(s*g,.001)]*3; o.rotation_euler=d(t) if d else (0,0,0)
    ekle(o,fn)
def glassm(c,ior=1.33): return mat(c,.0,trans=1,ior=ior)
for e in C['k']:
    ad=e[0]
    if ad in('yaprak','dalyaprak','yuvyaprak'):
        n,tip,rk,s=e[1:]; src=[]
        for j in range(6):
            c=rk[j%len(rk)]
            if ad=='yaprak': src.append(petal(.62+.12*(j%3),.46+.08*(j%2),mat(c,.5,sss=.35,var=.28),cup=.42+.12*(j%2),curl=.55,twist=.5*(j%3-1),uc=1.0))
            elif ad=='dalyaprak':
                o=petal(.95+.15*(j%3),.36+.06*(j%2),mat(c,.38,coat=.25,sss=.12,var=.35,veins=1),cup=.32,curl=.35,twist=.5*(j%3-1),uc=.72); tube([(0,-.72,.09),(0,-.45,.05),(0,.1,.0),(0,.42,.03)],.012,mat(c,.5),o,rfun=lambda q:1.4-q); src.append(o)
            else: src.append(petal(.46+.06*(j%3),.37+.05*(j%2),mat(c,.42,coat=.2,sss=.15,var=.25,veins=1),cup=.2,curl=.25,twist=.25*(j%3-1),uc=.88))
        for i in range(n):
            h=empty(); q=dup(src[i%6],h); 
            for ch in src[i%6].children: c2=ch.copy(); CO.objects.link(c2); c2.parent=q
            hareket(h,i,yol(tip,i,n),don(h,i),s*(.8+.45*((i*.37)%1)))
        for q in src:
            q.hide_render=True
            for ch in q.children: ch.hide_render=True
    elif ad=='balon':
        ms=[mat('#ffffff',.0,trans=1,ior=1.02,film=280+75*j) for j in range(6)]; src=[ball(1,m,sub=5) for m in ms]
        for q in src: b=q.modifiers.new('s','SOLIDIFY'); b.thickness=.012; q.hide_render=True
        for i in range(e[1]): o=dup(src[i%6]); o.hide_render=False; hareket(o,i,yol('yuksel',i,e[1]),None,e[2]*(.13+.42*((i*.618)%1)**2.0))
    elif ad in('damla','yag'):
        m=glassm(e[2]) if ad=='damla' else mat(e[2],.03,trans=.75,ior=1.47,coat=1); src=ball(1,m,sub=5); src.hide_render=True
        for i in range(e[1]):
            o=dup(src); o.hide_render=False; s=1.35*(.07+.17*((i*.618)%1)**1.6)*(e[3] if ad=='damla' else 1.25); p=yol('yor',i,e[1]); w=R.random()*T
            def fn(t,o=o,p=p,s=s,w=w): v,_=p(t); o.location=v; o.scale=(s*(1+.10*math.sin(T*3*t+w)),s*(1+.10*math.sin(T*3*t+w)),s*(1-.12*math.sin(T*3*t+w)))
            ekle(o,fn)
    elif ad=='kor':
        ms=[mat(c,emit=1.15,rough=1) for c in('#ff7a1e','#ff9440','#ff5a18')]
        for i in range(e[1]): o=ball(.022+.028*R.random(),ms[i%3],sub=2); hareket(o,i,yol('yuksel',i,e[1]),None)
    elif ad=='toz':
        m=mat(e[2],emit=2.6,rough=1)
        for i in range(e[1]):
            o=ball(.018+.022*R.random(),m,sub=2); c=Vector((-5.2+10.4*((i*.618)%1),-6+12*((i*.37)%1),.2+(ZT-1)*((i*.291)%1))); a,b_=R.random()*T,R.random()*T
            def fn(t,o=o,c=c,a=a,b_=b_): o.location=c+Vector((.5*math.sin(T*t+a),.4*math.cos(T*t+b_),.45*math.sin(T*t+b_))); o.scale=[max(.05,.5+.5*math.sin(T*2*t+a))]*3
            ekle(o,fn)
    elif ad=='kelebek':
        def kanat(c,sg):
            v=[(0,0,0)]; q=26; ust=[]; 
            for part in(0,1):
                for j in range(q+1):
                    a=j/q; 
                    if part==0: th=1.30-1.25*a; r=(.62+.30*math.sin(pi*min(1,a*1.15))**1.2)*(1 if a<.92 else .82)
                    else: th=-.10-1.05*a; r=(.50+.16*math.sin(pi*a))*(1-.18*a)
                    v.append((sg*math.cos(th)*r,math.sin(th)*r,0))
            f=[(0,i,i+1) for i in range(1,len(v)-1)]; uv=[(0,0)]+[(1,i/len(v)) for i in range(1,len(v))]
            m=bpy.data.materials.new('k'); m.use_nodes=True; t=m.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED'); g=t.nodes.new('ShaderNodeTexCoord'); ln=t.nodes.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; t.links.new(g.outputs['Object'],ln.inputs[0]); cr=t.nodes.new('ShaderNodeValToRGB'); E_=cr.color_ramp.elements; l=lin(c); E_[0].color=tuple(x*.35 for x in l[:3])+(1,); E_[1].color=(.006,.007,.015,1); E_[1].position=.80; z=E_.new(.25); z.color=l; z=E_.new(.62); z.color=l; t.links.new(ln.outputs['Value'],cr.inputs[0]); t.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.35; b.inputs['Coat Weight'].default_value=.3; t.links.new(cr.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.18
            return ob(v,f,m,uv,smooth=False)
        for i in range(e[1]):
            h=empty(); L_,R_=kanat(e[2],-1),kanat(e[2],1); L_.parent=R_.parent=h; bd=ball(.055,mat('#1b1720',.6),(1,5.2,1),3); bd.parent=h; a0=i*2.2+.5; s=1.0-.15*i; Z=PH*(.74-.24*i); rr=PW/2+1.15+.35*i
            def fn(t,h=h,L_=L_,R_=R_,a0=a0,s=s,Z=Z,rr=rr,i=i):
                sg=1 if i%2==0 else -1; a=sg*T*t+a0; p=lambda a:Vector((PX+math.cos(a)*rr*1.2,math.sin(a)*rr-.6,Z+.75*math.sin(2*a+i))); v=p(a); d=p(a+.03*sg)-v; h.location=v; h.rotation_euler=(.75,.0+.25*math.sin(a),math.atan2(d.y,d.x)*.35-(pi/2 if d.x>0 else -pi/2)*.55); h.scale=[s]*3; w=.15+1.0*(.5+.5*math.sin(T*(t*18+i*.3))); L_.rotation_euler=(0,w,0); R_.rotation_euler=(0,-w,0)
            ekle(h,fn)
    elif ad=='ari':
        yl,kr=mat('#f2a90f',.7,sss=.2),mat('#1a120b',.6); wm=mat('#ffffff',.1,trans=.6,ior=1.1,alpha=.42)
        for i in range(e[1]):
            h=empty(); g=empty(h); parts=[]
            for j,(y,r,m) in enumerate(((.02,.125,yl),(-.07,.15,kr),(-.16,.16,yl),(-.25,.145,kr),(-.33,.115,yl),(-.40,.07,kr))): q=ball(r,m,(1,.55,1),4); q.location=(0,y,0); q.parent=g
            q=ball(.15,mat('#8a5a18',.95),(1,1,1),4); q.location=(0,.15,.02); q.parent=g; q=ball(.10,kr); q.location=(0,.31,.0); q.parent=g
            for sg in(-1,1):
                q=ball(.035,mat('#050505',.05,coat=1)); q.location=(sg*.07,.36,.03); q.parent=g; tube([(sg*.04,.38,.05),(sg*.08,.48,.12),(sg*.1,.55,.11)],.008,kr,g)
                w=petal(.52,.2,wm,cup=0,curl=0,twist=0,uc=1.0); hh=empty(g); hh.location=(sg*.05,.12,.14); w.parent=hh; w.location=(sg*.22,-.12,.04); w.rotation_euler=(0,0,sg*-1.9); parts.append((hh,sg))
            a0=.4+i*3.3; s=1.35-.3*i; Z=PH*(.80-.34*i); rr=PW/2+1.35+.3*i
            def fn(t,h=h,parts=parts,a0=a0,s=s,Z=Z,rr=rr,i=i):
                sg=1 if i%2 else -1; p=lambda a:Vector((PX+math.cos(a)*rr*1.15,math.sin(a)*rr-.5,Z+.5*math.sin(3*a+i)+.06*math.sin(T*9*t))); a=sg*T*t+a0; v=p(a); d=p(a+.03*sg)-v; h.location=v; h.rotation_euler=(.15,0,math.atan2(d.y,d.x)-pi/2); h.scale=[s]*3
                for hh,k in parts: hh.rotation_euler=(0,k*(-.35-.75*math.sin(T*(t*50)+.8)),0)
            ekle(h,fn)
    elif ad=='pamuk':
        m=mat('#ffffff',.95,sss=.6)
        for i in range(e[1]):
            o=ball(.075+.06*R.random(),m,sub=4); d=o.modifiers.new('d','DISPLACE'); tx=bpy.data.textures.new('c','CLOUDS'); tx.noise_scale=.08; d.texture=tx; d.strength=.11; hareket(o,i,yol('dus',i,e[1]),don(o,i))
    elif ad=='dilim':
        md=mat('#ff9a1f',.16,coat=.7,sss=.25); t=md.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED'); tx=t.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(H+'/dilim.png'); t.links.new(tx.outputs[0],b.inputs['Base Color']); t.links.new(tx.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.16; tb=t.nodes.new('ShaderNodeTexImage'); tb.image=bpy.data.images.load(H+'/dilim_b.png'); tb.image.colorspace_settings.name='Non-Color'; bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.03; t.links.new(tb.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); kb=mat('#f07a0a',.4,coat=.35); nz=kb.node_tree.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=60; bp=kb.node_tree.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.02; kb.node_tree.links.new(nz.outputs[0],bp.inputs['Height']); kb.node_tree.links.new(bp.outputs[0],next(x for x in kb.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Normal'])
        def dl():
            h=empty(); n=72; R_=.72; v=[];uv=[];f=[];prof=[(R_*.93,.062),(R_*.985,.045),(R_,.018),(R_,-.018),(R_*.985,-.045),(R_*.93,-.062)]
            for z in(.062,-.062):
                b0=len(v); v+=[(0,0,z)]; uv+=[(.5,.5)]
                for a in range(n): th=T*a/n; v.append((math.cos(th)*R_*.93,math.sin(th)*R_*.93,z)); uv.append((.5+.465*math.cos(th),.5+.465*math.sin(th)))
                f+=[(b0,b0+1+a,b0+1+(a+1)%n) if z>0 else (b0,b0+1+(a+1)%n,b0+1+a) for a in range(n)]
            o=ob(v,f,md,uv,smooth=False); o.parent=h; v=[];f=[]
            for a in range(n): th=T*a/n; v+=[(math.cos(th)*r_,math.sin(th)*r_,z) for r_,z in prof]
            for a in range(n):
                for k_ in range(5): f.append((a*6+k_,a*6+k_+1,((a+1)%n)*6+k_+1,((a+1)%n)*6+k_))
            o=ob(v,f,kb); o.parent=h; return h
        for i in range(e[1]):
            o=dl(); o.rotation_mode='ZYX'; hareket(o,i,yol('yor',i,e[1],1.35+.4*(i%2)),lambda t,i=i:Euler((pi/2+.55*math.sin(T*t+i*1.9),.6*math.cos(T*t+i*2.3),i+(1,-1)[i%2]*T*t),'ZYX'),.52+.12*(i%3))
    elif ad=='cekirdek':
        ms=[mat(c,.32,coat=.45) for c in('#3b1d0e','#4a2614','#2e160b')]
        def cek(m):
            b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=5,radius=1); 
            for v in b.verts:
                x,y,z=v.co; v.co=(x*.30,y*.42,z*.23 if z<0 else z*.13)
                if z>0: w=math.exp(-((x-.10*math.sin(y*3.2))/.085)**2); v.co.z-=.085*w*(1-abs(y)**4)
            me=bpy.data.meshes.new('c'); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); o=bpy.data.objects.new('c',me); CO.objects.link(o); return o
        src=[cek(m) for m in ms]
        for i in range(e[1]): h=empty(); q=dup(src[i%3],h); hareket(h,i,yol('dus' if i%3==0 else 'yor',i,e[1]),don(h,i),.62+.3*((i*.37)%1))
        for q in src: q.hide_render=True
    elif ad=='kapsul':
        hp=len(e)>2; m=mat(e[2],.28,coat=.7,sss=.1) if hp else mat('#ffb11a',.02,trans=.9,ior=1.40,coat=1)
        for i in range(e[1]):
            o=ball(.2,m,(1.75,1,1),5);
            if hp:
                for v in o.data.vertices: v.co=Vector((v.co.x*.55+(.115 if v.co.x>0 else -.115 if v.co.x<0 else 0),v.co.y*(.62 if v.co.x>.0 else .57),v.co.z*(.62 if v.co.x>.0 else .57)))
            a0=i/e[1]*T; rr=PW/2+.95+.35*math.sin(i*2.1); Z=PH*(.5+.36*math.sin(i*1.7)); s=1.35+.35*math.sin(i*3.3)
            def fn(t,o=o,a0=a0,rr=rr,Z=Z,s=s,i=i): a=T*t+a0; o.location=(PX+math.cos(a)*rr*1.1,math.sin(a)*rr,kac(Z,a)+.2*math.sin(2*a+i)); o.rotation_euler=(0,.35*math.cos(2*a+i),a+pi/2); o.scale=(.35*s,.2*s,.2*s); o.scale=[1.75*s,s,s]
            ekle(o,fn)
    elif ad=='inci':
        m=mat('#fbeee6',.14,coat=1,sss=.35,film=420)
        for i in range(e[1]): o=ball(.11+.09*((i*.618)%1),m,sub=5); hareket(o,i,yol('yor',i,e[1]),None)
    elif ad=='altin':
        m=mat('#ffc64a',.32,metal=1,emit=.10); src=[]
        for j in range(5):
            b=bmesh.new(); bmesh.ops.create_grid(b,x_segments=7,y_segments=7,size=.13)
            for v in b.verts: v.co.z=.05*R.uniform(-1,1); v.co.x+=R.uniform(-.035,.035); v.co.y+=R.uniform(-.035,.035)
            me=bpy.data.meshes.new('g'); b.to_mesh(me); b.free(); me.materials.append(m); o=bpy.data.objects.new('g',me); CO.objects.link(o); o.hide_render=True; src.append(o)
        for i in range(e[1]): h=empty(); q=dup(src[i%5],h); q.hide_render=False; hareket(h,i,yol('dus' if i%2 else 'yor',i,e[1]),don(h,i,2),.45+.75*((i*.618)%1)**1.5)
    elif ad in('serit','sarmal'):
        n=260; tur=2
        if ad=='serit':
            m=mat(e[1],.2,metal=1,coat=.6,emit=.05); o=tube([(0,0,0)]*n,.085,m,cyc=True)
            def fn(t):
                for j in range(n):
                    a=T*j/n; r=PW/2+.62+.10*math.sin(3*a-T*t); w=math.sin(T*t); p_=o.data.splines[0].points[j]; p_.co=(PX+math.cos(a)*r*1.12,math.sin(a)*r,PH*(.30+.21*math.sin(a+.25*w))+.10*math.sin(2*a+T*t),1); p_.radius=.5+.85*abs(math.sin((a-T*t)/2))**6
            ekle(o,fn)
        else:
            A,B2=mat(e[1],.2,coat=.8,sss=.3),mat(e[2],.12,coat=1,trans=.3)
            for st in range(3):
                for j in range(46):
                    o=ball(.082,A if (j+st)%4 else B2,sub=4); 
                    def fn(t,o=o,j=j,st=st):
                        u=((j+.0)/46+t/46*4)%1; a=T*1.5*u+T*t*0+st*0; r=PW/2+.75; b=T*7*u+st*T/3; c=Vector((PX+math.cos(a+pi*.9)*r,math.sin(a+pi*.9)*r,.25+PH*.95*u)); nr=Vector((math.cos(a+pi*.9),math.sin(a+pi*.9),0)); o.location=c+nr*.17*math.cos(b)+Vector((0,0,.17*math.sin(b))); o.scale=[max(.02,min(1,u*9,(1-u)*9))]*3
                    ekle(o,fn)
    elif ad=='kar':
        m=mat('#ffffff',.25,trans=.25,sss=.3,emit=.25)
        def kr():
            h=empty(); 
            for a in range(6):
                th=a*pi/3; d=Vector((math.cos(th),math.sin(th),0)); tube([(0,0,0),tuple(d*.30)],.014,m,h)
                for q in(.12,.20):
                    for s in(-1,1): w=Vector((math.cos(th+s*pi/3),math.sin(th+s*pi/3),0)); tube([tuple(d*q),tuple(d*q+w*(.13-.25*(q-.1)))],.010,m,h)
            return h
        for i in range(e[1]):
            if i%3==0: o=kr(); hareket(o,i,yol('dus',i,e[1]),don(o,i),.55+.6*((i*.618)%1))
            else: o=ball(.025+.045*R.random(),m,sub=3); hareket(o,i,yol('dus',i,e[1]),None)
    elif ad=='kristal':
        m=glassm(e[2],1.5)
        for i in range(e[1]):
            q=6; r,hh=.13+.05*(i%3),.24+.12*((i*.37)%1); v=[(math.cos(T*j/q)*r,math.sin(T*j/q)*r,z) for z in(-hh*.55,hh*.55) for j in range(q)]+[(0,0,-hh),(0.02,0,hh)]; f=[(j,(j+1)%q,q+(j+1)%q,q+j) for j in range(q)]+[(12,(j+1)%q,j) for j in range(q)]+[(13,q+j,q+(j+1)%q) for j in range(q)]; o=ob(v,f,m,smooth=False); b=o.modifiers.new('b','BEVEL'); b.width=.01; hareket(o,i,yol('yor',i,e[1]),don(o,i),1.25)
    elif ad=='bokeh':
        cs=('#ffc070','#7fb0ff','#ff9a55','#c5d8ff')
        for i in range(e[1]):
            o=ball(.03,mat(cs[i%4],emit=5,rough=1),sub=2); c=Vector((-5+10*((i*.618)%1),-12+3*((i*.37)%1),.5+(ZT-1)*((i*.291)%1))); a=R.random()*T
            if i%2: c.y=6
            def fn(t,o=o,c=c,a=a): o.location=c+Vector((.7*math.sin(T*t+a),0,.5*math.cos(T*t+a))); o.scale=[max(.05,.55+.45*math.sin(T*t+a*2))]*3
            ekle(o,fn)
# urun siluetinin deligi: arkadan gecen ogeler urunun arkasinda kalir
im=bpy.data.images.load(f'{H}/mas/{K}.png'); im.colorspace_settings.name='Non-Color'
def duzlem(y,m):
    k=(D+y)/D; W_,Zt,Zb=5.76*k,HC+(YH-0)/U*k,HC-(1536-YH)/U*k; o=ob([(-W_,y,Zb),(W_,y,Zb),(W_,y,Zt),(-W_,y,Zt)],[(0,1,2,3)],m,smooth=False); l=o.data.uv_layers.new(); [setattr(l.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))]; return o
m=bpy.data.materials.new('d'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o_=t.nodes.new('ShaderNodeOutputMaterial'); mx=t.nodes.new('ShaderNodeMixShader'); tr=t.nodes.new('ShaderNodeBsdfTransparent'); ho=t.nodes.new('ShaderNodeHoldout'); tx=t.nodes.new('ShaderNodeTexImage'); tx.image=im; t.links.new(tx.outputs[0],mx.inputs[0]); t.links.new(tr.outputs[0],mx.inputs[1]); t.links.new(ho.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o_.inputs[0])
dl_=duzlem(0,m); dl_.visible_shadow=dl_.visible_glossy=dl_.visible_transmission=dl_.visible_diffuse=False
# sahnenin kendisi: yalnizca yansima ve kirilmada gorunur
ph=bpy.data.images.load(f'{H}/kes/{K}.png' if os.path.exists(f'{H}/kes/{K}.png') else f'{H}/ek/{K}.png'); m=bpy.data.materials.new('f'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o_=t.nodes.new('ShaderNodeOutputMaterial'); em=t.nodes.new('ShaderNodeEmission'); tx=t.nodes.new('ShaderNodeTexImage'); tx.image=ph; tx.extension='EXTEND'; t.links.new(tx.outputs[0],em.inputs[0]); t.links.new(em.outputs[0],o_.inputs[0]); bd=duzlem(9,m); bd.visible_camera=bd.visible_shadow=bd.visible_diffuse=False
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=next((x for x in t.nodes if x.type=='BACKGROUND'),None) or t.nodes.new('ShaderNodeBackground'); tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.5,.5,.5); mp.inputs['Location'].default_value=(.5,.5,.5); sp=t.nodes.new('ShaderNodeSeparateXYZ'); cb=t.nodes.new('ShaderNodeCombineXYZ'); tx=t.nodes.new('ShaderNodeTexImage'); tx.image=ph; tx.extension='EXTEND'; t.links.new(tc.outputs['Generated'],mp.inputs[0]); t.links.new(mp.outputs[0],sp.inputs[0]); t.links.new(sp.outputs[0],cb.inputs[0]); t.links.new(sp.outputs[2],cb.inputs[1]); t.links.new(cb.outputs[0],tx.inputs[0]); t.links.new(tx.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.9
sx,sc=C['isik']
def area(loc,size,en,c):
    l=bpy.data.lights.new('a','AREA'); l.energy=en; l.color=lin(c)[:3]; l.size=size; o=bpy.data.objects.new('a',l); CO.objects.link(o); o.visible_transmission=False; o.location=loc; o.rotation_euler=(Vector((0,0,PH*.5))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
koyu=K in('amir','ayaz','kahve','altin','kuzey','okyanus','valens','poyraz','krizantem','magnezyum'); area((sx*2.4,-5.5,PH+5),2.2,900 if not koyu else 620,sc); area((-sx*2.2,-7,PH*.6),4,260 if not koyu else 150,'#ffffff'); area((sx*1.5,8,PH+3),3,700 if not koyu else 560,sc)
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); CO.objects.link(cam); S.camera=cam; cam.rotation_euler=(pi/2,0,0); cd.sensor_fit='HORIZONTAL'; cd.sensor_width=36; cd.lens=36*D/11.52; cd.clip_end=200; cd.dof.use_dof=True; cd.dof.focus_distance=D-.6; cd.dof.aperture_fstop=.95 if K=='valens' else 1.5
r=S.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=1152,1536; r.resolution_percentage=SC; r.film_transparent=True; c=S.cycles; c.samples=SP; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=8; c.transmission_bounces=8; c.transparent_max_bounces=10; c.caustics_reflective=c.caustics_refractive=False; r.use_persistent_data=True; c.film_transparent_glass=False
try:
    pf=bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type='OPTIX'; pf.get_devices(); [setattr(d_,'use',d_.type=='OPTIX') for d_ in pf.devices]; c.device='GPU'; c.denoiser='OPTIX'
except Exception as ex: print('GPU yok',ex)
S.view_settings.view_transform='Standard'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.compression=30
AX,AZ=.34,.16
for i in (range(N) if FR=='all' else [int(x) for x in FR.split(',')]):
    p_=f'{OUT}/{K}-{i:03d}.png'
    if FR=='all' and os.path.exists(p_) and os.path.getsize(p_)>0: continue
    t0=time.time(); t=i/N; cx,cz=AX*math.sin(T*t),AZ*math.sin(T*t+1.1); cam.location=(cx,-D,HC+cz); cd.shift_x=-cx/11.52; cd.shift_y=(YH-768)/1152-cz/11.52
    for o,fn in L: fn(t)
    r.filepath=p_; bpy.ops.render.render(write_still=True); print(f'KARE {K} {i} {time.time()-t0:.1f}s',flush=True)
