from skimage.measure import marching_cubes
from PIL import Image,ImageDraw,ImageFont
cyc('#7cc4c1',2.4)
def P(x,y,d=0): return np.array([(x-700)/400,d,(1600-y)/400])
F=[[(560,900,.20,0),(514,690,.150,-.03),(490,520,.140,-.05),(474,400,.127,-.04),(468,348,.112,-.03)],
   [(660,870,.20,0),(654,640,.156,-.04),(652,450,.146,-.06),(654,300,.131,-.05),(655,240,.115,-.03)],
   [(770,880,.19,0),(796,680,.148,-.03),(814,500,.138,-.05),(830,355,.124,-.04),(836,300,.109,-.02)],
   [(862,930,.17,0),(914,780,.128,-.02),(948,660,.119,-.03),(976,555,.107,-.02),(988,508,.095,0)]]
TH=[(590,1260,.27,-.05),(478,1130,.21,-.13),(392,1010,.165,-.17),(322,900,.142,-.16),(276,820,.122,-.13),(260,790,.11,-.12)]
h=.0125; xs=np.arange(-1.35,1.0,h); ys=np.arange(-.62,.5,h); zs=np.arange(-.06,3.65,h); X,Y,Z=np.meshgrid(xs,ys,zs,indexing='ij',sparse=False); X=X.astype('f4');Y=Y.astype('f4');Z=Z.astype('f4')
def cap(a,b,ra,rb,fy=1):
    ba=b-a; t=np.clip(((X-a[0])*ba[0]+(Y-a[1])*ba[1]+(Z-a[2])*ba[2])/(ba@ba),0,1); return np.sqrt((X-a[0]-t*ba[0])**2+((Y-a[1]-t*ba[1])*fy)**2+(Z-a[2]-t*ba[2])**2)-(ra+t*(rb-ra))
def smin(a,b,k): q=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*q-k*q*(1-q)
def chain(c,fy=1):
    d=None
    for (x0,y0,r0,d0),(x1,y1,r1,d1) in zip(c,c[1:]): e=cap(P(x0,y0,d0),P(x1,y1,d1),r0,r1,fy); d=e if d is None else smin(d,e,.03)
    return d
palm=None
for a,b in [((640,1500),(560,930)),((680,1500),(660,900)),((730,1500),(770,905)),((775,1480),(862,960))]:
    e=cap(P(*a),P(*b),.235,.2,1.15); palm=e if palm is None else smin(palm,e,.09)
palm=smin(palm,cap(P(690,1620),P(695,1440),.33,.30,1.25),.14)
def ell(x,y,d,rx,ry,rz): c=P(x,y,d); q=np.sqrt(((X-c[0])/rx)**2+((Y-c[1])/ry)**2+((Z-c[2])/rz)**2); return (q-1)*min(rx,ry,rz)
palm=smin(palm,ell(572,1200,-.12,.27,.2,.42),.10); palm=smin(palm,ell(838,1220,-.07,.2,.2,.42),.10)
for x,y in ((566,905),(660,880),(766,890),(852,945)): palm=smin(palm,ell(x,y,-.11,.125,.12,.11),.06)
c=ell(712,1090,-.36,.26,.17,.36); palm=-smin(-palm,c,.10)
f=None
for q in F: e=chain(q); f=e if f is None else np.minimum(f,e)
d=smin(palm,f,.07); d=smin(d,chain(TH),.10)
# solchi alle falangi
for (x,y,l,dy) in [(507,620,.16,-.2),(486,470,.15,-.17),(653,560,.17,-.22),(653,380,.15,-.18),(804,600,.16,-.2),(821,430,.14,-.17),(931,725,.14,-.15),(963,600,.12,-.13)]:
    p=P(x,y,dy); g=np.sqrt((Y-p[1])**2*1.2+(Z-p[2]-(X-p[0])*.0)**2)-.05; g=np.maximum(g,np.abs(X-p[0])-l*.62); d=-smin(-d,g+.036,.03)
