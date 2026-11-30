// node banners.js -> Active packages with their banner image file + pixel size (for banner-style audit)
const {open}=require('./common');
(async()=>{ const {b,p}=await open();
  await p.goto('https://rctrips.com/admin/category/list',{waitUntil:'load',timeout:180000});
  const rows=await p.$$eval('table tbody tr', r=>r.map(x=>{ const im=[...x.querySelectorAll('img')];
    return {id:(x.querySelector('a[href*=package_update]')||{href:''}).href.split('/').pop(), name:x.children[1].innerText.trim(),
      st:(x.children[3]?x.children[3].innerText:'').replace(/\s+/g,' ').trim(), banner:im.map(i=>i.getAttribute('src')||i.getAttribute('data-src')||'').join(' ; '), w:im[0]?im[0].naturalWidth:0, h:im[0]?im[0].naturalHeight:0}; }));
  console.log('rows',rows.length, JSON.stringify(rows[0])); rows.filter(r=>/^Active/i.test(r.st)).forEach(r=>console.log([r.id,r.name,r.w+'x'+r.h,r.banner.split('/').pop()].join(' | ')));
  await b.close(); })();
