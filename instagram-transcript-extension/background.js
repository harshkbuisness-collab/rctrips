// Opens the hidden page that converts speech to text.
let opening = null;
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message !== 'open-engine') return;
  opening ??= (async () => {
    if (!(await chrome.offscreen.hasDocument())) {
      await chrome.offscreen.createDocument({
        url: 'engine.html',
        reasons: ['WORKERS'],
        justification: 'Converts the speech in a Reel to text on this computer.',
      });
    }
  })().finally(() => { opening = null; });
  opening.then(() => reply({ ok: true }), (e) => reply({ error: e.message }));
  return true;
});
