import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
LIB='/usr/share/fonts/truetype/liberation/'
def font(name,size):
    import glob
    p=glob.glob('/usr/share/fonts/**/'+name,recursive=True)[0]
    return ImageFont.truetype(p,size)
def text_img(txt,f,color,squeeze=1.0,stroke=0):
    d=ImageDraw.Draw(Image.new('RGBA',(1,1)))
    l,t,r,b=d.textbbox((0,0),txt,font=f,stroke_width=stroke)
    im=Image.new('RGBA',(r-l+4,b-t+4),(0,0,0,0))
    ImageDraw.Draw(im).text((2-l,2-t),txt,font=f,fill=color,stroke_width=stroke,stroke_fill=color)
    if squeeze!=1.0: im=im.resize((int(im.width*squeeze),im.height),Image.LANCZOS)
    return im
src,dst,kind=sys.argv[1:4]
im=Image.open(src).convert('RGB')
d=ImageDraw.Draw(im)
if kind=='combo':
    dark=(30,30,30)
    rows=[(56,500,'Shenzhen | 13 to 16 April',440),(548,1100,'Guangzhou | 15 to 19 April',540)]
    size=42
    while any(d.textlength(t,font=font('LiberationSans-Regular.ttf',size))>m for _,_,t,m in rows): size-=1
    for (x0,x1,txt,maxw) in rows:
        d.rectangle((x0,905,x1,962),fill=(255,255,255))
        d.text((x0+2,948),txt,font=font('LiberationSans-Regular.ttf',size),fill=dark,anchor='ls',stroke_width=1,stroke_fill=dark)
else:
    arr=np.array(im)
    red=tuple(int(v) for v in arr[455:485,47:51].reshape(-1,3).mean(0))
    t=text_img('13 to 16 April',font('LiberationSans-Bold.ttf',36),(255,255,255),squeeze=0.86)
    end=268+t.width+12
    d.rectangle((262,444,end-10,492),fill=red)
    d.rounded_rectangle((end-30,444,end,492),radius=5,fill=red)
    im.paste(t,(268,469-t.height//2),t)
im.save(dst,quality=95)
