// node verify.js <public path> [expectHotels]  -> checks the live package page
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1366,height:900}}); p.setDefaultTimeout(90000);
  for (const u of process.argv.slice(2)) {
    const r=await p.goto('https://rctrips.com/'+u,{waitUntil:'load'}); await p.waitForTimeout(1200);
    const t=(await p.innerText('body')).replace(/\s+/g,' ');
    const html=await p.content();
    const heads=(t.match(/Day \d+ \d{2}[^D]{0,70}/g)||[]).map(s=>s.slice(0,60));
    const hotels=(html.match(/id="hotelCarousel\d+"/g)||[]).length;
    const hn=await p.$$eval('.hotel-details-card h3, .hotel-details-card h4, .hotel-details-card h2', h=>h.map(x=>x.innerText.trim())).catch(()=>[]);
    const flights=(t.match(/\b[A-Z0-9]{2} \d{3,4}\b/g)||[]).filter((v,i,a)=>a.indexOf(v)===i);
    console.log(`== ${u} | ${r.status()} | ${await p.title()}`);
    console.log(`   ticket:${t.includes('BUSINESS PASS')} | days:${heads.length} | hotels:${hotels} ${hn.join(', ')} | flights:${flights.slice(0,8).join(',')} | terms-accordion:${html.includes('travelAccordion')} | "?" stars:${/\d\? or/.test(t)}`);
    heads.forEach(h=>console.log('     '+h));
  }
  await b.close(); })();
