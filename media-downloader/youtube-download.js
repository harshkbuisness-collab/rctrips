// Adds "Video" and "MP3" next to the transcript buttons. The YouTube helper on this computer does the download.
(() => {
  'use strict';
  const { ask, toast, explain, sleep } = TD;
  const videoId = () => location.pathname.match(/^\/(?:shorts|live)\/([\w-]{11})/)?.[1]
    || (location.pathname === '/watch' && new URLSearchParams(location.search).get('v')?.match(/^[\w-]{11}$/)?.[0]);
  const helper = (path, body) => ask({ type: 'helper', path, body });

  function makeButton(label, format, tip) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.title = tip;
    let job = null;
    button.addEventListener('click', async () => {
      if (job) { // a second click cancels
        job.cancelled = true;
        if (job.id) helper('cancel', { id: job.id }).catch(() => {});
        return;
      }
      const id = videoId();
      if (!id) return;
      const mine = job = {};
      button.textContent = `${label} …`;
      try {
        const { video } = await chrome.storage.local.get({ video: '1080' });
        mine.id = (await helper('start', { site: 'youtube', video: id, format, quality: video })).id;
        toast(`Downloading ${label === 'MP3' ? 'MP3' : 'video'}… click the button again to cancel.`);
        for (;;) {
          if (mine.cancelled) { await helper('cancel', { id: mine.id }); toast('Cancelled'); break; }
          const s = await helper('status', { id: mine.id });
          if (s.state === 'done') { toast(`Saved in Downloads: ${s.file}`); break; }
          if (s.state === 'failed') throw new Error(s.message);
          button.textContent = `${label} ${s.text}`;
          await sleep(700);
        }
      } catch (e) {
        toast(explain(e), true);
      } finally {
        job = null;
        button.textContent = label;
      }
    });
    return button;
  }
  const buttons = [
    makeButton('Video', 'mp4', 'Download this video'),
    makeButton('MP3', 'mp3', 'Download only the sound as MP3'),
  ];
  setInterval(() => {
    const box = document.querySelector('.ytd-dl:not(.ytd-dl-bulk)');
    if (box && buttons[0].parentNode !== box) box.append(...buttons);
  }, 700);
})();
