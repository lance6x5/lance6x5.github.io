// Anonymous visit counter for the homepage, via the open-source Abacus service
// (https://github.com/JasonLovesDoggo/abacus). Same rules as the apps:
// - the first page load in a browser session calls /hit (counts); later loads only /get (read);
// - nothing is counted on localhost or when Do Not Track / Global Privacy Control is on;
// - a plain GET with no cookies, no referrer and no page data; 4 s timeout; fails silently.
(() => {
  const BASE = 'https://abacus.jasoncameron.dev';
  const KEY = 'lance6x5.github.io/home';
  const FLAG = 'silverlight-home:visit-counted';
  const el = document.getElementById('visits');
  if (!el || typeof fetch !== 'function') return;
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;

  const optOut = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  let counted = false;
  try { counted = sessionStorage.getItem(FLAG) === '1'; } catch { /* storage blocked */ }
  const action = optOut || counted ? 'get' : 'hit';

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  fetch(`${BASE}/${action}/${KEY}`, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctrl.signal })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const n = Number(data && data.value);
      if (!Number.isFinite(n) || n < 0) return;
      if (action === 'hit') { try { sessionStorage.setItem(FLAG, '1'); } catch { /* ignore */ } }
      el.textContent = `${new Intl.NumberFormat().format(n)} ${n === 1 ? 'visit' : 'visits'}`;
      el.hidden = false;
    })
    .catch(() => {})
    .finally(() => clearTimeout(timer));
})();
