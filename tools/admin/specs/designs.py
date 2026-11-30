import json
S='/tmp/claude-0/-home-user/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/build/'
RED='#b1252b'; RED2='#c2383b'; MAROON='#5c0f13'; DARK='#2b0a0c'; GOLD='#d4a24c'; PINK='#fdf1f1'; INK='#1f2937'; MUTED='#64748b'

P={ # inline SVG paths (24x24, stroke icons)
 'pin':'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 'plane':'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
 'cal':'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 'clock':'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 'check':'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 'info':'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
 'target':'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
 'building':'<path d="M4 20.5h16M6 20.5V5.5l7-2v17M13 8.5h5v12M9 8h1M9 11h1M9 14h1M16 12h.01M16 15h.01"/>',
 'map':'<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2zM9 4.5v13M15 6.5v13"/>',
 'users':'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M16 5.8a3 3 0 0 1 0 5.4M17.5 14.2a5.5 5.5 0 0 1 3 5.3"/>',
 'star':'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
}
def ic(n,c='currentColor',s=20,w=2): return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:middle">{P[n]}</svg>'

city='Delhi'; air='China Eastern Airlines'; dates='01 - 06 March 2027'; dur='4 Nights / 5 Days'
stats=[('pin','Departure',f'From {city}'),('plane','Airline',air),('cal','Travel Dates',dates),('clock','Duration',dur)]
ev=[('star','Edition','APPP EXPO 2027 (34th)'),('cal','Dates','03 – 06 March 2027'),('clock','Days & Timing','Wed – Sat, 09:00 AM – 06:00 PM'),
    ('building','Venue','National Exhibition and Convention Center (NECC)'),('map','Location','Shanghai, China'),('users','Scale','170,000+ sq. m | 1,500+ Exhibitors | 160,000+ Visitors')]
focus=['Digital &amp; wide-format printing equipment','Inkjet &amp; industrial printing applications','Media, substrates &amp; inks',
       'Signs, digital signage &amp; LED displays','Engraving &amp; laser equipment','Textile printing &amp; 3D printing',
       'Packaging, labels &amp; creative design','Exhibition displays &amp; new retail design']
intro=('<p style="color:#475569;line-height:1.75;margin:0 0 20px"><strong style="color:#111">APPP EXPO 2027</strong> will be held from <strong style="color:#111">3 – 6 March 2027</strong> at the '
       '<strong style="color:#111">National Exhibition and Convention Center (NECC)</strong>, Shanghai, China. Running since 1993, the 34th edition of APPPEXPO is one of the world’s largest exhibitions for advertising, printing, packaging and signage, with 1,500+ exhibitors and 160,000+ visitors across six halls.</p>')
W='font-family:Poppins,Inter,sans-serif;'
def wrap(x): return f'<div style="{W}">{x}</div>'

