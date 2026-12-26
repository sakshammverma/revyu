import random
def isl_mat(name,cols,rough=.4,sss=0):
    m=mat(name,cols[0],rough,Subsurface_Weight=sss); nt=m.node_tree; g=nt.nodes.new('ShaderNodeNewGeometry'); cr=nt.nodes.new('ShaderNodeValToRGB'); r=cr.color_ramp
    while len(r.elements)<len(cols): r.elements.new(.5)
    for i,c_ in enumerate(cols): r.elements[i].position=i/(len(cols)-1); r.elements[i].color=lin(c_)
    nt.links.new(g.outputs['Random Per Island'],cr.inputs[0]); nt.links.new(cr.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); return m
def fib(n):
    for i in range(n):
        z=1-2*(i+.5)/n; a=i*2.399963; q=math.sqrt(1-z*z); yield Vector((q*math.cos(a),q*math.sin(a),z))
def join_mesh(name,m,parts):
    vs=[];fs=[]
    for v,f in parts: k=len(vs); vs+=v; fs+=[[i+k for i in t] for t in f]
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.update(); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    return me
def inst(me,loc,rot=(0,0,0),sc=1,parent=None):
    o=bpy.data.objects.new(me.name,me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=(sc,)*3; o.parent=parent; return o
def boondi(name,cols,R=.225,n=430,r=.027):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); bv=[v.co.copy() for v in bm.verts]; bf=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
    rnd=random.Random(3); parts=[]
    for d in fib(n):
        c_=(d+Vector((rnd.uniform(-.06,.06),rnd.uniform(-.06,.06),rnd.uniform(-.06,.06)))).normalized()*(R-r+rnd.uniform(-.012,.008)); q=r*rnd.uniform(.82,1.18); parts.append(([tuple(c_+v*q) for v in bv],bf))
    parts.append(([tuple(v*(R-r*1.1)) for v in bv],bf)); return join_mesh(name,isl_mat(name,cols,.24,.3),parts)
def marigold(name,cols,R=.17,n=210):
    rnd=random.Random(5); parts=[]
    for d in fib(n):
        t=d.orthogonal().normalized(); t.rotate(__import__('mathutils').Quaternion(d,rnd.uniform(0,6.28))); b=d.cross(t); w=R*rnd.uniform(.2,.3); L=R*rnd.uniform(.9,1.08)
        p=[]
        for k,(h,wd,cu) in enumerate(((.45,.45,0),(.78,1,.02),(1,.85,.16))):
            c_=d*(L*h)+t*(R*cu*2.2)
            for s_ in (-1,0,1): p.append(tuple(c_+b*(w*wd*s_)+d*(R*(.05 if s_ else -.02)*rnd.uniform(.2,1.8)*k)))
        parts.append((p,[[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]]))
    return join_mesh(name,isl_mat(name,cols,.6,.15),parts)
def strand(pts,meshes,step=.235,sc=1.0,parent=None,seed=1):
    rnd=random.Random(seed); out=[]; acc=0; last=Vector(pts[0]); i=0
    for p in pts:
        p=Vector(p)
        while (p-last).length>=step*sc: last=last+(p-last).normalized()*step*sc; out.append(inst(meshes[i%len(meshes)],last,(rnd.uniform(0,6),rnd.uniform(0,6),rnd.uniform(0,6)),sc*rnd.uniform(.92,1.08),parent)); i+=1
    return out
def area(n,loc,look,size,e,col,sy=None):
    L=bpy.data.lights.new(n,'AREA'); L.energy=e; L.color=col; L.size=size
    if sy: L.shape='RECTANGLE'; L.size_y=sy
    o=bpy.data.objects.new(n,L); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def glow(name,col,e):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(col); b.inputs['Emission Color'].default_value=lin(col); b.inputs['Emission Strength'].default_value=e; return m
