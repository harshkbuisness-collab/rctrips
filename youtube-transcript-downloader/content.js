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

  function save(text, name) {
    // The leading BOM makes Hindi and other scripts open correctly in Windows apps.
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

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
      const safeTitle = (title || id).replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
      const name = `${[...safeTitle].slice(0, 100).join('').trim()} [${lang}].${format}`;
      save(format === 'srt' ? toSrt(cues) : toTxt(cues, lang), name);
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
    const player = getPlayer();
    box.hidden = !videoId();
    box.classList.toggle('short', isShort());
    if (player && box.parentNode !== player) player.append(box);
  }
  document.addEventListener('yt-navigate-finish', place);
  setInterval(place, 1000);
})();
