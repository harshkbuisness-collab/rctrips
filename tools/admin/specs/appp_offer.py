# APPP 2027 Christmas & New Year offer: Delhi (1160) + Mumbai (1161) Rs 1,05,000 till 5 Jan 2027.
# python3 specs/appp_offer.py apply   |   python3 specs/appp_offer.py revert  (restores fields from backup/*_before_offer.json)
import sys,os,re,json; H=os.path.join(os.path.dirname(__file__),'..'); sys.path.insert(0,H)
from rc import *
S=sess(); FID=31; OFFER='1,05,000'
PK={1160:('Delhi','1,20,000',380),1161:('Mumbai','1,22,000',381)}
S1,S2='<!--RC-OFFER-START-->','<!--RC-OFFER-END-->'
def box(old=None):
    was=f"<span style='color:#fecaca;text-decoration:line-through;font-size:17px;margin-right:10px'>&#8377;{old}</span>" if old else ''
    who='' if old else "<div style='font-size:14px;color:#fde68a;margin-top:2px;font-weight:600'>Delhi &amp; Mumbai departures</div>"
    return (S1+"<div style='font-family:Poppins,Inter,sans-serif;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;"
            "background:linear-gradient(115deg,#7a1418 0%,#C1373B 55%,#d8504a 100%);color:#fff;border-radius:14px;padding:20px 24px;margin:0 0 22px;"
            "box-shadow:0 10px 24px rgba(122,20,24,.30);border:2px solid #F5C542'>"
            "<div><span style='display:inline-block;background:#F5C542;color:#5a1010;font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;padding:5px 12px;border-radius:20px'>&#9733; Limited-period offer</span>"
            "<div style='font-size:23px;font-weight:800;margin-top:9px;line-height:1.2'>Christmas &amp; New Year Special Fare</div>"+who+
            "<div style='font-size:13px;color:#fde2e2;margin-top:5px'>Valid on bookings until <strong style='color:#fff'>5 January 2027</strong></div></div>"
            f"<div style='text-align:right'>{was}<span style='font-size:34px;font-weight:800;color:#FFD95A'>&#8377;{OFFER}</span>"
            "<div style='font-size:12px;color:#fde2e2'>per person, twin sharing</div>"
            "<a href='tel:+917290012474' style='display:inline-block;margin-top:8px;background:#fff;color:#C1373B;font-weight:700;font-size:13px;padding:7px 16px;border-radius:22px;text-decoration:none'>Call to book: +91 72900 12474</a></div></div>"+S2)
strip=lambda h: re.sub(re.escape(S1)+'.*?'+re.escape(S2),'',h,flags=re.S)
def offer_prices(h):  # boarding-pass + FAQ prices
    h=h.replace('From Delhi</div><div style="font-weight:600;color:#1f2937">₹1,20,000*','From Delhi</div><div style="font-weight:600;color:#1f2937">₹1,05,000*')
    h=h.replace('From Mumbai</div><div style="font-weight:600;color:#1f2937">₹1,22,000*','From Mumbai</div><div style="font-weight:600;color:#1f2937">₹1,05,000*')
    h=re.sub(r'(PACKAGES FROM</div><div[^>]*>)₹1,20,000\*',r'\g<1>₹1,05,000*',h,flags=re.I)
    h=h.replace('From Delhi – ₹1,20,000 (4N/5D), From Mumbai – ₹1,22,000 (4N/5D)','From Delhi – ₹1,05,000 (4N/5D), From Mumbai – ₹1,05,000 (4N/5D) (Christmas & New Year offer, valid till 5 Jan 2027)')
    return h
def post(path,want,ov):
    p,_=form(S,path,want) if want else form(S,path)
    if not p.f: sys.exit('LOGIN EXPIRED')
    r=S.post(p.action,data=[(k,ov.get(k,v)) for k,v in p.f],allow_redirects=False); print(path,r.status_code); return r
B=lambda n: dict(json.load(open(os.path.join(H,'backup',n))))
def apply():
    for pid,(city,old,iid) in PK.items():
        p,_=form(S,f'category/package_update/{pid}'); d=dict(p.f)
        post(f'category/package_update/{pid}',None,{'category_name':'1','subcategory_name':'5','event':f'{FID},APPP EXPO 2027','price':OFFER,'discount':old,
             'description':box()+offer_prices(strip(d['description'])),'seo_description':d['seo_description'].replace('₹'+old,'₹'+OFFER)})
        q,_=form(S,f'itinerary/itinerary_update/{iid}'); e=dict(q.f)
        post(f'itinerary/itinerary_update/{iid}',None,{'category_name':'1','package_name':str(pid),'event':str(FID),
             'description':box(old)+strip(e['description']),'seo_description':e['seo_description'].replace('₹'+old,'₹'+OFFER)})
    p,_=form(S,f'tradefair/tradefair_update/{FID}','tradefair_update'); d=dict(p.f)
    post(f'tradefair/tradefair_update/{FID}','tradefair_update',{'category_name':'1','subcategory_name':'5','amount[]':'105000',
         'description':box()+strip(d['description']),'faqs':offer_prices(d['faqs'])})
def revert():
    for pid,(city,old,iid) in PK.items():
        b=B(f'pkg{pid}_before_offer.json'); post(f'category/package_update/{pid}',None,{'category_name':'1','subcategory_name':'5','event':f'{FID},APPP EXPO 2027',**{k:b[k] for k in('price','discount','description','seo_description')}})
        b=B(f'itin{iid}_before_offer.json'); post(f'itinerary/itinerary_update/{iid}',None,{'category_name':'1','package_name':str(pid),'event':str(FID),**{k:b[k] for k in('description','seo_description')}})
    b=B('fair31_before_offer.json'); post(f'tradefair/tradefair_update/{FID}','tradefair_update',{'category_name':'1','subcategory_name':'5',**{k:b[k] for k in('amount[]','description','faqs')}})
if __name__=='__main__': {'apply':apply,'revert':revert}[sys.argv[1]]()