d=np.maximum(d,-(Z-.0)); v,fc,_,_=marching_cubes(d,0,spacing=(h,h,h)); v+=np.array([xs[0],ys[0],zs[0]])
# decorazione
W,HH=2000,3200; K=2; im=Image.new('RGB',(W,HH),'#fff8ee'); dr=ImageDraw.Draw(im); red='#a30d2a'
def bz(p,w=22,col=red):
    pts=[]; 
    for i in range(0,len(p)-3,3):
        a,b,c_,e=[np.array(q,float) for q in p[i:i+4]]
        for t in np.linspace(0,1,120): pts.append((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c_+t**3*e)
    for q in pts: x,y=q[0]*K-400,q[1]*K-300+0; dr.ellipse((x-w/2,y-w/2,x+w/2,y+w/2),fill=col)
bz([(936,1010),(880,1040),(800,1030),(738,985),(690,950),(650,925),(622,900)]); bz([(470,1030),(560,1010),(680,1040),(770,1095),(820,1125),(860,1160),(884,1195)]); bz([(474,1040),(560,1030),(650,1100),(668,1210),(676,1300),(650,1370),(622,1430)]); bz([(706,1440),(716,1310),(706,1170),(692,1060),(684,1000),(672,950),(664,905)],16)
ft=ImageFont.truetype(S+'f/cinzel.ttf',66) if os.path.exists(S+'f/cinzel.ttf') else ImageFont.load_default(44); gl=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',88)
def t(s,x,y,f=ft,a=0):
    b=dr.textbbox((0,0),s,font=f); q=Image.new('L',(b[2]+20,b[3]+20),0); ImageDraw.Draw(q).text((10,5),s,font=f,fill=255); q=q.rotate(a,expand=True); im.paste(red,(int(x*K-400-q.width/2),int(y*K-300-q.height/2)),q)
t('Cuore',822,978,a=-2); t('Testa',790,1165,a=-30); t('Vita',588,1105,a=-42); t('Destino',748,1330,a=88)
for g,x,y in (('♃',562,905),('♄',658,868),('☉',768,880),('☿',858,935),('♀',540,1245),('☽',842,1290)): t(g,x,y,gl)
im.save(S+'out/mano-tex.png')
m=mat('porcellana','#ffffff',.16,Coat_Weight=.7,Subsurface_Weight=.12,Subsurface_Radius=(.05,.03,.02)); tex(m,S+'out/mano-tex.png')
o=mesh('mano',[tuple(map(float,q)) for q in v],[tuple(map(int,q[::-1])) for q in fc],m); o.data.validate()
k=o.modifiers.new('sm','SMOOTH'); k.factor=.5; k.iterations=22; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me; v=np.empty((len(me.vertices),3)); 
u=o.data.uv_layers.new(); co=np.empty(len(v)*3,'f4'); o.data.vertices.foreach_get('co',co); co=co.reshape(-1,3); li=np.empty(len(o.data.loops),'i4'); o.data.loops.foreach_get('vertex_index',li)
px=(co[:,0]*400+700)*K-400; py=(1600-co[:,2]*400)*K-300; uv=np.stack([px/W,1-py/HH],1); back=co[:,1]>0; uv[back]=[.01,.01]; u.data.foreach_set('uv',uv[li].astype('f4').ravel())
import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()
o.location=(0,0,.17); o.rotation_euler=(R(-3),0,R(6))
lathe('base',smooth_prof([(0,0),(.62,0),(.64,.03),(.6,.06),(.44,.09),(.40,.13),(.40,.2),(.42,.215),(.36,.22),(.0,.2)],6),brass,(-.02,0,0),128)
sun((56,4,-58),3.4,.6); world('#d8f4f0',.36); area((-3,-4,4),(0,0,1.8),12,3); area((3,-3,1),(0,0,1.5),12,2,(1,.75,.7))
cam((.05,-9.2,2.2),(.05,0,1.86),74,1400,1700,8)
