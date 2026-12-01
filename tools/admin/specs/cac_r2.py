"""CAC 2027 — brochure R2 (2026-12-01). Builds spec_cac_r2.json for engine.js.
Changes vs R1: 4N5D prices per hotel (Novotel lower), Ex-Bombay 4N5D dropped -> pkg 1015 becomes Mumbai + Kuala Lumpur 6N7D,
new Delhi 5N6D (SQ), Vietnam Novotel price 1,45,000. Extra options per city use parent_name 'cac-agrochem-2027-<city>'."""
import sys, os, json
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import lib; from lib import *
lib.CODES={}                      # owner: full place names in the ticket, no airport codes
sys.argv=[sys.argv[0]]; import cac as R1   # reuse R1 texts (E, incl, excl, visa, terms, days, hotel blocks)
A='/tmp/claude-0/-home-user-rctrips/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/cac_assets/'
O='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/assets_cac/'
OUT=os.path.join(HERE,'spec_cac_r2.json')
E=dict(R1.E, dest_code='Shanghai', dest_place='China')
CH=R1.CH
def hotels(nov_single, art_extra, single, extra=None):
    h=[dict(name='Novotel Shanghai Baoshan Jiusi',stars='4',desc=R1.NOV,rooms=[('Standard','Twin',0),('Standard','Single',nov_single)]),
       dict(name='Artyzen Habitat Taopu Shanghai',stars='5',desc=R1.ART,rooms=[('Standard','Twin',art_extra),('Standard','Single',art_extra+single)])]
    return h+(extra or [])
FUR=dict(name='Furama Bukit Bintang Kuala Lumpur',stars='4',imgs=[A+'furama-facade-FBB.jpg',A+'furama-fbb_Deluxe_Twin.jpg',A+'furama-fbb-g-lobby.jpg',A+'furama-fbb-g-pool.jpg',A+'furama-fbb-g-gym.jpg'],
  desc=hotel_li([('bi-geo-alt','Location','136, Jalan Changkat Thambi Dollah, Pudu, 55100 Kuala Lumpur, next to the Golden Triangle (Phone: +60 3-2788 8888)'),
   ('bi-house-door','Rooms','Elegant modern business hotel rooms with spectacular city views'),
   ('bi-wifi','Facilities','Fully equipped gym with pool view (06:00 to 22:00), laundry and dry cleaning, 24-hour room service'),
   ('bi-signpost','Nearby','LaLaport Bukit Bintang, The Exchange TRX, Berjaya Times Square, Pavilion KL, Sungai Wang Plaza, Low Yat Plaza, Chinatown; Hang Tuah monorail and LRT within walking distance')]),
  rooms=[('Standard','Twin',0)])
def pk(pid,iid,fid,name,parent,city,air,price,t,co,dur,ds,days,rows,hot,incl,excl=R1.excl,stub='Flights • Hotel • Visa • Meals',dest=None,logo=None,banner=None,thumb=None,hex_=True):
    dates=f"{int(t[-2:]):02d} - {int(co[-2:]):02d} March 2027"
    EE=dict(E,dest_place=dest or 'China')
    cd=f'<div style="{lib.W}">'+intro_p(EE['intro'])+lib._ticket(EE['short'],city,'India',EE['dest_code'],EE['dest_place'],[('Airline',air),('Travel Dates',dates),('Duration',ds)],'PACKAGE FROM',city.upper(),stub,EE['badge'])+lib._bottom(EE['ev'],EE['focus'])+'</div>'
    P=dict(pkg_id=pid,itin_id=iid,flight_id=fid,hotels_exist=hex_,
      pkg=dict(package_name=name, industry_type='Agrochemicals, Crop Protection & Fertilizers', pax='0', price=price, discount=price, travel_date=t, check_out=co, duration=dates,
        location='National Exhibition and Convention Center (NECC), Shanghai', parent_name=parent, departure_city=city, arrival_city='Shanghai', country='China', continent='Asia', checks=CH,
        description=GROUP, sdescription=cd, seo_title=name+' Tour Package', seo_sub_title='Shanghai | Book Now',
        seo_description=f'{name}: CAC Expo 24 - 26 March 2027 at NECC Shanghai. {ds} with {air} flights, hotel, group visa, meals, fairground transfers and Huangpu River cruise by Red Carpet Tours.',
        seo_keywords=f'CAC 2027, CAC Agrochem 2027, CAC Expo Shanghai 2027, CAC 2027 tour package from {city}, agrochemical exhibition China 2027'),
      itin=dict(title=name, duration=dur, start_point=city, end_point=city, travel_date=t, description=cd, fact_and_figures=R1.FACTS, booking_process=R1.BOOK, visa=R1.VISA,
        inclusion=lines(incl), exclusion=lines(excl), terms=R1.TERMS, days=days, seo_title=name, seo_sub_title='Shanghai Tour Package'),
      flight=dict(airline=air, rows=rows, desc=flight_desc(city,air,rows), **({'logo':logo} if logo else {})), hotels=hot)
    if banner: P['pkg']['banner']=banner; P['pkg']['thumb']=thumb
    return P
