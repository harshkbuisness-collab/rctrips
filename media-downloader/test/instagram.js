// Runs the real extension with the real speech model against a simulated Instagram.
// Usage: node test/test.js <folder with hi.mp4 en.mp4 music.mp4> [best|fast] [browser profile folder]
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), assert = require('assert');
const [media, quality = 'fast', profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'igt-'))] = process.argv.slice(2);
// Test copy: only difference is permission to read media from this computer.
const ext = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'igx-')), 'ext');
fs.cpSync(path.resolve(__dirname, '..'), ext, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(ext + '/manifest.json'));
manifest.host_permissions.push('http://127.0.0.1/*');
fs.writeFileSync(ext + '/manifest.json', JSON.stringify(manifest));

(async () => {
  const hits = {};
  let blocked = false; // true: every data request refused; 'lists': only the profile lists
  let lookups = 0;
  const server = http.createServer((q, r) => {
    hits[q.url] = (hits[q.url] || 0) + 1;
    const f = path.join(media, path.basename(q.url));
    if (!fs.existsSync(f)) { r.writeHead(403); return r.end(); }
    r.end(fs.readFileSync(f));
  }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const at = (f) => `http://127.0.0.1:${server.address().port}/${f}`;
  const reel = (code, file, views, text) => ({ code, media_type: 2, play_count: views, user: { username: 'demo', pk: '42' }, caption: { text }, has_audio: true,
    video_dash_manifest: `<MPD><Period><AdaptationSet><Representation codecs="mp4a.40.42"><BaseURL>${at('wrong.mp4')}</BaseURL></Representation></AdaptationSet></Period></MPD>`, video_versions: [{ url: at(file) }] });
  const all = {
    HINDI000001: reel('HINDI000001', 'hi.mp4', 1234567, 'हिन्दी रील: पहली\n#tag'),
    ENGLISH0002: reel('ENGLISH0002', 'en.mp4', 55, 'Second reel'),
    MUSIC000003: reel('MUSIC000003', 'music.mp4', 0, ''),
    SILENT00004: { ...reel('SILENT00004', 'x', 9, 'Silent'), has_audio: false },
    EXPIRED0005: reel('EXPIRED0005', 'en.mp4', 7, 'Expired link'),
  };
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const byId = Object.fromEntries(Object.entries(all).map(([c, m]) => [[...c].reduce((n, l) => n * 64n + BigInt(letters.indexOf(l)), 0n).toString(), m]));

  const ctx = await chromium.launchPersistentContext(profileDir, { channel: 'chromium', args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`] });
  await ctx.route('https://www.instagram.com/**', (route) => {
    const q = route.request(), u = new URL(q.url());
    const json = (o) => `<script type="application/json">${JSON.stringify({ require: [{ deep: o }] })}</script>`;
    const html = (body) => route.fulfill({ contentType: 'text/html', body: '<meta charset=utf-8><body style="height:5000px">' + body });
    if (blocked === 'lists' && u.pathname.includes('web_profile_info')) return route.fulfill({ status: 404, body: '<html>' });
    if (blocked === 'lists' && u.pathname.includes('clips/user')) { lookups += new URLSearchParams(q.postData()).get('target_user_id') === '42'; return route.fulfill({ status: 400, json: { status: 'fail' } }); }
    if (blocked === 'lists' && u.pathname.includes('feed/user/42')) return route.fulfill({ status: 400, json: { status: 'fail' } });
    if (blocked === true && u.pathname.startsWith('/api/')) return route.fulfill({ status: 400, json: { message: 'useragent mismatch', status: 'fail' } });
    if (blocked && u.pathname === '/graphql/query') return route.fulfill({ json: { data: { media: { ...all.ENGLISH0002, code: 'VIEWER00006', caption: { text: 'From viewer' } } } } });
    if (blocked && u.pathname === '/reels/VIEWER00006/') return html(`<script>const x=new XMLHttpRequest();x.open('POST','/graphql/query');x.send()</script>`);
    if (blocked && u.pathname === '/demo/reels/') return html(['HINDI000001', 'ENGLISH0002'].map((c) => `<a href="/demo/reel/${c}/">r</a>`).join('') + json({ media: { code: 'ENGLISH0002', play_count: 777, caption: null } })
      + `<script>addEventListener('scroll',()=>setTimeout(()=>{if(!window.d){d=1;document.body.insertAdjacentHTML('beforeend','<a href="/demo/reel/MUSIC000003/">r</a>')}},300))</script>`);
    if (blocked && all[u.pathname.split('/')[2]]) return html(json({ items: [all[u.pathname.split('/')[2]]] }));
    if (!u.pathname.startsWith('/api/')) return route.fulfill({ contentType: 'text/html', headers: { 'content-security-policy': "script-src 'none'" }, body: '<meta charset=utf-8><body style="background:#fafafa">' });
    assert.equal(q.headers()['x-ig-app-id'], '936619743392459');
    if (u.pathname.includes('web_profile_info')) return route.fulfill({ json: { data: { user: { id: u.searchParams.get('username') === 'demo' ? '42' : '43' } } } });
    if (u.pathname.includes('clips/user')) {
      const f = new URLSearchParams(q.postData()), v = Object.values(all).map((m) => ({ media: m.code === 'EXPIRED0005' ? { ...m, video_versions: [{ url: at('gone.mp4') }] } : m }));
      if (f.get('target_user_id') === '43') return route.fulfill({ status: 401, json: { message: 'login_required' } });
      return route.fulfill({ json: f.get('max_id') ? { items: v.slice(3), paging_info: { more_available: false } } : { items: v.slice(0, 3), paging_info: { more_available: true, max_id: 'P2' } } });
    }
    const id = u.pathname.match(/media\/(\d+)\/info/)?.[1];
    return byId[id] ? route.fulfill({ json: { items: [byId[id]] } }) : route.fulfill({ status: 401, json: { message: 'login_required' } });
  });
  const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const settings = await ctx.newPage();
  const popup = new URL('popup.html', worker.url()).href;
  await settings.goto(popup);
  await settings.evaluate(() => chrome.storage.local.clear());
  await settings.locator('#quality').selectOption(quality);
  if (process.env.SHOT) { await settings.setViewportSize({ width: 330, height: 420 }); await settings.screenshot({ path: process.env.SHOT + '-popup.png' }); }

  const p = await ctx.newPage();
  ctx.on('console', (m) => m.type() === 'error' && console.log('   console:', m.text().slice(0, 300)));
  p.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  const seen = new Set();
  const watch = setInterval(async () => { const t = await p.locator('.igt-bar button').first().textContent({ timeout: 500 }).catch(() => ''); const k = t.replace(/\d+%/, ''); if (t && !seen.has(k)) { seen.add(k); console.log('   ', t); } }, 1000);
  await worker.evaluate(() => { self.names = []; const real = chrome.downloads.download.bind(chrome.downloads); chrome.downloads.download = (o) => { self.names.push(o.filename); return real(o); }; });
  const file = async (name) => {
    await p.evaluate(() => document.querySelector('.igt-toast')?.remove());
    await p.getByRole('button', { name }).click();
    const message = p.locator('.igt-toast');
    await message.waitFor({ timeout: 300000 });
    assert.match(await message.textContent(), /^Downloaded/);
    const [item] = await settings.evaluate(() => chrome.downloads.search({ orderBy: ['-startTime'], limit: 1 }));
    assert.equal(item.state, 'complete');
    return [await worker.evaluate(() => self.names.at(-1)), fs.readFileSync(item.filename, 'utf8')];
  };

  await p.goto('https://www.instagram.com/reel/HINDI000001/');
  let t0 = Date.now();
  let [name, text] = await file('⬇ Transcript');
  console.log(`first Reel (with model download): ${(Date.now() - t0) / 1000}s\n${name}\n${text}`);
  assert.equal(name, 'demo - हिन्दी रील पहली [hi].txt');
  assert.match(text, /हिन्दी रील: पहली\r\nViews: 1,234,567\r\nLink: .*HINDI000001\/\r\nLanguage: Hindi/);
  assert.match(text, /केमिकल|कैमिकल/);
  [name, text] = await file('SRT');
  assert.match(text, /^\ufeff1\r\n00:00:0\d,\d{3} --> /);
  assert.equal(hits['/hi.mp4'], 1, 'finished Reel is remembered');

  await p.goto('https://www.instagram.com/demo/reels/');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-page.png' });
  t0 = Date.now();
  [name, text] = await file(/All Reels/);
  console.log(`profile: ${(Date.now() - t0) / 1000}s\n${name}\n${text}`);
  assert.equal(name, 'demo - All Reels transcripts.txt');
  assert.match(text, /Reels: 5 of 5 \(3 with transcript, 2 without speech, 0 failed\)/);
  assert.equal((text.match(/your country can do for you/gi) || []).length, 2);
  assert.match(text, /5\. Expired link\r\nViews: 7/);
  assert(!text.includes('NOTE'));

  for (const [url, message] of [['other/', /not logged in/], ['reel/MUSIC000003/', /No speech/]]) {
    await p.goto('https://www.instagram.com/' + url);
    await p.locator('.igt-bar button').first().click();
    await p.locator('.igt-toast.error', { hasText: message }).waitFor({ timeout: 60000 });
  }
  for (const [url, shown] of [['', 0], ['explore/', 0], ['reels/', 0], ['reels/HINDI000001/', 1], ['demo/reel/HINDI000001/', 1], ['reels/audio/123456/', 0]]) {
    await p.goto('https://www.instagram.com/' + url);
    await p.waitForTimeout(900);
    assert.equal(await p.locator('.igt-bar:not([hidden])').count(), shown, url);
  }
  blocked = true;
  await settings.evaluate(async () => { const s = await chrome.storage.local.get(null); await chrome.storage.local.remove(Object.keys(s).filter((k) => k.startsWith('t:'))); });
  await p.goto('https://www.instagram.com/reel/ENGLISH0002/');
  assert.match((await file('⬇ Transcript'))[1], /Second reel[^]*your country/);
  await p.goto('https://www.instagram.com/reels/VIEWER00006/');
  assert.match((await file('⬇ Transcript'))[1], /From viewer\r\nViews: 55[^]*your country/);
  await p.goto('https://www.instagram.com/demo/reels/');
  for (const round of ['new', 'remembered']) {
    [name, text] = await file(/All Reels/);
    assert.match(text, /Reels: 3 of 3 \(2 with transcript, 1 without speech, 0 failed\)/, round);
    assert.match(text, /1\. हिन्दी रील: पहली\r\nViews: 1,234,567/, round);
  }
  blocked = 'lists';
  await p.goto('https://www.instagram.com/demo/reels/');
  [name, text] = await file(/All Reels/);
  assert.match(text, /Reels: 3 of 3 \(2 with transcript/);
  assert.equal(lookups, 1, 'profile number taken from a Reel');
  blocked = true;
  await ctx.addCookies([{ name: 'ds_user_id', value: '1', domain: '.instagram.com', path: '/' }]);
  await p.goto('https://www.instagram.com/reel/UNKNOWN0009/');
  await p.locator('.igt-bar button').first().click();
  await p.locator('.igt-toast.error', { hasText: /Details: media.*400 useragent mismatch; reel page/ }).waitFor({ timeout: 60000 });
  console.log('ALL OK');
  clearInterval(watch);
  await ctx.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
