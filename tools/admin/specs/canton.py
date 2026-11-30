import json, sys, datetime
sys.path.insert(0,'/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/build')
from lib import *
B='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/'
A=B+'assets_cp/'; C=B+'assets_cac/'; G='/home/user/imagegen/'
OUT=B+'build/spec_canton.json'
E=dict(short='CANTON FAIR 2027', dest_code='CAN', dest_place='Guangzhou, China', badge='Phase 1 • 15 – 19 April 2027',
 intro=('<strong style="color:#111">Canton Fair 2027 Phase 1</strong> (China Import and Export Fair) will be held from <strong style="color:#111">15 – 19 April 2027</strong> '
        'at the <strong style="color:#111">China Import and Export Fair Complex (Pazhou)</strong>, Guangzhou, China. Phase 1 covers consumer electronics and information products, '
        'household electrical appliances, lighting, electrical products, hardware and tools.'),
 ev=[('Event','Canton Fair 2027 Phase 1'),('Dates','15 – 19 April 2027'),('Venue','China Import and Export Fair Complex (Pazhou)'),('Location','Guangzhou, China'),
     ('Phase 2','23 – 27 April 2027'),('Phase 3','1 – 5 May 2027')],
 focus=['Consumer electronics &amp; information products','Household electrical appliances','Lighting equipment','Electronic &amp; electrical products',
        'Spare parts','Hardware','Tools','Sourcing from thousands of Chinese manufacturers'])
EXCL=["Optional Activities: Any activities or excursions not mentioned in the inclusions are not covered by the package",
 "Personal Expenses: Items of a personal nature such as laundry, souvenirs, phone calls, and minibar charges are not included",
 "Additional Travel Insurance Cost depending upon the age of the traveler ie 55 years and above",
 "Visa Services: The following visa-related expenses are not included: Courier Charges & express visa Charges",
 "GST@ 05 % will be payable on total package cost","TCS @ 02 % will be payable on total package cost","Tips to Guide 25 USD","If any increase in visa & insurance charges"]
def incl(n, shenzhen=False, macau=False):
    l=[f"{n:02d} Night’s accommodation on mentioned hotel","Return airport transfers as per group","Fairground transfers by Luxury AC coach as per group",
       "Daily buffet breakfast at the hotel","Daily Indian Dinner at the comfort of the hotel with soft and hard drinks (soda, soft drinks, juice, whiskey and beer)",
       "Complimentary Networking Gala Dinner (1)","Evening Pearl River Cruise","City tour with shopping drop as per group"]
    if shenzhen: l.append("Day trip to Shenzhen market tour as per the itinerary")
    if macau: l+=["Macau extension: 1 night accommodation with breakfast","Macau extension: 1 lunch &amp; 1 dinner at an Indian Restaurant","Macau extension: Macau city tour"]
    return l+["Single Entry Visa / 144 hour Visa charges according to airport arrival point","Overseas Travel Insurance","Exclusive Travel Kit","Services of Red Carpet’s Tour Manager"]
VISA=visa(["Passport clear scan copy with at least 6 months validity","Passport size current clear visible photo",
           "Single Entry Visa or 144 hour Visa charges are included according to the airport arrival point",
           "Pre-Arrival Registration (PAR) for Hong Kong is mandatory for eligible Indian passport holders travelling via Hong Kong"])
FACTS=('<ul><li><strong>Phase 1 (15 – 19 April):</strong> Consumer Electronics and Information Products, Household Electrical Appliances, Spare Parts, Lighting Equipment, Electronic and Electrical Products, Hardware, Tools</li>'
       '<li><strong>Phase 2 (23 – 27 April):</strong> Ceramics, Household Items, Kitchenware, Home Decorations, Gifts, Building Materials, Furniture</li>'
       '<li><strong>Phase 3 (1 – 5 May):</strong> Home Textiles, Garments, Shoes, Bags, Food, Medicines and Health Products, Toys, Office Supplies</li>'
       '<li><strong>Venue:</strong> China Import and Export Fair Complex, Pazhou, Guangzhou</li></ul>')
BOOK=('<ul><li>A Registration fee of <strong>INR 75,000 per person</strong> is required at the time of booking (Non-Refundable).</li>'
      '<li>Submit the complete registration form along with all required documents to confirm your booking.</li>'
      '<li>Full payment must be received 4 weeks before departure to secure your spot.</li></ul>')
