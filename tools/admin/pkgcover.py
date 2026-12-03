import sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
K=2; W,H=1131*K,1600*K
F='/usr/share/fonts/opentype/inter/'
fnt=lambda n,s: ImageFont.truetype(F+n,int(s*K))
base=Image.open('ex-003.png').convert('RGB').resize((W,H),Image.LANCZOS)
art=Image.open(sys.argv[1]).convert('RGB')
aw=W; ah=int(art.height*aw/art.width); art=art.resize((aw,ah),Image.LANCZOS)
top=200*K; c=Image.new('RGB',(W,H),'white'); c.paste(art,(0,top))
# sky above art: stretch top row of art
sky=art.crop((0,0,aw,4)).resize((aw,top)); c.paste(sky,(0,0))
# header with feather
m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); d.rectangle([0,0,W,270*K],fill=255)
for y in range(270*K,330*K): d.line([(0,y),(W,y)],fill=int(255*(330*K-y)/(60*K)))
c=Image.composite(base,c,m)
# footer
c.paste(base.crop((0,1318*K,W,H)),(0,1318*K))
d=ImageDraw.Draw(c)
def ctext(y,txt,f,fill,sp=0,shadow=None):
    if sp:
        w=sum(d.textlength(ch,font=f) for ch in txt)+sp*(len(txt)-1); x=(W-w)/2
        for ch in txt:
            if shadow: d.text((x+2*K,y+2*K),ch,font=f,fill=shadow)
            d.text((x,y),ch,font=f,fill=fill); x+=d.textlength(ch,font=f)+sp
    else:
        w=d.textlength(txt,font=f)
        if shadow: d.text(((W-w)/2+2*K,y+2*K),txt,font=f,fill=shadow)
        d.text(((W-w)/2,y),txt,font=f,fill=fill)
# logo card
lg=Image.open('dl/85c1fc.png').convert('RGBA').crop((30,30,372,125)); lg=lg.crop(lg.getbbox())
lw=int(560*K); lh=int(lg.height*lw/lg.width); lg=lg.resize((lw,lh),Image.LANCZOS)
pad=int(34*K); cw,ch=lw+2*pad,lh+2*pad+int(64*K); cx=(W-cw)//2; cy=int(352*K)
sh=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([cx,cy+8*K,cx+cw,cy+ch+8*K],28*K,fill=(0,0,0,70)); sh=sh.filter(ImageFilter.GaussianBlur(14*K))
c.paste(sh,(0,0),sh); d=ImageDraw.Draw(c)
d.rounded_rectangle([cx,cy,cx+cw,cy+ch],28*K,fill='white',outline=(193,55,59),width=4*K)
c.paste(lg,(cx+pad,cy+pad),lg)
# red 2027 ribbon at bottom of card
rb=int(64*K); d.rounded_rectangle([cx,cy+ch-rb,cx+cw,cy+ch],28*K,fill=(193,55,59)); d.rectangle([cx,cy+ch-rb,cx+cw,cy+ch-rb+30*K],fill=(193,55,59))
ctext(cy+ch-rb+9*K,'2  0  2  7',fnt('Inter-Black.otf',40),'white')
y=cy+ch+30*K
pn=Image.new('RGBA',(W,H),(0,0,0,0)); pw=int(760*K)
ImageDraw.Draw(pn).rounded_rectangle([(W-pw)//2,y-14*K,(W+pw)//2,y+170*K],40*K,fill=(255,255,255,215)); pn=pn.filter(ImageFilter.GaussianBlur(6*K))
c.paste(pn,(0,0),pn); d=ImageDraw.Draw(c)
ctext(y,'07 - 09 APRIL 2027',fnt('Inter-ExtraBold.otf',64),(193,55,59),shadow=(255,255,255))
ctext(y+88*K,'SHANGHAI • CHINA',fnt('Inter-Bold.otf',26),(30,41,59),sp=9*K)
ctext(y+132*K,'Shanghai New International Expo Centre (SNIEC)',fnt('Inter-SemiBold.otf',22),(30,41,59))
# navy strip
d.rectangle([0,1232*K,W,1318*K],fill=(16,37,84)); d.line([(0,1232*K),(W,1232*K)],fill=(212,175,55),width=3*K); d.line([(0,1316*K),(W,1316*K)],fill=(212,175,55),width=3*K)
ctext(1243*K,'INTERNATIONAL EXHIBITION FOR REFRIGERATION,',fnt('Inter-ExtraBold.otf',27),(245,208,98))
ctext(1278*K,'AIR-CONDITIONING, HEATING & VENTILATION',fnt('Inter-ExtraBold.otf',27),(245,208,98))
c.save('cover.png'); c.resize((W//4,H//4),Image.LANCZOS).save('cover_s.png')
