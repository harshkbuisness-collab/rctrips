import json, sys
sys.path.insert(0,'/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/build')
from lib import *
B='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/'
A=B+'assets_cp/'; C=B+'assets_cac/'; G='/home/user/imagegen/'
OUT=B+'build/spec_cp.json'
E=dict(short='CHINAPLAS 2027', dest_code='SZX', dest_place='Shenzhen, China', badge='13 – 16 April 2027 • Shenzhen',
 intro=('<strong style="color:#111">CHINAPLAS 2027</strong>, the 39th International Exhibition on Plastics and Rubber Industries, will be held from '
        '<strong style="color:#111">13 – 16 April 2027</strong> at the <strong style="color:#111">Shenzhen World Exhibition &amp; Convention Center (Bao&#39;an)</strong>, China. '
        'It is Asia&#39;s leading plastics and rubber show, with 16 theme zones covering machinery, raw materials, recycling and smart manufacturing.'),
 ev=[('Edition','CHINAPLAS 2027 (39th)'),('Dates','13 – 16 April 2027'),('Days','Tuesday – Friday'),
     ('Venue','Shenzhen World Exhibition &amp; Convention Center (Bao&#39;an)'),('Location','Shenzhen, China'),('Theme Zones','16 zones for machinery and raw materials')],
 focus=['Injection molding &amp; smart manufacturing','Extrusion, film &amp; blow molding machinery','Recycling technology &amp; recycled plastics',
        'Chemicals &amp; raw materials','Additives, colour pigment &amp; masterbatch','Bioplastics','Composites &amp; high performance materials',
        'Thermoplastic elastomers &amp; rubber'])
EXCL=["Airfare: the package price is a land package price, flights as per the schedule are quoted separately",
 "Optional Activities: Any activities or excursions not mentioned in the inclusions are not covered by the package",
 "Personal Expenses: Items of a personal nature such as laundry, souvenirs, phone calls, and minibar charges are not included",
 "Additional Travel Insurance Cost depending upon the age of the traveler ie 55 years and above",
 "Visa Services: The following visa-related expenses are not included: Invitation Charges, VFS Premium Lounge Charges & Courier Charges",
 "GST@ 05 % will be payable on total package cost","TCS @ 02 % will be payable on total package cost","Tips to Guide 25 USD","If any increase in visa & insurance charges"]
def incl(nights, extra=None):
    l=[f"{nights:02d} Night’s accommodation on mentioned hotel","Return airport transfers as per group","Fairground transfers by Luxury AC coach as per group",
       "Daily buffet breakfast at the hotel","Daily Indian Dinner at the comfort of the hotel with soft and hard drinks (soda, soft drinks, juice, whiskey and beer)"]
    if extra: l+=extra
    return l+["Single Entry Visa / 144 hour Visa charges according to airport arrival point","Overseas Travel Insurance","Exclusive Travel Kit","Services of Red Carpet’s Tour Manager"]
VISA=visa(["Passport clear scan copy with at least 6 months validity","Passport size current clear visible photo",
           "Single Entry Visa or 144 hour Visa charges are included according to the airport arrival point",
           "Pre-Arrival Registration (PAR) for Hong Kong is mandatory for eligible Indian passport holders travelling via Hong Kong"])
FACTS=('<ul><li><strong>Edition:</strong> 39th International Exhibition on Plastics and Rubber Industries</li>'
       '<li><strong>Venue:</strong> Shenzhen World Exhibition &amp; Convention Center (Bao&#39;an)</li>'
       '<li><strong>Machinery &amp; Equipment zones:</strong> Auxiliary &amp; Testing, Blow Molding &amp; Thermoforming, Extrusion, Film Tech, Injection Molding &amp; Smart Manufacturing, Flexible Packaging, Recycling Tech, Rubber Machinery</li>'
       '<li><strong>Raw Materials zones:</strong> Additives, Bioplastics, Chemicals &amp; Raw Materials, Colour Pigment &amp; Masterbatch, Composites, Recycled Plastics, TPE &amp; Rubber, Innovative Products</li>'
       '<li><strong>Key topics:</strong> advanced recycled plastics, lightweight engineering plastics, carbon reduction, cost efficiency</li></ul>')
