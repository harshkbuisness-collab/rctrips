import sys,os,re,json,html,mimetypes
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
from rcx import *
from morefood_2027 import *
R='/home/user/rctrips/'; IMG='/tmp/claude-0/s/464101657777/scratchpad/mf/dl/'
def fo(p): return (os.path.basename(p),open(p,'rb'),mimetypes.guess_type(p)[0] or 'image/jpeg')
def inr(n): s=str(n); return (re.sub(r'(\d)(?=(\d\d)+$)',r'\1,',s[:-3])+','+s[-3:]) if len(s)>3 else s
f120=open(SP+'f120_faq.html').read()
def faq_html():
    head=f120[:f120.find('<div class="faq-item">')].replace('SIGN China &amp; DPES China 2027','MoreFood Expo 2027')
    F=FAQ+[('How do I book the MoreFood Expo 2027 package?','Pick your package, then pay the registration fee of ₹75,000 per person (non-refundable) with the completed registration form. The balance is due 4 weeks before departure. Call +91-7290012474 or use the Enquire Now form and our team will call you back.')]
    items=''.join('<div class="faq-item"><button class="faq-question" type="button"><span>%s</span><span class="faq-arrow"><i class="fa fa-chevron-down"></i></span></button><div class="faq-answer">%s</div></div>'%(q.replace('&','&amp;'),a) for q,a in F)
    ld={"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub(r'<[^>]+>','',a)}} for q,a in F]}
    return head+items+'</div></div></section><script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>'
def row(k,v): return '<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="color:#64748b">%s</span><span style="color:#1f2937;font-weight:600;text-align:right">%s</span></div>'%(k,v)
def pkg_desc(p):
    t=json.load(open(SP+'p1192.json')); d=dict(t)['sdescription']
    plane=re.search(r'<svg width="26".*?</svg>',d).group(0)
    intro='<p style="color:#475569;line-height:1.75;margin:0 0 20px"><strong style="color:#111">MOREFOOD EXPO 2027</strong> (China Foodservice Supply Chain Expo) with <strong style="color:#111">FOOD MACHINERY EXPO 2027</strong> – 25 – 27 Feb 2027 at the National Exhibition and Convention Center (NECC), Shanghai. Meet food, ingredient and food-equipment suppliers in one business trip: prepared foods, meat & seafood, hot pot, sauces, beverages, processing, packaging and central kitchen machinery.</p>'
    frm=('<div><div style="font-size:26px;font-weight:800;color:#1f2937;line-height:1.1">Delhi</div><div style="color:#64748b;font-size:13px">India</div></div>' if p['key']=='delhi'
         else '<div><div style="font-size:26px;font-weight:800;color:#1f2937;line-height:1.1">Land Package</div><div style="color:#64748b;font-size:13px">Without flights</div></div>')
    box=('<div style="display:flex;flex-wrap:wrap;background:#fff;border-radius:18px;box-shadow:0 1px 3px rgba(0,0,0,.06);overflow:hidden;margin-bottom:22px;border:1px solid #e5e7eb"><div style="flex:3 1 420px;padding:22px 24px">'
     '<div style="display:flex;justify-content:space-between;align-items:center;color:#b1252b;font-weight:700;font-size:12px;letter-spacing:2px">RED CARPET TOURS • BUSINESS PASS<span style="color:#64748b">MOREFOOD EXPO 2027</span></div>'
     '<div style="display:flex;align-items:center;justify-content:space-between;margin:18px 0">'+frm+'<div style="flex:1;margin:0 18px;border-top:2px dashed #c2383b;position:relative;text-align:center"><span style="position:relative;top:-14px;background:#fff;padding:0 8px;color:#b1252b">'+plane+'</span></div>'
     '<div style="text-align:right"><div style="font-size:26px;font-weight:800;color:#1f2937;line-height:1.1">Shanghai</div><div style="color:#64748b;font-size:13px">China</div></div></div>'
     '<div style="display:flex;flex-wrap:wrap;gap:22px">'+''.join('<div><div style="font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:1px">%s</div><div style="font-weight:600;color:#1f2937">%s</div></div>'%x for x in [(p['label'],'₹%s*'%inr(p['price'])),('Single Supplement','₹%s*'%inr(SINGLE)),('Hotel','Artyzen Habitat Taopu 5*')])+'</div></div>'
     '<div style="flex:1 1 200px;background:#b1252b;color:#fff;padding:22px;border-left:3px dashed #fff;display:flex;flex-direction:column;justify-content:center;text-align:center"><div style="font-size:12px;letter-spacing:2px;opacity:.85">PACKAGES FROM</div>'
     '<div style="font-size:26px;font-weight:800">₹%s*</div><div style="margin-top:8px;font-size:13px;opacity:.9">per person, twin sharing</div><div style="margin-top:12px;background:#fff;color:#b1252b;border-radius:20px;padding:6px 10px;font-weight:700;font-size:13px">24 Feb – 01 Mar 2027 • 4N/5D • Shanghai</div></div></div>'%inr(p['price']))
    ev=('<div style="display:flex;flex-wrap:wrap;gap:18px"><div style="flex:1 1 320px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px 20px"><div style="font-weight:700;font-size:18px;color:#1f2937;margin-bottom:10px">Event Details</div>'
     +row('Dates','25 – 27 Feb 2027')+row('Venue','NECC, Shanghai')+row('Timings','09:00 – 18:00 local time')+row('Co-located','Food Machinery Expo (FME) 2027')+row('Visa letter & VIP badge','Akhil Jajoo, +91 99202 60800')+
     '</div><div style="flex:1 1 320px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px 20px"><div style="font-weight:700;font-size:18px;color:#1f2937;margin-bottom:10px">Exhibition Focus</div>'
     +''.join('<div style="display:flex;gap:10px;align-items:center;padding:6px 0;font-size:14px;color:#1f2937">%s%s</div>'%(CHK,x) for x in FOCUS)+'</div></div>')
    return '<div style="font-family:Poppins,Inter,sans-serif;">'+intro+box+ev+'</div>'

def fair_id():
    t=S.get(B+'tradefair/list').text
    m=[x for x in re.findall(r'<tr.*?</tr>',t,re.S) if re.search(r'>\s*MoreFood Expo 2027\s*<',x)]
    if m: return int(re.findall(r'tradefair_update/(\d+)',m[0])[0])
def make_fair():
    fid=fair_id()
    if fid: print('FAIR exists',fid); return fid
    d=[('name',FAIR['name']),('category_name','1'),('subcategory_name','5'),('priority','2'),('industry_type',FAIR['industry']),('location',FAIR['venue']),('country',FAIR['country']),
       ('date',FAIR['date']),('duration',FAIR['dates']),('parent_name',FAIR['slug']),('discount',''),('currency[]','INR'),('amount[]','128000'),('description',FAIR_DESC),('faqs',faq_html()),('terms_condition',''),
       ('seo_description','MoreFood Expo & Food Machinery Expo 2027 (25–27 Feb, NECC Shanghai) tour package from India: 4N/5D ex Delhi ₹1,28,000 or land package ₹70,000 with Red Carpet Tours.'),
       ('keywords','MoreFood Expo 2027, Food Machinery Expo 2027, FME Shanghai 2027, China Foodservice Supply Chain Expo 2027, food expo Shanghai 2027, MoreFood Expo tour package')]
    fs=[('thumb_image',fo(R+'assets/images/mf-home-slide-1500x500.jpg')),('banner_image',fo(R+'assets/images/mf-banner-1500x600.jpg')),('logo',fo(R+'images/fair-cards/morefood-expo-2027-card.jpg'))]
    r=S.post(B+'tradefair/tradefair_add',data=d,files=fs,allow_redirects=False); fid=fair_id(); print('FAIR',r.status_code,fid); return fid
def pkg_id(name):
    t=S.get(B+'category/list').text
    for r in re.findall(r'<tr.*?</tr>',t,re.S):
        cells=[' '.join(html.unescape(re.sub(r'<[^>]+>',' ',c)).split()) for c in re.findall(r'<td.*?</td>',r,re.S)]
        if name in cells: return int(re.findall(r'package_update/(\d+)',r)[0])
def make_pkg(p,fid):
    name=p['name']; pid=pkg_id(name)
    seo=('MoreFood Expo 2027 (25–27 Feb, NECC Shanghai) package %s: 4N/5D, Artyzen Habitat Taopu 5*, Indian dinners, group visa – ₹%s per person.'%('from Delhi with China Eastern flights' if p['key']=='delhi' else '– land package without flights',inr(p['price'])))
    kw='MoreFood Expo 2027, MoreFood Expo 2027 tour package, MoreFood Expo 2027 %s, Food Machinery Expo 2027, FME Shanghai 2027'%('from Delhi' if p['key']=='delhi' else 'land package')
    desc=pkg_desc(p)
    if pid: print('PKG exists',pid)
    else:
        d=[('package_name',name),('category_name','1'),('event','%d,%s'%(fid,FAIR['name'])),('subcategory_name','5'),('industry_type',FAIR['industry']),('parent_name',FAIR['slug']),
           ('price',str(p['price'])),('discount',str(p['price'])),('pax','0'),('travel_date','2027-02-24'),('check_out','2027-03-01'),('duration','24 February - 01 March 2027'),('validity',''),
           ('departure_city',p['from_']),('arrival_city','Shanghai'),('location',FAIR['venue']),('country','China'),('continent',''),
           ('description',desc),('sdescription',desc),('seo_title',name+' Tour Package'),('seo_sub_title','Shanghai | Book Now'),('seo_description',seo),('seo_keywords',kw)]
        for k in ['tour_manager','hotel','meals','transport','sightseeing','visa','travel_insurance']+(['flight'] if p['flight'] else []): d.append((k,'on'))
        r=S.post(B+'category/package_add',data=d,files=[('image',fo(R+'assets/images/mf-banner-1500x600.jpg')),('thumb_image',fo(R+p['thumb']))],allow_redirects=False)
        pid=pkg_id(name); print('PKG',r.status_code,pid)
    if itin_id(pid): print('IT exists',itin_id(pid))
    else:
        tpl=dict(json.load(open(SP+'i1192.json')))
        it=[('title',name),('category_name','1'),('package_name',str(pid)),('event',str(fid)),('duration','04 Nights 05 Days'),('start_point',p['from_']),('end_point',p['from_']),('route',''),('travel_date',''),
            ('description',desc),('fact_and_figures',FACTS),('booking_process',tpl['booking_process']),('visa',VISA),('youtube_link',''),('inclusion','\r\n'.join(p['inc'])),('exclusion','\r\n'.join(EXC)),('terms',tpl['terms'])]
        files=[]
        for dd,img in zip(DAYS,['day1','fair1','fair2','day4','day5']): it+=[('day[]',dd),('route[]','')]; files.append(('image[]',fo(IMG+img+'.jpg')))
        it+=[('seo_title',name+' Tour Package'),('seo_sub_title','RC Trips'),('seo_description',seo),('seo_keywords',kw)]
        r=S.post(B+'itinerary/itinerary_add',data=it,files=files,allow_redirects=False); iid=itin_id(pid); print('IT',r.status_code,iid)
        if iid: S.post(B+'itinerary/updateStatus',data={'id':iid,'newStatus':'1'})
    t=S.get(B+'hotels/list').text
    if '<td>%d</td>'%pid in t: print('HOTEL exists')
    else:
        hd=dict(json.load(open(SP+'h1212.json')))['hotels[1][description]']
        h=[('category','1'),('event_name',str(fid)),('destination','%s,%d'%(name,pid)),('hotels[0][name]','Artyzen Habitat Taopu Shanghai'),('hotels[0][stars]','5'),('hotels[0][description]',hd),
           ('hotels[0][rooms][0][type]','Standard'),('hotels[0][rooms][0][occupancy]','Twin'),('hotels[0][rooms][0][charges]','0'),
           ('hotels[0][rooms][1][type]','Standard'),('hotels[0][rooms][1][occupancy]','Single'),('hotels[0][rooms][1][charges]',str(SINGLE))]
        r=S.post(B+'hotels/saving',data=h,files=[('hotels[0][images][]',fo(IMG+'art%d.jpg'%i)) for i in range(1,6)],allow_redirects=False); print('HOTEL',r.status_code)
        t=S.get(B+'hotels/list').text; i=t.find('<td>%d</td>'%pid); m=re.search(r'changeStatus\(this.value, (\d+)\)',t[i:]) if i>=0 else None
        if m: S.post(B+'hotels/status',data={'id':m.group(1),'newStatus':'1'}); print('HOTEL row',m.group(1),'activated')
    if p['flight']:
        t=S.get(B+'flight/list').text
        if 'Package Id = %d.'%pid in t: print('FLIGHT exists')
        else:
            f=p['flight']; legs=[('MU 564','2027-02-24','DEL 20:40','PVG 04:55+1'),('MU 563','2027-03-01','PVG 14:00','DEL 19:10')]
            desc_f="<div class='card shadow-sm mb-4'><div class='card-body'><h5>Ex Delhi – China Eastern Airlines</h5><table class='table table-bordered'><thead><tr><th>Flight</th><th>Date</th><th>Departure</th><th>Arrival</th></tr></thead><tbody>"+''.join('<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>'%l for l in legs)+'</tbody></table></div></div>'
            d=[('category','1'),('event_name',str(fid)),('destination','%s,%d'%(name,pid)),('airline_name','China Eastern Airlines'),('fair_price','00'),('airline_class','3'),('cabin_weight','0'),('checkin_weight','0')]
            for l in legs: d+=[('airline[]',l[0]),('date[]',l[1]),('depart[]',l[2]),('arrive[]',l[3])]
            d.append(('description',desc_f))
            r=S.post(B+'flight/add',data=d,files=[('logo',fo(IMG+'mu.png'))],allow_redirects=False); print('FLIGHT',r.status_code)
    return pid
if __name__=='__main__':
    fid=make_fair()
    for p in PKGS: print(p['name'],make_pkg(p,fid))
