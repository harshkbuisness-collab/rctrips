import sys,os,re; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
from regroup import itin_id
S=sess()
F={ # parent-prefix: (fid, fname, short, dates, place, kwbase)
 'appp-expo-2027':(31,'APPP EXPO 2027','APPP Expo 2027','3–6 Mar 2027','NECC Shanghai','APPP Expo 2027, APPP Expo Shanghai 2027, advertising printing expo Shanghai'),
 'cac-agrochem-2027':(35,'CAC Agrochem 2027','CAC 2027','24–26 Mar 2027','NECC Shanghai','CAC 2027, CAC Agrochem 2027, agrochemical exhibition Shanghai 2027'),
 'chinaplas-2027':(44,'Chinaplas 2027','Chinaplas 2027','13–16 Apr 2027','Shenzhen','Chinaplas 2027, Chinaplas Shenzhen 2027, plastics rubber exhibition 2027'),
 'canton-fair-china-2027':(70,'Canton Fair China 2027','Canton Fair 2027','Phase 1, 15–19 Apr 2027','Guangzhou','Canton Fair 2027, Canton Fair April 2027, 141st Canton Fair, Canton Fair Phase 1 2027'),
 'printing-south-china-label-expo-2027':(47,'Printing South China & Label Expo 2027','Printing South China 2027','4–6 Mar 2027','Guangzhou','Printing South China 2027, Sino-Label 2027, Sino-Pack 2027, printing expo Guangzhou 2027'),
 'whx-dubai-2027':(111,'WHX Dubai 2027','WHX Dubai 2027','25–28 Jan 2027','Dubai','WHX Dubai 2027, Arab Health 2027, World Health Expo Dubai 2027, WHX Labs 2027'),
 'gulfood-2027':(38,'Gulfood 2027','Gulfood 2027','15–19 Mar 2027','Dubai','Gulfood 2027, Gulfood Dubai 2027, food exhibition Dubai 2027'),
 'timtos-2027':(119,'TIMTOS 2027','TIMTOS 2027','2–6 Mar 2027','Taipei','TIMTOS 2027, Taipei machine tool show 2027, TIMTOS Taiwan 2027'),
 'sign-china-dpes-china-2027':(120,'SIGN China & DPES China 2027','SIGN & DPES China 2027','21–27 Feb 2027','Shenzhen & Guangzhou','SIGN China 2027, DPES China 2027, signage expo China 2027'),
}
SPEC={'macau':'+ Macau','hong kong':'+ Hong Kong','shenzhen market':'+ Shenzhen Market Tour','shenzhen city':'+ Shenzhen City Tour','kuala lumpur':'+ Kuala Lumpur','canton fair':'+ Canton Fair','vietnam':'+ Vietnam','5n6d':'5N6D','4n5d':'4N5D'}
def run(pids):
    for pid in pids:
        p,_=form(S,f'category/package_update/{pid}'); d=dict(p.f)
        par=d['parent_name']; key=next(k for k in F if par==k or par.startswith(k+'-'))
        fid,fname,short,dates,place,kwb=F[key]
        name=d['package_name']; city=d['departure_city']; land=city.startswith('Land')
        low=name.lower(); tags=[v for k,v in SPEC.items() if k in low and not (k=='canton fair' and key=='canton-fair-china-2027')]
        iid=itin_id(pid); q,_=form(S,f'itinerary/itinerary_update/{iid}'); e=dict(q.f)
        m=re.search(r'(\d+)\D+(\d+)',e['duration']); dur=f'{int(m.group(1))}N/{int(m.group(2))}D' if m else e['duration']
        hasfl=('flight' in [k for k,v in p.f]) and 'Airfare: the package price is a land' not in e['exclusion']
        who='Land Package' if land else f'from {city}'
        extra=(' '+' '.join(tags)) if tags else ''
        title=(f'{short} Land Package {place}' if land else f'{short} Tour Package {who}{extra}').replace('  ',' ')
        sub='RC Trips'
        bits=['flights' if hasfl else None,'hotel','visa','dinners','fair transfers']
        inc=', '.join(b for b in bits if b)
        plus=(' with '+', '.join(t[2:] for t in tags if t.startswith('+'))) if any(t.startswith('+') for t in tags) else ''
        desc=f'{short} ({dates}, {place}) {"land package" if land else "tour package from "+city}{plus}: {dur} incl. {inc}. From ₹{d["price"]}. Enquire now.'
        if len(desc)>165: desc=desc.replace(' Enquire now.','')
        if len(desc)>165: desc=desc.replace('fair transfers','transfers').replace('dinners','dinners')
        kw=f'{kwb}, {short} tour package'+('' if land else f', {short} package from {city}, {short} trip from {city}')+(''.join(', '+short+' '+t[2:] for t in tags if t.startswith('+')))
        o={'category_name':'1','package_name':str(pid),'event':str(fid),'seo_title':title,'seo_sub_title':sub,'seo_description':desc,'seo_keywords':kw}
        r1=S.post(q.action,data=[(k,o.get(k,v)) for k,v in q.f],allow_redirects=False)
        o2={'category_name':'1','subcategory_name':'5','event':f'{fid},{fname}','seo_title':title,'seo_sub_title':sub,'seo_description':desc,'seo_keywords':kw}
        r2=S.post(p.action,data=[(k,o2.get(k,v)) for k,v in p.f],allow_redirects=False)
        print(pid,r1.status_code,r2.status_code,len(title+' - '+sub),len(desc),'|',title,'|',desc)
if __name__=='__main__': run([int(x) for x in sys.argv[1:]])
