"""Enquiry block + date fixes for fairs without packages (40 WHX Labs, 43 China Refrigeration, 107 Hannover Messe)."""
import sys,os,re; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
from rc import *
RED='#C1373B'
def block(fair,city,visa,extra='',airport=''):
    inc=['Return economy flights from Delhi & Mumbai (other Indian cities on request)',
         f'Hotel near the venue in {city} with daily buffet breakfast','Indian dinner every evening',
         'Airport and daily fairground transfers by coach',visa,'Overseas travel insurance',
         'Red Carpet tour manager travelling with the group','Complimentary Red Carpet travel kit']
    li=''.join(f'<li style="margin:4px 0">✔ {x}</li>' for x in inc)
    return f'''
  <!-- RC-ENQUIRY-START -->
  <div class="rc-enquiry" style="border:2px solid {RED};border-radius:14px;padding:20px 22px;margin:18px 0 24px;background:#fff7f7">
    <h4 style="color:{RED};font-weight:700;margin:0 0 8px">Visit {fair} with Red Carpet Tours</h4>
    <p style="margin:0 0 10px">Our group business package from India for <strong>{fair}</strong> is being finalised. <strong>Register your interest now</strong> to get early-bird prices, first choice of hotel rooms near the venue and complete visa support.</p>
    {extra}
    <p style="margin:12px 0 6px;font-weight:700">What the package will include:</p>
    <ul style="list-style:none;padding-left:0;margin:0 0 12px;columns:2;column-gap:28px">{li}</ul>
    <p style="margin:0;font-weight:600">☎ Enquire now: fill the <em>Plan Your Trip</em> form, call <a href="tel:+917290012474" style="color:{RED}">+91-7290012474</a> or email <a href="mailto:info@rctrips.com" style="color:{RED}">info@rctrips.com</a>.</p>
  </div>
  <!-- RC-ENQUIRY-END -->
'''
WHXX='<p style="margin:0 0 10px">WHX Labs 2027 runs alongside <strong>WHX Dubai 2027</strong> (25–28 January 2027) – one connected WHX with a free shuttle between the venues. Our WHX Dubai 2027 packages are already open: <a href="https://rctrips.com/tradefair/package/whx-dubai-2027" style="color:#C1373B;font-weight:700">view WHX Dubai 2027 packages →</a></p>'
FAIRS={40:dict(b=block('WHX Labs 2027','Dubai','UAE visa assistance',WHXX)),
       43:dict(b=block('China Refrigeration 2027','Shanghai','China visa assistance')),
       107:dict(b=block('HANNOVER MESSE 2027','Hannover','Schengen visa assistance and documentation'),
                rep=[('12–16 April 2027','5–8 April 2027'),('12-16 April 2027','5-8 April 2027'),('12 - 16 April 2027','05 - 08 April 2027'),('Monday–Friday','Monday–Thursday')],
                set={'date':'2027-04-05','duration':'05 - 08 April 2027'})}
def run(dry=False):
    S=sess()
    for fid,c in FAIRS.items():
        p,_=form(S,f'tradefair/tradefair_update/{fid}','tradefair_update'); data=[]
        for k,v in p.f:
            if k in c.get('set',{}): v=c['set'][k]
            if k in ('description','seo_description','name','keywords'):
                for a,b in c.get('rep',[]): v=v.replace(a,b)
            if k=='description':
                v=re.sub(r'\s*<!-- RC-ENQUIRY-START -->.*?<!-- RC-ENQUIRY-END -->\s*','\n',v,flags=re.S)
                v=v.replace('<!-- Main Card -->',c['b']+'\n  <!-- Main Card -->',1) if '<!-- Main Card -->' in v else v+c['b']
            data.append((k,{'category_name':'1','subcategory_name':'5'}.get(k,v)))
        if dry: print(fid,[x for x in data if x[0] in('date','duration')]); continue
        r=S.post(p.action,data=data,allow_redirects=False); q,_=form(S,f'tradefair/tradefair_update/{fid}','tradefair_update'); d=dict(q.f)
        print(fid,r.status_code,d.get('duration'),'enquiry' if 'RC-ENQUIRY' in d.get('description','') else 'NO-BLOCK','| old dates left:', '12–16' in d.get('description','') or '12-16' in d.get('seo_description',''))
if __name__=='__main__': run('dry' in sys.argv)
