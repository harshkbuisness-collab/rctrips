const defaults = { language: 'auto', quality: 'best', device: 'auto', video: '1080' };
chrome.storage.local.get(defaults).then((saved) => {
  for (const key of Object.keys(defaults)) {
    const field = document.getElementById(key);
    field.value = saved[key];
    field.addEventListener('change', () => chrome.storage.local.set({ [key]: field.value }));
  }
});

chrome.runtime.sendMessage({ type: 'helper', path: 'ping' }).then((r) => {
  document.getElementById('helper').textContent = r?.ok ? '✓ YouTube helper is running.'
    : '✗ YouTube helper is not running. Open the "helper" folder and double-click install.bat.';
});
