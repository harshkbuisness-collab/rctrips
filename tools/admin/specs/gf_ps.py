import json, sys
sys.path.insert(0,'/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/build')
from lib import *
import lib
B='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/'
G='/home/user/imagegen/'; C=B+'assets_cac/'; CP=B+'assets_cp/'; PS=B+'assets_ps/'; GF=B+'assets_gf/'
ARR=C+'itin283_day1.jpg'; DEP=C+'itin283_day7.jpg'
BOOK=('<ul><li>A Registration fee of <strong>INR 75,000 per person</strong> is required at the time of booking (Non-Refundable).</li>'
      '<li>Submit the complete registration form along with all required documents to confirm your booking.</li>'
      '<li>Full payment must be received 4 weeks before departure to secure your spot.</li></ul>')
W='font-family:Poppins,Inter,sans-serif;'
# ================= GULFOOD =================
EG=dict(short='GULFOOD 2027', dest_code='DXB', dest_place='Dubai, UAE', badge='15 – 19 March 2027 • Dubai',
 intro=('<strong style="color:#111">Gulfood 2027</strong>, the world&#39;s largest food and beverage sourcing event, will be held from <strong style="color:#111">15 – 19 March 2027</strong> '
        'across two mega venues, <strong style="color:#111">Dubai World Trade Centre &amp; Dubai Exhibition Centre</strong>. Running since 1987, it brings the full global food landscape together, '
        'condensing months of sourcing, research and relationship building into five days.'),
 ev=[('Event','Gulfood 2027'),('Dates','15 – 19 March 2027'),('Venues','Dubai World Trade Centre &amp; Dubai Exhibition Centre'),('Location','Dubai, UAE'),('Since','1987')],
 focus=['Food &amp; beverage sourcing from around the world','Fresh produce, dairy, meat &amp; poultry','Beverages, coffee &amp; snacks','Packaged &amp; processed foods',
        'Food startups &amp; food technology (Gulfood Startups)','Food security &amp; policy','Buyer &amp; investor networking'])
gdesc=f'<div style="{W}">'+intro_p(EG['intro'])+lib._ticket(EG['short'],'IND','Join from any city',EG['dest_code'],EG['dest_place'],
      [('Package','Land Package'),('Travel Dates','14 - 19 March 2027'),('Duration','5 Nights / 6 Days')],'LAND PACKAGE','₹65,000*','per person, twin sharing',EG['badge'])+lib._bottom(EG['ev'],EG['focus'])+'</div>'
gdays=[[day('14 March 2027 – Arrival in Dubai',['Arrival transfer from Dubai Airport (T1/2/3) to the hotel (standard check-in 15:00 HRS).','Buffet dinner at the hotel restaurant &amp; overnight stay.']),ARR]]
for i,d in enumerate(['15','16','17','18']):
    gdays.append([day(f'{d} March 2027 – Visit Gulfood 2027',['Buffet breakfast at the hotel.','Visit Gulfood Exhibition with return transfers from the hotel to the fairground.','Buffet dinner at the hotel restaurant &amp; overnight stay.']),(G+'gf_day_expo.png',GF+'gf-002-009.jpg')[i%2] if i<1 else G+'gf_day_expo.png'])
gdays.append([day('19 March 2027 – Dubai City Tour &amp; Departure',['Buffet breakfast &amp; check-out from the hotel (standard check-out 12:00 HRS).','Half day Dubai city tour with shopping drop.','Departure transfer to Dubai Airport (T1/2/3) to board your flight back home.']),G+'gf_day_city.png'])
gdays[1][1]=G+'gf_day_expo.png'
G_INCL=["05 nights accommodation at the above-mentioned hotel","05 buffet breakfasts at the above-mentioned hotel","Return airport transfers by private air-conditioned coach",
 "Return transfers to the exhibition centre for 04 days by coach","05 regular dinners at the hotel restaurant","Dubai tourist visa and travel insurance for the duration of travel",
 "Tourism Dirham &amp; taxes","Exclusive Travel Kit","Service of Red Carpet Tours professional Tour Manager throughout the tour"]
