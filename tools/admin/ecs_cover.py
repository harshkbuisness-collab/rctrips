from PIL import Image,ImageDraw,ImageFont,ImageFilter
F='/usr/share/fonts/opentype/inter/'
W,H=1131,1600
can=Image.open('/path/to/cr/ex-003.png').convert('RGB')
art=Image.open('ecs_art.png').convert('RGB').crop((5,0,1019,1216))
k=W/art.width; ah=round(art.height*k); art=art.resize((W,ah),Image.LANCZOS)
out=Image.new('RGB',(W,H),'white'); out.paste(art,(0,1236-ah))
mk=Image.new('L',(W,330),255); dm=ImageDraw.Draw(mk)
for y in range(280,330): dm.line([(0,y),(W,y)],fill=int(255*(330-y)/50))
out.paste(can.crop((0,0,W,330)),(0,0),mk)
out.paste(can.crop((0,1232,W,1600)),(0,1232))
d=ImageDraw.Draw(out)
# navy strip text
d.rectangle([0,1238,W,1313],fill=(2,27,83))
gold=(246,223,147); f=ImageFont.truetype(F+'Inter-ExtraBold.otf',27)
for i,t in enumerate(["EUROPE'S LEADING TRADE FAIR FOR PAINTS & COATINGS","ADHESIVES  •  SEALANTS  •  CONSTRUCTION CHEMICALS"]):
    d.text((W//2,1258+i*36),t,font=f,fill=gold,anchor='mm')
# logo card
lg=Image.open('dl/ecs-logo.png').convert('RGBA'); lg=lg.crop(lg.getbbox())
cw,ch=560,230; cx,cy=(W-cw)//2,342
sh=Image.new('L',(W,H),0); ImageDraw.Draw(sh).rounded_rectangle([cx,cy+6,cx+cw,cy+ch+6],26,fill=110); sh=sh.filter(ImageFilter.GaussianBlur(10))
out.paste((60,60,80),(0,0),sh)
d=ImageDraw.Draw(out); d.rounded_rectangle([cx,cy,cx+cw,cy+ch],26,fill='white',outline=(193,55,59),width=4)
s=min((cw-60)/lg.width,(ch-50)/lg.height); lg=lg.resize((round(lg.width*s),round(lg.height*s)),Image.LANCZOS)
out.paste(lg,(cx+(cw-lg.width)//2,cy+(ch-lg.height)//2),lg)
# gold lines + dates
pw,py0,py1=560,cy+ch+18,cy+ch+150
ov=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(ov).rounded_rectangle([(W-pw)//2,py0,(W+pw)//2,py1],24,fill=(255,255,255,232))
out=Image.alpha_composite(out.convert('RGBA'),ov).convert('RGB'); d=ImageDraw.Draw(out)
for x0,x1 in ((205,cx-25),(cx+cw+25,W-205)): d.line([(x0,cy+ch//2),(x1,cy+ch//2)],fill=(201,160,70),width=4)
d.text((W//2,cy+ch+66),'27 - 29 APRIL 2027',font=ImageFont.truetype(F+'Inter-Black.otf',56),fill=(193,55,59),anchor='mm')
ft=ImageFont.truetype(F+'Inter-ExtraBold.otf',27); t='NUREMBERG  •  GERMANY'; sp=7
ws=[d.textlength(c,font=ft)+sp for c in t]; x=W//2-(sum(ws)-sp)/2
for c,w in zip(t,ws): d.text((x,cy+ch+118),c,font=ft,fill=(2,27,83),anchor='lm'); x+=w
out.save('ecs_cover.png'); out.save('ecs_cover.pdf',resolution=150)
