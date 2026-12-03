// Background scenes for the homepage: Nebula (WebGL shader), Orbits, Aurora, Synthwave, Calm.
// Visitors pick one from the "Background" button (or press B); the choice is remembered on this
// device only. ?scene=orbits (etc.) overrides it. Everything is decorative: with reduced motion the
// scenes render a single still frame, hidden tabs pause, and if WebGL is unavailable Nebula falls
// back to Orbits. No libraries, no network.
(() => {
  const APPS = window.APPS || [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 2;
  const SCENES = [
    { id: 'nebula', name: 'Nebula', desc: 'Living shader clouds that follow your cursor and glow in the colour of the app you hover.' },
    { id: 'orbits', name: 'Orbits', desc: 'Planets in every category colour circling a bright star, with a belt and the odd comet.' },
    { id: 'aurora', name: 'Aurora', desc: 'Shimmering northern-lights curtains over a mountain ridge.' },
    { id: 'synthwave', name: 'Synthwave', desc: 'A neon sun and an endless grid rushing toward you.' },
    { id: 'calm', name: 'Calm', desc: 'Just the starfield and a soft glow. Lightest on your battery.' },
  ];
  const KEY = 'silverlight-home:scene';
  const store = (v) => { try { localStorage.setItem(KEY, v); } catch { /* storage blocked */ } };
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const rgb = (hex) => { const h = hex.replace('#', '').trim(); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---- Canvases ---------------------------------------------------------------
  const mk = (cls) => { const c = document.createElement('canvas'); c.className = `bg-canvas ${cls}`; c.setAttribute('aria-hidden', 'true'); return c; };
  const cgl = mk('bg-gl'), c2d = mk('bg-2d');
  document.body.prepend(cgl, c2d);
  const ctx = c2d.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  let px = 0.5, py = 0.4, sy = 0;
  if (fine) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth; py = e.clientY / innerHeight; }, { passive: true });
  addEventListener('scroll', () => { sy = scrollY; }, { passive: true });

  // ---- Nebula: domain-warped fractal noise on the GPU --------------------------------
  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m; uniform float u_scroll; uniform vec3 u_tint; uniform float u_ts; uniform vec2 u_tp;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - .5) * vec2(u_res.x / u_res.y, 1.) * 2.4;
  p += (u_m - .5) * .35;
  p.y += u_scroll * .22;
  float t = u_t * .035;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3. * q + vec2(1.7, 9.2) + .6 * t), fbm(p + 3. * q + vec2(8.3, 2.8) - .45 * t));
  float f = fbm(p + 3. * r);
  vec3 c1 = vec3(.30, .20, .78), c2 = vec3(.04, .62, .60), c3 = vec3(.82, .22, .72);
  vec3 col = mix(c1, c2, smoothstep(.15, .85, f));
  col = mix(col, c3, smoothstep(.25, 1.0, length(q)) * .75);
  col *= .08 + .70 * f * f * 1.35;
  float d = length((uv - u_tp) * vec2(u_res.x / u_res.y, 1.));
  col += u_tint * u_ts * .34 * smoothstep(.8, .0, d) * (.45 + f);
  col *= mix(.5, 1., smoothstep(1.25, .2, length(uv - .5)));
  gl_FragColor = vec4(min(col, vec3(.72)), 1.);
}`;
  let gl = null, glProg = null, U = {}, glFailed = false;
  const initGL = () => {
    if (gl) return true;
    if (glFailed) return false;
    try {
      gl = cgl.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
      if (!gl) throw new Error('no webgl');
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      glProg = gl.createProgram();
      gl.attachShader(glProg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(glProg, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(glProg);
      if (!gl.getProgramParameter(glProg, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(glProg);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(glProg, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['u_res', 'u_t', 'u_m', 'u_scroll', 'u_tint', 'u_ts', 'u_tp'].forEach((n) => { U[n] = gl.getUniformLocation(glProg, n); });
      cgl.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; glFailed = true; if (scene === 'nebula') setScene('orbits', false); });
      return true;
    } catch { gl = null; glFailed = true; return false; }
  };
  // hovered card colour tints the nebula (eased every frame)
  const tint = { cur: [0.4, 0.4, 0.9], tgt: [0.4, 0.4, 0.9], s: 0, st: 0, x: 0.5, y: 0.5 };
  const grid = document.getElementById('apps');
  if (grid && fine) {
    grid.addEventListener('pointerover', (e) => {
      const c = e.target.closest && e.target.closest('.card'); if (!c) return;
      const r = c.getBoundingClientRect();
      tint.tgt = rgb(c.style.getPropertyValue('--c') || '#6d5dfc'); tint.st = 1;
      tint.x = (r.left + r.width / 2) / innerWidth; tint.y = 1 - (r.top + r.height / 2) / innerHeight;
    });
    grid.addEventListener('pointerout', (e) => { if (!e.relatedTarget || !(e.relatedTarget.closest && e.relatedTarget.closest('.card'))) tint.st = 0; });
  }
  const drawNebula = (t) => {
    for (let i = 0; i < 3; i++) tint.cur[i] += (tint.tgt[i] - tint.cur[i]) * 0.08;
    tint.s += (tint.st - tint.s) * 0.07;
    gl.uniform2f(U.u_res, cgl.width, cgl.height); gl.uniform1f(U.u_t, t);
    gl.uniform2f(U.u_m, px, 1 - py); gl.uniform1f(U.u_scroll, sy / Math.max(1, innerHeight));
    gl.uniform3f(U.u_tint, tint.cur[0], tint.cur[1], tint.cur[2]); gl.uniform1f(U.u_ts, tint.s); gl.uniform2f(U.u_tp, tint.x, tint.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // ---- Orbits -------------------------------------------------------------------------
  const cats = []; APPS.forEach((a) => { if (!cats.find((c) => c.name === a.cat)) cats.push({ name: a.cat, color: a.color }); });
  const rnd1 = rng(7);
  const planets = cats.map((c, i) => ({ ...c, i, phase: rnd1() * 6.283, size: 3.6 + (i % 4) * 1.5, moon: i % 3 === 1 }));
  const belt = Array.from({ length: 170 }, () => ({ a: rnd1() * 6.283, r: rnd1(), s: 0.7 + rnd1() * 0.6, z: 0.4 + rnd1() * 0.6 }));
  const drawOrbits = (t) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const wide = W > 900; // on wide screens the system sits to the right so the headline stays readable
    const cx = (wide ? W * 0.8 : W * 0.5) - (px - 0.5) * 36, cy = (wide ? H * 0.36 : H * 0.12) - Math.min(sy, H * 1.1) * 0.32 - (py - 0.4) * 22;
    const gap = Math.max(46, Math.min(W, 1400) * 0.068), base = gap * 1.3, tilt = -0.2;
    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.75);
    bg.addColorStop(0, '#1d1655'); bg.addColorStop(0.45, '#0b0b27'); bg.addColorStop(1, '#04050f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
    // the star
    const sr = base * 0.55;
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, sr * 4.5);
    g.addColorStop(0, 'rgba(255,236,170,.55)'); g.addColorStop(0.25, 'rgba(255,170,90,.22)'); g.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, sr * 4.5, 0, 6.283); ctx.fill();
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, sr);
    g.addColorStop(0, '#fffbe8'); g.addColorStop(0.6, '#ffd27a'); g.addColorStop(1, 'rgba(255,170,80,.0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, sr, 0, 6.283); ctx.fill();
    // rings, planets, trails
    planets.forEach((p) => {
      const rx = base + (p.i + 1) * gap, ry = rx * 0.34;
      ctx.strokeStyle = `rgba(170,180,255,${p.i % 2 ? 0.07 : 0.11})`; ctx.lineWidth = 1;
      ctx.setLineDash(p.i % 3 === 2 ? [3, 7] : []);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      const w = 0.55 / Math.pow(rx / (base + gap), 1.45);
      const a = p.phase + t * w;
      const [r, gg, b] = rgb(p.color).map((v) => Math.round(v * 255));
      for (let k = 14; k >= 1; k--) {
        const a0 = a - k * 0.045, a1 = a - (k - 1) * 0.045;
        ctx.strokeStyle = `rgba(${r},${gg},${b},${(1 - k / 15) * 0.4})`; ctx.lineWidth = Math.max(1, p.size * 0.5 * (1 - k / 16));
        ctx.beginPath(); ctx.moveTo(Math.cos(a0) * rx, Math.sin(a0) * ry); ctx.lineTo(Math.cos(a1) * rx, Math.sin(a1) * ry); ctx.stroke();
      }
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry, sc = 1 + Math.sin(a) * 0.28;
      g = ctx.createRadialGradient(x, y, 0, x, y, p.size * 5 * sc);
      g.addColorStop(0, `rgba(${r},${gg},${b},.55)`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.size * 5 * sc, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgb(${Math.min(255, r + 50)},${Math.min(255, gg + 50)},${Math.min(255, b + 50)})`;
      ctx.beginPath(); ctx.arc(x, y, p.size * sc, 0, 6.283); ctx.fill();
      if (p.moon) {
        const ma = t * 2.6 + p.i, mr = p.size * 3.2 * sc;
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x + Math.cos(ma) * mr, y + Math.sin(ma) * mr * 0.5, 1.5 * sc, 0, 6.283); ctx.fill();
      }
    });
    // asteroid belt between the 4th and 5th rings
    const brx = base + 4.5 * gap;
    belt.forEach((d) => {
      const a = d.a + t * 0.05 * d.s, rr = brx + (d.r - 0.5) * gap * 0.55;
      ctx.fillStyle = `rgba(200,205,255,${0.2 + d.z * 0.35})`;
      ctx.fillRect(Math.cos(a) * rr, Math.sin(a) * rr * 0.34, d.z * 1.6, d.z * 1.6);
    });
    ctx.restore();
    // a comet every ~16 s
    const cp = ((t + 4) % 16) / 4;
    if (cp < 1) {
      const hx = W * (1.1 - cp * 1.3), hy = H * (0.05 + cp * 0.5), tx = hx + 190, ty = hy - 70;
      const cg = ctx.createLinearGradient(hx, hy, tx, ty);
      cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(1, 'rgba(160,190,255,0)');
      ctx.strokeStyle = cg; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
    }
  };

  // ---- Aurora ---------------------------------------------------------------------------
  const sprite = (hex) => {
    const c = document.createElement('canvas'); c.width = 1; c.height = 256;
    const x = c.getContext('2d'), [r, g, b] = rgb(hex).map((v) => Math.round(v * 255));
    const gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, `rgba(${r},${g},${b},0)`); gr.addColorStop(0.22, `rgba(${r},${g},${b},.75)`);
    gr.addColorStop(0.55, `rgba(${r},${g},${b},.30)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 1, 256); return c;
  };
  const ribbons = [sprite('#34d399'), sprite('#22d3ee'), sprite('#a78bfa'), sprite('#f0abfc')];
  let ridge = null;
  const buildRidge = () => {
    ridge = document.createElement('canvas'); ridge.width = Math.max(2, Math.round(W * dpr)); ridge.height = Math.max(2, Math.round(H * 0.34 * dpr));
    const x = ridge.getContext('2d'); x.scale(dpr, dpr);
    const r = rng(11);
    [[0.55, '#0a1020', 0.016], [0.8, '#050912', 0.024]].forEach(([top, col, f], k) => {
      const ph = [r() * 9, r() * 9, r() * 9];
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H * 0.34);
      for (let i = 0; i <= W; i += 6) {
        const y = H * 0.34 * (top + 0.16 * Math.sin(i * f + ph[0]) + 0.09 * Math.sin(i * f * 2.7 + ph[1]) + 0.04 * Math.sin(i * f * 6.1 + ph[2]));
        x.lineTo(i, y + k * 6);
      }
      x.lineTo(W, H * 0.34); x.closePath(); x.fill();
    });
  };
  const drawAurora = (t) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#03040d'); bg.addColorStop(0.55, '#08102a'); bg.addColorStop(1, '#0b1a33');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const step = W < 700 ? 8 : 6, ph = (px - 0.5) * 1.2, lift = Math.min(sy, H) * 0.25;
    ribbons.forEach((sp, r) => {
      for (let x = 0; x <= W; x += step) {
        const u = x / W;
        const y0 = H * (0.14 + 0.09 * r) + Math.sin(u * 5 + t * 0.33 + r * 1.7 + ph) * H * 0.07 + Math.sin(u * 13 - t * 0.22 + r) * H * 0.022 - lift;
        const h = H * (0.3 + 0.1 * Math.sin(u * 7 + t * 0.25 + r * 2.1));
        const ray = (0.5 + 0.5 * Math.sin(u * 27 + t * 0.9 + r * 4)) * (0.55 + 0.45 * Math.sin(u * 71 - t * 1.3 + r * 2)) * (0.6 + 0.4 * Math.sin(u * 9 + t * 0.2));
        ctx.globalAlpha = 0.1 + 0.34 * ray;
        ctx.drawImage(sp, x, y0, step + 1, h);
      }
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (ridge) ctx.drawImage(ridge, 0, H - H * 0.34, W, H * 0.34);
  };

  // ---- Synthwave --------------------------------------------------------------------------
  let sun = null;
  const buildSun = () => {
    const R = Math.round(Math.min(W, H) * 0.24), c = document.createElement('canvas'); c.width = c.height = R * 2;
    const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, R * 2);
    g.addColorStop(0, '#ffe36b'); g.addColorStop(0.5, '#ff5fa2'); g.addColorStop(1, '#a22bd6');
    x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, 6.283); x.fill();
    x.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 8; k++) x.fillRect(0, R * (0.86 + k * 0.14) , R * 2, 1 + k * 1.3 + R * 0.012 * k);
    sun = { c, R };
  };
  const drawSynth = (t) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const hz = H * 0.56 - Math.min(sy, H) * 0.1, cx = W / 2 + (px - 0.5) * 60;
    const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#07021a'); sky.addColorStop(0.6, '#2a0b52'); sky.addColorStop(1, '#a3237f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz);
    if (sun) { const pulse = 1 + Math.sin(t * 0.8) * 0.012, sx = W > 900 ? W * 0.76 + (px - 0.5) * 30 : cx; ctx.globalAlpha = 0.92; ctx.drawImage(sun.c, sx - sun.R * pulse, hz - sun.R * 1.5, sun.R * 2 * pulse, sun.R * 2 * pulse); ctx.globalAlpha = 1; }
    const gnd = ctx.createLinearGradient(0, hz, 0, H); gnd.addColorStop(0, '#190428'); gnd.addColorStop(1, '#050110');
    ctx.fillStyle = gnd; ctx.fillRect(0, hz - 1, W, H - hz + 1);
    ctx.lineCap = 'round';
    const N = 16, off = (t * 0.2) % 1;
    for (let i = 0; i <= N; i++) {
      const z = (i + off) / N, y = hz + (H - hz) * Math.pow(z, 2.3);
      ctx.strokeStyle = `rgba(255,70,200,${0.12 + 0.6 * z})`; ctx.lineWidth = 0.8 + z * 2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    const K = 26;
    for (let k = -K; k <= K; k++) {
      ctx.strokeStyle = `rgba(80,220,255,${0.5 - Math.abs(k) / K * 0.38})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx + k * 7, hz); ctx.lineTo(cx + k * (W / 9), H); ctx.stroke();
    }
    const fade = ctx.createLinearGradient(0, hz, 0, hz + (H - hz) * 0.35); fade.addColorStop(0, 'rgba(163,35,127,.55)'); fade.addColorStop(1, 'rgba(163,35,127,0)');
    ctx.fillStyle = fade; ctx.fillRect(0, hz, W, (H - hz) * 0.35);
  };

  // ---- Engine -------------------------------------------------------------------------------
  let scene = 'calm', raf = 0, startT = performance.now(), frameN = 0, swapTimer = 0, resizeTimer = 0;
  const clock = (now) => (reduce ? 18 : (now - startT) / 1000 + 6);
  const drawNow = (now) => {
    const t = clock(now);
    if (scene === 'nebula' && gl) drawNebula(t);
    else if (scene === 'orbits') drawOrbits(t);
    else if (scene === 'aurora') drawAurora(t);
    else if (scene === 'synthwave') drawSynth(t);
  };
  const frame = (now) => {
    raf = 0;
    if (document.hidden || scene === 'calm') return;
    if (scene === 'nebula' && (frameN++ & 1)) { raf = requestAnimationFrame(frame); return; } // 30 fps is plenty for slow clouds
    drawNow(now);
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    c2d.width = Math.round(W * dpr); c2d.height = Math.round(H * dpr);
    const k = lowEnd ? 0.33 : 0.5;
    cgl.width = Math.max(2, Math.round(W * k)); cgl.height = Math.max(2, Math.round(H * k));
    if (gl) gl.viewport(0, 0, cgl.width, cgl.height);
    buildRidge(); buildSun();
  };
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { size(); if (scene !== 'calm') drawNow(performance.now()); }, 120); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf && !reduce && scene !== 'calm') raf = requestAnimationFrame(frame); });

  const setScene = (id, persist = true, instant = false) => {
    if (!SCENES.some((s) => s.id === id)) id = 'nebula';
    if (id === 'nebula' && !initGL()) id = 'orbits';
    if (persist) store(id);
    clearTimeout(swapTimer); cancelAnimationFrame(raf); raf = 0;
    cgl.classList.remove('on'); c2d.classList.remove('on');
    const apply = () => {
      scene = id; document.documentElement.dataset.scene = id; updateUI();
      if (id === 'calm') return;
      startT = performance.now(); frameN = 0;
      if (id === 'nebula' && gl) gl.viewport(0, 0, cgl.width, cgl.height);
      drawNow(performance.now());
      (id === 'nebula' ? cgl : c2d).classList.add('on');
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    if (instant) apply(); else { updateUI(id); swapTimer = setTimeout(apply, 320); }
  };

  // ---- Picker: a small "Background" menu bottom-left ----------------------------------------
  const wrap = document.createElement('div');
  wrap.className = 'scene';
  wrap.innerHTML = `
    <button type="button" class="scene-btn" aria-haspopup="true" aria-expanded="false" aria-controls="scene-menu"><span aria-hidden="true">🎨</span><span class="scene-label">Background: <b class="scene-name"></b></span></button>
    <div id="scene-menu" class="scene-menu" role="radiogroup" aria-label="Background scene" hidden>
      ${SCENES.map((s) => `<button type="button" role="radio" aria-checked="false" data-id="${s.id}"><i class="sw sw-${s.id}" aria-hidden="true"></i><span><strong>${s.name}</strong><small>${s.desc}</small></span></button>`).join('')}
      <p class="scene-hint">Press <kbd>B</kbd> to cycle</p>
    </div>`;
  document.body.append(wrap);
  const btn = wrap.querySelector('.scene-btn'), menu = wrap.querySelector('.scene-menu'), nameEl = wrap.querySelector('.scene-name');
  function updateUI(pending) {
    const cur = pending || scene;
    nameEl.textContent = (SCENES.find((s) => s.id === cur) || SCENES[0]).name;
    menu.querySelectorAll('[role="radio"]').forEach((b) => { const on = b.dataset.id === cur; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  }
  const toggleMenu = (open) => {
    menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    if (open) { const cur = menu.querySelector('[aria-checked="true"]'); (cur || menu.querySelector('[role="radio"]')).focus(); }
  };
  btn.addEventListener('click', () => toggleMenu(menu.hidden));
  menu.addEventListener('click', (e) => { const b = e.target.closest('[role="radio"]'); if (b) setScene(b.dataset.id); });
  menu.addEventListener('keydown', (e) => {
    const radios = [...menu.querySelectorAll('[role="radio"]')], i = radios.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); const n = radios[(i + 1) % radios.length]; n.focus(); setScene(n.dataset.id); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const n = radios[(i - 1 + radios.length) % radios.length]; n.focus(); setScene(n.dataset.id); }
    else if (e.key === 'Escape') { e.preventDefault(); toggleMenu(false); btn.focus(); }
  });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !wrap.contains(e.target)) toggleMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'b' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"], .pal')) return;
    const i = SCENES.findIndex((s) => s.id === scene);
    setScene(SCENES[(i + 1) % SCENES.length].id);
  });

  // ---- Go ----------------------------------------------------------------------------------------
  size();
  const want = new URLSearchParams(location.search).get('scene') || saved() || 'nebula';
  setScene(want, false, true);
  window.Scenes = { set: (id) => setScene(id), current: () => scene, list: SCENES.map((s) => s.id) };
})();
