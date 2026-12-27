// Channel-wide download, against a simulated YouTube.
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const ext = path.resolve(__dirname, '..');
const id = (n) => ('chan' + n).padEnd(11, '_');
const player = (v, status = 'OK', tracks = [['hi', 'asr'], ['en']]) => ({ playabilityStatus: { status }, videoDetails: { videoId: v, title: 'Full title ' + v, viewCount: '1234567' },
  captions: { playerCaptionsTracklistRenderer: { captionTracks: tracks.map(([l, kind]) => ({ languageCode: l, kind, name: { simpleText: l }, baseUrl: `/api/timedtext?v=${v}&lang=${l}` })) } } });
const short = (n) => ({ richItemRenderer: { content: { shortsLockupViewModel: { onTap: { innertubeCommand: { reelWatchEndpoint: { videoId: id(n) } } }, overlayMetadata: { primaryText: { content: 'List title ' + n }, secondRow: { metadataParts: [{ text: { content: '1.2M views' } }] } } } } } });
const long = (n) => ({ richItemRenderer: { content: n % 2 ? { videoRenderer: { videoId: id(n), title: { runs: [{ text: 'List title ' + n }] }, viewCountText: { simpleText: '55 views' } } }
  : { lockupViewModel: { contentId: id(n), metadata: { lockupMetadataViewModel: { title: { content: 'List title ' + n }, metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [{ text: { content: '77 views' } }] }] } } } } } } } });
const more = (token) => ({ continuationItemRenderer: { continuationEndpoint: { continuationCommand: { token } } } });

