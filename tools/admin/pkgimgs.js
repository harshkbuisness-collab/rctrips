// node pkgimgs.js id1,id2,... -> banner + thumb file of each package (from its edit page), with pixel size
const {open}=require('./common');
(async()=>{ const {b,p}=await open();
  for (const id of process.argv[2].split(',')) {
    await p.goto('https://rctrips.com/admin/category/package_update/'+id,{waitUntil:'load',timeout:120000});
    const name=await p.$eval('form[method=post] [name=package_name]',e=>e.value).catch(()=>'?');
    const imgs=await p.$$eval('form[method=post] img', i=>i.map(x=>({f:(x.getAttribute('src')||'').split('/').pop(), s:x.naturalWidth+'x'+x.naturalHeight})).filter(x=>x.f));
    console.log([id,name,...imgs.map(x=>x.f+' ('+x.s+')')].join(' | '));
  }
  await b.close(); })();
