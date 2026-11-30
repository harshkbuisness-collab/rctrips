import sys; sys.path.insert(0,'/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/bin')
from gen import *
SP='/tmp/claude-0/-home-user/36413d30-39e8-58e9-935b-f68711ce968e/scratchpad/'; U=SP+'img/psc/use/'
FAIR=dict(id=47,name='Printing South China & Label Expo 2027',slug='printing-south-china-2027',industry='Printing, Labeling & Packaging',venue='China Import and Export Fair Complex (Area A), Guangzhou',dates='4 - 6 March 2027',country='China',city='Guangzhou')
intro='<strong style="color:#111">PRINTING SOUTH CHINA 2027</strong>, the 33rd South China International Exhibition on Printing Industry, will be held from <strong style="color:#111">4 – 6 March 2027</strong> at <strong style="color:#111">Area A, China Import and Export Fair Complex, Guangzhou</strong>. A 4-in-1 expo with Sino-Label, Sino-Pack and PACKINNO, it covers printing, labeling, packaging and packaging products with a focus on digital, intelligent and sustainable trends.'
DET=[('Edition','33rd Printing South China'),('Dates','4 – 6 March 2027'),('Opening Hours','9:30 am – 5:30 pm (6 Mar till 4:00 pm)'),('Venue','China Import and Export Fair Complex, Area A'),('Location','Guangzhou, China'),('Co-located','Sino-Label, Sino-Pack & PACKINNO')]
FOC=['Prepress & digital printing','General printing','Post-press & packaging processing','Paper container & corrugated packaging','Innovative packaging materials','Flexible packaging & labels']
P1=[('Ex Delhi','₹1,28,000*'),('Ex Mumbai','₹1,31,000*'),('Ex Chennai','₹1,25,000*')]
P2=[('Ex Delhi','₹1,28,000*'),('Ex Ahmedabad','₹1,41,000*')]
CODE={'Delhi':'DEL','Mumbai':'BOM','Chennai':'MAA','Ahmedabad':'AMD'}
FACTS=facts([('Edition','33rd South China International Exhibition on Printing Industry'),('Venue','Area A, China Import and Export Fair Complex, Guangzhou'),('Opening hours','4–5 March 2027 9:30am – 5:30pm, 6 March 2027 9:30am – 4:00pm (last admission 30 minutes before closing)'),('4-in-1 Expo','Printing South China, Sino-Label, Sino-Pack and PACKINNO'),('End-use sectors','food, beverages, catering/takeaway, daily chemicals, pharmaceuticals, tobacco/alcohol, electronics and pop culture/creative goods')])
VISA='Passport clear scan copy with at least 6 months validity//Passport size current clear visible photo//144 hour group visa charges are included'
INC1=["Return economy class airfare on the mentioned airline.","Airport taxes for India and China.","Return HK airport – hotel transfers by cross-border coach.","04 night's accommodation at the mentioned hotel.","Fairground transfers by luxury AC coach as per group.","Daily buffet breakfast at the hotel with 02 Indian dishes.","Daily Indian dinner at the comfort of the hotel with soft and hard drinks (soda, soft drinks, juice, whiskey and beer).","Evening Pearl River Cruise.","City tour with shopping.","144 hour group visa charges.","02 water bottles daily.","English speaking guide.","Overseas Travel Insurance.","Exclusive Travel Kit.","Services of Red Carpet's Tour Manager."]
INC2=INC1+["Hong Kong extension: 1 night accommodation with breakfast at Harbour Plaza 8 Degrees, Hong Kong.","1 way Guangzhou hotel to Hong Kong hotel transfer by cross-border coach.","1 way hotel to airport transfer in Hong Kong.","1 lunch & 1 dinner at an Indian restaurant in Hong Kong.","City tour of Hong Kong."]
EXC='\r\n'.join(["Optional Activities: Any activities or excursions not mentioned in the inclusions are not covered by the package.","Personal Expenses: Items of a personal nature such as laundry, souvenirs, phone calls, and minibar charges are not included.","Additional Travel Insurance Cost depending upon the age of the traveler i.e. 55 years and above.","Visa Services: Courier charges & express visa charges are not included.","GST @ 05 % will be payable on total package cost.","TCS @ 02 % will be payable on total package cost.","Tips to Guide 25 USD.","Any increase in visa & insurance charges."])
DI=dict(name='Days Inn by Wyndham Guangzhou',stars=4,desc=hotel_desc('88 Yunxiao Road, Baiyun District, Guangzhou, Guangdong 510403 (Phone: +86-20-86638838)','Comfortable rooms close to Baiyun International Airport and the Zhu River','24-hour front desk, bar, business centre, buffet breakfast, high-speed internet, meeting room, restaurant','Pazhou Complex 30 min, Guangzhou Baiyun Airport (CAN) 35 min, Pazhou Ferry Terminal 30 min, Hong Kong Airport 2 hrs 30 min'),images=[U+f'days-inn-guangzhou-{i}.jpg' for i in (1,2,3)])
HP=dict(name='Harbour Plaza 8 Degrees, Hong Kong',stars=4,desc=hotel_desc('199 Kowloon City Road, To Kwa Wan, Kowloon, Hong Kong','Modern rooms with harbour and city views','Outdoor pool, all-day buffet restaurant, fitness centre, meeting rooms, free Wi-Fi','Hong Kong International Airport approx. 45 min, Tsim Sha Tsui approx. 15 min'),rooms=[('Standard','Twin',0)],images=[U+f'harbour-plaza-8-degrees-{i}.jpg' for i in (1,2,3,4)])
def days(ext,arr_date):
    exl=['Breakfast at the hotel.','Visit PRINTING SOUTH CHINA 2027 Expo.','Return back to the hotel & dinner at the comfort of the hotel.']
    d=[(day(arr_date,'Arrival in Hong Kong & Transfer to Guangzhou',['Arrive in Hong Kong, transfer to the hotel in Guangzhou by cross-border coach.','Dinner at the comfort of the hotel.','Overnight stay at the hotel.']),U+'psc-day-hotel.jpg'),
       (day('04 March 2027','Visit PRINTING SOUTH CHINA 2027',exl),U+'psc-day-expo-crowd.jpg'),
       (day('05 March 2027','Visit PRINTING SOUTH CHINA 2027',exl),U+'psc-day-expo-hall.jpg'),
       (day('06 March 2027','PRINTING SOUTH CHINA 2027 & Evening Pearl River Cruise',['Breakfast at the hotel.','Visit PRINTING SOUTH CHINA 2027 Expo.','Evening Pearl River Cruise.','Return back to the hotel & dinner at the comfort of the hotel.']),U+'psc-day-canton-complex.jpg')]
    if ext:
        d+=[(day('07 March 2027','Transfer to Hong Kong & City Tour',['Breakfast at the hotel, check-out & transfer to Hong Kong by cross-border coach.','Hong Kong city tour, check-in at the hotel.','Lunch & dinner at an Indian restaurant.','Overnight stay at the hotel.']),U+'psc-day-hongkong.jpg'),
            (day('08 March 2027','Departure',['Breakfast at the hotel & check-out.','Transfer to Hong Kong Airport, return back to India. Tour ends.']),U+'psc-day-departure.jpg')]
    else:
        d+=[(day('07 March 2027','Departure',['Breakfast at the hotel & check-out.','Transfer to Hong Kong Airport by cross-border coach, return back to India. Tour ends.']),U+'psc-day-departure.jpg')]
    return d
