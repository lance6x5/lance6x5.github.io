// Motion layer for the homepage. Purely decorative: if this file fails or is removed,
// the page still works. Respects prefers-reduced-motion, pauses in background tabs,
// and skips pointer effects on touch-only devices. Add ?fx=off to the URL to compare.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || new URLSearchParams(location.search).get('fx') === 'off') return;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.documentElement.classList.add('fx-on');

  // ---- Aurora nebula + pointer parallax ---------------------------------------
  const aurora = document.createElement('div');
  aurora.className = 'fx-aurora';
  aurora.setAttribute('aria-hidden', 'true');
  aurora.innerHTML = '<i></i><i></i><i></i>';
  document.body.prepend(aurora);
  let px = 0, py = 0;
  if (finePointer) {
    addEventListener('pointermove', (e) => {
      px = e.clientX / innerWidth - 0.5;
      py = e.clientY / innerHeight - 0.5;
      document.documentElement.style.setProperty('--px', px.toFixed(3));
      document.documentElement.style.setProperty('--py', py.toFixed(3));
    }, { passive: true });
  }

  // ---- Headline: split into words that rise in; keep one continuous gradient ---
  const h1 = document.querySelector('header h1');
  if (h1) {
    let i = 0;
    const walk = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement('span');
            w.className = 'fx-word';
            w.style.setProperty('--i', i++);
            w.textContent = part;
            frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
      }
    };
    walk(h1);
    // Line every word's gradient up with the heading so it reads as one sweep.
    const alignGradient = () => {
      const box = h1.getBoundingClientRect();
      h1.querySelectorAll('.fx-word').forEach((w) => {
        const r = w.getBoundingClientRect();
        w.style.backgroundSize = `${box.width}px ${box.height}px`;
        w.style.backgroundPosition = `${box.left - r.left}px ${box.top - r.top}px`;
      });
    };
    alignGradient();
    addEventListener('resize', alignGradient);
    document.fonts?.ready.then(alignGradient);
    ['.lead', '.badge', '.hero-links', '.filters'].forEach((sel, k) => {
      const el = document.querySelector(sel);
      if (el) { el.classList.add('fx-fade'); el.style.setProperty('--d', `${0.55 + k * 0.12}s`); }
    });
  }

  // ---- App count counts up ----------------------------------------------------
  const countEl = document.getElementById('count');
  if (countEl) {
    const target = Number(countEl.textContent) || 0;
    const run = () => {
      const t0 = performance.now() + 500;
      const tick = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / 1200));
        countEl.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    countEl.textContent = '0';
    // Wait for the loading intro (intro.js) to open before counting.
    if (document.documentElement.classList.contains('intro-lock')) addEventListener('intro-done', run, { once: true }); else run();
  }

  // ---- Cards: staggered entrance, tilt + glare, glowing ring --------------------
  const grid = document.getElementById('apps');
  const held = new Set(); // cards that scrolled into view while the loading intro was still up
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      if (document.documentElement.classList.contains('intro-lock')) held.add(e.target); else e.target.classList.add('fx-in');
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  // ...and float in, staggered, as the curtain opens.
  addEventListener('intro-done', () => { held.forEach((c) => c.classList.add('fx-in')); held.clear(); }, { once: true });
  const enhance = () => {
    let n = 0;
    grid.querySelectorAll('.card').forEach((card) => {
      if (card.dataset.fx) return;
      card.dataset.fx = '1';
      card.style.setProperty('--n', n++ % 6);
      if (!card.querySelector('.fx-ring')) {
        const ring = document.createElement('span');
        ring.className = 'fx-ring';
        ring.setAttribute('aria-hidden', 'true');
        card.append(ring);
      }
      io.observe(card);
      if (!finePointer) return;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
        card.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
        card.classList.add('fx-tilting');
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('fx-tilting');
        card.style.removeProperty('--rx'); card.style.removeProperty('--ry');
      });
    });
  };
  if (grid) {
    enhance();
    new MutationObserver(enhance).observe(grid, { childList: true });
  }

  // ---- Filters: sliding pill + smooth reshuffle ---------------------------------
  const nav = document.querySelector('.filters');
  if (nav) {
    const pill = document.createElement('span');
    pill.className = 'fx-pill';
    pill.setAttribute('aria-hidden', 'true');
    nav.prepend(pill);
    const place = () => {
      const on = nav.querySelector('button[aria-pressed="true"]');
      if (!on) return;
      const nb = nav.getBoundingClientRect(), b = on.getBoundingClientRect();
      pill.style.width = `${b.width}px`;
      pill.style.height = `${b.height}px`;
      pill.style.transform = `translate(${b.left - nb.left}px, ${b.top - nb.top}px)`;
    };
    new MutationObserver(place).observe(nav, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    addEventListener('resize', place);
    requestAnimationFrame(place);
    // Reshuffle smoothly: give each card a stable transition name, then let the
    // browser animate between the old and new layout (View Transitions API).
    if (document.startViewTransition) {
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || btn.getAttribute('aria-pressed') === 'true' || e.fxReplay) return;
        e.stopImmediatePropagation();
        grid.querySelectorAll('.card').forEach((c, k) => {
          const name = (c.querySelector('h2 a')?.textContent || c.id || `c${k}`).toLowerCase().replace(/[^a-z0-9]+/g, '-');
          c.style.viewTransitionName = `fx-${name}`;
        });
        document.startViewTransition(() => {
          const replay = new MouseEvent('click', { bubbles: true });
          replay.fxReplay = true;
          btn.dispatchEvent(replay);
          grid.querySelectorAll('.card').forEach((c, k) => {
            c.classList.add('fx-in');
            const name = (c.querySelector('h2 a')?.textContent || c.id || `c${k}`).toLowerCase().replace(/[^a-z0-9]+/g, '-');
            c.style.viewTransitionName = `fx-${name}`;
          });
        });
      }, true);
    }
  }

  // ---- Shooting stars + soft cursor glow ----------------------------------------
  const cv = document.createElement('canvas');
  cv.className = 'fx-sky';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = devicePixelRatio || 1; W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
  size(); addEventListener('resize', size);
  const meteors = [];
  let mx = -1e4, my = -1e4, next = performance.now() + 1500;
  if (finePointer) addEventListener('pointermove', (e) => { mx = e.clientX * dpr; my = e.clientY * dpr; }, { passive: true });
  const frame = (t) => {
    ctx.clearRect(0, 0, W, H);
    if (t > next) {
      const ang = Math.PI * (0.18 + Math.random() * 0.12);
      meteors.push({ x: Math.random() * W * 0.8 + W * 0.1, y: Math.random() * H * 0.35, vx: Math.cos(ang) * 14 * dpr, vy: Math.sin(ang) * 14 * dpr, life: 1 });
      next = t + 2500 + Math.random() * 4500;
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
      g.addColorStop(0, `rgba(255,255,255,${0.9 * m.life})`);
      g.addColorStop(1, 'rgba(160,170,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2 * dpr; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 9, m.y - m.vy * 9); ctx.stroke();
      m.x += m.vx; m.y += m.vy; m.life -= 0.018;
      if (m.life <= 0 || m.x > W + 200 || m.y > H + 200) meteors.splice(i, 1);
    }
    if (mx > -1e3) {
      const r = 260 * dpr;
      const glow = ctx.createRadialGradient(mx, my, 0, mx, my, r);
      glow.addColorStop(0, 'rgba(120,140,255,.10)');
      glow.addColorStop(1, 'rgba(120,140,255,0)');
      ctx.fillStyle = glow; ctx.fillRect(mx - r, my - r, r * 2, r * 2);
    }
    if (!document.hidden) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(frame); });
})();
