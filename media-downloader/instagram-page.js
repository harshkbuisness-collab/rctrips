// Runs in the page itself: hands the extension a copy of the Reel data Instagram loads for its own screen.
(() => {
  const pass = (url, text) => {
    if (/graphql|\/api\/v1\//.test(url) && typeof text === 'string' && text.includes('"code"')) {
      window.postMessage({ igtData: text }, location.origin);
    }
  };
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.addEventListener('load', () => {
      try {
        pass(String(url), this.responseType === 'json' ? JSON.stringify(this.response) : this.responseText);
      } catch { /* not text */ }
    });
    return open.call(this, method, url, ...rest);
  };
  const realFetch = window.fetch;
  window.fetch = function (...args) {
    const answer = realFetch.apply(this, args);
    answer.then((res) => {
      if (/graphql|\/api\/v1\//.test(res.url)) res.clone().text().then((t) => pass(res.url, t)).catch(() => {});
    }, () => {});
    return answer;
  };
})();
