(() => {
  'use strict';
  const { ask, toast, saveFiles, saveMp3, explain, sleep } = TD;
  const pinId = () => location.pathname.match(/^\/pin\/(?:[^/]*--)?(\d+)/)?.[1];

  // ---------- Read the pin ----------

  function findPin(node, id) {
    if (!node || typeof node !== 'object') return null;
    if (String(node.id) === id && node.images) return node;
    for (const child of Object.values(node)) {
      const hit = findPin(child, id);
      if (hit) return hit;
    }
    return null;
  }

  async function getPin(id) {
    const query = new URLSearchParams({
      source_url: `/pin/${id}/`,
      data: JSON.stringify({ options: { id, field_set_key: 'unauth_react_main_pin' } }),
    });
    let status = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetch(`/resource/PinResource/get/?${query}`, {
        headers: { 'X-Pinterest-PWS-Handler': 'www/[username].js', 'X-Requested-With': 'XMLHttpRequest' },
      }).catch(() => null);
      const pin = res?.ok && (await res.json().catch(() => null))?.resource_response?.data;
      if (pin?.images || pin?.story_pin_data) return pin;
      status = res?.status || 'no answer';
      if (status !== 429) break;
      await sleep(4000);
    }
    // Backup: the data inside the pin's own page.
    const html = await fetch(`/pin/${id}/`).then((r) => r.text()).catch(() => '');
    for (const el of new DOMParser().parseFromString(html, 'text/html').querySelectorAll('script[type="application/json"]')) {
      try {
        const pin = findPin(JSON.parse(el.textContent), id);
        if (pin) return pin;
      } catch { /* other data */ }
    }
    throw new Error(`Pinterest did not give this pin's data (${status}). Refresh the page and try again.`);
  }

  const size = (x) => (x.width || 0) * (x.height || 0);
  const biggest = (list) => list.filter((x) => x?.url).sort((a, b) => size(b) - size(a))[0];

  function image(images) {
    const best = images && (images.orig || images.originals || biggest(Object.values(images)));
    return best?.url ? { url: best.url, kind: 'jpg' } : null;
  }
  function video(videos) {
    const list = Object.values(videos?.video_list || {}).filter((v) => v?.url);
    if (!list.length) return null;
    const mp4 = biggest(list.filter((v) => /\.mp4/.test(v.url)).sort((a, b) => /\/720p\//.test(b.url) - /\/720p\//.test(a.url)));
    return { url: mp4?.url || list[0].url, kind: 'mp4', stream: !mp4 };
  }

  function pinFiles(pin) {
    const pages = (pin.story_pin_data?.pages || []).map((page) => {
      const blocks = page.blocks || [];
      return blocks.map((b) => video(b.video)).find(Boolean) || video(page.video)
        || blocks.map((b) => image(b.image?.images)).find(Boolean) || image(page.image?.images);
    }).filter(Boolean);
    if (pages.length) return pages;
    const slots = (pin.carousel_data?.carousel_slots || []).map((s) => video(s.videos) || image(s.images)).filter(Boolean);
    if (slots.length) return slots;
    const one = video(pin.videos) || image(pin.images);
    return one ? [one] : [];
  }

  // Some videos are listed only as a stream; the same video usually exists as a normal file too.
  async function plainFile(file) {
    if (!file.stream) return file;
    for (const [folder, ending] of [['720p', '.mp4'], ['expMp4', '_t4.mp4'], ['expMp4', '_t3.mp4'], ['expMp4', '_t1.mp4']]) {
      const url = file.url.replace(/\/hls\//, `/${folder}/`).replace(/(_\w+)?\.m3u8.*$/, ending);
      if ((await ask({ type: 'exists', url })).yes) return { url, kind: 'mp4' };
    }
    throw new Error('This video is only available as a live stream, so it cannot be saved.');
  }

  // ---------- Buttons ----------

  const bar = document.createElement('div');
  bar.className = 'igt-bar';
  const [saveButton, mp3Button] = ['⬇ Download', 'MP3'].map((text) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    bar.append(b);
    return b;
  });
  let busy = false;

  async function run(mp3) {
    const id = pinId();
    if (busy || !id) return;
    busy = true;
    mp3Button.hidden = true;
    const show = (text) => { saveButton.textContent = text; };
    try {
      show('Getting pin…');
      const pin = await getPin(id);
      let files = pinFiles(pin);
      if (mp3) files = files.filter((f) => f.kind === 'mp4').slice(0, 1);
      if (!files.length) throw new Error(mp3 ? 'This pin is not a video, so there is no sound.' : 'Nothing to download was found on this pin.');
      files = await Promise.all(files.map(plainFile));
      const name = (pin.title || pin.grid_title || pin.closeup_description || pin.description || '').trim();
      const title = name ? `${[...name].slice(0, 70).join('')} - ${id}` : `Pinterest ${id}`;
      if (mp3) await saveMp3(files.map((f) => f.url), title, show);
      else await saveFiles(files, title, show);
      toast(mp3 ? 'Downloaded MP3' : files.length > 1 ? `Downloaded all ${files.length} pages of this pin` : 'Downloaded');
    } catch (e) {
      toast(explain(e), true);
    } finally {
      busy = false;
      show('⬇ Download');
      place();
    }
  }
  saveButton.addEventListener('click', () => run(false));
  mp3Button.addEventListener('click', () => run(true));

  function place() {
    bar.hidden = !busy && !pinId();
    if (!busy) mp3Button.hidden = !document.querySelector('video');
    if (!bar.isConnected) document.body.append(bar);
  }
  place();
  setInterval(place, 700);
})();