G_EXCL=["Airfare: the package price is a land package price, flights are quoted separately","Ok to Board is required and will be charged as per the airline policy",
 "Bank charges (USD 30) will be added on the overall invoice at the time of confirmation","Any activities or excursions not mentioned in the inclusions",
 "Phone calls, spa, laundry, mini bar or any other expenses of personal nature","Tips / Gratitude","Any services or meals not mentioned in the inclusions",
 "Additional nights before or after the included hotel stay will incur an extra charge","Transfers outside of the scheduled group transfers will be at extra cost",
 "Travel insurance additional premium if the traveller&#39;s age is above 70 years","GST@ 05 % will be payable on total package cost","TCS @ 02 % will be payable on total package cost","Tips to Guide 25 USD"]
G_VISA=visa(["Passport colour scanned copy of front &amp; last page","Two passport size photographs (scan) with white background with 75% of face showing","PAN Card copy"])
GT=[s for s in std_terms() if s[0]!='Group Travel']+[]
GT=[(t,(i if t!='Pricing' else ["The package cost is based on an exchange rate of 87 USD and is subject to change","Airfare and taxes are subject to change"])) for t,i in GT]
DT=dict(name='DoubleTree by Hilton Dubai Al Jadaf',stars='4',imgs=[GF+'gf-005-022.jpg',GF+'gf-005-023.jpg',GF+'gf-005-024.jpg',GF+'gf-005-025.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','Plot 3261450, Al Jadaf, Dubai, UAE, about 5 minutes walk from Al Jadaf Metro Station (Phone: +971 4 517 1111)'),
 ('bi-house-door','Rooms','Modern rooms with city views, and a rooftop oasis with a pool'),
 ('bi-signpost','Nearby','Dubai International Airport 7 km, Dubai Healthcare City 4 km, Dubai Frame 6.5 km, Al Seef 6.8 km, Dubai Mall / Burj Khalifa 8 km'),
 ('bi-train-front','Distance','Dubai World Trade Centre &amp; Dubai Exhibition Centre about 30 minutes drive'),
 ('bi-clock','Check-in / Check-out','Check-in from 15:00 HRS, Check-out up to 12:00 HRS')]),rooms=[('Standard','Twin',0),('Standard','Single',22000)])
gpk=dict(pkg_id=None,itin_id=None,flight_id=None,hotels_exist=False,
 pkg=dict(package_name='Gulfood 2027 Land Package', industry_type='Food & Beverages', pax='0', price='65,000', discount='65,000', travel_date='2027-03-14', check_out='2027-03-19',
   duration='14 - 19 March 2027', location='Dubai World Trade Centre & Dubai Exhibition Centre, Dubai', parent_name='gulfood-2027', departure_city='Land Package 1', arrival_city='Dubai',
   country='United Arab Emirates', continent='Asia', checks=['tour_manager','hotel','meals','transport','sightseeing','visa','travel_insurance'], description=gdesc, sdescription=gdesc,
   banner=G+'gf-banner-1500x600.jpg', thumb=G+'gf-thumb-dubai-740x450.jpg', seo_title='Gulfood 2027 Tour Package', seo_sub_title='Dubai | Book Now',
   seo_description='Gulfood 2027 land package: 15 - 19 March 2027 at Dubai World Trade Centre & Dubai Exhibition Centre. 5N/6D with DoubleTree by Hilton hotel, Dubai visa, meals, fairground transfers and city tour by Red Carpet Tours.',
   seo_keywords='Gulfood 2027, Gulfood Dubai 2027, Gulfood 2027 tour package, Gulfood 2027 travel package, food exhibition Dubai 2027, Gulfood land package'),
 itin=dict(title='Gulfood 2027 Land Package', duration='05 Nights 06 Days', start_point='Dubai Airport', end_point='Dubai Airport', travel_date='2027-03-14', description=gdesc,
   fact_and_figures='<ul><li><strong>Since:</strong> 1987</li><li><strong>Venues:</strong> Dubai World Trade Centre &amp; Dubai Exhibition Centre</li><li><strong>Highlight:</strong> Gulfood Startups, where buyers and investors meet food founders</li></ul>',
   booking_process=BOOK, visa=G_VISA, inclusion=lines(G_INCL), exclusion=lines(G_EXCL), terms=terms(GT), days=gdays, seo_title='Gulfood 2027 Land Package', seo_sub_title='Dubai Tour Package'),
 flight=None, hotels=[DT])