OR=['#f28a00','#ff9d0a','#e86a00']; YE=['#ffc21a','#ffb000','#ffd23c']
def mithai_shop(x0=-.6,x1=9,wall='#0b4a32',shelf_z=(1.35,2.95),bulbs=True,seed=2):
    """An evening sweet shop behind the counter, out of focus: green panelling, lit shelves of jars, bulbs, marigolds."""
    rnd=random.Random(seed)
    box('counter',40,5.2,.5,(0,.6,-.25),walnut,.05); box('lip',40,.06,.05,(0,-2.02,-.06),mat('lipm','#b98a3c',.45,1),.01)
    wm=mat('wall',wall,.5); box('wall',60,.2,30,(0,6.2,6),wm,0)
    slat=mat('slat','#0d5439',.45)
    for i in range(70): box('sl',.40,.05,14,(-16+i*.47,6.08,5),slat,.02,2)
    wood=mat('shw','#5b3820',.4); jar_g=clear('jarg',1.3); [setattr(n.inputs['Roughness'],'default_value',.28) for n in jar_g.node_tree.nodes if n.type=='BSDF_GLOSSY']; brass=mat('brs','#c9963f',.4,1); jar_g2=jar_g
    lad=boondi('jl',['#e58a12','#f7ab28'],.2,90,.05); ped=boondi('jp',['#f5e6c4','#fff4dc'],.2,40,.075); gul=boondi('jg',['#7a2f12','#96431b'],.2,40,.075); pis_=boondi('js',['#8fae4a','#b5cb6b'],.2,40,.075)
    for z in shelf_z:
        w=x1-x0; box('shelf',w,.95,.09,((x0+x1)/2,5.55,z),wood,.015); box('led',w-.1,.04,.03,((x0+x1)/2,5.12,z+1.36),glow('led','#ffb35a',2.2),0)
        area('sl',((x0+x1)/2,5.2,z+1.42),((x0+x1)/2,5.75,z),w,150,(1,.66,.34),.12)
        x=x0+.5
        while x<x1-.3:
            r=rnd.uniform(.26,.34); h=rnd.uniform(.66,.95); lathe('jar',[(0,0),(r,0),(r,h*.86),(r*.8,h*.94),(r*.8,h)],(x,5.5,z+.05),jar_g,40)
            lathe('lid',[(0,h),(r*.86,h),(r*.86,h+.1),(0,h+.11)],(x,5.5,z+.05),rnd.choice([brass,brass,mat('lr','#a3231c',.35)]),40)
            me=rnd.choice([lad,ped,gul,pis_,lad])
            for q in range(26): inst(me,(x+rnd.uniform(-1,1)*(r-.12)*.8,5.5+rnd.uniform(-1,1)*(r-.12)*.8,z+.15+rnd.random()*(h*.7-.12)),(rnd.random()*6,rnd.random()*6,0),.5)
            x+=2*r+rnd.uniform(.06,.16)
    mg=[marigold('mo',OR,.17,110),marigold('my',YE,.17,110)]
    if bulbs:
        bm_=glow('bulb','#ffbe62',38)
        for s in range(3):
            for i in range(26):
                x=x0-.2+i*(x1-x0+.4)/25; u=(i%9)/8; z=4.55-s*.62-.42*math.sin(math.pi*u)
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.028,location=(x+s*.14,4.6-s*.2,z)); bpy.context.object.data.materials.append(bm_)
    return mg
def petals(n,x0,x1,seed=7,y=(-1.7,.6)):
    rnd=random.Random(seed); out=[]
    for i in range(n):
        m=PM[i%2]; v=[];N=6
        for a in range(N+1):
            t=a/N
            for s_ in (-1,0,1): v.append((s_*.05*math.sin(math.pi*(.12+.8*t)),(t-.5)*.17,.03*(2*t-1)**2+.012*abs(s_)))
        f=[[a*3+b_,a*3+b_+1,a*3+b_+4,a*3+b_+3] for a in range(N) for b_ in (0,1)]
        me=join_mesh('pt',m,[(v,f)]); out.append((inst(me,(rnd.uniform(x0,x1),rnd.uniform(*y),.02),(0,0,rnd.random()*6.3)),rnd))
    return out
