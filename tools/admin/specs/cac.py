import json, sys
sys.path.insert(0,'/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/build')
from lib import *
A='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/assets_cac/'
OUT='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/build/spec_cac.json'
E=dict(short='CAC 2027', dest_code='PVG', dest_place='Shanghai, China', badge='24 – 26 March 2027 • NECC',
 intro=('<strong style="color:#111">CAC 2027</strong>, the China International Agrochemical &amp; Crop Protection Exhibition, will be held from '
        '<strong style="color:#111">24 – 26 March 2027</strong> at the <strong style="color:#111">National Exhibition and Convention Center (NECC)</strong>, Shanghai, China. '
        'Running since 1999, CAC brings together 2,300+ exhibitors across four sectors (Crop Protection, FSHOW, CACE and AgTech), covering the entire crop inputs industry chain.'),
 ev=[('Edition','CAC 2027 (since 1999)'),('Dates','24 – 26 March 2027'),('Timing','24 – 25 Mar: 09:00 – 17:30, 26 Mar: 09:00 – 15:00'),
     ('Venue','National Exhibition and Convention Center (NECC)'),('Location','Shanghai, China'),('Scale','2,300+ Exhibitors | 4 Sectors')],
 focus=['Crop protection: herbicides, insecticides, fungicides','Pesticide raw materials &amp; intermediates','Fertilizers, biostimulants &amp; soil amendments (FSHOW)',
        'Agrochemical production &amp; packaging equipment (CACE)','Irrigation, greenhouse &amp; seed technology (AgTech)','Agricultural drones &amp; spraying equipment',
        'Smart agriculture &amp; agricultural robots','Registration, CRO, consulting &amp; logistics services'])
incl4=["Return economy class airfare on mentioned airline","Airport taxes for India and China","Return airport transfer as per group","04 Night’s accommodation on mentioned hotel",
 "Fairground transfers by Luxury AC coach as per group","Daily buffet breakfast at the hotel","Daily Indian Dinner at the comfort of the hotel with soft and hard drinks (soda, soft drinks, juice, whiskey and beer)",
 "Shopping drop & Evening Huangpu River Cruise","Group Visa Charges","Overseas Travel Insurance","Exclusive Travel Kit","Services of Red Carpet’s Tour Manager"]
inclVN=incl4+["Vietnam extension: Return airport transfer as per group","Vietnam extension: 2 Nights accommodation with breakfast at Ramana Saigon Hotel",
 "Vietnam extension: Cu Chi Tunnel – Mekong Delta Tour and Ho Chi Minh City tour with shopping drop","Vietnam extension: Lunch and Dinner at Indian Restaurant as per the itinerary",
 "Vietnam extension: eVisa Single Entry for Indian Passport Holders"]
excl=["Optional Activities: Any activities or excursions not mentioned in the inclusions are not covered by the package",
 "Personal Expenses: Items of a personal nature such as laundry, souvenirs, phone calls, and minibar charges are not included",
 "Pre/Post Accommodation & individual transfers on additional charges","Additional Travel Insurance Cost depending upon the age of the traveler ie 55 years and above",
 "Urgent visa processing, Single or Double-entry visas will incur additional charges","Additional Charges if anyone requires Sticker Visa: INR 5,500/- Per Person",
 "Visa Services: The following visa-related expenses are not included: Invitation Charges, VFS Premium Lounge Charges & Courier Charges",
 "GST@ 05 % will be payable on total package cost","TCS @ 02 % will be payable on total package cost","Tips to Guide 25 USD","If any increase in visa & insurance charges"]
VISA=visa(["Passport clear scan copy with at least 6 months validity","Passport size current clear visible photo","China Group Visa charges are included in the package","Sticker Visa (if required) at INR 5,500 per person additional"])
FACTS=('<ul><li><strong>Since:</strong> 1999</li><li><strong>Exhibitors:</strong> 2,300+</li><li><strong>Sectors:</strong> Crop Protection, FSHOW, CACE, AgTech</li>'
       '<li><strong>Opening times:</strong> 24 &amp; 25 March 09:00 – 17:30, 26 March 09:00 – 15:00</li><li><strong>Getting there:</strong> NECC Shanghai is on Metro Line 2 and Line 17</li></ul>')
BOOK=('<ul><li>A Registration fee of <strong>INR 75,000 per person</strong> is required at the time of booking (Non-Refundable).</li>'
      '<li>Submit the complete registration form along with all required documents to confirm your booking.</li>'
      '<li>Full payment must be received 4 weeks before departure to secure your spot.</li></ul>')
