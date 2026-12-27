# Tarocchi con numero e titolo italiano ben leggibili. Uso: python carte_it.py <cartella carte> <font.ttf> <uscita>
import sys
from PIL import Image,ImageDraw,ImageFont
src,font,out=sys.argv[1:4]
T={'the-moon':('XVIII','LA LUNA'),'the-high-priestess':('II','LA SACERDOTESSA'),'the-emperor':('IV','L’IMPERATORE'),'the-magician':('I','IL BAGATTO'),'the-empress':('III','L’IMPERATRICE')}
K=3
for n,(num,tit) in T.items():
    i=Image.open(f'{src}/{n}.webp').convert('RGB'); w,h=i.size; i=i.resize((w*K,h*K),Image.LANCZOS); d=ImageDraw.Draw(i); W,H=i.size
    carta=(231,221,211); nero=(28,20,20)
    def testo(t,box,size,sp):
        f=ImageFont.truetype(font,size); L=sum(f.getlength(c) for c in t)+sp*(len(t)-1); m=box[2]-box[0]-30
        while L>m: size-=1; f=ImageFont.truetype(font,size); L=sum(f.getlength(c) for c in t)+sp*(len(t)-1)
        x=(box[0]+box[2]-L)/2; b=f.getbbox('I'); y=(box[1]+box[3])/2-(b[1]+b[3])/2
        for c in t: d.text((x,y),c,font=f,fill=nero,stroke_width=3,stroke_fill=nero); x+=f.getlength(c)+sp
    b=(W*.045,H*.878,W*.955,H*.95); d.rectangle(b,fill=carta,outline=nero,width=7); testo(tit,b,108,8)
    q=(W*.34,H*.022,W*.66,H*.094); d.rectangle(q,fill=carta,outline=nero,width=7); testo(num,q,128,10)
    i.save(f'{out}/{n}.png')
