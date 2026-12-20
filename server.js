// Site TREHZA MENDOZA + bot Telegram d'administration. Aucune dépendance : Node 18+.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const C = require('./commands.js');
// Cherche un fichier du site à la racine, dans public/ ou public/img/ (GitHub depuis un téléphone aplatit les dossiers)
const asset = n => [n, 'public/' + n, 'public/img/' + n].map(f => path.join(__dirname, f)).find(f => fs.existsSync(f));

let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')); }
catch (e) { console.error('config.json illisible :', e.message); process.exit(1); }
const TOKEN = process.env.BOT_TOKEN || cfg.token;
const ADMIN = String(process.env.ADMIN_ID || cfg.admin_id || '');
const PORT = process.env.PORT || cfg.port || 3000;
const SITE_URL = [process.env.SITE_URL, process.env.RENDER_EXTERNAL_URL, cfg.site_url].map(x => String(x || '').replace(/\/+$/, '')).find(x => x.startsWith('https://')) || '';
const TG = process.env.TG_API || 'https://api.telegram.org';
const botOn = /^\d+:.+/.test(TOKEN || '');

const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const UP = path.join(DATA, 'uploads'); fs.mkdirSync(UP, { recursive: true });
const DBF = path.join(DATA, 'db.json');
let db = {
  profile: { name: '𝑻𝑹𝑬𝑯𝒁𝑨 𝑴𝑬𝑵𝑫𝑶𝒁𝑨', photo: 'img/profil.jpg',
    bio: '💻 Développeur & Informaticien\n🤖 Créateur de Bots & Sites Web\n🎓 Formateur | 🛍️ Vendeur\n🎬 Créateur de contenu\n🚀 Entrepreneur digital & Innovateur\n— TREHZA MENDOZA 🖤' },
  posts: [], stories: [], songs: [], messages: [], users: {}, sessions: {},
  backgrounds: [1, 2, 3, 4].map(i => ({ url: `img/fond${i}.jpg` })),
  prefix: '/', private: false, offset: 0,
  likes: {}, comments: {}, read: {},
  admins: {}, banned: {}, premium: {}, dms: {}, images: {}, secret: crypto.randomBytes(16).toString('hex'),
  links: { tiktok: 'https://www.tiktok.com/', youtube: 'https://www.youtube.com/', spotify: 'https://open.spotify.com/', x: 'https://x.com/',
    powered: 'https://t.me/Trehza_Mendoza', paiement: 'https://t.me/Trehza_Mendoza', bot: 'https://t.me/MrhackertmBot', email: 'Trehzamendoza.tm@gmail.com' }
};
if (fs.existsSync(DBF)) db = { ...db, ...JSON.parse(fs.readFileSync(DBF, 'utf8')) };
const save = () => { fs.writeFileSync(DBF + '.tmp', JSON.stringify(db)); fs.renameSync(DBF + '.tmp', DBF); };
const id = () => crypto.randomBytes(9).toString('hex');
save();
const pid = tid => crypto.createHmac('sha256', db.secret).update(String(tid)).digest('hex').slice(0, 16);
const isPremium = tid => M.isPremium(tid);
const pub = tid => M.pub(tid);
const role = tid => ADMIN && String(tid) === ADMIN ? 'owner' : db.admins[tid] || null;
function grant(tid, days, plan = 'plus') {
  const until = Math.max(Date.now(), db.premium[tid]?.until || 0) + days * 864e5;
  db.premium[tid] = { ...db.premium[tid], until, plan }; save(); return new Date(until).toLocaleDateString('fr');
}

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov',
  'audio/mpeg': '.mp3', 'audio/mp4': '.m4a', 'audio/webm': '.weba', 'audio/ogg': '.ogg' };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', ...Object.fromEntries(Object.entries(EXT).map(([m, e]) => [e, m])) };
function store(buf, ext) { const n = id() + ext; fs.writeFileSync(path.join(UP, n), buf); return 'uploads/' + n; }
const M = require('./market.js')({ db, save, id, pid, tg: (...a) => tg(...a), json: (...a) => json(...a), body: (...a) => body(...a), store, EXT, ADMIN, UP,
  role: t => role(t), kb: r => kb(r), botOn: () => botOn });
M.migrate(); save();