# ---------- Design 1: Premium Maroon Hero ----------
d1=intro+(
 f'<div style="border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(92,15,19,.18);margin-bottom:22px">'
 f'<div style="background:linear-gradient(120deg,{DARK} 0%,{MAROON} 45%,{RED} 100%);padding:22px 24px 58px;color:#fff;position:relative">'
 f'<div style="display:inline-block;background:{GOLD};color:{DARK};font-size:11px;font-weight:700;letter-spacing:1.5px;padding:4px 12px;border-radius:20px">EXCLUSIVE BUSINESS TOUR</div>'
 f'<div style="font-size:24px;font-weight:700;margin-top:10px">APPP EXPO 2027 Package <span style="color:{GOLD}">From {city}</span></div>'
 f'<div style="opacity:.85;font-size:14px;margin-top:4px">Shanghai, China &nbsp;•&nbsp; NECC &nbsp;•&nbsp; All-inclusive with flights, 5 star hotel, visa &amp; meals</div></div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:12px;margin:-40px 18px 0;position:relative">'
 + ''.join(f'<div style="flex:1 1 180px;background:#fff;border-radius:14px;padding:14px;box-shadow:0 6px 18px rgba(0,0,0,.08);border-bottom:3px solid {GOLD};display:flex;align-items:center;gap:12px">'
           f'<div style="width:42px;height:42px;border-radius:12px;background:{PINK};color:{RED};display:flex;align-items:center;justify-content:center">{ic(n)}</div>'
           f'<div><div style="font-size:11px;color:{MUTED};text-transform:uppercase;letter-spacing:.8px">{l}</div><div style="font-weight:600;color:{INK};font-size:14px">{v}</div></div></div>' for n,l,v in stats)
 + f'</div><div style="background:#fff;height:18px"></div></div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:18px">'
 f'<div style="flex:1 1 320px;background:#fff;border:1px solid #f1d5d6;border-radius:16px;padding:20px">'
 f'<div style="display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;color:{MAROON};margin-bottom:12px">{ic("info",RED,22)}Event Details</div>'
 + ''.join(f'<div style="display:flex;gap:12px;padding:9px 0;border-bottom:1px dashed #f0d2d3">{ic(n,RED2,18)}<div><span style="font-size:12px;color:{MUTED}">{l}</span><div style="color:{INK};font-weight:500;font-size:14px">{v}</div></div></div>' for n,l,v in ev)
 + f'</div><div style="flex:1 1 320px;background:linear-gradient(180deg,#fff, {PINK});border:1px solid #f1d5d6;border-radius:16px;padding:20px">'
 f'<div style="display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;color:{MAROON};margin-bottom:12px">{ic("target",RED,22)}Exhibition Focus</div>'
 + ''.join(f'<div style="display:flex;align-items:center;gap:10px;padding:7px 0;color:{INK};font-size:14px"><span style="width:22px;height:22px;border-radius:50%;background:{RED};display:flex;align-items:center;justify-content:center">{ic("check","#fff",13,3)}</span>{f}</div>' for f in focus)
 + '</div></div>')

# ---------- Design 2: Boarding Pass ----------
d2=intro+(
 f'<div style="display:flex;flex-wrap:wrap;background:#fff;border-radius:18px;box-shadow:0 8px 26px rgba(0,0,0,.08);overflow:hidden;margin-bottom:22px;border:1px solid #f1d5d6">'
 f'<div style="flex:3 1 420px;padding:22px 24px">'
 f'<div style="display:flex;justify-content:space-between;align-items:center;color:{RED};font-weight:700;font-size:12px;letter-spacing:2px">RED CARPET TOURS • BUSINESS PASS<span style="color:{MUTED}">APPP EXPO 2027</span></div>'
 f'<div style="display:flex;align-items:center;justify-content:space-between;margin:18px 0">'
 f'<div><div style="font-size:34px;font-weight:800;color:{INK};line-height:1">DEL</div><div style="color:{MUTED};font-size:13px">{city}, India</div></div>'
 f'<div style="flex:1;margin:0 18px;border-top:2px dashed {RED2};position:relative;text-align:center"><span style="position:relative;top:-14px;background:#fff;padding:0 8px;color:{RED}">{ic("plane",RED,26)}</span></div>'
 f'<div style="text-align:right"><div style="font-size:34px;font-weight:800;color:{INK};line-height:1">PVG</div><div style="color:{MUTED};font-size:13px">Shanghai, China</div></div></div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:22px">'
 + ''.join(f'<div><div style="font-size:11px;color:{MUTED};text-transform:uppercase;letter-spacing:1px">{l}</div><div style="font-weight:600;color:{INK}">{v}</div></div>' for n,l,v in stats[1:])
 + f'</div></div>'
 f'<div style="flex:1 1 200px;background:linear-gradient(160deg,{RED},{MAROON});color:#fff;padding:22px;border-left:3px dashed #fff;display:flex;flex-direction:column;justify-content:center;text-align:center">'
 f'<div style="font-size:12px;letter-spacing:2px;opacity:.85">PACKAGE FROM</div><div style="font-size:26px;font-weight:800">{city.upper()}</div>'
 f'<div style="margin-top:8px;font-size:13px;opacity:.9">Flights • 5 Star Hotel • Visa • Meals</div>'
 f'<div style="margin-top:12px;background:{GOLD};color:{DARK};border-radius:20px;padding:6px 10px;font-weight:700;font-size:13px">3 – 6 March 2027 • NECC</div></div></div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:18px">'
 f'<div style="flex:1 1 320px;background:#fff;border-left:5px solid {RED};border-radius:12px;padding:18px 20px;box-shadow:0 4px 14px rgba(0,0,0,.05)">'
 f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px">Event Details</div>'
 + ''.join(f'<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="color:{MUTED}">{l}</span><span style="color:{INK};font-weight:600;text-align:right">{v}</span></div>' for n,l,v in ev)
 + f'</div><div style="flex:1 1 320px;background:#fff;border-left:5px solid {GOLD};border-radius:12px;padding:18px 20px;box-shadow:0 4px 14px rgba(0,0,0,.05)">'
 f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px">Exhibition Focus</div>'
 + ''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:6px 0;font-size:14px;color:{INK}">{ic("check",RED,18,3)}{f}</div>' for f in focus)
 + '</div></div>')