def mk(city,price,legs,airline,logo,ext,start,arr):
    nm=f'Printing South China 2027 From {city}'+(' with Hong Kong' if ext else '')
    prices=P2 if ext else P1; low='₹1,28,000*' if ext else '₹1,25,000*'
    dfair=desc(intro,'PRINTING SOUTH CHINA 2027',('INDIA',' • '.join(c for c in ['Delhi','Mumbai','Chennai','Ahmedabad'])),('CAN','Guangzhou, China'),[('From '+a[3:],b) for a,b in P1]+[('From Ahmedabad (with HK)','₹1,41,000*')],'₹1,25,000*','4 – 6 March 2027 • Guangzhou',DET,FOC)
    dp=desc(intro,'PRINTING SOUTH CHINA 2027',(CODE[city],city+', India'),('CAN','Guangzhou, China'),[(a,b) for a,b in prices],'₹'+price+'*','4 – 6 March 2027 • Guangzhou',DET,FOC)
    ss=22500 if ext else 19500
    di=dict(DI,rooms=[('Standard','Twin',0),('Standard','Single',ss)])
    return dict(fair=FAIR,name=nm,start=start,end='2027-03-08' if ext else '2027-03-07',price=price,**{'from':city},
      desc_fair=dfair,desc_pkg=dp,seo=f'{nm}: Printing South China 4 - 6 March 2027 at China Import and Export Fair Complex, Guangzhou. '+('05 Nights 06 Days' if ext else '04 Nights 05 Days')+' package with flights, hotel, visa, meals & transfers.',
      kw=f'Printing South China 2027, Printing South China 2027 Guangzhou, Printing South China 2027 tour package, Printing South China 2027 from {city}, Sino-Label 2027, Sino-Pack 2027, printing exhibition China 2027',
      icons=['tour_manager','hotel','meals','transport','sightseeing','visa','flight','travel_insurance'],banner=SP+'up/printing-south-china-2027-banner.jpg',thumb=U+'psc-2027-thumb-740x450.jpg',
      duration='05 Nights 06 Days' if ext else '04 Nights 05 Days',facts=FACTS,visa=VISA,inc='\r\n'.join(INC2 if ext else INC1),exc=EXC,days=days(ext,arr),
      hotels=[di,HP] if ext else [di],flight=dict(airline=airline,logo=SP+'img/logo/'+logo,legs=legs,desc=flight_desc(f'Ex {city} – {airline}',legs)))
