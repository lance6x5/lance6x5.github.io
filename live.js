// Interactive layer for the homepage: search, quick-jump palette (Ctrl/Cmd+K), "Surprise me",
// a scrolling strip of app icons, a glow that takes the hovered card's colour, scroll progress,
// back-to-top and animated stats. Everything useful works without motion; the decorative parts
// respect prefers-reduced-motion. If this file fails, the page still works.
(() => {
  if (!window.Home || !window.APPS) return;
  const APPS = window.APPS;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = (a) => `icons/${a.icon.includes('.') ? a.icon : a.icon + '.svg'}`;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const mod = isMac ? '⌘' : 'Ctrl';
  const nav = $('.filters');
  const grid = $('#apps');
  const typing = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  const showAll = () => grid.querySelectorAll('.card').forEach((c) => c.classList.add('fx-in')); // skip the entrance on re-render

  // ---- Scrolling strip of app icons --------------------------------------------
  const marquee = document.createElement('div');
  marquee.className = 'marquee';
  marquee.setAttribute('aria-hidden', 'true'); // decorative: the cards and quick jump are the accessible routes
  const chips = APPS.map((a) => `<a href="${appUrl(a)}" tabindex="-1" title="${esc(a.name)}" style="--c:${esc(a.color)}"><img src="${src(a)}" alt="" width="36" height="36"><span>${esc(a.name)}</span></a>`).join('');
  marquee.innerHTML = `<div class="track" style="--n:${APPS.length}">${chips}${reduce ? '' : chips}</div>`;
  $('header').after(marquee);

  // ---- Toolbar: search, surprise me, quick jump ---------------------------------
  const bar = document.createElement('div');
  bar.className = 'toolbar';
  bar.setAttribute('role', 'search');
  bar.innerHTML = `
    <label class="sr" for="q">Search apps</label>
    <div class="search">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10.5 18a7.5 7.5 0 1 1 5.3-2.2L21 21"/></svg>
      <input id="q" type="search" placeholder="Search ${APPS.length} apps…" autocomplete="off" enterkeyhint="search" spellcheck="false" />
      <kbd aria-hidden="true">/</kbd>
    </div>
    <button id="surprise" class="tb-btn" type="button">🎲 Surprise me</button>
    <button id="jump" class="tb-btn" type="button" aria-haspopup="dialog">⚡ Quick jump <kbd aria-hidden="true">${mod} K</kbd></button>
    <p id="results" class="sr" role="status" aria-live="polite"></p>`;
  nav.before(bar);
  const q = $('#q', bar);
  const results = $('#results', bar);

  let timer;
  const applySearch = () => {
    const n = window.Home.setQuery(q.value);
    showAll();
    results.textContent = q.value.trim() ? `${n} app${n === 1 ? '' : 's'} match` : '';
  };
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(applySearch, 70); });
  q.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (q.value) { q.value = ''; applySearch(); } else q.blur();
  });
  const initial = new URLSearchParams(location.search).get('q');
  if (initial) { q.value = initial; applySearch(); }

  // ---- Surprise me: a quick slot-machine shuffle, then the winner ----------------
  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  document.body.append(toastEl);
  let toastTimer;
  const toast = (html) => {
    toastEl.innerHTML = `${html}<button type="button" class="toast-x" aria-label="Dismiss">×</button>`;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 9000);
  };
  toastEl.addEventListener('click', (e) => { if (e.target.closest('.toast-x')) toastEl.classList.remove('show'); });

  let last = '';
  const cardFor = (a) => [...grid.querySelectorAll('.card')].find((c) => (c.querySelector('h2 a') || {}).getAttribute?.('href') === appUrl(a));
  $('#surprise', bar).addEventListener('click', () => {
    let pick;
    do { pick = APPS[Math.floor(Math.random() * APPS.length)]; } while (APPS.length > 1 && pick.id === last);
    last = pick.id;
    q.value = ''; window.Home.setQuery('');
    if (window.Home.current() !== 'All') window.Home.go('All');
    showAll();
    const win = cardFor(pick);
    if (!win) return;
    win.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    const finish = () => {
      grid.querySelectorAll('.live-spot').forEach((c) => c.classList.remove('live-spot'));
      win.classList.add('live-spot');
      setTimeout(() => win.classList.remove('live-spot'), 2800);
      toast(`<span>🎲 <strong>${esc(pick.name)}</strong>: ${esc(pick.tagline)}</span> <a href="${appUrl(pick)}">Open →</a>`);
    };
    if (reduce) { finish(); return; }
    const cards = [...grid.querySelectorAll('.card:not(.fb-card)')];
    let step = 0;
    const spin = () => {
      grid.querySelectorAll('.live-spot').forEach((c) => c.classList.remove('live-spot'));
      if (step++ >= 11) { finish(); return; }
      cards[Math.floor(Math.random() * cards.length)].classList.add('live-spot');
      setTimeout(spin, 60 + step * 22);
    };
    setTimeout(spin, 350);
  });

  // ---- Quick jump palette (Ctrl/Cmd + K) -----------------------------------------
  let pal = null, palFocus = null;
  const score = (a, terms) => {
    const name = a.name.toLowerCase(), hay = `${a.name} ${a.tagline} ${a.blurb} ${a.cat} ${a.id}`.toLowerCase();
    let s = 0;
    for (const t of terms) {
      if (!hay.includes(t)) return -1;
      s += name.startsWith(t) ? 30 : name.includes(t) ? 20 : a.cat.toLowerCase().includes(t) ? 8 : 4;
    }
    return s;
  };
  const closePalette = () => {
    if (!pal) return;
    pal.root.remove(); pal = null;
    document.body.classList.remove('pal-open');
    if (palFocus && palFocus.focus) palFocus.focus();
  };
  const openPalette = () => {
    if (pal) { pal.input.focus(); return; }
    palFocus = document.activeElement;
    const root = document.createElement('div');
    root.className = 'pal-back';
    root.innerHTML = `
      <div class="pal" role="dialog" aria-modal="true" aria-label="Jump to an app">
        <input class="pal-input" type="text" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" placeholder="Jump to an app…" autocomplete="off" spellcheck="false" />
        <ul id="pal-list" role="listbox" aria-label="Apps"></ul>
        <p class="pal-foot"><span>↑ ↓ move</span><span>Enter open</span><span>${mod} Enter new tab</span><span>Esc close</span></p>
      </div>`;
    document.body.append(root);
    document.body.classList.add('pal-open');
    const input = $('.pal-input', root), list = $('#pal-list', root);
    let items = [], sel = 0;
    const draw = () => {
      const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      items = APPS.map((a, i) => ({ a, s: terms.length ? score(a, terms) : 0, i })).filter((x) => x.s >= 0)
        .sort((x, y) => y.s - x.s || (terms.length ? x.i - y.i : x.a.name.localeCompare(y.a.name)));
      sel = Math.min(sel, Math.max(0, items.length - 1));
      list.innerHTML = items.length ? items.map(({ a }, k) => `
        <li id="pal-o${k}" role="option" aria-selected="${k === sel}" data-k="${k}" style="--c:${esc(a.color)}">
          <img src="${src(a)}" alt="" width="34" height="34">
          <span class="pal-t"><strong>${esc(a.name)}</strong><small>${esc(a.tagline)}</small></span>
          <span class="pal-c">${esc(a.cat)}</span>
        </li>`).join('') : '<li class="pal-none" role="presentation">No app matches. Try another word.</li>';
      input.setAttribute('aria-activedescendant', items.length ? `pal-o${sel}` : '');
    };
    const mark = () => {
      list.querySelectorAll('[role="option"]').forEach((li, k) => li.setAttribute('aria-selected', String(k === sel)));
      input.setAttribute('aria-activedescendant', `pal-o${sel}`);
      const li = list.querySelector(`#pal-o${sel}`); if (li) li.scrollIntoView({ block: 'nearest' });
    };
    const go = (k, newTab) => {
      const it = items[k]; if (!it) return;
      if (newTab) window.open(appUrl(it.a), '_blank', 'noopener'); else location.href = appUrl(it.a);
    };
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(sel, e.ctrlKey || e.metaKey || e.shiftKey); }
      else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
      else if (e.key === 'Tab') e.preventDefault(); // keep focus in the dialog
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('[data-k]'); if (li) go(Number(li.dataset.k), e.ctrlKey || e.metaKey); });
    list.addEventListener('pointermove', (e) => { const li = e.target.closest('[data-k]'); if (li && Number(li.dataset.k) !== sel) { sel = Number(li.dataset.k); mark(); } });
    root.addEventListener('pointerdown', (e) => { if (e.target === root) closePalette(); });
    pal = { root, input };
    draw();
    input.focus();
  };
  $('#jump', bar).addEventListener('click', openPalette);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal ? closePalette() : openPalette(); return; }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e.target) && !pal) { e.preventDefault(); q.focus(); q.select(); }
  });

  // ---- Glow that takes the hovered card's colour ------------------------------------
  if (fine && !reduce) {
    const glow = document.createElement('div');
    glow.className = 'live-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.prepend(glow);
    grid.addEventListener('pointerover', (e) => {
      const c = e.target.closest('.card'); if (!c) return;
      const r = c.getBoundingClientRect();
      glow.style.setProperty('--gc', (c.style.getPropertyValue('--c') || '#6d5dfc').trim());
      glow.style.transform = `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px) translate(-50%, -50%)`;
      glow.classList.add('on');
    });
    grid.addEventListener('pointerout', (e) => {
      if (!e.relatedTarget || !(e.relatedTarget.closest && e.relatedTarget.closest('.card'))) glow.classList.remove('on');
    });
    addEventListener('scroll', () => glow.classList.remove('on'), { passive: true });
  }

  // ---- Scroll progress bar + back to top ------------------------------------------------
  const prog = document.createElement('div');
  prog.className = 'live-progress';
  prog.setAttribute('aria-hidden', 'true');
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'live-top';
  topBtn.setAttribute('aria-label', 'Back to top');
  topBtn.textContent = '↑';
  document.body.append(prog, topBtn);
  topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
      topBtn.classList.toggle('show', scrollY > 700);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Stats that count up when scrolled into view ----------------------------------------
  const stats = document.createElement('section');
  stats.className = 'stats';
  stats.setAttribute('aria-label', 'By the numbers');
  const cats = new Set(APPS.map((a) => a.cat)).size;
  stats.innerHTML = [[APPS.length, 'apps'], [cats, 'categories'], [0, 'sign-ups needed']]
    .map(([n, label]) => `<div class="stat"><b data-to="${n}">${n}</b><span>${label}</span></div>`).join('');
  grid.after(stats);
  if (!reduce) {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        io.unobserve(en.target);
        const b = $('b', en.target), to = Number(b.dataset.to), t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / 1400);
          b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(tick);
        };
        b.textContent = '0';
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.6 });
    stats.querySelectorAll('.stat').forEach((s) => io.observe(s));
  }
})();
