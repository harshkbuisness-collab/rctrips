import sys,os,re,json,html as H; sys.path.insert(0,os.path.dirname(__file__))
from rc import *
from regroup import itin_id
S=sess()
FA={ # fid: (fair label, when/where answer, what-to-see answer, hub pids in order)
 31:('APPP EXPO 2027','APPP Expo 2027 (Shanghai International Advertising, Printing, Signage & Graphic Technology Expo) runs from <strong>3 to 6 March 2027</strong> at the <strong>National Exhibition and Convention Center (NECC), Shanghai</strong>, China.','Sign & display, digital printing, LED & lighting, advertising solutions, and media & materials – the full advertising and printing supply chain under one roof.',[1160,1161,1162,1163]),
 35:('CAC 2027','CAC 2027 (China International Agrochemical & Crop Protection Exhibition) takes place from <strong>24 to 26 March 2027</strong> at the <strong>National Exhibition and Convention Center (NECC), Shanghai</strong>.','Agrochemicals, crop protection, fertilizers, biologicals, formulation & packaging, spraying equipment and AgTech – the complete crop-inputs chain.',[1017,1015,1018,1016]),
 44:('Chinaplas 2027','Chinaplas 2027, the 39th International Exhibition on Plastics and Rubber Industries, is held from <strong>13 to 16 April 2027</strong> at the <strong>Shenzhen World Exhibition & Convention Center (Bao\'an)</strong>, Shenzhen, China.','Injection moulding, extrusion, film and blow-moulding machinery, recycling technology, raw materials, additives, masterbatch, bioplastics and rubber – spread over 16 theme zones.',[1169,1168,1170,1171]),
 70:('Canton Fair 2027','Phase 1 of the 141st Canton Fair (China Import and Export Fair) runs from <strong>15 to 19 April 2027</strong> at the <strong>China Import and Export Fair Complex (Pazhou), Guangzhou</strong>. Phase 2 is 23–27 April and Phase 3 is 1–5 May 2027.','Phase 1 covers consumer electronics, household electrical appliances, lighting, electronic & electrical products, hardware, tools and spare parts. Our delegates also get B2B buyer–seller meetings with Chinese suppliers.',[1184,1185,1186,1188]),
 38:('Gulfood 2027','Gulfood 2027 runs from <strong>15 to 19 March 2027</strong> across two venues – <strong>Dubai World Trade Centre and Dubai Exhibition Centre</strong>, UAE.','Food & beverage sourcing across dairy, meat, poultry, fresh produce, beverages, grains, fats & oils, plus Gulfood Startups where you can meet food-tech founders.',[1173]),
 111:('WHX Dubai 2027','WHX Dubai 2027 (World Health Expo, formerly Arab Health) and WHX Labs 2027 run from <strong>25 to 28 January 2027</strong> across <strong>Expo City Dubai and Dubai World Trade Centre</strong>. One ticket covers both venues, with a free shuttle between them.','Medical devices, imaging & radiology, laboratory medicine & diagnostics, plus CME-accredited sessions on the Visionary, Care Delivery, Radiology and Labs stages.',[1193,1194,1195,1196]),
 119:('TIMTOS 2027','TIMTOS 2027 (Taipei International Machine Tool Show) is held from <strong>2 to 6 March 2027</strong> at <strong>Taipei Nangang Exhibition Center, Halls 1 & 2</strong>, Taiwan, open daily 10:00–18:00.','Over 800 exhibitors in 5,000+ booths covering metal cutting and forming machines, laser and welding, cutting tools, measuring instruments, industrial AI, robotics and additive manufacturing.',[1191]),
 69:('ACHEMA 2027','ACHEMA 2027, the world\'s leading trade fair for the life science and process industries, runs from <strong>14 to 18 June 2027</strong> at <strong>Messe Frankfurt</strong>, Germany.','Chemical and process engineering, pharma and biotech equipment, pumps, valves and compressors, lab and analytical technology, digitalisation and safety – with visitors from over 140 countries.',[1209]),
 120:('SIGN China & DPES China 2027','SIGN China 2027 (with LED China) is held from <strong>21 to 23 February 2027</strong> at Shenzhen Convention & Exhibition Center, followed by DPES China 2027 from <strong>24 to 27 February 2027</strong> at Canton Fair Complex Area B, Guangzhou. Our package covers both shows.','Signage & display equipment, LED screens and lighting, digital and textile printing, intelligent cutting, laser engraving and media & substrates – DPES alone expects 1,500+ exhibitors across 13 halls.',[1192]),
 123:('DPES China 2027','DPES China 2027 (34th edition) runs from <strong>24 to 27 February 2027</strong> at <strong>Canton Fair Complex, Area B, Guangzhou</strong>. Our package also covers SIGN China in Shenzhen (21–23 Feb).','Digital printing, textile printing, intelligent cutting, laser engraving, media and substrates, signage and LED – 1,500+ exhibitors across 13 halls.',[1211]),
}
def data(pid):
    p,_=form(S,f'category/package_update/{pid}'); d=dict(p.f)
    q,_=form(S,f'itinerary/itinerary_update/{itin_id(pid)}'); e=dict(q.f)
    h,_=form(S,f'hotels/update/{pid}'); hn=[v for k,v in h.f if k.endswith('[name]')]
    return d,e,hn