// ---------- Telegram ----------
async function tg(method, params = {}) {
  const r = await fetch(`${TG}/bot${TOKEN}/${method}`, { method: 'POST',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify(params), signal: AbortSignal.timeout(45000) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.description || 'Erreur Telegram');
  return j.result;
}
async function download(fileId, ext) {
  const f = await tg('getFile', { file_id: fileId });
  const r = await fetch(`${TG}/file/bot${TOKEN}/${f.file_path}`);
  if (!r.ok) throw new Error('téléchargement impossible');
  return store(Buffer.from(await r.arrayBuffer()), ext || path.extname(f.file_path).toLowerCase() || '.bin');
}
function mediaOf(m) {
  if (m.photo) return { id: m.photo.at(-1).file_id, type: 'image', ext: '.jpg' };
  if (m.animation) return { id: m.animation.file_id, type: 'video', ext: '.mp4', gif: true };
  if (m.video) return { id: m.video.file_id, type: 'video', ext: EXT[m.video.mime_type] || '.mp4' };
  if (m.audio) return { id: m.audio.file_id, type: 'audio', ext: EXT[m.audio.mime_type] || '.mp3' };
  if (m.voice) return { id: m.voice.file_id, type: 'audio', ext: '.ogg' };
  const t = m.document?.mime_type, e = EXT[t];
  if (e) return { id: m.document.file_id, type: t.split('/')[0], ext: e };
  return null;
}


const jobs = new Map(); // commande en cours, par personne
const MOD = ['pub', 'ban', 'unban', 'suppr', 'liste', 'utilisateur', 'delstory', 'signalements'];
const OWNER = ['addadmin', 'deladmin', 'prefix', 'nom'];
const can = (r, c) => r === 'owner' || (r === 'admin' && !OWNER.includes(c)) || (r === 'modo' && MOD.includes(c));
const ADMIN_CMDS = [
  ['pbt', 'publier images/vidéos + lien Acheter'], ['prof', 'photo, nom ou description du site'], ['story', 'story officielle (24 h)'],
  ['pub', 'message dans la communauté'], ['utilisateur', 'voir les utilisateurs'], ['apparence', 'ajouter des fonds'], ['song', 'musique du site'],
  ['lien', 'modifier les liens'], ['image', 'modifier menu, alive, fonds'], ['liste', 'voir les publications'],
  ['suppr', 'ID - supprimer une publication'], ['delstory', 'ID ou admin - supprimer des stories'],
  ['admins', 'voir les admins'], ['addadmin', 'ID admin|modo'], ['deladmin', 'ID'], ['ban', 'ID'], ['unban', 'ID'],
  ['premium', 'ID 30 - donner le premium (jours)'], ['unpremium', 'ID - retirer le premium'], ['stats', 'statistiques'],
  ['p', 'communauté privée / publique'], ['prefix', '! - changer le préfixe'],
  ['boost', 'ID [jours] - mettre une publication en avant'], ['unboost', 'ID - retirer le boost'], ['certif', 'demandes de certification (ou ID ok|non)'],
  ['plan', 'ID plus|pro|business [jours]'], ['nom', 'site|bot Nouveau nom'], ['signalements', 'voir les signalements']
];
const NEEDS_ARG = ['boost', 'unboost', 'plan', 'nom', 'suppr', 'delstory', 'addadmin', 'deladmin', 'ban', 'unban', 'premium', 'unpremium', 'prefix'];
const kb = rows => ({ inline_keyboard: rows.map(r => r.map(([text, d]) => d && d.web ? { text, web_app: { url: d.web } } : /^https:/.test(d) ? { text, url: d } : { text, callback_data: d })) });
const pairs = (a, n = 2) => a.reduce((r, x, i) => (i % n ? r.at(-1).push(x) : r.push([x]), r), []);
async function upload(method, field, file, params) {
  const f = new FormData();
  for (const [k, v] of Object.entries(params)) f.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  f.append(field, new Blob([fs.readFileSync(file)]), path.basename(file));
  const r = await fetch(`${TG}/bot${TOKEN}/${method}`, { method: 'POST', body: f, signal: AbortSignal.timeout(60000) });
  const j = await r.json(); if (!j.ok) throw new Error(j.description); return j.result;
}
const imagePath = k => { const u = db.images[k]; return u ? path.join(UP, path.basename(u)) : asset(k === 'menu' ? 'menu.jpg' : 'alive.mp4'); };
async function sendAlive(chat) {
  const f = imagePath('alive');
  try { await upload('sendVideoNote', 'video_note', f, { chat_id: chat }); }
  catch { await upload('sendVideo', 'video', f, { chat_id: chat }); }
}
function userMenu(tid) {
  return kb([...(SITE_URL ? [[['Ouvrir l\'application', { web: SITE_URL + '/' }], ['Jeux', { web: SITE_URL + '/?app=games' }]]] : []),
    ...pairs(C.cats.map((n, i) => [n, `c:${i}:0`])),
    ...(SITE_URL ? [[['Mon profil', { web: SITE_URL + '/?app=me' }], ['Commencer à vendre', { web: SITE_URL + '/?app=sell' }]]] : []),
    [[isPremium(tid) ? 'Plan ' + M.planOf(tid) : 'Plans et prix', 'buy']],
    ...(role(tid) ? [[['Administration', 'adm']]] : [])]);
}
const sendMenu = (chat, tid) => upload('sendPhoto', 'photo', imagePath('menu'), { chat_id: chat,
  caption: `${db.site_name}\n${C.list.length} commandes (100 gratuites).\nChoisissez une catégorie, ou tapez .commande`, reply_markup: userMenu(tid) });
function catKb(tid, ci, page) {
  const all = C.list.filter(x => x.cat === C.cats[ci]), pages = Math.ceil(all.length / 12);
  const rows = pairs(all.slice(page * 12, page * 12 + 12).map(x => [(x.free || isPremium(tid) ? '.' : '🔒 .') + x.name, 'r:' + x.name]));
  const nav = [];
  if (page > 0) nav.push(['‹', `c:${ci}:${page - 1}`]);
  nav.push(['Menu', 'home']);
  if (page < pages - 1) nav.push(['›', `c:${ci}:${page + 1}`]);
  return kb([...rows, nav]);
}
function buyInfo(chat, tid) {
  const until = db.premium[tid]?.until || 0, P = M.PLANS, cur = M.planOf(tid);
  const row = (n, t) => `${t} - ${P[n].eur} EUR / 30 jours (${P[n].stars} étoiles)\n   ${P[n].posts} publications, ${P[n].layouts} modèles de profil, ${P[n].stickers} stickers${P[n].stats ? ', statistiques' : ''}${P[n].badgeImg ? ', badge image' : ''}${P[n].boosts ? ', demandes de boost' : ''}`;
  return tg('sendMessage', { chat_id: chat,
    text: (until > Date.now() && cur !== 'free' ? `Plan ${cur} actif jusqu'au ${new Date(until).toLocaleDateString('fr')}.\n\n` : '') +
      `${db.site_name} - PLANS\n\nTous les plans : messagerie privée, ${C.list.length} commandes, 207 fonds animés, vue unique, création de stickers et GIF, demande de certification.\n\n` +
      [row('plus', 'PLUS'), row('pro', 'PRO'), row('business', 'BUSINESS')].join('\n\n') +
      `\n\nPaiement unique de 30 jours, sans renouvellement automatique. Reçu fourni par Telegram. Un problème : /paysupport`,
    reply_markup: kb([[['Plus 5 EUR', 'stars:plus'], ['Pro 15 EUR', 'stars:pro']], [['Business 20,5 EUR', 'stars:business']], [['Autre moyen de paiement', db.links.paiement]],
      ...(SITE_URL ? [[['Voir les détails', { web: SITE_URL + '/?app=sell' }]]] : [])]) });
}
async function userCmd(chat, tid, name, arg) {
  const x = C.map.get(name);
  if (db.banned[tid]) return;
  if (!x.free && !isPremium(tid)) return buyInfo(chat, tid);
  if (x.hint && !arg) { jobs.set(tid, { k: 'arg', name }); return tg('sendMessage', { chat_id: chat, text: `.${name}\nEnvoyez : ${x.hint}` }); }
  const r = C.run(name, arg);
  if (r.alive) return sendAlive(chat);
  const q = r.game ? '?game=' + r.game : r.open ? '?app=' + r.open : '';
  if (q && SITE_URL) return tg('sendMessage', { chat_id: chat, text: r.text || (r.game ? 'Jeu prêt. Appuyez pour jouer.' : 'Appuyez pour ouvrir.'),
    reply_markup: kb([[[r.game ? 'Jouer' : 'Ouvrir', { web: SITE_URL + '/' + q }]], [['Menu', 'home']]]) });
  if (q) return tg('sendMessage', { chat_id: chat, text: (r.text ? r.text + '\n\n' : '') + 'Cette commande est interactive sur le site (cauminute).', reply_markup: kb([[['Menu', 'home']]]) });
  return tg('sendMessage', { chat_id: chat, text: r.text, reply_markup: kb([[['Relancer', 'r:' + name], ['Menu', 'home']]]) });
}
const LINK_KEYS = () => Object.keys(db.links);
const lienKb = () => kb(pairs(LINK_KEYS().map(k => [k, 'l:' + k])));
const imageKb = () => kb([[['Image du menu', 'i:menu'], ['Vidéo alive', 'i:alive']], [['Photo de profil', 'i:profil'], ['Ajouter un fond', 'i:fond']], [['Supprimer un fond', 'i:del']]]);

async function certDecide(t, ok) {
  if (!db.users[t]) { delete db.certreq[t]; save(); return 'Utilisateur introuvable.'; }
  delete db.certreq[t]; if (ok) db.users[t].cert = true; save();
  tg('sendMessage', { chat_id: t, text: ok ? 'Votre certification est acceptée. Choisissez votre badge dans Commencer à vendre > Mon profil.' : 'Votre demande de certification a été refusée pour le moment.' }).catch(() => {});
  return (ok ? 'Certifié : ' : 'Refusé : ') + db.users[t].name;
}
function applyBotName() {
  if (!botOn || !db.bot_name || db.botNameSet === db.bot_name) return;
  tg('setMyName', { name: db.bot_name }).then(() => { db.botNameSet = db.bot_name; save(); }).catch(e => console.error('nom du bot :', e.message));
}
async function adminCmd(chat, tid, c, arg) {
  const say = (t, markup) => tg('sendMessage', { chat_id: chat, text: t, ...(markup ? { reply_markup: markup } : {}) });
  const P = db.prefix, set = j => jobs.set(tid, j);
  const isId = x => /^\d{4,15}$/.test(x || '');
  const [a1, a2] = arg.split(/\s+/);
  switch (c) {
    case 'pbt': set({ k: 'pbt', step: 'media', media: [] }); return say(`Envoyez vos photos, vidéos ou GIF (10 max). Quand tout est envoyé : ${P}ok`);
    case 'prof': set({ k: 'prof' }); return say('Envoyez :\n- une photo pour changer le profil\n- nom: Nouveau nom\n- bio: Nouvelle description');
    case 'story': set({ k: 'story' }); return say(`Envoyez vos photos ou vidéos de story. Fini : ${P}ok`);
    case 'pub': set({ k: 'pub' }); return say('Envoyez le message (texte, photo, vidéo ou vocal) pour la communauté.');
    case 'apparence': set({ k: 'bg' }); return say(`Envoyez vos images de fond (${db.backgrounds.length}/100). Fini : ${P}ok`);
    case 'song': set({ k: 'song' }); return say('Envoyez le fichier MP3. Il deviendra la musique du site.');
    case 'lien': return say('Quel lien modifier ?\nPour le bouton Acheter d’une publication : choisissez la publication avec ' + P + 'liste puis écrivez\n' + P + 'lien ID https://...', lienKb());
    case 'image': return say('Que voulez-vous modifier ?', imageKb());
    case 'utilisateur': {
      const l = Object.entries(db.users).map(([i, u]) => `${u.name}${u.username ? ' @' + u.username : ''} - ${i}${isPremium(i) ? ' [premium]' : ''}${db.banned[i] ? ' [banni]' : ''}`);
      return say(`${l.length} utilisateur(s)\n` + l.join('\n').slice(0, 3900));
    }
    case 'prefix':
      if (!/^[^\s\w.]{1,3}$/.test(arg)) return say(`Exemple : ${P}prefix !   (1 à 3 symboles, sauf le point)`);
      db.prefix = arg; save(); return say(`Nouveau préfixe : ${arg}  (/menu marche toujours)`);
    case 'p': db.private = !db.private; save(); return say(db.private ? 'Communauté PRIVÉE : invisible pour les visiteurs non connectés, inscriptions fermées.' : 'Communauté PUBLIQUE : inscriptions ouvertes.');
    case 'liste': return say(db.posts.map(p => `${p.id} - ${(p.desc || 'sans description').slice(0, 50)}`).join('\n').slice(0, 3900) || 'Aucune publication.');
    case 'suppr': {
      const n = db.posts.length; db.posts = db.posts.filter(p => p.id !== arg); save();
      return say(db.posts.length < n ? 'Publication supprimée.' : `ID introuvable. Voir ${P}liste`);
    }
    case 'delstory': {
      if (arg !== 'admin' && !isId(arg)) return say(`Exemple : ${P}delstory admin  ou  ${P}delstory 123456789`);
      if (role(tid) === 'modo' && arg === 'admin') return say('Réservé aux admins.');
      const n = db.stories.length; db.stories = db.stories.filter(s => (s.uid || 'admin') !== arg); save();
      return say(`${n - db.stories.length} story supprimée(s).`);
    }
    case 'admins': return say('Propriétaire : ' + ADMIN + '\n' + (Object.entries(db.admins).map(([i, r]) => `${i} - ${r}`).join('\n') || 'Aucun autre admin.'));
    case 'addadmin':
      if (!isId(a1) || !['admin', 'modo'].includes(a2)) return say(`Exemple : ${P}addadmin 123456789 modo\n\nadmin : contrôle le site\nmodo : communauté, bannissements, publications à supprimer`);
      if (a1 === ADMIN) return say('Vous êtes déjà propriétaire.');
      db.admins[a1] = a2; save(); return say(`${a1} est maintenant ${a2}.`);
    case 'deladmin': delete db.admins[a1]; jobs.delete(a1); save(); return say(`${a1} n’est plus admin.`);
    case 'ban':
      if (!isId(a1)) return say(`Exemple : ${P}ban 123456789`);
      if (role(a1)) return say('Impossible de bannir un membre de l’administration.');
      db.banned[a1] = true;
      for (const [k, v] of Object.entries(db.sessions)) if (v === a1) delete db.sessions[k];
      save(); return say(`${a1} est banni.`);
    case 'unban': delete db.banned[a1]; save(); return say(`${a1} est débanni.`);
    case 'premium': {
      const d = +a2 || 30;
      if (!isId(a1) || d < 1 || d > 3650) return say(`Exemple : ${P}premium 123456789 30`);
      return say(`Premium activé pour ${a1} jusqu’au ${grant(a1, d)}.`);
    }
    case 'unpremium': delete db.premium[a1]; save(); return say(`Premium retiré à ${a1}.`);
    case 'boost': {
      const post = db.posts.find(x => x.id === a1); if (!post) return say(`Publication introuvable. Voir ${P}liste`);
      const d = Math.min(90, Math.max(1, +a2 || 7)); post.boost = Date.now() + d * 864e5; save(); return say(`Publication ${post.id} mise en avant pendant ${d} jour(s).`);
    }
    case 'unboost': { const post = db.posts.find(x => x.id === a1); if (!post) return say('Introuvable.'); delete post.boost; save(); return say('Boost retiré.'); }
    case 'certif': {
      if (isId(a1) && ['ok', 'non'].includes(a2)) return certDecide(a1, a2 === 'ok').then(m => say(m));
      const l = Object.keys(db.certreq); if (!l.length) return say('Aucune demande en attente.');
      return tg('sendMessage', { chat_id: chat, text: l.length + ' demande(s) :', reply_markup: kb(l.slice(0, 20).map(t => [[`${db.users[t]?.name || t} - Accepter`, 'ct:ok:' + t], ['Refuser', 'ct:no:' + t]])) });
    }
    case 'plan': {
      const d = Math.min(3650, Math.max(1, +(arg.split(/\s+/)[2]) || 30));
      if (!isId(a1) || !M.PLANS[a2]) return say(`Exemple : ${P}plan 123456789 pro 30  (plus, pro, business)`);
      return say(`Plan ${a2} activé pour ${a1} jusqu’au ${grant(a1, d, a2)}.`);
    }
    case 'nom': {
      const kind = a1, val = arg.slice(a1.length).trim().slice(0, 40);
      if (!['site', 'bot'].includes(kind) || val.length < 2) return say(`Exemple : ${P}nom site Mon Site   ou   ${P}nom bot Mon Bot`);
      if (kind === 'site') db.site_name = val; else { db.bot_name = val; db.botNameSet = ''; applyBotName(); }
      save(); return say('Nom mis à jour : ' + val);
    }
    case 'signalements': {
      const l = db.reports.slice(-15).reverse().map(r => `${r.id} - ${r.kind} ${r.ref} - ${r.reason || '-'}`);
      return say(l.join('\n') || 'Aucun signalement.');
    }
    case 'stats': return say(`Utilisateurs : ${Object.keys(db.users).length}\nPremium : ${Object.keys(db.premium).filter(isPremium).length}\nPublications : ${db.posts.length}\nMessages : ${db.messages.length}\nBannis : ${Object.keys(db.banned).length}`);
  }
}
function adminMenu(chat, tid) {
  const l = ADMIN_CMDS.filter(([c]) => can(role(tid), c));
  return tg('sendMessage', { chat_id: chat, text: `ADMINISTRATION (${role(tid)})\n` + l.map(([c, d]) => `${db.prefix}${c} - ${d}`).join('\n') + `\n${db.prefix}annuler`,
    reply_markup: kb(pairs(l.map(([c]) => [c, 'a:' + c]), 3)) });
}

async function onCallback(q) {
  tg('answerCallbackQuery', { callback_query_id: q.id }).catch(() => {});
  if (!q.message || q.message.chat.type !== 'private') return;
  const chat = q.message.chat.id, tid = String(q.from.id), r = role(tid);
  const [k, v, w] = (q.data || '').split(':');
  const edit = markup => tg('editMessageReplyMarkup', { chat_id: chat, message_id: q.message.message_id, reply_markup: markup }).catch(() => {});
  const say = t => tg('sendMessage', { chat_id: chat, text: t });
  if (db.banned[tid]) return;
  if (k === 'c' && C.cats[+v]) return edit(catKb(tid, +v, +w || 0));
  if (k === 'home') return edit(userMenu(tid));
  if (k === 'r' && C.map.has(v)) return userCmd(chat, tid, v, '');
  if (k === 'buy') return buyInfo(chat, tid);
  if (k === 'stars') {
    const pl = M.PLANS[v]; if (!pl) return;
    const nm = v[0].toUpperCase() + v.slice(1);
    return tg('sendInvoice', { chat_id: chat, title: `${nm} - 30 jours`, description: `Plan ${nm} pendant 30 jours (${pl.eur} EUR). Paiement unique, sans renouvellement automatique.`,
      payload: 'plan:' + v, provider_token: '', currency: 'XTR', prices: [{ label: `${nm} 30 jours`, amount: pl.stars }] });
  }
  if (!r) return; // tout ce qui suit est réservé à l'administration
  if (k === 'adm') return adminMenu(chat, tid);
  if (k === 'ct' && can(r, 'certif')) return say(await certDecide(w, v === 'ok'));
  if (k === 'bs' && can(r, 'boost')) {
    const post = db.posts.find(x => x.id === v); if (!post) return say('Publication introuvable.');
    if (+w) { post.boost = Date.now() + +w * 864e5; save(); return say(`Publication ${v} boostée ${w} jours.`); } return say('Ignoré.');
  }
  if (k === 'rp' && can(r, 'suppr')) {
    if (v === 'del') { const n = db.posts.length; db.posts = db.posts.filter(x => x.id !== w); save(); return say(db.posts.length < n ? 'Publication supprimée.' : 'Déjà supprimée.'); }
    return say('Signalement ignoré.');
  }
  if (k === 'a' && can(r, v)) return adminCmd(chat, tid, v, '');
  if (k === 'l' && can(r, 'lien') && LINK_KEYS().includes(v)) { jobs.set(tid, { k: 'lien', key: v }); return say(`${v}\nActuel : ${db.links[v]}\n\nEnvoyez le nouveau ${v === 'email' ? 'email' : 'lien (https://...)'}`); }
  if (k === 'i' && can(r, 'image')) {
    if (v === 'del') return tg('sendMessage', { chat_id: chat, text: db.backgrounds.length ? 'Touchez le fond à supprimer :' : 'Aucun fond.',
      reply_markup: kb(pairs(db.backgrounds.map((b, i) => [`Fond ${i + 1}`, 'd:' + crypto.createHash('md5').update(b.url).digest('hex').slice(0, 10)]), 3)) });
    if (v === 'profil') { jobs.set(tid, { k: 'prof' }); return say('Envoyez la nouvelle photo de profil.'); }
    if (v === 'fond') { jobs.set(tid, { k: 'bg' }); return say('Envoyez la nouvelle image de fond.'); }
    jobs.set(tid, { k: 'img', key: v }); return say(v === 'menu' ? 'Envoyez la nouvelle image du menu.' : 'Envoyez la nouvelle vidéo alive (carrée pour l’avoir en rond).');
  }
  if (k === 'd' && can(r, 'image')) {
    const n = db.backgrounds.length;
    db.backgrounds = db.backgrounds.filter(b => crypto.createHash('md5').update(b.url).digest('hex').slice(0, 10) !== v); save();
    return say(db.backgrounds.length < n ? 'Fond supprimé.' : 'Ce fond n’existe plus.');
  }
}

async function onMessage(m) {
  if (!m.from || m.chat.type !== 'private') return;
  const chat = m.chat.id, tid = String(m.from.id), say = t => tg('sendMessage', { chat_id: chat, text: t });
  if (m.successful_payment) {
    const sp = m.successful_payment;
    const pl = /^plan:(\w+)$/.exec(sp.invoice_payload || '')?.[1];
    if (!M.PLANS[pl] || sp.currency !== 'XTR' || sp.total_amount !== M.PLANS[pl].stars) return;
    if (db.premium[tid]?.charge === sp.telegram_payment_charge_id) return;
    const until = grant(tid, 30, pl);
    db.premium[tid].charge = sp.telegram_payment_charge_id; save();
    return say(`Merci ! Plan ${pl} actif jusqu’au ${until}. Reçu Telegram : ${sp.telegram_payment_charge_id}`);
  }
  const text = (m.text || '').trim(), r = role(tid), P = db.prefix;
  if (text === '/id') return say('Votre ID Telegram : ' + tid);
  if (text === '/paysupport') return say('Un problème de paiement ? Écrivez à ' + db.links.paiement);
  if (db.banned[tid]) return;
  if (/^\/start\s+plans/.test(text)) return buyInfo(chat, tid);
  if (/^\/start\b/.test(text) || text === '.menu' || text === '.start' || text === '/menu') {
    jobs.delete(tid);
    await sendMenu(chat, tid);
    return r && text === '/menu' ? adminMenu(chat, tid) : undefined;
  }
  if (text === '.premium') return buyInfo(chat, tid);
  if (text.startsWith('.')) {
    const [n, ...rest] = text.slice(1).split(/\s+/);
    if (C.map.has(n.toLowerCase())) { jobs.delete(tid); return userCmd(chat, tid, n.toLowerCase(), text.slice(1 + n.length).trim()); }
  }
  let job = jobs.get(tid);
  if (job?.k === 'arg') { jobs.delete(tid); if (!text) return say('Envoyez du texte.'); return userCmd(chat, tid, job.name, text); }
  if (!r) return; // les commandes d'administration n'existent pas pour les autres
  if (text.startsWith(P)) {
    const [c0, ...rest] = text.slice(P.length).split(/\s+/), c = c0.toLowerCase(), arg = rest.join(' ');
    if (c === 'annuler') { jobs.delete(tid); return say('Annulé.'); }
    if (c === 'ok') {
      if (job?.k === 'pbt' && job.step === 'media') {
        if (!job.media.length) return say('Envoyez au moins une photo ou vidéo.');
        job.step = 'desc'; return say('Écrivez la description (ou : non)');
      }
      jobs.delete(tid); return say('Terminé.');
    }
    if (c === 'admins' || ADMIN_CMDS.some(x => x[0] === c)) {
      if (!can(r, c)) return say('Votre rôle ne permet pas cette commande.');
      if (c === 'lien' && rest.length === 2) {
        const post = db.posts.find(p => p.id === rest[0]);
        if (!post || !/^https?:\/\/\S+$/i.test(rest[1])) return say(`Exemple : ${P}lien ID https://...  (ID visible avec ${P}liste)`);
        post.link = rest[1]; save(); return say('Lien Acheter modifié.');
      }
      return adminCmd(chat, tid, c, arg);
    }
    if (!job || !['desc', 'link'].includes(job.step)) return say(`Commande inconnue. /menu`);
  }
  if (!job) return say('/menu pour voir les commandes.');
  const med = mediaOf(m), done = t => { jobs.delete(tid); save(); return say(t); };
  const get = async () => ({ url: await download(med.id, med.ext), type: med.type, gif: !!med.gif });
  switch (job.k) {
    case 'pbt':
      if (job.step === 'media') {
        if (!med || med.type === 'audio') return say('Envoyez une photo, vidéo ou GIF.');
        if (job.media.length >= 10) return say(`10 maximum. Tapez ${P}ok`);
        job.media.push(await get()); return say(`Reçu (${job.media.length}). Encore un fichier, ou ${P}ok`);
      }
      if (!text) return say('Envoyez du texte.');
      if (job.step === 'desc') { job.desc = text.toLowerCase() === 'non' ? '' : text; job.step = 'link'; return say('Envoyez le lien du bouton Acheter (https://...) ou : non'); }
      if (text.toLowerCase() !== 'non' && !/^https?:\/\/\S+$/i.test(text)) return say('Le lien doit commencer par https:// (ou écrivez : non)');
      db.posts.unshift({ id: id().slice(0, 6), media: job.media, desc: job.desc, link: text.toLowerCase() === 'non' ? '' : text, at: Date.now() });
      return done('Publié sur le site.');
    case 'prof':
      if (med?.type === 'image') db.profile.photo = (await get()).url;
      else if (/^nom\s*:/i.test(text)) db.profile.name = text.replace(/^nom\s*:\s*/i, '');
      else if (/^bio\s*:/i.test(text)) db.profile.bio = text.replace(/^bio\s*:\s*/i, '');
      else return say('Une photo, ou nom: ..., ou bio: ...');
      return done('Profil mis à jour.');
    case 'story':
      if (!med || med.type === 'audio') return say('Envoyez une photo ou vidéo.');
      db.stories.push({ ...(await get()), at: Date.now() }); save(); return say(`Story ajoutée. Une autre, ou ${P}ok`);
    case 'bg':
      if (med?.type !== 'image') return say('Envoyez une image.');
      if (db.backgrounds.length >= 100) return say('Limite de 100 images atteinte.');
      db.backgrounds.push(await get()); save(); return say(`Image ajoutée (${db.backgrounds.length}/100). Une autre, ou ${P}ok`);
    case 'song':
      if (med?.type !== 'audio') return say('Envoyez un fichier audio (MP3).');
      db.songs.push(await get()); return done('Musique mise en ligne.');
    case 'img':
      if (med?.type !== (job.key === 'menu' ? 'image' : 'video')) return say(job.key === 'menu' ? 'Envoyez une image.' : 'Envoyez une vidéo.');
      db.images[job.key] = (await get()).url; return done('Modifié.');
    case 'lien': {
      const ok = job.key === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) : /^https:\/\/\S+$/i.test(text);
      if (!ok) return say(job.key === 'email' ? 'Email invalide.' : 'Le lien doit commencer par https://');
      db.links[job.key] = text; return done('Lien modifié.');
    }
    case 'pub':
      if (!med && !text) return say('Message vide.');
      db.messages.push({ id: id(), admin: true, text: text || m.caption || '', media: med ? await get() : null, at: Date.now() });
      return done('Envoyé dans la communauté.');
  }
}

