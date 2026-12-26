import bpy, math, sys, os
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]
MODE,OUT,W,H,SPP=A[0],A[1],int(A[2]),int(A[3]),int(A[4]); F0,F1=(int(A[5]),int(A[6])) if len(A)>6 else (None,None)
T='D:/tmp/render/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='OPTIX'; pr.get_devices()
for d in pr.devices: d.use=(d.type=='OPTIX')
c=S.cycles; c.device='GPU'; c.samples=SPP; c.use_denoising=True; c.denoiser='OPTIX'; c.use_adaptive_sampling=True; c.adaptive_threshold=0.02
c.max_bounces=10; c.transmission_bounces=10; c.transparent_max_bounces=10; c.caustics_refractive=False; c.caustics_reflective=False; c.sample_clamp_indirect=4
S.render.use_persistent_data=True
S.render.resolution_x=W; S.render.resolution_y=H; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy'
def lin(h):
    h=h.lstrip('#'); r=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in r]+[1]
def mat(name,col='#ffffff',rough=.5,metal=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def tex(m,name,sc=(1,1,1),tint=None,nor=.5,rot=0):
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=sc; mp.inputs['Rotation'].default_value=(0,0,rot); nt.links.new(tc.outputs['Object'],mp.inputs['Vector'])
    def im(k,cs):
        n=nt.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(T+f'{name}_{k}.jpg'); n.image.colorspace_settings.name=cs; n.projection='BOX'; n.projection_blend=.2; nt.links.new(mp.outputs[0],n.inputs[0]); return n
    d=im('Diffuse','sRGB'); o=d.outputs[0]
    if tint:
        mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; nt.links.new(o,mx.inputs[6]); mx.inputs[7].default_value=[*tint,1]; o=mx.outputs[2]
    nt.links.new(o,b.inputs['Base Color']); nt.links.new(im('Rough','Non-Color').outputs[0],b.inputs['Roughness'])
    n=nt.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value=nor; nt.links.new(im('nor_gl','Non-Color').outputs[0],n.inputs[1]); nt.links.new(n.outputs[0],b.inputs['Normal'])
def emit_seq(name,imgs,strength=1.0):
    """imgs: [(file, start_frame)] crossfaded"""
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); g=nt.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.04; ms=nt.nodes.new('ShaderNodeMixShader'); lw=nt.nodes.new('ShaderNodeFresnel'); lw.inputs[0].default_value=1.35
    prev=None
    for f,st in imgs:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(T+f); t.extension='EXTEND'
        if prev is None: prev=t.outputs[0]
        else:
            mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; nt.links.new(prev,mx.inputs[6]); nt.links.new(t.outputs[0],mx.inputs[7]); mx.inputs[0].default_value=0; mx.inputs[0].keyframe_insert('default_value',frame=st); mx.inputs[0].default_value=1; mx.inputs[0].keyframe_insert('default_value',frame=st+4); prev=mx.outputs[2]
    nt.links.new(prev,e.inputs[0]); e.inputs[1].default_value=strength; nt.links.new(lw.outputs[0],ms.inputs[0]); nt.links.new(e.outputs[0],ms.inputs[1]); nt.links.new(g.outputs[0],ms.inputs[2]); nt.links.new(ms.outputs[0],out.inputs[0]); return m
def img_mat(name,f,rough=.35):
    m=mat(name,rough=rough); t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(T+f); m.node_tree.links.new(t.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); return m
def smooth(o):
    for p in o.data.polygons: p.use_smooth=True
def box(n,sx,sy,sz,loc,m,bev=.02,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=n; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.harden_normals=False; smooth(o)
        w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=True
    o.data.materials.append(m); return o
def lathe(n,pts,loc,m,seg=96,ribs=0,ribamp=0,rib_z=(0,0)):
    vs=[];fs=[]
    for r,z in pts:
        for i in range(seg):
            a=2*math.pi*i/seg; rr=r
            if ribs and rib_z[0]<z<rib_z[1] : rr=r*(1-ribamp*(0.5-0.5*math.cos(ribs*a)))
            vs.append((rr*math.cos(a),rr*math.sin(a),z))
    for k in range(len(pts)-1):
        for i in range(seg): j=(i+1)%seg; fs.append((k*seg+i,k*seg+j,(k+1)*seg+j,(k+1)*seg+i))
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); o.location=loc; me.materials.append(m); smooth(o); return o
def rrect_plane(n,w,h,r,m,loc=(0,0,0)):
    pts=[]; N=14
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(N+1): a=math.radians(a0+90*i/N); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    me=bpy.data.meshes.new(n); me.from_pydata([(x,0,y) for x,y in pts],[],[list(range(len(pts)))[::-1]]); uv=me.uv_layers.new()
    for l in me.loops: x,y=pts[l.vertex_index]; uv.data[l.index].uv=((x+w/2)/w,(y+h/2)/h)
    me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); o.location=loc; me.materials.append(m); return o
