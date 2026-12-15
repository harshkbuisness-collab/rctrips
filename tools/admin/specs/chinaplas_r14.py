"""Chinaplas owner PDF R1.4 vs R1.2: 1220 Delhi CZ ₹1,18,500→₹1,24,000 (Zhongtian +5,000, single 29,500); 1170 Chennai+Canton single 30,500→32,000;
NEW Delhi + Canton Fair Phase 1 ₹1,33,000 (CZ360 11 Apr / CZ359 18 Apr, single 32,000) cloned from 1170. Run: python3 specs/chinaplas_r14.py go"""
import sys,re,os;sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from rc import *
from regroup import strip,itin_id,post_pkg
import mk
from gen import flight_desc
S=mk.S; D='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/cpr14/'; os.makedirs(D,exist_ok=True)
FN='Chinaplas 2027'
def dl(url):
    p=D+url.split('/')[-1]
    if not os.path.exists(p): open(p,'wb').write(S.get(url if url.startswith('http') else 'https://rctrips.com/'+url).content)
    return p
def upd_pkg(pid,rep,extra={}):
    p,_=form(S,f'category/package_update/{pid}'); d=dict(p.f); o=dict(extra)
    for k in ('description','sdescription','seo_description'):
        v=d[k]
        for a,b in rep: v=v.replace(a,b)
        if v!=d[k]: o[k]=v
    print('pkg',pid,list(o),post_pkg(pid,44,FN,o))
def upd_it(pid,rep,dayrep=[]):
    iid=itin_id(pid); q,_=form(S,f'itinerary/itinerary_update/{iid}'); o={'category_name':'1','package_name':str(pid),'event':'44'}
    data=[]
    for k,v in q.f:
        if k in ('description','seo_description'):
            for a,b in rep: v=v.replace(a,b)
        if k=='day[]':
            for a,b in dayrep: v=v.replace(a,b)
        data.append((k,o.get(k,v)))
    print('it',pid,S.post(q.action,data=data,allow_redirects=False).status_code)
def upd_hotel(pid,ch):
    pp,_=form(S,f'category/package_update/{pid}'); nm=dict(pp.f)['package_name']; q,_=form(S,f'hotels/update/{pid}')
    o={'category':'1','event_name':'44','destination':f'{nm},{pid}',**ch}
    r=S.post(q.action,data=[(k,o.get(k,v)) for k,v in q.f],allow_redirects=False); q2,_=form(S,f'hotels/update/{pid}')
    print('hotel',pid,r.status_code,[(k,v) for k,v in q2.f if k in ch])
def clone():
    p,u=form(S,'category/package_update/1170'); d=dict(p.f); iid=itin_id(1170)
    q,iu=form(S,f'itinerary/itinerary_update/{iid}'); e=dict(q.f); days=[v for k,v in q.f if k=='day[]']
    dimg=list(dict.fromkeys(re.findall(r'assets/itinerary/[^"\'&]+\.jpg',iu)))
    h,hu=form(S,'hotels/update/1170'); hd=dict(h.f); parts=hu.split('hotels[1][name]')
    himg=[list(dict.fromkeys(re.findall(r'assets/hotel/[^"\']+',x))) for x in parts]
    imgs=re.findall(r'assets/[^"\']+\.(?:jpg|jpeg|png|webp)',u)
    ban=[x for x in imgs if 'banner' in x.lower() or 'cp-' in x.lower()]; th=[x for x in imgs if 'thumb' in x.lower()]
    print('dimg',len(dimg),'himg',[len(x) for x in himg],'ban',ban[:2],'th',th[:2])
    rep=[('Chennai','Delhi'),('CHENNAI','DELHI'),('Singapore Airlines','China Southern Airlines'),('1,35,000','1,33,000')]
    def R(v):
        for a,b in rep: v=v.replace(a,b)
        return v
    days[-1]=days[-1].replace('Transfer to Hong Kong (via Shenzhen Cross Border Coach) Airport','Transfer to Guangzhou Airport')
    legs=[('CZ 360','2027-04-11','DEL 20:20','CAN 04:15+1'),('CZ 359','2027-04-18','CAN 15:35','DEL 19:00')]
    hot=lambda i,rooms: dict(name=hd[f'hotels[{i}][name]'],stars=4,desc=hd[f'hotels[{i}][description]'],rooms=rooms,images=[dl(x) for x in himg[i]])
    FAIR=dict(id=44,name=FN,industry=d['industry_type'],venue=d['location'],slug='chinaplas-2027',country='China',city='Shenzhen',dates=d['duration'])
    sp=dict(fair=FAIR,name='Chinaplas 2027 From Delhi with Canton Fair',start='2027-04-11',end='2027-04-18',price='1,33,000',**{'from':'Delhi'},
      desc_fair=R(d['description']),desc_pkg=R(strip(d['sdescription'])),seo=R(e['seo_description']),kw=R(e['seo_keywords']),
      icons=[k for k in ['tour_manager','hotel','meals','transport','sightseeing','visa','flight','travel_insurance'] if d.get(k)=='1'] or ['tour_manager','hotel','meals','transport','sightseeing','visa','travel_insurance'],
      banner=dl(ban[0]),thumb=dl(th[-1]),duration=e['duration'],facts=e['fact_and_figures'],visa=e['visa'],inc=e['inclusion'],exc=e['exclusion'],point='Delhi',
      days=list(zip(days,[dl(x) for x in dimg][:len(days)])),hotels=[hot(0,[('Standard','Twin',0),('Standard','Single',32000)]),hot(1,[('Standard','Twin',0)])],
      flight=dict(airline='China Southern Airlines',logo='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/cpnew/cz-logo.png',legs=legs,desc=flight_desc('Ex Delhi – China Southern Airlines',legs)))
    assert len(dimg)>=len(days), (len(dimg),len(days))
    return mk.build(sp)
if __name__=='__main__' and 'go' in sys.argv:
    R1=[('₹1,18,500','₹1,24,000')]
    upd_pkg(1220,R1,{'price':'1,24,000','discount':'1,24,000'}); upd_it(1220,R1)
    upd_hotel(1220,{'hotels[1][rooms][0][charges]':'5000','hotels[1][rooms][1][charges]':'29500'})
    upd_hotel(1170,{'hotels[0][rooms][1][charges]':'32000'})
    for pid in (1166,1169,1172): upd_pkg(pid,R1); upd_it(pid,R1)
    print('NEW',clone())