BOOK=('<ul><li>A Registration fee of <strong>INR 75,000 per person</strong> is required at the time of booking (Non-Refundable).</li>'
      '<li>Submit the complete registration form along with all required documents to confirm your booking.</li>'
      '<li>Full payment must be received 4 weeks before departure to secure your spot.</li></ul>')
TERMS=terms(std_terms())
# ---- hotels ----
HIE=dict(name='Holiday Inn Express Shenzhen North Station',stars='4',imgs=[A+'cp-012-040.jpg',A+'cp-012-041.jpg',A+'cp-012-042.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','No.31 Jinlong Road, Longhua District, Shenzhen, Guangdong 518000, about 3 km from Shenzhen North Station (Phone: +86 755 2958 5666)'),
 ('bi-house-door','Rooms','Smart, modern rooms with daily buffet breakfast of Chinese and Western dishes'),
 ('bi-train-front','Transport','Walk to Baishilong / Minle station on Metro Line 4, close to Meilin Pass and Shanghefang shopping park'),
 ('bi-signpost','Distance','Shenzhen World Exhibition Center 54 min (53 km), Shekou Cruise Center 49 min (30 km), Bao&#39;an Airport 47 min (45 km)'),
 ('bi-clock','Check-in / Check-out','Check-in from 14:00 HRS, Check-out up to 12:00 HRS')]))
ZT=dict(name='Shenzhen Zhongtian Meijing Hotel',stars='4',imgs=[A+'cp-013-046.jpg',A+'cp-013-047.jpg',A+'cp-013-048.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','Xusheng Building, No. 4004 Bao&#39;an Avenue, Bao&#39;an District, Shenzhen 518102 (Phone: +86 755 2791 0000)'),
 ('bi-house-door','Rooms','Business hotel with elegant design blending ancient culture and modern ideas'),
 ('bi-wifi','Facilities','Conference center, art museum, leisure health workshop and the Chiu House Chinese restaurant with rooftop Popbar'),
 ('bi-signpost','Distance','Shenzhen World Exhibition Center 25 min (22 km), Shekou Cruise Center 31 min (18 km), Bao&#39;an Airport 27 min (14 km)'),
 ('bi-clock','Check-in / Check-out','Check-in from 14:00 HRS, Check-out up to 12:00 HRS')]))
DAYS=dict(name='Days Inn by Wyndham Guangzhou',stars='4',imgs=[A+'cp-014-052.jpg',A+'cp-014-053.jpg',A+'cp-014-054.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','88 Yunxiao Road, Baiyun District, Guangzhou, Guangdong 510403, close to Baiyun International Airport (Phone: +86-20-86638838)'),
 ('bi-wifi','Facilities','24-hour front desk, bar, business center, currency exchange, free breakfast buffet, high-speed internet, meeting room and restaurant'),
 ('bi-signpost','Distance','Pazhou Complex (Canton Fair) 30 min, Guangzhou Baiyun Airport (CAN) 35 min, Pazhou Ferry Terminal 30 min'),
 ('bi-clock','Check-in / Check-out','Check-in from 15:00 HRS, Check-out up to 12:00 HRS')]))
FACE=dict(name='THE FACE Style Hotel Kuala Lumpur',stars='4',imgs=[A+'cp-015-058.jpg',A+'cp-015-059.jpg',A+'cp-015-060.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','1020 Jalan Sultan Ismail, 50250 Kuala Lumpur, Malaysia, in the city centre (Phone: +603 2168 1688)'),
 ('bi-house-door','Rooms','Spacious rooms with city views, free WiFi and modern amenities'),
 ('bi-wifi','Facilities','Rooftop swimming pool, fitness centre, 24-hour front desk and restaurant serving Malaysian cuisine'),
 ('bi-signpost','Nearby','Bukit Bintang Walkway 950 m, Petronas Twin Towers 1.2 km, KLCC 1.5 km, Menara KL Tower 1.6 km'),
 ('bi-clock','Check-in / Check-out','Check-in from 15:00 HRS, Check-out up to 12:00 HRS')]))
