cyc('#2c4f9e',2.6)
lathe('tavolo',smooth_prof([(0,0),(1.5,0),(1.54,.03),(1.54,.2),(1.5,.24),(0,.24)],5),mat('laccarosa','#f3a3b0',.18,Coat_Weight=.8),(0,.1,0),160)
Z=.24
for x,y in ((-.42,-.02),(.02,.30),(.40,-.08)): coupe(x,y,Z,'#ffc25a',1.2)
stick(.86,.62,Z,.62,1.1); taper(.86,.62,Z+.62,.86,'#c3122f')
stick(1.2,.2,Z,.32); taper(1.2,.2,Z+.32,.62,'#f7efe2')
stick(-1.02,.42,Z,.46,1.1); taper(-1.02,.42,Z+.46,.76,'#f2c14e')
for i,n in enumerate(['the-magician','the-empress','the-moon','the-high-priestess','the-emperor']):
    a=(i-2)*20; r=.80; card(S+f'out/it/{n}.png',(math.sin(R(a))*r,-1.66+math.cos(R(a))*r,Z+.012+i*.010),(0,0,R(-a)),.50)
sun((52,6,-40),4.3,.6); area((-3,-4,4),(0,0,.6),45,3); world('#dfe8ff',.5)
cam((0,-5.9,3.7),(0,-.14,.66),74,1400,1500,7)
