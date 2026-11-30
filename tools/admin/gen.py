import html as _h
PLANE='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#b1252b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:middle"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>'
TICK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b1252b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:middle"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
def desc(intro,label,origin,dest,prices,from_price,dates_city,details,focus,price_note='per person, twin sharing'):
    """origin/dest: (CODE, subtitle). prices: [(label,price)]"""
    pr=''.join(f'<div><div style="font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:1px">{a}</div><div style="font-weight:600;color:#1f2937">{b}</div></div>' for a,b in prices)
    det=''.join(f'<div style="display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="color:#64748b">{a}</span><span style="color:#1f2937;font-weight:600;text-align:right">{b}</span></div>' for a,b in details)
    fo=''.join(f'<div style="display:flex;gap:10px;align-items:center;padding:6px 0;font-size:14px;color:#1f2937">{TICK}{x}</div>' for x in focus)
    return ('<div style="font-family:Poppins,Inter,sans-serif;">'
     f'<p style="color:#475569;line-height:1.75;margin:0 0 20px">{intro}</p>'
     '<div style="display:flex;flex-wrap:wrap;background:#fff;border-radius:18px;box-shadow:0 1px 3px rgba(0,0,0,.06);overflow:hidden;margin-bottom:22px;border:1px solid #e5e7eb"><div style="flex:3 1 420px;padding:22px 24px">'
     f'<div style="display:flex;justify-content:space-between;align-items:center;color:#b1252b;font-weight:700;font-size:12px;letter-spacing:2px">RED CARPET TOURS • BUSINESS PASS<span style="color:#64748b">{label}</span></div>'
     '<div style="display:flex;align-items:center;justify-content:space-between;margin:18px 0">'
     f'<div><div style="font-size:34px;font-weight:800;color:#1f2937;line-height:1">{origin[0]}</div><div style="color:#64748b;font-size:13px">{origin[1]}</div></div>'
     f'<div style="flex:1;margin:0 18px;border-top:2px dashed #c2383b;position:relative;text-align:center"><span style="position:relative;top:-14px;background:#fff;padding:0 8px;color:#b1252b">{PLANE}</span></div>'
     f'<div style="text-align:right"><div style="font-size:34px;font-weight:800;color:#1f2937;line-height:1">{dest[0]}</div><div style="color:#64748b;font-size:13px">{dest[1]}</div></div></div>'
     f'<div style="display:flex;flex-wrap:wrap;gap:22px">{pr}</div></div>'
     '<div style="flex:1 1 200px;background:#b1252b;color:#fff;padding:22px;border-left:3px dashed #fff;display:flex;flex-direction:column;justify-content:center;text-align:center">'
     f'<div style="font-size:12px;letter-spacing:2px;opacity:.85">PACKAGES FROM</div><div style="font-size:26px;font-weight:800">{from_price}</div><div style="margin-top:8px;font-size:13px;opacity:.9">{price_note}</div><div style="margin-top:12px;background:#fff;color:#b1252b;border-radius:20px;padding:6px 10px;font-weight:700;font-size:13px">{dates_city}</div></div></div>'
     '<div style="display:flex;flex-wrap:wrap;gap:18px">'
     f'<div style="flex:1 1 320px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px 20px"><div style="font-weight:700;font-size:18px;color:#1f2937;margin-bottom:10px">Event Details</div>{det}</div>'
     f'<div style="flex:1 1 320px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px 20px"><div style="font-weight:700;font-size:18px;color:#1f2937;margin-bottom:10px">Exhibition Focus</div>{fo}</div></div></div>')
def day(date,title,lines): return f'<ul><strong class="text-muted">{date} – {title}</strong><br> '+'<br> '.join(lines)+' </ul>'
def hotel_desc(loc,rooms,fac,dist,checkin='Check-in from 15:00 HRS, Check-out up to 12:00 HRS'):
    li=lambda ic,k,v: f'<li>\r\n  <i class="bi bi-{ic} me-2"></i>\r\n  <strong>{k}:</strong>\r\n  {v}\r\n</li>\r\n'
    return li('geo-alt','Location',loc)+li('house-door','Rooms',rooms)+li('wifi','Facilities',fac)+li('signpost','Distance',dist)+li('clock','Check-in / Check-out',checkin)
def facts(rows): return '<ul>'+''.join(f'<li><strong>{a}:</strong> {b}</li>' for a,b in rows)+'</ul>'
def flight_desc(title,legs):
    rows=''.join(f'<tr><td>{a}</td><td>{d}</td><td>{p}</td><td>{r}</td></tr>' for a,d,p,r in legs)
    return f"<div class='card shadow-sm mb-4'><div class='card-body'><h5>{title}</h5><table class='table table-bordered'><thead><tr><th>Flight</th><th>Date</th><th>Departure</th><th>Arrival</th></tr></thead><tbody>{rows}</tbody></table></div></div>"
