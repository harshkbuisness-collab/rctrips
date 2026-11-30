import json, sys
sys.path.insert(0,'/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/build')
from designs import ic, ev, focus, intro, wrap, RED, RED2, MAROON, DARK, GOLD, INK, MUTED, S

def bottom():
    return (f'<div style="display:flex;flex-wrap:wrap;gap:18px">'
     f'<div style="flex:1 1 320px;background:#fff;border-left:5px solid {RED};border-radius:12px;padding:18px 20px;box-shadow:0 4px 14px rgba(0,0,0,.05)">'
     f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px">Event Details</div>'
     + ''.join(f'<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="color:{MUTED}">{l}</span><span style="color:{INK};font-weight:600;text-align:right">{v}</span></div>' for n,l,v in ev)
     + f'</div><div style="flex:1 1 320px;background:#fff;border-left:5px solid {GOLD};border-radius:12px;padding:18px 20px;box-shadow:0 4px 14px rgba(0,0,0,.05)">'
     f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px">Exhibition Focus</div>'
     + ''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:6px 0;font-size:14px;color:{INK}">{ic("check",RED,18,3)}{f}</div>' for f in focus)
     + '</div></div>')

def ticket(code, place, mid_items, stub_label, stub_big, stub_line):
    return (f'<div style="display:flex;flex-wrap:wrap;background:#fff;border-radius:18px;box-shadow:0 8px 26px rgba(0,0,0,.08);overflow:hidden;margin-bottom:22px;border:1px solid #f1d5d6">'
     f'<div style="flex:3 1 420px;padding:22px 24px">'
     f'<div style="display:flex;justify-content:space-between;align-items:center;color:{RED};font-weight:700;font-size:12px;letter-spacing:2px">RED CARPET TOURS • BUSINESS PASS<span style="color:{MUTED}">APPP EXPO 2027</span></div>'
     f'<div style="display:flex;align-items:center;justify-content:space-between;margin:18px 0">'
     f'<div><div style="font-size:34px;font-weight:800;color:{INK};line-height:1">{code}</div><div style="color:{MUTED};font-size:13px">{place}</div></div>'
     f'<div style="flex:1;margin:0 18px;border-top:2px dashed {RED2};position:relative;text-align:center"><span style="position:relative;top:-14px;background:#fff;padding:0 8px;color:{RED}">{ic("plane",RED,26)}</span></div>'
     f'<div style="text-align:right"><div style="font-size:34px;font-weight:800;color:{INK};line-height:1">PVG</div><div style="color:{MUTED};font-size:13px">Shanghai, China</div></div></div>'
     f'<div style="display:flex;flex-wrap:wrap;gap:22px">'
     + ''.join(f'<div><div style="font-size:11px;color:{MUTED};text-transform:uppercase;letter-spacing:1px">{l}</div><div style="font-weight:600;color:{INK}">{v}</div></div>' for l,v in mid_items)
     + f'</div></div>'
     f'<div style="flex:1 1 200px;background:linear-gradient(160deg,{RED},{MAROON});color:#fff;padding:22px;border-left:3px dashed #fff;display:flex;flex-direction:column;justify-content:center;text-align:center">'
     f'<div style="font-size:12px;letter-spacing:2px;opacity:.85">{stub_label}</div><div style="font-size:26px;font-weight:800">{stub_big}</div>'
     f'<div style="margin-top:8px;font-size:13px;opacity:.9">{stub_line}</div>'
     f'<div style="margin-top:12px;background:{GOLD};color:{DARK};border-radius:20px;padding:6px 10px;font-weight:700;font-size:13px">3 – 6 March 2027 • NECC</div></div></div>')

cities=[('1160','Delhi','DEL','China Eastern Airlines','01 - 06 March 2027','1,20,000'),
        ('1161','Mumbai','BOM','Singapore Airlines','01 - 07 March 2027','1,22,000'),
        ('1162','Ahmedabad','AMD','Singapore Airlines','01 - 06 March 2027','1,25,000'),
        ('1163','Chennai','MAA','Singapore Airlines','01 - 06 March 2027','1,25,000')]
line='Flights • 5 Star Hotel • Visa • Meals'
group=wrap(intro+ticket('INDIA','Delhi • Mumbai • Ahmedabad • Chennai',
      [(f'From {c}', f'₹{p}*') for _,c,_,_,_,p in cities],'PACKAGES FROM','₹1,20,000*','per person on twin sharing • 4N / 5D')+bottom())
pk={}
for i,c,code,air,d,p in cities:
    pk[i]=dict(name=f'APPP EXPO 2027 - From {c}', pkg_desc=group,
               city_desc=wrap(intro+ticket(code,f'{c}, India',[('Airline',air),('Travel Dates',d),('Duration','4 Nights / 5 Days')],'PACKAGE FROM',c.upper(),line)+bottom()))
R=json.load(open(S+'redesign.json')); R['pk']=pk
json.dump(R,open(S+'redesign.json','w'),indent=1)
for k,v in pk.items(): assert '★' not in v['city_desc'] and '★' not in v['pkg_desc']
print('ok', len(group))
