// Loads the real extension in Chromium against a simulated YouTube page.
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const ext = path.resolve(__dirname, '..');
const T = (languageCode, kind) => ({ languageCode, kind, name: { simpleText: languageCode + (kind ? ' auto' : '') }, baseUrl: `/api/timedtext?v=ID&lang=${languageCode}${kind ? '&kind=asr' : ''}&sig=x` });
const V = (n) => ('vid' + n).padEnd(11, '0');
// mode: open = link works directly, pot = needs the player's token, android = only the app request works
const videos = {
  [V(1)]: { mode: 'open', title: 'हिन्दी: Test / Video?', tracks: [T('en'), T('hi', 'asr')], want: 'hi' },
  [V(2)]: { mode: 'pot', title: 'Token', tracks: [T('ar'), T('en'), T('en', 'asr')], want: 'en' },
  [V(3)]: { mode: 'android', title: 'App', tracks: [T('es', 'asr'), T('en')], want: 'es' },
  [V(4)]: { mode: 'pot', title: 'Dubbed', tracks: [T('en', 'asr'), T('ja', 'asr'), T('fr')], audio: [{ audioTrackId: 'en.3' }, { audioTrackId: 'ja.4' }], want: 'ja', subsOn: true },
  [V(5)]: { mode: 'open', title: 'None', tracks: [], error: /no captions/ },
  [V(6)]: { mode: 'dead', title: 'Dead', tracks: [T('en')], error: /did not return/ },
  [V(7)]: { mode: 'open', title: 'Short', tracks: [T('pt-BR'), T('pt', 'asr')], want: 'pt-BR', short: true },
  [V(8)]: { mode: 'open', title: 'Unsure', tracks: [T('en'), T('de')], want: 'en', toast: /did not confirm/ },
};
const response = (id, android) => ({ videoDetails: { videoId: id, title: videos[id].title }, captions: { playerCaptionsTracklistRenderer: {
  audioTracks: videos[id].audio, captionTracks: videos[id].tracks.map((t) => ({ ...t, baseUrl: t.baseUrl.replace('ID', id) + (android ? '&app=1' : '') })) } } });
const page = (id) => `<meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="require-trusted-types-for 'script'"><body>
<div id="${videos[id].short ? 'shorts-player' : 'movie_player'}" style="position:relative;width:800px;height:450px;background:#345"></div><script>
const p=document.body.firstElementChild;let on=${!!videos[id].subsOn};window.clicks=0;p.onclick=()=>clicks++;p.isSubtitlesOn=()=>on;window.r=${JSON.stringify(response(id))};
p.getPlayerResponse=()=>r;p.toggleSubtitles=()=>{on=!on;if(on)fetch('/api/timedtext?v='+r.videoDetails.videoId+'&lang=xx&kind=asr&tlang=zz&pot=TOK&c=WEB')};</script>`;
const cues = (lang) => JSON.stringify({ events: [{ tStartMs: 0, dDurationMs: 5000 }, { tStartMs: 1000, dDurationMs: 4000, segs: [{ utf8: 'नमस्ते' }, { utf8: ' ' + lang }] },
  { tStartMs: 2500, dDurationMs: 10, aAppend: 1, segs: [{ utf8: '\n' }] }, { tStartMs: 3000, dDurationMs: 2000, segs: [{ utf8: 'second\nline' }] }] });

(async () => {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'ytd-')), { channel: 'chromium', args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`] });
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url()), q = u.searchParams;
    if (u.pathname === '/youtubei/v1/player') {
      const id = route.request().postDataJSON().videoId;
      return route.fulfill({ json: videos[id].mode === 'android' ? response(id, true) : {} });
    }
    if (u.pathname === '/api/timedtext') {
      const { mode } = videos[q.get('v')];
      assert(q.get('lang') === 'xx' || !q.get('tlang'), 'must never ask for a translation');
      const ok = mode === 'open' || (mode === 'pot' && q.get('pot') === 'TOK') || (mode === 'android' && q.get('app'));
      return route.fulfill({ body: ok ? cues(q.get('lang') + (q.get('kind') || '')) : '' });
    }
    return route.fulfill({ contentType: 'text/html', body: page(q.get('v') || u.pathname.split('/')[2]) });
  });
  await Promise.all(Object.entries(videos).map(async ([id, v]) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { console.error(id, e); process.exitCode = 1; });
    await p.goto('https://www.youtube.com/' + (v.short ? 'shorts/' + id : 'watch?v=' + id));
    const get = async (label) => {
      const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.getByRole('button', { name: label }).click()]);
      return [d.suggestedFilename(), fs.readFileSync(await d.path(), 'utf8')];
    };
    if (v.error) {
      await p.getByRole('button', { name: 'Transcript' }).click();
      await p.locator('.ytd-dl-toast.error').waitFor({ timeout: 20000 });
      assert.match(await p.locator('.ytd-dl-toast').textContent(), v.error);
    } else {
      const track = v.tracks.find((t) => t.languageCode === v.want && !t.kind) || v.tracks.find((t) => t.languageCode === v.want);
      const [name, txt] = await get('Transcript');
      assert.ok(name.endsWith(`[${v.want}].txt`), name);
      assert.equal(txt, `\ufeffनमस्ते ${v.want}${track.kind || ''}${v.want === 'ja' ? '' : ' '}second line\r\n`);
      if (v.toast) assert.match(await p.locator('.ytd-dl-toast').textContent(), v.toast);
      const [srtName, srt] = await get('SRT');
      assert.ok(srtName.endsWith('.srt'));
      assert.match(srt, /1\r\n00:00:01,000 --> 00:00:03,000\r\n.*\r\n\r\n2\r\n00:00:03,000 --> 00:00:05,000\r\nsecond line/);
      if (id === V(1)) {
        assert.ok(name.startsWith('हिन्दी'), name);
        if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
        // YouTube-style page change without a reload
        await p.evaluate(([r, to]) => { window.r = r; history.pushState({}, '', '/watch?v=' + to); document.dispatchEvent(new Event('yt-navigate-finish')); }, [response(V(2)), V(2)]);
        assert.ok((await get('Transcript'))[0].startsWith('Token [en]'));
      }
    }
    assert.deepEqual(await p.evaluate(() => [clicks, document.body.firstElementChild.isSubtitlesOn()]), [0, !!v.subsOn], 'video must not pause and captions must be restored');
    console.log('ok', v.title);
  }));
  await ctx.close();
})().catch((e) => { console.error(e); process.exit(1); });
