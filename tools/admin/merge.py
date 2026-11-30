import sys,os,re,json,html; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
S=sess()
def flights_of(pid):
    s=S.get(B+'flight/list').text; out=[]
    for m in re.finditer(r'Package Id = %d\.'%pid,s):
        seg=s[m.end():m.end()+15000]; out.append(re.search(r'flight/update/(\d+)',seg).group(1))
    return sorted(set(out))
def tiles(opts):
    return '<div style="display:flex;flex-wrap:wrap;gap:22px">'+''.join(f'<div><div style="font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:1px">{a}</div><div style="font-weight:600;color:#1f2937">{b}</div></div>' for a,b in opts)+'</div>'
def merge(keep,fid,fname,newname,price,opts,others):
    p,_=form(S,f'category/package_update/{keep}'); d=dict(p.f); old=d['package_name']
    sd=re.sub(r'<div style="display:flex;flex-wrap:wrap;gap:22px">.*?</div></div></div>',tiles(opts),d['sdescription'],count=1,flags=re.S)
    sd=re.sub(r'(PACKAGES FROM</div><div style="font-size:26px;font-weight:800">)[^<]*',r'\g<1>₹'+price+'*',sd)
    ov={'category_name':'1','subcategory_name':'5','event':f'{fid},{fname}','package_name':newname,'price':price,'discount':price,'sdescription':sd,'seo_title':newname+' Tour Package'}
    data=[(k,ov.get(k,v)) for k,v in p.f]
    r=S.post(p.action,data=data,allow_redirects=False); print('PKG',keep,r.status_code,old,'->',newname)
    # itinerary title
    t=S.get(B+'itinerary/itinerary_list').text
    for row in re.findall(r'<tr.*?</tr>',t,re.S):
        if re.search(r'>\s*%d\s*<'%keep,row):
            iid=re.findall(r'itinerary_update/(\d+)',row)[0]
            q,_=form(S,f'itinerary/itinerary_update/{iid}')
            o2={'category_name':'1','package_name':str(keep),'event':str(fid),'title':newname,'seo_title':newname,'description':sd}
            r=S.post(q.action,data=[(k,o2.get(k,v)) for k,v in q.f],allow_redirects=False); print(' IT',iid,r.status_code)
    # copy flights of others
    have=flights_of(keep)
    for op in others:
        for fl in flights_of(op):
            q,u=form(S,f'flight/update/{fl}'); fd=q.f
            logo=re.findall(r'assets/airline/logo/[^"]+',u)
            lg=S.get('https://rctrips.com/'+logo[0]).content if logo else b''
            data=[('category','1'),('event_name',str(fid)),('destination',f'{newname},{keep}')]+[(k,v) for k,v in fd if k not in('id','category','event_name','destination')]
            r=S.post(B+'flight/add',data=data,files=[('logo',(logo[0].split('/')[-1] if logo else 'logo.png',lg,'image/png'))],allow_redirects=False)
            print(' FLIGHT copy',op,fl,'->',keep,r.status_code)
        S.post(B+'category/updateStatus',data={'id':str(op),'newStatus':'0'}); print(' INACTIVE',op)
if __name__=='__main__':
    exec(open(sys.argv[1]).read())
