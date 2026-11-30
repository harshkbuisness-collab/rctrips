// node ticketnames.js <pkgIds comma> [--dry]
// Boarding-pass descriptions: replace airport codes (DEL, PVG...) with full place names.
// Big text = place before "," / "+" in the small line under it; small line = the rest (country / extra stops).
// Edits package description + sdescription and the linked itinerary description. Re-sets blank dropdowns (known save bug).
const {open}=require('./common'); const fs=require('fs');
const BIG=/<div style="font-size:34px;font-weight:800;color:#1f2937;line-height:1">([^<]*)<\/div><div style="color:#64748b;font-size:13px">([^<]*)<\/div>/g;
function fix(html){ let n=0; const out=html.replace(BIG,(m,code,place)=>{ n++;
    let big, small;
    if (code==='INDIA') { big='India'; small=place; }
    else { const mm=place.match(/^([^,+]+?)\s*(?:,\s*|\+\s*)(.*)$/); big=mm?mm[1].trim():place; small=mm?(place.includes('+')?'+ '+mm[2]:mm[2]):''; }
    return `<div style="font-size:26px;font-weight:800;color:#1f2937;line-height:1.1">${big}</div><div style="color:#64748b;font-size:13px">${small}</div>`; });
  return [out,n]; }
(async()=>{ const ids=process.argv[2].split(','); const dry=process.argv.includes('--dry'); const {b,p}=await open(); const F='form[method=post] ';
  const ensureSelects=async()=>{ for (const [n,v] of [['category_name','1'],['subcategory_name','5']]) { const cur=await p.$eval(F+`[name=${n}]`,e=>e.value).catch(()=>null); if (cur==='' ) await p.selectOption(F+`[name=${n}]`,v).catch(()=>{}); } };
  const submit=async()=>{ const btn=await p.$(F+'[type=submit], '+F+'button.btn-success, '+F+'button:not([type=button]):not(.add_field_button)'); await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded',timeout:120000}).catch(e=>console.log('  nav',e.message)), btn.click()]); };
  await p.goto('https://rctrips.com/admin/itinerary/itinerary_list',{waitUntil:'domcontentloaded',timeout:180000});
  const itmap=await p.$$eval('table tbody tr', r=>Object.fromEntries(r.map(x=>[x.children[2]&&x.children[2].innerText.trim(), (x.querySelector('a[href*=itinerary_update]')||{href:''}).href.split('/').pop()])));
  for (const id of ids) {
    await p.goto('https://rctrips.com/admin/category/package_update/'+id,{waitUntil:'networkidle',timeout:120000});
    let tot=0;
    for (const f of ['description','sdescription']) { const v=await p.$eval(F+`[name=${f}]`,e=>e.value); const [o,n]=fix(v); tot+=n; if(n&&!dry) await p.$eval(F+`[name=${f}]`,(e,v)=>e.value=v,o); }
    const ev=await p.$eval(F+'[name=event]',e=>e.value).catch(()=>'?'); const cat=await p.$eval(F+'[name=category_name]',e=>e.value).catch(()=>'?');
    if (tot&&!dry) { await ensureSelects(); await submit(); }
    let it=itmap[id], itn=0;
    if (it) { await p.goto('https://rctrips.com/admin/itinerary/itinerary_update/'+it,{waitUntil:'networkidle',timeout:120000});
      const v=await p.$eval(F+'[name=description]',e=>e.value); const [o,n]=fix(v); itn=n; if(n&&!dry){ await p.$eval(F+'[name=description]',(e,v)=>e.value=v,o); await ensureSelects(); await submit(); } }
    console.log(id,'pkg codes:',tot,'| itin',it,'codes:',itn,'| event',ev,'cat',cat, dry?'(dry)':'');
  }
  await b.close(); })();
