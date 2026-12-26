import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector
S='./lavoro/'; CARDS=S+'carte/'  # cartella di lavoro: carte, out/, f/cinzel.ttf
name, scale, spp = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
random.seed(4); np.random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; R=math.radians
def lin(h): 
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)+(1,)
def mat(n,col,rough=.5,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=lin(v) if isinstance(v,str) else v
    return m
brass=mat('ottone','#d8ac5c',.18,Metallic=1.0)
glass=mat('vetro','#ffffff',.0,Transmission_Weight=1.0,IOR=1.45)
def wax(c): return mat('cera'+c,c,.42,Subsurface_Weight=.25,Subsurface_Radius=(.02,.01,.006),Coat_Weight=.15)
def velvet(c,sheen):
    m=mat('velluto',c,.95,Sheen_Weight=1.0,Sheen_Roughness=.38,Sheen_Tint=sheen); nt=m.node_tree; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=260; b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.12; b.inputs['Distance'].default_value=.004; nt.links.new(n.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal']); return m
def mesh(n,v,f,m=None,smooth=True):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def lathe(n,prof,m,loc=(0,0,0),seg=96,rot=(0,0,0)):
    v=[];f=[];k=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for j in range(k-1): a=i*k+j;b=((i+1)%seg)*k+j; f.append((a,b,b+1,a+1))
    o=mesh(n,v,f,m); o.location=loc; o.rotation_euler=rot; return o
def smooth_prof(p,n=8):
    p=[np.array(x,float) for x in p]; out=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
        for t in np.linspace(0,1,n,endpoint=False): out.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    out.append(tuple(p[-1])); return [(max(0,r),z) for r,z in out]
def tex(m,path,uvname=None):
    nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); return t
def card(face,loc,rot,w=.7,bend=.0):
    h=w*1.72; r=.045*w; nx,ny=24,40; v=[];uv=[]
    # contorno arrotondato: griglia deformata
    for j in range(ny+1):
        for i in range(nx+1):
            x=(i/nx-.5)*w; y=(j/ny-.5)*h
            dx=max(0,abs(x)-(w/2-r)); dy=max(0,abs(y)-(h/2-r))
            if dx>0 and dy>0:
                d=math.hypot(dx,dy)
                if d>r: x=math.copysign(w/2-r+dx*r/d,x); y=math.copysign(h/2-r+dy*r/d,y)
            v.append((x,y,bend*((x/w)**2*4))); uv.append((.012+(x/w+.5)*.976,.012+(y/h+.5)*.976))
    f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    m=mat('carta'+face,'#ffffff',.42,Coat_Weight=.12); 
    tex(m,(CARDS+face+'.webp') if not face.startswith('/') else face)
    o=mesh('carta',v,f,m); u=o.data.uv_layers.new(); 
    for l in o.data.loops: u.data[l.index].uv=uv[l.vertex_index]
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.007; s.offset=-1
    o.location=loc; o.rotation_euler=rot; return o
def flame(x,y,z,s=1):
    m=bpy.data.materials.new('fiamma'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new
    o=N('ShaderNodeOutputMaterial'); e=N('ShaderNodeEmission'); tr=N('ShaderNodeBsdfTransparent'); mx=N('ShaderNodeMixShader'); lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.3; tc=N('ShaderNodeTexCoord'); sp=N('ShaderNodeSeparateXYZ'); cr=N('ShaderNodeValToRGB'); al=N('ShaderNodeValToRGB'); mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; iv=N('ShaderNodeMath'); iv.operation='SUBTRACT'; iv.inputs[0].default_value=1
    L(tc.outputs['Generated'],sp.inputs[0]); L(sp.outputs[2],cr.inputs[0]); L(sp.outputs[2],al.inputs[0])
    for r,st in ((cr,[(0,'#ff8a2a'),(.35,'#ffd98a'),(.6,'#fff1c8'),(1,'#ff9a3a')]),(al,[(0,'#303030'),(.3,'#ffffff'),(.75,'#ffffff'),(1,'#404040')])):
        el=r.color_ramp.elements; el[0].position,el[0].color=st[0][0],lin(st[0][1]); el[1].position,el[1].color=st[-1][0],lin(st[-1][1])
        for q,h in st[1:-1]: k=el.new(q); k.color=lin(h)
    e.inputs[1].default_value=5; L(cr.outputs[0],e.inputs[0]); L(lw.outputs['Facing'],iv.inputs[1]); L(iv.outputs[0],mu.inputs[0]); L(al.outputs[0],mu.inputs[1]); L(mu.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0])
    f=lathe('fiamma',[(a*s,b*s) for a,b in smooth_prof([(0,0),(.014,.012),(.021,.045),(.016,.09),(.007,.135),(0,.168)])],m,(x,y,z+.012*s),32); f.visible_shadow=False
    lathe('stoppino',[(.004*s,-.03*s),(.004*s,.03*s)],mat('nero','#1a0d0a',.9),(x,y,z),12)
    l=bpy.data.lights.new('l','POINT'); l.energy=2.2*s; l.color=(1,.55,.25); l.shadow_soft_size=.03; q=bpy.data.objects.new('l',l); q.location=(x,y,z+.1*s); sc.collection.objects.link(q)
def taper(x,y,z,h,c,r=.042,lit=True):
    lathe('candela',smooth_prof([(0,0),(r*1.06,0),(r*1.05,.01),(r*.95,h*.5),(r*.8,h-.03),(r*.62,h-.006),(r*.3,h-.012),(0,h-.016)],10),wax(c),(x,y,z),64)
    if lit: flame(x,y,z+h-.012)
def stick(x,y,z,h,k=1):
    p=[(0,0),(.20,0),(.205,.012),(.19,.03),(.10,.05),(.05,.075),(.035,.11),(.055,.14),(.03,.17),(.024,h*.45),(.045,h*.52),(.07,h*.57),(.045,h*.63),(.024,h*.68),(.026,h*.84),(.055,h*.89),(.095,h*.91),(.098,h*.925),(.05,h*.935),(.052,h),(.043,h),(.043,h*.95),(0,h*.95)]
    lathe('candeliere',[(a*k,b) for a,b in smooth_prof(p,6)],brass,(x,y,z))
def coupe(x,y,z,liquid,k=1):
    out=[(0,0),(.17,0),(.172,.006),(.10,.018),(.025,.04),(.014,.10),(.013,.25),(.03,.30),(.13,.335),(.205,.40),(.225,.48)]; inn=[(.219,.48),(.198,.402),(.125,.343),(.03,.314),(0,.312)]
    lathe('coppa',[(a*k,b*k) for a,b in smooth_prof(out,8)+smooth_prof(inn,8)],glass,(x,y,z))
    lathe('vino',[(a*k,b*k) for a,b in smooth_prof([(0,.3135),(.03,.3155),(.1245,.3445),(.1965,.404),(.2085,.435)],6)+[(0,.435)]],mat('liquido',liquid,.0,Transmission_Weight=1.0,IOR=1.34),(x,y,z))
def cyc(col,y=2.2,z0=0,rough=.85):
    # fondale continuo parete-piano
    prof=[(-9,z0),(y-1.0,z0)]+[(y-1.0+math.sin(a)*1.0,z0+1-math.cos(a)*1.0) for a in np.linspace(0,math.pi/2,24)]+[(y,z0+12)]
    v=[(x,yy,zz) for yy,zz in prof for x in (-14,14)]; f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]
    return mesh('fondale',v,f,mat('fondo',col,rough))
