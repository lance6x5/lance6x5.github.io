// Drives the loading intro (see intro.css): fills the progress bar while the page really loads,
// then opens the curtain. Click, tap or any key skips it. If anything goes wrong, a failsafe in
// index.html and intro.css clears it anyway.
(() => {
  const html = document.documentElement;
  const el = document.getElementById('intro');
  if (!el) return;
  if (!html.classList.contains('intro-lock')) { el.remove(); return; } // reduced motion or ?intro=off
  const bar = el.querySelector('.intro-bar i');
  const status = document.getElementById('intro-status');
  const MIN = 2100, MAX = 4500; // at least this long so it can be enjoyed; never longer than this
  const t0 = performance.now();
  let done = false, loaded = document.readyState === 'complete';
  addEventListener('load', () => { loaded = true; });

  const finish = () => {
    if (done) return;
    done = true;
    if (bar) bar.parentElement.style.setProperty('--p', '1');
    if (status && window.APPS) status.textContent = `${window.APPS.length} apps ready`;
    el.classList.add('out');
    html.classList.add('intro-reveal');
    // The hero text, count and cards start as the curtain parts.
    html.classList.remove('intro-lock');
    window.dispatchEvent(new Event('intro-done'));
    setTimeout(() => el.remove(), 1000);
    setTimeout(() => html.classList.remove('intro-reveal'), 2600);
  };
  const tick = (now) => {
    if (done) return;
    const el_ = now - t0;
    const p = Math.min(el_ / MIN, 1) * (loaded ? 1 : 0.92); // hold near the end until the page has really loaded
    if (bar) bar.parentElement.style.setProperty('--p', p.toFixed(3));
    if (status) status.textContent = p < 0.45 ? 'Warming up…' : p < 0.9 ? `Loading ${window.APPS ? window.APPS.length : ''} apps…`.replace('  ', ' ') : 'Almost there…';
    if ((el_ >= MIN && loaded) || el_ >= MAX) { finish(); return; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const skip = () => finish();
  el.addEventListener('pointerdown', skip);
  addEventListener('keydown', skip, { once: true });
})();
