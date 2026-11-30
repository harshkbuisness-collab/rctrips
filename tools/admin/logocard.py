from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageStat
W,H=940,660
def trim(im):
    im=im.convert('RGBA'); bg=Image.new('RGBA',im.size,(255,255,255,255))
    flat=Image.alpha_composite(bg,im).convert('RGB')
    diff=ImageChops.difference(flat,Image.new('RGB',flat.size,(255,255,255))).convert('L').point(lambda x:255 if x>18 else 0)
    bb=diff.getbbox(); return im.crop(bb) if bb else im
def cover(src,w,h,align='right'):
    b=Image.open(src).convert('RGB'); bw,bh=b.size; r=w/h
    if bw/bh>r: nw=int(bh*r); x={'right':bw-nw,'center':(bw-nw)//2,'left':0}[align]; b=b.crop((x,0,x+nw,bh))
    else: nh=int(bw/r); b=b.crop((0,(bh-nh)//2,bw,(bh-nh)//2+nh))
    return b.resize((w,h),Image.LANCZOS)
def dom(im):
    im=im.convert('RGBA').resize((80,80)); px=[p[:3] for p in im.getdata() if p[3]>200 and sum(p[:3])<600 and max(p[:3])-min(p[:3])>40]
    if not px: return (40,60,110)
    return tuple(sum(c[i] for c in px)//len(px) for i in range(3))
def make(logo,out,bg=None,align='right',color=None):
    lg=trim(Image.open(logo))
    if bg: base=cover(bg,W,H,align).filter(ImageFilter.GaussianBlur(1.2))
    else:
        c=color or dom(lg); base=Image.new('RGB',(W,H),c); d=ImageDraw.Draw(base)
        for y in range(H):
            t=y/H; d.line([(0,y),(W,y)],fill=tuple(int(c[i]*(1-0.45*t)) for i in range(3)))
        for i,rr in enumerate([520,380,250]): d.ellipse((W-rr-60+i*40,-rr//2,W+rr-60,rr),outline=tuple(min(255,v+40) for v in c),width=3)
    base=base.convert('RGBA')
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sh)
    cw,ch=840,560; x0,y0=(W-cw)//2,(H-ch)//2
    sd.rounded_rectangle((x0+6,y0+12,x0+cw+6,y0+ch+12),radius=30,fill=(0,0,0,90)); sh=sh.filter(ImageFilter.GaussianBlur(14))
    base=Image.alpha_composite(base,sh); d=ImageDraw.Draw(base)
    d.rounded_rectangle((x0,y0,x0+cw,y0+ch),radius=30,fill=(255,255,255,255))
    mw,mh=cw-70,ch-70; s=min(mw/lg.width,mh/lg.height); lg=lg.resize((max(1,int(lg.width*s)),max(1,int(lg.height*s))),Image.LANCZOS)
    base.alpha_composite(lg,(x0+(cw-lg.width)//2,y0+(ch-lg.height)//2))
    base.convert('RGB').save(out,quality=88)
