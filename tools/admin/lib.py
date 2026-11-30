"""Shared content builders (approved formats): flat boarding-pass description, accordion terms, day html, hotel <li> details."""
import re
RED='#b1252b'; RED2='#c2383b'; INK='#1f2937'; MUTED='#64748b'; LINE='#e5e7eb'
PLANE='<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'
CHECK='<path d="M5 12.5l4.5 4.5L19 7.5"/>'
def ic(path,c,s,w=2): return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:middle">{path}</svg>'
CODES={'Delhi':'DEL','Mumbai':'BOM','Ahmedabad':'AMD','Chennai':'MAA','Bengaluru':'BLR','Hyderabad':'HYD','Kolkata':'CCU'}
W='font-family:Poppins,Inter,sans-serif;'

def _ticket(expo, code, place, dest_code, dest_place, mid, stub_label, stub_big, stub_line, badge):
    return (f'<div style="display:flex;flex-wrap:wrap;background:#fff;border-radius:18px;box-shadow:0 1px 3px rgba(0,0,0,.06);overflow:hidden;margin-bottom:22px;border:1px solid {LINE}">'
     f'<div style="flex:3 1 420px;padding:22px 24px">'
     f'<div style="display:flex;justify-content:space-between;align-items:center;color:{RED};font-weight:700;font-size:12px;letter-spacing:2px">RED CARPET TOURS • BUSINESS PASS<span style="color:{MUTED}">{expo.upper()}</span></div>'
     f'<div style="display:flex;align-items:center;justify-content:space-between;margin:18px 0">'
     f'<div><div style="font-size:26px;font-weight:800;color:{INK};line-height:1.1">{code}</div><div style="color:{MUTED};font-size:13px">{place}</div></div>'
     f'<div style="flex:1;margin:0 18px;border-top:2px dashed {RED2};position:relative;text-align:center"><span style="position:relative;top:-14px;background:#fff;padding:0 8px;color:{RED}">{ic(PLANE,RED,26)}</span></div>'
     f'<div style="text-align:right"><div style="font-size:26px;font-weight:800;color:{INK};line-height:1.1">{dest_code}</div><div style="color:{MUTED};font-size:13px">{dest_place}</div></div></div>'
     f'<div style="display:flex;flex-wrap:wrap;gap:22px">'
     + ''.join(f'<div><div style="font-size:11px;color:{MUTED};text-transform:uppercase;letter-spacing:1px">{l}</div><div style="font-weight:600;color:{INK}">{v}</div></div>' for l,v in mid)
     + f'</div></div>'
     f'<div style="flex:1 1 200px;background:{RED};color:#fff;padding:22px;border-left:3px dashed #fff;display:flex;flex-direction:column;justify-content:center;text-align:center">'
     f'<div style="font-size:12px;letter-spacing:2px;opacity:.85">{stub_label}</div><div style="font-size:26px;font-weight:800">{stub_big}</div>'
     f'<div style="margin-top:8px;font-size:13px;opacity:.9">{stub_line}</div>'
     f'<div style="margin-top:12px;background:#fff;color:{RED};border-radius:20px;padding:6px 10px;font-weight:700;font-size:13px">{badge}</div></div></div>')

def _bottom(ev, focus):
    return (f'<div style="display:flex;flex-wrap:wrap;gap:18px">'
     f'<div style="flex:1 1 320px;background:#fff;border:1px solid {LINE};border-radius:12px;padding:18px 20px">'
     f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px">Event Details</div>'
     + ''.join(f'<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="color:{MUTED}">{l}</span><span style="color:{INK};font-weight:600;text-align:right">{v}</span></div>' for l,v in ev)
     + f'</div><div style="flex:1 1 320px;background:#fff;border:1px solid {LINE};border-radius:12px;padding:18px 20px">'
     f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px">Exhibition Focus</div>'
     + ''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:6px 0;font-size:14px;color:{INK}">{ic(CHECK,RED,18,3)}{f}</div>' for f in focus)
     + '</div></div>')

def intro_p(html): return f'<p style="color:#475569;line-height:1.75;margin:0 0 20px">{html}</p>'

def city_desc(E, city, airline, dates, duration, stub_line):
    return f'<div style="{W}">' + intro_p(E['intro']) + _ticket(E['short'], CODES.get(city, city[:3].upper()), f'{city}, India', E['dest_code'], E['dest_place'],
        [('Airline',airline),('Travel Dates',dates),('Duration',duration)], 'PACKAGE FROM', city.upper(), stub_line, E['badge']) + _bottom(E['ev'],E['focus']) + '</div>'

def group_desc(E, rows, lowest):
    """rows: [(label, price)]"""
    return f'<div style="{W}">' + intro_p(E['intro']) + _ticket(E['short'], 'INDIA', ' • '.join(sorted({r[0].replace('From ','') for r in rows}, key=lambda x:[r[0].replace('From ','') for r in rows].index(x))), E['dest_code'], E['dest_place'],
        [(l, f'₹{p}*') for l,p in rows], 'PACKAGES FROM', f'₹{lowest}*', 'per person, twin sharing', E['badge']) + _bottom(E['ev'],E['focus']) + '</div>'

def day(head, lines): return '<ul><strong class="text-muted">'+head+'</strong><br> '+'<br> '.join(lines)+' </ul>'

def clean_line(s):
    s=s.replace('i.e.','ie').replace('Rs.','INR ').replace('Rs ','INR ').replace('  ',' ').strip()
    s=re.sub(r'\s+',' ',s)
    return s

