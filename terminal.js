// Terminal virtuel (style Termux / iSH). Tout se passe dans le navigateur : aucun accès au serveur.
(function (root) {
'use strict';
const LIMIT_BYTES = 300000, LIMIT_FILES = 600;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function makeShell(storage, hooks) {
  hooks = hooks || {};
  let fs = null;
  try { fs = JSON.parse(storage.get('vfs') || 'null'); } catch {}
  if (!fs || !fs['/']) fs = {
    '/': { t: 'd' }, '/home': { t: 'd' }, '/home/user': { t: 'd' }, '/tmp': { t: 'd' }, '/etc': { t: 'd' },
    '/home/user/README.txt': { t: 'f', c: 'Bienvenue dans le terminal virtuel de TREHZA MENDOZA.\nTapez help pour voir les commandes.\nEssayez : echo "salut" > a.txt && cat a.txt\n' },
    '/etc/os-release': { t: 'f', c: 'NAME="Mendoza Linux"\nVERSION="1.0"\n' }
  };
  const env = { HOME: '/home/user', USER: 'user', HOSTNAME: 'mendoza', SHELL: '/bin/sh', LANG: 'fr_FR.UTF-8', PWD: '/home/user' };
  let cwd = '/home/user', status = 0; const hist = [], started = Date.now();
  const save = () => { try { storage.set('vfs', JSON.stringify(fs)); } catch {} };
  const size = () => Object.values(fs).reduce((n, x) => n + (x.c ? x.c.length : 0), 0);
  function norm(p) {
    if (p == null || p === '') p = '.'; if (p === '~' || p.startsWith('~/')) p = env.HOME + p.slice(1);
    const parts = (p.startsWith('/') ? p : cwd + '/' + p).split('/'), out = [];
    for (const s of parts) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s); }
    return '/' + out.join('/');
  }
  const exists = p => !!fs[p], isDir = p => fs[p] && fs[p].t === 'd';
  const parent = p => p.slice(0, p.lastIndexOf('/')) || '/';
  const base = p => p.slice(p.lastIndexOf('/') + 1);
  const kids = d => Object.keys(fs).filter(k => k !== '/' && parent(k) === d).sort();
  function read(p, who) { const n = norm(p); if (!fs[n]) throw Error(`${who || 'cat'}: ${p}: Aucun fichier ou dossier de ce type`); if (fs[n].t === 'd') throw Error(`${who || 'cat'}: ${p}: est un dossier`); return fs[n].c; }
  function write(p, text, append) {
    const n = norm(p); if (!isDir(parent(n))) throw Error(`${p}: Aucun fichier ou dossier de ce type`); if (isDir(n)) throw Error(`${p}: est un dossier`);
    const nf = Object.keys(fs).length + (fs[n] ? 0 : 1); if (nf > LIMIT_FILES) throw Error('trop de fichiers (600 max)');
    const nc = (append && fs[n] ? fs[n].c : '') + text; if (size() - (fs[n] ? fs[n].c.length : 0) + nc.length > LIMIT_BYTES) throw Error('espace disque virtuel plein (300 Ko)');
    fs[n] = { t: 'f', c: nc }; save();
  }
  function mkdir(p, rec) {
    const n = norm(p); if (exists(n)) { if (rec) return; throw Error(`mkdir: ${p}: Le fichier existe`); }
    if (!isDir(parent(n))) { if (!rec) throw Error(`mkdir: ${p}: Aucun fichier ou dossier de ce type`); mkdir(parent(n), true); }
    if (Object.keys(fs).length >= LIMIT_FILES) throw Error('trop de fichiers'); fs[n] = { t: 'd' }; save();
  }
  function rm(p, rec) {
    const n = norm(p); if (n === '/') throw Error('rm: impossible de supprimer la racine'); if (!fs[n]) throw Error(`rm: ${p}: Aucun fichier ou dossier de ce type`);
    if (fs[n].t === 'd') { if (!rec) throw Error(`rm: ${p}: est un dossier (utilisez -r)`); for (const k of Object.keys(fs)) if (k === n || k.startsWith(n + '/')) delete fs[k]; } else delete fs[n]; save();
  }
  function copy(src, dst, rec) {
    const s = norm(src); if (!fs[s]) throw Error(`cp: ${src}: Aucun fichier ou dossier de ce type`);
    let d = norm(dst); if (isDir(d)) d = d + (d === '/' ? '' : '/') + base(s);
    if (fs[s].t === 'd') { if (!rec) throw Error(`cp: ${src}: est un dossier (utilisez -r)`); if (d === s || d.startsWith(s + '/')) throw Error('cp: copie récursive impossible'); mkdir(d, true); for (const k of kids(s)) copy(k, d + '/' + base(k), true); }
    else write(d, fs[s].c, false);
  }
  const opts = (args, known) => { const o = {}, rest = []; for (const a of args) { if (/^-[a-zA-Z]+$/.test(a) && a.length > 1) for (const c of a.slice(1)) o[c] = true; else rest.push(a); } for (const k in o) if (known && !known.includes(k)) throw Error(`option inconnue -- '${k}'`); return [o, rest]; };
  const num = (a, d) => { const i = a.indexOf('-n'); if (i >= 0) { const v = parseInt(a[i + 1], 10); a.splice(i, 2); return isNaN(v) ? d : v; } return d; };
  const lines = s => { const l = s.split('\n'); if (l[l.length - 1] === '') l.pop(); return l; };
  const nl = a => a.length ? a.join('\n') + '\n' : '';
  const inputs = (files, stdin, who) => files.length ? files.map(f => read(f, who)).join('') : (stdin || '');
  function calc(src) {
    const s = src.replace(/\s/g, '').replace(/,/g, '.'); let i = 0; if (!s || s.length > 200) throw Error('expression invalide');
    const atom = () => { if (s[i] === '-') { i++; return -atom(); } if (s[i] === '(') { i++; const v = sum(); if (s[i++] !== ')') throw Error('parenthèse manquante'); return v; } const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw Error('expression invalide'); i += m[0].length; return +m[0]; };
    const pow = () => { let v = atom(); if (s[i] === '^') { i++; v = Math.pow(v, pow()); } return v; };
    const mul = () => { let v = pow(); while (i < s.length && '*/%x'.includes(s[i])) { const o = s[i++], w = pow(); v = o === '/' ? v / w : o === '%' ? v % w : v * w; } return v; };
    const sum = () => { let v = mul(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + mul() : v - mul(); return v; };
    const r = sum(); if (i !== s.length) throw Error('expression invalide'); return String(+r.toPrecision(12));
  }
  async function digest(alg, text) { const b = await crypto.subtle.digest(alg, new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  function runJS(code) {
    return new Promise(res => {
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined') return res('js: Worker indisponible dans ce navigateur\n');
      const src = `['fetch','XMLHttpRequest','WebSocket','importScripts','indexedDB','EventSource'].forEach(k=>{try{Object.defineProperty(self,k,{value:undefined})}catch(e){}});
self.onmessage=e=>{const out=[];const f=(...a)=>{out.push(a.map(x=>typeof x==='string'?x:(()=>{try{return JSON.stringify(x)}catch(_){return String(x)}})()).join(' '))};
const c={log:f,error:f,warn:f,info:f};let r;try{try{r=new Function('console','return ('+e.data+'\\n)')(c)}catch(err){if(!(err instanceof SyntaxError))throw err;r=new Function('console',e.data)(c)}
if(r!==undefined)out.push(typeof r==='string'?r:(()=>{try{return JSON.stringify(r)}catch(_){return String(r)}})())}catch(err){out.push('Erreur: '+err.message)}postMessage(out.join('\\n'))};`;
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); let w;
      try { w = new Worker(url); } catch { URL.revokeObjectURL(url); return res('js: Worker bloqué\n'); }
      const done = t => { clearTimeout(to); w.terminate(); URL.revokeObjectURL(url); res(t); };
      const to = setTimeout(() => done('js: temps dépassé (3 s), programme arrêté\n'), 3000);
      w.onmessage = e => done(e.data ? String(e.data).slice(0, 20000) + '\n' : ''); w.onerror = e => done('Erreur: ' + e.message + '\n'); w.postMessage(code);
    });
  }
  const NAMES = ['help', 'clear', 'echo', 'pwd', 'cd', 'ls', 'cat', 'mkdir', 'touch', 'rm', 'rmdir', 'cp', 'mv', 'head', 'tail', 'wc', 'grep', 'sort', 'uniq', 'rev', 'nl', 'tee', 'find', 'tree', 'date', 'whoami', 'hostname', 'uname', 'uptime', 'env', 'printenv', 'export', 'history', 'which', 'seq', 'expr', 'bc', 'calc', 'base64', 'sha256sum', 'sha1sum', 'js', 'node', 'cowsay', 'fortune', 'neofetch', 'pkg', 'apt', 'df', 'free', 'sleep', 'true', 'false', 'exit', 'ping', 'curl', 'wget', 'ssh', 'nano', 'vi', 'sudo', 'reset', 'man'];
  const C = {
    help: () => `Commandes disponibles :\n${NAMES.filter(x => !['true', 'false', 'reset', 'apt', 'printenv', 'bc', 'calc', 'vi', 'sudo', 'ssh', 'wget'].includes(x)).join('  ')}\n\nAstuces :\n  cmd1 | cmd2        enchaîner (pipe)\n  cmd > fichier      écrire dans un fichier  (>> pour ajouter)\n  cmd1 && cmd2       exécuter la suite si la première réussit\n  js 2+2             exécuter du JavaScript (isolé, 3 s max)\n  Tab complète, flèches haut/bas = historique\n`,
    man: a => { if (!a[0]) throw Error('man: quelle page ?'); if (!NAMES.includes(a[0])) throw Error(`man: aucune entrée pour ${a[0]}`); return `${a[0]} : commande intégrée du terminal virtuel.\nTapez help pour la liste, ou essayez-la.\n`; },
    clear: () => '\x0c', reset: () => '\x0c',
    echo: a => { const n = a[0] === '-n'; return a.slice(n ? 1 : 0).join(' ') + (n ? '' : '\n'); },
    pwd: () => cwd + '\n',
    cd: a => { const n = norm(a[0] == null ? '~' : a[0] === '-' ? env.OLDPWD || cwd : a[0]); if (!exists(n)) throw Error(`cd: ${a[0]}: Aucun fichier ou dossier de ce type`); if (!isDir(n)) throw Error(`cd: ${a[0]}: n'est pas un dossier`); env.OLDPWD = cwd; cwd = n; env.PWD = n; return ''; },
    ls: a => {
      const [o, f] = opts(a, ['a', 'l', '1']); const out = [];
      for (const p of f.length ? f : ['.']) {
        const n = norm(p); if (!fs[n]) throw Error(`ls: ${p}: Aucun fichier ou dossier de ce type`);
        let list = fs[n].t === 'd' ? kids(n) : [n]; if (!o.a) list = list.filter(k => !base(k).startsWith('.'));
        const fmt = k => o.l ? `${fs[k].t === 'd' ? 'drwxr-xr-x' : '-rw-r--r--'} user ${String(fs[k].c ? fs[k].c.length : 0).padStart(6)} ${base(k)}${fs[k].t === 'd' ? '/' : ''}` : base(k) + (fs[k].t === 'd' ? '/' : '');
        if (f.length > 1) out.push(p + ':'); out.push(o.l || o['1'] ? list.map(fmt).join('\n') : list.map(fmt).join('  '));
      }
      return out.filter(Boolean).join('\n') + '\n';
    },
    cat: (a, i) => inputs(a, i, 'cat'),
    mkdir: a => { const [o, f] = opts(a, ['p']); if (!f.length) throw Error('mkdir: opérande manquant'); f.forEach(p => mkdir(p, o.p)); return ''; },
    touch: a => { if (!a.length) throw Error('touch: opérande manquant'); a.forEach(p => { const n = norm(p); if (!exists(n)) write(p, ''); }); return ''; },
    rm: a => { const [o, f] = opts(a, ['r', 'f', 'R']); if (!f.length) throw Error('rm: opérande manquant'); f.forEach(p => { try { rm(p, o.r || o.R); } catch (e) { if (!o.f || !e.message.includes('Aucun fichier')) throw e; } }); return ''; },
    rmdir: a => { a.forEach(p => { const n = norm(p); if (!isDir(n)) throw Error(`rmdir: ${p}: pas un dossier`); if (kids(n).length) throw Error(`rmdir: ${p}: dossier non vide`); rm(p, true); }); return ''; },
    cp: a => { const [o, f] = opts(a, ['r', 'R']); if (f.length < 2) throw Error('cp: opérande manquant'); const d = f.pop(); if (f.length > 1 && !isDir(norm(d))) throw Error('cp: la cible doit être un dossier'); f.forEach(s => copy(s, d, o.r || o.R)); return ''; },
    mv: a => { if (a.length < 2) throw Error('mv: opérande manquant'); const d = a.pop(); if (a.length > 1 && !isDir(norm(d))) throw Error('mv: la cible doit être un dossier'); a.forEach(s => { const n = norm(s), t = norm(d); if (t === n || t.startsWith(n + '/')) throw Error('mv: déplacement impossible'); copy(s, d, true); rm(s, true); }); return ''; },
    head: (a, i) => { const n = num(a, 10); return nl(lines(inputs(a, i, 'head')).slice(0, n)); },
    tail: (a, i) => { const n = num(a, 10); return nl(lines(inputs(a, i, 'tail')).slice(-n)); },
    wc: (a, i) => { const [o, f] = opts(a, ['l', 'w', 'c']); const t = inputs(f, i, 'wc'), l = lines(t).length, w = t.split(/\s+/).filter(Boolean).length, c = t.length; return (o.l ? l : o.w ? w : o.c ? c : `${l} ${w} ${c}`) + '\n'; },
    grep: (a, i) => { const [o, f] = opts(a, ['i', 'n', 'v', 'c']); if (!f.length) throw Error('grep: motif manquant'); const pat = f.shift(); let re; try { re = new RegExp(pat, o.i ? 'i' : ''); } catch { throw Error('grep: expression invalide'); } const ls = lines(inputs(f, i, 'grep')), r = []; ls.forEach((l, k) => { if (re.test(l) !== !!o.v) r.push(o.n ? `${k + 1}:${l}` : l); }); return o.c ? r.length + '\n' : nl(r); },
    sort: (a, i) => { const [o, f] = opts(a, ['r', 'n', 'u']); let l = lines(inputs(f, i, 'sort')); l.sort(o.n ? (x, y) => parseFloat(x) - parseFloat(y) : (x, y) => x.localeCompare(y)); if (o.r) l.reverse(); if (o.u) l = l.filter((x, k) => !k || x !== l[k - 1]); return nl(l); },
    uniq: (a, i) => { const [o, f] = opts(a, ['c']); const l = lines(inputs(f, i, 'uniq')), r = []; l.forEach(x => { const t = r[r.length - 1]; if (t && t[0] === x) t[1]++; else r.push([x, 1]); }); return nl(r.map(([x, n]) => o.c ? `${String(n).padStart(4)} ${x}` : x)); },
    rev: (a, i) => nl(lines(inputs(a, i, 'rev')).map(l => [...l].reverse().join(''))),
    nl: (a, i) => nl(lines(inputs(a, i, 'nl')).map((l, k) => `${String(k + 1).padStart(5)}  ${l}`)),
    tee: (a, i) => { a.forEach(f => write(f, i || '', false)); return i || ''; },
    find: a => { const nm = a.indexOf('-name'); let pat = null; if (nm >= 0) { pat = new RegExp('^' + a[nm + 1].replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); a.splice(nm, 2); } const start = norm(a[0] || '.'); if (!fs[start]) throw Error(`find: ${a[0]}: Aucun fichier ou dossier de ce type`); return nl(Object.keys(fs).filter(k => (k === start || k.startsWith(start === '/' ? '/' : start + '/')) && (!pat || pat.test(base(k)))).sort().map(k => k === '/' ? '/' : k)); },
    tree: a => { const st = norm(a[0] || '.'); if (!isDir(st)) throw Error('tree: pas un dossier'); const out = [st]; const walk = (d, pre) => { const k = kids(d); k.forEach((x, n) => { out.push(pre + (n === k.length - 1 ? '└── ' : '├── ') + base(x) + (isDir(x) ? '/' : '')); if (isDir(x)) walk(x, pre + (n === k.length - 1 ? '    ' : '│   ')); }); }; walk(st, ''); return nl(out); },
    date: a => { const d = new Date(); if (a[0] && a[0].startsWith('+')) return a[0].slice(1).replace(/%Y/g, d.getFullYear()).replace(/%m/g, String(d.getMonth() + 1).padStart(2, '0')).replace(/%d/g, String(d.getDate()).padStart(2, '0')).replace(/%H/g, String(d.getHours()).padStart(2, '0')).replace(/%M/g, String(d.getMinutes()).padStart(2, '0')).replace(/%S/g, String(d.getSeconds()).padStart(2, '0')).replace(/%F/g, d.toISOString().slice(0, 10)) + '\n'; return d.toString() + '\n'; },
    whoami: () => env.USER + '\n', hostname: () => env.HOSTNAME + '\n',
    uname: a => (a[0] === '-a' ? 'Mendoza 1.0 mendoza virtual #1 web' : 'Mendoza') + '\n',
    uptime: () => { const s = Math.floor((Date.now() - started) / 1000); return `session ouverte depuis ${Math.floor(s / 60)} min ${s % 60} s\n`; },
    env: () => nl(Object.entries(env).map(([k, v]) => k + '=' + v)), printenv: a => a.length ? nl(a.map(k => env[k] ?? '')) : C.env(),
    export: a => { a.forEach(x => { const m = /^([A-Za-z_]\w*)=(.*)$/.exec(x); if (!m) throw Error(`export: '${x}': identifiant invalide`); env[m[1]] = m[2]; }); return ''; },
    history: () => nl(hist.map((h, k) => `${String(k + 1).padStart(4)}  ${h}`)),
    which: a => { a.forEach(x => { if (!NAMES.includes(x)) throw Error(`which: ${x}: introuvable`); }); return nl(a.map(x => '/bin/' + x)); },
    seq: a => { const n = a.map(Number); if (!n.length || n.some(isNaN)) throw Error('seq: argument invalide'); const [s, st, e] = n.length === 1 ? [1, 1, n[0]] : n.length === 2 ? [n[0], 1, n[1]] : n; if (!st || (e - s) / st > 10000) throw Error('seq: intervalle trop grand'); const r = []; for (let x = s; st > 0 ? x <= e : x >= e; x += st) r.push(x); return nl(r.map(String)); },
    expr: a => calc(a.join('')) + '\n', bc: (a, i) => calc(a.length ? a.join('') : (i || '').trim()) + '\n', calc: a => calc(a.join('')) + '\n',
    base64: (a, i) => { const [o, f] = opts(a, ['d']); const t = inputs(f, i, 'base64'); try { return o.d ? decodeURIComponent(escape(atob(t.trim()))) + '\n' : btoa(unescape(encodeURIComponent(t.replace(/\n$/, '')))) + '\n'; } catch { throw Error('base64: entrée invalide'); } },
    sha256sum: async (a, i) => await digest('SHA-256', inputs(a, i, 'sha256sum')) + '  ' + (a[0] || '-') + '\n',
    sha1sum: async (a, i) => await digest('SHA-1', inputs(a, i, 'sha1sum')) + '  ' + (a[0] || '-') + '\n',
    js: a => { if (!a.length) throw Error('js: exemple : js 2+2   ou   js "console.log(1+1)"'); return runJS(a.join(' ')); },
    node: async a => { if (a[0] === '-e' || a[0] === '-p') return runJS(a.slice(1).join(' ')); if (a[0] && !a[0].startsWith('-')) return runJS(read(a[0], 'node')); throw Error('node: exemple : node -e "console.log(1)"  ou  node fichier.js'); },
    cowsay: a => { const t = a.join(' ') || 'Meuh !', bar = '-'.repeat(t.length + 2); return ` ${'_'.repeat(t.length + 2)}\n< ${t} >\n ${bar}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||\n`; },
    fortune: () => ['Petit à petit, l’oiseau fait son nid.', 'Qui veut aller loin ménage sa monture.', 'Le code propre est du code qu’on relit sans douleur.', 'Un bug n’est qu’une fonctionnalité mal comprise.'][Math.floor(Math.random() * 4)] + '\n',
    neofetch: () => `  user@${env.HOSTNAME}\n  ----------------\n  OS: Mendoza Linux (virtuel)\n  Shell: sh (intégré)\n  Fichiers: ${Object.keys(fs).length}  ·  Espace: ${Math.round(size() / 1024)} Ko / 300 Ko\n  Navigateur: ${(root.navigator && navigator.userAgent.match(/(Firefox|Edg|Chrome|Safari)\/[\d.]+/) || ['inconnu'])[0]}\n`,
    pkg: a => a[0] === 'list' || a[0] === 'list-installed' ? 'Tous les outils sont déjà inclus : tapez help.\n' : 'Simulation : le terminal virtuel contient déjà tout ce qu’il propose (pas d’installation de paquets).\n',
    apt: a => C.pkg(a), df: () => `Système de fichiers  Utilisé  Disponible\nvirtuel              ${Math.round(size() / 1024)} Ko     ${Math.round((LIMIT_BYTES - size()) / 1024)} Ko\n`,
    free: () => `Espace virtuel : ${Math.round(size() / 1024)} Ko utilisés sur 300 Ko\n`,
    sleep: async a => { const n = parseFloat(a[0]); if (isNaN(n) || n < 0 || n > 5) throw Error('sleep: durée de 0 à 5 secondes'); await sleep(n * 1000); return ''; },
    true: () => '', false: () => { throw Error(''); },
    exit: () => { if (hooks.exit) hooks.exit(); return ''; },
    ping: () => { throw Error('ping: réseau désactivé dans ce terminal'); }, curl: () => { throw Error('curl: réseau désactivé dans ce terminal'); }, wget: () => { throw Error('wget: réseau désactivé dans ce terminal'); }, ssh: () => { throw Error('ssh: réseau désactivé dans ce terminal'); },
    nano: () => { throw Error('nano: éditeur indisponible. Écrivez avec : echo "texte" > fichier   (>> pour ajouter)'); }, vi: () => C.nano(),
    sudo: () => { throw Error('sudo: inutile ici, vous êtes déjà administrateur de ce terminal virtuel'); }
  };
  function tokenize(line) {
    const T = []; let cur = '', has = false, q = null;
    const push = () => { if (has || cur) { T.push({ w: cur }); cur = ''; has = false; } };
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === q) q = null; else if (ch === '$' && q === '"') { const [v, n] = vari(line, i); cur += v; i += n; } else cur += ch; continue; }
      if (ch === '"' || ch === "'") { q = ch; has = true; }
      else if (ch === '$') { const [v, n] = vari(line, i); cur += v; i += n; has = true; }
      else if (/\s/.test(ch)) push();
      else if (ch === '|' || ch === ';') { push(); T.push({ op: ch }); }
      else if (ch === '&' && line[i + 1] === '&') { push(); T.push({ op: '&&' }); i++; }
      else if (ch === '>') { push(); if (line[i + 1] === '>') { T.push({ op: '>>' }); i++; } else T.push({ op: '>' }); }
      else cur += ch;
    }
    if (q) throw Error('guillemet non fermé'); push(); return T;
  }
  function vari(line, i) {
    if (line[i + 1] === '?') return ['\u0001?\u0002', 1];
    const m = /^\$(?:\{(\w+)\}|(\w+))/.exec(line.slice(i)); if (!m) return ['$', 0];
    return ['\u0001' + (m[1] || m[2]) + '\u0002', m[0].length - 1];
  }
  const expand = w => w.replace(/\u0001(\w+|\?)\u0002/g, (m, n) => n === '?' ? String(status) : (env[n] ?? ''));
  async function pipeline(seg, out) {
    let stdin = '', k = 0; const cmds = [[]];
    for (const t of seg) { if (t.op === '|') cmds.push([]); else cmds[cmds.length - 1].push(t); }
    for (const cmd of cmds) {
      const words = []; let red = null;
      for (let j = 0; j < cmd.length; j++) { const t = cmd[j]; if (t.op === '>' || t.op === '>>') { const f = cmd[j + 1]; if (!f || f.op) throw Error('erreur de syntaxe près de ">"'); red = [t.op, expand(f.w)]; j++; } else if (t.op) throw Error(`erreur de syntaxe près de "${t.op}"`); else words.push(expand(t.w)); }
      if (!words.length) throw Error('commande vide');
      const f = C[words[0]]; if (!f) throw Error(`${words[0]}: commande introuvable (tapez help)`);
      let res = await f(words.slice(1), stdin); res = res == null ? '' : String(res);
      if (red) { write(red[1], res, red[0] === '>>'); res = ''; }
      stdin = res; k++;
    }
    return stdin;
  }
  async function run(line) {
    line = line.trim(); if (!line) return '';
    if (hist[hist.length - 1] !== line) hist.push(line); if (hist.length > 200) hist.shift();
    let out = '';
    try {
      const raw = /^(?:js|node\s+-[ep])\s+([\s\S]+)$/.exec(line);
      if (raw) { let c = raw[1].trim(); if (/^(["']).*\1$/s.test(c) && !c.slice(1, -1).includes(c[0])) c = c.slice(1, -1); status = 0; return await runJS(c); }
      const T = tokenize(line), parts = [[]]; let ops = [];
      for (const t of T) { if (t.op === ';' || t.op === '&&') { ops.push(t.op); parts.push([]); } else parts[parts.length - 1].push(t); }
      for (let i = 0; i < parts.length; i++) {
        if (i > 0 && ops[i - 1] === '&&' && status !== 0) continue;
        if (!parts[i].length) { if (i === parts.length - 1 && i > 0) continue; throw Error('erreur de syntaxe'); }
        try { const r = await pipeline(parts[i]); if (r.startsWith('\x0c')) { out = '\x0c'; } else out += r; status = 0; }
        catch (e) { status = 1; if (e.message) out += e.message + '\n'; }
      }
    } catch (e) { status = 2; out += 'sh: ' + e.message + '\n'; }
    return out;
  }
  function complete(text) {
    const m = /(\S*)$/.exec(text), w = m[1], first = !/\s/.test(text.trim()) && !text.endsWith(' ');
    let pool;
    if (first && !w.includes('/')) pool = NAMES; else { const d = w.includes('/') ? w.slice(0, w.lastIndexOf('/') + 1) : ''; const dir = norm(d || '.'); pool = isDir(dir) ? kids(dir).map(k => d + base(k) + (isDir(k) ? '/' : '')) : []; }
    const hit = pool.filter(x => x.startsWith(w)); if (!hit.length) return { text, options: [] };
    let pre = hit[0]; for (const h of hit) while (!h.startsWith(pre)) pre = pre.slice(0, -1);
    return { text: text.slice(0, text.length - w.length) + (hit.length === 1 && !pre.endsWith('/') ? pre + ' ' : pre), options: hit.length > 1 ? hit : [] };
  }
  return { run, complete, prompt: () => `${env.USER}@${env.HOSTNAME}:${cwd === env.HOME ? '~' : cwd.startsWith(env.HOME + '/') ? '~' + cwd.slice(env.HOME.length) : cwd}$ `, history: () => hist, reset() { fs = null; storage.set('vfs', 'null'); } };
}

function open(box, opt) {
  const store = { get: k => { try { return localStorage.getItem('term_' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('term_' + k, v); } catch {} } };
  const sh = makeShell(store, { exit: () => opt && opt.onExit && opt.onExit() });
  if (!document.getElementById('termcss')) {
    const s = document.createElement('style'); s.id = 'termcss';
    s.textContent = `.tm{background:#0b0f14;color:#d7f5dc;font:14px/1.45 ui-monospace,Menlo,Consolas,monospace;border-radius:14px;padding:12px;display:flex;flex-direction:column;height:calc(100dvh - 150px);min-height:300px}
.tm pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}
.tm .out{flex:1;overflow-y:auto;padding:0 0 6px;margin:0;background:none;border-radius:0;white-space:normal;user-select:text}.tm .err{margin:0}.tm .cmd{color:#7ee787}.tm .err{color:#ffb4a9}
.tm .row{display:flex;gap:6px;align-items:center;border-top:1px solid #ffffff1f;padding-top:8px}
.tm .ps{color:#7ee787;white-space:nowrap;max-width:48%;overflow:hidden;text-overflow:ellipsis}
.tm input{flex:1;min-width:0;background:none;border:0;outline:0;color:inherit;font:inherit;font-size:16px;padding:6px 0}
.tm .keys{display:flex;gap:6px;margin-top:8px;overflow-x:auto}.tm .keys button{background:#1d2630;color:#d7f5dc;border:0;border-radius:8px;padding:8px 12px;font:inherit;flex:none;cursor:pointer}`;
    document.head.append(s);
  }
  const wrap = document.createElement('div'); wrap.className = 'tm';
  const out = document.createElement('div'); out.className = 'out';
  const row = document.createElement('div'); row.className = 'row';
  const ps = document.createElement('span'); ps.className = 'ps';
  const inp = document.createElement('input'); inp.autocapitalize = 'off'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocorrect', 'off'); inp.setAttribute('aria-label', 'Commande');
  const keys = document.createElement('div'); keys.className = 'keys'; row.append(ps, inp); wrap.append(out, row, keys); box.append(wrap);
  const print = (t, cls) => { const p = document.createElement('pre'); if (cls) p.className = cls; p.textContent = t; out.append(p); while (out.children.length > 400) out.firstChild.remove(); out.scrollTop = out.scrollHeight; };
  print('Terminal virtuel de TREHZA MENDOZA\nTout reste dans votre navigateur. Tapez help.\n');
  let hi = -1, busy = false; const refresh = () => { ps.textContent = sh.prompt(); }; refresh();
  async function exec(line) {
    if (busy) return; busy = true; print(sh.prompt() + line, 'cmd'); hi = -1;
    const r = await sh.run(line); if (r === '\x0c') out.replaceChildren(); else if (r) print(r.replace(/\n$/, ''));
    busy = false; refresh(); out.scrollTop = out.scrollHeight; if (box.isConnected) inp.focus();
  }
  inp.onkeydown = e => {
    if (e.key === 'Enter') { const v = inp.value; inp.value = ''; exec(v); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const h = sh.history(); if (h.length) { hi = hi < 0 ? h.length - 1 : Math.max(0, hi - 1); inp.value = h[hi]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const h = sh.history(); if (hi >= 0) { hi++; inp.value = hi >= h.length ? '' : h[hi]; if (hi >= h.length) hi = -1; } }
    else if (e.key === 'Tab') { e.preventDefault(); tab(); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.replaceChildren(); }
  };
  function tab() { const r = sh.complete(inp.value); inp.value = r.text; if (r.options.length) print(r.options.join('  ')); }
  [['Tab', tab], ['↑', () => inp.onkeydown({ key: 'ArrowUp', preventDefault() {} })], ['↓', () => inp.onkeydown({ key: 'ArrowDown', preventDefault() {} })], ['ls', () => exec('ls')], ['cd ..', () => exec('cd ..')], ['clear', () => exec('clear')], ['help', () => exec('help')]].forEach(([l, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => { f(); inp.focus(); }; keys.append(b); });
  setTimeout(() => inp.focus(), 50);
  return { exec, shell: sh };
}
root.Term = { open, makeShell };
})(typeof window !== 'undefined' ? window : globalThis);