# ---------- Design 3: Solid Red Icon Cards + Pill Tags ----------
d3=intro+(
 f'<div style="text-align:center;margin-bottom:16px"><div style="font-size:22px;font-weight:700;color:{INK}">APPP EXPO 2027 Package <span style="color:{RED}">From {city}</span></div>'
 f'<div style="width:70px;height:4px;background:{RED};border-radius:4px;margin:8px auto 0"></div></div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:22px">'
 + ''.join(f'<div style="flex:1 1 170px;background:#fff;border-radius:16px;padding:20px 12px;text-align:center;box-shadow:0 6px 20px rgba(177,37,43,.10);border-top:4px solid {RED}">'
           f'<div style="width:54px;height:54px;border-radius:50%;background:linear-gradient(145deg,{RED2},{MAROON});color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto 10px;box-shadow:0 6px 14px rgba(177,37,43,.35)">{ic(n,"#fff",24)}</div>'
           f'<div style="font-size:12px;color:{MUTED}">{l}</div><div style="font-weight:700;color:{INK};font-size:15px">{v}</div></div>' for n,l,v in stats)
 + f'</div><div style="background:#fff;border-radius:18px;padding:22px;box-shadow:0 6px 20px rgba(0,0,0,.06)">'
 f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:14px;display:flex;align-items:center;gap:8px">{ic("info",RED,22)}Event Details</div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:22px">'
 + ''.join(f'<div style="flex:1 1 220px;background:{PINK};border-radius:12px;padding:12px 14px;display:flex;gap:10px;align-items:flex-start">{ic(n,RED,20)}<div><div style="font-size:11px;color:{MUTED};text-transform:uppercase;letter-spacing:.6px">{l}</div><div style="font-weight:600;color:{INK};font-size:14px">{v}</div></div></div>' for n,l,v in ev)
 + f'</div><div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:12px;display:flex;align-items:center;gap:8px">{ic("target",RED,22)}Exhibition Focus</div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:10px">'
 + ''.join(f'<span style="border:1.5px solid {RED2};color:{RED};background:#fff;border-radius:30px;padding:7px 14px;font-size:13px;font-weight:500">{f}</span>' for f in focus)
 + '</div></div>')

