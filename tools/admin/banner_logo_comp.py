from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
F='/usr/share/fonts/opentype/inter/'
def f(n,s): return ImageFont.truetype(F+n,s)
def load_logo(p,white_to_alpha=True):
    s0=Image.open(p).convert('RGBA'); bg=Image.new('RGBA',s0.size,'white'); bg.alpha_composite(s0); im=bg.convert('RGB'); a=np.array(im).astype(int)
    al=np.clip((255-a.min(2))*2.2,0,255).astype('uint8') if white_to_alpha else np.full(a.shape[:2],255,'uint8')
    r=im.convert('RGBA'); r.putalpha(Image.fromarray(al)); return r.crop(r.getbbox())
def pill(d,cx,y,text,fill,fg='white',size=26):
    ft=f('Inter-Bold.otf',size); w=d.textlength(text,font=ft); h=size+26
    d.rounded_rectangle([cx-w/2-28,y,cx+w/2+28,y+h],h//2,fill=fill); d.text((cx,y+h/2),text,font=ft,fill=fg,anchor='mm')
def make(art,out,logo,lw,year,ycol,date,pcol,side=False,cx=330):
    im=Image.open(art).convert('RGB').resize((2000,672),Image.LANCZOS); d=ImageDraw.Draw(im)
    lg=logo; s=lw/lg.width; lg=lg.resize((lw,round(lg.height*s)),Image.LANCZOS)
    yf=f('Inter-Black.otf',120)
    if side:  # logo left, year right of it
        yw=d.textlength(year,font=yf); tot=lg.width+30+yw; x0=cx-tot/2; y0=150
        im.paste(lg,(int(x0),y0),lg); d.text((x0+lg.width+30,y0+lg.height/2),year,font=yf,fill=ycol,anchor='lm'); yb=y0+lg.height+40
    else:
        y0=120; im.paste(lg,(int(cx-lg.width/2),y0),lg); yb=y0+lg.height+20
        d.text((cx,yb),year,font=yf,fill=ycol,anchor='mt'); yb+=135
    pill(d,cx,yb,date,pcol)
    im.save(out,quality=90)
