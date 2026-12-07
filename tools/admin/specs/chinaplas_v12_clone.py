import sys,re,os;sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from rc import *
from regroup import strip,itin_id
from merge import tiles
import mk
from gen import flight_desc
S=mk.S; D='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/cpnew/'
def dl(url,name):
    p=D+name
    if not os.path.exists(p): open(p,'wb').write(S.get(url if url.startswith('http') else 'https://rctrips.com/'+url).content)
    return p
p,u=form(S,'category/package_update/1168'); d=dict(p.f)
q,iu=form(S,'itinerary/itinerary_update/388'); e=dict(q.f); days=[v for k,v in q.f if k=='day[]']
dimg=re.findall(r'assets/itinerary/[^"\'&]+-1168-d\d\.jpg',iu); dimg=list(dict.fromkeys(dimg))
h,hu=form(S,'hotels/update/1168'); hd=dict(h.f)
parts=hu.split('hotels[1][name]')
himg=[list(dict.fromkeys(re.findall(r'assets/hotel/[^"\']+',x))) for x in parts]
def logo(fl):
    _,x=form(S,f'flight/update/{fl}'); return 'https://rctrips.com/'+re.findall(r'assets/airline/logo/[^"]+',x)[0]
FAIR=dict(id=44,name='Chinaplas 2027',industry=d['industry_type'],venue=d['location'],slug='chinaplas-2027',country='China',city='Shenzhen',dates='13 - 16 April 2027')
def hotel(i,rooms):
    return dict(name=hd[f'hotels[{i}][name]'],stars=4,desc=hd[f'hotels[{i}][description]'],rooms=rooms,images=[dl(x,x.split('/')[-1]) for x in himg[i]])
def spec(city,code,airline,price,start,end,legs,flog,day1,day5,hotels):
    sd=strip(d['sdescription']).replace('Mumbai',city).replace('MUMBAI',city.upper())
    sd=re.sub(r'<div style="display:flex;flex-wrap:wrap;gap:22px">.*?</div></div></div>',tiles([(airline,'₹'+price+'*'),('Travel Dates',f'{int(start[-2:])} – {int(end[-2:])} April 2027'),('Duration','4 Nights / 5 Days')]),sd,count=1,flags=re.S)
    name=f'Chinaplas 2027 From {city}'
    seo=f'Chinaplas 2027 (13–16 Apr 2027, Shenzhen) tour package from {city}: 4N/5D incl. hotel, visa, dinners, fair transfers. From ₹{price}. Enquire now.'
    dd=[day1]+days[1:4]+[day5]
    return dict(fair=FAIR,name=name,start=start,end=end,price=price,**{'from':city},desc_fair=sd,desc_pkg=sd,seo=seo,
      kw=e['seo_keywords'].replace('Mumbai',city),icons=['tour_manager','hotel','meals','transport','sightseeing','visa','travel_insurance'],
      banner=dl('assets/cp-banner-1500x60031.jpg','banner.jpg'),thumb=dl('assets/chinaplas-2027-mumbai-1168-thumb1.jpg','thumb.jpg'),duration='04 Nights 05 Days',
      facts=e['fact_and_figures'],visa=e['visa'],inc=e['inclusion'],exc=e['exclusion'],point=city,
      days=list(zip(dd,[dl(x,x.split('/')[-1]) for x in dimg])),hotels=hotels,
      flight=dict(airline=airline,logo=dl(logo(flog),code+'-logo.png'),legs=legs,desc=flight_desc(f'Ex {city} – {airline}',legs)))
GZ1=' <ul><strong class="text-muted">12 April 2027 – Arrival in Guangzhou</strong><br> Arrive at Guangzhou Airport.<br> Transfer to the hotel in Shenzhen.<br> Dinner at the comfort of the hotel & overnight stay. </ul>'
GZ5=days[4]
HK5=' <ul><strong class="text-muted">16 April 2027 – Departure</strong><br> Breakfast at the hotel & check-out from the hotel.<br> Transfer to Hong Kong Airport via Shenzhen Cross Border Coach, return back to India. </ul>'
HIE=lambda s:hotel(0,[('Standard','Twin',0),('Standard','Single',s)])
SPECS=[
 spec('Delhi','cz','China Southern Airlines','1,18,500','2027-04-11','2027-04-16',[('CZ 360','2027-04-11','DEL 20:20','CAN 04:15+1'),('CZ 359','2027-04-16','CAN 15:35','DEL 19:00')],328,GZ1,GZ5,
      [HIE(22500),hotel(1,[('Standard','Twin',5500),('Standard','Single',30000)])]),
 spec('Bangalore','cx','Cathay Pacific Airlines','1,20,000','2027-04-12','2027-04-17',[('CX 624','2027-04-12','BLR 01:15','HKG 09:30'),('CX 623','2027-04-16','HKG 20:35','BLR 00:10+1')],351,days[0],HK5,[HIE(22500)]),
]
if __name__=='__main__':
    print(days[0][:200]); print(days[4][:200]); print(dimg); print(himg); print(hd['hotels[0][name]'])
    if 'go' in sys.argv:
        for sp in SPECS: print(sp['name'],mk.build(sp))
