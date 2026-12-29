"""MoreFood Expo + Food Machinery Expo 2027 (25-27 Feb 2027, NECC Shanghai): fair + 2 packages from owner PDF (29 Dec 2026)."""
FAIR=dict(name='MoreFood Expo 2027',slug='morefood-expo-2027',industry='Food, Foodservice & Food Machinery',
  venue='National Exhibition and Convention Center (NECC), Shanghai',country='China',city='Shanghai',date='2027-02-25',dates='25 - 27 February 2027')
CHK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b1252b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:middle"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
FOCUS=['Prepared foods, frozen meals, rice, noodles & dim sum','Meat, poultry & seafood','Hot pot & barbecue ingredients','Soup bases, sauces, seasonings & oils','Beverages, drink mixes & snacks','Food processing & packaging machinery','Central kitchen, catering & cold chain equipment']
FAIR_DESC=('<div class="exhibition-info"><div class="intro-text"><p><strong>MoreFood Expo 2027</strong> (China Foodservice Supply Chain Expo), held together with '
 '<strong>Food Machinery Expo (FME) 2027</strong>, takes place from <strong>25 – 27 February 2027</strong> at the <strong>National Exhibition and Convention Center (NECC), Shanghai</strong>. '
 'Meet food and equipment suppliers under one roof – prepared foods, meat and seafood, hot pot and barbecue, sauces and seasonings, beverages and ingredients, plus food processing, packaging, central kitchen and cold chain machinery.</p></div>'
 '<div class="card exhibition-card mb-4"><div class="card-body"><div class="row g-4"><div class="col-md-6"><h5><i class="bi bi-info-circle me-2"></i>Event Details</h5><ul class="list-unstyled">'
 '<li><strong>Dates:</strong> 25 – 27 February 2027</li><li><strong>Venue:</strong> National Exhibition and Convention Center (NECC), Shanghai</li>'
 '<li><strong>Timings:</strong> 09:00 – 18:00 local time</li><li><strong>Halls:</strong> 1.1H–4.1H Food & ingredients • 5.1H–6.1H Food machinery • 7.1H–8.1H Prepared foods</li></ul></div>'
 '<div class="col-md-6"><h5><i class="bi bi-stars me-2"></i>Highlights</h5><ul>'+''.join('<li>%s</li>'%x for x in FOCUS)+'</ul></div></div></div></div></div>')
FAQ=[('When and where is MoreFood Expo 2027?','MoreFood Expo 2027 with Food Machinery Expo 2027 is held from <strong>25 to 27 February 2027</strong> at the National Exhibition and Convention Center (NECC), Shanghai, 09:00 – 18:00 local time.'),
 ('What will I see at MoreFood Expo & FME 2027?','Prepared foods, frozen meals, dim sum and noodles, meat, poultry and seafood, hot pot and barbecue, sauces and seasonings, beverages and ingredients – plus food processing, thermal processing, bakery automation, packaging, cold chain, central kitchen and catering equipment.'),
 ('Which package options are available?','A 4 Nights / 5 Days package from Delhi at <strong>₹1,28,000 per person</strong> (twin sharing, with China Eastern flights), and a Land Package at <strong>₹70,000 per person</strong> without flights. Single supplement ₹22,500.'),
 ('Which hotel is included?','Artyzen Habitat Taopu Shanghai 5* or similar – about 25 minutes (14 km) from NECC.'),
 ('Is the China visa included?','Yes, group visa charges are included. Sticker visa is ₹7,500 per person extra; urgent, single or double-entry visas cost extra.'),
 ('How do I get a visa invitation letter and VIP badge?','Contact Akhil Jajoo (IBC Group), India Representative for MoreFood Expo and Food Machinery Expo 2027: +91 99202 60800, akhiljajoo@ibcgroup.co.in.')]
INC_AIR=['Return economy class airfare on mentioned airline.','Airport taxes for India and China.']
INC=['Return airport transfer as per group.','04 Night’s accommodation on mentioned hotel.','Fairground transfers by Luxury AC coach as per group.','Daily buffet breakfast at the hotel.',
 'Daily Indian Dinner comfort of the hotel with soft and hard drinks (soda, soft drinks, juice, whiskey and beer).','Shopping drop & Evening Huangpu River Cruise.','Group Visa Charges','Overseas Travel Insurance.','Exclusive Travel Kit.','Services of Red Carpet’s Tour Manager.']
