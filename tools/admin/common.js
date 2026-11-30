const { chromium } = require('playwright');
const STUB = 'if(window.jQuery){jQuery.fn.summernote=function(){return this};jQuery.fn.select2=function(){return this};}';
async function open() {
  // Session cookie cache lives outside git (.state.json, gitignored). Logs in with env vars when missing/expired:
  //   RCTRIPS_ADMIN_EMAIL, RCTRIPS_ADMIN_PASSWORD (role: Super Admin = 1)
  const fs=require('fs'); const SF=__dirname+'/.state.json';
  const b = await chromium.launch();
  let ctx = await b.newContext(fs.existsSync(SF)?{ storageState: SF }:{});
  const t=await ctx.newPage(); await t.goto('https://rctrips.com/admin/dashboard',{waitUntil:'domcontentloaded',timeout:90000});
  if (/signin/i.test(t.url())) {
    if (!process.env.RCTRIPS_ADMIN_EMAIL) throw new Error('Set RCTRIPS_ADMIN_EMAIL and RCTRIPS_ADMIN_PASSWORD');
    await t.fill('input[name=emailid]', process.env.RCTRIPS_ADMIN_EMAIL); await t.fill('input[type=password]', process.env.RCTRIPS_ADMIN_PASSWORD);
    await t.selectOption('select','1'); await Promise.all([t.waitForNavigation({timeout:60000}).catch(()=>{}), t.click('input[type=submit]')]);
    await ctx.storageState({path:SF});
  }
  await t.close();
  await ctx.route(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|code\.jquery\.com|bootstrapcdn\.com|cdn\.datatables\.net/, r => {
    const u=r.request().url(); if (/code\.jquery\.com\/jquery-[\d.]+(\.min)?\.js/.test(u)) return r.fulfill({status:200, contentType:'application/javascript', body: require('fs').readFileSync(__dirname+'/jquery.min.js','utf8')+';'+STUB}); if (u.endsWith('.js')||u.includes('.js?')) return r.fulfill({status:200, contentType:'application/javascript', body: STUB}); return r.fulfill({status:200, body:''}); });
  const p = await ctx.newPage(); p.setDefaultTimeout(90000);
  p.on('dialog', d => { console.log('DIALOG: '+d.message()); d.accept(); });
  p.on('pageerror', e => console.log('PAGEERR: '+e.message.slice(0,150)));
  return {b,p};
}
async function pick(p, sel, label) {
  for (let i=0;i<40;i++) {
    const v = await p.$eval(sel, (s,l)=>{const o=[...s.options].find(o=>o.text.trim().toLowerCase()===l.toLowerCase()) || [...s.options].find(o=>o.text.trim().toLowerCase().includes(l.toLowerCase())); return o?o.value:null;}, label);
    if (v!==null) { await p.selectOption(sel, v); return v; }
    await p.waitForTimeout(500);
  }
  const opts = await p.$eval(sel, s=>[...s.options].map(o=>o.text.trim()).slice(0,40));
  throw new Error(`option "${label}" not found in ${sel}: ${opts.join(' | ')}`);
}
module.exports={open,pick};
