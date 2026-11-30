import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess(); tid=sys.argv[1]; ov=dict(a.split('=',1) for a in sys.argv[2:])
p,_=form(S,f'tradefair/tradefair_update/{tid}','tradefair_update')
ov={'category_name':'1','subcategory_name':'5',**ov}
data=[(k,ov.get(k,v)) for k,v in p.f]
r=S.post(p.action,data=data,allow_redirects=False)
q,_=form(S,f'tradefair/tradefair_update/{tid}','tradefair_update')
print(tid,r.status_code,[(a[0],a[1][:40],b[1][:40]) for a,b in zip(p.f,q.f) if a!=b])