TERMS=terms(std_terms())
DAYS_HOTEL=dict(name='Days Inn by Wyndham Guangzhou',stars='4',imgs=[A+'cp-014-052.jpg',A+'cp-014-053.jpg',A+'cp-014-054.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','88 Yunxiao Road, Baiyun District, Guangzhou, Guangdong 510403, close to Baiyun International Airport (Phone: +86-20-86638838)'),
 ('bi-wifi','Facilities','24-hour front desk, bar, business center, currency exchange, free breakfast buffet, high-speed internet, meeting room and restaurant'),
 ('bi-signpost','Distance','Pazhou Complex (Canton Fair) 30 min, Guangzhou Baiyun Airport (CAN) 35 min, Pazhou Ferry Terminal 30 min'),
 ('bi-clock','Check-in / Check-out','Check-in from 15:00 HRS, Check-out up to 12:00 HRS')]))
REG=dict(name='Regency Art Hotel Macau',stars='4',imgs=[A+'cp-016-064.jpg',A+'cp-016-065.jpg',A+'cp-016-066.jpg',A+'cp-016-067.jpg'],desc=hotel_li([
 ('bi-geo-alt','Location','2 Estrada Almirante Marques Esparteiro, Taipa, Macau (Phone: +853 2883 1234)'),
 ('bi-house-door','Rooms','326 well-appointed guestrooms with sea views and Mediterranean-inspired architecture'),
 ('bi-wifi','Facilities','Health club, outdoor swimming pool set in natural greenery and signature restaurants')]))
ARR=C+'itin283_day1.jpg'; DEPI=C+'itin283_day7.jpg'; CAN1=A+'itin132_day2.jpg'; CAN2=A+'itin132_day3.jpg'; CAN3=A+'itin132_day5.jpg'; CRUISE=G+'cn_day_cruise.png'; SZ=G+'cp_day_shenzhen.png'; MO=G+'cp_day_macau.png'
def v(d, cruise=False, img=None): return [day(f'{d} April 2027 – Visit Canton Fair'+(' + Pearl River Cruise' if cruise else ''),['Breakfast at the hotel.','Visit Canton Fair 2027 Phase 1.']+(['Evening Pearl River Cruise.'] if cruise else [])+['Return back to the hotel &amp; dinner at the comfort of the hotel.']), img]
def arr(a,b): return [day(f'{a} - {b} April 2027 – Arrival in Guangzhou / Hong Kong',['Arrive in Guangzhou / Hong Kong Airport.','Transfer to the hotel.','Dinner at the comfort of the hotel.']), ARR]
def dep(d): return [day(f'{d} April 2027 – Departure',['Breakfast &amp; check-out from the hotel.','Transfer to the Guangzhou / Hong Kong Airport, return back to India.']), DEPI]
D1=[arr('13','14'),v('15',img=CAN1),v('16',img=CAN2),v('17',True,CRUISE),dep('18')]
D2=[arr('14','15'),v('16',img=CAN1),v('17',True,CRUISE),v('18',img=CAN2),dep('19')]
D3=[arr('13','14'),v('15',img=CAN1),v('16',True,CRUISE),v('17',img=CAN2),
    [day('18 April 2027 – Day Trip to Shenzhen Market Tour',['Breakfast at the hotel.','Visit Huaqiangbei Electronics Market.','Visit Dongmen Shopping Street.','Shenzhen OCT Bay, Civic Center &amp; city skyline area.','Return back to the hotel &amp; dinner at the comfort of the hotel.']),SZ],
    [day('19 April 2027 – Departure',['Breakfast &amp; check-out from the hotel.','Transfer to the Guangzhou Airport, return back to India.']),DEPI]]
D4=[[day('13 April 2027 – Arrival in Macau &amp; City Tour',['Arrive at the airport (HKM) &amp; transfer to the hotel.','Transfer to an Indian Restaurant for lunch, check-in at the hotel.','Macau City Tour including Macau Tower.','Dinner at an Indian Restaurant &amp; overnight stay.']),MO],
    [day('14 April 2027 – Macau to Guangzhou',['Breakfast &amp; check-out from the hotel.','Proceed to Gongbei Border (Macau Barrier Gate).','Transfer to the Guangzhou hotel &amp; check-in.','Dinner at the comfort of the hotel.']),ARR],
    v('15',img=CAN1),v('16',img=CAN2),v('17',True,CRUISE),
    [day('18 April 2027 – Departure',['Breakfast &amp; check-out from the hotel.','Transfer to the Hong Kong Airport, return back to India.']),DEPI]]