json.dump(dict(tf_id='38',tf_name='Gulfood 2027',packages=[gpk]),open(B+'build/spec_gf.json','w'),indent=1)

# ================= PRINTING SOUTH CHINA =================
EP=dict(short='PRINTING SOUTH CHINA 2027', dest_code='HKG', dest_place='Hong Kong to Guangzhou', badge='4 – 6 March 2027 • Guangzhou',
 intro=('<strong style="color:#111">Printing South China 2027</strong>, the 33rd South China International Exhibition on Printing Industry, will be held from <strong style="color:#111">4 – 6 March 2027</strong> '
        'at the <strong style="color:#111">China Import and Export Fair Complex</strong>, Guangzhou. A 4-in-1 expo with Sino-Label, Sino-Pack and PACKINNO, it covers printing, labeling, packaging and packaging products.'),
 ev=[('Edition','33rd Printing South China'),('Dates','4 – 6 March 2027'),('Timing','4 – 5 Mar: 9:30 AM – 5:30 PM, 6 Mar: 9:30 AM – 4:00 PM'),('Venue','China Import and Export Fair Complex'),('Location','Guangzhou, China'),('Format','4-in-1 with Sino-Label, Sino-Pack &amp; PACKINNO')],
 focus=['Prepress &amp; digital printing','General printing','Post-press &amp; packaging processing','Paper container packaging','Label printing (Sino-Label)','Flexible &amp; corrugated packaging','Innovative packaging materials','Packaging for food, beverages, pharma &amp; electronics'])
P_INCL=["Return economy class airfare on mentioned airline","Airport taxes for India and China","Return airport transfer as per group","04 Night’s accommodation on mentioned hotel",
 "Return Hong Kong airport to hotel transfers by cross border coach","Fairground transfers by Luxury AC coach as per group","Daily buffet breakfast at the hotel with 02 Indian dishes",
 "Daily Indian Dinner at the comfort of the hotel with soft and hard drinks (soda, soft drinks, juice, whiskey and beer)","Evening Pearl River Cruise","City tour with shopping",
 "144 hour Group Visa Charges","02 Water bottles daily","English Speaking Guide","Overseas Travel Insurance","Exclusive Travel Kit","Services of Red Carpet’s Tour Manager"]
HK_INCL=["Hong Kong extension: 1 night accommodation with breakfast","Hong Kong extension: Guangzhou hotel to Hong Kong hotel transfer by cross border coach",
 "Hong Kong extension: hotel to airport transfer","Hong Kong extension: 1 lunch &amp; 1 dinner at an Indian Restaurant","Hong Kong extension: city tour of Hong Kong"]
P_EXCL=["Optional Activities: Any activities or excursions not mentioned in the inclusions are not covered by the package",
 "Personal Expenses: Items of a personal nature such as laundry, souvenirs, phone calls, and minibar charges are not included",
 "Additional Travel Insurance Cost depending upon the age of the traveler ie 55 years and above","Visa Services: The following visa-related expenses are not included: Courier Charges & express visa Charges",
 "GST@ 05 % will be payable on total package cost","TCS @ 02 % will be payable on total package cost","Tips to Guide 25 USD","If any increase in visa & insurance charges"]
P_VISA=visa(["Passport clear scan copy with at least 6 months validity","Passport size current clear visible photo","144 hour Group Visa charges are included","Pre-Arrival Registration (PAR) for Hong Kong is mandatory for eligible Indian passport holders"])
DAYSH=dict(name='Days Inn by Wyndham Guangzhou',stars='4',imgs=[PS+'ps-006-015.jpg',PS+'ps-006-016.jpg',PS+'ps-006-017.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','88 Yunxiao Road, Baiyun District, Guangzhou, Guangdong 510403, close to Baiyun International Airport (Phone: +86-20-86638838)'),
 ('bi-wifi','Facilities','24-hour front desk, bar, business center, currency exchange, free breakfast buffet, high-speed internet, meeting room and restaurant'),
 ('bi-signpost','Distance','Pazhou Complex 30 min, Guangzhou Baiyun Airport (CAN) 35 min, Hong Kong Airport 2 hrs 30 min'),
 ('bi-clock','Check-in / Check-out','Check-in from 15:00 HRS, Check-out up to 12:00 HRS')]))
