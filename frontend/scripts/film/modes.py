def ease(o,path,kf):
    for f,v in kf: setattr(o,path,v); o.keyframe_insert(path,frame=f)
S.view_settings.exposure=.5
if MODE in('hero','herotall'):
    wide=MODE=='hero'
    room('#dcebe3'); lf=light()
    scr=emit_seq('scr',[('s_rating.png',0),('s_rated.png',58),('s_tags.png',74)],1.0)
    x=1.35 if wide else -.55
    standee((x,.75,0),-6); p=phone(scr); laddoos((x+2.75,1.15,0),10); chai((x+2.55,-.5,0))
    if not wide: bell((x-.62,-1.25,0))
    lie=(x+1.35,-1.05,.05); up=(x+1.42,-.55,1.10)
    ease(p,'location',[(6,lie),(50,up)]); ease(p,'rotation_euler',[(6,(math.radians(-90),0,math.radians(-24))),(50,(math.radians(-6),math.radians(3),math.radians(-12)))])
    if wide:
        co,t=cam((-.1,-11.6,2.55),(.92,.4,1.24),58,3.6,(x+.6,-.1,1.2)); ease(co,'location',[(1,(-2.0,-12.6,3.5)),(80,(.15,-11.6,2.55))])
    else:
        co,t=cam((0,-11.6,2.75),(.45,.4,1.02),84,4.5,(x+.6,-.1,1.2)); ease(co,'location',[(1,(-1.6,-12.4,3.6)),(80,(0.1,-11.6,2.7))])
    for i,o in enumerate(lf):
        z=o.rotation_euler[2]
        for f in range(1,97,16): o.rotation_euler[2]=z+.10*math.sin(f/15+i); o.keyframe_insert('rotation_euler',frame=f)
    if F0 is None: S.frame_set(int(os.environ.get('FR','90')))
def star_mesh(n,r,d,m,loc):
    pts=[]
    for i in range(10): a=math.pi/2+i*math.pi/5; q=r if i%2==0 else r*.46; pts.append((q*math.cos(a),0,q*math.sin(a)))
    me=bpy.data.meshes.new(n); me.from_pydata(pts,[],[list(range(10))[::-1]]); me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); o.location=loc; me.materials.append(m)
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=d; s.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=r*.09; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=math.radians(40); smooth(o); o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def text(n,s,size,m,loc,ex=.01):
    c=bpy.data.curves.new(n,'FONT'); c.body=s; c.size=size; c.extrude=ex; c.align_x='CENTER'; c.align_y='CENTER'
    try: c.font=bpy.data.fonts.load('C:/Windows/Fonts/seguisb.ttf')
    except Exception: pass
    o=bpy.data.objects.new(n,c); S.collection.objects.link(o); o.location=loc; o.rotation_euler[0]=math.pi/2; c.materials.append(m); return o
