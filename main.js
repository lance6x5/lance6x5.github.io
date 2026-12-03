// Homepage behaviour: render app cards, category filter, and the twinkling starfield.
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // --- App cards + filter ---------------------------------------------------
  const grid = document.getElementById('apps');
  const nav = document.querySelector('.filters');
  document.getElementById('count').textContent = APPS.length;
  document.getElementById('ver').textContent = SITE.version;

  // Each app's current version, kept up to date by .github/workflows/versions.yml.
  let versions = {};
  let query = ''; // search text (set by live.js through window.Home)
  const matches = (a) => !query || query.split(/\s+/).every((t) =>
    `${a.name} ${a.tagline} ${a.blurb} ${a.cat} ${a.id}`.toLowerCase().includes(t));
  const verBadge = (a) => versions[a.id] ? `<span class="ver" title="${esc(a.name)} version ${esc(versions[a.id])}">v${esc(versions[a.id])}</span>` : '';

  const cats = ['All', ...new Set(APPS.map((a) => a.cat))];
  nav.innerHTML = cats.map((c) => `<button type="button" aria-pressed="false">${esc(c)}</button>`).join('');

  function render(cat) {
    if (query) cat = 'All'; // searching looks across every category
    const list = APPS.filter((a) => (cat === 'All' || a.cat === cat) && matches(a));
    grid.innerHTML = (list.length ? '' : emptyState()) + list.map((a) => `
      <article class="card" style="--c:${esc(a.color)}">
        <div class="top">
          <img src="icons/${esc(a.icon.includes('.') ? a.icon : a.icon + '.svg')}" alt="" width="56" height="56" />
          <div><h2><a href="${appUrl(a)}">${esc(a.name)}</a></h2><span class="cat">${esc(a.cat)}</span>${verBadge(a)}</div>
        </div>
        <p class="tag">${esc(a.tagline)}</p>
        <p class="blurb">${esc(a.blurb)}</p>
        <div class="links"><span class="open" aria-hidden="true">Open app →</span><a href="${repoUrl(a)}">Source<span class="sr"> code for ${esc(a.name)}</span></a></div>
      </article>`).join('') + feedbackCard();
    bindFeedback();
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === cat)));
  }
  function emptyState() {
    return `<div class="empty"><p>No app matches “${esc(query)}” yet.</p><a href="https://github.com/${SITE.owner}/lance6x5.github.io/issues/new?template=app_idea.yml" target="_blank" rel="noopener">💡 Suggest it as a new app</a></div>`;
  }

  // --- Feedback card: compact tile at the end of the grid ------------------
  // Bug / feature links point at the chosen app's own repo; idea + question go to this repo.
  const HOME = { id: 'lance6x5.github.io', name: 'Homepage / not sure' };
  const SITE_REPO = `https://github.com/${SITE.owner}/${HOME.id}`;
  let fbApp = HOME.id; // remembered across filter changes

  function feedbackCard() {
    const opts = [HOME, ...APPS].map((a) =>
      `<option value="${esc(a.id)}"${a.id === fbApp ? ' selected' : ''}>${esc(a.name)}</option>`).join('');
    return `
      <article class="card fb-card" id="feedback" style="--c:#5eead4" aria-labelledby="fb-h">
        <div class="top">
          <span class="fb-mark" aria-hidden="true">💬</span>
          <div><h2 id="fb-h">Feedback &amp; ideas</h2><span class="cat">Tell us</span></div>
        </div>
        <div class="fb-app"><label for="fb-app">App</label><select id="fb-app">${opts}</select></div>
        <div class="fb-links">
          <a id="fb-bug" target="_blank" rel="noopener">🐞 Bug</a>
          <a id="fb-feature" target="_blank" rel="noopener">✨ Feature</a>
          <a href="${SITE_REPO}/issues/new?template=app_idea.yml" target="_blank" rel="noopener" aria-label="Suggest a new app (opens GitHub)">💡 App idea</a>
          <a href="${SITE_REPO}/discussions/categories/q-a" target="_blank" rel="noopener" aria-label="Ask a question (opens GitHub)">❓ Question</a>
        </div>
        <p class="fb-note">Opens GitHub (free account needed). No personal data, please.</p>
      </article>`;
  }

  function bindFeedback() {
    const sel = document.getElementById('fb-app');
    const update = () => {
      fbApp = sel.value;
      const app = APPS.find((a) => a.id === fbApp);
      const here = !app || app.issuesHere;
      const repo = `https://github.com/${SITE.owner}/${here ? HOME.id : fbApp}/issues/new`;
      const name = sel.options[sel.selectedIndex].text;
      const prefix = app && app.issuesHere ? `${app.name}: ` : '';
      const bug = document.getElementById('fb-bug'), feat = document.getElementById('fb-feature');
      bug.href = `${repo}?template=bug_report.yml&title=${encodeURIComponent('[Bug]: ' + prefix)}`;
      feat.href = `${repo}?template=feature_request.yml&title=${encodeURIComponent('[Feature]: ' + prefix)}`;
      bug.setAttribute('aria-label', `Report a bug in ${name} (opens GitHub)`);
      feat.setAttribute('aria-label', `Request a feature for ${name} (opens GitHub)`);
    };
    sel.addEventListener('change', update);
    update();
  }

  nav.addEventListener('click', (e) => { if (e.target.matches('button')) render(e.target.textContent); });
  render('All');
  // Small API for live.js (search, quick jump, surprise me).
  const currentCat = () => (nav.querySelector('[aria-pressed="true"]') || {}).textContent || 'All';
  window.Home = {
    current: currentCat,
    go: (cat) => render(cat),
    setQuery(q) { query = String(q || '').trim().toLowerCase(); render(currentCat()); return APPS.filter(matches).length; },
  };
  fetch('versions.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((v) => {
    if (!v || !v.apps) return;
    versions = v.apps;
    const current = nav.querySelector('[aria-pressed="true"]');
    render(current ? current.textContent : 'All');
  }).catch(() => {});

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
