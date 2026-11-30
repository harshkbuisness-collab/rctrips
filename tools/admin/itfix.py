import sys,os,re; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess(); iid,pid,fid=sys.argv[1:4]; reps=[a.split('=>',1) for a in sys.argv[4:]]
p,_=form(S,f'itinerary/itinerary_update/{iid}')
ov={'category_name':'1','package_name':pid,'event':fid}
data=[]
for k,v in p.f:
    v=ov.get(k,v)
    for a,b in reps: v=v.replace(a,b)
    data.append((k,v))
r=S.post(p.action,data=data,allow_redirects=False)
q,t=form(S,f'itinerary/itinerary_update/{iid}')
print(iid,r.status_code,[(a[0],a[1][:50],b[1][:50]) for a,b in zip(p.f,q.f) if a!=b][:4],'imgs',len(re.findall(r'assets/itinerary/',t)))
