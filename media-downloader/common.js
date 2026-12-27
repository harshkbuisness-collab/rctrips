// Shared by the Instagram, Pinterest and YouTube download buttons.
const TD = (() => {
  'use strict';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- Hidden page: speech to text and MP3 ----------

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

  // ---------- Messages on screen ----------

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

  // ---------- Saving files through Chrome's own downloader ----------

  const cleanName = (text, length = 90) => {
    const safe = text.replace(/[\\/:*?"<>|~%\u0000-\u001f\u200b-\u200f\u202a-\u202e\ufeff]/g, ' ').replace(/\s+/g, ' ').trim();
    return [...safe].slice(0, length).join('').replace(/^[. ]+|[. ]+$/g, '');
  };
  const extension = (url, fallback) => new URL(url).pathname.match(/\.(jpe?g|png|webp|gif|heic|mp4)$/i)?.[1].toLowerCase() || fallback;

  async function ask(message) {
    const reply = await chrome.runtime.sendMessage(message);
    if (!reply || reply.error) throw Object.assign(new Error(reply?.error || 'The extension did not answer. Refresh this page.'), { code: reply?.code });
    return reply;
  }

  // files: [{ url, kind: 'mp4' | 'jpg' }]; several files are numbered.
  async function saveFiles(files, title, show) {
    const name = cleanName(title) || 'download';
    for (const [i, file] of files.entries()) {
      show?.(files.length > 1 ? `Saving ${i + 1} / ${files.length}` : 'Saving…');
      const number = files.length > 1 ? ` - ${String(i + 1).padStart(2, '0')}` : '';
      await ask({ type: 'save', url: file.url, name: `${name}${number}.${extension(file.url, file.kind)}` });
    }
  }

  async function saveMp3(urls, title, show) {
    show?.('Making MP3…');
    const { blob } = await engine({ kind: 'mp3', urls }, (text) => show?.(text));
    await ask({ type: 'save', url: blob, name: `${cleanName(title) || 'audio'}.mp3` });
  }

  async function saveText(text, title, ending) {
    const { blob } = await engine({ kind: 'text', text }, () => {});
    await ask({ type: 'save', url: blob, name: `${cleanName(title) || 'transcript'}.${ending}` });
  }

  const explain = (e) => (!globalThis.chrome?.runtime?.id || /context invalidated/i.test(e.message)
    ? 'The extension was updated. Refresh this page.' : e.message);

  return { sleep, engine, toast, ask, saveFiles, saveMp3, saveText, explain };
})();