TERMS=terms(std_terms())
D4=[day('22 - 23 March 2027 – Arrival in Shanghai',['Arrive in Shanghai.','Transfer to the hotel.','Dinner at the comfort of the hotel.']),
    day('24 March 2027 – Visit CAC Expo',['Breakfast at the hotel.','Visit CAC Expo 2027 at NECC Shanghai.','Return back to the hotel &amp; dinner at the comfort of the hotel.']),
    day('25 March 2027 – Visit CAC Expo',['Breakfast at the hotel.','Visit CAC Expo 2027 at NECC Shanghai.','Return back to the hotel &amp; dinner at the comfort of the hotel.']),
    day('26 March 2027 – CAC Expo + Huangpu River Cruise',['Breakfast at the hotel.','Visit CAC Expo 2027 at NECC Shanghai.','Evening Huangpu River Cruise.','Return back to the hotel &amp; dinner at the comfort of the hotel.']),
    day('27 March 2027 – Departure to India',['Breakfast at the hotel.','Check-out from the hotel.','Transfer to the Shanghai Airport, return back to India.'])]
DVN=D4[:4]+[day('27 March 2027 – Shanghai to Ho Chi Minh City',['Breakfast at the hotel &amp; check-out.','Transfer to the Shanghai Airport and fly to Ho Chi Minh City (SGN).','Transfer for dinner at an Indian Restaurant.','Check-in at the hotel &amp; overnight stay.']),
    day('28 March 2027 – Cu Chi Tunnel &amp; Mekong Delta Tour',['Breakfast at the hotel.','Cu Chi Tunnel – Mekong Delta Tour.','Lunch and dinner at an Indian Restaurant.','Overnight stay at the hotel.']),
    day('29 March 2027 – Ho Chi Minh City Tour &amp; Departure',['Breakfast and check-out from the hotel.','Half day Ho Chi Minh City tour with shopping.','Lunch at an Indian Restaurant.','Transfer to the SGN Airport, return back to India.'])]
ART=hotel_li([('bi-geo-alt','Location','No.16, Lane 1199, Zhennan Road, Putuo District, Shanghai, P. R. China (Phone: +86 21 6031 2000)'),
 ('bi-house-door','Rooms','212 contemporary guestrooms in 5 room types with cosy interiors, curated colourful artworks and homeware'),
 ('bi-wifi','Facilities','24-hour gym, yoga room, self-service laundry room and Townsquare, a vibrant social hub for food, drinks and community events'),
 ('bi-train-front','Distance','NECC Shanghai 25 min (14 km), Nanjing Road 20 min, Pudong Airport (PVG) 45 min, Hongqiao Airport (SHA) 20 min'),
 ('bi-cup-hot','Dining','Townsquare menu celebrating local ingredients in a contemporary way, plus daily Indian dinner as per package'),
 ('bi-clock','Check-in / Check-out','Check-in from 15:00 HRS, Check-out up to 12:00 HRS')])
NOV=hotel_li([('bi-geo-alt','Location','No 8 Lane 377, Shanlian Road, Baoshan, Shanghai 201900, China (Phone: +86 21 3638 8999)'),
 ('bi-house-door','Rooms','Star-standard rooms with customized bathroom and bedding and Xiaomi smart home controls'),
 ('bi-wifi','Facilities','Soothing SPA, sports and fitness, business office, international catering and 30-second self-service check-in'),
 ('bi-train-front','Distance','NECC Shanghai 45 min (20 km), Nanjing Road 30 min, Pudong Airport (PVG) 37 min (44 km), Hongqiao Airport (SHA) 49 min (16 km)'),
 ('bi-signpost','Nearby','Nanxiang Old Street, Guyi Garden, MCC Xiangteng City Plaza, Nanxiang Taimao Commercial Plaza, Shanghai University'),
 ('bi-clock','Check-in / Check-out','Check-in from 15:00 HRS, Check-out up to 12:00 HRS')])
RAM=hotel_li([('bi-geo-alt','Location','323 Le Van Sy Street, District 3, Ho Chi Minh City 70000, Vietnam, 10 minutes from Tan Son Nhat Airport (Phone: +84-283-8439-999)'),
 ('bi-house-door','Rooms','4-star rooms in the heart of the shopping, business and entertainment district'),
 ('bi-wifi','Facilities','Casino, spa, fitness center, business center and event halls for 30 to 330 guests'),
 ('bi-cup-hot','Dining','The Café restaurant with international cuisine and Asian favourites')])
