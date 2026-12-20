// Plans, profils, vente, stickers, suppression, vue unique, sécurité. Branché par server.js.
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const PLANS = {
  plus:     { eur: 5,    stars: 250,  posts: 10,  media: 5,  layouts: 3, themes: 10, patterns: 3,  stickers: 50,  badgeImg: false, stats: false, boosts: 0 },
  pro:      { eur: 15,   stars: 750,  posts: 50,  media: 8,  layouts: 6, themes: 24, patterns: 10, stickers: 200, badgeImg: true,  stats: true,  boosts: 0 },
  business: { eur: 20.5, stars: 1025, posts: 200, media: 10, layouts: 8, themes: 24, patterns: 10, stickers: 500, badgeImg: true,  stats: true,  boosts: 3 }
};
const FREE = { posts: 0, media: 0, layouts: 1, themes: 4, patterns: 1, stickers: 10, badgeImg: false, stats: false, boosts: 0 };
const RANK = { free: 0, plus: 1, pro: 2, business: 3 };
const LEVELS = ['Débutant', 'Actif', 'Confirmé', 'Expert', 'Maître', 'Légende'];
const SHAPES = ['seal', 'shield', 'star', 'heart', 'diamond', 'crown', 'bolt', 'flame', 'leaf'];
const COLORS = ['blue', 'gold', 'green', 'purple', 'red', 'black'];
const BADGES = SHAPES.flatMap(s => COLORS.map(c => s + '-' + c)); // 54 modèles