def lamp(name,col,e0,e1,f0,f1):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin('#3a3a34' if e0<.5 else col); b.inputs['Emission Color'].default_value=lin(col); i=b.inputs['Emission Strength']; i.default_value=e0; i.keyframe_insert('default_value',frame=f0); i.default_value=e1; i.keyframe_insert('default_value',frame=f1); return m
if MODE in('found','foundwide'):
    import random; random.seed(11)
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=lin('#4a7f86'); bg.inputs[1].default_value=.17
    nt=w.node_tree; b2=nt.nodes.new('ShaderNodeBackground'); b2.inputs[0].default_value=lin('#05281b'); b2.inputs[1].default_value=.8; lp=nt.nodes.new('ShaderNodeLightPath'); mxs=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'],mxs.inputs[0]); nt.links.new(bg.outputs[0],mxs.inputs[1]); nt.links.new(b2.outputs[0],mxs.inputs[2]); nt.links.new(mxs.outputs[0],nt.nodes['World Output'].inputs[0])
    s=bpy.data.lights.new('sun','SUN'); s.energy=.42; s.angle=math.radians(4); s.color=(.62,.86,1); so=bpy.data.objects.new('sun',s); S.collection.objects.link(so); so.rotation_euler=Vector((.8,.62,-.36)).to_track_quat('-Z','Y').to_euler()
    ground=mat('gr','#2c5743',.9); road=mat('road','#3a4442',.22); park=mat('park','#2f6b48',.95); walk=mat('walk','#7d8f86',.38)
    box('gnd',60,60,.4,(0,0,-.2),ground,0)
    for x in (-9.2,9.2): box('rd',1.5,60,.03,(x,0,.01),road,.01)
    box('rd',60,2.0,.034,(0,-2.6,.01),road,.01); box('rd',60,1.4,.034,(0,7.4,.01),road,.01)
    box('wk',16.2,6.6,.09,(0,2.4,.03),walk,.03); box('pk',12,6,.06,(17,2.2,.02),park,.05); box('pk',12,6,.06,(-17,2.2,.02),park,.05); box('pk',60,7,.05,(0,-8,.01),park,.05)
    pal=['#4f7a78','#7c6f5c','#43686b','#7f5b4c','#5d7a5c']
    warm=lamp('warm','#ff9a2e',0,1.5,40,46); dim=mat('dim','#33413c',.3); frame=mat('fr','#59665f',.6)
    def shop(x,y,w,h,d=2.6,main=False,col=None):
        wall=mat('wl',col or random.choice(pal),.75); y0=y-d/2
        box('b',w,d,h,(x,y,h/2+.05),wall,.05); box('rf',w+.12,d+.12,.12,(x,y,h+.1),wall,.03)
        gl=warm if main else dim
        box('win',w*.56,.05,.95,(x-w*.13,y0-.012,.68),gl,.01); box('door',w*.2,.05,1.15,(x+w*.32,y0-.012,.62),gl,.01)
        if main:
            for k in (-.33,0,.33): box('ml',.035,.05,.95,(x-w*.13+k*w*.56,y0-.03,.68),frame,.005)
            box('sh',w*.56,.06,.03,(x-w*.13,y0-.03,.72),frame,.005)
            for k in range(9): lathe('jar',[(0,0),(.07,0),(.08,.12),(.05,.17),(0,.18)],(x-w*.13+(k-4)*.21,y0-.06,.735 if k%2 else .25),mat('jr',random.choice(['#c9731d','#e6b04a','#8e3b1d','#f2e3bd']),.5),20)
        if h>2.4:
            for k in (-1,0,1): box('uw',w*.17,.05,.5,(x+k*w*.29,y0-.012,2.35),warm if (main and k==0) else dim,.01)
        # striped awning
        n=9; a,b_=(mat('a1','#0b6b45',.6),mat('a2','#f7f7f2',.6)) if main else (mat('a1','#5b7670',.8),mat('a2','#97a59d',.8))
        for i in range(n):
            q=box('aw',w*1.0/n,.95,.05,(x-w/2+(i+.5)*w/n,y0-.42,1.42),a if i%2==0 else b_,.012); q.rotation_euler[0]=math.radians(24)
        if main:
            box('sg',w*.94,.1,.5,(x,y0-.07,1.93),mat('sg','#0f3d2c',.4),.03); text('tx','Sharma Sweets',.36,lamp('tl','#fff3d8',.6,3.2,40,46),(x,y0-.13,1.93))
            for k in (-.6,0,.6): box('bx',.34,.26,.2,(x+k,y0-.5,.2),mat('cr','#b98a52',.7),.02)
        else: box('sg',w*.94,.08,.4,(x,y0-.05,1.84),mat('sg2','#6d837a',.7),.02)
    shop(-6.6,1.6,2.5,2.2); shop(-3.7,1.6,2.7,3.1); shop(0,1.5,3.6,3.0,2.8,True,'#f3eee2'); shop(3.6,1.6,2.6,2.3); shop(6.4,1.6,2.4,3.2)
    for x,h in ((-6.9,2.6),(-4,3.4),(-1,2.5),(2,3.6),(4.7,2.7),(7,3.3)): shop(x,10.3,2.6,h)
    for x in (-14.5,-18,14.5,18): shop(x,8+random.random(),3.2,2.4+random.random())
    leaf=[mat('lf',c_,.8) for c_ in ('#3f7a52','#57935f','#2f6646')]; trunk=mat('tk','#6b4a33',.9)
    def tree(x,y,r):
        lathe('tr',[(.07,0),(.05,.6)],(x,y,0),trunk,16)
        for dx,dz,q in ((0,.95,1),(.22,.8,.7),(-.2,.84,.72)):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r*q,location=(x+dx*r*2,y,dz)); o=bpy.context.object; tx=bpy.data.textures.new('c','CLOUDS'); tx.noise_scale=.18; d=o.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=.22; o.data.materials.append(leaf[int(random.random()*3)]); smooth(o)
    for x in (-7.8,-5.1,-2.25,2.2,5.0,7.75): tree(x,-1.25,.34)
    for i in range(16): tree(-20+i*2.6+random.random(),-6.2-random.random()*3,.42+random.random()*.2)
    for i in range(6): tree(12.5+random.random()*8,random.random()*4,.5); tree(-12.5-random.random()*8,random.random()*4,.5)
    # street lamps glow with the shop
    for x in (-3.0,2.95):
        lathe('lp',[(.035,0),(.03,2.0)],(x,-1.45,0),frame,16); bpy.ops.mesh.primitive_uv_sphere_add(radius=.13,location=(x,-1.45,2.05)); bpy.context.object.data.materials.append(lamp('lb','#ffc56e',.1,26,42,48)); smooth(bpy.context.object)
    for loc,e in (((0,-1.4,1.1),42),((0,-2.6,.5),60)):
        L=bpy.data.lights.new('wl','AREA'); L.size=2.6; L.color=(1,.70,.36); o=bpy.data.objects.new('wl',L); S.collection.objects.link(o); o.location=loc; L.energy=0; L.keyframe_insert('energy',frame=40); L.energy=e; L.keyframe_insert('energy',frame=46)
        o.rotation_euler=(math.radians(20),0,0)
    # pin
    green=mat('pin','#0a7a4c',.16,Coat_Weight=1,Coat_Roughness=.05); white=mat('pw','#ffffff',.25)
    R=.98; prof=[(0,0)]
    for i in range(1,15): t=i/14; prof.append((R*.94*math.sin(t*math.pi/2)**1.25*(.35+.65*t)**.35, 2.05*t**1.12))
    for i in range(1,25): a=i/24*math.pi/2; prof.append((R*.94*math.cos(a)+0*R,2.05+R*math.sin(a)))
    pr_=bpy.data.objects.new('pin',None); S.collection.objects.link(pr_); pb=lathe('pn',prof,(0,0,0),green,128); pb.parent=pr_
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.41,depth=.96,location=(0,-.475,2.1),rotation=(math.pi/2,0,0)); ey=bpy.context.object; bv=ey.modifiers.new('b','BEVEL'); bv.width=.03; bv.segments=5; bv.limit_method='ANGLE'; ey.data.materials.append(white); smooth(ey); ey.modifiers.new('w','WEIGHTED_NORMAL'); ey.parent=pr_
    base=(0,1.2,3.25)
    ease(pr_,'location',[(1,(0,1.2,12)),(26,(0,1.2,12)),(39,base),(45,(0,1.2,3.95)),(51,base),(55,(0,1.2,3.42)),(59,base)])
    ease(pr_,'rotation_euler',[(26,(0,0,-2.2)),(51,(0,0,0))])
    gold=mat('gold','#ff9d00',.3,.35,Coat_Weight=.6,Emission_Color=lin('#ff8c00'),Emission_Strength=.42)
    kl=bpy.data.lights.new('kl','AREA'); kl.size=5; kl.energy=620; kl.color=(1,.95,.88); ko=bpy.data.objects.new('kl',kl); S.collection.objects.link(ko); ko.location=(-4,-9,9); ko.rotation_euler=(Vector((0,1,5))-ko.location).to_track_quat('-Z','Y').to_euler()
    for i in range(5):
        x=(i-2)*.78; z=7.05-.09*abs(i-2)**2; o=star_mesh('st',.36,.15,gold,(x,.6,z)); f=54+i*4
        ease(o,'scale',[(f,(.001,)*3),(f+7,(1.18,)*3),(f+11,(1,1,1))]); ease(o,'rotation_euler',[(f,(0,0,-2.4)),(f+11,(0,0,0))])
    co,t=cam((-2.6,-15.5,9.2),(0,1.2,3.25),46,1.3,(0,.4,2.4)); ease(co,'location',[(1,(-6.2,-17.5,10.8)),(84,(-1.6,-15.6,7.2))]); S.view_settings.exposure=.62
    if MODE=='foundwide': t.location=(-3.3,1.2,3.75); co.data.lens=33
    if F0 is None: S.frame_set(int(os.environ.get('FR','84')))
