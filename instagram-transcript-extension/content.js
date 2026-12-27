(() => {
  'use strict';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- What is on screen ----------

  const NOT_PROFILES = new Set(['explore', 'reel', 'reels', 'p', 'tv', 'direct', 'accounts', 'stories', 'about', 'legal',
    'developer', 'web', 'api', 'graphql', 'emails', 'session', 'challenge', 'your_activity', 'archive', 'notifications', 'privacy', 'create', 'popular']);

  function where() {
    const reel = location.pathname.match(/^(?:\/[\w.]+)?\/(?:reel|reels|p|tv)\/([\w-]{5,})\/?/);
    if (reel && reel[1] !== 'audio') return { kind: 'reel', code: reel[1] };
    const profile = location.pathname.match(/^\/([\w.]+)(?:\/reels)?\/?$/);
    if (profile && !NOT_PROFILES.has(profile[1])) return { kind: 'profile', username: profile[1] };
    return null;
  }

  // ---------- Ask Instagram, the same way its own website does ----------

  const LOGIN = 'Instagram did not give the data. Make sure you are logged in to Instagram in this browser, refresh the page and try again.';

  async function api(path, form) {
    const res = await fetch(`https://www.instagram.com/api/v1/${path}`, {
      method: form ? 'POST' : 'GET',
      headers: {
        'X-IG-App-ID': '936619743392459', // Instagram's own public website id
        'X-CSRFToken': document.cookie.match(/csrftoken=([^;]+)/)?.[1] || '',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: form && new URLSearchParams(form),
      signal: AbortSignal.timeout(30000),
    });
    if (res.status === 429) throw Object.assign(new Error('Instagram says there were too many requests. Wait 30 minutes and try again.'), { limit: true });
    const data = await res.json().catch(() => null);
    if (/feedback_required|checkpoint_required|challenge_required/.test(data?.message)) {
      throw Object.assign(new Error('Instagram paused your account\'s requests. Stop using the tool for today and check Instagram for a message.'), { limit: true });
    }
    if (!res.ok || !data) throw new Error(LOGIN);
    return data;
  }

  // Sound-only file first (small), full video as the backup.
  function soundUrls(media) {
    const urls = [];
    if (media.video_dash_manifest) {
      const xml = new DOMParser().parseFromString(media.video_dash_manifest, 'text/xml');
      for (const r of xml.getElementsByTagName('Representation')) {
        const codec = r.getAttribute('codecs') || '';
        const url = r.getElementsByTagName('BaseURL')[0]?.textContent.trim();
        if (/^mp4a\.40\.(2|5|29)$/.test(codec) && url) urls.push(url);
      }
      urls.splice(1);
    }
    const video = media.video_versions?.at(-1)?.url;
    if (video) urls.push(video);
    return urls;
  }

  function readMedia(media) {
    const source = [media, ...(media.carousel_media || [])].find((m) => m.video_versions?.length) || media;
    const caption = (media.caption?.text || '').trim();
    const views = media.play_count ?? media.ig_play_count ?? media.view_count;
    return {
      code: media.code,
      user: media.user?.username || media.owner?.username || '',
      title: caption.split('\n').map((l) => l.trim()).find(Boolean) || '',
      views: views != null ? Number(views).toLocaleString('en-US') : '',
      silent: source.has_audio === false,
      urls: soundUrls(source),
    };
  }

  function mediaId(code) {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let id = 0n;
    for (const c of code.slice(0, 11)) id = id * 64n + BigInt(letters.indexOf(c));
    return id.toString();
  }

  async function getReel(code) {
    const media = (await api(`media/${mediaId(code)}/info/`)).items?.[0];
    if (!media) throw new Error(LOGIN);
    return readMedia({ ...media, code });
  }

  async function profileId(username) {
    try {
      const id = (await api(`users/web_profile_info/?username=${encodeURIComponent(username)}`)).data?.user?.id;
      if (id) return id;
    } catch (e) {
      if (e.limit) throw e;
    }
    const html = await (await fetch(`/${username}/`)).text();
    const id = html.match(/"profile_id":"(\d+)"/)?.[1];
    if (!id) throw new Error(LOGIN);
    return id;
  }

  async function listReels(username, job) {
    const id = await profileId(username);
    const found = new Map();
    let next = null, way = 'clips', complete = false;
    try {
      while (!job.stop) {
        let items, more, after;
        try {
          if (way === 'clips') {
            const d = await api('clips/user/', { target_user_id: id, page_size: '12', include_feed_video: 'true', ...(next && { max_id: next }) });
            if (!d.items) throw new Error(LOGIN);
            items = d.items.map((i) => i.media);
            more = d.paging_info?.more_available;
            after = d.paging_info?.max_id;
          } else {
            const d = await api(`feed/user/${id}/?count=33${next ? `&max_id=${encodeURIComponent(next)}` : ''}`);
            items = (d.items || []).filter((m) => m.media_type === 2);
            more = d.more_available;
            after = d.next_max_id;
          }
        } catch (e) {
          if (e.limit || way !== 'clips' || found.size) throw e;
          way = 'feed'; // the Reels list did not answer: use the posts list
          continue;
        }
        for (const m of items) if (m?.code && !found.has(m.code)) found.set(m.code, readMedia(m));
        job.show(`Finding Reels… ${found.size}`);
        if (!more || !after || after === next) { complete = true; break; }
        next = after;
        await sleep(1500 + Math.random() * 1500); // slow on purpose, to keep your account safe
      }
    } catch (e) {
      if (!found.size) throw e;
      job.problem = e.message;
    }
    return { reels: [...found.values()], complete };
  }

  // ---------- Speech to text (in the extension's hidden page) ----------

  let port = null, jobs = 0;
  const waiting = new Map();

  async function engine(request, show) {
    if (!port) {
      const reply = await chrome.runtime.sendMessage('open-engine');
      if (reply?.error) throw new Error(reply.error);
      for (let i = 0; !port; i++) { // the hidden page needs a moment to start
        const p = chrome.runtime.connect({ name: 'engine' });
        const alive = await Promise.race([new Promise((r) => p.onDisconnect.addListener(() => r(false))), sleep(400).then(() => true)]);
        if (alive) port = p;
        else if (i > 25) throw new Error('The speech engine did not start. Reload the extension and refresh this page.');
        else await sleep(300);
      }
      port.onMessage.addListener((m) => {
        const w = waiting.get(m.id);
        if (!w) return;
        if (m.say) return w.show(m.say);
        waiting.delete(m.id);
        if (m.error) w.reject(Object.assign(new Error(m.error), { code: m.code }));
        else w.resolve(m.result);
      });
      port.onDisconnect.addListener(() => {
        port = null;
        for (const w of waiting.values()) w.reject(new Error('The speech engine stopped. Refresh the page and try again.'));
        waiting.clear();
      });
    }
    const id = ++jobs;
    return new Promise((resolve, reject) => {
      waiting.set(id, { resolve, reject, show });
      port.postMessage({ id, ...request });
    });
  }

  async function transcribe(reel, settings, show) {
    // Finished Reels are remembered, so a stopped run continues where it left off.
    const key = `t:${reel.code}:${settings.language}:${settings.quality}:${settings.device}`;
    const saved = (await chrome.storage.local.get(key))[key];
    if (saved) return saved;
    if (!reel.urls.length && !reel.silent) {
      const fresh = await getReel(reel.code);
      for (const k of ['title', 'views', 'user']) reel[k] ||= fresh[k];
      Object.assign(reel, { urls: fresh.urls, silent: fresh.silent });
      if (!reel.urls.length) throw new Error('This post is not a video.');
    }
    if (reel.silent) return { cues: [], language: '' };
    let result;
    try {
      result = await engine({ urls: reel.urls, ...settings }, show);
    } catch (e) {
      if (e.code !== 'download') throw e;
      reel.urls = (await getReel(reel.code)).urls; // links expire after some hours: get a new one
      result = await engine({ urls: reel.urls, ...settings }, show);
    }
    await chrome.storage.local.set({ [key]: result });
    return result;
  }

  // ---------- Files ----------

  const languageName = (code) => {
    try { return new Intl.DisplayNames(['en'], { type: 'language' }).of(code); } catch { return code; }
  };

  function toTxt(cues, lang) {
    const gap = ['ja', 'zh', 'yue', 'th', 'lo', 'km', 'my'].includes(lang) ? '' : ' ';
    const paragraphs = [''];
    for (const c of cues) {
      const now = paragraphs.at(-1);
      if (now.length > 900 || (now.length > 400 && /[.!?।。！？]$/.test(now))) paragraphs.push(c.text);
      else paragraphs[paragraphs.length - 1] = now + (now ? gap : '') + c.text;
    }
    return paragraphs.join('\r\n\r\n');
  }

  function toSrt(cues) {
    const time = (ms) => new Date(ms).toISOString().slice(11, 23).replace('.', ',');
    return cues.map((c, i) => `${i + 1}\r\n${time(c.start)} --> ${time(c.end)}\r\n${c.text}\r\n`).join('\r\n');
  }

  const LINE = '='.repeat(70);
  const block = (r, number) => [
    LINE, `${number ? `${number}. ` : ''}${r.title || '(no caption)'}`, `Views: ${r.views || 'unknown'}`,
    `Link: https://www.instagram.com/reel/${r.code}/`, ...(r.language ? [`Language: ${languageName(r.language)}`] : []), LINE, '',
    r.error ? `[Transcript could not be made: ${r.error}]` : r.text || '[No speech in this Reel]', '', '',
  ].join('\r\n');

  function save(text, title, extension) {
    const safe = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }));
    a.download = `${[...safe].slice(0, 90).join('').trim()}.${extension}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  // ---------- Buttons ----------

  let toastTimer;
  function toast(message, isError) {
    document.querySelector('.igt-toast')?.remove();
    const el = document.createElement('div');
    el.className = 'igt-toast' + (isError ? ' error' : '');
    el.setAttribute('role', 'status');
    el.textContent = message;
    document.body.append(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), isError ? 12000 : 6000);
  }

  const bar = document.createElement('div');
  bar.className = 'igt-bar';
  const [mainButton, sideButton] = ['', ''].map(() => {
    const b = document.createElement('button');
    b.type = 'button';
    bar.append(b);
    return b;
  });
  const label = (button, text) => {
    if (button.textContent !== text) button.textContent = text;
    button.hidden = !text;
  };
  let job = null;

  function place() {
    const at = where();
    bar.hidden = !job && !at;
    if (!job && at) {
      label(mainButton, at.kind === 'reel' ? '⬇ Transcript' : '⬇ All Reels transcripts (1 file)');
      label(sideButton, at.kind === 'reel' ? 'SRT' : '');
    }
    if (!bar.isConnected) document.body.append(bar);
  }

  async function run(work, side) {
    if (job) return;
    let halt;
    const mine = job = { stop: false, show: (text) => label(mainButton, text), stopped: new Promise((r) => { halt = r; }) };
    mine.halt = () => { mine.stop = true; halt(null); };
    label(sideButton, side);
    const warn = (e) => e.preventDefault(); // ask before closing the tab mid-way
    addEventListener('beforeunload', warn);
    try {
      await work(mine, await chrome.storage.local.get({ language: 'auto', quality: 'best', device: 'auto' }));
    } catch (e) {
      toast(/context invalidated/i.test(e.message) || !chrome.runtime?.id ? 'The extension was updated. Refresh this page.' : e.message, true);
    } finally {
      removeEventListener('beforeunload', warn);
      job = null;
      place();
    }
  }

  const downloadOne = (code, format) => run(async (mine, settings) => {
    mine.show('Getting Reel…');
    const reel = await getReel(code);
    if (!reel.urls.length) throw new Error('This post is not a video.');
    const result = await Promise.race([transcribe(reel, settings, mine.show), mine.stopped]);
    if (!result) return;
    if (!result.cues.length) throw new Error('No speech was found in this Reel, only music or silence.');
    const name = `${reel.user ? `${reel.user} - ` : ''}${reel.title || code} [${result.language}]`;
    save(format === 'srt' ? toSrt(result.cues) : block({ ...reel, language: result.language, text: toTxt(result.cues, result.language) }), name, format);
    toast(`Downloaded: ${languageName(result.language)}`);
  }, 'Cancel');

  const downloadAll = (username) => run(async (mine, settings) => {
    mine.show('Finding Reels…');
    const { reels, complete } = await listReels(username, mine);
    if (!reels.length) throw new Error(mine.stop ? 'Stopped.' : 'No Reels were found on this profile.');
    const done = [];
    let failedInRow = 0;
    for (const reel of reels) {
      const place = `${done.length + 1} / ${reels.length}`;
      if (mine.stop) break;
      mine.show(place);
      try {
        const result = await Promise.race([
          transcribe(reel, settings, (text) => mine.show(text === 'Listening…' ? place : `${place} · ${text}`)), mine.stopped]);
        if (!result) break;
        done.push({ ...reel, language: result.language, text: toTxt(result.cues, result.language) });
        failedInRow = 0;
      } catch (e) {
        done.push({ ...reel, error: e.message });
        if (e.limit || ++failedInRow >= 5) { mine.problem = e.message; break; }
      }
    }
    const good = done.filter((r) => r.text).length;
    if (!good && mine.problem) throw new Error(mine.problem);
    const notes = [
      mine.stop && 'Stopped by you before the end. Run it again to continue; finished Reels are remembered.',
      mine.problem && `Stopped early: ${mine.problem}`,
      !complete && !mine.stop && 'Some Reels may be missing from the list.',
    ].filter(Boolean).join(' ');
    const failed = done.filter((r) => r.error).length;
    const head = [
      `Instagram: @${username}`, `Link: https://www.instagram.com/${username}/reels/`,
      `Date: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`,
      `Reels: ${done.length} of ${reels.length} (${good} with transcript, ${done.length - good - failed} without speech, ${failed} failed)`,
      ...(notes ? [`NOTE: ${notes}`] : []),
    ].join('\r\n');
    save(`${head}\r\n\r\n\r\n${done.map((r, i) => block(r, i + 1)).join('\r\n')}`, `${username} - All Reels transcripts`, 'txt');
    toast(`Downloaded ${good} transcripts from ${done.length} Reels. ${notes}`, !!mine.problem);
  }, 'Stop & save');

  mainButton.addEventListener('click', () => {
    const at = where();
    if (!job && at) at.kind === 'reel' ? downloadOne(at.code, 'txt') : downloadAll(at.username);
  });
  sideButton.addEventListener('click', () => {
    if (job) { job.show('Stopping…'); job.halt(); return; }
    const at = where();
    if (at?.kind === 'reel') downloadOne(at.code, 'srt');
  });
  place();
  setInterval(place, 700); // Instagram changes pages without reloading
})();