let queue = Promise.resolve();
async function poll() {
  if (SITE_URL) tg('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Application', web_app: { url: SITE_URL + '/' } } }).catch(e => console.error(e.message));
  for (;;) {
    try {
      const ups = await tg('getUpdates', { offset: db.offset, timeout: 30, allowed_updates: ['message', 'callback_query', 'pre_checkout_query'] });
      for (const u of ups) {
        db.offset = u.update_id + 1;
        const pc = u.pre_checkout_query;
        if (pc) { // Telegram exige une réponse en moins de 10 s
          const pl = /^plan:(\w+)$/.exec(pc.invoice_payload || '')?.[1], ok = !!M.PLANS[pl] && pc.currency === 'XTR' && pc.total_amount === M.PLANS[pl].stars && !db.banned[pc.from.id];
          tg('answerPreCheckoutQuery', { pre_checkout_query_id: pc.id, ok, ...(ok ? {} : { error_message: 'Paiement refusé.' }) }).catch(e => console.error(e.message));
        }
        if (u.callback_query) queue = queue.then(() => onCallback(u.callback_query)).catch(e => console.error(e.message));
        if (u.message) queue = queue.then(() => onMessage(u.message)).catch(e => {
          console.error(e.message);
          return tg('sendMessage', { chat_id: u.message.chat.id, text: 'Erreur : ' + e.message + '\n(Telegram limite les fichiers des bots à 20 Mo)' }).catch(() => {});
        });
      }
      if (ups.length) { await queue; save(); }
    } catch (e) { console.error('bot :', e.message); await new Promise(r => setTimeout(r, 4000)); }
  }
}

