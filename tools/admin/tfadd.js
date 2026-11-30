// node tfadd.js spec.json  -> creates a trade fair (if not already present by name), prints its id
const {open}=require('./common'); const fs=require('fs');
const T=JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{ const {b,p}=await open(); const F='form[method=post] ';
  const find=async()=>{ await p.goto('https://rctrips.com/admin/tradefair/list',{waitUntil:'domcontentloaded'});
    return p.evaluate(n=>{const r=[...document.querySelectorAll('table tbody tr')].find(x=>x.children[1].childNodes[0].textContent.trim()===n); return r?(([...r.querySelectorAll('a')].map(a=>a.href).find(h=>/tradefair_update/.test(h))||'').split('/').pop()):null;}, T.name); };
  let id=await find();
  if (!id) {
    await p.goto('https://rctrips.com/admin/tradefair/tradefair_add',{waitUntil:'networkidle'}); await p.waitForTimeout(1500);
    await p.selectOption(F+'[name=category_name]','1'); await p.waitForTimeout(800);
    await p.selectOption(F+'[name=subcategory_name]','5'); await p.selectOption(F+'[name=priority]',T.priority||'2');
    for (const k of ['name','industry_type','location','date','duration','country','discount','parent_name','description','faqs','terms_condition','seo_description','keywords']) if (T[k]!==undefined) await p.$eval(F+`[name="${k}"]`,(e,v)=>e.value=v,T[k]);
    await p.selectOption(F+'[name="currency[]"]','INR'); await p.$eval(F+'[name="amount[]"]',(e,v)=>e.value=v,T.amount);
    await p.setInputFiles(F+'[name=thumb_image]',T.thumb); await p.setInputFiles(F+'[name=banner_image]',T.banner); await p.setInputFiles(F+'[name=logo]',T.logo);
    const btn=await p.$(F+'[type=submit], '+F+'button:not([type=button])');
    await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded',timeout:120000}).catch(e=>console.log('nav',e.message)), btn.click()]);
    id=await find();
  }
  console.log('TF', T.name, 'id=', id);
  await b.close(); })();