def item(qs,a): return (f'<div class="faq-item"><button class="faq-question" type="button"><span>{qs}</span><span class="faq-arrow"><i class="fa fa-chevron-down"></i></span></button><div class="faq-answer">{a}</div></div>')
def build(fid):
    label,when,what,hubs=FA[fid]; rows=[]; inc=vis=None; hotels=[]
    for pid in hubs:
        d,e,hn=data(pid); c=d['departure_city']; c='Land package (no flights)' if c.startswith('Land') else 'From '+c
        rows.append((c,d['price'],re.sub(r'(\d+)\D+(\d+).*',r'\1N/\2D',e['duration']).lstrip('0').replace('/0','/')))
        if inc is None: inc=[x.strip() for x in e['inclusion'].split('\n') if x.strip()][:7]; vis=[x.strip() for x in e['visa'].split('//') if x.strip()]
        for x in hn:
            if x not in hotels: hotels.append(x)
    cities=', '.join(f'{c} – ₹{p} ({du})' for c,p,du in rows)
    Q=[(f'When and where is {label}?',when),
       (f'What will I see at {label}?',what),
       (f'Which cities do your {label} tour packages depart from, and what do they cost?',f'We run group packages {cities}. Prices are per person on twin sharing; a single room supplement applies for solo travellers. GST 5% and TCS 2% are extra.'),
       (f'What is included in the {label} package?','<ul>'+''.join(f'<li>{H.escape(x)}</li>' for x in inc)+'</ul>Exact inclusions for each city are listed on the package page.'),
       (f'Which hotel will we stay at for {label}?',' and '.join(f'<strong>{H.escape(x)}</strong>' for x in hotels)+' (or similar), chosen for easy coach transfers to the venue. Hotel photos, room types and distances are on each package page.'),
       (f'What documents do I need for the {label} trip?','<ul>'+''.join(f'<li>{H.escape(x)}</li>' for x in vis)+'</ul>Our visa team handles the application once you share these.'),
       (f'How do I book my {label} package?','Pick your departure city, then pay the registration fee of <strong>₹75,000 per person</strong> (non-refundable) with the completed registration form. The balance is due 4 weeks before departure. Call +91-7290012474 or use the Enquire Now form and our team will call you back.')]
    body=''.join(item(H.escape(q),a) for q,a in Q)
    ld={"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":' '.join(H.unescape(re.sub(r'<[^>]+>',' ',a)).split()).replace(' .','.').replace(' ,',',')}} for q,a in Q]}
    return (f'<section class="faq-section my-5"><div class="faq-card"><div class="faq-heading-wrap"><div class="faq-icon">?</div><div><h3 class="faq-main-title">Frequently Asked Questions</h3>'
            f'<p class="faq-subtitle">Everything you need to know before booking {H.escape(label)}</p></div></div><div class="faq-list">{body}</div></div></section>'
            f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>')
if __name__=='__main__':
    for fid in map(int,sys.argv[1:]):
        f=build(fid); open(f'faq_{fid}.html','w').write(f)
        r=subprocess=None
        import subprocess as sp
        out=sp.run(['python3',os.path.dirname(__file__)+'/tffix.py',str(fid),'faqs='+f],capture_output=True,text=True).stdout
        print(fid,len(f),out[:80])
