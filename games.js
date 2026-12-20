// 17 jeux jouables. Aucune dépendance. Les parties "logique" sont testables sans navigateur.
(function (root) {
'use strict';
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('g_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('g_' + k, JSON.stringify(v)); } catch {} }
};

// ---------- logique pure ----------
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function tttWin(b) {
  for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return { w: b[a], line: [a, c, d] };
  return b.every(Boolean) ? { w: 'D' } : null;
}
function tttMinimax(b, turn, d = 0) {
  const r = tttWin(b); if (r) return r.w === 'O' ? 10 - d : r.w === 'X' ? d - 10 : 0;
  let best = turn === 'O' ? -99 : 99;
  for (let i = 0; i < 9; i++) if (!b[i]) {
    b[i] = turn; const s = tttMinimax(b, turn === 'O' ? 'X' : 'O', d + 1); b[i] = '';
    if (turn === 'O' ? s > best : s < best) best = s;
  }
  return best;
}
function tttBot(b, level) {
  const free = []; b.forEach((v, i) => { if (!v) free.push(i); });
  if (level === 'easy' || (level === 'mid' && Math.random() < .4)) return pick(free);
  let best = -99, moves = [];
  for (const i of free) { b[i] = 'O'; const s = tttMinimax(b, 'X', 1); b[i] = ''; if (s > best) { best = s; moves = [i]; } else if (s === best) moves.push(i); }
  return pick(moves);
}
const CW = 7, CH = 6;
function c4drop(b, c, p) { for (let r = CH - 1; r >= 0; r--) if (!b[r * CW + c]) { b[r * CW + c] = p; return r; } return -1; }
function c4win(b, p) {
  const dirs = [[0,1],[1,0],[1,1],[1,-1]];
  for (let r = 0; r < CH; r++) for (let c = 0; c < CW; c++) {
    if (b[r * CW + c] !== p) continue;
    for (const [dr, dc] of dirs) {
      const cells = [];
      for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= CH || cc < 0 || cc >= CW || b[rr * CW + cc] !== p) break; cells.push(rr * CW + cc); }
      if (cells.length === 4) return cells;
    }
  }
  return null;
}
const c4valid = b => [3,2,4,1,5,0,6].filter(c => !b[c]);
function c4eval(b, p) {
  let s = 0; for (let r = 0; r < CH; r++) if (b[r * CW + 3] === p) s += 3;
  for (let r = 0; r < CH; r++) for (let c = 0; c < CW; c++) for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
    const e = r + dr * 3, f = c + dc * 3; if (e < 0 || e >= CH || f < 0 || f >= CW) continue;
    let n = 0, m = 0; for (let k = 0; k < 4; k++) { const v = b[(r + dr * k) * CW + c + dc * k]; if (v === p) n++; else if (v) m++; }
    if (m === 0) { if (n === 3) s += 5; else if (n === 2) s += 2; } else if (n === 0 && m === 3) s -= 4;
  }
  return s;
}
function c4neg(b, d, a, be, p) {
  const o = p === 1 ? 2 : 1;
  if (c4win(b, o)) return -1e5 - d;
  const v = c4valid(b); if (!v.length) return 0;
  if (d === 0) return c4eval(b, p) - c4eval(b, o);
  let best = -Infinity;
  for (const c of v) { const t = b.slice(); c4drop(t, c, p); const s = -c4neg(t, d - 1, -be, -a, o); if (s > best) best = s; if (best > a) a = best; if (a >= be) break; }
  return best;
}
function c4bot(b, level) {
  const v = c4valid(b);
  if (level === 'easy') {
    for (const c of v) { const t = b.slice(); c4drop(t, c, 2); if (c4win(t, 2)) return c; }
    for (const c of v) { const t = b.slice(); c4drop(t, c, 1); if (c4win(t, 1)) return c; }
    return pick(v);
  }
  const d = level === 'hard' ? 5 : 3; let best = -Infinity, bc = v[0];
  for (const c of v) {
    const t = b.slice(); c4drop(t, c, 2);
    const s = c4win(t, 2) ? 1e6 : -c4neg(t, d - 1, -Infinity, Infinity, 1);
    if (s > best) { best = s; bc = c; }
  }
  return bc;
}
function slide(row) {
  const a = row.filter(Boolean); let sc = 0;
  for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; sc += a[i]; a.splice(i + 1, 1); }
  while (a.length < 4) a.push(0);
  return { row: a, score: sc, moved: a.some((v, i) => v !== row[i]) };
}
function move2048(g, dir) { // 0 gauche, 1 haut, 2 droite, 3 bas
  let moved = false, score = 0; const out = g.slice();
  for (let i = 0; i < 4; i++) {
    const idx = [0,1,2,3].map(j => dir === 0 ? i * 4 + j : dir === 2 ? i * 4 + 3 - j : dir === 1 ? j * 4 + i : (3 - j) * 4 + i);
    const r = slide(idx.map(k => g[k])); idx.forEach((k, j) => { out[k] = r.row[j]; });
    moved = moved || r.moved; score += r.score;
  }
  return { g: out, moved, score };
}
const can2048 = g => [0,1,2,3].some(d => move2048(g, d).moved);
function mathQ(level) {
  const L = Math.min(level, 6), r = n => 2 + rnd(n), ops = ['+', '-', 'x'], op = ops[rnd(L < 2 ? 2 : 3)];
  let a, b;
  if (op === '+') { a = r(10 + L * 15); b = r(10 + L * 15); return { q: `${a} + ${b}`, a: a + b }; }
  if (op === '-') { a = r(20 + L * 15); b = r(a - 1); return { q: `${a} - ${b}`, a: a - b }; }
  a = r(6 + L * 2); b = r(6 + L); return { q: `${a} x ${b}`, a: a * b };
}
const WORDS = 'ORDINATEUR TELEPHONE INTERNET PROGRAMME CLAVIER SOURIS ECRAN RESEAU SERVEUR NAVIGATEUR MESSAGE COMMUNAUTE ENTREPRENEUR FORMATION BOUTIQUE MARCHE VOYAGE SOLEIL MONTAGNE RIVIERE ELEPHANT GIRAFE CROCODILE PAPILLON BANANE MANGUE ARACHIDE TOMATE OIGNON POISSON FOOTBALL BASKET ATHLETE CHAMPION MUSIQUE GUITARE TAMBOUR DANSE LIVRE ECOLE PROFESSEUR ETUDIANT DIPLOME VILLAGE CAPITALE FRONTIERE DESERT SAVANE FORET OCEAN PLANETE GALAXIE ROBOT ALGORITHME VARIABLE FONCTION DONNEES SECURITE PHOTOGRAPHIE CAMERA VIDEO TELEVISION RADIO JOURNAL MEDECIN HOPITAL PHARMACIE FAMILLE AMITIE LIBERTE COURAGE PATIENCE REUSSITE TRAVAIL SALAIRE ARGENT MONNAIE BANQUE MAISON JARDIN FENETRE CUISINE VOITURE MOTO BICYCLETTE AVION BATEAU CHEMIN'.split(' ');
const QUIZ = [
 ['Capitale du Burkina Faso ?', ['Ouagadougou','Bobo-Dioulasso','Koudougou','Ouahigouya'], 0],
 ['Capitale du Sénégal ?', ['Thiès','Dakar','Saint-Louis','Touba'], 1],
 ['Capitale politique de la Côte d’Ivoire ?', ['Abidjan','Bouaké','Yamoussoukro','San-Pédro'], 2],
 ['Capitale du Mali ?', ['Bamako','Gao','Sikasso','Kayes'], 0],
 ['Capitale du Niger ?', ['Zinder','Maradi','Agadez','Niamey'], 3],
 ['Capitale du Togo ?', ['Kara','Lomé','Sokodé','Atakpamé'], 1],
 ['Capitale du Ghana ?', ['Kumasi','Tamale','Accra','Takoradi'], 2],
 ['Capitale du Nigeria ?', ['Lagos','Abuja','Kano','Ibadan'], 1],
 ['Capitale du Cameroun ?', ['Douala','Garoua','Bafoussam','Yaoundé'], 3],
 ['Plus long fleuve d’Afrique ?', ['Niger','Congo','Nil','Zambèze'], 2],
 ['Plus grand désert chaud du monde ?', ['Sahara','Kalahari','Gobi','Namib'], 0],
 ['Dans quel pays se trouve le Kilimandjaro ?', ['Kenya','Tanzanie','Ouganda','Éthiopie'], 1],
 ['Pays le plus peuplé d’Afrique ?', ['Égypte','Éthiopie','Nigeria','Afrique du Sud'], 2],
 ['Planète la plus proche du Soleil ?', ['Vénus','Mercure','Mars','Terre'], 1],
 ['Quelle planète est surnommée la planète rouge ?', ['Mars','Jupiter','Saturne','Mercure'], 0],
 ['Plus grande planète du système solaire ?', ['Saturne','Neptune','Jupiter','Uranus'], 2],
 ['Symbole chimique de l’or ?', ['Ag','Au','Or','Fe'], 1],
 ['Formule chimique de l’eau ?', ['CO2','O2','H2O','NaCl'], 2],
 ['Combien de continents compte-t-on le plus souvent ?', ['5','6','7','8'], 2],
 ['Plus grand océan du monde ?', ['Atlantique','Indien','Arctique','Pacifique'], 3],
 ['Racine carrée de 144 ?', ['11','12','13','14'], 1],
 ['Combien font 15 % de 200 ?', ['20','25','30','35'], 2],
 ['Combien de côtés a un hexagone ?', ['5','6','7','8'], 1],
 ['Combien de joueurs par équipe sur le terrain au football (gardien compris) ?', ['9','10','11','12'], 2],
 ['Vainqueur de la Coupe du monde de football 2018 ?', ['Croatie','Brésil','Allemagne','France'], 3],
 ['Vainqueur de la Coupe du monde de football 2022 ?', ['Argentine','France','Maroc','Brésil'], 0],
 ['En quelle année a eu lieu la première Coupe du monde de football ?', ['1930','1950','1904','1966'], 0],
 ['HTML signifie ?', ['HyperText Markup Language','High Tech Modern Language','Hyper Transfer Mail Link','Home Tool Markup Level'], 0],
 ['Quel langage met en forme les pages web ?', ['SQL','CSS','PHP','Bash'], 1],
 ['CPU signifie ?', ['Central Processing Unit','Computer Personal Unit','Core Power Update','Central Program Utility'], 0],
 ['Qui a créé le noyau Linux ?', ['Bill Gates','Steve Jobs','Linus Torvalds','Dennis Ritchie'], 2],
 ['Combien de sourates compte le Coran ?', ['99','114','120','86'], 1],
 ['Quel est le neuvième mois du calendrier hégirien ?', ['Rajab','Chaabane','Ramadan','Mouharram'], 2],
 ['Quelle monnaie est utilisée dans l’UEMOA ?', ['Franc CFA (XOF)','Naira','Cedi','Dirham'], 0],
 ['Combien de minutes dans 2 heures ?', ['100','120','150','180'], 1],
 ['Qui a écrit « Le Petit Prince » ?', ['Victor Hugo','Molière','Antoine de Saint-Exupéry','Jules Verne'], 2],
 ['Quel est le plus grand mammifère terrestre ?', ['Rhinocéros','Girafe','Hippopotame','Éléphant d’Afrique'], 3],
 ['Combien de jours dans une année non bissextile ?', ['364','365','366','360'], 1],
 ['Symbole chimique du sodium ?', ['So','Sd','Na','S'], 2],
 ['Combien de zéros dans un million ?', ['5','6','7','8'], 1]
];
const RED = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