if MODE=='back':
    room('#f0dfc0'); lf=light(); 
    scr=emit_seq('scr',[('s_wallet4.png',0),('s_wallet5.png',46)],1.3); p=phone(scr); p.scale=(1.5,)*3
    ease(p,'location',[(1,(-1.4,-1.0,1.12)),(34,(-1.28,-.7,1.32))]); ease(p,'rotation_euler',[(1,(math.radians(-10),math.radians(-8),math.radians(38))),(34,(math.radians(-5),math.radians(-3),math.radians(13)))])
    # sweet box with a hinged lid and a ribbon
    red=mat('bxm','#0f5a3c',.42); inn=mat('bxi','#f4ead2',.7); gol=mat('rb','#e0a92e',.28,.7); X,Y=1.05,.55; W2,D2,H2=2.3,1.75,.62
    for sx,sy,ox,oy in ((W2,.05,0,-D2/2),(W2,.05,0,D2/2),(.05,D2,-W2/2,0),(.05,D2,W2/2,0)): box('sd',sx,sy,H2,(X+ox,Y+oy,H2/2),red,.012)
    box('bt',W2-.04,D2-.04,.05,(X,Y,.03),inn,0); box('rbf',.2,.012,H2-.02,(X,Y-D2/2-.03,H2/2),gol,.004)
    e=bpy.data.objects.new('hinge',None); S.collection.objects.link(e); e.location=(X,Y+D2/2+.02,H2+.02)
    ld=box('lid',W2+.12,D2+.12,.05,(0,-D2/2-.01,.02),red,.015); li=box('lin',W2-.06,D2-.06,.01,(0,-D2/2-.01,-.012),inn,0); li.parent=e; ls=[box('ll',W2+.12,.05,.24,(0,-D2-.05,-.09),red,.012),box('ll',.05,D2+.1,.24,(-W2/2-.05,-D2/2,-.09),red,.012),box('ll',.05,D2+.1,.24,(W2/2+.05,-D2/2,-.09),red,.012)]
    r1=box('r1',.2,D2+.14,.012,(0,-D2/2,.052),gol,.004); r2=box('r2',W2+.14,.2,.012,(0,-D2/2,.05),gol,.004); r3=box('r3',.2,.012,.24,(0,-D2-.083,-.09),gol,.004)
    bow=[]
    for sg in (-1,1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.2,minor_radius=.055,major_segments=48,minor_segments=16,location=(sg*.2,-D2/2,.15)); o=bpy.context.object; o.scale=(1,.62,.55); o.rotation_euler=(math.pi/2*.55,0,sg*.5); o.data.materials.append(gol); smooth(o); bow.append(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(0,-D2/2,.13)); o=bpy.context.object; o.data.materials.append(gol); smooth(o); bow.append(o)
    for o in [ld,r1,r2,r3]+ls+bow: o.parent=e
    ease(e,'rotation_euler',[(48,(0,0,0)),(64,(math.radians(-118),0,0)),(70,(math.radians(-108),0,0))])
    # laddoos in rows inside the box
    m=mat('ld','#e08a1c',.42,Subsurface_Weight=.25); nt=m.node_tree; v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=26; cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=lin('#f4aa30'); cr.color_ramp.elements[1].color=lin('#b85c10'); nt.links.new(v.outputs['Distance'],cr.inputs[0]); nt.links.new(cr.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    tx=bpy.data.textures.new('v','VORONOI'); tx.noise_scale=.075; tx.noise_intensity=1.1
    for i in range(4):
        for j in range(3):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=.262,location=(X-.80+i*.533,Y-.545+j*.545,.40)); o=bpy.context.object; o.rotation_euler=(i,j*2,i*.7+j); d=o.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=-.045; d.mid_level=.3; o.data.materials.append(m); smooth(o)
    chai((2.05,-1.35,0))
    co,t=cam((-.5,-8.6,3.6),(.38,.1,1.14),56,3.2,(-.2,-.6,.9)); ease(co,'location',[(1,(-2.0,-9.4,3.2)),(72,(-.1,-8.3,3.75))]); S.view_settings.exposure=.62
    if F0 is None: S.frame_set(int(os.environ.get('FR','72')))