def rslab(n,w,h,d,r,m,bev=.018):
    o=rrect_plane(n,w,h,r,m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=d; s.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; b.limit_method='ANGLE'; b.angle_limit=math.radians(50); smooth(o); w_=o.modifiers.new('w','WEIGHTED_NORMAL'); return o
glass=mat('glass','#ffffff',.0,Transmission_Weight=1,IOR=1.47)
acrylic=mat('acrylic','#fbfffd',.02,Transmission_Weight=1,IOR=1.45)
def clear(name,fres=1.45,tint=(1,1,1,1)):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); t=nt.nodes.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=tint; g=nt.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.1; f=nt.nodes.new('ShaderNodeFresnel'); f.inputs[0].default_value=fres; x=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(f.outputs[0],x.inputs[0]); nt.links.new(t.outputs[0],x.inputs[1]); nt.links.new(g.outputs[0],x.inputs[2]); nt.links.new(x.outputs[0],o.inputs[0]); return m
def shadowless(m,tint=(.93,.95,.93,1)):
    nt=m.node_tree; o=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; src=o.inputs[0].links[0].from_socket; lp=nt.nodes.new('ShaderNodeLightPath'); t=nt.nodes.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=tint; x=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Shadow Ray'],x.inputs[0]); nt.links.new(src,x.inputs[1]); nt.links.new(t.outputs[0],x.inputs[2]); nt.links.new(x.outputs[0],o.inputs[0])
shadowless(glass)
acrylic=clear('acrylic',1.3)
brass=mat('brass','#c9963f',.22,1)
dark=mat('dark','#0a0b0b',.25)
titan=mat('ti','#5d6461',.28,1)
walnut=mat('walnut'); tex(walnut,'walnut_veneer',(.16,.16,.16),(.80,.74,.70),.4)
oak=mat('oak'); tex(oak,'oak_veneer_01',(.3,.3,.3),None,.5)
def phone(screen):
    r=bpy.data.objects.new('phone',None); S.collection.objects.link(r)
    body=rslab('body',.76,1.6,.085,.125,titan); face=rslab('face',.735,1.575,.09,.115,dark,.008); scr=rrect_plane('scr',.70,1.5147,.10,screen,(0,-.0465,0)); isl=rrect_plane('isl',.17,.048,.0239,dark,(0,-.0472,.70))
    for o in (body,face,scr,isl): o.parent=r
    for z in (.32,.12): b=box('btn',.012,.034,.17,(.385,0,z),titan,.005); b.parent=r
    return r
def standee(loc,rz=0,card='card.png'):
    r=bpy.data.objects.new('st',None); S.collection.objects.link(r)
    base=box('base',1.75,.72,.2,(0,0,.1),oak,.03); w,h=1.48,2.1; tilt=math.radians(-7)
    ph=bpy.data.objects.new('ph',None); S.collection.objects.link(ph); ph.location=(0,0,.14); ph.rotation_euler[0]=tilt; ph.parent=r
    c=rrect_plane('card',w,h,.03,img_mat('card',card,.4),(0,0,h/2+.02)); back=rrect_plane('cb',w,h,.03,mat('w','#f4f4f2',.6),(0,.012,h/2+.02)); back.rotation_euler[2]=math.pi
    ac=rslab('ac',w+.1,h+.1,.05,.06,acrylic,.012); ac.location=(0,-.032,h/2+.03)
    for o in (c,back,ac): o.parent=ph
    base.parent=r; r.location=loc; r.rotation_euler[2]=math.radians(rz); return r
def bell(loc):
    lathe('bb',[(0,.0),(.5,.0),(.52,.03),(.52,.07),(.49,.1),(0,.1)],loc,mat('bk','#17211c',.35)); 
    lathe('bd',[(.45,.13),(.455,.16),(.44,.26),(.39,.37),(.30,.455),(.18,.505),(.06,.52),(0,.52)],loc,brass); lathe('bs',[(.035,.5),(.035,.6),(.075,.61),(.085,.64),(.07,.67),(0,.68)],loc,brass)
def chai(loc):
    lathe('g',[(0,.0),(.24,.0),(.26,.02),(.275,.1),(.30,.42),(.335,.62),(.36,.9),(.352,.915),(.335,.9),(.312,.62),(.275,.42),(.25,.12),(.22,.09),(0,.085)],loc,glass,120,12,.07,(.08,.6))
    tea=mat('tea','#c98a52',.15,Subsurface_Weight=.5); tea.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(.3,.12,.05)
    lathe('t',[(0,.092),(.218,.095),(.244,.125),(.268,.42),(.304,.62),(.318,.74),(.31,.752),(0,.748)],loc,tea,120,12,.07,(.1,.6))
