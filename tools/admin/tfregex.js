// node tfregex.js <tfId> <field> <regex> <replacement>  -> regex replace inside a trade fair textarea (e.g. faqs), keeps category selects
const {open}=require('./common');
(async()=>{ const {b,p}=await open(); const [id,field,re,rep]=process.argv.slice(2); const F='form[method=post] ';
  await p.goto('https://rctrips.com/admin/tradefair/tradefair_update/'+id,{waitUntil:'networkidle',timeout:120000});
  const n=await p.$eval(F+`[name="${field}"]`,(e,[re,rep])=>{const r=new RegExp(re,'g'); const c=(e.value.match(r)||[]).length; e.value=e.value.replace(r,rep); return c;},[re,rep]);
  console.log('matches',n); if(!n){ await b.close(); return; }
  for (const [k,v] of [['category_name','1'],['subcategory_name','5']]) { const cur=await p.$eval(F+`[name=${k}]`,e=>e.value).catch(()=>null); if(cur==='') await p.selectOption(F+`[name=${k}]`,v).catch(()=>{}); }
  const btn=await p.$(F+'[type=submit], '+F+'button:not([type=button])');
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}).catch(e=>console.log('nav',e.message)), btn.click()]);
  console.log('saved'); await b.close(); })();