EXC=['Optional Activities: Any activities or excursions not mentioned in the inclusions are not covered by the package.',
 'Personal Expenses: Items of a personal nature such as laundry, souvenirs, phone calls, and minibar charges are not included.',
 'Pre/Post Accommodation: Additional nights before or after your included hotel stay will incur an extra charge of USD 130 per night, including room and breakfast only.',
 'Individual Transfers: Transfers outside of the scheduled group transfers will cost USD 100 per van, per way.',
 'Additional Travel Insurance Cost depending upon the age of the traveler i.e. 55 years and above.',
 'This package includes a Group Visa Charges. Urgent visa processing Single or double-entry visas will incur additional charges.',
 'Additional Charges if anyone requires Sticker Visa: Rs.7,500/- Per Person',
 'Visa Services: The following visa-related expenses are not included: Invitation Charges, VFS Premium Lounge Charges & Courier Charges.',
 'GST @ 05 % will be payable on total package cost.','TCS @ 02 % will be payable on total package cost.','Tips to Guide 25 USD.','If any increase in visa & insurance charges.']
def day(h,lines): return '<ul><strong class="text-muted">%s</strong><br> %s </ul>'%(h,'<br> '.join(lines))
DAYS=[day('24 – 25 Feb 2027 – Arrival in Shanghai & Visit MoreFood Expo',['Arrive in Shanghai, transfer to the hotel. Check-in at the hotel.','Breakfast at the hotel.','Visit MoreFood Expo 2027 at NECC Shanghai.','Return back to the hotel & dinner at the comfort of the hotel.']),
 day('26 Feb 2027 – Visit MoreFood Expo',['Breakfast at the hotel.','Visit MoreFood Expo 2027 at NECC Shanghai.','Return back to the hotel & dinner at the comfort of the hotel.']),
 day('27 Feb 2027 – Visit MoreFood Expo',['Breakfast at the hotel.','Visit MoreFood Expo 2027 at NECC Shanghai.','Return back to the hotel & dinner at the comfort of the hotel.']),
 day('28 Feb 2027 – Shopping Drop at AP Plaza & Evening Huangpu River Cruise',['Breakfast at the hotel.','Shopping drop at AP Plaza.','Evening Huangpu River Cruise.','Return back to the hotel & dinner at the comfort of the hotel.']),
 day('01 Mar 2027 – Departure to India',['Breakfast at the hotel.','Check-out from the hotel.','Transfer to the Shanghai Airport, return back to India.'])]
FACTS=('<ul><li><strong>MoreFood Expo 2027:</strong> China Foodservice Supply Chain Expo, 25 – 27 Feb 2027, NECC Shanghai</li>'
 '<li><strong>Food Machinery Expo (FME) 2027:</strong> co-located – processing, packaging, central kitchen, cold chain & catering equipment</li>'
 '<li><strong>Halls:</strong> 1.1H–4.1H Food & ingredients • 5.1H–6.1H Food machinery • 7.1H–8.1H Prepared foods</li>'
 '<li><strong>Visa letters & VIP badges:</strong> Akhil Jajoo (IBC Group), +91 99202 60800, akhiljajoo@ibcgroup.co.in</li></ul>')
VISA='Passport clear scan copy with at least 6 months validity//Passport size current clear visible photo//Group visa charges are included//Sticker visa: Rs.7,500 per person extra'
PKGS=[dict(key='delhi',name='MoreFood Expo 2027 From Delhi',from_='Delhi',price=128000,start='2027-02-24',end='2027-03-01',dur='24 February - 01 March 2027',
   inc=INC_AIR+INC,thumb='assets/images/mf-thumb-delhi-740x450.jpg',label='Ex Delhi',
   flight=dict(airline='China Eastern Airlines',legs=[('MU 564','24-Feb','DEL 20:40','PVG 04:55+1'),('MU 563','01-Mar','PVG 14:00','DEL 19:10')])),
 dict(key='land',name='MoreFood Expo 2027 Land Package',from_='Shanghai',price=70000,start='2027-02-25',end='2027-03-01',dur='25 February - 01 March 2027',
   inc=INC,thumb='assets/images/mf-thumb-land-740x450.jpg',label='Land Package',flight=None)]
SINGLE=22500
