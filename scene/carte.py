def fold(x,y):
    w=x*.8+y*.6+.2*math.sin(y*2.1+1); f=.5+.5*math.sin(w*6+.9*math.sin(y*1.7)); g=.5+.5*math.sin(w*13+y*3.3); d=max(0,((abs(x)/1.42)**4+(abs(y-.32)/1.42)**4)**.25-.86); return (.17*f**1.4+.05*g)*min(1,d*3)**1.5
cloth(velvet(VEL,'#ff6a80'),fold,-3,3,-3,3,640)
card(S+'out/it/the-moon.png',(-.78,-.05,.012),(0,0,R(5)),.7,.01); card(S+'out/it/the-high-priestess.png',(.0,.05,.016),(0,0,R(-1.5)),.7,.01); card(S+'out/it/the-emperor.png',(.78,-.03,.012),(0,0,R(-6)),.7,.01)
lathe('piatto',smooth_prof([(0,.0),(.2,0),(.26,.03),(.27,.05),(.25,.045),(.19,.02),(0,.02)],6),brass,(-.66,1.06,.005)); taper(-.66,1.06,.025,.34,'#f7efe2',.06)
for i in range(12): card(S+'out/dorso.png',(.5+random.uniform(-.01,.01),1.08+random.uniform(-.01,.01),.012+i*.009),(0,0,R(76+random.uniform(-2.5,2.5))),.6)
sun((46,0,-52),4.6,.6); world('#ffd9dd',.5); area((3,3,4),(0,0,0),30,3)
cam((0,-1.35,4.3),(0,.36,0),62,1400,1500,8)
