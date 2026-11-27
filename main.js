// Homepage behaviour: render app cards, category filter, and the twinkling starfield.
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // --- App cards + filter ---------------------------------------------------
  const grid = document.getElementById('apps');
  const nav = document.querySelector('.filters');
  document.getElementById('count').textContent = APPS.length;
  document.getElementById('ver').textContent = SITE.version;

  const cats = ['All', ...new Set(APPS.map((a) => a.cat))];
  nav.innerHTML = cats.map((c) => `<button type="button" aria-pressed="false">${esc(c)}</button>`).join('');

  function render(cat) {
    grid.innerHTML = APPS.filter((a) => cat === 'All' || a.cat === cat).map((a) => `
      <article class="card" style="--c:${esc(a.color)}">
        <div class="top">
          <img src="icons/${esc(a.icon)}.svg" alt="" width="56" height="56" />
          <div><h2><a href="${appUrl(a)}">${esc(a.name)}</a></h2><span class="cat">${esc(a.cat)}</span></div>
        </div>
        <p class="tag">${esc(a.tagline)}</p>
        <p class="blurb">${esc(a.blurb)}</p>
        <div class="links"><span class="open" aria-hidden="true">Open app →</span><a href="${repoUrl(a)}">Source<span class="sr"> code for ${esc(a.name)}</span></a></div>
      </article>`).join('');
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === cat)));
  }
  nav.addEventListener('click', (e) => { if (e.target.matches('button')) render(e.target.textContent); });
  render('All');

  // --- Feedback: point bug / feature links at the chosen app's own repo ------
  const HOME = { id: 'lance6x5.github.io', name: 'Homepage / not sure' };
  const sel = document.getElementById('fb-app');
  sel.innerHTML = [HOME, ...APPS].map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('');
  function updateFeedback() {
    const repo = `https://github.com/${SITE.owner}/${sel.value}/issues/new`;
    const name = sel.options[sel.selectedIndex].text;
    const bug = document.getElementById('fb-bug'), feat = document.getElementById('fb-feature');
    bug.href = `${repo}?template=bug_report.yml&title=${encodeURIComponent('[Bug]: ')}`;
    feat.href = `${repo}?template=feature_request.yml&title=${encodeURIComponent('[Feature]: ')}`;
    bug.setAttribute('aria-label', `Report a bug in ${name} (opens GitHub)`);
    feat.setAttribute('aria-label', `Request a feature for ${name} (opens GitHub)`);
  }
  sel.addEventListener('change', updateFeedback);
  updateFeedback();

  // --- Starfield: twinkling stars with gentle scroll parallax ----------------
  const cv = document.getElementById('sky');
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [], W = 0, H = 0, scrollY0 = 0;

  function resize() {
    const dpr = devicePixelRatio || 1;
    W = cv.width = innerWidth * dpr;
    H = cv.height = innerHeight * dpr;
    const n = Math.min(320, Math.round((innerWidth * innerHeight) / 4500));
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.8 + 0.2, p: Math.random() * 6.28 }));
    if (reduce) draw(0);
  }
  function draw(t) {
    const dpr = devicePixelRatio || 1;
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = reduce ? 0.7 : 0.45 + 0.55 * Math.sin((t / 900) * s.z + s.p);
      let y = (s.y - scrollY0 * s.z * dpr * 0.3) % H;
      if (y < 0) y += H;
      ctx.fillStyle = `rgba(220,225,255,${a.toFixed(3)})`;
      ctx.fillRect(s.x, y, s.z * 2.2 * dpr / 1.5, s.z * 2.2 * dpr / 1.5);
    }
  }
  function loop(t) { draw(t); requestAnimationFrame(loop); }
  addEventListener('resize', resize);
  addEventListener('scroll', () => { scrollY0 = scrollY; if (reduce) draw(0); }, { passive: true });
  resize();
  if (!reduce) requestAnimationFrame(loop);
})();
