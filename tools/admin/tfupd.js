// node tfupd.js <id> '<json fields>'   e.g. {"parent_name":"x","amount[]":"120000","location":"..."}
const {open}=require('./common');
(async()=>{ const {b,p}=await open(); const id=process.argv[2], f=JSON.parse(process.argv[3]);
  await p.goto('https://rctrips.com/admin/tradefair/tradefair_update/'+id,{waitUntil:'networkidle'});
  const F='form[method=post] ';
  for (const [k,v] of Object.entries(f)) await p.$eval(F+`[name="${k}"]`,(e,v)=>e.value=v,v);
  const btn=await p.$(F+'[type=submit], '+F+'button:not([type=button])');
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}).catch(e=>console.log('nav',e.message)), btn.click()]);
  await p.goto('https://rctrips.com/admin/tradefair/tradefair_update/'+id,{waitUntil:'networkidle'});
  console.log(id, (await p.$$eval('form[method=post] input, form[method=post] select', els=>els.filter(e=>e.name&&e.type!=='file').map(e=>e.name+'='+e.value))).join(' | '));
  await b.close(); })();
