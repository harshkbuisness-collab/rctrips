// node flogo.js <flightId> <logo.png>  -> replace the airline logo on a flight record
const {open}=require('./common');
(async()=>{ const {b,p}=await open(); const [id,file]=process.argv.slice(2); const F='form[method=post] ';
  await p.goto('https://rctrips.com/admin/flight/update/'+id,{waitUntil:'networkidle'});
  const before=await p.$$eval(F+'img',i=>i.map(x=>x.getAttribute('src')));
  await p.setInputFiles(F+'[name=logo]', file);
  const btn=await p.$(F+'[type=submit], '+F+'button.btn-success');
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}).catch(e=>console.log('nav',e.message)), btn.click()]);
  await p.goto('https://rctrips.com/admin/flight/update/'+id,{waitUntil:'networkidle'});
  console.log(id,'before',before.join(','),'after',(await p.$$eval(F+'img',i=>i.map(x=>x.getAttribute('src')))).join(','),'| rows',(await p.$$(F+'[name="airline[]"]')).length);
  await b.close(); })();