HP=dict(name='Harbour Plaza 8 Degrees Hong Kong',stars='4',imgs=[PS+'harbour-plaza-8-degrees-room.jpg',PS+'harbour-plaza-8-degrees-lobby.jpg',PS+'harbour-plaza-8-degrees-pool.jpg',PS+'harbour-plaza-8-degrees-twin.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','199 Kowloon City Road, To Kwa Wan, Kowloon, Hong Kong, 6 to 8 minutes walk from MTR Sung Wong Toi Station'),
 ('bi-house-door','Rooms','704 well-appointed guestrooms and suites with harbour and city views'),
 ('bi-wifi','Facilities','Outdoor swimming pool, restaurants and lobby lounge')]))
CR=G+'cn_day_cruise.png'; EXPO=PS+'ps-002-005.jpg'; HKI=G+'ps_day_hk.png'
def pv(d,cr=False): return [day(f'{d} March 2027 – Visit Printing South China'+(' + Pearl River Cruise' if cr else ''),['Breakfast at the hotel.','Visit Printing South China 2027.']+(['Evening Pearl River Cruise.'] if cr else [])+['Return back to the hotel &amp; dinner at the comfort of the hotel.']), CR if cr else EXPO]
PD=[[day('02 - 03 March 2027 – Arrival in Hong Kong',['Arrive in Hong Kong.','Transfer to the Guangzhou hotel by cross border coach.','Dinner at the comfort of the hotel.']),ARR],pv('04'),pv('05'),pv('06',True)]
PD1=PD+[[day('07 March 2027 – Departure',['Breakfast &amp; check-out from the hotel.','Transfer to the Hong Kong Airport by cross border coach, return back to India.']),DEP]]
PD2=PD+[[day('07 March 2027 – Guangzhou to Hong Kong &amp; City Tour',['Breakfast &amp; check-out from the hotel.','Transfer to Hong Kong by cross border coach.','Hong Kong city tour and check-in at the hotel.','Lunch &amp; dinner at an Indian Restaurant.']),HKI],
        [day('08 March 2027 – Departure',['Breakfast &amp; check-out from the hotel.','Transfer to the Hong Kong Airport, return back to India.']),DEP]]
CX=CP+'flight81_logo.png'
AI='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/assets_ps/air-india-logo.png'
PL=[('Delhi','Cathay Pacific','1,28,000','2027-03-02','2027-03-08',PD1,4,[('CX 698','2027-03-02','DEL 22:45','HKG 06:15+1'),('CX 679','2027-03-07','HKG 20:15','DEL 00:10+1')],CX,False),
    ('Mumbai','Cathay Pacific','1,31,000','2027-03-02','2027-03-08',PD1,4,[('CX 696','2027-03-02','BOM 22:55','HKG 06:55'),('CX 663','2027-03-07','HKG 20:00','BOM 00:40+1')],CX,False),
    ('Chennai','Cathay Pacific','1,25,000','2027-03-03','2027-03-08',PD1,4,[('CX 632','2027-03-03','MAA 02:00','HKG 09:50'),('CX 641','2027-03-07','HKG 21:25','MAA 00:35+1')],CX,False),
    ('Delhi','Air India','1,28,000','2027-03-02','2027-03-08',PD2,5,[('AI 314','2027-03-02','DEL 22:40','HKG 06:15+1'),('AI 315','2027-03-08','HKG 08:15','DEL 12:15')],AI,True),
    ('Ahmedabad','Air India','1,41,000','2027-03-02','2027-03-08',PD2,5,[('AI 2938','2027-03-02','AMD 18:50','DEL 20:40'),('AI 314','2027-03-02','DEL 22:40','HKG 06:15+1'),('AI 315','2027-03-08','HKG 08:15','DEL 12:15'),('AI 881','2027-03-08','HKG 14:50','AMD 16:35')],AI,True)]