def cloth(m,fn,x0,x1,y0,y1,n=420):
    xs=np.linspace(x0,x1,n); ys=np.linspace(y0,y1,n); v=[(float(x),float(y),float(fn(x,y))) for y in ys for x in xs]
    f=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]; o=mesh('stoffa',v,f,m); return o
def sun(rot,e=5,ang=.6,col=(1,.95,.86)):
    l=bpy.data.lights.new('sole','SUN'); l.energy=e; l.angle=R(ang); l.color=col; o=bpy.data.objects.new('sole',l); o.rotation_euler=[R(a) for a in rot]; sc.collection.objects.link(o)
def area(loc,to,e,size,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
def cam(loc,to,lens,w,h,fstop=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); sc.camera=o
    if fstop: c.dof.use_dof=True; c.dof.focus_distance=(Vector(to)-Vector(loc)).length; c.dof.aperture_fstop=fstop
    sc.render.resolution_x=int(w*scale); sc.render.resolution_y=int(h*scale)
def world(col,s):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=lin(col); b.inputs[1].default_value=s
def tube(pts,r,m,seg=10,closed=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.use_cyclic_u=closed
    for p,q in zip(s.points,pts): p.co=(*q,1)
    c.materials.append(m); o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); return o
def stone(loc,s,m,seed,facet=False,sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub if not facet else 2,radius=1,location=loc); o=bpy.context.object; o.scale=s; r=np.random.RandomState(seed); A=r.randn(5,3)*.9; ph=r.rand(5)*6
    for v in o.data.vertices:
        p=np.array(v.co); d=1+sum(math.sin(A[i]@p*1.6+ph[i]) for i in range(5))*.035; v.co=Vector(p*d)
    o.data.materials.append(m); 
    if not facet: o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    return o
def drape(m,box,size,z,n=130,frames=70,seed=1):
    # telo simulato che cade su un piedistallo
    (bx,by,bw,bd,bh)=box
    bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.5,depth=1,location=(bx,by,bh/2)); b=bpy.context.object; b.scale=(bw,bd,bh); bpy.ops.object.transform_apply(scale=True)
    bv=b.modifiers.new('b','BEVEL'); bv.width=.05; bv.segments=5; c=b.modifiers.new('c','COLLISION'); b.collision.thickness_outer=.012; b.collision.cloth_friction=12; b.hide_render=True
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,0)); g=bpy.context.object; g.modifiers.new('c','COLLISION'); g.collision.thickness_outer=.012; g.collision.cloth_friction=20; g.hide_render=True
    o=cloth(m,lambda x,y:z+.004*math.sin(x*9+seed)*math.sin(y*7),bx-size[0]/2,bx+size[0]/2,by-size[1]/2,by+size[1]/2,n)
    for v in o.data.vertices:
        u,w=(v.co.x-bx)/(size[0]/2),(v.co.y-by)/(size[1]/2); v.co.x=bx+u*math.sqrt(1-w*w/2)*size[0]/2; v.co.y=by+w*math.sqrt(1-u*u/2)*size[1]/2
    k=o.modifiers.new('t','CLOTH'); st=k.settings; st.quality=5; st.mass=.35; st.tension_stiffness=18; st.compression_stiffness=18; st.bending_stiffness=.35; st.air_damping=1.2; k.collision_settings.use_self_collision=True; k.collision_settings.self_distance_min=.01; k.collision_settings.distance_min=.012; k.point_cache.frame_end=frames
    sc.frame_start=1; sc.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=2; return o
VEL='#7a0519'; CREM='#a30d2a'; ROSA='#f3b3bd'; 
sys.path.insert(0,S+'set'); src=open(S+f'set/{name}.py').read(); exec(src)
sc.render.engine='CYCLES'; c=sc.cycles; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.adaptive_min_samples=16; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=10; c.transmission_bounces=10; c.transparent_max_bounces=12; c.sample_clamp_indirect=6; c.device='CPU'; sc.render.threads_mode='AUTO'
try: sc.view_settings.view_transform='Khronos PBR Neutral'
except Exception as e: sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG'; sc.render.filepath=S+f'out/{name}.png'; bpy.ops.render.render(write_still=True)
