(() => {
  'use strict';
  const { sleep, engine, toast, saveFiles, saveMp3, saveText, explain } = TD;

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

  // ds_user_id is Instagram's "somebody is logged in" cookie.
  function refused(details) {
    if (!/ds_user_id=\d/.test(document.cookie)) return new Error('You are not logged in to Instagram in this browser. Log in on instagram.com, refresh this page and try again.');
    return new Error(`Instagram did not give the data. Refresh the page, let the Reel play, then try again. Details: ${details}`);
  }

  // ---------- Data Instagram already loaded for its own page ----------

  const known = new Map(); // Reel code -> everything seen about it

  function learn(node) {
    if (!node || typeof node !== 'object') return;
    if (typeof node.code === 'string' && /^[\w-]{8,}$/.test(node.code)
      && ('video_versions' in node || 'play_count' in node || 'media_type' in node || 'caption' in node)) {
      const old = known.get(node.code) || {};
      const news = Object.fromEntries(Object.entries(node).filter(([, v]) => v !== null && !(Array.isArray(v) && !v.length)));
      known.set(node.code, { ...old, ...news });
    }
    for (const child of Object.values(node)) learn(child);
  }
  function learnText(text) {
    const clean = text.replace(/^for \(;;\);/, '');
    for (const part of [clean, ...clean.split('\n')]) {
      try { learn(JSON.parse(part)); if (part === clean) return; } catch { /* try line by line */ }
    }
  }
  function learnPage(doc) {
    for (const el of doc.querySelectorAll('script[type="application/json"]')) {
      if (el.textContent.includes('"code"')) learnText(el.textContent);
    }
  }
  addEventListener('message', (e) => {
    if (e.source === window && typeof e.data?.igtData === 'string') learnText(e.data.igtData);
  });
  // Every photo and video of a post, in order, in the best size.
  const largest = (list) => list.reduce((a, b) => ((b.width || 0) * (b.height || 0) > (a.width || 0) * (a.height || 0) ? b : a));
  function postFiles(media) {
    const parts = media?.carousel_media?.length ? media.carousel_media : [media];
    const files = parts.map((m) => {
      if (m?.video_versions?.length) return { url: largest(m.video_versions).url, kind: 'mp4' };
      if (m?.media_type === 2) return null; // a video whose link is not loaded yet
      const image = m?.image_versions2?.candidates;
      return image?.length ? { url: largest(image).url, kind: 'jpg' } : null;
    });
    const all = files.every(Boolean) && (media.media_type !== 8 || media.carousel_media?.length >= (media.carousel_media_count || 1));
    return all ? files : [];
  }
  const hasFiles = (m) => !!m && postFiles(m).length > 0;
  const hasVideo = (m) => [m, ...(m?.carousel_media || [])].some((x) => x?.video_versions?.length);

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
    if (!res.ok || !data || data.status === 'fail') throw refused(`${path.split('?')[0]} ${res.status} ${String(data?.message || 'no data').slice(0, 80)}`);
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

  // Three ways, easiest first: already on the page, Instagram's data request, the Reel's own page.
  async function getMedia(code, ready, fresh) {
    const problems = [];
    if (fresh) known.delete(code);
    else learnPage(document);
    if (!ready(known.get(code))) {
      try {
        const media = (await api(`media/${mediaId(code)}/info/`)).items?.[0];
        if (media) learn({ ...media, code });
        else problems.push('media/info empty');
      } catch (e) {
        if (e.limit) throw e;
        problems.push(e.message.split('Details: ')[1] || e.message);
      }
    }
    if (!ready(known.get(code))) {
      try {
        const res = await fetch(`/reel/${code}/`, { signal: AbortSignal.timeout(30000) });
        if (res.status === 429) throw Object.assign(new Error('Instagram says there were too many requests. Wait 30 minutes and try again.'), { limit: true });
        learnPage(new DOMParser().parseFromString(await res.text(), 'text/html'));
        if (!ready(known.get(code))) problems.push(`reel page ${res.status} without media`);
      } catch (e) {
        if (e.limit) throw e;
        problems.push(`reel page ${e.message}`);
      }
    }
    const media = known.get(code);
    if (ready(media)) return media;
    if (ready === hasVideo && media && postFiles(media).length) throw new Error('This post is not a video.');
    throw refused(problems.join('; '));
  }

  const getReel = async (code, fresh) => readMedia(await getMedia(code, hasVideo, fresh));

  async function profileId(username) {
    try {
      const id = (await api(`users/web_profile_info/?username=${encodeURIComponent(username)}`)).data?.user?.id;
      if (id) return id;
    } catch (e) {
      if (e.limit) throw e;
    }
    // Any Reel shown on the profile also names its owner.
    for (const a of [...document.querySelectorAll(`a[href*="/reel/"]`)].slice(0, 3)) {
      const code = a.pathname.match(/\/reel\/([\w-]{8,})/)?.[1];
      if (!code) continue;
      try {
        await getReel(code);
        const user = known.get(code)?.user;
        if (user?.username === username && (user.pk || user.id)) return String(user.pk || user.id);
      } catch (e) {
        if (e.limit) throw e;
      }
    }
    const html = await (await fetch(`/${username}/`)).text();
    const id = html.match(/"profile_id":"(\d+)"/)?.[1];
    if (!id) throw refused('profile number not found');
    return id;
  }

  // Backup: scroll the Reels tab like a person would and note every Reel that appears.
  async function listByScrolling(username, job) {
    const codes = new Set();
    if (!/\/reels\/?$/.test(location.pathname)) {
      document.querySelector(`a[href^="/${username}/reels"]`)?.click();
      await sleep(3000);
    }
    const start = location.pathname;
    let idle = 0;
    while (!job.stop && idle < 8 && location.pathname === start) {
      const before = codes.size, height = document.documentElement.scrollHeight;
      for (const a of document.querySelectorAll('a[href*="/reel/"]')) {
        const code = a.pathname.match(/\/reel\/([\w-]{8,})/)?.[1];
        if (code) codes.add(code);
      }
      job.show(`Finding Reels… ${codes.size}`);
      window.scrollBy(0, innerHeight * 1.5);
      await sleep(1000 + Math.random() * 500);
      idle = codes.size === before && document.documentElement.scrollHeight === height ? idle + 1 : 0;
    }
    const complete = idle >= 8;
    window.scrollTo(0, 0);
    learnPage(document);
    return { reels: [...codes].map((code) => readMedia({ ...known.get(code), code })), complete };
  }

  async function listReels(username, job) {
    let first;
    try {
      const list = await listByRequest(username, job);
      if (list.reels.length || job.stop) return list;
    } catch (e) {
      if (e.limit) throw e;
      first = e;
    }
    const list = await listByScrolling(username, job);
    if (!list.reels.length && first && !job.stop) throw first;
    return list;
  }

  async function listByRequest(username, job) {
    const id = await profileId(username);
    const found = new Map();
    let next = null, way = 'clips', complete = false;
    try {
      while (!job.stop) {
        let items, more, after;
        try {
          if (way === 'clips') {
            const d = await api('clips/user/', { target_user_id: id, page_size: '12', include_feed_video: 'true', ...(next && { max_id: next }) });
            if (!d.items) throw refused('clips/user empty');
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

  async function transcribe(reel, settings, show) {
    // Finished Reels are remembered, so a stopped run continues where it left off.
    const key = `t:${reel.code}:${settings.language}:${settings.quality}:${settings.device}`;
    const saved = (await chrome.storage.local.get(key))[key];
    if (saved) {
      for (const k of ['title', 'views']) reel[k] ||= saved[k] || '';
      return saved;
    }
    if (!reel.urls.length && !reel.silent) {
      const fresh = await getReel(reel.code);
      await sleep(1500 + Math.random() * 1500); // stay gentle on Instagram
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
      reel.urls = (await getReel(reel.code, true)).urls; // links expire after some hours: get a new one
      result = await engine({ urls: reel.urls, ...settings }, show);
    }
    await chrome.storage.local.set({ [key]: { ...result, title: reel.title, views: reel.views } });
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

  // ---------- Buttons ----------

  const bar = document.createElement('div');
  bar.className = 'igt-bar';
  const [mainButton, sideButton, saveButton, mp3Button] = ['', '', '', ''].map(() => {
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
    if (!document.body) return;
    const at = where();
    bar.hidden = !job && !at;
    if (!job && at) {
      label(mainButton, at.kind === 'reel' ? '⬇ Transcript' : '⬇ All Reels transcripts (1 file)');
      label(sideButton, at.kind === 'reel' ? 'SRT' : '');
      label(saveButton, at.kind === 'reel' ? (/\/p\//.test(location.pathname) ? 'Photos / Video' : 'Video') : '');
      label(mp3Button, at.kind === 'reel' ? 'MP3' : '');
    }
    if (!bar.isConnected) document.body.append(bar);
  }

  async function run(work, side) {
    if (job) return;
    let halt;
    const mine = job = { stop: false, show: (text) => label(mainButton, text), stopped: new Promise((r) => { halt = r; }) };
    mine.halt = () => { mine.stop = true; halt(null); };
    label(sideButton, side);
    label(saveButton, '');
    label(mp3Button, '');
    const warn = (e) => e.preventDefault(); // ask before closing the tab mid-way
    addEventListener('beforeunload', warn);
    try {
      await work(mine, await chrome.storage.local.get({ language: 'auto', quality: 'best', device: 'auto' }));
    } catch (e) {
      toast(explain(e), true);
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
    await saveText(format === 'srt' ? toSrt(result.cues) : block({ ...reel, language: result.language, text: toTxt(result.cues, result.language) }), name, format);
    toast(`Downloaded: ${languageName(result.language)}`);
  }, 'Cancel');

  const savePost = (code, mp3) => run(async (mine) => {
    mine.show('Getting post…');
    const media = await getMedia(code, mp3 ? hasVideo : hasFiles);
    const post = readMedia(media);
    const name = `${post.user ? `${post.user} - ` : ''}${post.title || code}`;
    if (mp3) {
      if (post.silent) throw new Error('This video has no sound.');
      const done = await Promise.race([saveMp3(post.urls, name, mine.show).then(() => true), mine.stopped]);
      if (done) toast('Downloaded MP3');
      return;
    }
    const files = postFiles(media);
    await saveFiles(files, name, mine.show);
    toast(files.length > 1 ? `Downloaded all ${files.length} photos and videos of this post` : 'Downloaded');
  }, '');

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
    await saveText(`${head}\r\n\r\n\r\n${done.map((r, i) => block(r, i + 1)).join('\r\n')}`, `${username} - All Reels transcripts`, 'txt');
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
  for (const [button, mp3] of [[saveButton, false], [mp3Button, true]]) {
    button.addEventListener('click', () => {
      const at = where();
      if (at?.kind === 'reel') savePost(at.code, mp3);
    });
  }
  // ---------- A button on every post in the home feed ----------

  function postCode(article) {
    const links = [...article.querySelectorAll('a[href]')];
    const code = (a) => a?.pathname.match(/^(?:\/[\w.]+)?\/(?:p|reel)\/([\w-]{8,})/)?.[1];
    return code(links.find((a) => a.querySelector('time') && code(a))) || code(links.find(code)); // the "6h" link names the post
  }
  function placeFeed() {
    for (const article of document.querySelectorAll('article')) {
      const old = article.querySelector(':scope > .igt-feed');
      if (where() || !postCode(article)) { old?.remove(); continue; }
      if (old) continue;
      if (getComputedStyle(article).position === 'static') article.style.position = 'relative';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'igt-feed';
      button.textContent = '⬇ Download';
      button.title = 'Download every photo and video of this post';
      button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const code = postCode(article);
        if (job) toast('Please wait until the current download is finished.');
        else if (code) savePost(code, false);
      });
      article.append(button);
    }
  }

  place();
  setInterval(() => { place(); placeFeed(); }, 700); // Instagram changes pages without reloading
})();
