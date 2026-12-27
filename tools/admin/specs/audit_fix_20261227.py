# Fixes from the 27 Dec 2026 audit (website vs owner PDFs). Backups: backup/audit_20261227/
import sys,os,re,json; H=os.path.join(os.path.dirname(__file__),'..'); sys.path.insert(0,H)
from rc import *; from regroup import itin_id
S=sess(); BK=os.path.join(H,'backup','audit_20261227')
AIR='Return economy class airfare on the mentioned airline (as per flight details).'
CITY='City tour with shopping drop as per group.'
RAT='Return airport transfer as per group.'
FID={'Canton':70,'Chinaplas':44,'CAC':35,'Printing':47}
P1=[1184,1185,1186,1188,1189,1190,1217]; CP=[1165,1166,1168,1169,1170,1171,1172,1220,1221,1238]
P23=[1213,1215,1216,1218,1222,1229,1230,1231,1237]; PSC=[1174,1175,1176,1177,1178]
def lines(s): return [x for x in re.split(r'\r?\n',s) if x.strip()]
def fix(pid):
    iid=itin_id(pid); q,_=form(S,f'itinerary/itinerary_update/{iid}'); e=dict(q.f)
    if not e: sys.exit('LOGIN EXPIRED')
    p,_=form(S,f'category/package_update/{pid}'); name=dict(p.f)['package_name']
    json.dump(q.f,open(f'{BK}/itin{iid}_pkg{pid}.json','w'),ensure_ascii=False)
    inc,exc=lines(e['inclusion']),lines(e['exclusion']); ch=[]
    if pid in P1+CP+P23+[1015]:
        n=len(exc); exc=[x for x in exc if not re.match(r'\s*Airfare:',x)]
        if len(exc)<n: ch.append('removed "Airfare: land package" exclusion')
        if not any(re.search(r'air ?fare',x,re.I) for x in inc): inc.insert(0,AIR); ch.append('added airfare inclusion')
    if pid in CP and not any(x.strip().lower().startswith('city tour') for x in inc):
        i=next((k+1 for k,x in enumerate(inc) if 'Indian' in x and 'inner' in x),len(inc)); inc.insert(i,CITY); ch.append('added city tour')
    if pid in PSC and not any(re.match(r'\s*Return airport transfer',x,re.I) for x in inc):
        i=next((k+1 for k,x in enumerate(inc) if 'Airport taxes' in x),1); inc.insert(i,RAT); ch.append('added return airport transfer')
    if not ch: print(pid,name,'no change'); return
    fid=next(v for k,v in FID.items() if name.startswith(k))
    o={'category_name':'1','package_name':str(pid),'event':str(fid),'inclusion':'\r\n'.join(inc),'exclusion':'\r\n'.join(exc)}
    r=S.post(q.action,data=[(k,o.get(k,v)) for k,v in q.f],allow_redirects=False); print(pid,name,r.status_code,'; '.join(ch))
def cac1212():
    p,_=form(S,'category/package_update/1212'); d=dict(p.f); json.dump(p.f,open(f'{BK}/pkg1212.json','w'),ensure_ascii=False)
    o={'category_name':'1','subcategory_name':'5','event':'35,CAC Agrochem 2027','price':'1,21,500','discount':'1,21,500',
       'description':d['description'].replace('1,16,500','1,21,500'),'seo_description':d['seo_description'].replace('1,16,500','1,21,500')}
    print('1212 price',S.post(p.action,data=[(k,o.get(k,v)) for k,v in p.f],allow_redirects=False).status_code)
    h,_=form(S,'hotels/update/1212'); json.dump(h.f,open(f'{BK}/hotel1212.json','w'),ensure_ascii=False)
    o={'category':'1','event_name':'35','destination':f"{d['package_name']},1212",'hotels[0][rooms][1][charges]':'22500','hotels[1][rooms][1][charges]':'25500'}
    print('1212 hotel',S.post(h.action,data=[(k,o.get(k,v)) for k,v in h.f],allow_redirects=False).status_code)
if __name__=='__main__':
    for pid in P1+CP+P23+PSC+[1015]: fix(pid)
    cac1212()
