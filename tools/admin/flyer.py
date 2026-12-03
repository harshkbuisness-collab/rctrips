import sys,os,json
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
D='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'
K=2; W,H=869*K,506*K
IF='/usr/share/fonts/opentype/inter/'; FA=D+'fly/fa/package/webfonts/fa-solid-900.ttf'
def F(n,s): return ImageFont.truetype(IF+n,int(s*K))
def fa(s): return ImageFont.truetype(FA,int(s*K))
def P(v): return int(v*K)
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def circle(img,cx,cy,r,ring,ringc=(255,255,255),shadow=True,base=None):
    s=2*r; im=img.copy(); w,h=im.size; m=min(w,h); im=im.crop(((w-m)//2,(h-m)//2,(w-m)//2+m,(h-m)//2+m)).resize((s,s),Image.LANCZOS)
    mk=Image.new('L',(s*4,s*4),0); ImageDraw.Draw(mk).ellipse([0,0,s*4-1,s*4-1],fill=255); mk=mk.resize((s,s),Image.LANCZOS)
    if shadow:
        sh=Image.new('RGBA',base.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse([cx-r-ring+P(4),cy-r-ring+P(8),cx+r+ring+P(4),cy+r+ring+P(8)],fill=(0,0,0,90)); sh=sh.filter(ImageFilter.GaussianBlur(P(10))); base.alpha_composite(sh)
    rr=r+ring; rg=Image.new('L',(rr*8,rr*8),0); ImageDraw.Draw(rg).ellipse([0,0,rr*8-1,rr*8-1],fill=255); rg=rg.resize((2*rr,2*rr),Image.LANCZOS)
    base.paste(Image.new('RGBA',(2*rr,2*rr),ringc+(255,)),(cx-rr,cy-rr),rg)
    base.paste(im.convert('RGBA'),(cx-r,cy-r),mk)
def fit(im,mw,mh):
    s=min(mw/im.width,mh/im.height); return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
def wrap(d,t,f,mw):
    out=[];line=''
    for w in t.split():
        if d.textlength((line+' '+w).strip(),font=f)<=mw: line=(line+' '+w).strip()
        else: out.append(line); line=w
    out.append(line); return out
RC=Image.open(D+'rcl/rctrips_official_hr.png').convert('RGBA')
def rc_white():
    im=RC.copy(); px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if not (r>140 and g<100 and b<100) and a>0 and max(r,g,b)<200: px[x,y]=(255,255,255,a)
    return im
RCW=rc_white()
can=Image.open(D+'cr/ex-003.png').convert('RGB'); RED=can.crop((451,47,681,283))
def make(c,out):
    acc=hexc(c['accent']); dark=hexc(c['dark']); hl=hexc(c.get('hl','#F5D76E'))
    photo=Image.open(c['photo']).convert('RGB')
    base=Image.new('RGBA',(W,H),(255,255,255,255))
    # faint background photo on right half, fading to white on the left
    bg=photo.resize((P(560),P(560)),Image.LANCZOS).crop((0,P(40),P(560),P(500))).filter(ImageFilter.GaussianBlur(P(2)))
    m=Image.new('L',bg.size,0); dm=ImageDraw.Draw(m)
    for x in range(bg.width): dm.line([(x,0),(x,bg.height)],fill=int(150*min(1,x/(bg.width*0.55))))
    wbg=Image.new('RGBA',bg.size,(255,255,255,255)); wbg.paste(bg,(0,0),m); base.paste(wbg,(W-bg.width,0))
    d=ImageDraw.Draw(base)
    # top-right accent corner
    d.polygon([(P(690),0),(W,0),(W,P(300)),(P(830),P(170))],fill=acc+(255,))
    # circles
    circle(photo,P(650),P(268),P(178),P(9),base=base)
    sm=photo.crop((int(photo.width*0.05),int(photo.height*0.45),int(photo.width*0.55),int(photo.height*0.95)))
    circle(sm,P(500),P(330),P(78),P(6),base=base)
    d=ImageDraw.Draw(base)
    # Red Carpet logo
    rl=RED.resize((P(148),P(152)),Image.LANCZOS); base.paste(rl,(P(706),P(14)))
    # fair logo
    lg=Image.open(c['logo']).convert('RGBA'); LW,LH=c.get('logo_w',250)*1.3,c.get('logo_h',80)*1.3
    lg=fit(lg,P(LW),P(LH))
    base.alpha_composite(lg,(P(50),P(28)+(P(LH)-lg.height)//2))
    y=P(28)+P(LH)+P(20)
    d.text((P(52),y),c['dates'],font=F('Inter-Bold.otf',32),fill=(25,25,25)); y+=P(50)
    fv=F('Inter-Medium.otf',24)
    for ln in wrap(d,c['venue'],fv,P(415))[:3]: d.text((P(52),y),ln,font=fv,fill=(35,35,35)); y+=P(31)
    # highlights strip
    sx0,sy0,sx1,sy1=P(40),P(350),P(470),P(446)
    d.rounded_rectangle([P(40),P(306),P(262),P(362)],P(18),fill=dark+(255,))
    d.text((P(58),P(313)),'Package Highlights',font=F('Inter-Bold.otf',20),fill=hl)
    d.rounded_rectangle([sx0,sy0,sx1,sy1],P(16),fill=acc+(255,))
    items=c.get('items',[('','Flights'),('','Transport'),('','Hotel Stay'),('','Meals'),('','Sightseeing'),('','24x7'+chr(10)+'Support')])
    cw=(sx1-sx0)/len(items)
    for i,(ic,lb) in enumerate(items):
        cx=sx0+cw*i+cw/2
        f1=fa(29); tw=d.textlength(ic,font=f1); d.text((cx-tw/2,sy0+P(12)),ic,font=f1,fill='white')
        f2=F('Inter-Bold.otf',10.8); lines=lb.split(chr(10))
        for k,l2 in enumerate(lines):
            tw=d.textlength(l2,font=f2); d.text((cx-tw/2,sy0+P(56 if len(lines)==1 else 50)+k*P(14)),l2,font=f2,fill='white')
        if i: d.line([(sx0+cw*i,sy0+P(16)),(sx0+cw*i,sy1-P(16))],fill=(255,255,255,140),width=P(1))
    # BOOK NOW badge
    bx,by,br=P(800),P(392),P(64)
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([bx-br,by-br+P(5),bx+br,by+br+P(5)],fill=(0,0,0,100)); sh=sh.filter(ImageFilter.GaussianBlur(P(6))); base.alpha_composite(sh)
    d=ImageDraw.Draw(base); d.ellipse([bx-br,by-br,bx+br,by+br],fill=(255,255,255,255)); d.ellipse([bx-br+P(5),by-br+P(5),bx+br-P(5),by+br-P(5)],fill=acc+(255,))
    t=Image.new('RGBA',(2*br,2*br),(0,0,0,0)); td=ImageDraw.Draw(t); fb=F('Inter-Black.otf',28)
    for j,s in enumerate(('BOOK','NOW')):
        tw=td.textlength(s,font=fb); td.text((br-tw/2,br-P(35)+j*P(32)),s,font=fb,fill='white')
    t=t.rotate(14,resample=Image.BICUBIC); base.alpha_composite(t,(bx-br,by-br))
    # bottom bar
    d=ImageDraw.Draw(base); d.rectangle([0,P(454),W,H],fill=dark+(255,))
    r=fit(RCW,P(140),P(40)); base.alpha_composite(r,(P(22),P(480)-r.height//2))
    fb=F('Inter-Bold.otf',20); fi=fa(18)
    for x,ic,txt in ((P(188),'','+91 72900 12474'),(P(412),'','info@rctrips.com'),(P(648),'','www.rctrips.com')):
        d.text((x,P(469)),ic,font=fi,fill='white'); d.text((x+P(28),P(466)),txt,font=fb,fill='white')
    base.convert('RGB').save(out,quality=92)
if __name__=='__main__':
    cfg=json.load(open(sys.argv[1]))
    for c in cfg:
        if len(sys.argv)>2 and c['id'] not in sys.argv[2:]: continue
        make(c,D+'fly/out/'+c['id']+'.jpg'); print('ok',c['id'])
