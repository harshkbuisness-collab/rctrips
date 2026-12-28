// Search and playlist details. "node test/youtube-details.js" = simulated pages, "... live" = real YouTube.
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const ext = path.resolve(__dirname, '..'), live = process.argv[2] === 'live';
const id = (n) => ('v' + n).padEnd(11, '_');
const by = (name) => ({ runs: [{ text: name, navigationEndpoint: { commandMetadata: { webCommandMetadata: { url: '/@' + name } } } }] });
const old = (n, title) => ({ videoRenderer: { videoId: id(n), title: { runs: [{ text: title }] }, longBylineText: by('chan'), viewCountText: { simpleText: '5,663,655 views' }, publishedTimeText: { simpleText: '5y ago' }, lengthText: { simpleText: '10:38' } } });
const item = (n, type = 'VIDEO') => ({ lockupViewModel: { contentId: id(n), contentType: 'LOCKUP_CONTENT_TYPE_' + type, contentImage: { a: [{ text: '1:02:03' }] }, metadata: { lockupMetadataViewModel: { title: { content: 'Item ' + n }, metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [{ text: { content: 'Owner', commandRuns: [{ onTap: { url: '/@owner' } }] } }] }, { metadataParts: [{ text: { content: '3.4 lakh views' } }, { text: { content: '2 weeks ago' } }] }] } } } } } });
const short = { shortsLockupViewModel: { onTap: { innertubeCommand: { reelWatchEndpoint: { videoId: id(3) } } }, overlayMetadata: { primaryText: { content: '+Short' }, secondRow: { metadataParts: [{ text: { content: '1.2M views' } }] } } } };
const token = (t) => ({ continuationCommand: { token: t } });
(async () => {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'ytx-')), { channel: 'chromium', viewport: { width: 1300, height: 800 }, args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`] });
  if (!live) await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.pathname.startsWith('/youtubei/')) {
      const t = route.request().postDataJSON().continuation;
      if (t === 'S2') { assert(u.pathname.endsWith('/search')); return route.fulfill({ json: { onResponseReceivedCommands: [{ appendContinuationItemsAction: { continuationItems: [old(4, 'Four'), old(1, 'again')] } }] } }); }
      if (t === 'P2') { assert(u.pathname.endsWith('/browse')); return route.fulfill({ json: { onResponseReceivedActions: [{ appendContinuationItemsAction: { continuationItems: [item(6)] } }] } }); }
      if (t.startsWith('N')) return route.fulfill({ json: { onResponseReceivedCommands: [{ x: [old(1, 'x'), { continuationItemRenderer: { continuationEndpoint: token(t + 'N') } }] }] } });
      if (t.startsWith('E')) return route.fulfill({ json: { onResponseReceivedCommands: [{ x: [...Array(20)].map((_, i) => old(`${t.length}x${i}`, 'x')).concat({ continuationItemRenderer: { continuationEndpoint: token(t + 'E') } }) }] } });
      return route.fulfill({ status: 500 });
    }
    const q = u.searchParams.get('search_query');
    const search = [{ searchPyvRenderer: { ads: [old(9, 'AD')] } }, { adSlotRenderer: { x: item(8) } }, old(1, '=HYPERLINK("x"), हिन्दी'), item(2), item(7, 'PLAYLIST'), { shelfRenderer: { c: [short] } }, { continuationItemRenderer: { continuationEndpoint: token({ endless: 'E', nothing: 'N' }[q] || 'S2') } }];
    const data = q ? { contents: { twoColumnSearchResultsRenderer: { primaryContents: search, secondaryContents: [old(9, 'side')] } } }
      : { metadata: { playlistMetadataRenderer: { title: 'My: List' } }, contents: { twoColumnBrowseResultsRenderer: { tabs: [item(5), { continuationItemViewModel: { continuationCommand: { innertubeCommand: token(u.searchParams.get('list') === 'PLbroken' ? 'X' : 'P2') } } }] } } };
    return route.fulfill({ contentType: 'text/html', body: `<meta charset=utf-8><body><script>window.ytcfg={get:()=>({})}</script><script>var ytInitialData = ${JSON.stringify(data)};</script>` });
  });
  const run = async (url, button, stop) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { if (/youtube\.js/.test(e.stack)) { console.error(e); process.exitCode = 1; } });
    await p.goto('https://www.youtube.com/' + url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    const b = p.getByRole('button', { name: button });
    await b.waitFor({ timeout: 10000 });
    if (process.env.SHOT) { await p.waitForTimeout(2500); await p.screenshot({ path: `${process.env.SHOT}-${button.source.slice(0, 6)}.png` }); }
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 50000 }), b.click()]);
    await p.waitForTimeout(200);
    return [d.suggestedFilename(), fs.readFileSync(await d.path(), 'utf8'), await p.locator('.ytd-dl-toast').textContent()];
  };
  if (live) {
    await Promise.all([['results?search_query=back+pain+exercise', /search results/], ['playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI', /this playlist/]].map(async ([u, b]) => {
      const [name, csv, message] = await run(u, b);
      const rows = csv.trim().split('\r\n').slice(1).map((l) => [...l.matchAll(/"((?:[^"]|"")*)"/g)].map((m) => m[1]));
      const missing = (i) => rows.filter((r) => !r[i]).length;
      console.log(`${name} | ${message}\n  rows ${rows.length}, empty: title ${missing(1)} channel ${missing(2)} views ${missing(3)} number ${missing(4)} published ${missing(5)} length ${missing(6)}; shorts ${rows.filter((r) => r[7] === 'Short').length}\n  ` + csv.split('\r\n').slice(0, 4).join('\n  '));
      const odd = rows.find((r) => r[7] === 'Video' && (!r[2] || !r[3])); if (odd) console.log('  odd:', odd.join(' | '));
    }));
  } else {
    let [name, csv, message] = await run('results?search_query=back pain', /search results/);
    assert.equal(name, 'YouTube search - back pain.csv');
    assert.equal(csv, '\ufeff' + ['"No.","Title","Channel","Views","Views (number)","Published","Length","Type","Link","Channel link"',
      `"1","'=HYPERLINK(""x""), हिन्दी","chan","5,663,655 views","5663655","5y ago","10:38","Video","https://www.youtube.com/watch?v=${id(1)}","https://www.youtube.com/@chan"`,
      `"2","Item 2","Owner","3.4 lakh views","340000","2 weeks ago","1:02:03","Video","https://www.youtube.com/watch?v=${id(2)}","https://www.youtube.com/@owner"`,
      `"3","'+Short","","1.2M views","1200000","","","Short","https://www.youtube.com/shorts/${id(3)}",""`,
      `"4","Four","chan","5,663,655 views","5663655","5y ago","10:38","Video","https://www.youtube.com/watch?v=${id(4)}","https://www.youtube.com/@chan"`, ''].join('\r\n'));
    assert.equal((await run('results?search_query=endless', /search results/))[1].trim().split('\r\n').length, 301);
    assert.equal((await run('results?search_query=nothing', /search results/))[1].trim().split('\r\n').length, 4);
    for (const u of ['playlist?list=PLx', 'watch?v=aaaaaaaaaaa&list=PLx']) {
      [name, csv] = await run(u, /this playlist/);
      assert.equal(name, 'YouTube playlist - My List.csv');
      assert(csv.includes('Item 5') && csv.includes('Item 6'));
    }
    [, csv, message] = await run('playlist?list=PLbroken', /this playlist/);
    assert.match(message, /1 videos.*may be missing/);
    const p = await ctx.newPage();
    for (const u of ['', 'watch?v=aaaaaaaaaaa', 'watch?v=aaaaaaaaaaa&list=RDabc']) {
      await p.goto('https://www.youtube.com/' + u); await p.waitForTimeout(1200);
      assert.equal(await p.locator('.ytd-dl-bulk:not([hidden])').count(), 0, u);
    }
    console.log('DETAILS ALL OK');
  }
  await ctx.close();
})().catch((e) => { console.error(e); process.exit(1); });