def hotels(single, vn=False):
    h=[dict(name='Artyzen Habitat Taopu Shanghai',stars='5',desc=ART,rooms=[('Standard','Twin',0),('Standard','Single',single)]),
       dict(name='Novotel Shanghai Baoshan Jiusi',stars='4',desc=NOV,rooms=[('Standard','Twin',0),('Standard','Single',single)])]
    if vn: h.append(dict(name='Ramana Saigon Hotel',stars='4',desc=RAM,rooms=[('Standard','Twin',0)]))
    return h
CITIES=[ # pkg_id, itin_id, flight_id, city, airline, price, checkout, port, rows
 ('1017','281','265','Delhi','China Eastern Airlines','1,15,000','2027-03-27','Delhi-IGI',[('MU 564','2027-03-22','DEL 19:55','PVG 04:35+1'),('MU 563','2027-03-27','PVG 13:35','DEL 17:45')]),
 ('1015','283','267','Mumbai','Malaysia Airlines','1,15,000','2027-03-29','Mumbai-CSMIA',[('MH 195','2027-03-22','BOM 23:45','KUL 07:25+1'),('MH 388','2027-03-23','KUL 08:55','PVG 14:15'),('MH 387','2027-03-28','PVG 02:10','KUL 07:45'),('MH 194','2027-03-29','KUL 19:35','BOM 22:15')]),
 ('1016','280','264','Ahmedabad','IndiGo Airlines','1,15,000','2027-03-27','Ahmedabad-SVPI',[('6E 6556','2027-03-22','AMD 16:35','CCU 19:00'),('6E 1709','2027-03-22','CCU 21:45','PVG 04:40+1'),('6E 1710','2027-03-27','PVG 05:40','CCU 09:05'),('6E 6072','2027-03-27','CCU 12:10','AMD 14:50')]),
 ('1018','286','51','Chennai','Singapore Airlines','1,16,000','2027-03-27','Chennai-MAA',[('SQ 529','2027-03-22','MAA 23:15','SIN 06:10+1'),('SQ 828','2027-03-23','SIN 07:20','PVG 12:45'),('SQ 831','2027-03-27','PVG 13:50','SIN 19:40'),('SQ 528','2027-03-27','SIN 20:25','MAA 22:10')]),
]
VNROWS=[('VN 978','2027-03-22','BOM 23:10','SGN 05:50+1'),('VN 524','2027-03-23','SGN 09:20','PVG 14:15'),('VN 525','2027-03-27','PVG 15:25','SGN 18:55'),('VN 979','2027-03-29','SGN 18:00','BOM 21:35')]
GROUP=group_desc(E,[('From Delhi','1,15,000'),('From Mumbai','1,15,000'),('From Ahmedabad','1,15,000'),('From Chennai','1,16,000'),('Mumbai + Vietnam','1,48,000')],'1,15,000')
def dfmt(a,b): return f"{int(a[-2:]):02d} - {int(b[-2:]):02d} March 2027"
CH=['tour_manager','hotel','meals','transport','sightseeing','visa','flight','travel_insurance']
pk=[]
for pid,iid,fid,city,air,price,co,port,rows in CITIES:
    dates=dfmt('2027-03-22',co)
    pk.append(dict(pkg_id=pid,itin_id=iid,flight_id=fid,hotels_exist=True,
      pkg=dict(package_name=f'CAC Agrochem 2027 From {city}', industry_type='Agrochemicals, Crop Protection & Fertilizers', pax='0', price=price, discount=price,
        travel_date='2027-03-22', check_out=co, duration=dates, location='National Exhibition and Convention Center (NECC), Shanghai', parent_name='cac-agrochem-2027',
        departure_city=city, arrival_city='Shanghai', country='China', continent='Asia', checks=CH,
        description=GROUP, sdescription=city_desc(E,city,air,dates,'4 Nights / 5 Days','Flights • 5 Star Hotel • Visa • Meals'),
        seo_title=f'CAC Agrochem 2027 Tour Package From {city}', seo_sub_title='Shanghai | Book Now',
        seo_description=f'CAC 2027 tour package from {city}: 24 - 26 March 2027 at NECC Shanghai. 4N/5D with {air} flights, hotel, group visa, meals, fairground transfers and Huangpu River cruise by Red Carpet Tours.',
        seo_keywords=f'CAC 2027, CAC Agrochem 2027, CAC Expo Shanghai 2027, CAC 2027 tour package, CAC 2027 travel package from {city}, agrochemical exhibition China 2027'),
      itin=dict(title=f'CAC Agrochem 2027 From {city}', duration='04 Nights 05 Days', start_point=port, end_point=port, travel_date='2027-03-22',
        description=city_desc(E,city,air,dates,'4 Nights / 5 Days','Flights • 5 Star Hotel • Visa • Meals'), fact_and_figures=FACTS, booking_process=BOOK, visa=VISA,
        inclusion=lines(incl4), exclusion=lines(excl), terms=TERMS, days=[[d,None] for d in D4]),
      flight=dict(airline=air, rows=rows, desc=flight_desc(city,air,rows)),
      hotels=hotels(19500)))
