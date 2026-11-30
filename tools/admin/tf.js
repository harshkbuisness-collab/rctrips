const {open}=require('./common');
(async()=>{ const {b,p}=await open();
  for (const id of process.argv.slice(2)) {
    await p.goto('https://rctrips.com/admin/tradefair/tradefair_update/'+id,{waitUntil:'networkidle'});
    console.log(id, (await p.$$eval('form[method=post] input, form[method=post] select', els=>els.filter(e=>e.name&&e.type!=='file').map(e=>e.name+'='+(e.tagName==='SELECT'?e.value:e.value)))).join(' | '));
  }
  await b.close(); })();
