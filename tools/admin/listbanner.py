import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy import ndimage as nd
K=2;W,H=1900*K,633*K
RED=(193,55,59);GOLD=(212,165,55);DARK=(70,35,37)
src=np.asarray(Image.open('tb/o2/banner2_rc.png').convert('RGB')).astype(int)
r,g,b=src[...,0],src[...,1],src[...,2]
im=Image.new('RGB',(W,H),(250,244,243));d=ImageDraw.Draw(im)
# map dots
gray=(abs(r-g)<10)&(abs(g-b)<10)&(r>140)&(r<238);gray[:, :1000]=False
lab,n=nd.label(gray);cs=nd.center_of_mass(gray,lab,range(1,n+1));sz=nd.sum(gray,lab,range(1,n+1))
for (cy,cx),s in zip(cs,sz):
    if 3<=s<=60: R=2.6*K; d.ellipse([cx*K-R,cy*K-R,cx*K+R,cy*K+R],fill=(206,200,200))
# India
gold=((r>185)&(g>125)&(g<215)&(b<110)).astype(float);gold[:, :1300]=0
m=Image.fromarray((gold*255).astype('uint8')).resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5))
m=m.point(lambda v:255 if v>110 else 0);im.paste(Image.new('RGB',(W,H),GOLD),(0,0),m)
F='/usr/share/fonts/opentype/inter/';f=lambda n,s:ImageFont.truetype(F+n,s*K)
FA=lambda s:ImageFont.truetype('fa/fa-solid-900.ttf',s*K)
O=(1484,372)
pins={'Frankfurt':((1210,201),(18,-30)),'Dubai':((1329,330),(-86,-34)),'Shanghai':((1670,251),(22,-26)),'Guangzhou':((1650,293),(24,-16)),'Taipei':((1690,338),(22,-8))}
def dash(p0,p1,lift):
    c=((p0[0]+p1[0])/2,min(p0[1],p1[1])-lift);pts=[]
    for t in np.linspace(0,1,400):
        x=(1-t)**2*p0[0]+2*(1-t)*t*c[0]+t*t*p1[0];y=(1-t)**2*p0[1]+2*(1-t)*t*c[1]+t*t*p1[1];pts.append((x*K,y*K))
    L=0;on=True;seg=[pts[0]]
    for a,b2 in zip(pts,pts[1:]):
        L+=np.hypot(b2[0]-a[0],b2[1]-a[1]);seg.append(b2)
        if L>(11*K if on else 8*K):
            if on: d.line(seg,fill=RED,width=3*K)
            on=not on;L=0;seg=[b2]
for name,(p,off) in pins.items():
    dash(O,(p[0],p[1]-4),55 if name in('Frankfurt',) else 35)
for name,(p,off) in pins.items():
    x,y=p[0]*K,p[1]*K;R=11*K
    d.polygon([(x,y),(x-R*0.8,y-R*1.4),(x+R*0.8,y-R*1.4)],fill=RED);d.ellipse([x-R,y-2.6*R,x+R,y-0.6*R],fill=RED)
    d.ellipse([x-4*K,y-1.6*R-4*K,x+4*K,y-1.6*R+4*K],fill='white')
    d.text((x+off[0]*K,y+off[1]*K),name,font=f('Inter-Bold.otf',23),fill=RED,anchor='lm')
pl=Image.new('L',(80*K,80*K),0);ImageDraw.Draw(pl).text((40*K,40*K),'',font=FA(40),fill=255,anchor='mm')
pl=pl.rotate(15,resample=Image.BICUBIC);im.paste(Image.new('RGB',pl.size,RED),(1415*K,200*K),pl)
# left text
d.text((60*K,180*K),'Trade Fair Tours 2027',font=f('Inter-ExtraBold.otf',82),fill=RED,anchor='ls')
d.rounded_rectangle([62*K,214*K,222*K,221*K],radius=3*K,fill=GOLD)
d.text((62*K,282*K),"Group Business Tours from India to the World's Leading Exhibitions",font=f('Inter-SemiBold.otf',29),fill=DARK,anchor='ls')
bx,by,bw,bh=60,340,980,140
d.rounded_rectangle([bx*K,by*K,(bx+bw)*K,(by+bh)*K],radius=10*K,fill=RED)
items=[('','Flights'),('','Hotels'),('','Visa'),('','Indian Meals'),('','Tour Manager')]
cw=bw/5
for i,(ic,t) in enumerate(items):
    cx=(bx+cw*i+cw/2)*K
    d.text((cx,(by+52)*K),ic,font=FA(44),fill='white',anchor='mm')
    d.text((cx,(by+108)*K),t,font=f('Inter-Bold.otf',23),fill='white',anchor='mm')
    if i: d.line([((bx+cw*i)*K,(by+28)*K),((bx+cw*i)*K,(by+bh-28)*K)],fill=GOLD,width=2*K)
d.rectangle([0,H-8*K,W,H],fill=RED)
im.save('tb/list_crisp_2x.png')
im.resize((1900,633),Image.LANCZOS).save('up/trade-fair-tours-2027-banner-v2.jpg',quality=92)
im.resize((1900,633),Image.LANCZOS).save('tb/chk.png')
