const defaults = { language: 'auto', quality: 'best', device: 'auto' };
chrome.storage.local.get(defaults).then((saved) => {
  for (const key of Object.keys(defaults)) {
    const field = document.getElementById(key);
    field.value = saved[key];
    field.addEventListener('change', () => chrome.storage.local.set({ [key]: field.value }));
  }
});
