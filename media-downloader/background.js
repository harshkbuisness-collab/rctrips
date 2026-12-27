// Opens the hidden page (speech to text, MP3), saves files and talks to the YouTube helper on this computer.
const HELPER = 'http://127.0.0.1:47615/';
let opening = null;

function openEngine() {
  opening ??= (async () => {
    if (!(await chrome.offscreen.hasDocument())) {
      await chrome.offscreen.createDocument({
        url: 'engine.html',
        reasons: ['WORKERS', 'BLOBS'],
        justification: 'Converts the sound of a video to text or MP3 on this computer.',
      });
    }
  })().finally(() => { opening = null; });
  return opening;
}

async function save({ url, name }) {
  let id;
  try {
    id = await chrome.downloads.download({ url, filename: name, conflictAction: 'uniquify' });
  } catch (e) {
    if (!/filename/i.test(e.message)) throw e;
    id = await chrome.downloads.download({ url, filename: `download.${name.split('.').pop()}`, conflictAction: 'uniquify' });
  }
  // Report files that are refused straight away (expired link and so on).
  for (let i = 0; i < 40; i++) {
    const [item] = await chrome.downloads.search({ id });
    if (item?.state === 'complete' || item?.bytesReceived > 0) return {};
    if (item?.state === 'interrupted') {
      if (item.error === 'USER_CANCELED') return {};
      throw new Error(`The file could not be downloaded (${item.error}). Refresh the page and try again.`);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return {};
}

async function helper({ path, body }) {
  let res;
  try {
    res = await fetch(HELPER + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Media-Helper': '1' }, body: JSON.stringify(body || {}),
    });
  } catch {
    throw Object.assign(new Error('The YouTube helper is not running. Open the extension\'s "helper" folder, double-click install.bat, and try again.'), { code: 'no-helper' });
  }
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

const actions = {
  save,
  helper,
  exists: async ({ url }) => ({ yes: (await fetch(url, { method: 'HEAD' }).catch(() => null))?.ok || false }),
};

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  const work = message === 'open-engine' ? openEngine() : actions[message?.type]?.(message);
  if (!work) return;
  work.then((r) => reply({ ok: true, ...r }), (e) => reply({ error: e.message, code: e.code }));
  return true;
});
