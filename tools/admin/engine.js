// Generic create-or-update for one package: node engine.js spec.json [index]
// spec = { packages:[{ pkg_id, itin_id, flight_id, hotels_exist, pkg:{...}, itin:{...}, flight:{...}, hotels:[...] }] }
const {open,pick}=require('./common'); const fs=require('fs');
const S=JSON.parse(fs.readFileSync(process.argv[2]));
const only=process.argv[3]!==undefined ? [+process.argv[3]] : S.packages.map((_,i)=>i);
const BASE='https://rctrips.com/admin/';
(async()=>{ const {b,p}=await open(); const F='form[method=post] ';
  const set=async(n,v)=>{ if(v===undefined||v===null) return; await p.$eval(F+`[name="${n}"]`,(e,v)=>{e.value=v;},String(v)); };
  const submit=async()=>{ const btn=await p.$(F+'[type=submit], '+F+'button.btn-success, '+F+'button:not([type=button]):not(.add_field_button):not(.addRoomBtn):not(.remove-hotel-btn):not(.remove-room-btn)');
    await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded',timeout:120000}).catch(e=>console.log('  nav',e.message)), btn.click()]);
    if (/package_add|itinerary_add|flight\/add|hotels\/save/.test(p.url())) { const why=await p.evaluate(()=>{const f=document.querySelector('form[method=post]'); const bad=f?[...f.elements].filter(e=>e.name&&e.willValidate&&!e.checkValidity()).map(e=>e.name+': '+e.validationMessage):[]; const msg=[...document.querySelectorAll('.alert,.text-danger,.error,.invalid-feedback,.swal2-html-container')].map(x=>x.innerText.trim()).filter(Boolean); return {bad,msg:msg.slice(0,6)};}); console.log('  still on form:',JSON.stringify(why)); await p.screenshot({path:'/tmp/claude-0/-home-user-rctrips/dd2bc06e-f1c9-5694-9977-0d36eaa7aed5/scratchpad/form_fail.png',fullPage:true}).catch(()=>{}); } };
  const waitOpt=async(sel,test)=>{ for(let i=0;i<40;i++){ const v=await p.$eval(sel,(s,t)=>{const re=new RegExp(t,'i'); const o=[...s.options].find(o=>re.test(o.value)||re.test(o.text.trim())); return o?o.value:null;},test); if(v!==null) return v; await p.waitForTimeout(500);} throw new Error('no option '+test+' in '+sel); };
  const pkgList=async()=>{ await p.goto(BASE+'category/list',{waitUntil:'domcontentloaded'}); return p.$$eval('table tbody tr', r=>r.map(x=>({name:x.children[1].innerText.trim(), id:(x.querySelector('a[href*=package_update]')||{href:''}).href.split('/').pop()}))); };

  for (const i of only) { const P=S.packages[i]; const K=P.pkg; let pid=P.pkg_id;
    console.log(`\n### [${i}] ${K.package_name} (${pid?'update '+pid:'create'})`);
    // ---------- 1. package ----------
    await p.goto(BASE+(pid?'category/package_update/'+pid:'category/package_add'),{waitUntil:'networkidle'});
    if (!pid || K.force_selects) {
      await pick(p,F+'[name=category_name]','Business Tour');
      await p.selectOption(F+'[name=event]', await waitOpt(F+'[name=event]', '^'+S.tf_id+'(,|$)'));
      await pick(p,F+'[name=subcategory_name]','International');
    }
    for (const k of ['package_name','industry_type','pax','price','discount','travel_date','check_out','duration','location','validity','parent_name','arrival_city','description','sdescription','seo_title','seo_sub_title','seo_description','seo_keywords']) await set(k,K[k]);
    for (const k of ['departure_city','country','continent']) if (K[k]) { if (k==='continent') { for (let w=0; w<20; w++) { if (await p.$eval(F+'[name=continent]',(e,v)=>[...e.options].some(o=>o.value===v),K[k]).catch(()=>false)) break; await p.waitForTimeout(300);} } const has=await p.$eval(F+`[name=${k}]`,(e,v)=>[...e.options].some(o=>o.value===v),K[k]).catch(()=>false); if (has) await p.selectOption(F+`[name=${k}]`, K[k]); else console.log('  skip '+k+'='+K[k]+' (option not in form)'); }
    for (const c of ['tour_manager','hotel','meals','transport','sightseeing','visa','flight','travel_insurance']) if (K.checks) { (K.checks.includes(c)) ? await p.check(F+`[name=${c}]`) : await p.uncheck(F+`[name=${c}]`); }
    if (K.banner) await p.setInputFiles(F+'[name=image]', K.banner);
    if (K.thumb) await p.setInputFiles(F+'[name=thumb_image]', K.thumb);
    await submit();
    if (!pid) { const l=await pkgList(); const m=l.filter(x=>x.name===K.package_name); pid=m.length?m[0].id:null; if(!pid) throw new Error('package not created'); }
    console.log('  package ok id='+pid); P.pkg_id=pid;

    // ---------- 2. itinerary ----------
    const I=P.itin; if (I) {
      await p.goto(BASE+(P.itin_id?'itinerary/itinerary_update/'+P.itin_id:'itinerary/itinerary_add'),{waitUntil:'networkidle'});
      if (!P.itin_id) {
        await pick(p,F+'[name=category_name]','Business Tour');
        await p.selectOption(F+'[name=package_name]', await waitOpt(F+'[name=package_name]','^'+pid+'$'));
        await p.selectOption(F+'[name=event]', await waitOpt(F+'[name=event]','^'+S.tf_id+'(,|$)'));
      }
      for (const k of ['title','duration','start_point','end_point','travel_date','description','fact_and_figures','booking_process','visa','inclusion','exclusion','terms','seo_title','seo_sub_title','seo_description','seo_keywords']) await set(k,I[k]);
      let n=(await p.$$(F+'textarea[name="day[]"]')).length;
      while (n>I.days.length) { const r=await p.$$(F+'.remove-field'); await r[r.length-1].click(); n--; }
      while (n<I.days.length) { await p.click(F+'.add_field_button'); n++; }
      const T=await p.$$(F+'textarea[name="day[]"]'), IM=await p.$$(F+'input[name="image[]"], input[name="image[][]"]');
      for (let d=0; d<I.days.length; d++) { await T[d].evaluate((e,v)=>e.value=v, I.days[d][0]); if (I.days[d][1]) await IM[d].setInputFiles(I.days[d][1]); }
      await submit(); console.log('  itinerary ok ('+I.days.length+' days)');
      if (!P.itin_id) { await p.goto(BASE+'itinerary/itinerary_list',{waitUntil:'domcontentloaded'}); P.itin_id=await p.evaluate(id=>{const r=[...document.querySelectorAll('table tbody tr')].find(x=>x.children[2]&&x.children[2].innerText.trim()===id); return r?(r.querySelector('a[href*=itinerary_update]')||{href:''}).href.split('/').pop():null;}, String(pid)); console.log('  itin_id='+P.itin_id); }
    }
    // ---------- 3. flight ----------
    const FL=P.flight; if (FL) {
      await p.goto(BASE+(P.flight_id?'flight/update/'+P.flight_id:'flight/add'),{waitUntil:'networkidle'});
      if (!P.flight_id) {
        await p.selectOption(F+'[name=category]','1'); await p.waitForTimeout(1500);
        try { await p.selectOption(F+'[name=event_name]', await waitOpt(F+'[name=event_name]','^'+S.tf_id+'(,|$)|'+S.tf_name)); } catch(e) {}
        await p.selectOption(F+'[name=destination]', await waitOpt(F+'[name=destination]',','+pid+'$'));
        await p.selectOption(F+'[name=airline_class]','3');
      }
      await set('airline_name',FL.airline); await set('fair_price',FL.fare||'00'); await set('cabin_weight',FL.cabin||'0'); await set('checkin_weight',FL.checkin||'0');
      if (FL.logo) await p.setInputFiles(F+'[name="logo"]', FL.logo);
      let n=(await p.$$(F+'[name="airline[]"]')).length;
      while (n>FL.rows.length) { const r=await p.$$(F+'.remove_field'); await r[r.length-1].click(); n--; }
      while (n<FL.rows.length) { await p.click(F+'.add_field_button'); n++; }
      const A=await p.$$(F+'[name="airline[]"]'),D=await p.$$(F+'[name="date[]"]'),X=await p.$$(F+'[name="depart[]"]'),Y=await p.$$(F+'[name="arrive[]"]');
      for (let r=0;r<FL.rows.length;r++){ const [a,dt,x,y]=FL.rows[r]; await A[r].fill(a); await D[r].fill(dt); await X[r].fill(x); await Y[r].fill(y); }
      await set('description',FL.desc);
      await submit(); console.log('  flight ok');
      if (!P.flight_id) { await p.goto(BASE+'flight/list',{waitUntil:'domcontentloaded'}); P.flight_id=await p.evaluate(id=>{const r=[...document.querySelectorAll('table tbody tr')].find(x=>x.innerText.includes('Package Id = '+id+'.')); return r?([...r.querySelectorAll('a')].map(a=>a.href).find(h=>/flight\/update/.test(h))||'').split('/').pop():null;}, String(pid)); console.log('  flight_id='+P.flight_id); }
    }
    // ---------- 4. hotels ----------
    if (P.hotels) {
      const upd=!!P.hotels_exist;
      await p.goto(BASE+(upd?'hotels/update/'+pid:'hotels/save'),{waitUntil:'networkidle'});
      if (!upd) {
        await p.selectOption(F+'[name=category]','1'); await p.waitForTimeout(1500);
        try { await p.selectOption(F+'[name=event_name]', await waitOpt(F+'[name=event_name]','^'+S.tf_id+'(,|$)|'+S.tf_name)); } catch(e) {}
        await p.selectOption(F+'[name=destination]', await waitOpt(F+'[name=destination]','(^|,)'+pid+'(,|$)'));
      }
      let nh=(await p.$$(F+'input[name$="[name]"][name^="hotels"]')).length;
      while (nh<P.hotels.length) { await p.click('#addHotelBtn, button:has-text("Add Another Hotel")'); nh++; }
      const slots=await p.$$eval(F+'input[name$="[name]"][name^="hotels"]', e=>e.map(x=>({i:x.name.match(/hotels\[(\d+)\]/)[1], v:x.value.trim().toLowerCase()})));
      // keep each existing record (and its photos) with the same hotel: match by first word of the name, then fill free slots
      const used=new Set(); const slotFor=H=>{ const w=H.name.toLowerCase().split(' ')[0]; let s=slots.find(x=>!used.has(x.i)&&x.v&&x.v.startsWith(w)); if(!s) s=slots.find(x=>!used.has(x.i)&&!x.v); if(!s) s=slots.find(x=>!used.has(x.i)); used.add(s.i); return s.i; };
      const order=[...P.hotels].sort((a,b)=>(slots.some(x=>x.v.startsWith(b.name.toLowerCase().split(' ')[0]))?1:0)-(slots.some(x=>x.v.startsWith(a.name.toLowerCase().split(' ')[0]))?1:0));
      const assign=new Map(order.map(H=>[H,slotFor(H)]));
      for (let h=0; h<P.hotels.length; h++) { const H=P.hotels[h]; const hi=assign.get(H);
        let nr=(await p.$$(F+`[name^="hotels[${hi}][rooms]"][name$="[type]"]`)).length;
        while (nr<H.rooms.length) { await p.click(F+`.addRoomBtn[data-hotel-index="${hi}"]`); nr++; }
        await p.fill(F+`[name="hotels[${hi}][name]"]`, H.name);
        await p.selectOption(F+`[name="hotels[${hi}][stars]"]`, H.stars);
        if (H.imgs && H.imgs.length) await p.setInputFiles(F+`[name="hotels[${hi}][images][]"]`, H.imgs);
        await p.$eval(F+`[name="hotels[${hi}][description]"]`,(e,v)=>e.value=v,H.desc);
        const ri=await p.$$eval(F+`[name^="hotels[${hi}][rooms]"][name$="[type]"]`, e=>e.map(x=>x.name.match(/\[rooms\]\[(\d+)\]/)[1]));
        for (let r=0;r<H.rooms.length;r++){ const [t,o,c]=H.rooms[r];
          await p.selectOption(F+`[name="hotels[${hi}][rooms][${ri[r]}][type]"]`,t); await p.selectOption(F+`[name="hotels[${hi}][rooms][${ri[r]}][occupancy]"]`,o);
          await p.fill(F+`[name="hotels[${hi}][rooms][${ri[r]}][charges]"]`,String(c)); }
      }
      await submit(); console.log('  hotels ok ('+P.hotels.length+')'); P.hotels_exist=true;
      // activate every hotel record of this package (new records are sequential from the id shown in the list)
      await p.goto(BASE+'hotels/list',{waitUntil:'domcontentloaded'});
      const first=await p.evaluate(id=>{const r=[...document.querySelectorAll('table tbody tr')].find(x=>x.children[0].innerText.trim()===id); return r? +r.querySelector('select').getAttribute('onchange').match(/,\s*(\d+)/)[1] : null;}, String(pid));
      if (!upd && first && !P.hotels_activated) { P.hotels_activated=true; } if (!upd && first) for (let k=0;k<P.hotels.length;k++) { const r=await p.evaluate(id=>fetch('https://rctrips.com/admin/hotels/status',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','X-Requested-With':'XMLHttpRequest'},body:'id='+id+'&newStatus=1'}).then(r=>r.text()), first+k); console.log('  activate hotel record', first+k, r.slice(0,40)); }
    }
    fs.writeFileSync(process.argv[2], JSON.stringify(S,null,1));
  }
  fs.writeFileSync(process.argv[2], JSON.stringify(S,null,1));
  await b.close(); })().catch(e=>{ console.error('ERROR', e.message); process.exit(1); });
