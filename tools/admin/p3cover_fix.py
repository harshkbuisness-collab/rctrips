from PIL import Image,ImageDraw,ImageFilter
art=Image.open('p3_art.png').convert('RGB')
# 1) remove baby photo: repaint label area with box colour + blur
lab=art.crop((672,1000,726,1066)); col=art.getpixel((735,1020))
pt=Image.new('RGB',lab.size,col); d=ImageDraw.Draw(pt)
d.rounded_rectangle([4,8,50,58],10,fill=(226,240,245))
m=Image.new('L',lab.size,0); ImageDraw.Draw(m).rounded_rectangle([1,1,lab.width-2,lab.height-2],8,fill=255); m=m.filter(ImageFilter.GaussianBlur(2))
art.paste(pt,(672,1000),m)
W=1131; k=W/art.width; H=round(art.height*k); art=art.resize((W,H),Image.LANCZOS)
can=Image.open('../cr/ex-003.png').convert('RGB')
# 2) header (exact) with feather
mk=Image.new('L',(W,330),255); dm=ImageDraw.Draw(mk)
for y in range(280,330): dm.line([(0,y),(W,y)],fill=int(255*(330-y)/50))
art.paste(can.crop((0,0,W,330)),(0,0),mk)
# clear codex badge
for y in range(314,566):
    l=art.getpixel((388,y)); r=art.getpixel((746,y)); n=746-388
    for x in range(388,746):
        t=(x-388)/n; art.putpixel((x,y),tuple(int(l[i]*(1-t)+r[i]*t) for i in range(3)))
# 3) badge (exact Canton logo + PHASE 3)
b=Image.open('../cr/badge3.png').convert('RGB')
bm=Image.new('L',b.size,0); db=ImageDraw.Draw(bm)
db.rounded_rectangle([8,6,329,215],22,fill=255); db.rounded_rectangle([3,184,337,253],12,fill=255); bm=bm.filter(ImageFilter.GaussianBlur(1.2))
s=0.97; bw,bh=round(b.width*s),round(b.height*s); b=b.resize((bw,bh),Image.LANCZOS); bm=bm.resize((bw,bh),Image.LANCZOS)
by=318
art.paste(b,((W-bw)//2,by),bm)
# 4) navy strip + footer (exact), scaled to fit
top=round(1176*k); blk=can.crop((0,1232,W,1600)); f=(H-top)/blk.height
blk=blk.resize((round(W*f),H-top),Image.LANCZOS); x0=(blk.width-W)//2; art.paste(blk.crop((x0,0,x0+W,blk.height)),(0,top))
art.save('cover.png'); art.resize((W//2,H//2)).save('cover_s.png'); print(W,H,by,bw,bh)
