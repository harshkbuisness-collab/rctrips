import sys,os,re,html; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
from thumb import make
S=sess(); SP='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'
MARK_S='<!--RC-OPTIONS-START-->'; MARK_E='<!--RC-OPTIONS-END-->'
def pform(pid): return form(S,f'category/package_update/{pid}')
def post_pkg(pid,fid,fname,ov,thumb=None):
    p,_=pform(pid); o={'category_name':'1','subcategory_name':'5','event':f'{fid},{fname}',**ov}
    files=[('thumb_image',(os.path.basename(thumb),open(thumb,'rb'),'image/jpeg'))] if thumb else None
    r=S.post(p.action,data=[(k,o.get(k,v)) for k,v in p.f],files=files,allow_redirects=False); return r.status_code
def strip(h): return re.sub(re.escape(MARK_S)+'.*?'+re.escape(MARK_E),'',h,flags=re.S)
def block(fairlabel,city,items,cur):
    cards=''
    for it in items:
        me=it['pid']==cur
        btn=('<span style="display:inline-block;background:#e5e7eb;color:#475569;border-radius:20px;padding:7px 14px;font-size:13px;font-weight:600">You are viewing this package</span>' if me else
             f'<a href="https://rctrips.com/tradefair/itinerary/{it["slug"]}" style="display:inline-block;background:#b1252b;color:#fff;border-radius:20px;padding:7px 16px;font-size:13px;font-weight:600;text-decoration:none">View Package</a>')
        cards+=(f'<div style="flex:1 1 230px;max-width:320px;background:#fff;border:{"2px solid #b1252b" if me else "1px solid #e5e7eb"};border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06)">'
          f'<a href="https://rctrips.com/tradefair/itinerary/{it["slug"]}"><img src="https://rctrips.com/assets/{it["thumb"]}" alt="{html.escape(it["name"])}" style="width:100%;display:block;aspect-ratio:740/450;object-fit:cover"></a>'
          f'<div style="padding:12px 14px;text-align:center"><div style="font-weight:700;color:#1f2937;font-size:15px;line-height:1.35">{html.escape(it["name"])}</div>'
          f'<div style="color:#64748b;font-size:13px;margin:6px 0">{it["dur"]} • {it["dates"]}</div><div style="font-weight:800;color:#b1252b;font-size:18px;margin-bottom:10px">₹{it["price"]}*</div>{btn}</div></div>')
    head=(f'{fairlabel} – {city} options' if city in ('Dusseldorf','Switzerland') else f'All {fairlabel} packages from {city}')
    return (MARK_S+'<div style="font-family:Poppins,Inter,sans-serif;margin:0 0 26px"><div style="font-size:20px;font-weight:800;color:#1f2937;margin-bottom:4px">'+head+
            f'</div><div style="color:#64748b;font-size:14px;margin-bottom:14px">{len(items)} options available – choose the one that suits you</div>'
            f'<div style="display:flex;flex-wrap:wrap;gap:16px">{cards}</div></div>'+MARK_E)
def itin_id(pid):
    t=S.get(B+'itinerary/itinerary_list').text
    for row in re.findall(r'<tr.*?</tr>',t,re.S):
        if re.search(r'>\s*%d\s*<'%pid,row): return re.findall(r'itinerary_update/(\d+)',row)[0]
def set_block(pid,fid,blk):
    p,_=pform(pid); d=dict(p.f)
    sd=blk+strip(d['sdescription']) if blk else strip(d['sdescription'])
    post_pkg(pid,fid,FN,{'sdescription':sd})
    iid=itin_id(pid); q,_=form(S,f'itinerary/itinerary_update/{iid}'); e=dict(q.f)
    nd=blk+strip(e['description']) if blk else strip(e['description'])
    o={'category_name':'1','package_name':str(pid),'event':str(fid),'description':nd}
    S.post(q.action,data=[(k,o.get(k,v)) for k,v in q.f],allow_redirects=False)
def run(fid,fname,fslug,label,banner,color,groups,center=False,blabel=None):
    """groups: [(CITY, hub_pid, [(opt_pid, TAG)], hub_tag_or_None)]"""
    global FN; FN=fname
    for city,hub,opts,hubtag in groups:
        allp=[(hub,hubtag)]+opts; items=[]
        for pid,tag in allp:
            p,_=pform(pid); d=dict(p.f)
            ttag=tag if pid!=hub else (f'{len(allp)} PACKAGES' if len(allp)>1 else hubtag)
            fn=f'{fslug}-{city.lower()}-{pid}-thumb.jpg'.replace(' ','-'); out=SP+'thumbs/'+fn
            make(banner,out,label,city,ttag,color,xoff=('c' if center else None))
            par=fslug if pid==hub else f'{fslug}-{city.lower()}'
            st=post_pkg(pid,fid,fname,{'parent_name':par},thumb=out)
            q,t=pform(pid)
            th=[x for x in re.findall(r'assets/([^"\']+\.jpg)',t) if fn[:-4] in x][-1:]
            items.append(dict(pid=pid,name=dict(q.f)['package_name'],price=dict(q.f)['price'],dates=dict(q.f)['duration'] if False else '',thumb=th[0] if th else '',dur='',tag=tag))
            print(city,pid,st,par,th)
        if len(allp)>1:
            # gather slug/dur/dates
            for it in items:
                it['slug']=re.sub(r'\s+','-',re.sub(r'[^a-z0-9 \-]','',it['name'].lower()).strip())
                iid=itin_id(it['pid']); q,_=form(S,f'itinerary/itinerary_update/{iid}'); e=dict(q.f)
                it['dur']=e['duration']; p,_=pform(it['pid']); d=dict(p.f)
                from datetime import date
                a=date.fromisoformat(d['travel_date']); b=date.fromisoformat(d['check_out'])
                it['dates']=f"{a.day} {a.strftime('%b')} – {b.day} {b.strftime('%b %Y')}"
            for it in items: set_block(it['pid'],fid,block(blabel or label.title(),city.title(),items,it['pid'])); print(' block',it['pid'])
