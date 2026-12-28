// Runs inside the YouTube page. Everything happens in the browser: nothing is
// sent anywhere except YouTube itself.
(() => {
  'use strict';

  // ---------- Which video is on screen ----------

  const videoId = () => {
    const m = location.pathname.match(/^\/(?:shorts|live)\/([\w-]{11})/);
    if (m) return m[1];
    return location.pathname === '/watch' ? new URLSearchParams(location.search).get('v') : null;
  };
  const isShort = () => location.pathname.startsWith('/shorts/');
  const getPlayer = () => document.getElementById(isShort() ? 'shorts-player' : 'movie_player');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- Remember the caption links YouTube's own player loads ----------
  // They carry a proof token ("pot") that YouTube usually requires.

  const seenCaptionUrls = new Map(); // video id -> URL
  new PerformanceObserver((list) => {
    for (const { name } of list.getEntries()) {
      if (!name.includes('/api/timedtext')) continue;
      const url = new URL(name);
      if (url.searchParams.get('pot')) seenCaptionUrls.set(url.searchParams.get('v'), url);
    }
  }).observe({ type: 'resource', buffered: true });

  // ---------- Choose the caption track in the language spoken in the video ----------

  const base = (lang) => (lang || '').toLowerCase().split('-')[0];
  const trackName = (t) => t.name?.simpleText || t.name?.runs?.map((r) => r.text).join('') || t.languageCode;

  function pickOriginalTrack(captions) {
    const tracks = captions?.captionTracks || [];
    if (!tracks.length) return null;
    const audio = captions.audioTracks || [];
    const auto = tracks.filter((t) => t.kind === 'asr');
    const audioLang = (a) => (a?.audioTrackId || '').split('.')[0];

    // Dubbed videos: audio id ending in ".4" is the original recording.
    // Otherwise the auto-generated track is always in the spoken language.
    const lang =
      audioLang(audio.find((a) => /\.4$/.test(a.audioTrackId || ''))) ||
      (auto.length === 1 && auto[0].languageCode) ||
      audioLang(audio[captions.defaultAudioTrackIndex || 0]) ||
      auto[0]?.languageCode;

    if (lang) {
      const same = [
        ...tracks.filter((t) => t.languageCode === lang),
        ...tracks.filter((t) => t.languageCode !== lang && base(t.languageCode) === base(lang)),
      ];
      // Captions written by a person are more accurate than automatic ones.
      const track = same.find((t) => t.kind !== 'asr') || same[0];
      if (track) return { track, sure: true };
    }
    const a = audio[captions.defaultAudioTrackIndex || 0];
    const track = tracks[a?.defaultCaptionTrackIndex ?? a?.captionTrackIndices?.[0] ?? 0] || tracks[0];
    return { track, sure: tracks.length === 1 && !lang };
  }

  // ---------- Download the captions ----------

  const TOKEN_PARAMS = ['pot', 'potc', 'xorb', 'xobt', 'xovt', 'cbr', 'cbrver', 'c', 'cver', 'cplayer', 'cos', 'cosver', 'cplatform'];

  async function fetchCues(baseUrl, seen) {
    const url = new URL(baseUrl, location.origin);
    url.searchParams.delete('tlang'); // never a translation
    url.searchParams.set('fmt', 'json3');
    if (seen) {
      for (const p of TOKEN_PARAMS) {
        const v = seen.searchParams.get(p);
        if (v !== null) url.searchParams.set(p, v);
      }
    }
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      const text = res.ok ? await res.text() : '';
      return text ? toCues(JSON.parse(text)) : [];
    } catch {
      return [];
    }
  }

  function toCues(json) {
    const cues = [];
    for (const e of json.events || []) {
      const text = (e.segs || []).map((s) => s.utf8 || '').join('')
        .replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim();
      if (text) cues.push({ start: e.tStartMs || 0, end: (e.tStartMs || 0) + (e.dDurationMs || 2000), text });
    }
    // Automatic captions overlap on screen; cut each one where the next begins.
    cues.forEach((c, i) => {
      const next = cues[i + 1];
      if (next && next.start > c.start && next.start < c.end) c.end = next.start;
    });
    return cues;
  }

  const subtitlesOn = (player) =>
    player.isSubtitlesOn?.() ?? player.querySelector('.ytp-subtitles-button')?.getAttribute('aria-pressed') === 'true';

  function toggleSubtitles(player) {
    if (player.toggleSubtitles) player.toggleSubtitles();
    else player.querySelector('.ytp-subtitles-button')?.click();
  }

  // Switch captions on for a moment so the player loads them, then put them back.
  async function captionUrlFromPlayer(player, id) {
    if (!player) return null;
    const wasOn = subtitlesOn(player);
    try {
      if (wasOn) { toggleSubtitles(player); await sleep(200); }
      toggleSubtitles(player);
      for (let i = 0; i < 25 && !seenCaptionUrls.has(id) && videoId() === id; i++) await sleep(200);
    } finally {
      if (videoId() === id && subtitlesOn(player) !== wasOn) toggleSubtitles(player);
    }
    return seenCaptionUrls.get(id);
  }

  // Same request the YouTube Android app makes; its caption links need no token.
  async function androidResponse(id) {
    try {
      const res = await fetch('/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: { client: { clientName: 'ANDROID', clientVersion: '20.10.38' } },
          videoId: id,
        }),
        signal: AbortSignal.timeout(15000),
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  }

  const captionsOf = (response) => response?.captions?.playerCaptionsTracklistRenderer;

  async function getTranscript(id) {
    const player = getPlayer();
    let response;
    for (let i = 0; i < 15; i++) { // the player may still be loading this video
      response = player?.getPlayerResponse?.();
      if (response?.videoDetails?.videoId === id) break;
      response = null;
      await sleep(200);
    }

    const title = response?.videoDetails?.title;
    const picked = pickOriginalTrack(captionsOf(response));
    if (picked) {
      const { baseUrl } = picked.track;
      let cues = [];
      if (seenCaptionUrls.has(id)) cues = await fetchCues(baseUrl, seenCaptionUrls.get(id));
      if (!cues.length) cues = await fetchCues(baseUrl);
      if (!cues.length) {
        seenCaptionUrls.delete(id);
        const seen = await captionUrlFromPlayer(player, id);
        if (seen) cues = await fetchCues(baseUrl, seen);
      }
      if (cues.length) return { ...picked, cues, title };
    }

    const android = await androidResponse(id);
    const other = pickOriginalTrack(captionsOf(android));
    if (other) {
      const cues = await fetchCues(other.track.baseUrl);
      if (cues.length) return { ...other, cues, title: title || android.videoDetails?.title };
    }

    if (picked || other) throw new Error('YouTube did not return the transcript. Refresh the page, let the video play for a few seconds, then try again.');
    if (response) throw new Error('This video has no captions, so there is no transcript to download.');
    const reason = android?.playabilityStatus?.reason;
    if (reason) throw new Error(`YouTube says: ${reason}`);
    throw new Error('Could not read this video. Refresh the page and try again.');
  }

  // ---------- Turn it into a file ----------

  function toTxt(cues, lang) {
    const gap = ['ja', 'zh', 'yue', 'th', 'lo', 'km', 'my'].includes(base(lang)) ? '' : ' ';
    const paragraphs = [];
    let current = '';
    cues.forEach((c, i) => {
      const pause = i ? c.start - cues[i - 1].end : 0;
      const sentenceEnd = /[.!?।。！？]["'”’)]?$/.test(current);
      if (current && (pause > 3000 || (current.length > 400 && sentenceEnd) || current.length > 900)) {
        paragraphs.push(current);
        current = '';
      }
      current += (current ? gap : '') + c.text;
    });
    if (current) paragraphs.push(current);
    return paragraphs.join('\r\n\r\n') + '\r\n';
  }

  function toSrt(cues) {
    const time = (ms) => new Date(ms).toISOString().slice(11, 23).replace('.', ',');
    return cues.map((c, i) => `${i + 1}\r\n${time(c.start)} --> ${time(c.end)}\r\n${c.text}\r\n`).join('\r\n');
  }

  function fileName(title, extension, suffix = '') {
    const safe = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
    return `${[...safe].slice(0, 100).join('').trim()}${suffix}.${extension}`;
  }

  function save(text, name) {
    // The leading BOM makes Hindi and other scripts open correctly in Windows apps.
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  // ---------- Whole channel: list every video in the Shorts / Videos / Live tab ----------

  const channelTab = () => {
    const m = location.pathname.match(/^(\/(?:@[^/]+|(?:channel|c|user)\/[^/]+))\/(shorts|videos|streams)\/?$/);
    return m && { path: `${m[1]}/${m[2]}`, handle: decodeURIComponent(m[1].split('/').pop()), kind: m[2] };
  };
  const textOf = (t) => t?.content || t?.simpleText || t?.runs?.map((r) => r.text).join('') || '';

  // Collect videos (both YouTube layouts) and the "load more" token from page data.
  function readList(node, found) {
    if (!node || typeof node !== 'object') return;
    const add = (id, title, views) => {
      if (/^[\w-]{11}$/.test(id || '') && !found.videos.has(id)) found.videos.set(id, { id, title, views });
    };
    const short = node.shortsLockupViewModel, item = node.lockupViewModel;
    const old = node.videoRenderer || node.gridVideoRenderer || node.reelItemRenderer;
    if (short) {
      add(short.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId || short.entityId?.replace('shorts-shelf-item-', ''),
        textOf(short.overlayMetadata?.primaryText), textOf(short.overlayMetadata?.secondRow?.metadataParts?.[0]?.text) || textOf(short.overlayMetadata?.secondaryText));
    } else if (item) {
      const meta = item.metadata?.lockupMetadataViewModel;
      const parts = (meta?.metadata?.contentMetadataViewModel?.metadataRows || [])
        .flatMap((row) => row.metadataParts || []).map((part) => textOf(part.text));
      add(item.contentId, textOf(meta?.title), parts.find((t) => /view/i.test(t)) || parts[0]);
    } else if (old) {
      add(old.videoId, textOf(old.title || old.headline), textOf(old.viewCountText));
    } else if (node.continuationItemRenderer) {
      found.next = node.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token || found.next;
    } else {
      for (const child of Object.values(node)) readList(child, found);
    }
  }

  async function listChannel(tab, job) {
    const found = { videos: new Map(), next: null };
    let complete = false;
    let channel = '';
    try {
      const html = await (await fetch(tab.path, { signal: AbortSignal.timeout(20000) })).text();
      const data = JSON.parse(html.match(/ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s)[1]);
      channel = data.metadata?.channelMetadataRenderer?.title || '';
      const selected = data.contents?.twoColumnBrowseResultsRenderer?.tabs
        ?.map((t) => t.tabRenderer).find((t) => t?.selected);
      const url = selected?.endpoint?.commandMetadata?.webCommandMetadata?.url || '';
      if (!url.endsWith('/' + tab.kind)) throw new Error('Tab not found');
      readList(selected.content, found);

      const used = new Set();
      while (found.next && !used.has(found.next) && !job.stop) {
        used.add(found.next);
        job.show(`Finding videos… ${found.videos.size}`);
        const res = await fetch('/youtubei/v1/browse?prettyPrint=false', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ context: window.ytcfg.get('INNERTUBE_CONTEXT'), continuation: found.next }),
          signal: AbortSignal.timeout(20000),
        });
        if (!res.ok) throw new Error('List stopped early');
        found.next = null;
        readList((await res.json()).onResponseReceivedActions, found);
      }
      complete = !job.stop && found.videos.size > 0;
    } catch { /* keep what was found; the file says the list is incomplete */ }

    if (!found.videos.size && channelTab()?.path === tab.path) {
      // Last resort: the videos already visible on the page.
      const links = tab.kind === 'shorts' ? 'a[href^="/shorts/"]' : 'a[href^="/watch?v="]';
      for (const a of document.querySelectorAll(`ytd-browse:not([hidden]) ytd-rich-grid-renderer :is(${links})`)) {
        const id = a.href.match(/(?:shorts\/|v=)([\w-]{11})/)?.[1];
        const title = a.title || a.textContent.trim();
        if (id && title && !found.videos.has(id)) found.videos.set(id, { id, title });
      }
    }
    return { videos: [...found.videos.values()], complete, channel: channel || tab.handle };
  }

  // Slower second way: open the video silently in a hidden frame and let YouTube's own
  // player load the captions. One at a time, so the saved caption setting stays correct.
  let hiddenQueue = Promise.resolve();
  const fromHiddenPlayer = (id) => (hiddenQueue = hiddenQueue.then(() => openHiddenPlayer(id)));

  async function openHiddenPlayer(id) {
    const frame = document.createElement('iframe');
    frame.className = 'ytd-dl-frame';
    frame.src = `/watch?v=${id}`;
    document.body.append(frame);
    const result = { response: null, picked: null, cues: [] };
    let player, wasOn;
    try {
      const started = Date.now();
      while (Date.now() - started < 15000) {
        await sleep(100);
        const win = frame.contentWindow;
        win.performance.setResourceTimingBufferSize(5000);
        for (const v of frame.contentDocument.querySelectorAll('video')) v.muted = true;
        player = frame.contentDocument.getElementById('movie_player');
        if (!player && Date.now() - started > 6000) break; // page did not open
        const response = player?.getPlayerResponse?.();
        if (!response?.playabilityStatus) continue;
        if (response.playabilityStatus.status === 'OK' && response.videoDetails?.videoId !== id) continue;
        result.response = response;
        result.picked = pickOriginalTrack(captionsOf(response));
        if (!result.picked) break;
        const seen = win.performance.getEntriesByType('resource')
          .filter((e) => e.name.includes('/api/timedtext')).map((e) => new URL(e.name))
          .find((u) => u.searchParams.get('pot') && u.searchParams.get('v') === id);
        if (seen) {
          result.cues = await fetchCues(result.picked.track.baseUrl, seen);
          break;
        }
        if (player.toggleSubtitles && Date.now() - started > 2000) {
          wasOn ??= subtitlesOn(player);
          if (!subtitlesOn(player)) player.toggleSubtitles();
        }
      }
    } catch { /* reported as failed by the caller */ }
    try {
      if (wasOn === false && subtitlesOn(player)) player.toggleSubtitles();
    } catch { /* the frame is going away anyway */ }
    frame.remove();
    return result;
  }

  async function transcriptForList(video) {
    let response = await androidResponse(video.id);
    let picked = pickOriginalTrack(captionsOf(response));
    let cues = picked ? await fetchCues(picked.track.baseUrl) : [];
    let ok = response?.playabilityStatus?.status === 'OK';
    if (!cues.length && (picked || !ok)) {
      const second = await fromHiddenPlayer(video.id);
      if (second.response) ({ response, picked, cues } = second);
      ok = response?.playabilityStatus?.status === 'OK';
    }
    const details = response?.videoDetails;
    const count = Number(details?.viewCount);
    return {
      ...video,
      title: details?.title || video.title || video.id,
      views: details?.viewCount && Number.isFinite(count) ? count.toLocaleString('en-US') : video.views || 'unknown',
      lang: picked && trackName(picked.track),
      sure: picked?.sure,
      reason: response?.playabilityStatus?.reason,
      status: cues.length ? 'done' : ok && !picked ? 'none' : 'failed',
      text: cues.length ? toTxt(cues, picked.track.languageCode).trim() : '',
    };
  }

  function toListFile(tab, list, results, note) {
    const count = (s) => results.filter((r) => r.status === s).length;
    const line = '='.repeat(70);
    const kind = { shorts: 'Shorts', videos: 'Videos', streams: 'Live' }[tab.kind];
    const head = [
      `Channel: ${list.channel}`, `Section: ${kind}`, `Link: https://www.youtube.com${tab.path}`,
      `Date: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`,
      `Videos: ${results.length} of ${list.videos.length} (${count('done')} with transcript, ${count('none')} without captions, ${count('failed')} failed)`,
      ...(note ? [`NOTE: ${note}`] : []),
    ];
    const blocks = results.map((r, i) => [
      line, `${i + 1}. ${r.title}`, `Views: ${r.views}`,
      `Link: https://www.youtube.com/${tab.kind === 'shorts' ? 'shorts/' : 'watch?v='}${r.id}`,
      ...(r.lang ? [`Language: ${r.lang}${r.sure ? '' : ' (original language not confirmed)'}`] : []), line, '',
      r.text || (r.status === 'none' ? '[No captions on this video]' : `[Transcript could not be downloaded${r.reason ? `. YouTube says: ${r.reason}` : ''}]`), '', '',
    ].join('\r\n'));
    return head.join('\r\n') + '\r\n\r\n\r\n' + blocks.join('\r\n');
  }

  // ---------- Search results and playlists: details of every video as an Excel (CSV) file ----------

  const MOST_RESULTS = 300; // YouTube search goes on almost without end

  function detailsPage() {
    const query = new URLSearchParams(location.search);
    if (location.pathname === '/results' && query.get('search_query')) {
      return { kind: 'search', url: location.pathname + location.search, name: `YouTube search - ${query.get('search_query')}` };
    }
    const list = query.get('list');
    // Lists starting with RD are endless mixes that YouTube makes up while you watch.
    if (/^\/(playlist|watch)$/.test(location.pathname) && list && !list.startsWith('RD')) {
      return { kind: 'playlist', url: `/playlist?list=${encodeURIComponent(list)}`, name: 'YouTube playlist' };
    }
    return null;
  }

  function find(node, test) {
    if (test(node)) return node;
    if (!node || typeof node !== 'object') return null;
    for (const child of Object.values(node)) {
      const hit = find(child, test);
      if (hit) return hit;
    }
    return null;
  }

  const clock = (node) => find(node, (n) => typeof n === 'string' && /^\d+(:\d\d)+$/.test(n)) || ''; // "10:38"

  function readDetails(node, found) {
    if (!node || typeof node !== 'object') return;
    const add = (v) => {
      if (/^[\w-]{11}$/.test(v.id || '') && !found.videos.has(v.id)) found.videos.set(v.id, v);
    };
    const old = node.videoRenderer || node.gridVideoRenderer || node.playlistVideoRenderer;
    const short = node.shortsLockupViewModel, item = node.lockupViewModel;
    if (node.adSlotRenderer || node.searchPyvRenderer) return; // advertisements
    if (old) {
      const by = old.longBylineText || old.shortBylineText || old.ownerText;
      const info = (old.videoInfo?.runs || []).map((x) => x.text).filter((t) => /\w/.test(t));
      add({
        id: old.videoId, type: 'Video', title: textOf(old.title), channel: textOf(by),
        channelUrl: by?.runs?.[0]?.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url,
        views: textOf(old.viewCountText) || info[0], published: textOf(old.publishedTimeText) || info[1], length: textOf(old.lengthText) || clock(old.thumbnailOverlays),
      });
    } else if (short) {
      add({
        id: short.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId, type: 'Short', title: textOf(short.overlayMetadata?.primaryText),
        views: textOf(short.overlayMetadata?.secondRow?.metadataParts?.[0]?.text) || textOf(short.overlayMetadata?.secondaryText),
      });
    } else if (item) {
      if (item.contentType && item.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') return; // a playlist or channel among the results
      const meta = item.metadata?.lockupMetadataViewModel;
      const rows = (meta?.metadata?.contentMetadataViewModel?.metadataRows || []).map((row) => (row.metadataParts || []).filter((p) => textOf(p.text)));
      const channelLink = (p) => find(p, (n) => typeof n === 'string' && /^\/(@|channel\/|c\/|user\/)/.test(n));
      const owner = rows.flat().find(channelLink) || (rows.length > 1 ? rows[0][0] : undefined); // several artists together have no link
      const facts = rows.map((row) => row.filter((p) => p !== owner)).filter((row) => row.length).pop() || [];
      add({
        id: item.contentId, type: 'Video', title: textOf(meta?.title), channel: textOf(owner?.text), channelUrl: channelLink(owner),
        views: textOf(facts[0]?.text), published: textOf(facts[1]?.text),
        length: clock(item.contentImage),
      });
    } else if (node.continuationItemRenderer || node.continuationItemViewModel) {
      const command = find(node, (n) => typeof n?.continuationCommand?.token === 'string');
      found.next = command?.continuationCommand.token || found.next;
    } else {
      for (const child of Object.values(node)) readDetails(child, found);
    }
  }

  // "5,663,655 views" -> 5663655, "1.2M" -> 1200000, "3.4 lakh" -> 340000
  function viewNumber(text) {
    const m = (text || '').match(/([\d.,]+)\s*(K|M|B|lakh|crore|हज़ार|हज़ार|लाख|करोड़|करोड़|अरब)?/i);
    if (!m) return '';
    const size = { k: 1e3, m: 1e6, b: 1e9, lakh: 1e5, crore: 1e7, 'हज़ार': 1e3, 'हज़ार': 1e3, 'लाख': 1e5, 'करोड़': 1e7, 'करोड़': 1e7, 'अरब': 1e9 }[m[2]?.toLowerCase()];
    const number = Number(m[1].replace(/,/g, ''));
    return Number.isFinite(number) ? Math.round(number * (size || 1)) : '';
  }

  function toCsv(videos) {
    const cell = (value) => {
      const text = String(value ?? '');
      const safe = /^[=+\-@\t]/.test(text) ? `'${text}` : text; // Excel must not run a title as a formula
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = videos.map((v, i) => [
      i + 1, v.title, v.channel, v.views, viewNumber(v.views), v.published, v.length, v.type,
      `https://www.youtube.com/${v.type === 'Short' ? 'shorts/' : 'watch?v='}${v.id}`, v.channelUrl ? `https://www.youtube.com${v.channelUrl}` : '',
    ]);
    const head = ['No.', 'Title', 'Channel', 'Views', 'Views (number)', 'Published', 'Length', 'Type', 'Link', 'Channel link'];
    return [head, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
  }

  async function downloadDetails() {
    const page = detailsPage();
    if (job || !page) return;
    const current = job = { stop: false, show: (text) => { bulkStart.textContent = text; } };
    bulkStop.hidden = false;
    current.show('Reading list…');
    const most = page.kind === 'search' ? MOST_RESULTS : Infinity;
    const found = { videos: new Map(), next: null };
    let problem = '';
    try {
      try {
        const html = await (await fetch(page.url, { signal: AbortSignal.timeout(20000) })).text();
        const data = JSON.parse(html.match(/ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s)[1]);
        const title = data.metadata?.playlistMetadataRenderer?.title;
        if (title) page.name = `YouTube playlist - ${title}`;
        const contents = data.contents?.twoColumnSearchResultsRenderer?.primaryContents || data.contents?.twoColumnBrowseResultsRenderer?.tabs;
        readDetails(contents, found);
        const used = new Set();
        let empty = 0; // pages in a row without a new video
        while (empty < 3 && found.next && !used.has(found.next) && !current.stop && found.videos.size < most) {
          used.add(found.next);
          current.show(`Reading list… ${found.videos.size}`);
          const res = await fetch(`/youtubei/v1/${page.kind === 'search' ? 'search' : 'browse'}?prettyPrint=false`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ context: window.ytcfg.get('INNERTUBE_CONTEXT'), continuation: found.next }),
            signal: AbortSignal.timeout(20000),
          });
          if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
          found.next = null;
          const before = found.videos.size;
          const more = await res.json();
          readDetails(more.onResponseReceivedCommands || more.onResponseReceivedActions, found);
          empty = found.videos.size > before ? 0 : empty + 1;
        }
      } catch (e) {
        problem = ' The list could not be read to the end, so some videos may be missing.';
        console.warn('Details:', e);
      }
      const videos = [...found.videos.values()].slice(0, most);
      if (!videos.length) throw new Error('No videos could be read here. Refresh the page and try again.');
      save(toCsv(videos), fileName(page.name, 'csv'));
      toast(`Downloaded the details of ${videos.length} videos.${current.stop ? ' Stopped by you.' : ''}${problem}`, !!problem);
    } catch (e) {
      toast(e.message, true);
    } finally {
      job = null;
      bulkStop.hidden = true;
      placeBulk();
    }
  }

  // ---------- Button on channel, search and playlist pages ----------

  const bulk = document.createElement('div');
  bulk.className = 'ytd-dl ytd-dl-bulk';
  const bulkStart = document.createElement('button');
  const bulkStop = document.createElement('button');
  bulkStart.type = bulkStop.type = 'button';
  bulkStop.textContent = 'Stop & save';
  bulkStop.hidden = true;
  bulk.append(bulkStart, bulkStop);
  let job = null;

  function placeBulk() {
    const tab = channelTab();
    const page = detailsPage();
    bulk.hidden = !job && !tab && !page;
    if (!job && (tab || page)) {
      const label = page ? `⬇ Details of ${page.kind === 'search' ? 'search results' : 'this playlist'} (Excel)`
        : `⬇ All ${{ shorts: 'Shorts', videos: 'Videos', streams: 'Live' }[tab.kind]} transcripts (1 file)`;
      if (bulkStart.textContent !== label) bulkStart.textContent = label;
    }
    if (document.body && !bulk.isConnected) document.body.append(bulk);
  }

  async function downloadAll() {
    const tab = channelTab();
    if (job || !tab) return;
    const current = job = { stop: false, show: (text) => { bulkStart.textContent = text; } };
    bulkStop.hidden = false;
    current.show('Finding videos…');
    const warn = (e) => e.preventDefault(); // ask before closing the tab mid-way
    addEventListener('beforeunload', warn);
    try {
      const list = await listChannel(tab, current);
      if (!list.videos.length) throw new Error('No videos found here. Refresh the page and try again.');
      const results = [];
      let next = 0, finished = 0, failedInRow = 0, blocked = false;
      current.show(`0 / ${list.videos.length}`);
      const worker = async () => {
        while (next < list.videos.length && !current.stop && !blocked) {
          const i = next++;
          const result = await transcriptForList(list.videos[i]);
          results[i] = result;
          failedInRow = result.status === 'failed' ? failedInRow + 1 : 0;
          if (failedInRow >= 10) blocked = true;
          current.show(`${++finished} / ${list.videos.length}`);
        }
      };
      await Promise.all([worker(), worker()]); // two at a time, to stay gentle on YouTube
      const all = results.filter(Boolean);
      const good = all.filter((r) => r.status === 'done').length;
      if (blocked && !good) throw new Error(`YouTube is not returning transcripts right now${all[0].reason ? ` ("${all[0].reason}")` : ''}. Wait some time, refresh the page and try again.`);
      const notes = [
        blocked && 'Stopped because YouTube refused 10 videos in a row. Try again later.',
        current.stop && 'Stopped by you before the end.',
        !list.complete && !current.stop && 'The full video list could not be loaded, so some videos may be missing.',
      ].filter(Boolean).join(' ');
      save(toListFile(tab, list, all, notes), fileName(`${list.channel} - All ${tab.kind} transcripts`, 'txt'));
      toast(`Downloaded ${good} transcripts from ${all.length} videos. ${notes}`, blocked);
    } catch (e) {
      toast(e.message, true);
    } finally {
      removeEventListener('beforeunload', warn);
      job = null;
      bulkStop.hidden = true;
      placeBulk();
    }
  }
  bulkStart.addEventListener('click', () => (channelTab() ? downloadAll() : downloadDetails()));
  bulkStop.addEventListener('click', () => { if (job) { job.stop = true; job.show('Saving…'); } });

  // ---------- Button on the video ----------

  let toastTimer;
  function toast(message, isError) {
    document.querySelector('.ytd-dl-toast')?.remove();
    const el = document.createElement('div');
    el.className = 'ytd-dl-toast' + (isError ? ' error' : '');
    el.setAttribute('role', 'status');
    el.textContent = message;
    (document.fullscreenElement || document.body).append(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), isError ? 8000 : 5000);
  }

  const box = document.createElement('div');
  box.className = 'ytd-dl';

  async function download(format) {
    const id = videoId();
    if (!id || box.classList.contains('busy')) return;
    box.classList.add('busy');
    toast('Getting transcript…');
    try {
      const { track, sure, cues, title } = await getTranscript(id);
      const lang = track.languageCode;
      save(format === 'srt' ? toSrt(cues) : toTxt(cues, lang), fileName(title || id, format, ` [${lang}]`));
      toast(`Downloaded: ${trackName(track)}` + (sure ? '' : ' (YouTube did not confirm this is the original language)'));
    } catch (e) {
      toast(e.message, true);
    } finally {
      box.classList.remove('busy');
    }
  }

  function addButton(label, tip, format) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.title = tip;
    b.addEventListener('click', () => download(format));
    box.append(b);
  }
  addButton('⬇ Transcript', 'Download transcript as text (original language)', 'txt');
  addButton('SRT', 'Download subtitles with timings (original language)', 'srt');
  // Keep clicks and key presses on the button from pausing the video.
  for (const type of ['click', 'dblclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'keydown', 'keyup']) {
    box.addEventListener(type, (e) => e.stopPropagation());
  }

  // YouTube changes pages without reloading, so keep the button on the current player.
  function place() {
    placeBulk();
    const player = getPlayer();
    box.hidden = !videoId();
    box.classList.toggle('short', isShort());
    if (player && box.parentNode !== player) player.append(box);
  }
  document.addEventListener('yt-navigate-finish', place);
  setInterval(place, 1000);
})();