def lines(items):
    """newline list; the site splits on '.' so keep only a trailing full stop"""
    out=[]
    for it in items:
        it=clean_line(it).rstrip('.')
        it=it.replace('.', '')  # no inner dots
        out.append(it+'.')
    return '\n'.join(out)

def visa(items): return '//'.join(clean_line(x).rstrip('.').replace('.','') for x in items)

def terms(secs):
    out='<div class="accordion" id="travelAccordion">\n'
    for t,items in secs:
        k=re.sub(r'[^A-Za-z]','',t)[:14]
        out+=(f'    <!-- {t} -->\n    <div class="accordion-item">\n      <h2 class="accordion-header" id="heading{k}">\n'
              f'        <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse{k}" aria-expanded="false" aria-controls="collapse{k}">\n          {t}\n        </button>\n      </h2>\n'
              f'      <div id="collapse{k}" class="accordion-collapse collapse" aria-labelledby="heading{k}" data-bs-parent="#travelAccordion">\n        <div class="accordion-body">\n          <ul>\n'
              + ''.join(f'            <li>{i}</li>\n' for i in items) + '          </ul>\n        </div>\n      </div>\n    </div>\n\n')
    return out+'</div>'

def std_terms(reg_fee='75,000', min_group='35'):
    return [("Booking and Payment",[f"A Registration fee ({reg_fee} Per Person) is required at the time of booking (Non-Refundable).","To confirm your booking, please provide complete registration form along with all required documents.","Full payment must be received by 4 weeks before departure to secure your spot.","Late payment may result in a change to your departure date/cancellation of the booking."]),
     ("Hotels",["In the event your chosen hotels are unavailable, Red Carpet Tours will offer comparable alternatives with similar service and amenities."]),
     ("Group Travel",["Group tickets cannot be refunded.","Date changes are only permitted before tickets are issued. Any fare difference will be charged extra."]),
     ("Seat Upgrades",["Upgrading your seat or class can only be done at the airport, subject to availability."]),
     ("Pricing",["The package cost is based on an exchange rate of USD and is subject to change.","Airfare and taxes are subject to change."]),
     ("Itinerary Changes",["Confirmed itineraries cannot be modified unless submitted in writing. Verbal requests will not be accepted."]),
     ("Minimum Group Size",[f"This travel package requires a minimum of {min_group} adult passengers traveling together.","A reduction in group size may lead to a price increase or changes to included services."]),
     ("Check-In/Out Times",["International check-in is at 15:00 and check-out is at 12:00."]),
     ("Currency Fluctuations",["An increase in the exchange rate may impact the cost of transportation and other land arrangements. You will be responsible for any additional charges payable directly to Red Carpet Tours."]),
     ("Hotel Rates",["Hotel prices are subject to change without notice due to delays or management changes.","If your chosen hotel is unavailable, alternative options with potentially different pricing may be offered."]),
     ("Flight Delays/Cancellations",["You are responsible for any additional expenses due to flight delays, changes, or cancellations. Red Carpet Tours will assist you where possible, but no refunds will be provided for unused services."]),
     ("Trade Fairs",["Red Carpet Tours is not liable for changes to dates, venue, cancellation, or exhibition profile of trade fairs."]),
     ("Single Travelers",["Single travellers may be required to pay a single room supplement if a twin room partner cannot be found."]),
     ("Visa Information",["Red Carpet Tours is not responsible for any refused/delayed visa documents or expenses incurred due to visa issues.","Cancellation charges apply for visa refusal as per policy.","The passenger/s will not hold Red Carpet Tours Pvt. Ltd, under any circumstances, liable or responsible for any refused/delayed documents and / or for any expenses incurred due to non-availability of visa and / or error in dates of visa granted, etc. In case of visa refusal, cancellation charges will be applicable as given."]),
     ("Cancellation Policy",["The following cancellation charges apply in addition to the non-refundable registration fee:",f"More than 45 days prior to departure: Booking Amount of INR {reg_fee}/-","Between 45 to 31 days prior to departure: 75% of package price","Between 30 to 0 days prior to departure: 100% of package price"]),
     ("Additional Information",["Red Carpet Tours reserves the right to modify these terms and conditions at any time without prior notice.","It is your responsibility to ensure you have a valid passport and any necessary visas for your trip.","Travel insurance is highly recommended.","Red Carpet Tours is not liable for any personal injury, loss, or damage suffered during your trip."])]

def hotel_li(rows):
    """rows: [(bi-icon, label, text)]  -> site's hotel description format (first <li> is the card summary)"""
    return ''.join(f'<li>\n  <i class="bi {i} me-2"></i>\n  <strong>{l}:</strong>\n  {t}\n</li>\n\n' for i,l,t in rows)

def flight_desc(city, airline, rows):
    r=''.join(f"<tr><td>{a}</td><td>{'-'.join(reversed(d.split('-')))}</td><td>{x}</td><td>{y}</td></tr>" for a,d,x,y in rows)
    return (f"<div class='card shadow-sm mb-4'><div class='card-body'><h5>Ex {city} – {airline}</h5>"
            f"<table class='table table-bordered'><thead><tr><th>Flight</th><th>Date</th><th>Departure</th><th>Arrival</th></tr></thead><tbody>{r}</tbody></table>"
            "<p>Return economy class airfare with airport taxes is included in the package. Schedules are subject to change by the airline.</p></div></div>")

def no_star(x):
    assert '★' not in x, 'star symbol not allowed'
    return x

# NOTE 2026-11-30: owner wants full names, not airport codes, in the ticket. Pass code=city name, place=country (e.g. 'Delhi','India'), dest_code='Shanghai', dest_place='China'.