module.exports = function (X) {
  const { db, save, id, pid, tg, json, body, store, EXT, ADMIN, UP } = X;
  const role = t => X.role(t);
  const day = () => Math.floor(Date.now() / 864e5);
  const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const cleanBlock = (s, n) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n);
  const httpsUrl = s => { s = String(s || '').trim(); if (!s) return ''; if (!/^https?:\/\//i.test(s)) s = 'https://' + s; try { const u = new URL(s); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href.slice(0, 500) : null; } catch { return null; } };

  // ----- plans
  const planOf = tid => String(tid) === ADMIN ? 'business' : ((db.premium[tid]?.until || 0) > Date.now() ? (PLANS[db.premium[tid].plan] ? db.premium[tid].plan : 'plus') : 'free');
  const isPremium = tid => planOf(tid) !== 'free';
  const lim = tid => PLANS[planOf(tid)] || FREE;
  const atLeast = (tid, p) => RANK[planOf(tid)] >= RANK[p];

  // ----- niveaux
  const XP = { msg: 1, post: 10, story: 3, like: 2, comment: 1, ref: 15, daily: 2, sticker: 1 };
  function xp(tid, k) {
    const u = db.users[tid]; if (!u) return;
    if (k === 'msg') { if (Date.now() - (u.lastMsgXp || 0) < 10000) return; u.lastMsgXp = Date.now(); }
    u.xp = (u.xp || 0) + (XP[k] || 0);
  }
  function levelOf(tid) {
    const x = db.users[tid]?.xp || 0, lvl = 1 + Math.floor(Math.sqrt(x / 10)), lo = (lvl - 1) ** 2 * 10, hi = lvl ** 2 * 10;
    return { lvl, xp: x, from: lo, to: hi, title: LEVELS[Math.min(LEVELS.length - 1, Math.floor((lvl - 1) / 3))] };
  }

  // ----- identité publique
  const isCert = tid => String(tid) === ADMIN || db.users[tid]?.cert === true;
  function badgeOf(tid) {
    const u = db.users[tid]; if (!u) return null;
    if (u.badgeImg && lim(tid).badgeImg) return { img: u.badgeImg };
    if (isCert(tid)) return { model: BADGES.includes(u.badge) ? u.badge : 'seal-blue' };
    return null;
  }
  const pub = tid => { const u = db.users[tid]; return u && { id: pid(tid), name: u.name, username: u.username, photo: u.photo, certified: isCert(tid), badge: badgeOf(tid), lvl: levelOf(tid).lvl }; };

  // ----- fichiers : on vérifie le contenu réel, pas seulement l'en-tête
  function sniff(b) {
    if (b.length < 12) return null;
    const s = (a, o = 0) => b.toString('latin1', o, o + a.length) === a;
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
    if (b[0] === 0x89 && s('PNG', 1)) return 'image/png';
    if (s('GIF87a') || s('GIF89a')) return 'image/gif';
    if (s('RIFF') && s('WEBP', 8)) return 'image/webp';
    if (s('ftyp', 4)) return 'mp4';
    if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'webm';
    if (s('OggS')) return 'ogg';
    if (s('ID3') || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return 'audio/mpeg';
    return null;
  }
  function checkType(buf, declared) {
    if (!EXT[declared]) throw new Error('Type de fichier non accepté');
    const k = sniff(buf);
    const ok = k === declared || (k === 'mp4' && /^(video|audio)\/(mp4|quicktime)$/.test(declared)) || (k === 'webm' && /^(video|audio)\/webm$/.test(declared)) || (k === 'ogg' && declared === 'audio/ogg');
    if (!ok) throw new Error('Le contenu du fichier ne correspond pas à son type');
    return declared;
  }
  function safeStore(buf, declared, sub) {
    checkType(buf, declared);
    const n = id() + EXT[declared];
    if (sub) { fs.mkdirSync(path.join(UP, sub), { recursive: true }); fs.writeFileSync(path.join(UP, sub, n), buf); return sub + '/' + n; }
    return store(buf, EXT[declared]);
  }
  const unlink = url => { try { if (/^(uploads\/)?([a-z]+\/)?[a-f0-9]+\.[a-z0-9]+$/.test(String(url || ''))) fs.unlinkSync(path.join(UP, String(url).replace(/^uploads\//, ''))); } catch {} };

  // ----- messages (suppression, vue unique)
  function viewMsg(m, me) {
    if (m.del) return { id: m.id, uid: m.uid, admin: m.admin, at: m.at, del: m.del };
    if (m.media?.once) {
      const { url, ...rest } = m.media;
      return { ...m, media: { ...rest, opened: !!m.seen?.[me], mine: !!me && m.uid === me } };
    }
    return m;
  }
  const findMsg = (mid, withPid, me) => {
    if (!withPid) return { list: db.messages, m: db.messages.find(x => x.id === mid), key: null };
    const other = Object.keys(db.users).find(t => t !== me && pid(t) === withPid); if (!other) return {};
    const key = [me, other].sort().join(':'); return { list: db.dms[key] || [], m: (db.dms[key] || []).find(x => x.id === mid), key, other };
  };
  function parseMsgHeaders(req) {
    const h = req.headers; let text = '';
    try { text = decodeURIComponent(h['x-caption'] || ''); } catch {}
    return { text: cleanBlock(text, 1000), once: h['x-once'] === '1', sticker: h['x-sticker'] === '1', gif: h['x-gif'] === '1', dur: Math.min(3600, Math.max(0, +h['x-dur'] || 0)), wave: /^[0-9]{8,80}$/.test(h['x-wave'] || '') ? h['x-wave'] : '' };
  }

  // ----- admin
  async function notifyAdmin(text, rows) {
    if (!ADMIN || !X.botOn()) return;
    try { await tg('sendMessage', { chat_id: ADMIN, text: text.slice(0, 3900), ...(rows ? { reply_markup: X.kb(rows) } : {}) }); } catch {}
  }

  // ----- profils
  const THEME = /^t([0-9]|1[0-9]|2[0-3])$/, PAT = /^p[0-9]$/, LAY = /^l[0-7]$/;
  function myPosts(tid) { return db.posts.filter(p => p.uid === tid); }
  function postOut(p, me) {
    return { ...p, uid: undefined, ext: !!p.uid, boosted: (p.boost || 0) > Date.now(), boost: undefined, clicks: me && p.uid === me ? (p.clicks || 0) : undefined,
      likes: Object.keys(db.likes[p.id] || {}).filter(t => !db.banned[t]).length, liked: !!(me && db.likes[p.id]?.[me]),
      comments: (db.comments[p.id] || []).filter(c => !db.banned[c.uid]).length };
  }
  const resolveUser = q => {
    q = String(q || '').replace(/^@/, ''); if (!q) return null;
    if (q === 'admin') return ADMIN || 'admin';
    return Object.keys(db.users).find(t => !db.banned[t] && (pid(t) === q || (db.users[t].username && db.users[t].username.toLowerCase() === q.toLowerCase())));
  };
  function profileOf(tid, me) {
    if (tid === 'admin' || (ADMIN && tid === ADMIN && !db.users[tid])) {
      return { id: 'admin', admin: true, name: db.profile.name, photo: db.profile.photo, bio: db.profile.bio, bio_i18n: db.profile.bio_i18n || {}, links: [], layout: 'l0', theme: 't0', pattern: 'p0',
        certified: true, badge: { model: 'seal-blue' }, lvl: 99, level: { lvl: 99, title: LEVELS.at(-1), xp: 0, from: 0, to: 0 }, plan: 'business',
        posts: db.posts.filter(p => !p.uid).map(p => postOut(p, me)), stories: [], isMe: !!me && me === ADMIN, store: {} };
    }
    const u = db.users[tid]; if (!u) return null;
    const mine = me === tid, plan = planOf(tid);
    const out = { ...pub(tid), bio: u.bio || '', bio_i18n: u.bio_i18n || {}, links: u.links || [], layout: LAY.test(u.layout) ? u.layout : 'l0', theme: u.theme || 't0', pattern: u.pattern || 'p0',
      cover: u.cover || null, store: u.store || {}, plan: plan === 'free' ? null : plan, level: levelOf(tid), joined: u.joined || null, isMe: mine,
      posts: u.private ? [] : myPosts(tid).sort((a, b) => ((b.boost || 0) > Date.now()) - ((a.boost || 0) > Date.now()) || b.at - a.at).map(p => postOut(p, me)),
      stories: db.stories.filter(s => s.uid === tid && Date.now() - s.at < 864e5).map(s => ({ id: s.id, url: s.url, type: s.type, caption: s.caption, at: s.at, views: mine ? Object.keys(s.views || {}).length : undefined })) };
    if (mine) { out.views = u.views || 0; out.refs = u.refs || 0; out.certPending = !!db.certreq[tid]; out.privacy = u.privacy || {}; }
    // le plus fort niveau d'accès aux statistiques : seulement pour le propriétaire
    return out;
  }
  function countView(tid, me) {
    const u = db.users[tid]; if (!u || !me || me === tid) return;
    const seen = u.vseen ||= {}, k = pid(me);
    if (seen[k] === day()) return;
    seen[k] = day(); u.views = (u.views || 0) + 1;
    const ks = Object.keys(seen); if (ks.length > 400) for (const x of ks.slice(0, 100)) delete seen[x];
  }
  function exportData(tid) {
    const u = db.users[tid];
    return { exporté_le: new Date().toISOString(), profil: { ...u, vseen: undefined }, plan: planOf(tid), expire: db.premium[tid]?.until || null,
      publications: myPosts(tid), messages: db.messages.filter(m => m.uid === tid),
      stories: db.stories.filter(s => s.uid === tid), stickers: u.stickers || [] };
  }
  function deleteAccount(tid) {
    const u = db.users[tid]; if (!u) return;
    for (const p of myPosts(tid)) for (const m of p.media || []) unlink(m.url);
    for (const s of db.stories.filter(s => s.uid === tid)) unlink(s.url);
    for (const s of u.stickers || []) unlink(s.url);
    for (const f of u.files || []) unlink(f);
    for (const k of ['photo', 'cover', 'badgeImg']) unlink(u[k]);
    const ids = new Set(myPosts(tid).map(p => p.id));
    db.posts = db.posts.filter(p => p.uid !== tid); db.stories = db.stories.filter(s => s.uid !== tid);
    for (const i of ids) { delete db.likes[i]; delete db.comments[i]; }
    for (const l of Object.values(db.likes)) delete l[tid];
    for (const k of Object.keys(db.comments)) db.comments[k] = db.comments[k].filter(c => c.uid !== tid);
    db.messages = db.messages.filter(m => m.uid !== tid);
    for (const k of Object.keys(db.dms)) if (k.split(':').includes(tid)) delete db.dms[k];
    for (const [k, v] of Object.entries(db.sessions)) if (v === tid) delete db.sessions[k];
    delete db.users[tid]; delete db.premium[tid]; delete db.certreq[tid]; delete db.admins[tid];
    save();
  }
  const dropSessions = (tid, keep) => { for (const [k, v] of Object.entries(db.sessions)) if (v === tid && k !== keep) delete db.sessions[k]; };

  // ----- API
  async function api(req, res, p, me) {
    const url = new URL(req.url, 'http://x'), Q = url.searchParams, M = req.method;
    const need = () => { if (!me) { json(res, 401, { error: 'Connectez-vous' }); return true; } };
    const J = async n => JSON.parse((await body(req, n || 20000)).toString() || '{}');
    const u = me && db.users[me];

    if (p === '/api/live') {
      const now = Date.now(), ok = x => !x.uid || (db.users[x.uid] && !db.banned[x.uid] && !db.users[x.uid].private);
      const list = db.posts.filter(ok).sort((a, b) => ((b.boost || 0) > now) - ((a.boost || 0) > now) || b.at - a.at).slice(0, 80)
        .map(x => ({ ...postOut(x, me), user: x.uid ? pub(x.uid) : null }));
      return json(res, 200, { posts: list });
    }
    if (p === '/api/plans') {
      return json(res, 200, { plans: PLANS, free: FREE, badges: BADGES, me: me ? { plan: planOf(me), until: db.premium[me]?.until || 0, xp: levelOf(me) } : null,
        links: db.links, refund_days: db.refund_days || 7, site_name: db.site_name });
    }
    if (p === '/api/me') {
      if (need()) return true;
      if (M === 'GET') return json(res, 200, { ...profileOf(me, me), plan: planOf(me), until: db.premium[me]?.until || 0, limits: lim(me), id: pid(me), postsCount: myPosts(me).length,
        stats: lim(me).stats ? { views: u.views || 0, clicks: myPosts(me).reduce((a, x) => a + (x.clicks || 0), 0), likes: myPosts(me).reduce((a, x) => a + Object.keys(db.likes[x.id] || {}).length, 0) } : null });
      if (M === 'POST') {
        const b = await J(30000), L = lim(me);
        if ('name' in b) { const n = clean(b.name, 40); if (n.length < 2) return json(res, 400, { error: 'Nom trop court' }); u.name = n; u.nameEdited = true; }
        if ('bio' in b) u.bio = cleanBlock(b.bio, 500);
        if (b.bio_i18n && typeof b.bio_i18n === 'object') { u.bio_i18n = {}; for (const k of ['fr', 'en', 'ar', 'es', 'it']) if (b.bio_i18n[k]) u.bio_i18n[k] = cleanBlock(b.bio_i18n[k], 500); }
        if (Array.isArray(b.links)) {
          u.links = []; for (const l of b.links.slice(0, 8)) { const h = httpsUrl(l.url); if (h === null) return json(res, 400, { error: 'Lien invalide : ' + clean(l.url, 40) }); if (h) u.links.push({ label: clean(l.label, 24), url: h }); }
        }
        if ('layout' in b) { const n = +String(b.layout).slice(1); if (!LAY.test(b.layout) || n >= L.layouts) return json(res, 402, { error: 'Ce modèle demande un plan supérieur', need: 'plan' }); u.layout = b.layout; }
        if ('theme' in b) { const n = +String(b.theme).slice(1); if (!THEME.test(b.theme) || n >= L.themes) return json(res, 402, { error: 'Ce style demande un plan supérieur', need: 'plan' }); u.theme = b.theme; }
        if ('pattern' in b) { const n = +String(b.pattern).slice(1); if (!PAT.test(b.pattern) || n >= L.patterns) return json(res, 402, { error: 'Ce motif demande un plan supérieur', need: 'plan' }); u.pattern = b.pattern; }
        if ('badge' in b) { if (!BADGES.includes(b.badge)) return json(res, 400, { error: 'Badge inconnu' }); if (!isCert(me)) return json(res, 403, { error: 'Faites d’abord une demande de certification' }); u.badge = b.badge; }
        if (b.badgeImg === null) { unlink(u.badgeImg); u.badgeImg = null; }
        if (b.store && typeof b.store === 'object') u.store = { title: clean(b.store.title, 40), desc: cleanBlock(b.store.desc, 200) };
        if (b.privacy && typeof b.privacy === 'object') u.privacy = { hideLevel: !!b.privacy.hideLevel, hideViews: !!b.privacy.hideViews };
        if ('private' in b) u.private = !!b.private;
        if (b.cover === null) { unlink(u.cover); u.cover = null; }
        save(); return json(res, 200, profileOf(me, me));
      }
    }
    if (p === '/api/upload' && M === 'POST') {
      if (need()) return true;
      const kind = Q.get('kind') || 'post', max = { photo: 5, cover: 5, badge: 0.2, post: 20, sticker: 3 }[kind];
      if (!max) return json(res, 400, { error: 'Type inconnu' });
      const type = (req.headers['content-type'] || '').split(';')[0];
      if (kind !== 'post' && !type.startsWith('image/')) return json(res, 415, { error: 'Image seulement' });
      if (kind === 'badge' && !lim(me).badgeImg) return json(res, 402, { error: 'Badge image : plan Pro ou Business', need: 'plan' });
      if (kind === 'post' && !lim(me).posts) return json(res, 402, { error: 'Vendre demande un plan payant', need: 'plan' });
      const buf = await body(req, max * 1048576), url2 = safeStore(buf, type);
      if (kind === 'photo') { unlink(u.photo); u.photo = url2; u.photoEdited = true; }
      else if (kind === 'cover') { unlink(u.cover); u.cover = url2; }
      else if (kind === 'badge') { unlink(u.badgeImg); u.badgeImg = url2; }
      else (u.files ||= []).push(url2), u.files.length > 300 && u.files.shift();
      save(); return json(res, 200, { url: url2, type: type.split('/')[0], gif: type === 'image/gif' });
    }
    if (p === '/api/mypost') {
      if (need()) return true;
      if (M === 'DELETE') {
        const post = db.posts.find(x => x.id === Q.get('id') && x.uid === me); if (!post) return json(res, 404, { error: 'Introuvable' });
        for (const m of post.media || []) unlink(m.url);
        db.posts = db.posts.filter(x => x !== post); delete db.likes[post.id]; delete db.comments[post.id]; save(); return json(res, 200, {});
      }
      if (M === 'POST') {
        const L = lim(me), b = await J(10000);
        if (!L.posts) return json(res, 402, { error: 'Vendre demande un plan payant', need: 'plan' });
        const link = httpsUrl(b.link); if (link === null) return json(res, 400, { error: 'Lien d’achat invalide (https://...)' });
        const price = clean(b.price, 20), desc = cleanBlock(b.desc, 800);
        let post = b.id && db.posts.find(x => x.id === b.id && x.uid === me);
        if (!post) {
          if (myPosts(me).length >= L.posts) return json(res, 402, { error: `Limite de ${L.posts} publications atteinte pour votre plan`, need: 'plan' });
          const media = (Array.isArray(b.media) ? b.media : []).slice(0, L.media).filter(m => (u.files || []).includes(m.url)).map(m => ({ url: m.url, type: /\.(mp4|webm|mov)$/.test(m.url) ? 'video' : 'image', gif: /\.gif$/.test(m.url) || undefined }));
          if (!media.length) return json(res, 400, { error: 'Ajoutez au moins une photo ou vidéo' });
          post = { id: id().slice(0, 8), uid: me, media, at: Date.now() }; db.posts.unshift(post); xp(me, 'post');
        }
        post.desc = desc; post.link = link; post.price = price; save();
        return json(res, 200, postOut(post, me));
      }
    }
    if (p === '/api/click' && M === 'POST') {
      const { id: pidPost } = await J(500), post = db.posts.find(x => x.id === pidPost);
      if (post && post.uid && post.uid !== me) { post.clicks = (post.clicks || 0) + 1; save(); }
      return json(res, 200, {});
    }
    if (p === '/api/profile') {
      const tid = resolveUser(Q.get('u')); if (!tid) return json(res, 404, { error: 'Profil introuvable' });
      const out = profileOf(tid, me); if (!out) return json(res, 404, { error: 'Profil introuvable' });
      if (tid !== 'admin' && tid !== ADMIN) countView(tid, me);
      if (out.privacy === undefined && db.users[tid]?.privacy?.hideLevel) delete out.level;
      return json(res, 200, out);
    }
    if (p === '/api/stickers') {
      if (need()) return true;
      const list = u.stickers ||= [];
      if (M === 'GET') return json(res, 200, { list, max: lim(me).stickers });
      if (M === 'POST') {
        if (list.length >= lim(me).stickers) return json(res, 402, { error: `Limite de ${lim(me).stickers} atteinte. Un plan supérieur en offre plus.`, need: 'plan' });
        const type = (req.headers['content-type'] || '').split(';')[0];
        if (!/^image\/(png|webp|gif)$/.test(type)) return json(res, 415, { error: 'PNG, WebP ou GIF' });
        const s = { id: id().slice(0, 8), url: safeStore(await body(req, 3 << 20), type), gif: type === 'image/gif', at: Date.now() };
        list.push(s); save(); return json(res, 200, s);
      }
      if (M === 'DELETE') { const s = list.find(x => x.id === Q.get('id')); if (s) { unlink(s.url); u.stickers = list.filter(x => x !== s); save(); } return json(res, 200, {}); }
    }
    if (p === '/api/msg' && M === 'DELETE') {
      if (need()) return true;
      const { m } = findMsg(Q.get('id'), Q.get('with'), me);
      if (!m || m.del) return json(res, 404, { error: 'Message introuvable' });
      const r = role(me), own = m.uid === me;
      if (!own && !(r && (m.admin || !Q.get('with')))) return json(res, 403, { error: 'Vous ne pouvez supprimer que vos messages' });
      if (m.admin && !r) return json(res, 403, { error: 'Interdit' });
      if (m.media?.url) unlink(m.media.url);
      const by = r && !own ? (db.users[me]?.name || 'Administration') : (own ? (m.admin ? db.profile.name : db.users[me]?.name) : null);
      m.del = { by: by || '?', own: own || (!!m.admin && !!r && me === ADMIN), mod: !!r && !own, at: Date.now() };
      delete m.text; delete m.media; save(); return json(res, 200, {});
    }
    if (p === '/api/once') {
      if (need()) return true;
      const { m, list } = findMsg(Q.get('id'), Q.get('with'), me);
      if (!m || m.del || !m.media?.once) return json(res, 404, { error: 'Média introuvable' });
      if (m.uid === me) return json(res, 403, { error: 'Vous ne pouvez pas rouvrir votre propre envoi' });
      if ((m.seen ||= {})[me]) return json(res, 410, { error: 'Déjà ouvert' });
      const f = path.join(UP, m.media.url); let buf;
      try { buf = fs.readFileSync(f); } catch { return json(res, 410, { error: 'Média expiré' }); }
      m.seen[me] = Date.now(); if (Q.get('with')) { m.media.gone = true; try { fs.unlinkSync(f); } catch {} } save();
      res.writeHead(200, { 'content-type': Object.entries(EXT).find(([, e]) => e === path.extname(f))?.[0] || 'application/octet-stream', 'cache-control': 'no-store', 'content-length': buf.length });
      res.end(buf); return true;
    }
    if (p === '/api/storyview' && M === 'POST') {
      const { id: sid } = await J(500), s = db.stories.find(x => x.id === sid);
      if (s && me && s.uid !== me) { (s.views ||= {})[pid(me)] = 1; save(); }
      return json(res, 200, {});
    }
    if (p === '/api/story' && M === 'DELETE') {
      if (need()) return true;
      const s = db.stories.find(x => x.id === Q.get('id') && x.uid === me); if (!s) return json(res, 404, { error: 'Introuvable' });
      unlink(s.url); db.stories = db.stories.filter(x => x !== s); save(); return json(res, 200, {});
    }
    if (p === '/api/certify' && M === 'POST') {
      if (need()) return true;
      if (isCert(me)) return json(res, 200, { done: true });
      if (db.certreq[me]) return json(res, 200, { pending: true });
      db.certreq[me] = { at: Date.now() }; save();
      notifyAdmin(`Demande de certification\n${u.name}${u.username ? ' @' + u.username : ''} (${me})\nNiveau ${levelOf(me).lvl} · plan ${planOf(me)}`, [[['Accepter', 'ct:ok:' + me], ['Refuser', 'ct:no:' + me]]]);
      return json(res, 200, { pending: true });
    }
    if (p === '/api/boostreq' && M === 'POST') {
      if (need()) return true;
      const L = lim(me), { id: bid } = await J(500), post = db.posts.find(x => x.id === bid && x.uid === me);
      if (!post) return json(res, 404, { error: 'Publication introuvable' });
      const m = new Date().toISOString().slice(0, 7), used = u.boostUsed?.[0] === m ? u.boostUsed[1] : 0;
      if (!L.boosts) return json(res, 402, { error: 'Les demandes de boost sont réservées au plan Business', need: 'plan' });
      if (used >= L.boosts) return json(res, 429, { error: `${L.boosts} demandes par mois maximum` });
      u.boostUsed = [m, used + 1]; save();
      notifyAdmin(`Demande de boost\n${u.name} (${me})\nPublication ${post.id} : ${(post.desc || '').slice(0, 80)}`, [[['Booster 7 jours', 'bs:' + post.id + ':7'], ['Ignorer', 'bs:' + post.id + ':0']]]);
      return json(res, 200, { sent: true });
    }
    if (p === '/api/report' && M === 'POST') {
      if (need()) return true;
      const b = await J(2000), kind = ['post', 'user', 'message'].includes(b.kind) ? b.kind : null; if (!kind) return json(res, 400, { error: 'Type invalide' });
      if (db.reports.filter(r => r.by === me && Date.now() - r.at < 36e5).length >= 5) return json(res, 429, { error: 'Trop de signalements, réessayez plus tard' });
      const r = { id: id().slice(0, 6), by: me, kind, ref: clean(b.ref, 40), reason: clean(b.reason, 200), at: Date.now() }; db.reports.push(r); db.reports = db.reports.slice(-300); save();
      const rows = kind === 'post' ? [[['Supprimer la publication', 'rp:del:' + r.ref], ['Ignorer', 'rp:no:' + r.id]]] : [];
      notifyAdmin(`Signalement ${r.id}\n${kind} ${r.ref}\nMotif : ${r.reason || '-'}\nPar : ${u.name} (${me})`, rows);
      return json(res, 200, {});
    }
    if (p === '/api/ref' && M === 'POST') {
      if (need()) return true;
      const { ref } = await J(500), inv = resolveUser(ref);
      if (!inv || inv === me || inv === ADMIN || u.refBy || Date.now() - (u.joined || 0) > 864e5) return json(res, 200, {});
      u.refBy = inv; db.users[inv].refs = (db.users[inv].refs || 0) + 1; xp(inv, 'ref'); save(); return json(res, 200, {});
    }
    if (p === '/api/logout' && M === 'POST') {
      if (need()) return true;
      const tok = (req.headers.authorization || '').replace('Bearer ', '');
      if (Q.get('all') === '1') dropSessions(me); else delete db.sessions[tok];
      save(); return json(res, 200, {});
    }
    if (p === '/api/export') { if (need()) return true; return json(res, 200, exportData(me)); }
    if (p === '/api/account' && M === 'DELETE') {
      if (need()) return true;
      if (me === ADMIN) return json(res, 403, { error: 'Le propriétaire ne peut pas supprimer son compte ici' });
      const b = await J(500); if (b.confirm !== 'SUPPRIMER') return json(res, 400, { error: 'Tapez SUPPRIMER pour confirmer' });
      deleteAccount(me); return json(res, 200, {});
    }
    return false;
  }

  function migrate() {
    db.certreq ||= {}; db.reports ||= [];
    db.site_name ||= 'Cauminute'; db.bot_name ||= 'Cauminute Bot';
    db.profile.bio_i18n ||= {
      fr: db.profile.bio,
      en: '💻 Developer & IT specialist\n🤖 Bot & website creator\n🎓 Trainer | 🛍️ Seller\n🎬 Content creator\n🚀 Digital entrepreneur & innovator\n— TREHZA MENDOZA 🖤',
      es: '💻 Desarrollador e informático\n🤖 Creador de bots y sitios web\n🎓 Formador | 🛍️ Vendedor\n🎬 Creador de contenido\n🚀 Emprendedor digital e innovador\n— TREHZA MENDOZA 🖤',
      it: '💻 Sviluppatore e informatico\n🤖 Creatore di bot e siti web\n🎓 Formatore | 🛍️ Venditore\n🎬 Creatore di contenuti\n🚀 Imprenditore digitale e innovatore\n— TREHZA MENDOZA 🖤',
      ar: '💻 مطوّر ومختص في المعلوماتية\n🤖 منشئ بوتات ومواقع\n🎓 مدرّب | 🛍️ بائع\n🎬 صانع محتوى\n🚀 رائد أعمال رقمي ومبتكر\n— TREHZA MENDOZA 🖤'
    };
    for (const s of db.stories) { if (!s.id) s.id = id().slice(0, 8); }
    for (const [t, u] of Object.entries(db.users)) {
      if (u.cert === undefined && (db.premium[t]?.until || 0) > 0) u.cert = true; // anciens Premium : certification conservée
      u.joined ||= Date.now();
    }
  }
  return { PLANS, FREE, BADGES, planOf, isPremium, lim, atLeast, pub, isCert, levelOf, xp, viewMsg, safeStore, checkType, unlink, parseMsgHeaders, findMsg, api, migrate, notifyAdmin, resolveUser, profileOf, httpsUrl, clean, cleanBlock, deleteAccount };
};
