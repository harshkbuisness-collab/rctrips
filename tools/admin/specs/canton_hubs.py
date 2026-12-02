"""Phase hubs: fair 70 shows 'Canton Fair 2027 Phase 1' and 'Phase 2' cards; each hub lists its city packages."""
import sys,os,re,html; sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from datetime import date
import mk, regroup
from regroup import pform,post_pkg,itin_id,set_block,MARK_S,MARK_E
from thumb import make
from rc import form
SP=os.environ['RC_WORKDIR']; BAN=SP+'up/canton-fair-2027-banner.jpg'
FID,FN,FS=70,'Canton Fair China 2027','canton-fair-china-2027'
regroup.FN=FN
def load(f):
    ns={}; exec(open('/home/user/harshkbuisness-collab/rctrips/tools/admin/'+f).read(),ns); return ns
def hubspec(ns,args,name,price,start,end,cities):
    sp=ns['mk'](*args); thumb=SP+f'thumbs/{name.lower().replace(" ","-")}-hub.jpg'
    ph=name.split()[-2]+' '+name.split()[-1]
    make(BAN,thumb,'CANTON FAIR 2027',ph.upper(),f'{len(cities)} DEPARTURE CITIES')
    sp.update(name=name,price=price,start=start,end=end,thumb=thumb,flight=None,**{'from':' / '.join(cities)})
    sp['desc_pkg']=sp['desc_fair']
    sp['icons']=[i for i in sp['icons'] if i!='flight']
    sp['seo']=f'{name} packages from '+', '.join(cities)+'. '+sp['seo'].split(': ',1)[1]
    sp['hotels']=[h for h in sp['hotels'] if 'Days Inn' in h['name']]
    return sp
def item(pid):
    p,t=pform(pid); d=dict(p.f); iid=itin_id(pid); q,_=form(mk.S,f'itinerary/itinerary_update/{iid}')
    th=[x for x in re.findall(r'assets/([^"\']+thumb[^"\']*\.jpg)',t)][-1]
    a=date.fromisoformat(d['travel_date']); b=date.fromisoformat(d['check_out'])
    return dict(pid=pid,name=d['package_name'],price=d['price'],thumb=th,dur=dict(q.f)['duration'],
      dates=f"{a.day} {a.strftime('%b')} – {b.day} {b.strftime('%b %Y')}",slug=re.sub(r'\s+','-',re.sub(r'[^a-z0-9 \-]','',d['package_name'].lower()).strip()))
def hubblock(title,items):
    cards=''.join(f'<div style="flex:1 1 230px;max-width:320px;background:#fff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06)">'
      f'<a href="https://rctrips.com/tradefair/itinerary/{it["slug"]}"><img src="https://rctrips.com/assets/{it["thumb"]}" alt="{html.escape(it["name"])}" style="width:100%;display:block;aspect-ratio:740/450;object-fit:cover"></a>'
      f'<div style="padding:12px 14px;text-align:center"><div style="font-weight:700;color:#1f2937;font-size:15px;line-height:1.35">{html.escape(it["name"])}</div>'
      f'<div style="color:#64748b;font-size:13px;margin:6px 0">{it["dur"]} • {it["dates"]}</div><div style="font-weight:800;color:#b1252b;font-size:18px;margin-bottom:10px">From ₹{it["price"]}*</div>'
      f'<a href="https://rctrips.com/tradefair/itinerary/{it["slug"]}" style="display:inline-block;background:#b1252b;color:#fff;border-radius:20px;padding:7px 16px;font-size:13px;font-weight:600;text-decoration:none">View Packages</a></div></div>' for it in items)
    return (MARK_S+f'<div style="font-family:Poppins,Inter,sans-serif;margin:0 0 26px"><div style="font-size:20px;font-weight:800;color:#1f2937;margin-bottom:4px">{title} – choose your departure city</div>'
      f'<div style="color:#64748b;font-size:14px;margin-bottom:14px">{len(items)} departure cities available</div><div style="display:flex;flex-wrap:wrap;gap:16px">{cards}</div></div>'+MARK_E)
c1=load('specs/canton.py'); c2=load('specs/canton_p2.py')
P1=hubspec(c1,('p1','Delhi','Cathay Pacific Airlines','cathay.png','1,11,000',None,'2027-04-13','2027-04-19'),'Canton Fair 2027 Phase 1','1,11,000','2027-04-13','2027-04-19',['Delhi','Mumbai','Chennai','Ahmedabad'])
P2=hubspec(c2,(False,'Delhi','Cathay Pacific Airlines','cathay.png','1,10,000',[],'2027-04-21','2027-04-27','x',[(f'From {a}',b) for a,b in c2['ALLP']]),'Canton Fair 2027 Phase 2','1,10,000','2027-04-21','2027-04-27',['Delhi','Mumbai'])
if 'hdr' not in sys.argv:
  for sp,cities in ((P1,[1184,1185,1186,1188]),(P2,[1213,1215])):
      hub=mk.build(sp); ph=sp['name'].split()[-1]
      for pid in cities: print('parent',pid,post_pkg(pid,FID,FN,{'parent_name':f'{FS}-phase-{ph}'}))
      post_pkg(hub,FID,FN,{'parent_name':FS})
      set_block(hub,FID,hubblock(sp['name'],[item(p) for p in cities])); print('HUB',hub,'block set')
# --- combined fair header (fair page shows first package's description) ---
def fix_header():
    from gen import desc
    intro='<strong style="color:#111">CANTON FAIR 2027</strong>, the 141st China Import and Export Fair, is held at the <strong style="color:#111">China Import and Export Fair Complex (Pazhou), Guangzhou</strong>. Join Red Carpet Tours for <strong style="color:#111">Phase 1 (15 – 19 April 2027)</strong> or <strong style="color:#111">Phase 2 (23 – 27 April 2027)</strong> – explore new products, connect with Chinese manufacturers and negotiate competitive prices.'
    DET=[('Edition','141st Canton Fair'),('Phase 1','15 – 19 April 2027'),('Phase 2','23 – 27 April 2027'),('Venue','China Import and Export Fair Complex (Pazhou)'),('Location','Guangzhou, China'),('Since','1957')]
    FOC=['Phase 1: Consumer electronics & household appliances','Phase 1: Lighting, hardware & tools','Phase 2: Ceramics, kitchenware & household items','Phase 2: Gifts & home decorations','Phase 2: Building materials & furniture']
    h=desc(intro,'CANTON FAIR 2027',('INDIA','Delhi • Mumbai • Ahmedabad • Chennai'),('CAN','Guangzhou, China'),[('Phase 1 from','₹1,11,000*'),('Phase 2 from','₹1,10,000*')],'₹1,10,000*','Phase 1 & Phase 2 • April 2027',DET,FOC)
    for pid in (1217,1218): print('HDR',pid,post_pkg(pid,FID,FN,{'description':h}))
if 'hdr' in sys.argv: fix_header()