SPECS=[
 mk('Delhi','1,28,000',[('CX 698','2027-03-02','DEL 22:45','HKG 06:15+1'),('CX 679','2027-03-07','HKG 20:15','DEL 00:10+1')],'Cathay Pacific Airlines','cathay.png',False,'2027-03-02','03 March 2027'),
 mk('Mumbai','1,31,000',[('CX 696','2027-03-02','BOM 22:55','HKG 06:55+1'),('CX 663','2027-03-07','HKG 20:00','BOM 00:40+1')],'Cathay Pacific Airlines','cathay.png',False,'2027-03-02','03 March 2027'),
 mk('Chennai','1,25,000',[('CX 632','2027-03-03','MAA 02:00','HKG 09:50'),('CX 641','2027-03-07','HKG 21:25','MAA 00:35+1')],'Cathay Pacific Airlines','cathay.png',False,'2027-03-03','03 March 2027'),
 mk('Delhi','1,28,000',[('AI 314','2027-03-02','DEL 22:40','HKG 06:15+1'),('AI 315','2027-03-08','HKG 08:15','DEL 12:15')],'Air India Airlines','airindia.png',True,'2027-03-02','03 March 2027'),
 mk('Ahmedabad','1,41,000',[('AI 2938','2027-03-02','AMD 18:50','DEL 20:40'),('AI 314','2027-03-02','DEL 22:40','HKG 06:15+1'),('AI 315','2027-03-08','HKG 08:15','DEL 12:15'),('AI 881','2027-03-08','DEL 14:50','AMD 16:35')],'Air India Airlines','airindia.png',True,'2027-03-02','03 March 2027'),
]
