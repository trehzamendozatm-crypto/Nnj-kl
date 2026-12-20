// Fonds d'écran animés et interactifs : 207 modèles (35 gratuits) générés par 4 moteurs.
(function (root) {
'use strict';
const PALS = [
  { n: 'Néon', bg: '#07071a', c: ['#00e5ff', '#7c4dff', '#ff2d95'] },
  { n: 'Aurore', bg: '#03120f', c: ['#34f5a4', '#2dd4ff', '#a78bfa'] },
  { n: 'Braise', bg: '#120503', c: ['#ff7a00', '#ff2d2d', '#ffd000'] },
  { n: 'Océan', bg: '#02101f', c: ['#00b4ff', '#00ffd5', '#4d6bff'] },
  { n: 'Sakura', bg: '#190a14', c: ['#ff8fc7', '#ffc2e0', '#c77dff'] },
  { n: 'Or', bg: '#0f0b02', c: ['#ffd24a', '#ff9f1c', '#fff1b8'] },
  { n: 'Glace', bg: '#06101a', c: ['#d4f1ff', '#8fd3ff', '#ffffff'] },
  { n: 'Toxique', bg: '#070d02', c: ['#b6ff00', '#00ff7f', '#f6ff6b'] }
];
const P_MODES = [['follow', 'Suit le doigt'], ['trail', 'Traînée'], ['burst', 'Explosions'], ['orbit', 'Orbite'], ['swarm', 'Essaim'], ['fireworks', 'Feux d’artifice'], ['gravity', 'Gravité']];
const R_TYPES = [['ripples', 'Ondes'], ['constellation', 'Constellation'], ['grid', 'Grille élastique'], ['bubbles', 'Bulles'], ['rain', 'Pluie'], ['stars', 'Voyage stellaire'], ['fireflies', 'Lucioles'], ['lightning', 'Éclairs'], ['waves', 'Vagues']];
const S_FX = [['plasma', 'Plasma'], ['ripple', 'Ondes WebGL'], ['tunnel', 'Tunnel'], ['metaballs', 'Métaboules'], ['voronoi', 'Cristaux'], ['waves', 'Houle'], ['aurora', 'Aurore boréale'], ['kaleido', 'Kaléidoscope']];
const F_MODES = [['ink', 'Encre'], ['smoke', 'Fumée'], ['rainbow', 'Arc-en-ciel'], ['neon', 'Néon']];
const GROUPS = { p: 'Particules tactiles', r: 'Réactifs au toucher', s: 'Effets WebGL', f: 'Simulation de fluides' };

const LIST = [];
const add = (e, key, label, pi, free) => LIST.push({ id: e + '-' + key + '-' + pi, engine: e, key, pal: pi, free, group: GROUPS[e], name: label + ' · ' + PALS[pi].n, colors: [PALS[pi].bg, ...PALS[pi].c] });
P_MODES.forEach(([k, l]) => PALS.forEach((_, pi) => add('p', k, l, pi, pi < 2)));
R_TYPES.forEach(([k, l]) => PALS.slice(0, 7).forEach((_, pi) => add('r', k, l, pi, pi === 0)));
S_FX.forEach(([k, l]) => PALS.forEach((_, pi) => add('s', k, l, pi, pi === 0)));
F_MODES.forEach(([k, l]) => PALS.slice(0, 6).forEach((_, pi) => add('f', k, l, pi, pi === 0)));

const rnd = (a, b) => a + Math.random() * (b - a);
const rgba = (s, a) => { const n = parseInt(s.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const hex3 = s => { const n = parseInt(s.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

// ----- pointeur partagé (souris et tactile, sans bloquer le défilement)
const P = { x: 0, y: 0, dx: 0, dy: 0, down: false, seen: false, t: 0, taps: [] };
P.active = () => P.seen && performance.now() - P.t < 2500;
function setPos(x, y) { if (P.seen) { P.dx += x - P.x; P.dy += y - P.y; } P.x = x; P.y = y; P.seen = true; P.t = performance.now(); }
let wired = false;
function wire() {
  if (wired || typeof window === 'undefined') return; wired = true;
  const o = { passive: true };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') setPos(e.clientX, e.clientY); }, o);
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; P.down = true; setPos(e.clientX, e.clientY); P.taps.push([e.clientX, e.clientY]); }, o);
  addEventListener('pointerup', e => { if (e.pointerType !== 'touch') P.down = false; }, o);
  addEventListener('touchstart', e => { const t = e.touches[0]; P.seen = false; P.down = true; setPos(t.clientX, t.clientY); P.taps.push([t.clientX, t.clientY]); }, o);
  addEventListener('touchmove', e => { const t = e.touches[0]; setPos(t.clientX, t.clientY); }, o);
  addEventListener('touchend', () => { P.down = false; }, o);
  addEventListener('touchcancel', () => { P.down = false; }, o);
}

// ----- moteur 1 : particules (Canvas 2D)
function particles(cv, pal, mode) {
  const g = cv.getContext('2d'); if (!g) return null; const C = pal.c; let W = 0, H = 0, ps = [], rockets = [], idle = 0;
  const col = () => C[(Math.random() * 3) | 0];
  const fade = a => { g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(pal.bg, a); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; };
  const dot = (x, y, r, c, a) => { g.fillStyle = rgba(c, a); g.beginPath(); g.arc(x, y, Math.max(.3, r), 0, 6.2832); g.fill(); };
  const target = t => P.active() ? [P.x, P.y] : [W / 2 + Math.cos(t * .6) * W * .3, H / 2 + Math.sin(t * .8) * H * .25];
  function spawn(x, y, n, sp, life, grav) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.2832), v = rnd(sp * .3, sp); ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, k: 1 / rnd(life * .6, life), r: rnd(1.5, 3.5), c: col(), g: grav || 0 }); } }
  function init() {
    ps = []; rockets = []; const N = { follow: 150, swarm: 110, gravity: 80, orbit: 130 }[mode] || 0;
    for (let i = 0; i < N; i++) ps.push({ x: rnd(0, W), y: rnd(0, H), vx: 0, vy: 0, r: rnd(1.5, 4), c: col(), a: rnd(0, 6.28), s: rnd(.4, 1.6), d: rnd(30, Math.min(W, H) * .45) });
  }
  function live(dt) { ps = ps.filter(p => (p.life -= dt * p.k) > 0); for (const p of ps) { p.vy += p.g * dt; p.vx *= Math.pow(.25, dt); p.vy *= Math.pow(.25, dt); p.x += p.vx * dt; p.y += p.vy * dt; dot(p.x, p.y, p.r * p.life, p.c, p.life); } if (ps.length > 900) ps.splice(0, ps.length - 900); }
  return {
    resize(w, h) { W = w; H = h; init(); },
    frame(dt, t) {
      const [tx, ty] = target(t); const moved = Math.abs(P.dx) + Math.abs(P.dy);
      if (mode === 'follow') {
        fade(.22); const damp = Math.pow(.2, dt);
        for (const p of ps) { p.vx = (p.vx + ((tx - p.x) * 1.5 * p.s + Math.cos(t * p.s + p.a) * 60) * dt) * damp; p.vy = (p.vy + ((ty - p.y) * 1.5 * p.s + Math.sin(t * p.s + p.a) * 60) * dt) * damp; p.x += p.vx * dt * 3; p.y += p.vy * dt * 3; dot(p.x, p.y, p.r, p.c, .8); }
      } else if (mode === 'trail') {
        fade(.12); if (moved > 1) spawn(P.x, P.y, Math.min(8, 1 + (moved / 6 | 0)), 70, 1.4); else if (!P.active()) spawn(tx, ty, 2, 60, 1.4); live(dt);
      } else if (mode === 'burst') {
        fade(.2); for (const [x, y] of P.taps) spawn(x, y, 40, 300, 2); if (P.down && moved > 2) spawn(P.x, P.y, 3, 200, 1);
        if ((idle -= dt) < 0) { idle = rnd(.6, 1.4); spawn(rnd(0, W), rnd(0, H), 30, 240, 2); } live(dt);
      } else if (mode === 'orbit') {
        fade(.16); for (const p of ps) { p.a += p.s * dt * 1.4; const rr = p.d * (.6 + .4 * Math.sin(t + p.a * 2)), px = tx + Math.cos(p.a) * rr, py = ty + Math.sin(p.a) * rr * .65, k = Math.min(1, dt * 5); p.x += (px - p.x) * k; p.y += (py - p.y) * k; dot(p.x, p.y, p.r, p.c, .85); }
      } else if (mode === 'swarm') {
        fade(.25); g.lineWidth = 2;
        for (const p of ps) { p.vx += ((tx - p.x) * .8 + Math.cos(t * p.s * 2 + p.a) * 120) * dt; p.vy += ((ty - p.y) * .8 + Math.sin(t * p.s * 2 + p.a) * 120) * dt; const v = Math.hypot(p.vx, p.vy), mx = 240; if (v > mx) { p.vx *= mx / v; p.vy *= mx / v; } p.x += p.vx * dt; p.y += p.vy * dt; g.strokeStyle = rgba(p.c, .85); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .06, p.y - p.vy * .06); g.stroke(); }
      } else if (mode === 'fireworks') {
        fade(.18); for (const [x, y] of P.taps) rockets.push({ x: x + rnd(-30, 30), y: H, tx: x, ty: y, c: col() });
        if ((idle -= dt) < 0) { idle = rnd(.9, 1.8); rockets.push({ x: rnd(W * .15, W * .85), y: H, tx: rnd(W * .15, W * .85), ty: rnd(H * .12, H * .5), c: col() }); }
        rockets = rockets.filter(r => { const dx = r.tx - r.x, dy = r.ty - r.y, d = Math.hypot(dx, dy); if (d < 14) { spawn(r.x, r.y, 60, 260, 1.4, 160); return false; } r.x += dx / d * 560 * dt; r.y += dy / d * 560 * dt; dot(r.x, r.y, 2.5, r.c, 1); return true; });
        live(dt);
      } else if (mode === 'gravity') {
        fade(.3);
        for (const p of ps) { p.vy += 520 * dt; if (P.active()) { const dx = p.x - P.x, dy = p.y - P.y, d = Math.hypot(dx, dy); if (d < 130 && d > 1) { const f = (1 - d / 130) * 1400 * dt; p.vx += dx / d * f; p.vy += dy / d * f; } } p.x += p.vx * dt; p.y += p.vy * dt; const r = p.r * 4; if (p.y > H - r) { p.y = H - r; p.vy *= -.8; if (Math.abs(p.vy) < 40) p.vy = -rnd(200, 700); } if (p.x < r) { p.x = r; p.vx *= -.8; } if (p.x > W - r) { p.x = W - r; p.vx *= -.8; } dot(p.x, p.y, r, p.c, .75); }
      }
    }
  };
}

