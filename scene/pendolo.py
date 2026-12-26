cyc('#c9b3ea',2.4)
import PIL.Image,PIL.ImageDraw,PIL.ImageFont
W=2048; im=PIL.Image.new('RGB',(W,W),'#fff6ea'); d=PIL.ImageDraw.Draw(im); c0=W/2
for r,w in ((980,9),(940,6),(600,6)): d.ellipse((c0-r,c0-r,c0+r,c0+r),outline='#8a0f2a',width=w)
for i in range(72):
    a=i*math.pi/36; r0=890 if i%6 else 600; d.line((c0+math.cos(a)*r0,c0+math.sin(a)*r0,c0+math.cos(a)*940,c0+math.sin(a)*940),fill='#8a0f2a',width=6)
im.save(S+'out/disco.png')
m=mat('ceramica','#fff6ea',.22,Coat_Weight=.6); lathe('disco',smooth_prof([(0,0),(.92,0),(.95,.02),(.95,.05),(.93,.065),(0,.065)],5),m,(0,0,0),128)
v=[(math.cos(a)*.925,math.sin(a)*.925,.0665) for a in np.linspace(0,2*math.pi,128,endpoint=False)]; m2=mat('quadrante','#ffffff',.22,Coat_Weight=.6); tex(m2,S+'out/disco.png'); o=mesh('q',v,[tuple(range(128))],m2,False); u=o.data.uv_layers.new()
for l in o.data.loops: p=o.data.vertices[l.vertex_index].co; u.data[l.index].uv=(p.x/1.85+.5,p.y/1.85+.5)
cols=['#b01028','#d9641c','#e0ae2a','#2c8a55','#2590b0','#35389a','#7a3aa8']
for i,k in enumerate(cols):
    a=math.pi*(1.0+(i+.5)/7); o=lathe('g',[(0,0),(.05,.012),(.085,.05),(.088,.062),(.06,.09),(.0,.092)],mat('p'+k,k,.02,Transmission_Weight=.75,IOR=1.6),(math.cos(a)*.71,math.sin(a)*.71,.066),10,(0,0,i)); o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons)); lathe('m',smooth_prof([(.082,0),(.1,.004),(.1,.03),(.088,.04)],4),brass,(math.cos(a)*.71,math.sin(a)*.71,.066),48)
gem=mat('ametista','#a26be0',.0,Transmission_Weight=1.0,IOR=1.55)
o=lathe('punta',[(0,.0),(.11,.27),(.125,.38),(.055,.50),(0,.50)],gem,(0,0,.17),7); o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons))
lathe('cappuccio',smooth_prof([(0,.46),(.066,.465),(.08,.50),(.048,.56),(.02,.59),(.0,.60)],6),brass,(0,0,.17))
for i in range(90):
    bpy.ops.mesh.primitive_torus_add(major_radius=.021,minor_radius=.0052,major_segments=20,minor_segments=8,location=(0,0,.79+i*.033),rotation=(R(90),0,R(90*(i%2)+20))); q=bpy.context.object; q.scale=(1,1.25,1); q.data.materials.append(brass)
sun((50,8,-42),4.4,.6); world('#efe4ff',.55); area((-3,-3,4),(0,0,.4),45,3)
cam((0,-4.6,2.6),(0,0,.42),66,1400,1500,6)
