import sys,os; sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from hero_slide import make
SP='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'; U=SP+'up/'; L=SP+'hlogo/'; O=SP+'hero2/'
def cr(w,h): cw=int(h*860/630); return (w-cw,0,w,h)
J=[('chinaplas-2027',U+'chinaplas-2027-banner-new.jpg',cr(2000,672),L+'cps.png',520,'Plastics & Rubber Expo','13 – 16 April 2027','Shenzhen, China','₹1,08,000'),
 ('appp-expo-2027',U+'appp-expo-2027-banner.jpg',cr(2164,727),SP+'lg/appp-expo-2027.png',500,'Advertising & Print Expo','3 – 6 March 2027','Shanghai, China','₹1,20,000'),
 ('cac-2027',SP+'hx/cac/out.png',None,L+'cac.png',300,'Agrochemical Expo','24 – 26 March 2027','Shanghai, China','₹1,16,500'),
 ('whx-dubai-2027',SP+'hx/whx/out.png',None,L+'whx.png',470,'Healthcare & Medical Expo','25 – 28 January 2027','Dubai, UAE','₹1,09,000'),
 ('itma-2027',SP+'hx/itma/out.png',None,SP+'lg/itma-hannover-2027.png',200,'Textile Technology Expo','16 – 22 September 2027','Hannover, Germany','₹1,35,000'),
 ('gulfood-2027',SP+'hx/gulfood/out.png',None,SP+'lg/gulfood-2027.png',330,'Food & Beverage Expo','15 – 19 March 2027','Dubai, UAE','₹65,000'),
 ('achema-2027',SP+'hx/achema/out.png',None,L+'achema.png',520,'Process Industry Expo','14 – 18 June 2027','Frankfurt, Germany','₹1,15,000')]
from PIL import Image
for n,art,c,lg,lw,t,dt,pl,pr in J:
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    if not os.path.exists(art): print('skip',n); continue
    if c is None:
        w,h=Image.open(art).size; ch=min(h,int(w*630/860)); c=(w-int(ch*860/630),(h-ch)//2,w,(h-ch)//2+ch)
    make(art,c,lg,lw,t,[('DATES',dt)],pl,'Business Tour Packages from India','From '+pr+'*',O+n+'-hero',lh=150 if 'itma' in n else 120)
    print(n,os.path.getsize(O+n+'-hero.webp')//1024,'KB')