// ---------- interface ----------
let styled = false;
function css() {
  if (styled || typeof document === 'undefined') return; styled = true;
  const s = document.createElement('style');
  s.textContent = `.g{display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;width:100%}
.gst{font-weight:600;min-height:1.5em}.gsc{font-size:13px;opacity:.7}
.gb{background:var(--a,#b83280);color:#fff;border-radius:24px;padding:12px 22px;font-weight:600;border:0;cursor:pointer;font:inherit;font-weight:600}
.gb.alt{background:#f3f1f3;color:#3f2a3a}.gb:disabled{opacity:.45}
.gseg{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.gseg button{padding:8px 14px;border-radius:18px;background:#f3f1f3;border:0;font:inherit;cursor:pointer;color:#3f2a3a}
.gseg button.on{background:var(--a,#b83280);color:#fff}
.gttt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(300px,100%)}
.gcell{aspect-ratio:1;border-radius:16px;background:#f7ebf3;font-size:44px;font-weight:700;color:var(--a,#b83280);border:0;font-family:inherit;cursor:pointer}
.gcell.win{background:var(--a,#b83280);color:#fff}
.gc4{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;width:min(350px,100%);background:#2b4fb8;padding:8px;border-radius:16px}
.gc4 i{aspect-ratio:1;border-radius:50%;background:#f4f6ff}.gc4 i.r{background:#e11d48}.gc4 i.y{background:#facc15}.gc4 i.w{box-shadow:0 0 0 3px #fff,0 0 12px 4px #fff}
.gcols{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;width:min(350px,100%)}
.gcols button{padding:8px 0;border-radius:10px;background:#f3f1f3;border:0;font:inherit;cursor:pointer;color:#3f2a3a}
.gkeys{display:grid;grid-template-columns:repeat(9,1fr);gap:5px;width:min(380px,100%)}
.gkeys button{padding:9px 0;border-radius:10px;background:#f7ebf3;border:0;font:inherit;font-weight:600;cursor:pointer;color:#3f2a3a}
.gkeys button:disabled{opacity:.3}
.gword{font-size:28px;letter-spacing:6px;font-weight:700;font-family:monospace;overflow-wrap:anywhere}
.gmem{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(340px,100%)}
.gmem button{aspect-ratio:1;border-radius:14px;background:var(--a,#b83280);border:0;cursor:pointer;display:grid;place-items:center;padding:10px}
.gmem button.up{background:#fff;box-shadow:inset 0 0 0 2px #f0d6e6}.gmem button.ok{background:#e7f8ec}
.gmem svg{width:100%;height:100%}
.gin{padding:12px;border-radius:14px;border:1px solid #0002;font-size:16px;width:min(220px,100%);text-align:center;font-family:inherit}
.gopt{display:block;width:100%;text-align:start;padding:14px;border-radius:14px;background:#f7ebf3;border:0;margin-bottom:8px;font:inherit;cursor:pointer;color:#3f2a3a}
.gopt.good{background:#cdf5d8}.gopt.bad{background:#fbd0d6}
.g2048{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(340px,100%);background:#d9c4d2;padding:8px;border-radius:16px;touch-action:none;user-select:none}
.g2048 b{aspect-ratio:1;border-radius:10px;display:grid;place-items:center;font-size:24px;background:#ead9e3;color:#3f2a3a}
.gsnake{width:min(340px,100%);aspect-ratio:1;border-radius:14px;background:#12202b;touch-action:none;display:block}
.gpad{display:grid;grid-template-columns:repeat(3,56px);gap:6px}
.gpad button{height:48px;border-radius:12px;background:#f3f1f3;border:0;font:inherit;cursor:pointer;color:#3f2a3a}
.greel{display:flex;gap:10px}.greel b{width:76px;height:86px;display:grid;place-items:center;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 3px var(--a,#b83280);font-size:30px;color:#3f2a3a}
.gbig{font-size:44px;font-weight:800;color:var(--a,#b83280)}
.gzone{width:min(340px,100%);height:200px;border-radius:20px;display:grid;place-items:center;color:#fff;font-weight:700;font-size:20px;cursor:pointer;user-select:none;background:#c0264b}
.ggoal{width:min(340px,100%);height:130px;border-radius:16px;background:#1f7a3d;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px}
.ggoal button{border-radius:12px;background:#ffffff26;border:2px dashed #fff;color:#fff;font:inherit;font-weight:700;cursor:pointer}`;
  document.head.append(s);
}
const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const btn = (txt, fn, cls) => { const b = h('button', 'gb ' + (cls || ''), txt); b.type = 'button'; b.onclick = fn; return b; };
function seg(opts, cur, on) {
  const w = h('div', 'gseg');
  const bs = opts.map(([k, l]) => { const b = h('button', k === cur ? 'on' : '', l); b.type = 'button'; b.onclick = () => { bs.forEach(x => x.classList.remove('on')); b.classList.add('on'); on(k); }; w.append(b); return b; });
  return w;
}
const keys = (root, fn) => { const f = e => { if (!root.isConnected) return document.removeEventListener('keydown', f); fn(e); }; document.addEventListener('keydown', f); };
function swipe(el, fn) {
  let sx, sy;
  el.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  el.addEventListener('pointerup', e => {
    if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 0) : (dy > 0 ? 3 : 1));
  });
}
const coins = { get: () => store.get('coins', 100), set: v => store.set('coins', v) };
function bank(root) {
  const w = h('div', 'gsc'); const paint = () => { w.textContent = 'Pièces : ' + coins.get(); };
  paint(); return { el: w, paint, add(n) { coins.set(Math.max(0, coins.get() + n)); paint(); }, can(n) { if (coins.get() >= n) return true; coins.set(100); paint(); return false; } };
}