// ----- moteur 2 : réactifs au toucher (Canvas 2D)
function reactive(cv, pal, type) {
  const g = cv.getContext('2d'); if (!g) return null; const C = pal.c; let W = 0, H = 0, S = [], aux = [], idle = 0, flash = 0, lastRing = [0, 0];
  const col = () => C[(Math.random() * 3) | 0];
  const bg = a => { g.globalCompositeOperation = 'source-over'; g.fillStyle = rgba(pal.bg, a); g.fillRect(0, 0, W, H); };
  const wander = t => P.active() ? [P.x, P.y] : [W / 2 + Math.cos(t * .5) * W * .35, H / 2 + Math.sin(t * .7) * H * .3];
  const glow = document.createElement('canvas'); glow.width = glow.height = 32;
  { const q = glow.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); }
  const tinted = {}; const sprite = c => tinted[c] || (tinted[c] = (() => { const k = document.createElement('canvas'); k.width = k.height = 32; const q = k.getContext('2d'); q.drawImage(glow, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, 32, 32); return k; })());
  function bolt(x1, y1, x2, y2, depth) { let pts = [[x1, y1], [x2, y2]], off = Math.hypot(x2 - x1, y2 - y1) * .25; for (let i = 0; i < depth; i++) { const n = [pts[0]]; for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], b = pts[j]; n.push([(a[0] + b[0]) / 2 + rnd(-off, off), (a[1] + b[1]) / 2 + rnd(-off, off)], b); } pts = n; off *= .5; } return pts; }
  function init() {
    S = []; aux = []; const n = { constellation: 80, bubbles: 45, rain: 130, stars: 220, fireflies: 60 }[type] || 0;
    for (let i = 0; i < n; i++) {
      if (type === 'constellation') S.push({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-25, 25), vy: rnd(-25, 25) });
      else if (type === 'bubbles') S.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(6, 28), vy: rnd(20, 60), w: rnd(0, 6.28), c: col() });
      else if (type === 'rain') S.push({ x: rnd(0, W), y: rnd(-H, H), l: rnd(12, 30), v: rnd(600, 1000), c: col() });
      else if (type === 'stars') S.push({ x: rnd(-1, 1), y: rnd(-1, 1), z: rnd(.05, 1), c: col() });
      else if (type === 'fireflies') S.push({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-20, 20), vy: rnd(-20, 20), b: rnd(1, 3), ph: rnd(0, 6), c: col() });
    }
  }
  return {
    resize(w, h) { W = w; H = h; init(); },
    frame(dt, t) {
      const [tx, ty] = wander(t), moved = Math.abs(P.dx) + Math.abs(P.dy);
      if (type === 'ripples') {
        bg(1); for (const [x, y] of P.taps) aux.push({ x, y, r: 0, c: col(), m: 300 });
        if (moved > 0 && Math.hypot(P.x - lastRing[0], P.y - lastRing[1]) > 45) { lastRing = [P.x, P.y]; aux.push({ x: P.x, y: P.y, r: 0, c: col(), m: 200 }); }
        if ((idle -= dt) < 0) { idle = rnd(.8, 1.6); aux.push({ x: rnd(0, W), y: rnd(0, H), r: 0, c: col(), m: 220 }); }
        aux = aux.filter(o => (o.r += dt * 190) < o.m); g.lineWidth = 2.5;
        for (const o of aux) for (let k = 0; k < 2; k++) { const r = o.r - k * 22; if (r <= 0) continue; g.strokeStyle = rgba(o.c, (1 - o.r / o.m) * (k ? .5 : 1)); g.beginPath(); g.arc(o.x, o.y, r, 0, 6.2832); g.stroke(); }
      } else if (type === 'constellation') {
        bg(1); const me = { x: tx, y: ty }; g.lineWidth = 1;
        for (const p of S) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy); if (d < 200 && d > 1) { p.x += dx / d * 30 * dt; p.y += dy / d * 30 * dt; } }
        for (let i = 0; i < S.length; i++) { const a = S[i]; for (let j = i + 1; j < S.length; j++) { const b = S[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 120) { g.strokeStyle = rgba(C[0], (1 - d / 120) * .55); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } } const d = Math.hypot(a.x - me.x, a.y - me.y); if (d < 190) { g.strokeStyle = rgba(C[1], (1 - d / 190) * .9); g.lineWidth = 1.6; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(me.x, me.y); g.stroke(); g.lineWidth = 1; } g.fillStyle = rgba(C[2], .9); g.beginPath(); g.arc(a.x, a.y, 2.2, 0, 6.2832); g.fill(); }
      } else if (type === 'grid') {
        bg(1); const sp = 30, cols = Math.ceil(W / sp) + 1, rows = Math.ceil(H / sp) + 1;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * sp, y = r * sp, dx = x - tx, dy = y - ty, d = Math.hypot(dx, dy), k = d < 160 ? Math.pow(1 - d / 160, 2) * (P.down ? 90 : 55) : 0, ox = d > 0 ? dx / d * k : 0, oy = d > 0 ? dy / d * k : 0, m = Math.min(1, k / 40); g.fillStyle = rgba(m > .5 ? C[1] : C[0], .35 + m * .65); g.beginPath(); g.arc(x + ox, y + oy, 1.6 + m * 2.6, 0, 6.2832); g.fill(); }
      } else if (type === 'bubbles') {
        bg(1);
        for (const b of S) {
          b.y -= b.vy * dt; b.x += Math.sin(t + b.w) * 14 * dt; let pop = b.y < -b.r;
          if (P.active() && Math.hypot(b.x - P.x, b.y - P.y) < b.r + 8) pop = true; for (const [x, y] of P.taps) if (Math.hypot(b.x - x, b.y - y) < 60) pop = true;
          if (pop) { if (b.y > -b.r) for (let k = 0; k < 8; k++) aux.push({ x: b.x, y: b.y, vx: rnd(-90, 90), vy: rnd(-90, 90), l: 1, c: b.c }); b.y = H + b.r; b.x = rnd(0, W); }
          g.strokeStyle = rgba(b.c, .8); g.fillStyle = rgba(b.c, .12); g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.2832); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(b.x - b.r * .35, b.y - b.r * .35, b.r * .16, 0, 6.2832); g.fill();
        }
        aux = aux.filter(o => (o.l -= dt * 2.2) > 0); for (const o of aux) { o.x += o.vx * dt; o.y += o.vy * dt; g.fillStyle = rgba(o.c, o.l); g.fillRect(o.x, o.y, 3, 3); }
      } else if (type === 'rain') {
        bg(.32); g.lineWidth = 1.5;
        for (const d of S) { d.y += d.v * dt; d.x -= 60 * dt; let hit = null; if (P.active() && d.y > P.y - 36 && d.y < P.y - 20 && Math.abs(d.x - P.x) < 70) hit = [d.x, d.y]; if (d.y > H) hit = [d.x, H]; if (hit) { aux.push({ x: hit[0], y: hit[1], r: 0, c: d.c }); d.y = rnd(-200, 0); d.x = rnd(0, W + 80); } g.strokeStyle = rgba(d.c, .7); g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + 4, d.y - d.l); g.stroke(); }
        for (const [x, y] of P.taps) aux.push({ x, y, r: 0, c: col(), big: 1 }); aux = aux.filter(o => (o.r += dt * (o.big ? 160 : 70)) < (o.big ? 110 : 26));
        for (const o of aux) { g.strokeStyle = rgba(o.c, 1 - o.r / (o.big ? 110 : 26)); g.beginPath(); g.ellipse(o.x, o.y, o.r, o.r * .4, 0, 0, 6.2832); g.stroke(); }
      } else if (type === 'stars') {
        bg(.35); const sp = .22 + (P.down ? 1.1 : 0), cx = W / 2 + ((P.active() ? P.x : W / 2) - W / 2) * .5, cy = H / 2 + ((P.active() ? P.y : H / 2) - H / 2) * .5, sc = Math.min(W, H) * .8;
        for (const s of S) { const z0 = s.z; s.z -= sp * dt; if (s.z <= .02) { s.x = rnd(-1, 1); s.y = rnd(-1, 1); s.z = 1; continue; } const x0 = cx + s.x / z0 * sc * .1 * 5, y0 = cy + s.y / z0 * sc * .1 * 5, x1 = cx + s.x / s.z * sc * .1 * 5, y1 = cy + s.y / s.z * sc * .1 * 5; g.strokeStyle = rgba(s.c, Math.min(1, 1.2 - s.z)); g.lineWidth = 2.4 * (1 - s.z) + .4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      } else if (type === 'fireflies') {
        bg(1); g.globalCompositeOperation = 'lighter';
        for (const f of S) { f.vx += rnd(-60, 60) * dt; f.vy += rnd(-60, 60) * dt; if (P.active()) { const dx = P.x - f.x, dy = P.y - f.y, d = Math.hypot(dx, dy); if (d < 240 && d > 5) { f.vx += dx / d * 90 * dt; f.vy += dy / d * 90 * dt; } } const v = Math.hypot(f.vx, f.vy); if (v > 70) { f.vx *= 70 / v; f.vy *= 70 / v; } f.x = (f.x + f.vx * dt + W) % W; f.y = (f.y + f.vy * dt + H) % H; const a = .35 + .65 * Math.max(0, Math.sin(t * f.b + f.ph)); g.globalAlpha = a; g.drawImage(sprite(f.c), f.x - 14, f.y - 14, 28, 28); }
        g.globalAlpha = 1;
      } else if (type === 'lightning') {
        bg(.28); flash *= Math.pow(.01, dt);
        if (flash > .02) { g.fillStyle = rgba(C[0], flash * .07); g.fillRect(0, 0, W, H); }
        const fire = (x2, y2) => { const x1 = rnd(W * .1, W * .9); aux.push({ pts: bolt(x1, 0, x2, y2, 6), l: 1, c: col() }); flash = 1; };
        for (const [x, y] of P.taps) fire(x, y); if ((idle -= dt) < 0) { idle = rnd(1.6, 3.4); fire(P.active() ? P.x : rnd(0, W), P.active() ? P.y : rnd(H * .5, H)); }
        aux = aux.filter(b => (b.l -= dt * 2.6) > 0); g.lineJoin = 'round';
        for (const b of aux) { g.shadowColor = b.c; g.shadowBlur = 18; g.strokeStyle = rgba('#ffffff', b.l); g.lineWidth = 2.2; g.beginPath(); b.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
        g.shadowBlur = 0;
      } else if (type === 'waves') {
        bg(1); const n = 5;
        for (let i = 0; i < n; i++) {
          const base = H * (.42 + i * .1), amp = 14 + i * 5 + (P.down ? 18 : 0); g.fillStyle = rgba(C[i % 3], .22); g.beginPath(); g.moveTo(0, H);
          for (let x = 0; x <= W; x += 8) { const bump = P.active() ? Math.exp(-Math.pow((x - P.x) / 110, 2)) * (P.y - base) * .45 : 0; g.lineTo(x, base + Math.sin(x * (.008 + i * .002) + t * (.7 + i * .25) + i) * amp + bump); }
          g.lineTo(W, H); g.closePath(); g.fill();
        }
      }
    }
  };
}