LOGO={'Cathay Pacific':A+'flight81_logo.png','Thai Airways':A+'thai-airways-logo.png','Singapore Airlines':A+'flight46_logo.png'}
R=lambda *x:list(x)
P=[ # (city, airline, price, start, end, days, nights, single, rows, plan)
 ('Delhi','Cathay Pacific','1,24,000','2027-04-13','2027-04-18',D1,4,19500,[R('CX 698','2027-04-13','DEL 22:45','HKG 06:40+1'),R('CX 679','2027-04-18','HKG 20:10','DEL 23:50')],'p1'),
 ('Delhi','Thai Airways','1,18,000','2027-04-14','2027-04-18',D1,4,19500,[R('TG 332','2027-04-14','DEL 03:20','BKK 09:15'),R('TG 628','2027-04-14','BKK 10:30','HKG 14:20'),R('TG 669','2027-04-18','CAN 15:45','BKK 17:45'),R('TG 315','2027-04-18','BKK 18:50','DEL 21:50')],'p1'),
 ('Mumbai','Singapore Airlines','1,25,000','2027-04-13','2027-04-19',D1,4,19500,[R('SQ 423','2027-04-13','BOM 23:40','SIN 07:10+1'),R('SQ 882','2027-04-14','SIN 08:40','HKG 12:40'),R('SQ 853','2027-04-19','CAN 01:20','SIN 05:30'),R('SQ 422','2027-04-19','SIN 07:50','BOM 10:30')],'p1'),
 ('Chennai','Singapore Airlines','1,22,000','2027-04-13','2027-04-18',D1,4,19500,[R('SQ 529','2027-04-13','MAA 23:15','SIN 06:10+1'),R('SQ 850','2027-04-14','SIN 08:00','CAN 12:10'),R('SQ 893','2027-04-18','HKG 15:40','SIN 19:25'),R('SQ 528','2027-04-18','SIN 20:25','MAA 22:00')],'p1'),
 ('Delhi','Cathay Pacific','1,18,000','2027-04-14','2027-04-19',D2,4,19500,[R('CX 698','2027-04-14','DEL 22:45','HKG 06:40+1'),R('CX 679','2027-04-19','HKG 20:10','DEL 23:50')],'p2'),
 ('Delhi','Singapore Airlines','1,11,000','2027-04-14','2027-04-20',D2,4,19500,[R('SQ 403','2027-04-14','DEL 21:55','SIN 06:10+1'),R('SQ 850','2027-04-15','SIN 08:00','CAN 12:10'),R('SQ 851','2027-04-19','CAN 13:25','SIN 17:45'),R('SQ 402','2027-04-20','SIN 02:35','DEL 05:40')],'p2'),
 ('Mumbai','Singapore Airlines','1,15,000','2027-04-14','2027-04-20',D2,4,19500,[R('SQ 423','2027-04-14','BOM 23:40','SIN 07:10+1'),R('SQ 892','2027-04-15','SIN 09:50','HKG 13:55'),R('SQ 853','2027-04-20','CAN 01:20','SIN 05:30'),R('SQ 422','2027-04-20','SIN 07:50','BOM 10:30')],'p2'),
 ('Chennai','Singapore Airlines','1,20,000','2027-04-14','2027-04-19',D2,4,19500,[R('SQ 529','2027-04-14','MAA 23:15','SIN 06:10+1'),R('SQ 850','2027-04-15','SIN 08:00','CAN 12:10'),R('SQ 893','2027-04-19','HKG 15:40','SIN 19:25'),R('SQ 528','2027-04-19','SIN 20:25','MAA 22:00')],'p2'),
 ('Mumbai','Thai Airways','1,22,000','2027-04-15','2027-04-19',D2,4,19500,[R('TG 352','2027-04-15','BOM 02:40','BKK 08:40'),R('TG 628','2027-04-15','BKK 10:30','HKG 14:20'),R('TG 629','2027-04-19','HKG 15:30','BKK 17:20'),R('TG 317','2027-04-19','BKK 18:55','BOM 21:55')],'p2'),
 ('Ahmedabad','Thai Airways','1,21,000','2027-04-15','2027-04-20',D2,4,19500,[R('TG 344','2027-04-15','AMD 01:05','BKK 07:00'),R('TG 628','2027-04-15','BKK 10:30','HKG 14:20'),R('TG 669','2027-04-19','CAN 15:45','BKK 17:45'),R('TG 343','2027-04-19','BKK 21:00','AMD 00:10+1')],'p2'),
 ('Delhi','Singapore Airlines','1,17,000','2027-04-13','2027-04-20',D3,5,22500,[R('SQ 403','2027-04-13','DEL 21:55','SIN 06:10+1'),R('SQ 850','2027-04-14','SIN 08:00','CAN 12:10'),R('SQ 851','2027-04-19','CAN 13:25','SIN 17:45'),R('SQ 402','2027-04-20','SIN 02:35','DEL 05:40')],'p3'),
 ('Delhi','Cathay Pacific','1,43,000','2027-04-13','2027-04-19',D4,5,28000,[R('CX 672','2027-04-13','HYD 02:40','HKG 10:25'),R('CX Shuttle','2027-04-13','HKG','HKM (Macau)'),R('CX 673','2027-04-18','HKG 22:15','HYD 01:35+1')],'p4'),
]
def fd(a,b): f=datetime.date.fromisoformat; return f"{f(a).day:02d} to {f(b).day:02d} April"
pk=[]; best={}
for city,air,price,s,e,days,n,single,rows,plan in P:
    rng=fd(s,e); val=int(price.replace(',',''))
    if city not in best or val<best[city][0]: best[city]=(val,price)