function ttt(root) {
  let b, over, level = store.get('ttt_lvl', 'hard'); const sc = store.get('ttt_sc', { w: 0, l: 0, d: 0 });
  const st = h('div', 'gst'), grid = h('div', 'gttt'), sb = h('div', 'gsc');
  function draw(win) {
    grid.replaceChildren(...b.map((v, i) => { const c = h('button', 'gcell' + (win && win.includes(i) ? ' win' : ''), v); c.type = 'button'; c.disabled = !!v || over; c.onclick = () => play(i); return c; }));
    sb.textContent = `Victoires ${sc.w} · Nuls ${sc.d} · Défaites ${sc.l}`;
  }
  function end(r) { over = true; if (r.w === 'X') { sc.w++; st.textContent = 'Vous avez gagné !'; } else if (r.w === 'O') { sc.l++; st.textContent = 'Le bot gagne.'; } else { sc.d++; st.textContent = 'Match nul.'; } store.set('ttt_sc', sc); draw(r.line); }
  function play(i) { if (over || b[i]) return; b[i] = 'X'; let r = tttWin(b); if (r) return end(r); b[tttBot(b, level)] = 'O'; r = tttWin(b); if (r) return end(r); st.textContent = 'À vous (X)'; draw(); }
  function reset() { b = Array(9).fill(''); over = false; st.textContent = 'À vous (X)'; draw(); }
  root.append(seg([['easy','Facile'],['mid','Moyen'],['hard','Impossible']], level, k => { level = k; store.set('ttt_lvl', k); reset(); }), st, grid, sb, btn('Rejouer', reset)); reset();
}
function connect4(root) {
  let b, over, busy, level = store.get('c4_lvl', 'mid');
  const st = h('div', 'gst'), grid = h('div', 'gc4'), cols = h('div', 'gcols');
  for (let c = 0; c < CW; c++) { const x = h('button', '', '↓'); x.type = 'button'; x.ariaLabel = 'Colonne ' + (c + 1); x.onclick = () => play(c); cols.append(x); }
  function draw(win) { grid.replaceChildren(...b.map((v, i) => h('i', (v === 1 ? 'r' : v === 2 ? 'y' : '') + (win && win.includes(i) ? ' w' : '')))); }
  function finish(cells, who) { over = true; draw(cells); st.textContent = who === 1 ? 'Vous avez gagné !' : 'Le bot gagne.'; }
  function play(c) {
    if (over || busy || b[c]) return;
    c4drop(b, c, 1); let w = c4win(b, 1); if (w) return finish(w, 1);
    if (!c4valid(b).length) { over = true; draw(); st.textContent = 'Match nul.'; return; }
    busy = true; st.textContent = 'Le bot réfléchit...'; draw();
    setTimeout(() => {
      if (!root.isConnected) return; c4drop(b, c4bot(b, level), 2); busy = false; w = c4win(b, 2);
      if (w) return finish(w, 2);
      if (!c4valid(b).length) { over = true; draw(); st.textContent = 'Match nul.'; return; }
      st.textContent = 'À vous (rouge)'; draw();
    }, 250);
  }
  function reset() { b = Array(CW * CH).fill(0); over = busy = false; st.textContent = 'À vous (rouge)'; draw(); }
  root.append(seg([['easy','Facile'],['mid','Moyen'],['hard','Difficile']], level, k => { level = k; store.set('c4_lvl', k); reset(); }), st, cols, grid, btn('Rejouer', reset)); reset();
}
function hangman(root) {
  let word, found, wrong, over; const st = h('div', 'gst'), art = h('div'), wd = h('div', 'gword'), kb = h('div', 'gkeys');
  const parts = ['<circle cx="60" cy="38" r="10"/>', '<path d="M60 48v32"/>', '<path d="M60 56l-16 14"/>', '<path d="M60 56l16 14"/>', '<path d="M60 80l-14 22"/>', '<path d="M60 80l14 22"/>'];
  function draw() {
    art.innerHTML = `<svg viewBox="0 0 120 120" width="150" height="150" fill="none" stroke="#3f2a3a" stroke-width="4" stroke-linecap="round"><path d="M14 112h60M30 112V10h30v18"/>${parts.slice(0, wrong).join('')}</svg>`;
    wd.textContent = [...word].map(c => found.has(c) ? c : '_').join(' ');
    kb.querySelectorAll('button').forEach(b => { b.disabled = over || found.has(b.textContent) || b.dataset.x === '1'; });
    st.textContent = over ? (wrong >= 6 ? 'Perdu ! Le mot : ' + word : 'Bravo, trouvé !') : `Erreurs : ${wrong} / 6`;
  }
  function guess(l, b) {
    if (over) return; b.dataset.x = '1';
    if (word.includes(l)) found.add(l); else wrong++;
    if (wrong >= 6) over = true; else if ([...word].every(c => found.has(c))) over = true; draw();
  }
  for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { const b = h('button', '', l); b.type = 'button'; b.onclick = () => guess(l, b); kb.append(b); }
  function reset() { word = pick(WORDS); found = new Set(); wrong = 0; over = false; kb.querySelectorAll('button').forEach(b => { delete b.dataset.x; }); draw(); }
  root.append(st, art, wd, kb, btn('Nouveau mot', reset)); reset();
}
function memory(root) {
  const SH = ['<circle cx="12" cy="12" r="8"/>', '<rect x="4" y="4" width="16" height="16" rx="2"/>', '<path d="M12 3l9 17H3z"/>', '<path d="M12 2l3 7 7.500.600-5.700 4.900 1.800 7.300L12 17.800l-6.600 4 1.800-7.300L1.500 9.600 9 9z"/>', '<path d="M12 2l9 10-9 10-9-10z"/>', '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', '<path d="M12 2l8.500 5v10L12 22l-8.500-5V7z"/>', '<path d="M12 21S3 14.500 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 14.500 12 21 12 21z"/>'];
  const COL = ['#e11d48', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#db2777', '#65a30d'];
  let cards, open, done, moves, t0, lock; const st = h('div', 'gst'), grid = h('div', 'gmem');
  const svg = k => `<svg viewBox="0 0 24 24" fill="${COL[k]}">${SH[k]}</svg>`;
  function draw() {
    grid.replaceChildren(...cards.map((k, i) => { const b = h('button', done.has(i) ? 'ok' : open.includes(i) ? 'up' : ''); b.type = 'button'; if (done.has(i) || open.includes(i)) b.innerHTML = svg(k); b.onclick = () => flip(i); return b; }));
  }
  function flip(i) {
    if (lock || done.has(i) || open.includes(i)) return; if (!t0) t0 = Date.now();
    open.push(i); draw();
    if (open.length < 2) return; moves++;
    if (cards[open[0]] === cards[open[1]]) { open.forEach(x => done.add(x)); open = []; draw(); }
    else { lock = true; setTimeout(() => { open = []; lock = false; if (root.isConnected) draw(); }, 800); }
    st.textContent = `Coups : ${moves}`;
    if (done.size === 16) { const s = Math.round((Date.now() - t0) / 1000), best = store.get('mem_best', 999); if (moves < best) store.set('mem_best', moves); st.textContent = `Bravo ! ${moves} coups en ${s} s (record : ${Math.min(best, moves)} coups)`; }
  }
  function reset() { cards = shuffle([...Array(8).keys(), ...Array(8).keys()]); open = []; done = new Set(); moves = 0; t0 = 0; lock = false; st.textContent = 'Trouvez les 8 paires'; draw(); }
  root.append(st, grid, btn('Rejouer', reset)); reset();
}
function guess(root) {
  let n, left, over; const st = h('div', 'gst'), inp = h('input', 'gin'), hist = h('div', 'gsc');
  inp.type = 'number'; inp.inputMode = 'numeric'; inp.placeholder = '1 à 100';
  const go = btn('Valider', () => {
    if (over) return; const v = +inp.value; inp.value = '';
    if (!Number.isInteger(v) || v < 1 || v > 100) { st.textContent = 'Entrez un nombre entier de 1 à 100.'; return; }
    left--; hist.textContent += (hist.textContent ? ', ' : '') + v;
    if (v === n) { over = true; st.textContent = `Gagné en ${7 - left} essai(s) !`; }
    else if (!left) { over = true; st.textContent = 'Perdu ! C’était ' + n; }
    else st.textContent = `${v < n ? 'Plus grand' : 'Plus petit'} · ${left} essai(s) restant(s)`;
  });
  inp.onkeydown = e => { if (e.key === 'Enter') go.click(); };
  function reset() { n = 1 + rnd(100); left = 7; over = false; hist.textContent = ''; st.textContent = 'Trouvez le nombre (7 essais)'; }
  root.append(st, inp, go, hist, btn('Nouvelle partie', reset, 'alt')); reset();
}
function rps(root) {
  const K = [['pierre', 'Pierre'], ['feuille', 'Feuille'], ['ciseaux', 'Ciseaux']]; let me, bot, over;
  const st = h('div', 'gst'), sc = h('div', 'gbig'), pad = h('div', 'gseg');
  K.forEach(([k, l], i) => pad.append(btn(l, () => {
    if (over) return; const b = rnd(3), r = (i - b + 3) % 3; let msg = `Vous : ${l} · Bot : ${K[b][1]} → `;
    if (r === 0) msg += 'égalité'; else if (r === 1) { me++; msg += 'point pour vous'; } else { bot++; msg += 'point pour le bot'; }
    if (me === 3 || bot === 3) { over = true; msg += me === 3 ? ' — Vous gagnez la partie !' : ' — Le bot gagne la partie.'; }
    st.textContent = msg; sc.textContent = `${me} - ${bot}`;
  })));
  function reset() { me = bot = 0; over = false; st.textContent = 'Premier à 3 points'; sc.textContent = '0 - 0'; }
  root.append(st, sc, pad, btn('Rejouer', reset, 'alt')); reset();
}
function slots(root) {
  const S = ['7', 'BAR', 'A', 'K', 'Q', 'J'], bk = bank(root); let bet = 10, spinning = false;
  const st = h('div', 'gst'), reels = h('div', 'greel'), rs = [h('b', '', '7'), h('b', '', '7'), h('b', '', '7')]; reels.append(...rs);
  const spin = btn('Lancer', () => {
    if (spinning || !bk.can(bet)) { if (!spinning) st.textContent = 'Plus de pièces : on vous en redonne 100.'; return; }
    spinning = true; spin.disabled = true; bk.add(-bet); st.textContent = '...';
    const res = [pick(S), pick(S), pick(S)]; let n = 0;
    const iv = setInterval(() => {
      if (!root.isConnected) return clearInterval(iv); n++;
      rs.forEach((r, i) => { r.textContent = n > 6 + i * 4 ? res[i] : pick(S); });
      if (n > 14) {
        clearInterval(iv); spinning = false; spin.disabled = false;
        let win = 0; if (res[0] === res[1] && res[1] === res[2]) win = res[0] === '7' ? 20 : res[0] === 'BAR' ? 10 : 5; else if (res.filter(x => x === '7').length === 2) win = 2;
        if (win) { bk.add(bet * win); st.textContent = `Gagné ! +${bet * win}`; } else st.textContent = 'Perdu';
      }
    }, 70);
  });
  root.append(st, reels, seg([['5', 'Mise 5'], ['10', 'Mise 10'], ['25', 'Mise 25']], '10', k => { bet = +k; }), spin, bk.el); st.textContent = '3 identiques : jusqu’à x20 · deux 7 : x2';
}
function dice(root) {
  let me, bot, over; const st = h('div', 'gst'), sc = h('div', 'gbig'), out = h('div', 'gsc');
  const roll = btn('Lancer les dés', () => {
    if (over) return; const a = [1 + rnd(6), 1 + rnd(6)], b = [1 + rnd(6), 1 + rnd(6)], sa = a[0] + a[1], sb = b[0] + b[1];
    out.textContent = `Vous : ${a.join(' + ')} = ${sa} · Bot : ${b.join(' + ')} = ${sb}`;
    if (sa > sb) { me++; st.textContent = 'Manche pour vous'; } else if (sb > sa) { bot++; st.textContent = 'Manche pour le bot'; } else st.textContent = 'Égalité, on relance';
    if (me === 3 || bot === 3) { over = true; st.textContent = me === 3 ? 'Vous gagnez la partie !' : 'Le bot gagne la partie.'; }
    sc.textContent = `${me} - ${bot}`;
  });
  function reset() { me = bot = 0; over = false; st.textContent = 'Premier à 3 manches'; sc.textContent = '0 - 0'; out.textContent = ''; }
  root.append(st, sc, out, roll, btn('Rejouer', reset, 'alt')); reset();
}
function quiz(root) {
  let qs, i, score; const st = h('div', 'gst'), box = h('div');
  function show() {
    if (i >= qs.length) { box.replaceChildren(); st.textContent = `Terminé : ${score} / ${qs.length}`; const best = store.get('quiz_best', 0); if (score > best) store.set('quiz_best', score); return; }
    const [q, opts, ok] = qs[i], order = shuffle(opts.map((o, k) => [o, k])); st.textContent = `Question ${i + 1} / ${qs.length} · Score ${score}`;
    box.replaceChildren(h('p', 'gst', q), ...order.map(([o, k]) => {
      const b = h('button', 'gopt', o); b.type = 'button';
      b.onclick = () => { const all = box.querySelectorAll('.gopt'); all.forEach(x => { x.disabled = true; }); if (k === ok) { b.classList.add('good'); score++; } else { b.classList.add('bad'); all.forEach(x => { if (x.textContent === opts[ok]) x.classList.add('good'); }); } setTimeout(() => { if (root.isConnected) { i++; show(); } }, 1100); };
      return b;
    }));
  }
  function reset() { qs = shuffle(QUIZ).slice(0, 10); i = 0; score = 0; show(); }
  root.append(st, box, btn('Nouvelle partie', reset, 'alt')); reset();
}
function mathgame(root) {
  let score, left, cur, iv; const st = h('div', 'gst'), q = h('div', 'gbig'), inp = h('input', 'gin'), tm = h('div', 'gsc');
  inp.type = 'number'; inp.inputMode = 'numeric'; inp.placeholder = 'Réponse';
  function next() { cur = mathQ(Math.floor(score / 4)); q.textContent = cur.q; inp.value = ''; inp.focus(); }
  function check() { if (!left) return; if (+inp.value === cur.a) { score++; st.textContent = 'Score : ' + score; next(); } else { inp.value = ''; st.textContent = 'Raté, réessayez'; } }
  inp.onkeydown = e => { if (e.key === 'Enter') check(); };
  function reset() {
    clearInterval(iv); score = 0; left = 30; st.textContent = 'Score : 0'; tm.textContent = '30 s'; next();
    iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); left--; tm.textContent = left + ' s'; if (left <= 0) { clearInterval(iv); const b = store.get('math_best', 0); if (score > b) store.set('math_best', score); st.textContent = `Temps écoulé ! Score : ${score} (record : ${Math.max(b, score)})`; q.textContent = ''; } }, 1000);
  }
  root.append(st, tm, q, inp, btn('Valider', check), btn('Recommencer', reset, 'alt')); reset();
}
function game2048(root) {
  let g, score, over; const st = h('div', 'gst'), grid = h('div', 'g2048');
  const COL = { 2: '#fde68a', 4: '#fcd34d', 8: '#fb923c', 16: '#f97316', 32: '#ef4444', 64: '#dc2626', 128: '#a78bfa', 256: '#8b5cf6', 512: '#6366f1', 1024: '#3b82f6', 2048: '#16a34a' };
  function spawn() { const e = g.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) g[pick(e)] = Math.random() < .9 ? 2 : 4; }
  function draw() { grid.replaceChildren(...g.map(v => { const b = h('b', '', v || ''); if (v) { b.style.background = COL[v] || '#111'; b.style.color = v <= 4 ? '#3f2a3a' : '#fff'; if (v > 512) b.style.fontSize = '18px'; } return b; })); st.textContent = `Score : ${score}` + (over ? ' · Partie terminée' : ''); }
  function mv(d) { if (over) return; const r = move2048(g, d); if (!r.moved) return; g = r.g; score += r.score; spawn(); if (!can2048(g)) over = true; const b = store.get('b2048', 0); if (score > b) store.set('b2048', score); draw(); }
  keys(root, e => { const d = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }[e.key]; if (d != null) { e.preventDefault(); mv(d); } });
  swipe(grid, mv);
  function reset() { g = Array(16).fill(0); score = 0; over = false; spawn(); spawn(); draw(); }
  root.append(st, grid, h('div', 'gsc', 'Glissez le doigt (ou flèches du clavier)'), btn('Rejouer', reset)); reset();
}
function snake(root) {
  const N = 18; let sn, dir, nd, food, over, iv, score, speed; const st = h('div', 'gst'), cv = h('canvas', 'gsnake'), pad = h('div', 'gpad');
  cv.width = cv.height = 360; const g = cv.getContext('2d'), cs = 360 / N;
  const D = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  function turn(d) { if (d === (dir + 2) % 4 && sn.length > 1) return; nd = d; }
  function put() { do { food = [rnd(N), rnd(N)]; } while (sn.some(s => s[0] === food[0] && s[1] === food[1])); }
  function draw() {
    g.fillStyle = '#12202b'; g.fillRect(0, 0, 360, 360);
    g.fillStyle = '#f43f5e'; g.beginPath(); g.arc(food[0] * cs + cs / 2, food[1] * cs + cs / 2, cs / 2 - 2, 0, 7); g.fill();
    sn.forEach((s, i) => { g.fillStyle = i ? '#34d399' : '#a7f3d0'; g.fillRect(s[0] * cs + 1, s[1] * cs + 1, cs - 2, cs - 2); });
  }
  function tick() {
    if (!root.isConnected) return clearInterval(iv); dir = nd;
    const hd = [sn[0][0] + D[dir][0], sn[0][1] + D[dir][1]];
    if (hd[0] < 0 || hd[1] < 0 || hd[0] >= N || hd[1] >= N || sn.some(s => s[0] === hd[0] && s[1] === hd[1])) {
      over = true; clearInterval(iv); const b = store.get('snake_best', 0); if (score > b) store.set('snake_best', score); st.textContent = `Perdu ! Score ${score} (record ${Math.max(b, score)})`; return;
    }
    sn.unshift(hd);
    if (hd[0] === food[0] && hd[1] === food[1]) { score++; st.textContent = 'Score : ' + score; put(); if (speed > 70) { speed -= 4; clearInterval(iv); iv = setInterval(tick, speed); } } else sn.pop();
    draw();
  }
  keys(root, e => { const d = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }[e.key]; if (d != null) { e.preventDefault(); turn(d); } });
  swipe(cv, turn);
  [['', null], ['↑', 1], ['', null], ['←', 0], ['↓', 3], ['→', 2]].forEach(([l, d]) => { const b = h('button', '', l); b.type = 'button'; if (d == null) b.style.visibility = 'hidden'; else b.onclick = () => turn(d); pad.append(b); });
  function reset() { clearInterval(iv); sn = [[9, 9], [8, 9], [7, 9]]; dir = nd = 2; score = 0; speed = 140; over = false; put(); st.textContent = 'Score : 0'; draw(); iv = setInterval(tick, speed); }
  root.append(st, cv, pad, btn('Rejouer', reset)); reset();
}
function reaction(root) {
  let state = 'idle', t0, to; const z = h('div', 'gzone', 'Touchez pour commencer'), st = h('div', 'gst'); st.textContent = 'Touchez quand la zone devient verte';
  z.onclick = () => {
    if (state === 'idle') { state = 'wait'; z.style.background = '#c0264b'; z.textContent = 'Attendez le vert...'; to = setTimeout(() => { if (!root.isConnected) return; state = 'go'; z.style.background = '#16a34a'; z.textContent = 'MAINTENANT !'; t0 = performance.now(); }, 1000 + rnd(3500)); }
    else if (state === 'wait') { clearTimeout(to); state = 'idle'; z.style.background = '#c0264b'; z.textContent = 'Trop tôt ! Touchez pour recommencer'; }
    else { const ms = Math.round(performance.now() - t0), b = store.get('react_best', 9999); if (ms < b) store.set('react_best', ms); state = 'idle'; z.style.background = '#2563eb'; z.textContent = ms + ' ms'; st.textContent = `Record : ${Math.min(ms, b)} ms · touchez pour rejouer`; }
  };
  root.append(st, z);
}
function scramble(root) {
  let w, sc = 0, hint; const st = h('div', 'gst'), word = h('div', 'gword'), inp = h('input', 'gin');
  inp.placeholder = 'Votre réponse'; inp.autocapitalize = 'characters';
  function next() { w = pick(WORDS); let s; do { s = shuffle([...w]).join(''); } while (s === w); word.textContent = s; hint = 0; inp.value = ''; }
  const ok = btn('Valider', () => { if (inp.value.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === w) { sc++; st.textContent = 'Bravo ! Score : ' + sc; next(); } else st.textContent = 'Ce n’est pas ça, réessayez'; });
  inp.onkeydown = e => { if (e.key === 'Enter') ok.click(); };
  root.append(st, word, inp, ok, btn('Indice', () => { hint = Math.min(w.length, hint + 1); st.textContent = 'Commence par : ' + w.slice(0, hint); }, 'alt'), btn('Passer', () => { st.textContent = 'C’était : ' + w; next(); }, 'alt')); st.textContent = 'Remettez les lettres dans l’ordre'; next();
}
function coinflip(root) {
  const bk = bank(root); let bet = 10, pick1 = 'Pile'; const st = h('div', 'gst'), coin = h('div', 'gbig', '?');
  const go = btn('Lancer la pièce', () => {
    if (!bk.can(bet)) { st.textContent = 'Plus de pièces : on vous en redonne 100.'; return; } go.disabled = true; bk.add(-bet); let n = 0;
    const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); coin.textContent = n++ % 2 ? 'Pile' : 'Face'; if (n > 10) { clearInterval(iv); const r = Math.random() < .5 ? 'Pile' : 'Face'; coin.textContent = r; go.disabled = false; if (r === pick1) { bk.add(bet * 2); st.textContent = `Gagné ! +${bet * 2}`; } else st.textContent = 'Perdu'; } }, 90);
  });
  root.append(st, coin, seg([['Pile', 'Pile'], ['Face', 'Face']], 'Pile', k => { pick1 = k; }), seg([['5', 'Mise 5'], ['10', 'Mise 10'], ['25', 'Mise 25']], '10', k => { bet = +k; }), go, bk.el); st.textContent = 'Choisissez Pile ou Face';
}
function roulette(root) {
  const bk = bank(root); let bet = 10, kind = 'red'; const st = h('div', 'gst'), ball = h('div', 'gbig', '0'), num = h('input', 'gin');
  num.type = 'number'; num.min = 0; num.max = 36; num.placeholder = 'Numéro 0-36'; num.hidden = true;
  const go = btn('Lancer', () => {
    let n0 = null; if (kind === 'num') { n0 = +num.value; if (!Number.isInteger(n0) || n0 < 0 || n0 > 36 || num.value === '') { st.textContent = 'Choisissez un numéro de 0 à 36.'; return; } }
    if (!bk.can(bet)) { st.textContent = 'Plus de pièces : on vous en redonne 100.'; return; } go.disabled = true; bk.add(-bet); let n = 0;
    const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); ball.textContent = rnd(37); if (++n > 12) { clearInterval(iv); const r = rnd(37); ball.textContent = r; go.disabled = false;
      const win = kind === 'num' ? (r === n0 ? 36 : 0) : r === 0 ? 0 : kind === 'red' ? (RED.includes(r) ? 2 : 0) : kind === 'black' ? (!RED.includes(r) ? 2 : 0) : kind === 'even' ? (r % 2 === 0 ? 2 : 0) : (r % 2 ? 2 : 0);
      if (win) { bk.add(bet * win); st.textContent = `${r} ${r === 0 ? '' : RED.includes(r) ? 'rouge' : 'noir'} · Gagné ! +${bet * win}`; } else st.textContent = `${r} ${r === 0 ? 'vert' : RED.includes(r) ? 'rouge' : 'noir'} · Perdu`; } }, 90);
  });
  root.append(st, ball, seg([['red', 'Rouge'], ['black', 'Noir'], ['even', 'Pair'], ['odd', 'Impair'], ['num', 'Numéro']], 'red', k => { kind = k; num.hidden = k !== 'num'; }), num, seg([['5', 'Mise 5'], ['10', 'Mise 10'], ['25', 'Mise 25']], '10', k => { bet = +k; }), go, bk.el); st.textContent = 'Couleur / parité : x2 · numéro : x36';
}
function penalty(root) {
  let shots, goals, over; const st = h('div', 'gst'), sc = h('div', 'gbig'), goal = h('div', 'ggoal');
  ['Gauche', 'Milieu', 'Droite'].forEach((l, i) => { const b = h('button', '', l); b.type = 'button'; b.onclick = () => {
    if (over) return; const k = rnd(3); shots++; let msg; if (k === i && Math.random() < .85) msg = 'Arrêt du gardien !'; else { goals++; msg = k === i ? 'But malgré l’arrêt !' : 'BUT !'; }
    if (shots === 5) { over = true; msg += ` Fin : ${goals} / 5`; } st.textContent = msg; sc.textContent = `${goals} / ${shots}`; }; goal.append(b); });
  function reset() { shots = goals = 0; over = false; st.textContent = '5 tirs : choisissez votre côté'; sc.textContent = '0 / 0'; }
  root.append(st, sc, goal, btn('Rejouer', reset, 'alt')); reset();
}