// ----- moteur 3 : effets WebGL (fragment shaders)
const FX = {
  plasma: `float v=sin(p.x*3.+T)+sin(p.y*4.-T*1.3)+sin((p.x+p.y)*3.+T*.7)+sin(length(p-m)*6.-T*2.)*(.6+D);v=v*.25+.5;
 vec3 c=mix(A,B,smoothstep(0.,.5,v));c=mix(c,C,smoothstep(.5,1.,v));col=mix(BG,c,.85);`,
  ripple: `float d=length(p-m);float w=sin(d*18.-T*3.)*exp(-d*1.5)*(.5+D*1.5);float base=.5+.5*sin(p.x*2.+T*.3)*sin(p.y*2.-T*.2);
 col=mix(BG,mix(A,B,base),.35+.3*base);col+=C*w*.6;col+=A*exp(-d*3.)*.4*(.5+D);`,
  tunnel: `vec2 q=p-m*.5;float a=atan(q.y,q.x);float r=length(q)+1e-3;float u=.3/r+T*.4+D;float f=sin(u*8.)*sin(a/3.14159*6.);
 vec3 c=mix(A,B,.5+.5*f);c=mix(c,C,smoothstep(.6,1.,.5+.5*f)*.6);col=mix(BG,c,clamp(r*1.4,0.,1.));`,
  metaballs: `float s=0.;for(int i=0;i<5;i++){float fi=float(i);vec2 c=vec2(sin(T*.4+fi*1.7),cos(T*.5+fi*2.3))*vec2(.9,.6);s+=.06/(dot(p-c,p-c)+1e-3);}
 s+=(.08+.08*D)/(dot(p-m,p-m)+1e-3);float e=smoothstep(.8,1.2,s);col=mix(BG,mix(A,B,clamp(s*.3,0.,1.)),e);col+=C*smoothstep(1.2,3.,s)*.5;`,
  voronoi: `vec2 q=gl_FragCoord.xy/R.y*4.;vec2 mm=M*vec2(R.x/R.y,1.)*4.;vec2 i=floor(q),f=fract(q);float md=8.;vec2 mp=vec2(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(i+g);o=.5+.5*sin(T+6.2831*o);vec2 r=g+o-f;float d=dot(r,r);if(d<md){md=d;mp=o;}}
 float dm=length(q-mm);vec3 c=mix(A,B,mp.x);c=mix(c,C,mp.y*.6);c*=.35+.65*(1.-sqrt(md));c+=C*exp(-dm*(1.5-D*.8))*.5;col=mix(BG,c,.9);`,
  waves: `vec3 c=BG;for(int i=0;i<5;i++){float fi=float(i);float amp=.12+.1*exp(-abs(p.x-m.x)*2.)*(.5+D);float w=sin(p.x*(2.+fi)+T*(.5+fi*.2)+fi)*amp-.6+fi*.3;float e=smoothstep(0.,.02,p.y-w);c=mix(c,mix(A,B,fi/4.),(1.-e)*.35);}
 col=c+C*.05*exp(-abs(p.y-m.y)*3.)*(.5+D);`,
  aurora: `vec3 c=BG;for(int i=0;i<3;i++){float fi=float(i);float x=p.x+m.x*.3+sin(p.y*1.5+T*.3+fi)*.3;float cur=pow(max(0.,sin(x*2.+fi*2.+T*.2)),4.)*smoothstep(-1.,.8,p.y)*(1.-smoothstep(.2,1.4,p.y));
 c+=(fi<.5?A:fi<1.5?B:C)*cur*(.8+.6*D);}col=c;`,
  kaleido: `vec2 q=p-m*.3;float a=atan(q.y,q.x),r=length(q);float k=6.;a=abs(mod(a,6.2831/k)-3.1415/k);vec2 u=r*vec2(cos(a),sin(a));
 float f=sin(u.x*8.+T)+sin(u.y*8.-T*1.2)+sin(r*10.-T*2.+D*4.);f=f*.25+.5;vec3 c=mix(mix(A,B,f),C,smoothstep(.7,1.,f));col=mix(BG,c,.9);`
};
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = fx => `precision mediump float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float D;uniform vec3 A,B,C,BG;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec2 m=(M*2.-1.)*vec2(R.x/R.y,1.);vec3 col=BG;
${FX[fx]}
gl_FragColor=vec4(col,1.);}`;
function compile(gl, type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
function program(gl, vs, fs) { const v = compile(gl, gl.VERTEX_SHADER, vs), f = compile(gl, gl.FRAGMENT_SHADER, fs); if (!v || !f) return null; const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; } return p; }
function shaderFx(cv, pal, fx) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return null;
  const pr = program(gl, VS, FS(fx)); if (!pr) return null; gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n); const L = { R: u('R'), T: u('T'), M: u('M'), D: u('D') };
  gl.uniform3fv(u('A'), hex3(pal.c[0])); gl.uniform3fv(u('B'), hex3(pal.c[1])); gl.uniform3fv(u('C'), hex3(pal.c[2])); gl.uniform3fv(u('BG'), hex3(pal.bg));
  let W = 1, H = 1, mx = .5, my = .5, dn = 0, tx = .5, ty = .5;
  return {
    resize(w, h) { W = w; H = h; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(L.R, cv.width, cv.height); },
    frame(dt, t) {
      if (P.seen) { tx = P.x / W; ty = 1 - P.y / H; } else { tx = .5 + Math.cos(t * .4) * .3; ty = .5 + Math.sin(t * .5) * .25; }
      if (!P.active() && P.seen) { tx = .5 + Math.cos(t * .4) * .3; ty = .5 + Math.sin(t * .5) * .25; }
      const k = Math.min(1, dt * 6); mx += (tx - mx) * k; my += (ty - my) * k; dn += ((P.down ? 1 : 0) - dn) * Math.min(1, dt * 8);
      gl.uniform1f(L.T, t); gl.uniform2f(L.M, mx, my); gl.uniform1f(L.D, dn); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
  };
}

