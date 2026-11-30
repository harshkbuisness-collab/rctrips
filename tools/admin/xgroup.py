import sys,os,re,json; sys.path.insert(0,os.path.dirname(__file__))
from regroup import *
from thumb import make
from datetime import date
def info(pid):
    p,t=pform(pid); d=dict(p.f)
    th=[x for x in re.findall(r'assets/([^"\']+-thumb\d*\.jpg)',t)][-1:]
    e=dict(form(S,f'itinerary/itinerary_update/{itin_id(pid)}')[0].f)
    a=date.fromisoformat(d['travel_date']); b=date.fromisoformat(d['check_out'])
    return dict(pid=pid,name=d['package_name'],price=d['price'],thumb=th[0] if th else '',dur=e['duration'],
        dates=f"{a.day} {a.strftime('%b')} – {b.day} {b.strftime('%b %Y')}",slug=re.sub(r'\s+','-',re.sub(r'[^a-z0-9 \-]','',d['package_name'].lower()).strip()))
def apply(fid,fname,label,pages):
    """pages: {pid:(city_label,[pids in block order])}"""
    global_items={}
    for pid,(city,lst) in pages.items():
        items=[global_items.setdefault(x,info(x)) for x in lst]
        import regroup; regroup.FN=fname
        set_block(pid,fid,block(label,city,items,pid) if len(items)>1 else '')
        print('block',pid,city,[i['name'][:30] for i in items])