vdates=dfmt('2027-03-22','2027-03-29')
vdesc=city_desc(dict(E,dest_place='Shanghai + Ho Chi Minh City'),'Mumbai','Vietnam Airlines',vdates,'6 Nights / 7 Days','Shanghai + Vietnam • Flights • Hotels • Visa')
pk.append(dict(pkg_id=None,itin_id=None,flight_id=None,hotels_exist=False,
  pkg=dict(package_name='CAC Agrochem 2027 From Mumbai with Vietnam', industry_type='Agrochemicals, Crop Protection & Fertilizers', pax='0', price='1,48,000', discount='1,48,000',
    travel_date='2027-03-22', check_out='2027-03-29', duration=vdates, location='National Exhibition and Convention Center (NECC), Shanghai', parent_name='cac-agrochem-2027',
    departure_city='Mumbai', arrival_city='Shanghai', country='China', continent='Asia', checks=CH, description=GROUP, sdescription=vdesc,
    banner=A+'pkg1015_0.jpg', thumb=A+'pkg1015_1.jpg',
    seo_title='CAC Agrochem 2027 + Vietnam Tour Package From Mumbai', seo_sub_title='Shanghai & Ho Chi Minh City | Book Now',
    seo_description='CAC 2027 with Vietnam tour package from Mumbai: CAC Expo 24 - 26 March 2027 at NECC Shanghai plus 2 nights in Ho Chi Minh City with Cu Chi Tunnel and Mekong Delta tour. 6N/7D with Vietnam Airlines.',
    seo_keywords='CAC 2027 Vietnam package, CAC Agrochem 2027 from Mumbai, CAC Expo Shanghai 2027 tour, Shanghai Vietnam business tour, Ho Chi Minh City tour package'),
  itin=dict(title='CAC Agrochem 2027 From Mumbai with Vietnam', duration='06 Nights 07 Days', start_point='Mumbai-CSMIA', end_point='Mumbai-CSMIA', travel_date='2027-03-22',
    description=vdesc, fact_and_figures=FACTS, booking_process=BOOK, visa=VISA, inclusion=lines(inclVN), exclusion=lines(excl), terms=TERMS,
    days=[[d,A+f'itin283_day{n+1}.jpg'] for n,d in enumerate(DVN)]),
  flight=dict(airline='Vietnam Airlines', logo=A+'vietnam-airlines-logo.png', rows=VNROWS, desc=flight_desc('Mumbai','Vietnam Airlines',VNROWS)),
  hotels=[dict(h, imgs=(A+'artyzen-habitat-taopu-shanghai-%d.jpg', A+'novotel-shanghai-baoshan-jiusi-%d.jpg')[i] and [((A+'artyzen-habitat-taopu-shanghai-%d.jpg', A+'novotel-shanghai-baoshan-jiusi-%d.jpg')[i])%k for k in range(1,6)]) for i,h in enumerate(hotels(26000)[:2])]
         + [dict(hotels(26000,True)[2], imgs=[A+'ramana-005.jpg',A+'ramana-004.jpg',A+'ramana-006.jpg'])]))
S=dict(tf_id='35', tf_name='CAC Agrochem 2027', packages=pk)
for P in pk:
    for v in [P['pkg']['description'],P['pkg']['sdescription'],P['itin']['description']]+[h['desc'] for h in P['hotels']]: no_star(v)
json.dump(S,open(OUT,'w'),indent=1); print('ok', len(pk))
