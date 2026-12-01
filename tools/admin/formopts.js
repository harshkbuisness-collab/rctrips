// node formopts.js <admin path>  -> list form fields and select options (to detect admin form changes)
const {open}=require('./common');
(async()=>{ const {b,p}=await open(); await p.goto('https://rctrips.com/admin/'+process.argv[2],{waitUntil:'networkidle',timeout:120000});
  const r=await p.$$eval('form[method=post] input, form[method=post] select, form[method=post] textarea', els=>els.filter(e=>e.name).map(e=>e.name+' ['+e.type+'] = '+(e.type==='checkbox'?e.checked:String(e.value).slice(0,40))+(e.tagName==='SELECT'?'  opts: '+[...e.options].slice(0,12).map(o=>o.value+'='+o.text.trim()).join(' | '):'')));
  console.log(r.join('\n')); await b.close(); })();