// ---------- API du site ----------
const codes = new Map();
const json = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
function body(req, max) {
  return new Promise((ok, no) => {
    const c = []; let n = 0;
    req.on('data', d => { n += d.length; if (n > max) no(new Error('Fichier trop lourd (20 Mo max)')); else c.push(d); });
    req.on('end', () => ok(Buffer.concat(c))); req.on('error', no);
  });
}
function tgInitUser(init) {
  if (!TOKEN) return null;
  const q = new URLSearchParams(init), hash = q.get('hash'); q.delete('hash');
  if (!hash) return null;
  const data = [...q.entries()].map(([k, v]) => k + '=' + v).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(TOKEN).digest();
  const mine = crypto.createHmac('sha256', secret).update(data).digest();
  let theirs; try { theirs = Buffer.from(hash, 'hex'); } catch { return null; }
  if (theirs.length !== mine.length || !crypto.timingSafeEqual(mine, theirs)) return null;
  if (Date.now() / 1000 - +q.get('auth_date') > 86400) return null;
  try { const u = JSON.parse(q.get('user')); return u && u.id ? u : null; } catch { return null; }
}
async function startSession(res, tid) {
  if (db.banned[tid]) return json(res, 403, { error: 'Compte banni.' });
  if (db.private && !db.users[tid] && tid !== ADMIN) return json(res, 403, { error: 'La communauté est privée.' });
  const ch = await tg('getChat', { chat_id: tid });
  let photo = null;
  try {
    const ph = await tg('getUserProfilePhotos', { user_id: +tid, limit: 1 });
    if (ph.photos[0]) photo = await download(ph.photos[0][0].file_id, '.jpg');
  } catch {}
  const old = db.users[tid] || {}, tgName = [ch.first_name, ch.last_name].filter(Boolean).join(' ') || tid;
  db.users[tid] = { ...old, name: old.nameEdited ? old.name : tgName, username: ch.username || '', photo: old.photoEdited ? old.photo : photo, joined: old.joined || Date.now() };
  if (old.lastDay !== Math.floor(Date.now() / 864e5)) { db.users[tid].lastDay = Math.floor(Date.now() / 864e5); M.xp(tid, 'daily'); }
  const s = crypto.randomBytes(24).toString('hex'); db.sessions[s] = tid; (db.sess_at ||= {})[s] = Date.now(); save();
  return json(res, 200, { session: s, me: tid });
}
function who(req) {
  const tok = (req.headers.authorization || '').replace('Bearer ', ''), s = db.sessions[tok];
  if (!s) return null;
  const at = (db.sess_at ||= {})[tok] ||= Date.now();
  if (Date.now() - at > 30 * 864e5) { delete db.sessions[tok]; delete db.sess_at[tok]; return null; }
  return db.users[s] && !db.banned[s] ? s : null;
}
function serve(req, res, file) {
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('404'); }
    const h = { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff' };
    let a = 0, b = st.size - 1, code = 200;
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(+m[2], b); } else a = Math.max(0, st.size - +m[2]);
      if (a > b) { res.writeHead(416); return res.end(); }
      code = 206; h['content-range'] = `bytes ${a}-${b}/${st.size}`;
    }
    h['content-length'] = b - a + 1; res.writeHead(code, h);
    fs.createReadStream(file, { start: a, end: b }).pipe(res);
  });
}

