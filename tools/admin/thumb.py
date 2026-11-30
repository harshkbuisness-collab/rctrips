from PIL import Image,ImageDraw,ImageFont,ImageFilter
F='/usr/share/fonts/opentype/inter/'
def font(n,s): return ImageFont.truetype(F+n,s)
def fit(d,txt,fn,maxw,start):
    s=start
    while s>20:
        f=font(fn,s)
        if d.textlength(txt,font=f)<=maxw: return f
        s-=4
    return font(fn,20)
def make(banner,out,fair,city,tag=None,color=(178,37,43),xoff=None):
    b=Image.open(banner).convert('RGB'); w,h=b.size; cw=int(h*740/450)
    x=w-cw if xoff is None else ((w-cw)//2 if xoff=='c' else xoff)
    bg=b.crop((x,0,x+cw,h)).resize((740,450),Image.LANCZOS)
    # soften centre band for readability
    band=Image.new('RGBA',(740,450),(0,0,0,0)); bd=ImageDraw.Draw(band)
    bh=200 if tag else 170; y0=(450-bh)//2
    bd.rounded_rectangle((60,y0,680,y0+bh),radius=26,fill=(255,255,255,232))
    img=Image.alpha_composite(bg.convert('RGBA'),band); d=ImageDraw.Draw(img)
    f1=font('Inter-ExtraBold.otf',30); d.text((370,y0+30),fair,font=f1,fill=(40,40,40),anchor='mm')
    f2=fit(d,city,'InterDisplay-Black.otf',580,96); d.text((370,y0+100),city,font=f2,fill=color,anchor='mm')
    if tag:
        f3=font('Inter-Bold.otf',24); tw=d.textlength(tag,font=f3)
        d.rounded_rectangle((370-tw/2-18,y0+bh-48,370+tw/2+18,y0+bh-12),radius=18,fill=color)
        d.text((370,y0+bh-30),tag,font=f3,fill='white',anchor='mm')
    img.convert('RGB').save(out,quality=88)
