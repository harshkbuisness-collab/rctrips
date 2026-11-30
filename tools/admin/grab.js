// node grab.js <outdir> itin:<id> | hotels:<pkgId> | pkg:<id> ...   -> downloads images already on the site, prints local paths
const {open}=require('./common'); const fs=require('fs'); const path=require('path');
(async()=>{ const {b,p}=await open(); const out=process.argv[2]; fs.mkdirSync(out,{recursive:true}); const res={};
  const save=async(url,name)=>{ const f=path.join(out,name); try{ require('child_process').execFileSync('curl',['-sfL','-o',f,url]); return f; }catch(e){ return null; } };
  for (const a of process.argv.slice(3)) { const [k,id]=a.split(':'); res[a]=[];
    if (k==='itin') { await p.goto('https://rctrips.com/admin/itinerary/itinerary_update/'+id,{waitUntil:'networkidle'});
      const srcs=await p.$$eval('form[method=post] img', i=>i.map(x=>x.src)); for (const [n,s] of srcs.entries()) res[a].push(await save(s,`itin${id}_day${n+1}${path.extname(s.split('?')[0])||'.jpg'}`)); }
    if (k==='hotels') { await p.goto('https://rctrips.com/admin/hotels/list',{waitUntil:'domcontentloaded'});
      const groups=await p.evaluate(id=>{const r=[...document.querySelectorAll('table tbody tr')].find(x=>x.children[0].innerText.trim()===id); return [...r.querySelectorAll('.card')].map(c=>({name:c.querySelector('h5').innerText.replace(/\(.*\)/,'').trim(), imgs:[...c.querySelectorAll('img')].map(i=>i.src)}));}, id);
      for (const g of groups) { const slug=g.name.toLowerCase().replace(/[^a-z0-9]+/g,'-'); const l=[]; for (const [n,s] of g.imgs.entries()) l.push(await save(s,`${slug}-${n+1}${path.extname(s)||'.jpg'}`)); res[a].push({name:g.name, imgs:l}); } }
    if (k==='pkg') { await p.goto('https://rctrips.com/admin/category/package_update/'+id,{waitUntil:'networkidle'});
      const srcs=await p.$$eval('img', i=>i.map(x=>x.src).filter(s=>/\/assets\//.test(s)&&!/admin|logo1/.test(s))); for (const [n,s] of srcs.entries()) res[a].push(await save(s,`pkg${id}_${n}${path.extname(s)||'.jpg'}`)); }
    if (k==='flight') { await p.goto('https://rctrips.com/admin/flight/update/'+id,{waitUntil:'networkidle'});
      const srcs=await p.$$eval('form[method=post] img', i=>i.map(x=>x.src)); for (const [n,s] of srcs.entries()) res[a].push(await save(s,`flight${id}_logo${path.extname(s)||'.jpg'}`)); }
  }
  console.log(JSON.stringify(res,null,1)); fs.writeFileSync(path.join(out,'grab.json'), JSON.stringify(res,null,1));
  await b.close(); })();