const LIST = [
  { id: 'tictactoe', name: 'Morpion', desc: 'Contre le bot, 3 niveaux', start: ttt },
  { id: 'connect4', name: 'Puissance 4', desc: 'Alignez 4 jetons', start: connect4 },
  { id: 'hangman', name: 'Pendu', desc: 'Devinez le mot', start: hangman },
  { id: 'memory', name: 'Memory', desc: '8 paires à trouver', start: memory },
  { id: 'guess', name: 'Nombre mystère', desc: '1 à 100, 7 essais', start: guess },
  { id: 'quiz', name: 'Quiz', desc: '10 questions', start: quiz },
  { id: 'mathgame', name: 'Calcul mental', desc: '30 secondes', start: mathgame },
  { id: 'game2048', name: '2048', desc: 'Fusionnez les tuiles', start: game2048 },
  { id: 'snake', name: 'Snake', desc: 'Mangez sans vous mordre', start: snake },
  { id: 'reaction', name: 'Réflexes', desc: 'Votre temps de réaction', start: reaction },
  { id: 'scramble', name: 'Mot mélangé', desc: 'Remettez les lettres', start: scramble },
  { id: 'rps', name: 'Pierre feuille ciseaux', desc: 'Premier à 3', start: rps },
  { id: 'dice', name: 'Duel de dés', desc: 'Premier à 3 manches', start: dice },
  { id: 'penalty', name: 'Tirs au but', desc: '5 tirs', start: penalty },
  { id: 'slots', name: 'Machine à sous', desc: 'Pièces virtuelles', start: slots },
  { id: 'coinflip', name: 'Pile ou face', desc: 'Pièces virtuelles', start: coinflip },
  { id: 'roulette', name: 'Roulette', desc: 'Pièces virtuelles', start: roulette }
];
root.Games = {
  list: LIST.map(({ id, name, desc }) => ({ id, name, desc })),
  start(id, box) { css(); const g = LIST.find(x => x.id === id); if (!g) return false; box.classList.add('g'); g.start(box); return true; },
  core: { tttWin, tttBot, c4drop, c4win, c4bot, c4valid, move2048, can2048, slide, mathQ, WORDS, QUIZ, RED }
};
})(typeof window !== 'undefined' ? window : globalThis);
