import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess(); pid,fid,fname=sys.argv[1:4]; ov=dict(a.split('=',1) for a in sys.argv[4:])
p,_=form(S,f'category/package_update/{pid}')
ov={'category_name':'1','subcategory_name':'5','event':f'{fid},{fname}',**ov}
th=os.environ.get('THUMB'); files=[('thumb_image',(os.path.basename(th),open(th,'rb'),'image/jpeg'))] if th else None
r=S.post(p.action,data=[(k,ov.get(k,v)) for k,v in p.f],files=files,allow_redirects=False)
q,_=form(S,f'category/package_update/{pid}')
print(pid,r.status_code,[(a[0],a[1][:30],b[1][:30]) for a,b in zip(p.f,q.f) if a!=b])