REG=dict(name='Regency Art Hotel Macau',stars='4',imgs=[A+'cp-016-064.jpg',A+'cp-016-065.jpg',A+'cp-016-066.jpg',A+'cp-016-067.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','2 Estrada Almirante Marques Esparteiro, Taipa, Macau (Phone: +853 2883 1234)'),
 ('bi-house-door','Rooms','326 well-appointed guestrooms with sea views and Mediterranean-inspired architecture'),
 ('bi-wifi','Facilities','Health club, outdoor swimming pool set in natural greenery and signature restaurants')]))
def H(h, rooms): return dict(h, rooms=rooms)
# ---- day blocks ----
IMG_ARR=C+'itin283_day1.jpg'; IMG_DEP=C+'itin283_day7.jpg'; IMG_EXPO1=A+'cp-004-015.jpg'; IMG_EXPO2=A+'cp-002-007.jpg'
IMG_SZ=G+'cp_day_shenzhen.png'; IMG_KL=G+'cp_day_kl.png'; IMG_MO=G+'cp_day_macau.png'; IMG_CAN1=A+'itin132_day2.jpg'; IMG_CAN2=A+'itin132_day3.jpg'
def visit(d, extra=None): return [day(f'{d} April 2027 – Visit CHINAPLAS 2027',['Breakfast at the hotel.','Visit CHINAPLAS Expo 2027.']+(extra or [])+['Return back to the hotel, dinner at the comfort of the hotel &amp; overnight stay.']), None]
def arr(d, where, how): return [day(f'{d} April 2027 – Arrival in {where}',[f'Arrive at {where} Airport.',how,'Dinner at the comfort of the hotel &amp; overnight stay.']), IMG_ARR]
def expo_imgs(days):
    k=0
    for d in days:
        if d[1] is None: d[1]=(IMG_EXPO1,IMG_EXPO2)[k%2]; k+=1
    return days