(async () => {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'ytd-')), { channel: 'chromium', args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`] });
  await ctx.route('**/*', async (route) => {
    const u = new URL(route.request().url()), q = u.searchParams;
    const [, handle, kind] = u.pathname.split('/');
    if (u.pathname === '/youtubei/v1/browse') {
      const body = route.request().postDataJSON();
      assert.equal(body.context.client.clientName, 'WEB');
      const next = { S2: [short(3), short(4), more('S3')], S3: [short(5)] }[body.continuation];
      if (!next) return route.fulfill({ status: 500 });
      return route.fulfill({ json: { onResponseReceivedActions: [{ appendContinuationItemsAction: { continuationItems: next } }] } });
    }
    if (u.pathname === '/youtubei/v1/player') {
      const v = route.request().postDataJSON().videoId;
      if (v.startsWith('slow')) await new Promise((r) => setTimeout(r, 400));
      if (v.startsWith('dead')) return route.fulfill({ status: 429 });
      if (v === id(3)) return route.fulfill({ json: player(v, 'OK', []) }); // no captions
      if (v === id(4)) return route.fulfill({ json: { playabilityStatus: { status: 'LOGIN_REQUIRED' } } }); // needs hidden player
      return route.fulfill({ json: player(v) });
    }
    if (u.pathname === '/api/timedtext') {
      if (q.get('v') === id(4) && q.get('pot') !== 'TOK') return route.fulfill({ body: '' });
      return route.fulfill({ json: { events: [{ tStartMs: 0, dDurationMs: 900, segs: [{ utf8: `बोल ${q.get('lang')} ${q.get('v')}` }] }] } });
    }
    if (handle === 'watch') { // hidden player
      const v = q.get('v'), r = v === id(4) ? player(v) : { playabilityStatus: { status: 'LOGIN_REQUIRED', reason: 'Bot check' } };
      return route.fulfill({ contentType: 'text/html', body: `<div id=movie_player></div><script>let on=false;movie_player.isSubtitlesOn=()=>on;movie_player.getPlayerResponse=()=>(${JSON.stringify(r)});
        movie_player.toggleSubtitles=()=>{on=!on;localStorage.caps=(localStorage.caps||'')+(on?'on ':'off ');if(on)fetch('/api/timedtext?v=${v}&lang=xx&pot=TOK')}</script>` });
    }
    const items = { '@one/shorts': [short(1), short(2), short(1), more('S2')], '@one/videos': [long(1), long(2), more('BROKEN')],
      '@slow/shorts': Array.from({ length: 30 }, (_, n) => short(n)).map((s, n) => JSON.parse(JSON.stringify(s).replace(id(n), ('slow' + n).padEnd(11, '_')))),
      '@dead/shorts': Array.from({ length: 30 }, (_, n) => short(n)).map((s, n) => JSON.parse(JSON.stringify(s).replace(id(n), ('dead' + n).padEnd(11, '_')))) }[handle + '/' + kind];
    const data = { metadata: { channelMetadataRenderer: { title: 'My: Channel' } }, header: { chip: more('WRONG-CHIP') }, contents: { twoColumnBrowseResultsRenderer: { tabs: [{ tabRenderer: { selected: true, endpoint: { commandMetadata: { webCommandMetadata: { url: `/${handle}/${kind}` } } }, content: { richGridRenderer: { contents: items } } } }] } } };
    return route.fulfill({ contentType: 'text/html', body: `<meta charset=utf-8><body><script>window.ytcfg={get:()=>({client:{clientName:'WEB'}})}</script><script>var ytInitialData = ${JSON.stringify(data)};</script>` });
  });
  const open = async (p) => { const page = await ctx.newPage(); page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; }); await page.goto('https://www.youtube.com/' + p); return page; };
  const start = (page) => page.getByRole('button', { name: /All .* transcripts/ }).click();
  const file = async (page, act) => { const [d] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), act()]); return [d.suggestedFilename(), fs.readFileSync(await d.path(), 'utf8')]; };
  await Promise.all([
    (async () => {
      const page = await open('@one/shorts');
      const [name, t] = await file(page, () => start(page));
      if (process.env.SAMPLE) fs.writeFileSync(process.env.SAMPLE, t);
      assert.equal(name, 'My Channel - All shorts transcripts.txt');
      assert.match(t, /Videos: 5 of 5 \(4 with transcript, 1 without captions, 0 failed\)/);
      assert(!t.includes('NOTE'));
      let at = 0; for (const n of [1, 2, 3, 4, 5]) { const i = t.indexOf(`${n}. Full title ${id(n)}\r\nViews: 1,234,567`); assert(i > at, 'order ' + n); at = i; }
      for (const n of [1, 2, 4, 5]) assert(t.includes('बोल hi ' + id(n)));
      assert(t.includes('[No captions on this video]'));
      assert.equal(await page.locator('iframe').count(), 0);
      assert.equal(await page.evaluate(() => localStorage.caps), 'on off ', 'caption setting restored');
      console.log('ok all shorts, 3 pages, hidden player fallback');
    })(),
    (async () => {
      const page = await open('@one/videos');
      const [, t] = await file(page, () => start(page));
      assert.match(t, /Videos: 2 of 2 /); assert.match(t, /NOTE: The full video list could not/); assert(t.includes('watch?v=' + id(1)) && t.includes(id(2)));
      console.log('ok long videos, both layouts, incomplete list reported');
    })(),
    (async () => {
      const page = await open('@slow/shorts');
      await start(page);
      await page.getByRole('button', { name: /^[2-9] \/ 30/ }).waitFor();
      if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
      const [, t] = await file(page, () => page.getByRole('button', { name: 'Stop & save' }).click());
      assert.match(t, /NOTE: Stopped by you/); assert.match(t, /Videos: \d+ of 30 /);
      await page.getByRole('button', { name: /All Shorts/ }).waitFor();
      console.log('ok stop and save');
    })(),
    (async () => {
      const page = await open('@dead/shorts');
      await start(page);
      await page.locator('.ytd-dl-toast.error', { hasText: 'right now ("Bot check")' }).waitFor({ timeout: 90000 });
      console.log('ok blocked by YouTube');
    })(),
  ]);
  await ctx.close();
})().catch((e) => { console.error(e); process.exit(1); });