# ---------- Design 4: Split Panel ----------
d4=intro+(
 f'<div style="display:flex;flex-wrap:wrap;border-radius:18px;overflow:hidden;box-shadow:0 10px 28px rgba(0,0,0,.08)">'
 f'<div style="flex:1 1 260px;background:linear-gradient(180deg,{RED},{MAROON});color:#fff;padding:26px 22px">'
 f'<div style="font-size:12px;letter-spacing:2px;color:{GOLD};font-weight:700">YOUR PACKAGE</div>'
 f'<div style="font-size:24px;font-weight:800;margin:4px 0 18px">From {city}</div>'
 + ''.join(f'<div style="display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.18)"><span style="width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center">{ic(n,"#fff",20)}</span><div><div style="font-size:11px;opacity:.75;text-transform:uppercase;letter-spacing:.8px">{l}</div><div style="font-weight:600">{v}</div></div></div>' for n,l,v in stats)
 + f'<div style="margin-top:16px;font-size:13px;opacity:.9">Flights • 5 Star Hotel • Group Visa • Meals • Transfers • Huangpu River Cruise</div></div>'
 f'<div style="flex:2 1 420px;background:#fff;padding:24px">'
 f'<div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px;display:flex;align-items:center;gap:8px">{ic("info",RED,22)}Event Details</div>'
 f'<div style="display:flex;flex-wrap:wrap;column-gap:24px;margin-bottom:18px">'
 + ''.join(f'<div style="flex:1 1 230px;padding:8px 0;border-bottom:1px solid #f1f5f9"><div style="font-size:12px;color:{RED2};font-weight:600">{l}</div><div style="color:{INK};font-size:14px">{v}</div></div>' for n,l,v in ev)
 + f'</div><div style="font-weight:700;font-size:18px;color:{INK};margin-bottom:10px;display:flex;align-items:center;gap:8px">{ic("target",RED,22)}Exhibition Focus</div>'
 f'<div style="display:flex;flex-wrap:wrap">'
 + ''.join(f'<div style="flex:1 1 230px;display:flex;align-items:center;gap:10px;padding:6px 0;font-size:14px;color:{INK}"><span style="min-width:24px;height:24px;border-radius:6px;background:{PINK};color:{RED};font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center">{i+1:02d}</span>{f}</div>' for i,f in enumerate(focus))
 + '</div></div></div>')

# ---------- Design 5: Red Stat Strip + Clean Table ----------
d5=intro+(
 f'<div style="background:linear-gradient(90deg,{MAROON},{RED},{RED2});border-radius:16px;padding:6px;margin-bottom:22px;box-shadow:0 10px 24px rgba(177,37,43,.25)">'
 f'<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 18px;color:#fff"><div style="font-weight:700;font-size:18px">APPP EXPO 2027 • Package From {city}</div>'
 f'<div style="background:#fff;color:{RED};font-weight:700;font-size:12px;border-radius:20px;padding:5px 12px">ALL INCLUSIVE</div></div>'
 f'<div style="display:flex;flex-wrap:wrap;background:rgba(255,255,255,.10);border-radius:12px">'
 + ''.join(f'<div style="flex:1 1 170px;padding:14px 16px;color:#fff;display:flex;gap:10px;align-items:center;border-right:1px solid rgba(255,255,255,.2)">{ic(n,GOLD,24)}<div><div style="font-size:11px;opacity:.8;text-transform:uppercase;letter-spacing:.8px">{l}</div><div style="font-weight:600;font-size:14px">{v}</div></div></div>' for n,l,v in stats)
 + f'</div></div>'
 f'<div style="display:flex;flex-wrap:wrap;gap:18px">'
 f'<div style="flex:1 1 320px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eee">'
 f'<div style="background:{PINK};padding:12px 18px;font-weight:700;color:{MAROON};display:flex;gap:8px;align-items:center">{ic("info",RED,20)}Event Details</div>'
 + ''.join(f'<div style="display:flex;padding:10px 18px;font-size:14px;background:{"#fff" if i%2==0 else "#fcf7f7"}"><span style="width:120px;flex-shrink:0;color:{MUTED}">{l}</span><span style="color:{INK};font-weight:500">{v}</span></div>' for i,(n,l,v) in enumerate(ev))
 + f'</div><div style="flex:1 1 320px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eee">'
 f'<div style="background:{PINK};padding:12px 18px;font-weight:700;color:{MAROON};display:flex;gap:8px;align-items:center">{ic("target",RED,20)}Exhibition Focus</div>'
 f'<div style="display:flex;flex-wrap:wrap;padding:8px 12px">'
 + ''.join(f'<div style="flex:1 1 200px;display:flex;gap:8px;align-items:center;margin:4px;padding:8px 10px;border-radius:10px;background:#fafafa;font-size:13px;color:{INK}">{ic("check",RED,16,3)}{f}</div>' for f in focus)
 + '</div></div></div>')

json.dump({f'd{i}':wrap(x) for i,x in enumerate([d1,d2,d3,d4,d5],1)},open(S+'designs.json','w'))
print('ok')
