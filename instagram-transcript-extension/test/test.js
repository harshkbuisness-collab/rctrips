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
  const server = http.createServer((q, r) => {
    hits[q.url] = (hits[q.url] || 0) + 1;
    const f = path.join(media, path.basename(q.url));
    if (!fs.existsSync(f)) { r.writeHead(403); return r.end(); }
    r.end(fs.readFileSync(f));
  }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const at = (f) => `http://127.0.0.1:${server.address().port}/${f}`;
  const reel = (code, file, views, text) => ({ code, media_type: 2, play_count: views, user: { username: 'demo' }, caption: { text }, has_audio: true,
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
  p.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  const seen = new Set();
  const watch = setInterval(async () => { const t = await p.locator('.igt-bar button').first().textContent({ timeout: 500 }).catch(() => ''); const k = t.replace(/\d+%/, ''); if (t && !seen.has(k)) { seen.add(k); console.log('   ', t); } }, 1000);
  const file = async (name) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 500000 }), p.getByRole('button', { name }).click()]); return [d.suggestedFilename(), fs.readFileSync(await d.path(), 'utf8')]; };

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

  for (const [url, message] of [['other/', /logged in/], ['reel/MUSIC000003/', /No speech/]]) {
    await p.goto('https://www.instagram.com/' + url);
    await p.locator('.igt-bar button').first().click();
    await p.locator('.igt-toast.error', { hasText: message }).waitFor({ timeout: 60000 });
  }
  for (const [url, shown] of [['', 0], ['explore/', 0], ['reels/', 0], ['reels/HINDI000001/', 1], ['demo/reel/HINDI000001/', 1], ['reels/audio/123456/', 0]]) {
    await p.goto('https://www.instagram.com/' + url);
    await p.waitForTimeout(900);
    assert.equal(await p.locator('.igt-bar:not([hidden])').count(), shown, url);
  }
  console.log('ALL OK');
  clearInterval(watch);
  await ctx.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
