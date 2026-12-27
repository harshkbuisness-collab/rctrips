// Video, photo, carousel and MP3 downloads. Usage: node test/downloads.js <folder with abcdefghijk.mp4 (served on :8099)> [live]
// "live" also downloads two real Pinterest pins. The YouTube part needs the helper running (see helper.py) with MEDIA_HELPER_TEST_URL.
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const [www, live] = process.argv.slice(2);
const ext = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dlx-')), 'ext');
fs.cpSync(path.resolve(__dirname, '..'), ext, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(ext + '/manifest.json'));
manifest.host_permissions.push('http://127.0.0.1/*');
fs.writeFileSync(ext + '/manifest.json', JSON.stringify(manifest));
const AT = 'http://127.0.0.1:8099/';

(async () => {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'dlp-')), { channel: 'chromium', args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`] });
  const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const control = await ctx.newPage();
  await control.goto(new URL('popup.html', worker.url()).href);
  // Note the names the extension asks Chrome to use.
  await worker.evaluate(() => { self.names = []; const real = chrome.downloads.download.bind(chrome.downloads); chrome.downloads.download = (o) => { self.names.push(o.filename); return real(o); }; });
  const taken = async (count) => {
    for (let i = 0; i < 100; i++) {
      const items = await control.evaluate(() => chrome.downloads.search({ orderBy: ['startTime'] }));
      if (items.length >= count && items.every((x) => x.state !== 'in_progress')) {
        const names = await worker.evaluate(() => self.names.splice(0));
        await control.evaluate(() => chrome.downloads.erase({}));
        return items.map((x, i) => ({ name: names[i], state: x.state, file: x.filename, size: x.fileSize, url: x.url }));
      }
      await control.waitForTimeout(200);
    }
    throw new Error('downloads missing');
  };
  const toast = (p, text) => p.locator('.igt-toast', { hasText: text }).waitFor({ timeout: 40000 });
  const button = (p, name) => p.getByRole('button', { name, exact: true });

  // ---------- Instagram ----------
  const img = (n, w, h) => ({ url: `${AT}${n}.jpg`, width: w, height: h });
  const video = { media_type: 2, video_versions: [{ url: AT + 'small.mp4', width: 100, height: 100 }, { url: AT + 'abcdefghijk.mp4', width: 1080, height: 1920 }], image_versions2: { candidates: [img('cover', 9, 9)] } };
  const base = { user: { username: 'demo' }, caption: { text: 'मेरी पोस्ट: "एक" ~ 50%\nmore' } };
  const posts = {
    REELREEL001: { ...base, ...video, play_count: 5 },
    PHOTOPHOTO1: { ...base, media_type: 1, image_versions2: { candidates: [img('square', 1080, 1080), img('one', 1080, 1350)] } },
    CAROUSEL001: { ...base, media_type: 8, carousel_media_count: 3, carousel_media: [{ media_type: 1, image_versions2: { candidates: [img('one', 1080, 1350)] } }, video, { media_type: 1, image_versions2: { candidates: [img('two', 1080, 1350)] } }] },
  };
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const byId = Object.fromEntries(Object.entries(posts).map(([c, m]) => [[...c].reduce((n, l) => n * 64n + BigInt(letters.indexOf(l)), 0n).toString(), { ...m, code: c }]));
  await ctx.route('https://www.instagram.com/**', (route) => {
    const u = new URL(route.request().url()), id = u.pathname.match(/media\/(\d+)\/info/)?.[1];
    if (id) return route.fulfill({ json: { items: [byId[id]] } });
    if (u.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<meta charset=utf-8><body>' + ['CAROUSEL001', 'PHOTOPHOTO1'].map((c) => `<article style="width:470px;height:330px;margin:20px;border:1px solid #ccc"><header style="padding:20px"><a href="/demo/">demo</a> <a href="/demo/p/${c}/"><time>6h</time></a><b style="float:right">...</b></header><div onclick="window.opened=1" style="height:240px;background:#123"></div></article>`).join('') + '<article>Suggested for you</article>' });
    // the page itself knows only a part of the carousel: that must not be enough
    return route.fulfill({ contentType: 'text/html', body: `<meta charset=utf-8><body><script type="application/json">${JSON.stringify({ code: 'CAROUSEL001', media_type: 8, carousel_media_count: 3, carousel_media: posts.CAROUSEL001.carousel_media.slice(0, 1) })}</script>` });
  });
  const ig = await ctx.newPage();
  await ig.goto('https://www.instagram.com/p/CAROUSEL001/');
  await button(ig, 'Photos / Video').click();
  await toast(ig, 'all 3 photos and videos');
  let got = await taken(3);
  assert.deepEqual(got.map((g) => g.name), ['01.jpg', '02.mp4', '03.jpg'].map((n) => `demo - मेरी पोस्ट एक 50 - ${n}`));
  assert.deepEqual(got.map((g) => [g.state, path.basename(g.url)]), [['complete', 'one.jpg'], ['complete', 'abcdefghijk.mp4'], ['complete', 'two.jpg']]);
  await ig.goto('https://www.instagram.com/p/PHOTOPHOTO1/');
  if (process.env.SHOT) await ig.screenshot({ path: process.env.SHOT + '-ig.png' });
  await button(ig, 'Photos / Video').click();
  got = await taken(1);
  assert.equal(path.basename(got[0].url), 'one.jpg');
  await button(ig, 'MP3').click();
  await toast(ig, 'not a video');
  await ig.goto('https://www.instagram.com/reel/REELREEL001/');
  await button(ig, 'Video').click();
  got = await taken(1);
  assert.equal(got[0].size, fs.statSync(path.join(www, 'abcdefghijk.mp4')).size);
  await button(ig, 'MP3').click();
  await toast(ig, 'Downloaded MP3');
  got = await taken(1);
  assert.equal(got[0].name, 'demo - मेरी पोस्ट एक 50.mp3');
  fs.copyFileSync(got[0].file, path.join(www, 'result.mp3'));
  await ig.goto('https://www.instagram.com/');
  await ig.locator('.igt-feed').nth(1).waitFor();
  assert.equal(await ig.locator('.igt-feed').count(), 2, 'one button per real post');
  if (process.env.SHOT) await ig.screenshot({ path: process.env.SHOT + '-feed.png' });
  await ig.locator('.igt-feed').first().click();
  await toast(ig, 'all 3 photos and videos');
  assert.deepEqual((await taken(3)).map((g) => path.basename(g.url)), ['one.jpg', 'abcdefghijk.mp4', 'two.jpg']);
  await ig.locator('.igt-feed').nth(1).click();
  assert.equal(path.basename((await taken(1))[0].url), 'one.jpg');
  assert.equal(await ig.evaluate(() => window.opened), undefined);
  console.log('ok Instagram: carousel, photo, Reel video, MP3');

  // ---------- Pinterest (simulated) ----------
  const pic = (n) => ({ images: { '736x': { url: AT + 'small.jpg', width: 736, height: 900 }, orig: { url: `${AT}${n}.jpg`, width: 2000, height: 3000 } } });
  const pins = {
    11: { title: 'Photo / pin', ...pic('one') },
    12: { title: 'Pages', ...pic('small'), story_pin_data: { pages: [{ blocks: [{ image: { images: { originals: { url: AT + 'one.jpg', width: 9, height: 9 } } } }, {}] }, { blocks: [{ video: { video_list: { V_EXP7: { url: AT + 'abcdefghijk.mp4', width: 720, height: 1280 }, H: { url: AT + 'x.m3u8', width: 1080, height: 1920 } } } }] }, { blocks: [{}], image: { images: { originals: { url: AT + 'two.jpg', width: 9, height: 9 } } } }] } },
    13: { title: '', ...pic('small'), carousel_data: { carousel_slots: [pic('one'), pic('two')] } },
    14: { title: 'Stream only', ...pic('small'), videos: { video_list: { V_HLSV4: { url: AT + 'videos/hls/clip.m3u8', width: 720, height: 1280 } } } },
  };
  let api = true;
  await ctx.route('https://in.pinterest.com/**', (route) => {
    const u = new URL(route.request().url());
    if (u.pathname.startsWith('/resource/')) return api ? route.fulfill({ json: { resource_response: { data: pins[JSON.parse(u.searchParams.get('data')).options.id] } } }) : route.fulfill({ status: 403, body: '' });
    const id = u.pathname.split('/')[2];
    return route.fulfill({ contentType: 'text/html', body: `<meta charset=utf-8><body><video></video><script type="application/json">${JSON.stringify({ a: { [id]: { id, ...pins[id] } } })}</script>` });
  });
  const pi = await ctx.newPage();
  for (const [id, files, message] of [[11, ['one.jpg'], 'Downloaded'], [12, ['one.jpg', 'abcdefghijk.mp4', 'two.jpg'], 'all 3 pages'], [13, ['one.jpg', 'two.jpg'], 'all 2 pages'], [14, ['clip.mp4'], 'Downloaded']]) {
    for (api of [true, false]) {
      await pi.goto(`https://in.pinterest.com/pin/${id}/`);
      await button(pi, '⬇ Download').click();
      await toast(pi, message);
      assert.deepEqual((await taken(files.length)).map((g) => path.basename(g.url)), files, `pin ${id}, api ${api}`);
    }
  }
  api = true;
  await pi.goto('https://in.pinterest.com/pin/12/');
  await button(pi, 'MP3').click();
  await toast(pi, 'Downloaded MP3');
  assert.match((await taken(1))[0].name, /^Pages - 12\.mp3$/);
  await pi.goto('https://in.pinterest.com/');
  await pi.waitForTimeout(900);
  assert.equal(await pi.locator('.igt-bar:not([hidden])').count(), 0);
  console.log('ok Pinterest: photo, pages, carousel, stream-only video, MP3');

  // ---------- Pinterest (real site) ----------
  if (live) {
    for (const [id, file] of [['664281013778109217', /\/720p\/.*\.mp4$/], ['1084663891475263837', /\/720p\/.*\.mp4$/]]) {
      const p = await ctx.newPage();
      await p.goto(`https://www.pinterest.com/pin/${id}/`, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(3000);
      if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}-pin.png` });
      await p.evaluate(() => document.querySelector('.igt-bar button').click());
      await p.locator('.igt-toast').waitFor({ timeout: 30000 });
      console.log('   ', await p.locator('.igt-toast').textContent());
      const items = await taken(1);
      console.log('   ', items[0].name, items[0].size, items[0].state);
      assert.match(items[0].url, file); assert(items[0].size > 100000);
      await p.evaluate(() => document.querySelectorAll('.igt-bar button')[1].click());
      await p.locator('.igt-toast', { hasText: 'MP3' }).waitFor({ timeout: 30000 }).catch(() => {});
      console.log('    MP3:', await p.locator('.igt-toast').textContent().catch(() => '-'));
      await control.evaluate(() => chrome.downloads.erase({})); await worker.evaluate(() => self.names.splice(0));
    }
    console.log('ok Pinterest real site');
  }

  // ---------- YouTube, through the helper ----------
  await ctx.route('https://www.youtube.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<meta charset=utf-8><body><div id="movie_player" style="position:relative;width:800px;height:450px;background:#345"></div><script>window.clicks=0;movie_player.onclick=()=>clicks++</script>' }));
  const yt = await ctx.newPage();
  await yt.goto('https://www.youtube.com/watch?v=abcdefghijk');
  await button(yt, 'Video').waitFor();
  if (process.env.SHOT) await yt.screenshot({ path: process.env.SHOT + '-yt.png' });
  if (process.env.HELPER === 'off') {
    await button(yt, 'Video').click();
    await toast(yt, 'helper is not running');
    console.log('ok YouTube without helper: clear message');
  } else {
    await button(yt, 'Video').click();
    await toast(yt, /Saved in Downloads: .*\.mp4/);
    await button(yt, 'MP3').click();
    await toast(yt, /Saved in Downloads: .*\.mp3/);
    await yt.goto('https://www.youtube.com/shorts/missing0000');
    await button(yt, 'Video').waitFor().catch(() => {});
    await control.reload();
    await control.getByText('✓ YouTube helper is running.').waitFor();
    if (process.env.SHOT) { await control.setViewportSize({ width: 330, height: 640 }); await control.screenshot({ path: process.env.SHOT + '-popup.png' }); }
    console.log('ok YouTube: video and MP3 through the helper');
  }
  assert.equal(await yt.evaluate(() => window.clicks), 0, 'video must not pause');
  console.log('DOWNLOADS ALL OK');
  await ctx.close();
})().catch((e) => { console.error(e); process.exit(1); });
