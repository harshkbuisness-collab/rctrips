"""Add 'Tour Packages' card block to fair info pages (rctrips.com/<fair-slug>), which otherwise show no packages.
Cards scraped from public listing /tradefair/package/<slug>. Markers RC-PKGS-START/END. Usage: python3 specs/fairpkgs.py 43,44 [dry]"""
import sys,re,html,requests; sys.path.insert(0,'/home/user/harshkbuisness-collab/rctrips/tools/admin')
from rc import *
MS,ME='<!-- RC-PKGS-START -->','<!-- RC-PKGS-END -->'
def cards(slug):
    t=requests.get(f'https://rctrips.com/tradefair/package/{slug}',timeout=60).text; out=[]
    for m in re.finditer(r'<a href="https://rctrips.com/tradefair/itinerary/([^"]+)">\s*<img[^>]*src="([^"]+)"[^>]*alt="([^"]+)"(.*?)bi-currency-rupee"></i>\s*([\d,]+)',t,re.S):
        ps,img,name,mid,price=m.groups(); d=re.search(r'</h4>',mid); dates=re.findall(r'calendar-2\.png[^>]*>(?:&nbsp;)?\s*([^<]+?)\s*</h4>',mid)
        if ps not in [o[0] for o in out]: out.append((ps,img,html.unescape(name),dates[0] if dates else '',price))
    return out
def block(fname,slug,cs):
    c=''.join(f'<div style="flex:1 1 220px;max-width:300px;background:#fff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06)">'
      f'<a href="https://rctrips.com/{ps}"><img src="{img}" alt="{html.escape(n)}" style="width:100%;display:block;aspect-ratio:740/450;object-fit:cover"></a>'
      f'<div style="padding:12px 14px;text-align:center"><div style="font-weight:700;color:#1f2937;font-size:15px;line-height:1.35">{html.escape(n)}</div>'
      f'<div style="color:#64748b;font-size:13px;margin:6px 0">{dt}</div><div style="font-weight:800;color:#b1252b;font-size:18px;margin-bottom:10px">From ₹{pr}*</div>'
      f'<a href="https://rctrips.com/{ps}" style="display:inline-block;background:#b1252b;color:#fff;border-radius:20px;padding:7px 16px;font-size:13px;font-weight:600;text-decoration:none">View Package</a></div></div>' for ps,img,n,dt,pr in cs)
    return (MS+'<div style="font-family:Poppins,Inter,sans-serif;margin:22px 0 26px;padding:20px;background:#fff7f7;border:1px solid #f3d0d1;border-radius:16px">'
      f'<div style="font-size:22px;font-weight:800;color:#1f2937;margin-bottom:4px">{html.escape(fname)} Tour Packages from India</div>'
      f'<div style="color:#64748b;font-size:14px;margin-bottom:14px">Flights, hotel, visa, meals & fair transfers with Red Carpet Tours – {len(cs)} package{"s" if len(cs)>1 else ""} available</div>'
      f'<div style="display:flex;flex-wrap:wrap;gap:16px">{c}</div>'
      f'<div style="margin-top:16px"><a href="https://rctrips.com/tradefair/package/{slug}" style="display:inline-block;background:#1f2937;color:#fff;border-radius:22px;padding:9px 20px;font-size:14px;font-weight:600;text-decoration:none">View all {html.escape(fname)} packages ›</a></div></div>'+ME)
if __name__=='__main__':
    S=sess()
    for fid in [int(x) for x in sys.argv[1].split(',')]:
        p,_=form(S,f'tradefair/tradefair_update/{fid}'); d=dict(p.f); slug=d['parent_name']; cs=cards(slug)
        if not cs: print(fid,'no packages'); continue
        desc=re.sub(re.escape(MS)+'.*?'+re.escape(ME),'',d['description'],flags=re.S); b=block(d['name'],slug,cs)
        if '<!-- Main Card -->' in desc: desc=desc.replace('<!-- Main Card -->',b+'<!-- Main Card -->',1)
        else: desc=b+desc
        print(fid,d['name'],len(cs),[c[2] for c in cs][:6])
        if 'dry' in sys.argv: continue
        r=S.post(p.action,data=[(k,{'category_name':'1','subcategory_name':'5','description':desc}.get(k,v)) for k,v in p.f],allow_redirects=False); print('  ',r.status_code)