GROUP=group_desc(E,[('From Delhi','1,16,500'),('From Mumbai','1,23,500'),('From Ahmedabad','1,19,500'),('From Chennai','1,16,500')],'1,16,500').replace('line-height:1.1">INDIA<','line-height:1.1">India<')
D4=[[d,None] for d in R1.D4]
incl5=[x.replace('04 Night’s','05 Night’s') for x in R1.incl4]
# Delhi 5N6D days
D56=[[day('21 - 22 March 2027 – Arrival in Shanghai',['Arrive in Shanghai.','Transfer to the hotel.','Dinner at the comfort of the hotel.']),O+'itin281_day1.jpg'],
     [day('23 March 2027 – Free Day for Shopping &amp; Huangpu River Cruise',['Breakfast at the hotel.','Day free for shopping.','Evening Huangpu River Cruise.','Dinner at the comfort of the hotel.']),O+'itin283_day4.jpg'],
     [day('24 March 2027 – Visit CAC Expo',['Breakfast at the hotel.','Visit CAC Expo 2027 at NECC Shanghai.','Return back to the hotel &amp; dinner at the comfort of the hotel.']),O+'itin281_day2.jpg'],
     [day('25 March 2027 – Visit CAC Expo',['Breakfast at the hotel.','Visit CAC Expo 2027 at NECC Shanghai.','Return back to the hotel &amp; dinner at the comfort of the hotel.']),O+'itin281_day3.jpg'],
     [day('26 March 2027 – Visit CAC Expo',['Breakfast at the hotel.','Visit CAC Expo 2027 at NECC Shanghai.','Return back to the hotel &amp; dinner at the comfort of the hotel.']),O+'itin281_day4.jpg'],
     [day('27 March 2027 – Departure to India',['Breakfast at the hotel.','Check-out from the hotel.','Transfer to the Shanghai Airport, return back to India.']),O+'itin281_day5.jpg']]
# Mumbai + KL 6N7D days (1015 keeps its 5 day images; days 6-7 get new images)
DKL=[[R1.D4[0],None],[R1.D4[1],None],[R1.D4[2],None],[R1.D4[3],None],
     [day('27 March 2027 – Shanghai to Kuala Lumpur',['Breakfast at the hotel &amp; check-out.','Transfer to the Shanghai Airport.','Flight MH 387, 28 March PVG 02:10 to KUL 07:45.']),None],
     [day('28 March 2027 – Kuala Lumpur City Tour &amp; Petronas Towers',['Arrive at Kuala Lumpur Airport &amp; transfer to the hotel.','City tour with Petronas Towers.','Lunch &amp; dinner at an Indian Restaurant.','Overnight stay at the hotel.']),'/home/user/imagegen/cp_day_kl.png'],
     [day('29 March 2027 – Shopping &amp; Departure',['Breakfast &amp; check-out from the hotel.','Transfer for shopping drop.','Lunch at an Indian Restaurant.','Transfer to Kuala Lumpur Airport, return back to India.']),O+'itin283_day7.jpg']]
KL_INCL=incl5+["Kuala Lumpur extension: return airport transfer as per group","Kuala Lumpur extension: 1 night accommodation with breakfast",
 "Kuala Lumpur extension: city tour, Petronas Towers &amp; shopping visit","Kuala Lumpur extension: 2 lunches and 1 dinner at an Indian Restaurant","Kuala Lumpur extension: visa charges"]
