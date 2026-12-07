"""Canton Phase 2 R1 (owner PDF): Delhi only CX ₹1,18,000; new Delhi+Macau ₹1,35,000. Run: python3 specs/canton_p2_r1.py [go]"""
import sys,re,os; sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
import mk, regroup
from rc import *
from regroup import pform,post_pkg,itin_id,set_block,block
ns={}; exec(open('specs/canton_p2.py').read(),ns); c1={}; exec(open('specs/canton.py').read(),c1)
S=mk.S; day=ns['day']; U=ns['U']; PU=ns['PU']; V=ns['V']
FID,FN=70,'Canton Fair China 2027'; regroup.FN=FN
NAME='Canton Fair 2027 Phase 2 From Delhi with Macau'
def spec():
    legs=[('CX 698','2027-04-21','DEL 22:45','HKG 06:40+1'),('CX 4905 Shuttle','2027-04-22','HKG 08:30','HKM (Macau) 09:15'),('CZ 359','2027-04-26','CAN 15:35','DEL 19:00')]
    sp=ns['mk'](False,'Delhi','Cathay Pacific & China Southern','cxcz.png','1,35,000',legs,'2027-04-21','2027-04-26',NAME,[('Cathay Pacific & China Southern','₹1,35,000*')])
    sp['desc_pkg']=sp['desc_pkg'].replace('₹19,500*','₹28,000*')
    ra=dict(c1['RA']); ra['rooms']=[('Standard','Twin',0),('Standard','Single',28000)]
    di=ns['DI'](28000); sp['hotels']=[ra,di]
    sp['visa']='Passport clear scan copy with at least 6 months validity//Passport size current clear visible photo//144 hour Visa charges are included//No Hong Kong Pre-Arrival Registration (PAR) needed – arrival via Macau'
    inc=sp['inc'].split('\r\n'); inc[0]="03 night's accommodation in Guangzhou & 01 night in Macau at the mentioned hotels."
    inc=[x.replace('Return airport transfers by Shenzhen cross-border coach as per group.','Airport transfers as per the itinerary with group; Macau – Guangzhou transfer via Gongbei border by cross-border coach.') for x in inc]
    inc+=['Macau extension: 1 night accommodation with breakfast at Regency Art Hotel Macau.','1 lunch & 1 dinner at an Indian restaurant in Macau.','Macau city tour including Macau Tower.']
    sp['inc']='\r\n'.join(inc)
    sp['days']=[(day('21 – 22 April 2027','Arrival in Macau & Macau City Tour',['Arrive at Macau (HKM) & transfer to an Indian restaurant for lunch.','Check-in to the hotel.','Proceed for a Macau city tour, including Macau Tower.','Dinner at an Indian restaurant & overnight stay at the hotel.']),U+'cf-day-macau.jpg'),
      (day('23 April 2027','Macau to Guangzhou & Visit CANTON FAIR 2027',['Breakfast & early check-out from the hotel.','Proceed to Gongbei Border (Macau Barrier Gate).','Cross-border coach pick-up & transfer to CANTON FAIR 2027.','Transfer to the hotel & check-in.','Dinner at the comfort of the hotel & overnight stay.']),PU+'psc-day-expo-hall.jpg'),
      ns['it'](False)[2],ns['it'](False)[3],
      (day('26 April 2027','Departure',['Breakfast at the hotel & check-out.','Transfer to Guangzhou airport, return back to India. Tour ends.']),PU+'psc-day-departure.jpg')]
    sp['seo']=f'{NAME}: Macau city tour + Canton Fair Phase 2, 23 - 27 April 2027, Guangzhou. 04 Nights 05 Days package with flights, hotels, visa, meals & transfers. From ₹1,35,000.'
    sp['kw']+=', Canton Fair 2027 Macau'
    return sp
def fix1213():
    p,_=pform(1213); d=dict(p.f); sd=d['sdescription']
    sd=re.sub(r'<div style="display:flex;flex-wrap:wrap;gap:22px">.*?</div></div></div>',__import__('merge').tiles([('Cathay Pacific','₹1,18,000*'),('Single Supplement','₹19,500*')]),sd,count=1,flags=re.S)
    sd=sd.replace('₹1,16,000*','₹1,18,000*')
    print('1213 pkg',post_pkg(1213,FID,FN,{'price':'1,18,000','discount':'1,18,000','sdescription':sd,'description':d['description'].replace('₹1,16,000*','₹1,18,000*')}))
    iid=itin_id(1213); q,_=form(S,f'itinerary/itinerary_update/{iid}'); e=dict(q.f)
    o={'category_name':'1','package_name':'1213','event':str(FID),'description':regroup.strip(sd)}
    data=[(k,o.get(k,v).replace('Transfer to Guangzhou / Hong Kong airport','Transfer to Hong Kong airport via Shenzhen cross-border coach') if k=='day[]' else o.get(k,v)) for k,v in q.f]
    print('1213 it',S.post(q.action,data=data,allow_redirects=False).status_code)
if __name__=='__main__' and 'go' in sys.argv:
    fix1213(); print('flight 388 inactive',S.post(B+'flight/status',data={'id':'388','newStatus':'0'}).status_code)
    pid=mk.build(spec()); print('NEW',pid)
    # Delhi group: 1213 hub + Macau option
    ph='canton-fair-china-2027-phase-2'
    post_pkg(pid,FID,FN,{'parent_name':ph+'-delhi'})
    from thumb import make
    out=os.environ['RC_WORKDIR']+f'thumbs/canton-fair-2027-phase-2-delhi-{pid}-thumb.jpg'
    make(os.environ['RC_WORKDIR']+'up/canton-fair-2027-banner.jpg',out,'CANTON FAIR 2027 PHASE 2','DELHI','+ MACAU')
    print('thumb',post_pkg(pid,FID,FN,{},thumb=out))
    hs=open('specs/canton_hubs.py').read(); g={}
    exec(hs[hs.find('def item'):hs.find('c1=load')],{**globals(),**{'pform':pform,'itin_id':itin_id,'form':form,'mk':mk,'html':__import__('html'),'MARK_S':regroup.MARK_S,'MARK_E':regroup.MARK_E,'date':__import__('datetime').date}},g)
    from datetime import date
    its=[g['item'](x) for x in (1213,pid)]
    for x in (1213,pid): set_block(x,FID,block('Canton Fair 2027 Phase 2','Delhi',its,x)); print('block',x)
    set_block(1218,FID,g['hubblock']('Canton Fair 2027 Phase 2',[g['item'](1213),g['item'](1215)])); print('hub 1218')
    p,_=pform(1218); d=dict(p.f)
    print('1218',post_pkg(1218,FID,FN,{k:d[k].replace('₹1,16,000*','₹1,18,000*') for k in ('sdescription','description')}))