CITYTOUR=lambda d:[day(f'{d} April 2027 – Shenzhen City Tour',['Breakfast at the hotel.','City tour of Shenzhen with shopping drop.','Return back to the hotel, dinner at the comfort of the hotel &amp; overnight stay.']), IMG_SZ]
DEP=lambda d,where:[day(f'{d} April 2027 – Departure',['Breakfast at the hotel &amp; check-out from the hotel.',f'Transfer to {where} Airport, return back to India.']), IMG_DEP]
HK='Transfer to the hotel via Shenzhen Cross Border Coach.'
PK=[  # key, name, city, airline, logo, price, singles(hie,zt) or combo, travel, checkout, duration, nights, rows, days, hotels
 dict(name='Chinaplas 2027 From Mumbai with Shenzhen City Tour', city='Mumbai', air='Singapore Airlines', logo=A+'flight46_logo.png', price='1,08,000', t='2027-04-10', co='2027-04-16', dur='04 Nights 05 Days', n=4,
  rows=[('SQ 423','2027-04-10','BOM 23:40','SIN 07:40+1'),('SQ 892','2027-04-11','SIN 09:50','HKG 13:25'),('SQ 853','2027-04-16','CAN 01:20','SIN 05:30'),('SQ 422','2027-04-16','SIN 07:50','BOM 10:30')],
  days=[arr('11','Hong Kong',HK),CITYTOUR('12'),visit('13'),visit('14'),[day('15 April 2027 – Visit CHINAPLAS 2027 &amp; Departure',['Breakfast at the hotel &amp; check-out from the hotel.','Visit CHINAPLAS Expo 2027.','Transfer to Guangzhou Airport.']),None]],
  hotels=[H(HIE,[('Standard','Twin',0),('Standard','Single',20500)]),H(ZT,[('Standard','Twin',5000),('Standard','Single',27500)])], extra=["City tour of Shenzhen with shopping drop as per group"]),
 dict(name='Chinaplas 2027 From Delhi 5N6D', city='Delhi', air='Thai Airways', logo=A+'thai-airways-logo.png', price='1,25,000', t='2027-04-11', co='2027-04-16', dur='05 Nights 06 Days', n=5,
  rows=[('TG 332','2027-04-11','DEL 03:20','BKK 09:15'),('TG 628','2027-04-11','BKK 10:30','HKG 14:20'),('TG 669','2027-04-16','CAN 15:45','BKK 17:45'),('TG 315','2027-04-16','BKK 18:50','DEL 21:50')],
  days=[arr('11','Hong Kong',HK),CITYTOUR('12'),visit('13'),visit('14'),visit('15'),DEP('16','Guangzhou')],
  hotels=[H(HIE,[('Standard','Twin',0),('Standard','Single',22500)]),H(ZT,[('Standard','Twin',5000),('Standard','Single',29500)])], extra=["City tour of Shenzhen with shopping drop as per group"]),
 dict(name='Chinaplas 2027 From Mumbai via Malaysia Airlines', city='Mumbai', air='Malaysia Airlines', logo=A+'flight267_logo.jpeg', price='1,22,000', t='2027-04-11', co='2027-04-16', dur='04 Nights 05 Days', n=4,
  rows=[('MH 195','2027-04-11','BOM 23:25','KUL 07:25+1'),('MH 376','2027-04-12','KUL 09:00','CAN 13:10'),('MH 073','2027-04-16','HKG 14:35','KUL 18:30'),('MH 194','2027-04-16','KUL 19:35','BOM 22:15')],
  days=[arr('12','Guangzhou','Transfer to the hotel.'),visit('13'),visit('14'),visit('15'),DEP('16','Hong Kong (via Shenzhen Cross Border Coach)')],
  hotels=[H(HIE,[('Standard','Twin',0),('Standard','Single',20500)]),H(ZT,[('Standard','Twin',5500),('Standard','Single',28000)])]),
 dict(name='Chinaplas 2027 From Mumbai via Singapore Airlines', city='Mumbai', air='Singapore Airlines', logo=A+'flight46_logo.png', price='1,09,000', t='2027-04-11', co='2027-04-17', dur='04 Nights 05 Days', n=4,
  rows=[('SQ 423','2027-04-11','BOM 23:40','SIN 07:40+1'),('SQ 892','2027-04-12','SIN 09:50','HKG 13:25'),('SQ 853','2027-04-17','CAN 01:20','SIN 05:30'),('SQ 422','2027-04-17','SIN 07:50','BOM 10:30')],
  days=[arr('12','Hong Kong',HK),visit('13'),visit('14'),visit('15'),DEP('16','Guangzhou')],
  hotels=[H(HIE,[('Standard','Twin',0),('Standard','Single',20500)]),H(ZT,[('Standard','Twin',4500),('Standard','Single',27000)])]),
 dict(name='Chinaplas 2027 From Delhi 4N5D', city='Delhi', air='Singapore Airlines', logo=A+'flight46_logo.png', price='1,11,000', t='2027-04-12', co='2027-04-18', dur='04 Nights 05 Days', n=4,
  rows=[('SQ 403','2027-04-12','DEL 21:55','SIN 06:10+1'),('SQ 850','2027-04-13','SIN 08:00','CAN 12:10'),('SQ 851','2027-04-17','CAN 13:25','SIN 17:45'),('SQ 402','2027-04-18','SIN 02:25','DEL 05:40')],
  days=[arr('13','Guangzhou','Transfer to the hotel.'),visit('14'),visit('15'),visit('16'),DEP('17','Guangzhou')],
  hotels=[H(HIE,[('Standard','Twin',0),('Standard','Single',20500)]),H(ZT,[('Standard','Twin',5000),('Standard','Single',27500)])]),
 dict(name='Chinaplas 2027 From Chennai with Canton Fair', city='Chennai', air='Singapore Airlines', logo=A+'flight46_logo.png', price='1,35,000', t='2027-04-11', co='2027-04-18', dur='06 Nights 07 Days', n=6,
  rows=[('SQ 529','2027-04-11','MAA 23:15','SIN 06:10+1'),('SQ 850','2027-04-12','SIN 08:00','CAN 12:10'),('SQ 893','2027-04-18','HKG 15:40','SIN 19:25'),('SQ 528','2027-04-18','SIN 20:25','MAA 22:00')],
  days=[arr('12','Guangzhou','Transfer to the hotel.'),visit('13'),visit('14'),
        [day('15 April 2027 – CHINAPLAS 2027 &amp; Transfer to Guangzhou',['Breakfast at the hotel &amp; check-out from the hotel.','Visit CHINAPLAS Expo 2027.','Transfer to the Guangzhou hotel &amp; check-in.','Dinner at the comfort of the hotel &amp; overnight stay.']),None],
        [day('16 April 2027 – Visit Canton Fair Phase 1',['Breakfast at the hotel.','Visit Canton Fair Phase 1 2027.','Return back to the hotel, dinner at the comfort of the hotel &amp; overnight stay.']),IMG_CAN1],
        [day('17 April 2027 – Visit Canton Fair Phase 1',['Breakfast at the hotel.','Visit Canton Fair Phase 1 2027.','Return back to the hotel, dinner at the comfort of the hotel &amp; overnight stay.']),IMG_CAN2],
        DEP('18','Hong Kong (via Shenzhen Cross Border Coach)')],
  hotels=[H(HIE,[('Standard','Twin',0),('Standard','Single',30500)]),H(DAYS,[('Standard','Twin',0)])],
  extra=["Guangzhou extension: 3 nights accommodation at the mentioned hotel","Guangzhou extension: all transfers as per the itinerary with group","Guangzhou extension: Canton Fair fairground transfers by Luxury AC coach"]),
 dict(name='Chinaplas 2027 From Ahmedabad with Kuala Lumpur', city='Ahmedabad', air='Malaysia Airlines', logo=A+'flight267_logo.jpeg', price='1,26,500', t='2027-04-11', co='2027-04-18', dur='05 Nights 06 Days', n=5,
  rows=[('MH 107','2027-04-11','AMD 23:05','KUL 06:45+1'),('MH 376','2027-04-12','KUL 09:00','CAN 13:10'),('MH 377','2027-04-16','CAN 14:35','KUL 18:40'),('MH 208','2027-04-17','KUL 23:00','AMD 01:55+1')],
  days=[arr('12','Guangzhou','Transfer to the hotel.'),visit('13'),visit('14'),visit('15'),
        [day('16 April 2027 – Guangzhou to Kuala Lumpur',['Breakfast at the hotel &amp; check-out from the hotel.','Transfer to Guangzhou Airport and fly to Kuala Lumpur.','Transfer to the hotel, dinner at an Indian Restaurant.','Check-in at the hotel &amp; overnight stay.']),IMG_KL],
        [day('17 April 2027 – Kuala Lumpur City Tour &amp; Departure',['Breakfast &amp; check-out from the hotel.','City tour with shopping drop.','Lunch at an Indian Restaurant.','Transfer to Kuala Lumpur Airport, return back to India.']),IMG_DEP]],
  hotels=[H(HIE,[('Standard','Twin',0),('Standard','Single',27500)]),H(FACE,[('Standard','Twin',0)])],
  extra=["Kuala Lumpur extension: 1 night accommodation with breakfast","Kuala Lumpur extension: 1 lunch &amp; 1 dinner at an Indian Restaurant","Kuala Lumpur extension: city tour &amp; shopping visit"]),
 dict(name='Chinaplas 2027 From Delhi with Macau', city='Delhi', air='Cathay Pacific & China Southern', logo=A+'flight81_logo.png', price='1,45,000', t='2027-04-11', co='2027-04-16', dur='05 Nights 06 Days', n=5,
  rows=[('CX 694','2027-04-11','DEL 01:10','HKG 08:20'),('CX Shuttle','2027-04-12','HKG 10:00','HKM (Macau) 11:00'),('CZ 359','2027-04-16','CAN 15:35','DEL 19:00')],
  days=[[day('11 April 2027 – Arrival &amp; Macau City Tour',['Arrive at the airport and transfer to an Indian Restaurant for lunch.','Check-in at the hotel.','Macau City Tour including Macau Tower.','Dinner at an Indian Restaurant &amp; overnight stay.']),IMG_MO],
        [day('12 April 2027 – Macau to Shenzhen',['Breakfast &amp; check-out from the hotel.','Proceed to Gongbei Border (Macau Barrier Gate).','Transfer to the Shenzhen hotel &amp; check-in.','Dinner at the comfort of the hotel &amp; overnight stay.']),IMG_ARR],
        visit('13'),visit('14'),visit('15'),DEP('16','Guangzhou')],
  hotels=[H(REG,[('Standard','Twin',0),('Standard','Single',28000)]),H(HIE,[('Standard','Twin',0)])],
  extra=["Macau extension: 1 night accommodation with breakfast","Macau extension: 1 lunch &amp; 1 dinner at an Indian Restaurant","Macau extension: Macau city tour"]),
]
lowest=min(PK,key=lambda x:int(x['price'].replace(',','')))['price']
best={}
for x in PK:
    v=int(x['price'].replace(',',''))
    if x['city'] not in best or v<best[x['city']][0]: best[x['city']]=(v,x['price'])
