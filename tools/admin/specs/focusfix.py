"""Rebuild the 'Main Card' (Event Details + Exhibition Focus) of fair descriptions into a symmetric layout."""
import sys,os,re,html as H; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
from rc import *
RED='#C1373B'
def clean(s): return re.sub(r'\s+',' ',H.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
def short(txt,maxc=78):
    parts=[p.strip() for p in re.split(r',| and ',txt) if p.strip()]; out=''
    for p in parts:
        cand=(out+', ' if out else '')+p
        if len(cand)>maxc and out: break
        out=cand
    return out[0].upper()+out[1:] if out else txt[:maxc]
def parse(desc):
    i=desc.find('<!-- Main Card -->'); 
    if i<0: return None
    main=desc[i:]
    det={}
    for li in re.findall(r'(?s)<li>\s*(<strong>.*?)</li>\s*(?=<li>\s*<strong>|</ul>\s*</div>)',main.split('focus-list')[0]):
        m=re.match(r'(?s)<strong>(.*?)</strong>(.*)',li)
        if m: det[clean(m.group(1)).rstrip(':')]=m.group(2)
    foc=[]
    for icon,body in re.findall(r'(?s)<li>\s*<i class="(bi [^"]+)"></i>(.*?)</li>',main.split('focus-list',1)[1] if 'focus-list' in main else ''):
        m=re.match(r'(?s)\s*<strong>(.*?)</strong>(.*)',body)
        if m: foc.append((re.sub(r'\s*(me-2|text-\w+)','',icon).strip(),clean(m.group(1)).rstrip(':'),clean(m.group(2))))
    return i,det,foc
def tile(label,val):
    return f'<div style="background:#fff;border:1px solid #eee;border-top:3px solid {RED};border-radius:12px;padding:14px 12px;text-align:center"><div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#888;font-weight:700;margin-bottom:6px">{label}</div><div style="font-weight:700;color:#222;line-height:1.35">{val}</div></div>'
def card(icon,title,txt):
    return f'<div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:18px 16px;box-shadow:0 2px 10px rgba(0,0,0,.05)"><div style="width:44px;height:44px;border-radius:50%;background:#fdecec;color:{RED};display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:10px"><i class="{icon}"></i></div><div style="font-weight:700;color:#222;margin-bottom:6px;line-height:1.3">{title}</div><div style="color:#555;font-size:14px;line-height:1.5">{txt}</div></div>'
def build(det,foc):
    g=lambda *ks: next((det[k] for k in det if any(x.lower() in k.lower() for x in ks)),'')
    dates=clean(g('Dates')); days=g('Days'); dl=re.findall(r'(?s)<li>(.*?)</li>',days); days=clean(dl[0]) if dl else clean(days)
    venue=clean(g('Venue')); loc=clean(g('Location'))
    tiles=[('Dates',dates),('Days',days),('Venue',venue),('City',loc)]
    tiles=[t for t in tiles if t[1]]
    if any('(Phase' in f[1] for f in foc):
        ph={}
        for f in foc: ph.setdefault(re.search(r'\(Phase \d\)',f[1]).group(0) if '(Phase' in f[1] else 'x',[]).append(f)
        foc=[f for g in ph.values() for f in g[:2]]
    n=len(foc); k=6 if n>=6 else (4 if n>=4 else n); foc=foc[:k]; mw=240 if k in (3,6) else 300
    T=''.join(tile(a,b) for a,b in tiles); C=''.join(card(i,t,short(x)) for i,t,x in foc)
    return f'''<!-- Main Card -->
  <!-- RC-FOCUS-START -->
  <div class="rc-facts" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin:8px 0 26px">{T}</div>
  <h4 style="font-weight:700;margin:0 0 14px;color:#222"><i class="bi bi-bullseye" style="color:{RED};margin-right:8px"></i>Exhibition Focus</h4>
  <div class="rc-focus" style="display:grid;grid-template-columns:repeat(auto-fit,minmax({mw}px,1fr));gap:16px;margin-bottom:24px">{C}</div>
  <!-- RC-FOCUS-END -->
'''
def run(ids,dry=False):
    S=sess()
    for fid in ids:
        p,_=form(S,f'tradefair/tradefair_update/{fid}','tradefair_update'); d=dict(p.f); desc=d['description']
        if 'RC-FOCUS' in desc and os.path.exists(SP+f'cs/old_{fid}.html'): desc=open(SP+f'cs/old_{fid}.html').read()
        r=parse(desc)
        if not r: print(fid,'no main card'); continue
        i,det,foc=r; new=desc[:i]+build(det,foc)
        bal=len(re.findall(r'<div\b',new))-len(re.findall(r'</div>',new)); new+='\n'+'</div>\n'*max(bal,0)
        if dry: print(fid,list(det),len(foc),[f[1] for f in foc][:6]); open(SP+f'cs/new_{fid}.html','w').write(new); continue
        data=[(k,{'category_name':'1','subcategory_name':'5','description':new}.get(k,v)) for k,v in p.f]
        rr=S.post(p.action,data=data,allow_redirects=False); q,_=form(S,f'tradefair/tradefair_update/{fid}','tradefair_update')
        if not os.path.exists(SP+f'cs/old_{fid}.html'): open(SP+f'cs/old_{fid}.html','w').write(desc)
        print(fid,rr.status_code,'RC-FOCUS' in dict(q.f)['description'])
if __name__=='__main__':
    ids=[int(x) for x in sys.argv[1].split(',')]; run(ids,'dry' in sys.argv)