def laddoos(loc,n=7):
    lathe('pl',[(0,.03),(.78,.03),(.86,.06),(.95,.12),(.97,.115),(.88,.04),(.8,.0),(0,.0)],loc,mat('steel','#c4c9c7',.18,1))
    m=mat('ld','#e08a1c',.42,Subsurface_Weight=.25); nt=m.node_tree
    v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=26; cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=lin('#f0a22c'); cr.color_ramp.elements[1].color=lin('#b85c10'); nt.links.new(v.outputs['Distance'],cr.inputs[0]); nt.links.new(cr.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    tx=bpy.data.textures.new('v','VORONOI'); tx.noise_scale=.075; tx.noise_intensity=1.1
    pos=[(.0,.0,0)]+[(.46*math.cos(math.radians(60*i+12)),.46*math.sin(math.radians(60*i+12)),0) for i in range(6)]+[(.02,.27,1),(.25,-.13,1),(-.23,-.13,1)]
    pis=mat('pis','#7d9a3c',.6)
    for i,(x,y,k) in enumerate(pos[:n]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=.225,location=(loc[0]+x,loc[1]+y,loc[2]+.25+k*.355)); o=bpy.context.object; o.rotation_euler=(i,i*2,i*.7); d=o.modifiers.new('d','DISPLACE'); d.texture=tx; d.strength=-.045; d.mid_level=.3; o.data.materials.append(m); smooth(o)
        if k:
            for q in range(3): b=box('p',.05,.018,.02,(loc[0]+x+.03*q-.03,loc[1]+y+.02*(q%2),loc[2]+.25+.355+.213),pis,.004,2); b.rotation_euler=(0,.2*q,q*1.1)
def room(wall='#dfeae4'):
    box('counter',40,5.2,.5,(0,.6,-.25),walnut,.05)
    wm=mat('wall'); b=wm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(wall); b.inputs['Roughness'].default_value=.85; n=wm.node_tree.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=14; n.inputs['Detail'].default_value=8; bp=wm.node_tree.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.05; wm.node_tree.links.new(n.outputs[0],bp.inputs['Height']); wm.node_tree.links.new(bp.outputs[0],b.inputs['Normal']); box('wall',60,.2,30,(0,7,6),wm,0)
def light(gobo=True,key=15,world=.62):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(T+'photo_studio_loft_hall.hdr'); nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=world
    s=bpy.data.lights.new('sun','SUN'); s.energy=key*.38; s.angle=math.radians(1.6); s.color=(1,.925,.80); so=bpy.data.objects.new('sun',s); S.collection.objects.link(so); d=Vector((.62,.68,-.42)); so.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    f=bpy.data.lights.new('fill','AREA'); f.energy=620; f.size=7; f.color=(1,.98,.95); fo=bpy.data.objects.new('fill',f); S.collection.objects.link(fo); fo.location=(-3,-9,7); fo.rotation_euler=(Vector((2,0,1))-fo.location).to_track_quat('-Z','Y').to_euler()
    if gobo:
        g=mat('gobo','#222222',1); c0=Vector((2.2,2,1.6))-d.normalized()*16
        q=d.to_track_quat('-Z','Y')
        r=bpy.data.objects.new('gb',None); S.collection.objects.link(r); r.location=c0; r.rotation_euler=q.to_euler()
        def bar(sx,sy,x,y,rz=0):
            o=box('gb',sx,sy,.02,(x,y,0),g,0); o.parent=r; o.rotation_euler[2]=rz; return o
        for x in (-5.2,-1.75,1.75,5.2): bar(.22,14,x,0)
        for y in (-3.4,0,3.4): bar(14,.22,0,y)
        for a in (bar(30,20,0,16.8),bar(30,20,0,-16.8),bar(20,40,-15.3,0),bar(20,40,15.3,0)): pass
        import random; random.seed(4); lf=[]
        for i in range(70):
            bpy.ops.mesh.primitive_circle_add(vertices=14,radius=.5,fill_type='NGON'); o=bpy.context.object; o.scale=(.95,.24,1); o.location=(-4.6+random.random()*4.2,1.2+random.random()*4.4,.6); o.rotation_euler=(random.random()*.7,random.random()*.7,random.random()*6.3); o.data.materials.append(g); o.parent=r; lf.append(o)
        for o in S.objects:
            if o.parent==r: o.visible_glossy=False; o.visible_transmission=False; o.visible_camera=False
        return lf
    return []
def cam(loc,look,lens=60,f=5.6,focus=None,keys=None):
    cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); S.collection.objects.link(co); S.camera=co; cd.lens=lens; cd.dof.use_dof=True; cd.dof.aperture_fstop=f/10
    t=bpy.data.objects.new('look',None); S.collection.objects.link(t); t.location=look; co.location=loc; k=co.constraints.new('TRACK_TO'); k.target=t; k.track_axis='TRACK_NEGATIVE_Z'; k.up_axis='UP_Y'
    fo=bpy.data.objects.new('fo',None); S.collection.objects.link(fo); fo.location=focus or look; cd.dof.focus_object=fo; return co,t
exec(open('D:/tmp/render/modes.py').read())
exec(open('D:/tmp/render/modes2.py').read())
S.render.image_settings.file_format='PNG'
if F0 is None: S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
else: S.frame_start=F0; S.frame_end=F1; S.render.filepath=OUT; bpy.ops.render.render(animation=True)
