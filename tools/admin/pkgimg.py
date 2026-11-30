import sys,re
sys.path.insert(0,'/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/bin')
from rc import *
S=sess()
pid,fid,fname,img=sys.argv[1:5]
p,t=form(S,f'category/package_update/{pid}')
ov={'category_name':'1','subcategory_name':'5','event':f'{fid},{fname}'}
data=[(k,ov.get(k,v)) for k,v in p.f]
r=S.post(p.action,data=data,files={'image':(img.split('/')[-1],open(img,'rb'),'image/jpeg')},allow_redirects=False)
q,t2=form(S,f'category/package_update/{pid}')
d=[(a[0],a[1][:30],b[1][:30]) for a,b in zip(p.f,q.f) if a!=b]
print(pid,r.status_code,r.headers.get('location'),'| changed:',d or 'none', '| imgs:',re.findall(r'assets/[^"\']+\.(?:jpg|png|webp)',t2)[-2:])