def falling(ps,h=(4,6.5)):
    for i,(o,r) in enumerate(ps):
        end=o.location.copy(); rz=o.rotation_euler[2]; f1=30+int(r.random()*58); f0=f1-58-int(r.random()*14); H=r.uniform(*h)
        for k in range(9):
            t=k/8; f=f0+(f1-f0)*t; sw=.28*(1-t)*math.sin(t*9+i); o.location=(end.x+sw+.5*(1-t),end.y+.2*(1-t)*math.cos(t*7+i),end.z+H*(1-t)); o.rotation_euler=((1-t)*3.2*math.sin(t*8+i),(1-t)*2.6*math.cos(t*6+i),rz+(1-t)*4)
            o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_euler',frame=f)
def world(e):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; n=nt.nodes.new('ShaderNodeTexEnvironment'); n.image=bpy.data.images.load(T+'comfy_cafe.hdr'); nt.links.new(n.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=e
def thali(loc,n=10):
    lathe('pl',[(0,.03),(.80,.03),(.88,.05),(.93,.16),(.955,.165),(.92,.03),(.8,.0),(0,.0)],loc,brass)
    me=boondi('ld',['#e07a0a','#f79a16','#ffb52e']); pis=isl_mat('pis',['#86a63c','#5f8427'],.6)
    pos=[(0,0,0)]+[(.47*math.cos(math.radians(60*i+12)),.47*math.sin(math.radians(60*i+12)),0) for i in range(6)]+[(.02,.27,1),(.25,-.13,1),(-.23,-.13,1)]
    for i,(x,y,k) in enumerate(pos[:n]):
        inst(me,(loc[0]+x,loc[1]+y,loc[2]+.25+k*.36),(i,i*2,i*.7))
        if k:
            for q in range(4): b=box('p',.055,.016,.018,(loc[0]+x+.03*q-.045,loc[1]+y-.03+.03*(q%2),loc[2]+.25+.36+.222),pis,.004,2); b.rotation_euler=(0,.2*q-.2,q*1.1)
if MODE in('shop','shoptall'):
    wide=MODE=='shop'; world(.16); c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'; c.denoising_use_gpu=True; c.sample_clamp_direct=12; c.sample_clamp_indirect=2; c.adaptive_threshold=.01; S.view_settings.exposure=.35; S.view_settings.look='AgX - Medium High Contrast'
    PM=[mat('p1','#ff9500',.55,Subsurface_Weight=.2),mat('p2','#ffc21a',.55,Subsurface_Weight=.2)]
    mg=mithai_shop(*((-.4,8.5) if wide else (-5,6)))
    scr=emit_seq('scr',[('s_rating.png',0),('s_rated.png',58),('s_tags.png',74)],1.08)
    acrylic=clear('ac2',1.12); x=1.0 if wide else -.5
    standee((x,.6,0),-6); p=phone(scr)
    thali((x+2.62,-.15,0))
    if not wide: bell((x-.75,-1.2,0))
    lie=(x+1.2,-1.05,.05); up=(x+1.36,-.55,1.06)
    ease(p,'location',[(6,lie),(50,up)]); ease(p,'rotation_euler',[(6,(math.radians(-90),0,math.radians(-24))),(50,(math.radians(-6),math.radians(3),math.radians(-10)))])
    big=[marigold('Mo',OR,.17,230),marigold('My',YE,.17,230)]
    # a garland laid along the counter in front of the stand
    if wide:
        c0=[(x-1.55+t*.05,-.55-.62*math.sin(math.pi*t/62)**.8,.115) for t in range(63)]; strand(c0,big,sc=.74,seed=4)
    for gx,gy,l in (((5.15,3.2,3.9),(4.35,4.0,3.1),(-.1,4.3,2.2)) if wide else ((3.4,3.2,3.9),(2.8,4.0,3.0),(-3.4,3.6,3.4))):
        r_=bpy.data.objects.new('sw',None); S.collection.objects.link(r_); r_.location=(gx,gy,5.6); strand([(0,0,0),(0,0,-l)],mg,parent=r_)
        for f in range(1,97,8): r_.rotation_euler[1]=.035*math.sin(f/14+gx); r_.keyframe_insert('rotation_euler',frame=f)
    falling(petals(26,x-1.6,x+3.6))
    area('key',(-3.2,-7,6.5),(x+.9,.3,1),2.6,1150,(1,.94,.85)); area('rim',(x+4.5,3.4,4.6),(x+1.6,0,.6),1.6,520,(1,.72,.42)); area('rl',(-4.5,3.5,4.5),(x-.5,.5,.8),1.6,170,(1,.78,.5)); area('wallwash',(-4.6,2.5,5.6),(-4.2,6,2.2),1.5,150,(1,.80,.5))
    if wide:
        co,t=cam((.1,-11.6,2.6),(.62,.4,1.27),55,2.6,(x+.6,-.1,1.2)); ease(co,'location',[(1,(-1.9,-12.6,3.4)),(80,(.1,-11.6,2.5))])
    else:
        co,t=cam((0,-11.6,2.75),(.45,.4,1.02),84,3.4,(x+.6,-.1,1.2)); ease(co,'location',[(1,(-1.6,-12.4,3.6)),(80,(0.1,-11.6,2.7))])
    if F0 is None: S.frame_set(int(os.environ.get('FR','90')))

if MODE=='shopback':
    world(.18); S.view_settings.exposure=.45; S.view_settings.look='AgX - Medium High Contrast'; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'; c.denoising_use_gpu=True; c.sample_clamp_direct=12; c.sample_clamp_indirect=2; c.adaptive_threshold=.01
    PM=[mat('p1','#ff9500',.55,Subsurface_Weight=.2),mat('p2','#ffc21a',.55,Subsurface_Weight=.2)]
    mg=mithai_shop(-6,6.5,shelf_z=(1.75,3.35)); scr=emit_seq('scr',[('s_wallet4.png',0),('s_wallet5.png',46)],1.08); p=phone(scr); p.scale=(1.42,)*3
    ease(p,'location',[(1,(-1.5,-1.0,1.10)),(34,(-1.36,-.7,1.28))]); ease(p,'rotation_euler',[(1,(math.radians(-10),math.radians(-8),math.radians(38))),(34,(math.radians(-5),math.radians(-2),math.radians(12)))])
    red=mat('bxm','#8e1b22',.38); inn=mat('bxi','#f7ecd2',.7); gol=mat('rb','#e6ab2c',.25,.85); X,Y=1.02,.5; W2,D2,H2=2.3,1.75,.62
    for sx,sy,ox,oy in ((W2,.05,0,-D2/2),(W2,.05,0,D2/2),(.05,D2,-W2/2,0),(.05,D2,W2/2,0)): box('sd',sx,sy,H2,(X+ox,Y+oy,H2/2),red,.012)
    box('bt',W2-.04,D2-.04,.05,(X,Y,.03),inn,0); box('bd',W2+.008,.012,.05,(X,Y-D2/2-.026,.09),gol,.003); box('bd',W2+.008,.012,.05,(X,Y-D2/2-.026,.46),gol,.003)
    e=bpy.data.objects.new('hinge',None); S.collection.objects.link(e); e.location=(X,Y+D2/2+.02,H2+.02)
    pa=[box('lid',W2+.12,D2+.12,.05,(0,-D2/2-.01,.02),red,.015),box('lin',W2-.06,D2-.06,.01,(0,-D2/2-.01,-.012),inn,0),box('ll',W2+.12,.05,.24,(0,-D2-.05,-.09),red,.012),box('ll',.05,D2+.1,.24,(-W2/2-.05,-D2/2,-.09),red,.012),box('ll',.05,D2+.1,.24,(W2/2+.05,-D2/2,-.09),red,.012),
        box('r1',.2,D2+.14,.012,(0,-D2/2,.052),gol,.004),box('r2',W2+.14,.2,.012,(0,-D2/2,.05),gol,.004),box('r3',.2,.012,.24,(0,-D2-.083,-.09),gol,.004)]
    for sg in (-1,1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.2,minor_radius=.055,major_segments=48,minor_segments=16,location=(sg*.2,-D2/2,.15)); o=bpy.context.object; o.scale=(1,.62,.55); o.rotation_euler=(math.pi/2*.55,0,sg*.5); o.data.materials.append(gol); smooth(o); pa.append(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(0,-D2/2,.13)); o=bpy.context.object; o.data.materials.append(gol); smooth(o); pa.append(o)
    tl=text('lt','Sharma Sweets',.3,mat('ltm','#8e1b22',.4),(0,-D2/2,-.022),.004); tl.data.font=bpy.data.fonts.load('D:/New folder/frontend/src/fonts/aneklatin-800.ttf'); tl.rotation_euler=(math.pi,0,0); pa.append(tl)
    for o in pa: o.parent=e
    ease(e,'rotation_euler',[(48,(0,0,0)),(64,(math.radians(-118),0,0)),(70,(math.radians(-108),0,0))])
    me=boondi('ld',['#e07a0a','#f79a16','#ffb52e'],.262,520,.029); pis=isl_mat('pis',['#86a63c','#5f8427'],.6)
    for i in range(4):
        for j in range(3):
            q_=(X-.80+i*.533,Y-.545+j*.545,.42); inst(me,q_,(i,j*2,i*.7+j))
            for q in range(3): b=box('p',.055,.016,.018,(q_[0]+.03*q-.03,q_[1]-.02+.03*(q%2),q_[2]+.262),pis,.004,2); b.rotation_euler=(0,.2*q-.2,q*1.1)
    big=[marigold('Mo',OR,.17,230),marigold('My',YE,.17,230)]
    for i,(x_,y_,s_) in enumerate(((2.05,-1.25,1.05),(2.4,-.95,.85),(1.72,-1.45,.7),(-.35,-1.35,.9))): inst(big[i%2],(x_,y_,.13*s_),(i,i*2,i),s_)
    falling(petals(16,-2.2,2.8,y=(-1.7,-.7)))
    area('key',(-3.4,-7,6.5),(.6,.2,.7),2.6,1050,(1,.94,.85)); area('rim',(5.2,3.4,4.6),(1,.2,.7),1.6,460,(1,.72,.42)); area('rl',(-4.8,3.4,4.4),(-1.2,-.4,1),1.6,230,(1,.78,.5))
    co,t=cam((-.5,-8.6,3.6),(.3,.1,1.22),54,2.6,(.2,-.5,.9)); ease(co,'location',[(1,(-2.0,-9.4,3.2)),(72,(-.1,-8.4,3.6))])
    if F0 is None: S.frame_set(int(os.environ.get('FR','72')))

if MODE in('found','foundwide'):
    c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'; c.denoising_use_gpu=True; c.sample_clamp_direct=12; c.sample_clamp_indirect=3; S.view_settings.look='AgX - Medium High Contrast'
    mg=[marigold('mo',OR,.17,90),marigold('my',YE,.17,90)]
    # marigolds along the awning, and bulbs that come on with the shop
    n=5; pts=[]
    for i in range(n*14+1): u=i/14; pts.append((-1.8+3.6*i/(n*14),-.86,1.22-.17*math.sin(math.pi*(u%1))))
    strand(pts,mg,sc=.42,seed=3)
    for x_ in (-1.8,-.6,.6,1.8): strand([(x_,-.88,1.22),(x_,-.88,.72)],mg,sc=.42,seed=int(x_*10)+30)
    bl=lamp('bulbs','#ffc46a',.05,45,41,47)
    for s_ in range(2):
        for i in range(34):
            x_=-3.0+5.95*i/33; z_=2.02-.36*math.sin(math.pi*((i%17)/16)) if s_==0 else 3.22-.16*math.sin(math.pi*((i%8.5)/8.5))
            if s_ and abs(x_)>1.8: continue
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.03,location=(x_,-1.45 if s_==0 else -.02,z_)); bpy.context.object.data.materials.append(bl)
    dimw=[glow('dw1','#ffb765',.9),glow('dw2','#ffd9a0',.55)]
    rnd=random.Random(9)
    for o in list(S.objects):
        if o.name.startswith('uw') and o.data.materials and o.data.materials[0].name.startswith('dim') and rnd.random()<.28: o.data.materials[0]=rnd.choice(dimw)