async function readMessage(req, res, me) {
  const type = (req.headers['content-type'] || '').split(';')[0], h = M.parseMsgHeaders(req);
  let text = '', media = null;
  if (type === 'application/json') {
    const j = JSON.parse(await body(req, 20000));
    text = String(j.text || '').trim().slice(0, 4000);
    if (j.sticker) { // sticker ou GIF déjà enregistré par l'utilisateur
      const st = (db.users[me]?.stickers || []).find(x => x.id === j.sticker);
      if (!st) return json(res, 404, { error: 'Sticker introuvable' });
      media = { url: st.url, type: 'image', sticker: !st.gif, gif: !!st.gif };
    }
  } else {
    if (!EXT[type]) return json(res, 415, { error: 'Type de fichier non accepté' });
    const buf = await body(req, 20 << 20);
    try { media = { url: M.safeStore(buf, type, h.once ? 'once' : ''), type: type.split('/')[0] }; } catch (e) { return json(res, 415, { error: e.message }); }
    text = h.text;
    if (h.once && !isPremium(me)) { M.unlink(media.url); return json(res, 402, { error: 'Vue unique : réservé aux plans payants', need: 'plan' }); }
    if (h.once && /^(image|video)$/.test(media.type)) media.once = true;
    if (h.sticker && type.startsWith('image/')) media.sticker = true;
    if (h.gif) media.gif = true;
    if (media.type === 'audio' && h.dur) media.dur = h.dur;
    if (media.type === 'audio' && h.wave) media.wave = h.wave;
  }
  if (!text && !media) return json(res, 400, { error: 'Message vide' });
  return { text, media };
}
async function api(req, res, p) {
  const me = who(req);
  if (await M.api(req, res, p, me) !== false) return;
  if (p === '/api/site') return json(res, 200, { profile: db.profile, posts: db.posts.filter(x => !x.uid).map(x => ({ ...x,
      likes: Object.keys(db.likes[x.id] || {}).filter(t => !db.banned[t]).length, liked: !!(me && db.likes[x.id]?.[me]),
      comments: (db.comments[x.id] || []).filter(c => !db.banned[c.uid]).length })),
    stories: db.stories.filter(s => Date.now() - s.at < 864e5 && !db.banned[s.uid]).map(({ uid, views, ...s }) => ({ ...s, user: uid ? pub(uid) : null })),
    site_name: db.site_name, backgrounds: db.backgrounds, song: db.songs.at(-1)?.url || null, links: db.links, alive: db.images.alive || 'img/alive.mp4', menu: db.images.menu || 'img/menu.jpg' });
  if (p === '/api/like' && req.method === 'POST') {
    if (!me) return json(res, 401, { error: 'Connectez-vous' });
    const { id: postId } = JSON.parse(await body(req, 2000));
    const post = db.posts.find(x => x.id === postId);
    if (!post) return json(res, 404, { error: 'Publication introuvable' });
    const l = db.likes[post.id] ||= {};
    if (l[me]) delete l[me]; else { l[me] = 1; if (post.uid && post.uid !== me) M.xp(post.uid, 'like'); }
    save(); return json(res, 200, { likes: Object.keys(l).filter(t => !db.banned[t]).length, liked: !!l[me] });
  }
  if (p === '/api/comments') {
    let pidPost = new URL(req.url, 'http://x').searchParams.get('id'), text = '';
    if (req.method === 'POST') {
      if (!me) return json(res, 401, { error: 'Connectez-vous' });
      text = String(JSON.parse(await body(req, 5000)).text || '').trim().slice(0, 1000);
      if (!text) return json(res, 400, { error: 'Commentaire vide' });
    }
    if (!db.posts.some(x => x.id === pidPost)) return json(res, 404, { error: 'Publication introuvable' });
    if (text) { (db.comments[pidPost] ||= []).push({ id: id(), uid: me, text, at: Date.now() }); M.xp(me, 'comment'); save(); }
    return json(res, 200, { comments: (db.comments[pidPost] || []).filter(c => !db.banned[c.uid]).slice(-300).map(({ uid, ...c }) => ({ ...c, user: pub(uid) })) });
  }
  if (p === '/api/commands') return json(res, 200, { premium: !!me && isPremium(me), list: C.list.map(({ cat, name, hint, free, game, open }) => ({ cat, name, hint, free, game, open })) });
  if (p === '/api/cmd' && req.method === 'POST') {
    if (!me) return json(res, 401, { error: 'Connectez-vous à la communauté' });
    const b = JSON.parse(await body(req, 20000)), x = C.map.get(String(b.name));
    if (!x) return json(res, 404, { error: 'Commande inconnue' });
    if (!x.free && !isPremium(me)) return json(res, 402, { error: 'Commande Premium' });
    return json(res, 200, C.run(x.name, b.arg));
  }
  if (p === '/api/stories' && req.method === 'POST') {
    if (!me) return json(res, 401, { error: 'Connectez-vous' });
    const type = (req.headers['content-type'] || '').split(';')[0];
    if (!EXT[type] || !/^(image|video)/.test(type)) return json(res, 415, { error: 'Photo ou vidéo seulement' });
    if (db.stories.filter(s => s.uid === me && Date.now() - s.at < 864e5).length >= 10) return json(res, 429, { error: '10 stories par jour maximum' });
    let caption = '';
    try { caption = decodeURIComponent(req.headers['x-caption'] || '').trim().slice(0, 600); } catch {}
    let surl; try { surl = M.safeStore(await body(req, 20 << 20), type); } catch (e) { return json(res, 415, { error: e.message }); }
    db.stories.push({ id: id().slice(0, 8), url: surl, type: type.split('/')[0], caption, uid: me, at: Date.now() }); M.xp(me, 'story'); save();
    return json(res, 200, {});
  }
  if (p === '/api/dm') {
    if (!me) return json(res, 401, { error: 'Connectez-vous' });
    if (!isPremium(me)) return json(res, 402, { error: 'Messagerie privée réservée aux membres Premium' });
    const to = new URL(req.url, 'http://x').searchParams.get('with');
    if (!to) return json(res, 200, { users: Object.keys(db.users).filter(t => t !== me && !db.banned[t]).map(t => {
      const k = [me, t].sort().join(':'), m = db.dms[k] || [], l = m.at(-1), seen = db.read[k]?.[me] || 0;
      return { ...pub(t), at: l?.at || 0, last: l ? (l.del ? 'Message supprimé' : l.media?.once ? 'Vue unique' : l.media?.sticker ? 'Sticker' : l.media?.gif ? 'GIF' : (l.text || { image: 'Photo', video: 'Vidéo', audio: 'Message vocal' }[l.media?.type] || '')).slice(0, 80) : '',
        unread: m.filter(x => x.uid !== me && x.at > seen).length };
    }).sort((a, b) => b.at - a.at) });
    const other = Object.keys(db.users).find(t => t !== me && !db.banned[t] && pid(t) === to);
    if (!other) return json(res, 404, { error: 'Utilisateur introuvable' });
    const key = [me, other].sort().join(':');
    if (req.method === 'GET') (db.read[key] ||= {})[me] = Date.now(), save();
    if (req.method === 'GET') return json(res, 200, { me: pid(me), members: [],
      messages: (db.dms[key] || []).slice(-300).map(m => M.viewMsg(m, me)).map(({ uid, seen, ...x }) => ({ ...x, uid: pid(uid), user: pub(uid) })) });
    if (req.method === 'POST') {
      const msg = await readMessage(req, res, me); if (!msg) return;
      (db.dms[key] ||= []).push({ id: id(), uid: me, ...msg, at: Date.now() }); M.xp(me, 'msg'); save();
      return json(res, 200, {});
    }
  }
  if (p === '/api/code' && req.method === 'POST') {
    if (!botOn) return json(res, 503, { error: "Le bot n'est pas encore configuré." });
    const { tid } = JSON.parse(await body(req, 2000));
    if (!/^\d{4,15}$/.test(tid)) return json(res, 400, { error: 'ID invalide' });
    if (db.banned[tid]) return json(res, 403, { error: 'Ce compte est banni.' });
    if (db.private && !db.users[tid] && tid !== ADMIN) return json(res, 403, { error: 'La communauté est privée.' });
    if (Date.now() - (codes.get(tid)?.at || 0) < 30000) return json(res, 429, { error: 'Attendez 30 secondes.' });
    const code = String(crypto.randomInt(100000, 1000000));
    try { await tg('sendMessage', { chat_id: tid, text: 'Votre code de connexion : ' + code }); }
    catch { return json(res, 400, { error: "Ouvrez d'abord le bot et appuyez sur Démarrer, puis réessayez." }); }
    codes.set(tid, { code, at: Date.now(), tries: 0 });
    return json(res, 200, {});
  }
  if (p === '/api/login' && req.method === 'POST') {
    const { tid, code } = JSON.parse(await body(req, 2000)), c = codes.get(tid);
    if (!c || Date.now() - c.at > 6e5 || ++c.tries > 5 || c.code !== code) return json(res, 400, { error: 'Code incorrect ou expiré' });
    codes.delete(tid);
    return startSession(res, tid);
  }
  if (p === '/api/tglogin' && req.method === 'POST') {
    const { initData } = JSON.parse(await body(req, 6000));
    const u = tgInitUser(String(initData || ''));
    if (!u) return json(res, 400, { error: 'Connexion Telegram invalide' });
    return startSession(res, String(u.id));
  }
  if (p === '/api/messages') {
    if (req.method === 'GET') {
      if (db.private && !me) return json(res, 403, { error: 'La communauté est privée.' });
      return json(res, 200, { me: me && pid(me), messages: db.messages.slice(-300).map(m => M.viewMsg(m, me)).map(({ uid, seen, ...x }) => ({ ...x, uid: uid && pid(uid), user: x.admin ? null : pub(uid) })),
        role: me ? role(me) : null, members: Object.values(db.users).map(u => ({ name: u.name, username: u.username })) });
    }
    if (req.method === 'POST') {
      if (!me) return json(res, 401, { error: 'Connectez-vous' });
      const msg = await readMessage(req, res, me); if (!msg) return;
      db.messages.push({ id: id(), uid: me, ...msg, at: Date.now() }); M.xp(me, 'msg'); save();
      return json(res, 200, {});
    }
  }
  json(res, 404, { error: 'Introuvable' });
}

