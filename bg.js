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
    { id: 'constellation', name: 'Constellation', desc: 'A drifting web of glowing nodes that reaches for your cursor and scatters when you click.' },
    { id: 'warp', name: 'Warp', desc: 'Hyperspace: stars streak past, faster when you scroll or click.' },
    { id: 'tides', name: 'Tides', desc: 'Layered ocean waves under a setting sun or a rising moon.' },
    { id: 'topo', name: 'Topo', desc: 'A glowing contour map that slowly reshapes itself and ripples when you click.' },
    { id: 'lava', name: 'Lava', desc: 'Molten metaballs that merge, split and chase your cursor.' },
    { id: 'calm', name: 'Calm', desc: 'Just the starfield and a soft glow. Lightest on your battery.' },
  ];
  const KEY = 'silverlight-home:scene';
  const store = (v) => { try { localStorage.setItem(KEY, v); } catch { /* storage blocked */ } };
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const rgb = (hex) => { const h = hex.replace('#', '').trim(); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // Every refresh gets its own look: a random seed picks the palette and layout inside each scene.
  const seed = (Math.random() * 4294967296) >>> 0;
  const R0 = rng(seed);
  const pickOf = (a) => a[Math.floor(R0() * a.length)];
  const NEB_PALS = [
    [[.30, .20, .78], [.04, .62, .60], [.82, .22, .72]], // violet, teal, magenta
    [[.80, .30, .10], [.90, .62, .14], [.70, .12, .38]], // ember
    [[.10, .28, .82], [.05, .70, .80], [.22, .58, .38]], // ocean
    [[.82, .25, .46], [.55, .30, .86], [.95, .60, .40]], // rose gold
    [[.05, .56, .36], [.30, .76, .56], [.20, .30, .78]], // emerald
  ];
  const STARS = [
    { a: '255,236,170', b: '255,170,90', c: '255,120,60', core: '#fffbe8', mid: '#ffd27a', bg: '#1d1655' },
    { a: '215,232,255', b: '120,170,255', c: '80,120,255', core: '#f4f9ff', mid: '#a9c8ff', bg: '#101c55' },
    { a: '255,200,180', b: '255,100,70', c: '255,60,40', core: '#fff0ea', mid: '#ff9a7a', bg: '#3a1235' },
  ];
  const AUR_SETS = [
    ['#34d399', '#22d3ee', '#a78bfa', '#f0abfc'],
    ['#fb7185', '#f472b6', '#fbbf24', '#c084fc'],
    ['#60a5fa', '#2dd4bf', '#a3e635', '#38bdf8'],
    ['#a78bfa', '#f0abfc', '#fb7185', '#38bdf8'],
  ];
  const SYN = [
    { sun: ['#ffe36b', '#ff5fa2', '#a22bd6'], sky: ['#07021a', '#2a0b52', '#a3237f'], gnd: ['#190428', '#050110'], h: '255,70,200', v: '80,220,255', fade: '163,35,127' },
    { sun: ['#c7f9ff', '#38bdf8', '#6366f1'], sky: ['#020617', '#0b1a4d', '#1d4ed8'], gnd: ['#050b24', '#02040f'], h: '80,200,255', v: '255,90,200', fade: '29,78,216' },
    { sun: ['#fde047', '#fb923c', '#dc2626'], sky: ['#12030a', '#4a0d1a', '#c2410c'], gnd: ['#210807', '#080202'], h: '255,150,50', v: '255,220,120', fade: '194,65,12' },
  ];
  const TOPO_PALS = [
    [[.35, .75, .95], [.15, .35, .60], [.04, .08, .20]], // cyan
    [[.95, .70, .30], [.50, .25, .10], [.10, .05, .03]], // amber
    [[.55, .95, .60], [.15, .50, .30], [.02, .10, .07]], // green
    [[.90, .50, .90], [.45, .20, .60], [.07, .03, .12]], // violet
  ];
  const LAVA_PALS = [
    [[.45, .10, .60], [.90, .20, .50], [1.0, .80, .40]], // purple, pink, gold
    [[.60, .10, .10], [.95, .40, .10], [1.0, .90, .40]], // red, orange, yellow
    [[.05, .25, .60], [.10, .70, .80], [.70, 1.0, .90]], // deep blue, cyan, mint
    [[.15, .40, .20], [.50, .85, .30], [.95, 1.0, .60]], // green
  ];
  const CONS = [
    { line: '150,170,255', node: '225,232,255', bg0: '#14123a', accent: '180,200,255' },
    { line: '94,234,212', node: '210,255,248', bg0: '#06242a', accent: '160,255,235' },
    { line: '255,150,200', node: '255,225,238', bg0: '#2a0f2c', accent: '255,190,225' },
    { line: '255,200,110', node: '255,240,210', bg0: '#2a1a08', accent: '255,220,150' },
  ];
  const WARPS = [
    { tint: '160,190,255', bg: '#050722', glow: '80,100,255' },
    { tint: '255,190,140', bg: '#150806', glow: '255,120,60' },
    { tint: '150,255,220', bg: '#03140f', glow: '60,220,170' },
  ];
  const TIDES = [
    { sky: ['#0b0f33', '#5a2a7a', '#f08a6b'], disc: ['#fff1c9', '#ffb36b'], glow: '255,170,110', water: ['#2a1450', '#07071c'], layer: '120,90,190', shimmer: '255,200,150', r: 0.1, up: 0.1 },
    { sky: ['#030614', '#0b1a45', '#25479a'], disc: ['#ffffff', '#cfd8ff'], glow: '170,190,255', water: ['#0b1b45', '#030612'], layer: '90,130,230', shimmer: '200,215,255', r: 0.055, up: 0.26 },
    { sky: ['#06202a', '#1b6b7a', '#f6c177'], disc: ['#fff7d6', '#ffd27a'], glow: '255,220,150', water: ['#0e4a57', '#04161c'], layer: '60,170,180', shimmer: '255,230,170', r: 0.085, up: 0.14 },
  ];
  const V = {
    topo: { pal: pickOf(TOPO_PALS), off: [R0() * 60, R0() * 60] },
    lava: { pal: pickOf(LAVA_PALS), off: [R0() * 6.28, R0() * 6.28] },
    con: pickOf(CONS),
    warp: pickOf(WARPS),
    tide: { ...pickOf(TIDES), x: R0() < 0.5 ? 0.22 : 0.78 },
    neb: { pal: pickOf(NEB_PALS), off: [R0() * 60, R0() * 60] },
    orb: { side: R0() < 0.5 ? -1 : 1, tilt: (R0() - 0.5) * 0.7, star: pickOf(STARS) },
    aur: { set: pickOf(AUR_SETS) },
    syn: pickOf(SYN),
  };

  // ---- Canvases ---------------------------------------------------------------
  const mk = (cls) => { const c = document.createElement('canvas'); c.className = `bg-canvas ${cls}`; c.setAttribute('aria-hidden', 'true'); return c; };
  const cgl = mk('bg-gl'), c2d = mk('bg-2d');
  document.body.prepend(cgl, c2d);
  const ctx = c2d.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  let px = 0.5, py = 0.4, sy = 0, tx = 0.5, ty = 0.4, lastMove = -1e9; // px/py ease toward the pointer (tx/ty)
  if (fine) addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth; ty = e.clientY / innerHeight; lastMove = performance.now(); }, { passive: true });
  addEventListener('scroll', () => { sy = scrollY; }, { passive: true });

  // ---- Nebula: domain-warped fractal noise on the GPU --------------------------------
  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
  const FS_NEBULA = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m; uniform float u_scroll; uniform vec3 u_tint; uniform float u_ts; uniform vec2 u_tp;
uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3; uniform vec2 u_off; uniform vec2 u_ck; uniform float u_cs;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - .5) * vec2(u_res.x / u_res.y, 1.) * 2.4;
  p += (u_m - .5) * .35;
  p.y += u_scroll * .22;
  p += u_off;
  vec2 dd = uv - u_ck; float dl = length(dd * vec2(u_res.x / u_res.y, 1.));
  p += normalize(dd + 1e-4) * exp(-u_cs * 1.3) * exp(-pow(dl - u_cs * .5, 2.) * 38.) * .42; // click shockwave
  float t = u_t * .035;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3. * q + vec2(1.7, 9.2) + .6 * t), fbm(p + 3. * q + vec2(8.3, 2.8) - .45 * t));
  float f = fbm(p + 3. * r);
  vec3 c1 = u_c1, c2 = u_c2, c3 = u_c3;
  vec3 col = mix(c1, c2, smoothstep(.15, .85, f));
  col = mix(col, c3, smoothstep(.25, 1.0, length(q)) * .75);
  col *= .08 + .70 * f * f * 1.35;
  float d = length((uv - u_tp) * vec2(u_res.x / u_res.y, 1.));
  col += u_tint * u_ts * .34 * smoothstep(.8, .0, d) * (.45 + f);
  col *= mix(.5, 1., smoothstep(1.25, .2, length(uv - .5)));
  gl_FragColor = vec4(min(col, vec3(.72)), 1.);
}`;
  // Shared head for the extra shader scenes (same inputs as the nebula).
  const GLSL_HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m; uniform float u_scroll; uniform vec3 u_tint; uniform float u_ts; uniform vec2 u_tp;
uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3; uniform vec2 u_off; uniform vec2 u_ck; uniform float u_cs;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= .5; } return v; }
float fbm3(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= .5; } return v; }
`;
  const FS_TOPO = GLSL_HEAD + `
void main(){
  float asp = u_res.x / u_res.y;
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - .5) * vec2(asp, 1.) * 3.2;
  p += (u_m - .5) * .6; p.y += u_scroll * .35; p += u_off;
  vec2 dd = uv - u_ck; float dl = length(dd * vec2(asp, 1.));
  p += normalize(dd + 1e-4) * exp(-u_cs * 1.3) * exp(-pow(dl - u_cs * .5, 2.) * 38.) * .5;
  float t = u_t * .04;
  float h = fbm3(p * .6 + vec2(t, -t * .6)) * .95 + fbm3(p * 1.2 - vec2(t * .5, t)) * .25;
  float v = h * 9.;
  float d = abs(fract(v) - .5);
  float line = 1. - smoothstep(.0, .06, d);
  float major = step(mod(floor(v + .5), 5.), .5);
  float strength = line * (.28 + .72 * major);
  vec3 col = u_c3 * (.6 + .8 * h) + u_c2 * h * h * .35;
  col += u_c1 * strength * (.55 + .5 * h);
  float dh = length((uv - u_tp) * vec2(asp, 1.));
  col += u_tint * u_ts * .30 * smoothstep(.8, .0, dh) * (.3 + strength);
  col *= mix(.55, 1., smoothstep(1.25, .2, length(uv - .5)));
  gl_FragColor = vec4(min(col, vec3(.75)), 1.);
}`;
  const FS_LAVA = GLSL_HEAD + `
void main(){
  float asp = u_res.x / u_res.y;
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - .5) * vec2(asp, 1.) * 2.;
  p.y += u_scroll * .25;
  float t = u_t * .22;
  float f = 0.;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    vec2 c = vec2(sin(t * (.4 + .13 * fi) + fi * 2.1 + u_off.x) * (.7 + .25 * cos(fi)) * asp * .85, cos(t * (.33 + .11 * fi) + fi * 1.7 + u_off.y) * .75);
    vec2 d = p - c;
    f += (.85 + .06 * fi) * exp(-dot(d, d) * (6. + fi * .7));
  }
  vec2 m = (u_m - .5) * vec2(asp, 1.) * 2.;
  f += .8 * exp(-dot(p - m, p - m) * 9.);
  vec2 ck = (u_ck - .5) * vec2(asp, 1.) * 2.;
  f += exp(-u_cs * 1.1) * 1.2 * exp(-dot(p - ck, p - ck) * 8.);
  float edge = smoothstep(.42, .58, f);
  float glow = smoothstep(.04, .6, f);
  vec3 col = mix(u_c1, u_c2, clamp(f * .8, 0., 1.));
  col = mix(col, u_c3, smoothstep(.9, 1.9, f));
  col *= .035 + .36 * glow + .30 * edge;
  col += u_c3 * .18 * (smoothstep(.38, .52, f) - smoothstep(.52, .8, f));
  float dh = length((uv - u_tp) * vec2(asp, 1.));
  col += u_tint * u_ts * .26 * smoothstep(.8, .0, dh) * (.25 + glow);
  col *= mix(.6, 1., smoothstep(1.3, .2, length(uv - .5)));
  gl_FragColor = vec4(min(col, vec3(.7)), 1.);
}`;
  const FRAG = { nebula: FS_NEBULA, topo: FS_TOPO, lava: FS_LAVA };
  const GL_SCENES = new Set(Object.keys(FRAG));
  let gl = null, glFailed = false;
  const progs = {};
  const initGL = () => {
    if (gl) return true;
    if (glFailed) return false;
    try {
      gl = cgl.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
      if (!gl) throw new Error('no webgl');
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      cgl.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; glFailed = true; if (GL_SCENES.has(scene)) setScene('orbits'); });
      return true;
    } catch { gl = null; glFailed = true; return false; }
  };
  // Compile a scene's program on first use. A shader that fails just sends that scene back to Orbits.
  const getProg = (name) => {
    if (name in progs) return progs[name] || null;
    if (!gl) return null;
    try {
      const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG[name]));
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
      const Uu = {};
      ['u_res', 'u_t', 'u_m', 'u_scroll', 'u_tint', 'u_ts', 'u_tp', 'u_c1', 'u_c2', 'u_c3', 'u_off', 'u_ck', 'u_cs'].forEach((n) => { Uu[n] = gl.getUniformLocation(p, n); });
      return (progs[name] = { p, U: Uu });
    } catch { progs[name] = false; return null; }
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
  // Clicking empty space sends a ripple through the scene (and a real shockwave through the Nebula).
  const click = { x: 0.5, y: 0.5, t: -1e9 };
  const RIPPLE = { nebula: '#9aa7ff', orbits: '#ffd27a', aurora: '#5eead4', synthwave: '#ff5fa2', constellation: '#9aa7ff', warp: '#aab8ff', tides: '#ffb36b', topo: '#5ee0f0', lava: '#ff7ab0' };
  addEventListener('pointerdown', (e) => {
    if (reduce || scene === 'calm') return;
    if (e.target.closest && e.target.closest('a, button, input, select, textarea, label, .card, .scene, .pal-back, .toast, .toolbar, .filters, #intro')) return;
    const r = document.createElement('i');
    r.className = 'bg-ripple'; r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`; r.style.setProperty('--rc', RIPPLE[scene] || '#9aa7ff');
    document.body.append(r); setTimeout(() => r.remove(), 1400);
    click.x = e.clientX / innerWidth; click.y = 1 - e.clientY / innerHeight; click.t = performance.now();
  });
  const SHADER_LOOK = { nebula: () => ({ pal: V.neb.pal, off: V.neb.off }), topo: () => ({ pal: V.topo.pal, off: V.topo.off }), lava: () => ({ pal: V.lava.pal, off: V.lava.off }) };
  const drawShader = (name, t) => {
    const P = getProg(name); if (!P) return;
    gl.useProgram(P.p);
    const U = P.U, look = SHADER_LOOK[name](), pal = look.pal;
    for (let i = 0; i < 3; i++) tint.cur[i] += (tint.tgt[i] - tint.cur[i]) * 0.08;
    tint.s += (tint.st - tint.s) * 0.07;
    gl.uniform3f(U.u_c1, pal[0][0], pal[0][1], pal[0][2]); gl.uniform3f(U.u_c2, pal[1][0], pal[1][1], pal[1][2]); gl.uniform3f(U.u_c3, pal[2][0], pal[2][1], pal[2][2]);
    gl.uniform2f(U.u_off, look.off[0], look.off[1]);
    gl.uniform2f(U.u_ck, click.x, click.y); gl.uniform1f(U.u_cs, Math.min(99, (performance.now() - click.t) / 1000));
    gl.uniform2f(U.u_res, cgl.width, cgl.height); gl.uniform1f(U.u_t, t);
    gl.uniform2f(U.u_m, px, 1 - py); gl.uniform1f(U.u_scroll, sy / Math.max(1, innerHeight));
    gl.uniform3f(U.u_tint, tint.cur[0], tint.cur[1], tint.cur[2]); gl.uniform1f(U.u_ts, tint.s); gl.uniform2f(U.u_tp, tint.x, tint.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // ---- Orbits -------------------------------------------------------------------------
  const cats = []; APPS.forEach((a) => { if (!cats.find((c) => c.name === a.cat)) cats.push({ name: a.cat, color: a.color }); });
  const rnd1 = rng(seed);
  const planets = cats.map((c, i) => ({ ...c, i, phase: rnd1() * 6.283, size: 3.6 + (i % 4) * 1.5, moon: i % 3 === 1 }));
  const belt = Array.from({ length: 170 }, () => ({ a: rnd1() * 6.283, r: rnd1(), s: 0.7 + rnd1() * 0.6, z: 0.4 + rnd1() * 0.6 }));
  const drawOrbits = (t) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const wide = W > 900; // on wide screens the system sits to the right so the headline stays readable
    const cx = (wide ? W * (V.orb.side > 0 ? 0.8 : 0.2) : W * 0.5) - (px - 0.5) * 36, cy = (wide ? H * 0.36 : H * 0.12) - Math.min(sy, H * 1.1) * 0.32 - (py - 0.4) * 22;
    const gap = Math.max(46, Math.min(W, 1400) * 0.068), base = gap * 1.3, tilt = V.orb.tilt, st = V.orb.star;
    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.75);
    bg.addColorStop(0, st.bg); bg.addColorStop(0.45, '#0b0b27'); bg.addColorStop(1, '#04050f');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
    // the star
    const sr = base * 0.55;
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, sr * 4.5);
    g.addColorStop(0, `rgba(${st.a},.55)`); g.addColorStop(0.25, `rgba(${st.b},.22)`); g.addColorStop(1, `rgba(${st.c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, sr * 4.5, 0, 6.283); ctx.fill();
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, sr);
    g.addColorStop(0, st.core); g.addColorStop(0.6, st.mid); g.addColorStop(1, `rgba(${st.b},0)`);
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
  const ribbons = V.aur.set.map(sprite);
  let ridge = null;
  const buildRidge = () => {
    ridge = document.createElement('canvas'); ridge.width = Math.max(2, Math.round(W * dpr)); ridge.height = Math.max(2, Math.round(H * 0.34 * dpr));
    const x = ridge.getContext('2d'); x.scale(dpr, dpr);
    const r = rng(seed ^ 11);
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
    g.addColorStop(0, V.syn.sun[0]); g.addColorStop(0.5, V.syn.sun[1]); g.addColorStop(1, V.syn.sun[2]);
    x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, 6.283); x.fill();
    x.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 8; k++) x.fillRect(0, R * (0.86 + k * 0.14) , R * 2, 1 + k * 1.3 + R * 0.012 * k);
    sun = { c, R };
  };
  const drawSynth = (t) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const hz = H * 0.56 - Math.min(sy, H) * 0.1, cx = W / 2 + (px - 0.5) * 60;
    const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, V.syn.sky[0]); sky.addColorStop(0.6, V.syn.sky[1]); sky.addColorStop(1, V.syn.sky[2]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz);
    if (sun) { const pulse = 1 + Math.sin(t * 0.8) * 0.012, sx = W > 900 ? W * 0.76 + (px - 0.5) * 30 : cx; ctx.globalAlpha = 0.92; ctx.drawImage(sun.c, sx - sun.R * pulse, hz - sun.R * 1.5, sun.R * 2 * pulse, sun.R * 2 * pulse); ctx.globalAlpha = 1; }
    const gnd = ctx.createLinearGradient(0, hz, 0, H); gnd.addColorStop(0, V.syn.gnd[0]); gnd.addColorStop(1, V.syn.gnd[1]);
    ctx.fillStyle = gnd; ctx.fillRect(0, hz - 1, W, H - hz + 1);
    ctx.lineCap = 'round';
    const N = 16, off = (t * 0.2) % 1;
    for (let i = 0; i <= N; i++) {
      const z = (i + off) / N, y = hz + (H - hz) * Math.pow(z, 2.3);
      ctx.strokeStyle = `rgba(${V.syn.h},${0.12 + 0.6 * z})`; ctx.lineWidth = 0.8 + z * 2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    const K = 26;
    for (let k = -K; k <= K; k++) {
      ctx.strokeStyle = `rgba(${V.syn.v},${0.5 - Math.abs(k) / K * 0.38})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx + k * 7, hz); ctx.lineTo(cx + k * (W / 9), H); ctx.stroke();
    }
    const fade = ctx.createLinearGradient(0, hz, 0, hz + (H - hz) * 0.35); fade.addColorStop(0, `rgba(${V.syn.fade},.55)`); fade.addColorStop(1, `rgba(${V.syn.fade},0)`);
    ctx.fillStyle = fade; ctx.fillRect(0, hz, W, (H - hz) * 0.35);
  };

  // ---- Shared timing for the particle scenes ---------------------------------------------------
  let lastTick = 0;
  const dtOf = (now) => { const d = lastTick ? Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000)) : 0.016; lastTick = now; return d; };
  const clickAge = () => (performance.now() - click.t) / 1000;

  // ---- Constellation: a web of drifting nodes -------------------------------------------------------
  let con = null;
  const initCon = () => {
    const n = Math.round(Math.max(55, Math.min(150, (W * H) / 9500))), r = rng(seed ^ 0x5bd1);
    con = Array.from({ length: n }, (_, i) => ({ x: r() * W, y: r() * H, vx: (r() - 0.5) * 22, vy: (r() - 0.5) * 22, s: 0.9 + r() * 1.7, hub: r() < 0.14, c: cats.length ? cats[i % cats.length].color : '#9aa7ff', ph: r() * 6.28 }));
  };
  const drawCon = (t, now) => {
    if (!con) initCon();
    const dt = dtOf(now), K = V.con;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.35, 0, W * 0.5, H * 0.35, Math.max(W, H) * 0.8);
    bg.addColorStop(0, K.bg0); bg.addColorStop(1, '#04050f'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const mx = px * W, my = py * H, age = clickAge(), cx0 = click.x * W, cy0 = (1 - click.y) * H;
    const yShift = -Math.min(sy, H) * 0.15, L = Math.min(150, Math.max(95, W * 0.11)), L2 = L * L;
    for (const p of con) {
      const dx = mx - p.x, dy = my - (p.y + yShift), d2 = dx * dx + dy * dy;
      if (d2 < 48400 && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / 220) * 420 * dt; p.vx += (dx / d) * f; p.vy += (dy / d) * f; } // the pointer pulls nearby nodes in
      if (age < 1.4) { const ex = p.x - cx0, ey = p.y - cy0, ed = Math.sqrt(ex * ex + ey * ey) + 1, f = Math.exp(-age * 3) * 5200 * dt * Math.exp(-ed / 280); p.vx += (ex / ed) * f; p.vy += (ey / ed) * f; } // a click scatters them
      p.vx += Math.cos(t * 0.3 + p.ph) * 3 * dt; p.vy += Math.sin(t * 0.27 + p.ph) * 3 * dt;
      p.vx *= 0.99; p.vy *= 0.99;
      const sp = Math.hypot(p.vx, p.vy); if (sp > 110) { p.vx *= 110 / sp; p.vy *= 110 / sp; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < con.length; i++) {
      const a = con[i], ay = a.y + yShift;
      for (let j = i + 1; j < con.length; j++) {
        const b = con[j], dx = a.x - b.x, dy = ay - (b.y + yShift), d2 = dx * dx + dy * dy;
        if (d2 > L2) continue;
        ctx.strokeStyle = `rgba(${K.line},${(1 - Math.sqrt(d2) / L) * 0.5})`;
        ctx.beginPath(); ctx.moveTo(a.x, ay); ctx.lineTo(b.x, b.y + yShift); ctx.stroke();
      }
      const dx = mx - a.x, dy = my - ay, d2 = dx * dx + dy * dy;
      if (d2 < 36100) { ctx.strokeStyle = `rgba(${K.accent},${(1 - Math.sqrt(d2) / 190) * 0.7})`; ctx.beginPath(); ctx.moveTo(a.x, ay); ctx.lineTo(mx, my); ctx.stroke(); }
    }
    for (const p of con) {
      const y = p.y + yShift, tw = 0.55 + 0.45 * Math.sin(t * 1.5 + p.ph), r = p.s * (p.hub ? 1.9 : 1);
      if (p.hub) {
        const [cr, cg, cb] = rgb(p.c).map((v) => Math.round(v * 255)), g = ctx.createRadialGradient(p.x, y, 0, p.x, y, r * 7);
        g.addColorStop(0, `rgba(${cr},${cg},${cb},.55)`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, y, r * 7, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = `rgba(${K.node},${0.45 + 0.5 * tw})`; ctx.beginPath(); ctx.arc(p.x, y, r, 0, 6.283); ctx.fill();
    }
  };

  // ---- Warp: stars streaking toward you ------------------------------------------------------------------
  let warp = null, lastSy = 0;
  const initWarp = () => {
    const n = Math.round(Math.max(150, Math.min(340, (W * H) / 5200))), r = rng(seed ^ 0x9e37);
    warp = Array.from({ length: n }, () => ({ x: (r() - 0.5) * 2.4, y: (r() - 0.5) * 2.4, z: r() * 0.98 + 0.02, h: r() }));
  };
  const drawWarp = (t, now) => {
    if (!warp) initWarp();
    const dt = dtOf(now), K = V.warp, age = clickAge();
    const dsy = Math.abs(sy - lastSy); lastSy = sy;
    const speed = 0.11 + (age < 2.5 ? Math.exp(-age * 1.5) * 0.75 : 0) + Math.min(0.5, dsy * 0.004); // faster after a click or while scrolling
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const cx = W * (0.5 + (px - 0.5) * 0.14), cy = H * (0.42 + (py - 0.4) * 0.12) - Math.min(sy, H) * 0.08;
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    const gg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
    gg.addColorStop(0, `rgba(${K.glow},${0.22 + Math.min(0.3, speed * 0.4)})`); gg.addColorStop(1, `rgba(${K.glow},0)`);
    ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
    const S = Math.max(W, H) * 0.3;
    ctx.lineCap = 'round';
    for (const st of warp) {
      st.z -= speed * dt;
      const look = 0.02 + speed * 0.09;
      let sx = cx + (st.x / st.z) * S, sy2 = cy + (st.y / st.z) * S;
      if (st.z < 0.015 || sx < -60 || sx > W + 60 || sy2 < -60 || sy2 > H + 60) { st.x = (Math.random() - 0.5) * 2.4; st.y = (Math.random() - 0.5) * 2.4; st.z = 1; continue; }
      const z2 = Math.min(1.2, st.z + look), px2 = cx + (st.x / z2) * S, py2 = cy + (st.y / z2) * S, near = 1 - st.z;
      ctx.strokeStyle = `rgba(${st.h < 0.2 ? K.tint : '255,255,255'},${Math.min(1, near * 1.5 + 0.08)})`;
      ctx.lineWidth = 0.5 + near * 2.2;
      ctx.beginPath(); ctx.moveTo(px2, py2); ctx.lineTo(sx, sy2); ctx.stroke();
    }
  };

  // ---- Tides: layered waves under a sun or moon ----------------------------------------------------------
  const drawTides = (t) => {
    const K = V.tide;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const hz = H * 0.52 - Math.min(sy, H) * 0.12;
    const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, K.sky[0]); sky.addColorStop(0.6, K.sky[1]); sky.addColorStop(1, K.sky[2]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz + 1);
    const R = Math.min(W, H) * K.r, sx = W * K.x + (px - 0.5) * 30, sy0 = hz - H * K.up - R * 0.4;
    let g = ctx.createRadialGradient(sx, sy0, 0, sx, sy0, R * 6);
    g.addColorStop(0, `rgba(${K.glow},.5)`); g.addColorStop(1, `rgba(${K.glow},0)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 1);
    g = ctx.createLinearGradient(0, sy0 - R, 0, sy0 + R); g.addColorStop(0, K.disc[0]); g.addColorStop(1, K.disc[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy0, R, 0, 6.283); ctx.fill();
    const wat = ctx.createLinearGradient(0, hz, 0, H); wat.addColorStop(0, K.water[0]); wat.addColorStop(1, K.water[1]);
    ctx.fillStyle = wat; ctx.fillRect(0, hz, W, H - hz);
    // shimmering reflection under the sun
    for (let i = 0; i < 44; i++) {
      const u = i / 44, y = hz + 3 + Math.pow(u, 1.7) * (H - hz) * 0.85, w = R * (0.5 + u * 2.2) * (0.55 + 0.45 * Math.sin(t * 1.7 + i * 1.9));
      ctx.fillStyle = `rgba(${K.shimmer},${0.5 * (1 - u)})`;
      ctx.fillRect(sx + Math.sin(t * 0.9 + i) * (3 + i * 0.5) - w / 2, y, w, 1.4 + u * 3);
    }
    const phase = (px - 0.5) * 1.6;
    for (let k = 0; k < 5; k++) {
      const base = hz + (H - hz) * (0.06 + k * 0.2), amp = 5 + k * 7, f = 0.006 + k * 0.0011, sp = 0.4 + k * 0.28;
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W + 10; x += 10) ctx.lineTo(x, base + Math.sin(x * f + t * sp + k * 1.3 + phase) * amp + Math.sin(x * f * 2.3 - t * sp * 0.7 + k) * amp * 0.4);
      ctx.lineTo(W, H); ctx.closePath();
      const fill = ctx.createLinearGradient(0, base - amp, 0, H);
      fill.addColorStop(0, `rgba(${K.layer},${0.16 + k * 0.09})`); fill.addColorStop(1, `rgba(${K.layer},.02)`);
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + k * 0.025})`; ctx.lineWidth = 1; ctx.stroke();
    }
  };

  // ---- Engine -------------------------------------------------------------------------------
  let scene = 'calm', raf = 0, startT = performance.now(), frameN = 0, swapTimer = 0, resizeTimer = 0;
  const clock = (now) => (reduce ? 18 : (now - startT) / 1000 + 6);
  const drawNow = (now) => {
    const t = clock(now);
    if (GL_SCENES.has(scene) && gl) drawShader(scene, t);
    else if (scene === 'constellation') drawCon(t, now);
    else if (scene === 'warp') drawWarp(t, now);
    else if (scene === 'tides') drawTides(t);
    else if (scene === 'orbits') drawOrbits(t);
    else if (scene === 'aurora') drawAurora(t);
    else if (scene === 'synthwave') drawSynth(t);
  };
  const frame = (now) => {
    raf = 0;
    if (document.hidden || scene === 'calm') return;
    // With no pointer (touch, or an idle mouse) the view drifts on its own so a scene never sits still.
    if (!fine || now - lastMove > 2500) { tx = 0.5 + 0.24 * Math.sin(now / 6500); ty = 0.4 + 0.16 * Math.cos(now / 8200); }
    px += (tx - px) * 0.06; py += (ty - py) * 0.06;
    if ((scene === 'nebula' || scene === 'topo') && (frameN++ & 1)) { raf = requestAnimationFrame(frame); return; } // 30 fps is plenty for slow clouds
    drawNow(now);
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    c2d.width = Math.round(W * dpr); c2d.height = Math.round(H * dpr);
    const k = lowEnd ? 0.33 : 0.5;
    cgl.width = Math.max(2, Math.round(W * k)); cgl.height = Math.max(2, Math.round(H * k));
    if (gl) gl.viewport(0, 0, cgl.width, cgl.height);
    buildRidge(); buildSun(); con = null; warp = null;
  };
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { size(); if (scene !== 'calm') drawNow(performance.now()); }, 120); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf && !reduce && scene !== 'calm') raf = requestAnimationFrame(frame); });

  // ---- Mode: "shuffle" (a different scene on every refresh, the default) or one pinned scene ----
  const LAST = 'silverlight-home:last';
  const lastShown = () => { try { return localStorage.getItem(LAST); } catch { return null; } };
  const SHUFFLE = { id: 'shuffle', name: 'Shuffle', desc: 'A different scene, in a new palette, on every refresh. The default.' };
  let mode = 'shuffle';
  const pool = () => SCENES.filter((s) => s.id !== 'calm' && (!GL_SCENES.has(s.id) || (initGL() && getProg(s.id)))).map((s) => s.id);
  const pickShuffle = (avoid) => { const all = pool(), rest = all.filter((id) => id !== avoid), a = rest.length ? rest : all; return a[Math.floor(Math.random() * a.length)]; };

  const setScene = (id, instant = false) => {
    if (!SCENES.some((s) => s.id === id)) id = 'orbits';
    if (GL_SCENES.has(id) && !(initGL() && getProg(id))) id = 'orbits';
    try { localStorage.setItem(LAST, id); } catch { /* storage blocked */ } // so shuffle never repeats the same scene twice in a row
    clearTimeout(swapTimer); cancelAnimationFrame(raf); raf = 0;
    cgl.classList.remove('on'); c2d.classList.remove('on');
    const apply = () => {
      scene = id; document.documentElement.dataset.scene = id; updateUI();
      if (id === 'calm') return;
      startT = performance.now(); frameN = 0; lastTick = 0;
      if (GL_SCENES.has(id) && gl) gl.viewport(0, 0, cgl.width, cgl.height);
      if (id === 'constellation') initCon(); else if (id === 'warp') initWarp();
      drawNow(performance.now());
      (GL_SCENES.has(id) ? cgl : c2d).classList.add('on');
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    if (instant) apply(); else { updateUI(id); swapTimer = setTimeout(apply, 320); }
  };
  const choose = (id) => { // from the menu: Shuffle, or pin a scene
    mode = id; store(id);
    setScene(id === 'shuffle' ? pickShuffle(scene) : id);
  };

  // ---- Picker: a small "Background" menu bottom-left ----------------------------------------
  const wrap = document.createElement('div');
  wrap.className = 'scene';
  wrap.innerHTML = `
    <button type="button" class="scene-btn" aria-haspopup="true" aria-expanded="false" aria-controls="scene-menu"><span aria-hidden="true">🎨</span><span class="scene-label">Background: <b class="scene-name"></b></span></button>
    <div id="scene-menu" class="scene-menu" role="radiogroup" aria-label="Background scene" hidden>
      ${[SHUFFLE, ...SCENES].map((s) => `<button type="button" role="radio" aria-checked="false" data-id="${s.id}"><i class="sw sw-${s.id}" aria-hidden="true"></i><span><strong>${s.name}</strong><small>${s.desc}</small></span></button>`).join('')}
      <p class="scene-hint">Press <kbd>B</kbd> to peek at the next scene · click empty space for a ripple</p>
    </div>`;
  document.body.append(wrap);
  const btn = wrap.querySelector('.scene-btn'), menu = wrap.querySelector('.scene-menu'), nameEl = wrap.querySelector('.scene-name');
  function updateUI(pending) {
    const cur = pending || scene, nm = (SCENES.find((s) => s.id === cur) || SCENES[0]).name;
    nameEl.textContent = mode === 'shuffle' ? `Shuffle · ${nm}` : nm;
    menu.querySelectorAll('[role="radio"]').forEach((b) => { const on = b.dataset.id === mode; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  }
  const toggleMenu = (open) => {
    menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    if (open) { const cur = menu.querySelector('[aria-checked="true"]'); (cur || menu.querySelector('[role="radio"]')).focus(); }
  };
  btn.addEventListener('click', () => toggleMenu(menu.hidden));
  menu.addEventListener('click', (e) => { const b = e.target.closest('[role="radio"]'); if (b) choose(b.dataset.id); });
  menu.addEventListener('keydown', (e) => {
    const radios = [...menu.querySelectorAll('[role="radio"]')], i = radios.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); const n = radios[(i + 1) % radios.length]; n.focus(); choose(n.dataset.id); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const n = radios[(i - 1 + radios.length) % radios.length]; n.focus(); choose(n.dataset.id); }
    else if (e.key === 'Escape') { e.preventDefault(); toggleMenu(false); btn.focus(); }
  });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !wrap.contains(e.target)) toggleMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'b' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"], .pal')) return;
    const i = SCENES.findIndex((s) => s.id === scene);
    setScene(SCENES[(i + 1) % SCENES.length].id); // a peek for this visit only: the saved choice is unchanged
  });

  // ---- Go ----------------------------------------------------------------------------------------
  size();
  const qs = new URLSearchParams(location.search).get('scene');
  const savedMode = saved();
  mode = SCENES.some((s) => s.id === savedMode) ? savedMode : 'shuffle';
  const first = SCENES.some((s) => s.id === qs) ? qs : mode === 'shuffle' ? pickShuffle(lastShown()) : mode;
  setScene(first, true);
  window.Scenes = {
    set: (id) => choose(id), current: () => scene, mode: () => mode, list: SCENES.map((s) => s.id),
    variant: () => ({ neb: NEB_PALS.indexOf(V.neb.pal), orb: STARS.indexOf(V.orb.star), aur: AUR_SETS.indexOf(V.aur.set), syn: SYN.indexOf(V.syn) }),
  };
})();
