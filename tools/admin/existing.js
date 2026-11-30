const {open}=require('./common'); const fs=require('fs');
const KW=[['CAC',/\bCAC\b/i],['CHINAPLAS',/china\s*plas/i],['CANTON',/canton/i],['GULFOOD',/gulfood/i],['PRINT SOUTH CHINA',/print(ing)?\s*south\s*china|label\s*expo/i],['SIGN',/\bsign\b|dpes/i],['TIMTOS',/timtos/i]];
(async()=>{ const {b,p}=await open(); const out={};
  await p.goto('https://rctrips.com/admin/tradefair/list',{waitUntil:'domcontentloaded'});
  const tf=await p.$$eval('table tbody tr', r=>r.map(x=>({name:x.children[1].childNodes[0].textContent.trim(), st:[...x.querySelectorAll('.badge')].map(b=>b.innerText.trim()).join('/'), id:(([...x.querySelectorAll('a')].map(a=>a.href).find(h=>/tradefair_update/.test(h))||'').split('/').pop())})));
  await p.goto('https://rctrips.com/admin/category/list',{waitUntil:'domcontentloaded'});
  const pk=await p.$$eval('table tbody tr', r=>r.map(x=>({name:x.children[1].innerText.trim(), st:[...x.querySelectorAll('.badge')].map(b=>b.innerText.trim()).join('/'), id:(x.querySelector('a[href*=package_update]')||{href:''}).href.split('/').pop()})));
  await p.goto('https://rctrips.com/admin/itinerary/itinerary_list',{waitUntil:'domcontentloaded'});
  const it=await p.$$eval('table tbody tr', r=>r.map(x=>({pid:x.children[2]&&x.children[2].innerText.trim(), id:((x.querySelector('a[href*=itinerary_update]')||{href:''}).href.split('/').pop())})));
  for (const [k,re] of KW) {
    console.log('\n##### '+k);
    tf.filter(t=>re.test(t.name)).forEach(t=>console.log('  TF', t.id, t.name, t.st));
    pk.filter(t=>re.test(t.name)).forEach(t=>console.log('  PK', t.id, t.name, t.st, 'itin:', it.filter(i=>i.pid===t.id).map(i=>i.id).join(',')||'-'));
  }
  fs.writeFileSync(__dirname+'/existing.json', JSON.stringify({tf,pk,it}));
  await b.close(); })();
