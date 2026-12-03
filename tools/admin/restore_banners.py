import sys,json,os; sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from rc import *
S=sess(); X=json.load(open(SP+'restore/ours.json')); only={int(a) for a in sys.argv[1:]}
for t in X:
    if only and t['pid'] not in only: continue
    files=[]
    for fld,k in (('image','ob'),('thumb_image','ot')):
        r=requests.get(t[k],timeout=60)
        if r.status_code==200 and len(r.content)>2000: files.append((fld,(t[k].split('/')[-1],r.content,r.headers.get('content-type','image/jpeg'))))
    p,_=form(S,f"category/package_update/{t['pid']}")
    if not p.action:
        os.system('bash '+SP+'restore/login.sh >/dev/null'); S=sess(); p,_=form(S,f"category/package_update/{t['pid']}")
    if not p.action or 'parent_name' not in dict(p.f): print(t['pid'],'SKIP no form'); continue
    o={'category_name':'1','subcategory_name':'5','event':f"{t['fid']},{t['fname']}"}
    r=S.post(p.action,data=[(k,o.get(k,v)) for k,v in p.f],files=files,allow_redirects=False)
    _,h=form(S,f"category/package_update/{t['pid']}")
    print(t['pid'],r.status_code,len(files))
