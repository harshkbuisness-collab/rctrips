// usage: node inspect.js <pkgId,...>   -> package fields, itinerary summary, flight rows, hotel rows
const {open}=require('./common'); const E=require('./existing.json');
(async()=>{ const {b,p}=await open(); const ids=process.argv[2].split(',');
  const dump=async()=>p.$$eval('form[method=post] input, form[method=post] select, form[method=post] textarea', els=>els.filter(e=>e.name&&e.type!=='file').map(e=>e.name+'='+(e.type==='checkbox'?e.checked:(e.tagName==='SELECT'?e.value+'('+(e.selectedOptions[0]?.text||'').trim()+')':String(e.value).replace(/\s+/g,' ').slice(0,110)))));
  for (const id of ids) {
    await p.goto('https://rctrips.com/admin/category/package_update/'+id,{waitUntil:'networkidle'});
    const f=await dump(); console.log('\n===== PACKAGE '+id+'\n'+f.filter(x=>!/^(description|sdescription|seo_)/.test(x)).join(' | '));
    console.log('imgs:', await p.$$eval('img', i=>i.map(x=>x.src.split('/').pop()).filter(s=>!/logo1|admin/.test(s)).join(', ')));
    for (const it of E.it.filter(i=>i.pid===id)) {
      await p.goto('https://rctrips.com/admin/itinerary/itinerary_update/'+it.id,{waitUntil:'networkidle'});
      const g=await dump(); console.log('  ITIN '+it.id+': '+g.filter(x=>/^(title|duration|start_point|travel_date|day\[\])/.test(x)).map(x=>x.slice(0,90)).join(' | '));
    }
  }
  await p.goto('https://rctrips.com/admin/flight/list',{waitUntil:'domcontentloaded'});
  console.log('\nFLIGHTS:'); (await p.$$eval('table tbody tr', (r,ids)=>r.filter(x=>ids.some(id=>x.innerText.includes('Package Id = '+id+'.'))).map(x=>x.innerText.replace(/\s+/g,' ').slice(0,260)+' EDIT:'+([...x.querySelectorAll('a')].map(a=>a.href).find(h=>/flight\/update/.test(h))||'')), ids)).forEach(x=>console.log('  '+x));
  await p.goto('https://rctrips.com/admin/hotels/list',{waitUntil:'domcontentloaded'});
  console.log('\nHOTELS:'); (await p.$$eval('table tbody tr', (r,ids)=>r.filter(x=>ids.includes(x.children[0].innerText.trim())).map(x=>x.children[0].innerText.trim()+' status='+x.children[3].innerText.trim()+' | '+[...x.querySelectorAll('h5')].map(h=>h.innerText.trim()).join(' ; ')+' | '+x.querySelector('select').getAttribute('onchange')), ids)).forEach(x=>console.log('  '+x));
  await b.close(); })();
