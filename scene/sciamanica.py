from PIL import Image,ImageDraw
cyc('#f2bd3d',2.4)
# tamburo a cornice
sk=Image.new('RGB',(1600,1600),'#f0dcb8'); a=np.asarray(sk).astype('f4'); n=np.random.randn(25,25); n=np.asarray(Image.fromarray(((n-n.min())/(n.max()-n.min())*255).astype('u1')).resize((1600,1600),Image.BICUBIC)).astype('f4')/255-.5; yy,xx=np.mgrid[0:1600,0:1600]; r=np.hypot(xx-800,yy-800)/800; a*= (1+n*.16-.22*np.clip(r-.45,0,1))[...,None]*np.array([1,.985,.95]); sk=Image.fromarray(a.clip(0,255).astype('u1')); d=ImageDraw.Draw(sk); red='#a30d2a'
for q,w in ((560,12),(535,4),(230,8)): d.ellipse((800-q,800-q,800+q,800+q),outline=red,width=w)
for i in range(24):
    t=i*math.pi/12; f=lambda q,s: (800+math.cos(t+s)*q,800+math.sin(t+s)*q); d.polygon([f(255,-.07),f(255,.07),f(500 if i%2==0 else 400,0)],fill=red if i%2==0 else '#17698a')
d.pieslice((650,650,950,950),0,360,fill=red); d.ellipse((700,630,960,890),fill=tuple(int(v) for v in a[800,800]))
sk.save(S+'out/pelle.png')
wood=mat('legno','#8a3d1c',.38,Coat_Weight=.3)
par=bpy.data.objects.new('tamburo',None); sc.collection.objects.link(par)
rim=lathe('cerchio',smooth_prof([(1.0,-.14),(1.02,-.13),(1.03,0),(1.02,.13),(1.0,.145),(.97,.14),(.965,-.14),(1.0,-.14)],5),wood,(0,0,0),160); rim.parent=par
v=[(0,0,.146)]+[(math.cos(t)*q,math.sin(t)*q,.146-(.02*max(0,q-.96)/.05)) for q in (.5,.96,1.0) for t in np.linspace(0,2*math.pi,128,endpoint=False)]
fs=[(0,1+i,1+(i+1)%128) for i in range(128)]+[(1+k*128+i,1+(k+1)*128+i,1+(k+1)*128+(i+1)%128,1+k*128+(i+1)%128) for k in range(2) for i in range(128)]
m=mat('pelle','#ffffff',.55,Subsurface_Weight=.1); tex(m,S+'out/pelle.png'); o=mesh('pelle',v,fs,m); u=o.data.uv_layers.new(); o.parent=par
for l in o.data.loops: p=o.data.vertices[l.vertex_index].co; u.data[l.index].uv=(p.x/2+.5,p.y/2+.5)
for i in range(28):
    t=i*2*math.pi/28; q=lathe('borchia',smooth_prof([(0,.018),(.014,.014),(.02,0)],5),brass,(math.cos(t)*1.03,math.sin(t)*1.03,.07),20,(0,R(90),t)); q.parent=par
par.location=(.12,.42,1.0); par.rotation_euler=(R(76),0,R(-8))
# battente
def between(prof,a,b,m): 
    a,b=Vector(a),Vector(b); o=lathe('b',prof,m,a,48); o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); return o
between(smooth_prof([(0,0),(.028,.0),(.024,.3),(.02,.9),(.02,1.05)],8),(-1.02,-.62,.03),(.05,-.86,.13),wood)
stone((.10,-.87,.14),(.15,.13,.13),velvet(VEL,'#ff6a80'),2)
# piume
def feather(loc,rot,L,W,cols):
    w,hh=500,2000; t=Image.new('RGBA',(w,hh),(0,0,0,0)); d=ImageDraw.Draw(t); rs=np.random.RandomState(int(L*100))
    for i in range(2600):
        s=rs.rand(); y=hh*(.04+s*.80); z=(y/hh-.04)/.80; half=w*.47*(math.sin(math.pi*min(1,(z*.93+.07))**.62))**.75
        if any(abs(z-g)<.006 for g in (.34,.62)): continue
        for sg in (-1,1):
            k=half*(.93+rs.rand()*.07)*(1 if sg>0 else .72); c=cols[int(z*7+ (rs.rand()-.5)*.35)%len(cols)]; c=tuple(int(int(c[j:j+2],16)*(.86+rs.rand()*.2)) for j in (1,3,5)); c=tuple(min(255,q) for q in c); d.line((w/2,y+k*.55,w/2+sg*k,y-k*.18),fill=c+(255,),width=4)
    d.line((w/2,hh*.05,w/2,hh),fill=(244,232,206,255),width=9); p=S+f'out/piuma{int(L*100)}.png'; t.save(p)
    m=mat('piuma','#ffffff',.6,Sheen_Weight=.3); x=tex(m,p); m.node_tree.links.new(x.outputs[1],m.node_tree.nodes['Principled BSDF'].inputs['Alpha'])
    n=30; vv=[((i/8-.5)*W,(j/n-.5)*L,.05*L*math.sin(j/n*2.6)+.05*W*(1-((i/8-.5)*2)**2)) for j in range(n+1) for i in range(9)]; ff=[(j*9+i,j*9+i+1,(j+1)*9+i+1,(j+1)*9+i) for j in range(n) for i in range(8)]; o=mesh('piuma',vv,ff,m); u=o.data.uv_layers.new()
    for l in o.data.loops: i,j=l.vertex_index%9,l.vertex_index//9; u.data[l.index].uv=(i/8,j/n)
    o.location=loc; o.rotation_euler=rot
feather((.98,-.62,.05),(0,R(4),R(-58)),1.35,.30,['#5a2a18','#5a2a18','#f3e2c4','#5a2a18','#f3e2c4','#5a2a18','#5a2a18'])
feather((.86,-.92,.04),(0,R(-3),R(-74)),1.1,.25,['#17698a','#17698a','#0f4a66','#17698a','#0f4a66','#17698a','#17698a'])
stone((-1.12,-.05,.13),(.23,.18,.14),mat('sasso','#4c4a52',.6),5); stone((-.92,-.30,.08),(.13,.11,.085),mat('sasso2','#e9dfcf',.5),9); stone((-1.3,-.36,.07),(.11,.1,.075),mat('corniola','#a3260f',.12,Coat_Weight=.8,Transmission_Weight=.3),12)
sun((50,4,-40),4.2,.6); world('#fff1cf',.5); area((-3,-4,4),(0,0,1),40,3)
cam((.05,-7.6,2.7),(.05,0,.84),82,1400,1500,8)