// ----- moteur 4 : simulation de fluide (Navier-Stokes sur GPU, WebGL2)
const FV = `#version 300 es
in vec2 a;out vec2 vUv,vL,vR,vT,vB;uniform vec2 ts;void main(){vUv=a*.5+.5;vL=vUv-vec2(ts.x,0.);vR=vUv+vec2(ts.x,0.);vT=vUv+vec2(0.,ts.y);vB=vUv-vec2(0.,ts.y);gl_Position=vec4(a,0.,1.);}`;
const FH = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 vUv,vL,vR,vT,vB;out vec4 o;`;
const FSH = {
  splat: `uniform sampler2D uT;uniform float ar,rad;uniform vec3 col;uniform vec2 pt;void main(){vec2 p=vUv-pt;p.x*=ar;vec3 s=exp(-dot(p,p)/rad)*col;o=vec4(texture(uT,vUv).xyz+s,1.);}`,
  adv: `uniform sampler2D uV,uS;uniform vec2 ts;uniform float dt,dis;void main(){vec2 c=vUv-dt*texture(uV,vUv).xy*ts;o=texture(uS,c)/(1.+dis*dt);}`,
  div: `uniform sampler2D uV;void main(){float L=texture(uV,vL).x,R=texture(uV,vR).x,T=texture(uV,vT).y,B=texture(uV,vB).y;vec2 C=texture(uV,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}`,
  curl: `uniform sampler2D uV;void main(){float L=texture(uV,vL).y,R=texture(uV,vR).y,T=texture(uV,vT).x,B=texture(uV,vB).x;o=vec4(.5*(R-L-T+B),0.,0.,1.);}`,
  vort: `uniform sampler2D uV,uC;uniform float curl,dt;void main(){float L=texture(uC,vL).x,R=texture(uC,vR).x,T=texture(uC,vT).x,B=texture(uC,vB).x,C=texture(uC,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+.0001;f*=curl*C;f.y*=-1.;vec2 v=texture(uV,vUv).xy+f*dt;o=vec4(clamp(v,-1000.,1000.),0.,1.);}`,
  pres: `uniform sampler2D uP,uD;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;o=vec4((L+R+B+T-texture(uD,vUv).x)*.25,0.,0.,1.);}`,
  grad: `uniform sampler2D uP,uV;void main(){float L=texture(uP,vL).x,R=texture(uP,vR).x,T=texture(uP,vT).x,B=texture(uP,vB).x;vec2 v=texture(uV,vUv).xy-vec2(R-L,T-B);o=vec4(v,0.,1.);}`,
  clear: `uniform sampler2D uT;uniform float v;void main(){o=v*texture(uT,vUv);}`,
  show: `uniform sampler2D uT;uniform vec3 bg;uniform float gain;void main(){vec3 c=texture(uT,vUv).rgb*gain;o=vec4(bg+c/(1.+c*.35),1.);}`
};
function fluid(cv, pal, mode) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  const pg = {}; for (const k in FSH) { pg[k] = program(gl, FV, FH + FSH[k]); if (!pg[k]) return null; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const cfg = { ink: { dis: .6, curl: 22, rad: .0018, gain: 1.1, auto: 2.2 }, smoke: { dis: 1.4, curl: 12, rad: .0035, gain: .9, auto: 2.6 }, rainbow: { dis: .8, curl: 28, rad: .0016, gain: 1.15, auto: 1.8 }, neon: { dis: 1.6, curl: 40, rad: .0012, gain: 1.5, auto: 1.4 } }[mode];
  const colors = pal.c.map(hex3); let hue = 0;
  const hsv = h => { const i = Math.floor(h * 6), f = h * 6 - i, q = 1 - f; return [[1, f, 0], [q, 1, 0], [0, 1, f], [0, q, 1], [f, 0, 1], [1, 0, q]][i % 6]; };
  function tex(w, h, ifmt, fmt, type) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h, ts: [1 / w, 1 / h] }; }
  function dbl(w, h, a, b, c) { let x = tex(w, h, a, b, c), y = tex(w, h, a, b, c); return { get r() { return x; }, get w() { return y; }, swap() { [x, y] = [y, x]; } }; }
  let vel, dye, prs, dvg, crl, SW = 0, SH = 0, ok = true;
  const HF = gl.HALF_FLOAT;
  function build(w, h) {
    const asp = w / h, sim = asp > 1 ? [Math.round(128 * asp), 128] : [128, Math.round(128 / asp)], dy = asp > 1 ? [Math.round(512 * asp), 512] : [512, Math.round(512 / asp)];
    vel = dbl(sim[0], sim[1], gl.RG16F, gl.RG, HF); dye = dbl(dy[0], dy[1], gl.RGBA16F, gl.RGBA, HF); prs = dbl(sim[0], sim[1], gl.R16F, gl.RED, HF); dvg = tex(sim[0], sim[1], gl.R16F, gl.RED, HF); crl = tex(sim[0], sim[1], gl.R16F, gl.RED, HF);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) ok = false;
  }
  function use(name) { gl.useProgram(pg[name]); return n => gl.getUniformLocation(pg[name], n); }
  function bindT(u, unit, tx) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx.t); gl.uniform1i(u, unit); }
  function blit(dst) { if (dst) { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function splat(x, y, dx, dy, c, big) {
    let u = use('splat'); gl.uniform2fv(u('ts'), vel.r.ts); gl.uniform1f(u('ar'), SW / SH); gl.uniform2f(u('pt'), x, y); gl.uniform1f(u('rad'), cfg.rad * (big ? 3 : 1) * (SW / SH > 1 ? 1 : SW / SH));
    bindT(u('uT'), 0, vel.r); gl.uniform3f(u('col'), dx, dy, 0); blit(vel.w); vel.swap();
    bindT(u('uT'), 0, dye.r); gl.uniform2fv(u('ts'), dye.r.ts); gl.uniform3f(u('col'), c[0], c[1], c[2]); blit(dye.w); dye.swap();
  }
  const pick = () => mode === 'rainbow' ? hsv((hue += .07) % 1).map(v => v * .55) : mode === 'smoke' ? (() => { const c = colors[(Math.random() * 3) | 0]; return [.25 + c[0] * .4, .25 + c[1] * .4, .25 + c[2] * .4]; })() : colors[(Math.random() * 3) | 0].map(v => v * (mode === 'neon' ? .9 : .6));
  let idle = 0, lp = null;
  return {
    resize(w, h) { SW = w; SH = h; build(Math.max(2, cv.width), Math.max(2, cv.height)); },
    frame(dt, t) {
      if (!ok) return; dt = Math.min(dt, 1 / 60); gl.disable(gl.BLEND);
      if (P.seen && (P.dx || P.dy)) { splat(P.x / SW, 1 - P.y / SH, P.dx * 6, -P.dy * 6, pick(), P.down); }
      for (const [x, y] of P.taps) { const a = Math.random() * 6.28; splat(x / SW, 1 - y / SH, Math.cos(a) * 900, Math.sin(a) * 900, pick(), true); }
      if (!P.active() && (idle -= dt) < 0) { idle = cfg.auto * Math.random() + .5; const a = Math.random() * 6.28; splat(Math.random(), Math.random(), Math.cos(a) * 1200, Math.sin(a) * 1200, pick(), true); }
      let u = use('curl'); gl.uniform2fv(u('ts'), vel.r.ts); bindT(u('uV'), 0, vel.r); blit(crl);
      u = use('vort'); gl.uniform2fv(u('ts'), vel.r.ts); bindT(u('uV'), 0, vel.r); bindT(u('uC'), 1, crl); gl.uniform1f(u('curl'), cfg.curl); gl.uniform1f(u('dt'), dt); blit(vel.w); vel.swap();
      u = use('div'); gl.uniform2fv(u('ts'), vel.r.ts); bindT(u('uV'), 0, vel.r); blit(dvg);
      u = use('clear'); gl.uniform2fv(u('ts'), prs.r.ts); bindT(u('uT'), 0, prs.r); gl.uniform1f(u('v'), .8); blit(prs.w); prs.swap();
      u = use('pres'); gl.uniform2fv(u('ts'), vel.r.ts); bindT(u('uD'), 1, dvg); for (let i = 0; i < 20; i++) { bindT(u('uP'), 0, prs.r); blit(prs.w); prs.swap(); }
      u = use('grad'); gl.uniform2fv(u('ts'), vel.r.ts); bindT(u('uP'), 0, prs.r); bindT(u('uV'), 1, vel.r); blit(vel.w); vel.swap();
      u = use('adv'); gl.uniform2fv(u('ts'), vel.r.ts); bindT(u('uV'), 0, vel.r); bindT(u('uS'), 1, vel.r); gl.uniform1f(u('dt'), dt); gl.uniform1f(u('dis'), .2); blit(vel.w); vel.swap();
      gl.uniform2fv(u('ts'), vel.r.ts); bindT(u('uV'), 0, vel.r); bindT(u('uS'), 1, dye.r); gl.uniform1f(u('dis'), cfg.dis); blit(dye.w); dye.swap();
      u = use('show'); gl.uniform2fv(u('ts'), dye.r.ts); bindT(u('uT'), 0, dye.r); gl.uniform3fv(u('bg'), hex3(pal.bg)); gl.uniform1f(u('gain'), cfg.gain); blit(null);
    },
    destroy() { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
  };
}

// ----- pilotage
let cur = null;
function stop() {
  if (!cur) return; cancelAnimationFrame(cur.raf); removeEventListener('resize', cur.onResize); try { cur.eng.destroy && cur.eng.destroy(); } catch {}
  cur.cv.remove(); cur = null;
}
function start(id) {
  stop(); wire(); const w = LIST.find(x => x.id === id); if (!w) return false;
  const cv = document.createElement('canvas'); cv.id = 'wall'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  const bg = document.getElementById('bg'); if (bg) bg.after(cv); else document.body.prepend(cv);
  const pal = PALS[w.pal], mk = { p: particles, r: reactive, s: shaderFx, f: fluid }[w.engine];
  const eng = mk(cv, pal, w.key); if (!eng) { cv.remove(); return false; }
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5), q = w.engine === 'p' || w.engine === 'r' ? 1 : w.engine === 's' ? .6 : .75;
  function onResize() {
    const W = innerWidth, H = innerHeight; cv.width = Math.max(2, Math.floor(W * dpr * q)); cv.height = Math.max(2, Math.floor(H * dpr * q));
    if (w.engine === 'p' || w.engine === 'r') { const g = cv.getContext('2d'); g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); }
    eng.resize(W, H);
  }
  cur = { cv, eng, raf: 0, last: performance.now(), onResize, id };
  onResize(); addEventListener('resize', onResize);
  const loop = now => {
    if (!cur || cur.cv !== cv) return; cur.raf = requestAnimationFrame(loop);
    if (document.hidden) { cur.last = now; return; }
    const dt = Math.min(.05, (now - cur.last) / 1000 || .016); cur.last = now;
    try { eng.frame(dt, now / 1000); } catch (e) { console.warn(e); stop(); return; }
    P.taps.length = 0; P.dx = P.dy = 0;
  };
  cur.raf = requestAnimationFrame(loop); return true;
}
root.Walls = {
  list: LIST, groups: GROUPS, start, stop, current: () => cur && cur.id,
  find: id => LIST.find(x => x.id === id), isFree: id => !!(LIST.find(x => x.id === id) || {}).free,
  swatch: w => `linear-gradient(135deg,${w.colors[0]} 0%,${w.colors[1]} 45%,${w.colors[2]} 75%,${w.colors[3]} 100%)`
};
})(typeof window !== 'undefined' ? window : globalThis);
