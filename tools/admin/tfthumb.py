import mimetypes
import sys,os,re; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess(); tid,img=sys.argv[1:3]; field=sys.argv[3] if len(sys.argv)>3 else 'thumb_image'
p,_=form(S,f'tradefair/tradefair_update/{tid}','tradefair_update')
ov={'category_name':'1','subcategory_name':'5'}
data=[(k,ov.get(k,v)) for k,v in p.f]
amt=dict(p.f).get('amount[]','')
if ',' in amt: data=[(k,(v.replace(',','') if k=='amount[]' else v)) for k,v in data]
r=S.post(p.action,data=data,files={field:(os.path.basename(img),open(img,'rb'),mimetypes.guess_type(img)[0] or 'image/png')},allow_redirects=False)
q,t=form(S,f'tradefair/tradefair_update/{tid}','tradefair_update')
print(tid,r.status_code,[(a[0],a[1][:30],b[1][:30]) for a,b in zip(p.f,q.f) if a!=b],re.findall(r'assets/[^"]*'+re.escape(os.path.splitext(os.path.basename(img))[0][:12])+r'[^"]*',t)[:1])