const hits = new Map();
function limited(ip, bucket, max) {
  const k = bucket + ip, now = Date.now(), l = (hits.get(k) || []).filter(t => now - t < 60000);
  l.push(now); hits.set(k, l); return l.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, l] of hits) if (!l.some(t => now - t < 60000)) hits.delete(k); }, 60000).unref();
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://telegram.org; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'; worker-src blob:; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org; base-uri 'none'; object-src 'none'; form-action 'self'";
async function page(req, res) {
  let h; try { h = fs.readFileSync(asset('index.html') || '', 'utf8'); } catch { res.writeHead(404); return res.end('404'); }
  const esc = x => String(x || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = new URL(req.url, 'http://x').searchParams.get('u'); let title = db.site_name, desc = 'Communauté, boutique et profils.', img = '';
  const tid = q && M.resolveUser(q), pr = tid && M.profileOf(tid, null);
  if (pr) { title = pr.name + ' - ' + db.site_name; desc = String(pr.bio || '').replace(/\s+/g, ' ').slice(0, 150); img = pr.photo || ''; }
  const base = SITE_URL || ('http://' + (req.headers.host || 'localhost'));
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>\n<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${img ? `<meta property="og:image" content="${esc(base + '/' + img)}">` : ''}<meta name="twitter:card" content="summary">`);
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' }); res.end(h);
}
http.createServer((req, res) => {
  res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
  res.setHeader('content-security-policy', CSP); res.setHeader('permissions-policy', 'camera=(self), microphone=(self), geolocation=()');
  res.setHeader('cross-origin-opener-policy', 'same-origin-allow-popups');
  const p = new URL(req.url, 'http://x').pathname, ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?';
  if (p.startsWith('/api/')) {
    if (limited(ip, 'api', 300)) return json(res, 429, { error: 'Trop de requêtes, patientez une minute.' });
    if (/^\/api\/(code|login|tglogin)$/.test(p) && limited(ip, 'auth', 12)) return json(res, 429, { error: 'Trop de tentatives, patientez une minute.' });
    if (req.method !== 'GET' && /^\/api\/(messages|dm|upload|stories|stickers)$/.test(p) && limited(ip, 'up', 60)) return json(res, 429, { error: 'Vous envoyez trop vite.' });
    return api(req, res, p).catch(e => json(res, 400, { error: e.message }));
  }
  if (/^\/uploads\/[a-f0-9]+\.[a-z0-9]+$/.test(p)) return serve(req, res, path.join(UP, path.basename(p)));
  if (/^\/(games|terminal|walls|social|profiles)\.js$/.test(p)) return serve(req, res, asset(path.basename(p)) || '');
  if (p === '/' || p === '/index.html') return page(req, res);
  if (/^\/img\/(fond[1-4]\.jpg|profil\.jpg|menu\.jpg|alive\.mp4)$/.test(p)) return serve(req, res, asset(path.basename(p)) || '');
  res.writeHead(404); res.end('404');
}).listen(PORT, () => {
  console.log('Site : http://localhost:' + PORT);
  if (!botOn) return console.log('Bot éteint : mettez votre token dans config.json');
  if (!ADMIN) console.log('admin_id est vide : envoyez /id au bot, puis mettez le nombre dans config.json');
  applyBotName(); poll();
});