best={}
for c,a,p,*_ in PL:
    v=int(p.replace(',',''))
    if c not in best or v<best[c][0]: best[c]=(v,p)
PGROUP=group_desc(EP,[('From '+c,best[c][1]) for c in ['Delhi','Mumbai','Ahmedabad','Chennai'] if c in best],'1,25,000')
ppk=[]
for c,a,p,s,e,days,n,rows,logo,hk in PL:
    name=f'Printing South China 2027 From {c}'+(' with Hong Kong' if hk else '')
    dates=f'{int(s[-2:]):02d} - {int(e[-2:]):02d} March 2027'; dur={4:'04 Nights 05 Days',5:'05 Nights 06 Days'}[n]; ds={4:'4 Nights / 5 Days',5:'5 Nights / 6 Days'}[n]
    cd=city_desc(dict(EP,dest_place='Guangzhou + Hong Kong' if hk else 'Hong Kong to Guangzhou'),c,a,dates,ds,'Flights • Hotel • Visa • Meals')
    hot=[dict(DAYSH,rooms=[('Standard','Twin',0),('Standard','Single',22500 if hk else 19500)])]+([dict(HP,rooms=[('Standard','Twin',0)])] if hk else [])
    ppk.append(dict(pkg_id=None,itin_id=None,flight_id=None,hotels_exist=False,
     pkg=dict(package_name=name, industry_type='Printing, Labeling & Packaging', pax='0', price=p, discount=p, travel_date=s, check_out=e, duration=dates,
       location='China Import and Export Fair Complex (Pazhou), Guangzhou', parent_name='printing-south-china-label-expo-2027', departure_city=c, arrival_city='Guangzhou', country='China', continent='Asia',
       checks=['tour_manager','hotel','meals','transport','sightseeing','visa','flight','travel_insurance'], description=PGROUP, sdescription=cd,
       banner=G+'ps-banner-1500x600.jpg', thumb=G+f'ps-thumb-{c.lower()}-740x450.jpg', seo_title=name+' Tour Package', seo_sub_title='Guangzhou | Book Now',
       seo_description=f'{name}: Printing South China, 4 - 6 March 2027 at China Import and Export Fair Complex, Guangzhou. {ds} with {a} flights, hotel, 144 hour group visa, meals and Pearl River cruise by Red Carpet Tours.',
       seo_keywords=f'Printing South China 2027, Print South China 2027, Sino-Label 2027, Sino-Pack 2027, Printing South China 2027 tour package from {c}, Guangzhou printing exhibition 2027'),
     itin=dict(title=name, duration=dur, start_point=c, end_point=c, travel_date=s, description=cd,
       fact_and_figures='<ul><li><strong>Edition:</strong> 33rd South China International Exhibition on Printing Industry</li><li><strong>4-in-1:</strong> Printing South China, Sino-Label, Sino-Pack and PACKINNO</li><li><strong>Opening hours:</strong> 4 – 5 March 9:30 AM – 5:30 PM, 6 March 9:30 AM – 4:00 PM (last admission 30 minutes before closing)</li></ul>',
       booking_process=BOOK, visa=P_VISA, inclusion=lines(P_INCL+(HK_INCL if hk else [])), exclusion=lines(P_EXCL), terms=terms(std_terms()), days=[list(d) for d in days],
       seo_title=name, seo_sub_title='Guangzhou Tour Package'),
     flight=dict(airline=a, logo=logo, rows=[list(r) for r in rows], desc=flight_desc(c,a,rows)), hotels=hot))
json.dump(dict(tf_id='47',tf_name='Printing South China',packages=ppk),open(B+'build/spec_ps.json','w'),indent=1)
for S in [[gpk],ppk]:
    for x in S:
        for t in [x['pkg']['description'],x['pkg']['sdescription']]+[h['desc'] for h in x['hotels']]: no_star(t)
print('ok', len(ppk)+1, [x['pkg']['package_name'] for x in ppk])
