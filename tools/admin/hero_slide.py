"""Homepage hero slide 1550x630: text left (white), art right with soft fade."""
import sys; sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from banner_logo_comp import load_logo,f
W,H=1550,630; RED=(193,55,59); DK=(31,41,55); GR=(100,116,139)
def make(art,crop,logo,lw,title,dates,place,line,price,out,accent=RED,lh=140):
    im=Image.new('RGB',(W,H),'white')
    a=Image.open(art).convert('RGB').crop(crop); aw=860; a=a.resize((aw,H),Image.LANCZOS)
    m=np.ones((H,aw),'float32'); fw=300; m[:,:fw]=np.linspace(0,1,fw)[None,:]**1.6
    im.paste(a,(W-aw,0),Image.fromarray((m*255).astype('uint8')))
    d=ImageDraw.Draw(im); x=80
    lg=load_logo(logo); A=np.array(lg); A[...,3]=np.where(A[...,:3].min(2)>225,0,A[...,3]); lg=Image.fromarray(A); s=min(lw/lg.width,lh/lg.height); lg=lg.resize((round(lg.width*s),round(lg.height*s)),Image.LANCZOS); n=len(dates); blk=lg.height+22+84+n*(48 if n>2 else 52)+(44 if n>2 else 50)+(48 if n>2 else 52)+56; y0=max(40,int((586-blk)/2)); im.paste(lg,(x,y0),lg); y=y0+lg.height+22
    ts=58
    while d.textlength(title,font=f('Inter-Black.otf',ts))>620: ts-=2
    d.text((x,y+(58-ts)//2),title,font=f('Inter-Black.otf',ts),fill=DK); y+=84
    for lab,val in dates:
        d.rounded_rectangle([x,y,x+118,y+40],8,fill=accent); d.text((x+59,y+20),lab,font=f('Inter-Bold.otf',20),fill='white',anchor='mm')
        d.text((x+134,y+20),val,font=f('Inter-SemiBold.otf',28),fill=DK,anchor='lm'); y+=(48 if len(dates)>2 else 52)
    d.text((x,y+4),'●  '+place,font=f('Inter-Medium.otf',22),fill=GR); y+=(44 if len(dates)>2 else 50)
    d.text((x,y),line,font=f('Inter-SemiBold.otf',26),fill=accent); y+=(48 if len(dates)>2 else 52)
    ft=f('Inter-Bold.otf',26); pw=d.textlength(price,font=ft)
    d.rounded_rectangle([x,y,x+pw+48,y+56],28,outline=accent,width=3,fill='white'); d.text((x+24+pw/2,y+28),price,font=ft,fill=accent,anchor='mm')
    bx=x+pw+70; bt='Enquire Now  ›'; bw=d.textlength(bt,font=ft)
    d.rounded_rectangle([bx,y,bx+bw+56,y+56],28,fill=accent); d.text((bx+28+bw/2,y+28),bt,font=ft,fill='white',anchor='mm')
    # bottom strip
    d.rectangle([0,H-44,W,H],fill=RED)
    d.text((W/2,H-22),'Flights  •  Hotel  •  Visa  •  Meals  •  Fair Transfers  •  Tour Manager',font=f('Inter-SemiBold.otf',20),fill='white',anchor='mm')
    im.save(out+'.png'); im.save(out+'.webp','WEBP',quality=86,method=6)
if __name__=='__main__':
    SP='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'
    make(SP+'up/canton-fair-2027-banner.jpg',(1185,0,2164,727),SP+'offlogo/canton_logo.png',470,'CANTON FAIR 2027',
         [('PHASE 1','15 – 19 April 2027'),('PHASE 2','23 – 27 April 2027'),('PHASE 3','1 – 5 May 2027')],'Guangzhou, China','Business Tour Packages from India','From ₹1,10,000*',SP+'hero2/canton-fair-2027-hero')