GROUP=group_desc(E,[('From '+c,best[c][1]) for c in ['Delhi','Mumbai','Ahmedabad','Chennai'] if c in best], lowest)
def d2(a,b): import datetime; f=lambda s:datetime.date.fromisoformat(s); return f"{f(a).day:02d} - {f(b).day:02d} April 2027"
pk=[]
for x in PK:
    dates=d2(x['t'],x['co']); nightsdays=x['dur'].replace(' Nights ',' Nights / ').replace('0','',1) if False else x['dur'].replace('0','',1).replace(' 0',' ').replace('Nights','Nights /')
    stub=('Land Package • Hotel • Visa • Meals')
    cd=city_desc(dict(E, dest_place=('Shenzhen + '+x['name'].split('with ')[1]) if 'with' in x['name'] and 'City Tour' not in x['name'] else 'Shenzhen, China'), x['city'], x['air'], dates, nightsdays, stub)
    fl_desc=flight_desc(x['city'],x['air'],x['rows']).replace('Return economy class airfare with airport taxes is included in the package. Schedules are subject to change by the airline.',
            'Suggested group flight schedule. The package price is a land package price; airfare is quoted separately. Schedules are subject to change by the airline.')
    pk.append(dict(pkg_id=None,itin_id=None,flight_id=None,hotels_exist=False,
      pkg=dict(package_name=x['name'], industry_type='Plastics & Rubber', pax='0', price=x['price'], discount=x['price'], travel_date=x['t'], check_out=x['co'], duration=dates,
        location="Shenzhen World Exhibition & Convention Center (Bao'an), Shenzhen", parent_name='chinaplas-2027', departure_city=x['city'], arrival_city='Shenzhen', country='China', continent='Asia',
        checks=['tour_manager','hotel','meals','transport','sightseeing','visa','travel_insurance'], description=GROUP, sdescription=cd,
        banner=G+'cp-banner-1500x600.jpg', thumb=G+f"cp-thumb-{x['city'].lower()}-740x450.jpg",
        seo_title=x['name']+' Tour Package', seo_sub_title='Shenzhen | Book Now',
        seo_description=f"{x['name']}: CHINAPLAS 13 - 16 April 2027 at Shenzhen World Exhibition Center. {x['dur']} land package with hotel, visa, meals and fairground transfers by Red Carpet Tours.",
        seo_keywords=f"CHINAPLAS 2027, Chinaplas 2027 Shenzhen, Chinaplas 2027 tour package, Chinaplas 2027 from {x['city']}, plastics exhibition China 2027, rubber exhibition Shenzhen"),
      itin=dict(title=x['name'], duration=x['dur'], start_point=x['city'], end_point=x['city'], travel_date=x['t'], description=cd, fact_and_figures=FACTS, booking_process=BOOK, visa=VISA,
        inclusion=lines(incl(x['n'], x.get('extra'))), exclusion=lines(EXCL), terms=TERMS, days=expo_imgs([list(d) for d in x['days']]),
        seo_title=x['name'], seo_sub_title='Shenzhen Tour Package', seo_description=None, seo_keywords=None),
      flight=dict(airline=x['air'], logo=x['logo'], rows=x['rows'], desc=fl_desc),
      hotels=x['hotels']))
S=dict(tf_id='44', tf_name='Chinaplas 2027', packages=pk)
for P in pk:
    for v in [P['pkg']['description'],P['pkg']['sdescription']]+[h['desc'] for h in P['hotels']]: no_star(v)
json.dump(S,open(OUT,'w'),indent=1); print('ok', len(pk)); print([ (p['pkg']['package_name'], p['itin']['duration'], len(p['itin']['days'])) for p in pk])