GROUP=group_desc(E,[('From '+c,best[c][1]) for c in ['Delhi','Mumbai','Ahmedabad','Chennai'] if c in best], min(best.values())[1])
for city,air,price,s,e,days,n,single,rows,plan in P:
    rng=fd(s,e)
    if plan=='p3': name=f'Canton Fair 2027 Phase 1 From {city} with Shenzhen Market Tour'
    elif plan=='p4': name=f'Canton Fair 2027 Phase 1 From {city} with Macau'
    else: name=f'Canton Fair 2027 Phase 1 From {city} {rng} by {air}'
    dates=rng.replace(' to ',' - ')+' 2027'; dur={4:'04 Nights 05 Days',5:'05 Nights 06 Days'}[n]; dshort={4:'4 Nights / 5 Days',5:'5 Nights / 6 Days'}[n]
    cd=city_desc(dict(E,dest_place='Macau + Guangzhou' if plan=='p4' else 'Guangzhou, China'),city,air,dates,dshort,'Flights • Hotel • Visa • Meals')
    hotels=[dict(DAYS_HOTEL,rooms=[('Standard','Twin',0),('Standard','Single',single)])] if plan!='p4' else [dict(REG,rooms=[('Standard','Twin',0),('Standard','Single',single)]),dict(DAYS_HOTEL,rooms=[('Standard','Twin',0)])]
    fdsc=flight_desc(city,air,[tuple(r) for r in rows]).replace('Return economy class airfare with airport taxes is included in the package. Schedules are subject to change by the airline.','Group flight schedule for this package. Schedules are subject to change by the airline.')
    pk.append(dict(pkg_id=None,itin_id=None,flight_id=None,hotels_exist=False,
      pkg=dict(package_name=name, industry_type='Consumer Electronics, Appliances, Lighting, Hardware & Tools', pax='0', price=price, discount=price, travel_date=s, check_out=e, duration=dates,
        location='China Import and Export Fair Complex (Pazhou), Guangzhou', parent_name='canton-fair-china-2027', departure_city=city, arrival_city='Guangzhou', country='China', continent='Asia',
        checks=['tour_manager','hotel','meals','transport','sightseeing','visa','flight','travel_insurance'], description=GROUP, sdescription=cd,
        banner=G+'cn-banner-1500x600.jpg', thumb=G+f'cn-thumb-{city.lower()}-740x450.jpg',
        seo_title=f'Canton Fair 2027 Phase 1 Tour Package From {city}', seo_sub_title='Guangzhou | Book Now',
        seo_description=f'{name}: Canton Fair Phase 1, 15 - 19 April 2027 at Pazhou Complex, Guangzhou. {dshort} with {air} flights, hotel, visa, meals, fairground transfers and Pearl River cruise by Red Carpet Tours.',
        seo_keywords=f'Canton Fair 2027, Canton Fair Phase 1 2027, Canton Fair April 2027, Canton Fair 2027 tour package, Canton Fair 2027 from {city}, Guangzhou trade fair 2027'),
      itin=dict(title=name, duration=dur, start_point=city, end_point=city, travel_date=s, description=cd, fact_and_figures=FACTS, booking_process=BOOK, visa=VISA,
        inclusion=lines(incl(n, plan=='p3', plan=='p4')), exclusion=lines(EXCL), terms=TERMS, days=[list(d) for d in days], seo_title=name, seo_sub_title='Guangzhou Tour Package'),
      flight=dict(airline=air if plan!='p4' else 'Cathay Pacific', logo=LOGO[air], rows=rows, desc=fdsc),
      hotels=hotels))
S=dict(tf_id='70', tf_name='Canton Fair China 2027', packages=pk)
for x in pk:
    for t in [x['pkg']['description'],x['pkg']['sdescription']]+[h['desc'] for h in x['hotels']]: no_star(t)
json.dump(S,open(OUT,'w'),indent=1); print('ok',len(pk)); [print(' ',x['pkg']['package_name'],x['pkg']['price']) for x in pk]