DEL=[('MU 564','2027-03-22','DEL 19:55','PVG 04:35+1'),('MU 563','2027-03-27','PVG 13:35','DEL 17:45')]
AMD=[('6E 6556','2027-03-22','AMD 16:35','CCU 19:00'),('6E 1709','2027-03-22','CCU 21:45','PVG 04:40+1'),('6E 1710','2027-03-27','PVG 05:40','CCU 09:05'),('6E 6072','2027-03-27','CCU 12:10','AMD 14:50')]
MAA=[('SQ 529','2027-03-22','MAA 23:15','SIN 06:10+1'),('SQ 828','2027-03-23','SIN 07:20','PVG 12:45'),('SQ 831','2027-03-27','PVG 13:50','SIN 19:40'),('SQ 528','2027-03-27','SIN 20:25','MAA 22:10')]
KL=[('MH 195','2027-03-22','BOM 23:45','KUL 07:25+1'),('MH 388','2027-03-23','KUL 09:10','PVG 14:30'),('MH 387','2027-03-28','PVG 02:10','KUL 07:45'),('MH 194','2027-03-29','KUL 19:35','BOM 22:15')]
SQD=[('SQ 403','2027-03-21','DEL 21:45','SIN 05:55+1'),('SQ 828','2027-03-22','SIN 07:20','PVG 12:45'),('SQ 833','2027-03-27','PVG 16:25','SIN 22:15'),('SQ 402','2027-03-28','SIN 02:25','DEL 05:40')]
SQLOGO='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/assets_cp/flight46_logo.png'
P=[
 pk('1017','281','265','CAC Agrochem 2027 From Delhi','cac-agrochem-2027','Delhi','China Eastern Airlines','1,16,500','2027-03-22','2027-03-27','04 Nights 05 Days','4 Nights / 5 Days',D4,DEL,hotels(19500,3000,19500),R1.incl4),
 pk('1016','280','264','CAC Agrochem 2027 From Ahmedabad','cac-agrochem-2027','Ahmedabad','IndiGo Airlines','1,19,500','2027-03-22','2027-03-27','04 Nights 05 Days','4 Nights / 5 Days',D4,AMD,hotels(19500,3000,19500),R1.incl4),
 pk('1018','286','51','CAC Agrochem 2027 From Chennai','cac-agrochem-2027','Chennai','Singapore Airlines','1,16,500','2027-03-22','2027-03-27','04 Nights 05 Days','4 Nights / 5 Days',D4,MAA,hotels(19500,3000,19500),R1.incl4),
 pk('1015','283','267','CAC Agrochem 2027 From Mumbai with Kuala Lumpur','cac-agrochem-2027','Mumbai','Malaysia Airlines','1,23,500','2027-03-22','2027-03-29','06 Nights 07 Days','6 Nights / 7 Days',DKL,KL,
    hotels(27000,3000,27000,[FUR]),KL_INCL,excl=["Airfare: the package price is a land package price, flights as per the schedule are quoted separately"]+R1.excl,
    stub='Shanghai + Kuala Lumpur • Hotels • Visa • Meals',dest='+ Kuala Lumpur'),
 pk('1164','384',None,'CAC Agrochem 2027 From Mumbai with Vietnam','cac-agrochem-2027-mumbai','Mumbai','Vietnam Airlines','1,45,000','2027-03-22','2027-03-29','06 Nights 07 Days','6 Nights / 7 Days',
    [[d,None] for d in R1.DVN],R1.VNROWS,hotels(26000,3000,26000,[dict(name='Ramana Saigon Hotel',stars='4',desc=R1.RAM,rooms=[('Standard','Twin',0)])]),R1.inclVN,
    stub='Shanghai + Vietnam • Flights • Hotels • Visa',dest='+ Ho Chi Minh City'),
 pk(None,None,None,'CAC Agrochem 2027 From Delhi 5N6D','cac-agrochem-2027-delhi','Delhi','Singapore Airlines','1,16,500','2027-03-21','2027-03-28','05 Nights 06 Days','5 Nights / 6 Days',D56,SQD,
    [dict(h,imgs=[O+('novotel-shanghai-baoshan-jiusi-%d.jpg' if i==0 else 'artyzen-habitat-taopu-shanghai-%d.jpg')%k for k in range(1,6)]) for i,h in enumerate(hotels(19500,3000,19500))],incl5,
    logo=SQLOGO,banner=A+'cac-2027-delhi-5n6d-banner.jpg',thumb=A+'cac-2027-delhi-5n6d-thumb.jpg',hex_=False),
]
P[4]['flight_id']=None; P[4]['flight']=None          # Vietnam flights unchanged
S=dict(tf_id='35',tf_name='CAC Agrochem 2027',packages=P)
for x in P:
    for t in [x['pkg']['description'],x['pkg']['sdescription']]+[h['desc'] for h in x['hotels']]: no_star(t)
json.dump(S,open(OUT,'w'),indent=1); print('ok',len(P),OUT)
