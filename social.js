// Messagerie enrichie : stickers, GIF, vocal, légende, vue unique, suppression, stories, live. Chargé après profiles.js.
Object.assign(XT.fr, { del:'Supprimer', delMsg:'Supprimer le message', delBy:'{n} a supprimé ce message', delMod:'Message de {n} supprimé par {m} (modération)', delOwn:'Vous avez supprimé ce message', copy:'Copier',
  once:'Vue unique', onceHint:'Le destinataire ne pourra l’ouvrir qu’une fois.', onceOpen:'Photo ou vidéo à vue unique', onceDone:'Ouvert', onceSent:'Vue unique envoyée', onceGone:'Expiré',
  caption:'Ajouter une légende...', send:'Envoyer', cancel:'Annuler', stickers:'Stickers', gifs:'GIF', createSticker:'Créer un sticker', createGif:'Créer un GIF', importGif:'Importer un GIF',
  fromVideo:'Depuis une vidéo (6 s max)', fromImages:'Depuis des photos (2 à 10)', textOn:'Texte sur le sticker', shape:'Forme', round:'Rond', square:'Carré', saveOnly:'Enregistrer', saveSend:'Enregistrer et envoyer',
  rec:'Enregistrement...', recSend:'Envoyer', recDel:'Supprimer', micDenied:'Autorisez le micro (le site doit être en https).', speed:'Vitesse', protect:'Contenu protégé',
  viewsOf:'vues', storyDel:'Supprimer cette story ?', soundOn:'Son', pauseHint:'Touchez pour pause', empty0:'Aucun pour le moment.', quick:'Rapides', mine:'Les miens', preparing:'Préparation...',
  commands:'Commandes', reportMsg:'Signaler', reportWhy:'Motif du signalement ?', plan402:'Cette fonction demande un plan payant.' });
Object.assign(XT.en, { del:'Delete', delMsg:'Delete message', delBy:'{n} deleted this message', delMod:'{n}’s message deleted by {m} (moderation)', delOwn:'You deleted this message', copy:'Copy',
  once:'View once', onceHint:'The recipient can open it only once.', onceOpen:'View-once photo or video', onceDone:'Opened', onceSent:'View-once sent', onceGone:'Expired',
  caption:'Add a caption...', send:'Send', cancel:'Cancel', stickers:'Stickers', gifs:'GIFs', createSticker:'Create a sticker', createGif:'Create a GIF', importGif:'Import a GIF',
  fromVideo:'From a video (6 s max)', fromImages:'From photos (2 to 10)', textOn:'Text on the sticker', shape:'Shape', round:'Round', square:'Square', saveOnly:'Save', saveSend:'Save and send',
  rec:'Recording...', recSend:'Send', recDel:'Delete', micDenied:'Allow the microphone (the site must use https).', speed:'Speed', protect:'Protected content',
  viewsOf:'views', storyDel:'Delete this story?', soundOn:'Sound', pauseHint:'Tap to pause', empty0:'None yet.', quick:'Quick', mine:'Mine', preparing:'Preparing...',
  commands:'Commands', reportMsg:'Report', reportWhy:'Reason for the report?', plan402:'This feature needs a paid plan.' });
Object.assign(XT.es, { del:'Eliminar', once:'Ver una vez', send:'Enviar', cancel:'Cancelar', stickers:'Stickers', gifs:'GIF', caption:'Añadir un pie de foto...', delBy:'{n} eliminó este mensaje', commands:'Comandos' });
Object.assign(XT.it, { del:'Elimina', once:'Visualizza una volta', send:'Invia', cancel:'Annulla', stickers:'Sticker', gifs:'GIF', caption:'Aggiungi una didascalia...', delBy:'{n} ha eliminato questo messaggio', commands:'Comandi' });
Object.assign(XT.ar, { del:'حذف', once:'عرض لمرة واحدة', send:'إرسال', cancel:'إلغاء', stickers:'ملصقات', gifs:'GIF', caption:'أضف تعليقًا...', delBy:'{n} حذف هذه الرسالة', commands:'الأوامر' });
function registerIcons() { Object.assign(P, {
  sticker: 'M5 4h14a2 2 0 0 1 2 2v8l-6 6H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M15 20v-4a2 2 0 0 1 2-2h4M8.500 10h.01M13.500 10h.01M8.500 14a4 4 0 0 0 4 2',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  pause: 'M8 5v14M16 5v14', playt: 'M7 4l13 8-13 8z', dots: 'M12 5h.01M12 12h.01M12 19h.01', close: 'M6 6l12 12M18 6L6 18',
  sell: 'M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0A2.700 2.700 0 0 0 20 9M10 20v-5h4v5',
  me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21a8 8 0 0 1 16 0', legal: 'M7 3h10l3 3v15H4V3zM8 10h8M8 14h8M8 18h5'
}); }
const iconBtn = (k, cls, label) => { const b = el('button', cls || 'ic'); b.type = 'button'; b.innerHTML = icon(k); if (label) b.ariaLabel = label; return b; };
(function () {
  const st = document.createElement('style');
  st.textContent = `
.b.stk{background:none!important;padding:2px}.b.stk .who{background:#0004;color:#fff;border-radius:8px;padding:1px 6px;display:inline-block}
.stkimg{width:150px;height:150px;object-fit:contain!important;max-height:none!important;background:none}
.b.del{background:#f3f1f3!important;color:#6b7280!important;font-style:italic}.me .b.del{background:#f3d6e8!important}
.b .mm{position:absolute;top:2px;inset-inline-end:2px;width:26px;height:26px;opacity:.5;display:grid;place-items:center}
.b{position:relative}.b .mm svg{width:16px;height:16px}
.once{display:flex;gap:8px;align-items:center;background:#0001;border-radius:12px;padding:10px 12px;width:100%;font-size:14px}.once svg{width:22px;height:22px}.once.done{opacity:.55}
.me .once{background:#fff3}
.vp{display:flex;align-items:center;gap:8px;min-width:210px}.vp .pb{width:36px;height:36px;border-radius:50%;background:var(--a);color:#fff;display:grid;place-items:center;flex:none}.me .vp .pb{background:#fff;color:var(--a)}
.vp .pb svg{width:18px;height:18px}.vp .wv{display:flex;align-items:center;gap:2px;height:30px;flex:1;cursor:pointer}.vp .wv i{flex:1;background:currentColor;opacity:.3;border-radius:2px;min-width:2px}.vp .wv i.on{opacity:.95}
.vp small{font-size:11px;opacity:.75;min-width:34px}.vp .sp{font-size:11px;background:#0002;border-radius:10px;padding:3px 7px}
.rbar{display:flex;align-items:center;gap:10px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:#f7f4f6}.rbar .wv{flex:1;display:flex;gap:2px;align-items:center;height:34px;color:#e11d48}.rbar .wv i{flex:1;background:currentColor;border-radius:2px;min-width:2px}
.rbar .dot{width:10px;height:10px;border-radius:50%;background:#e11d48;animation:blink 1s infinite}@keyframes blink{50%{opacity:.2}}
.rbar .sendb{background:var(--a);color:#fff}
.pvm{border-radius:14px;overflow:hidden;background:#000;margin-bottom:10px}.pvm img,.pvm video{width:100%;max-height:48dvh;object-fit:contain;display:block}
.tog{display:flex;gap:10px;align-items:center;background:#f7ebf3;border-radius:14px;padding:12px;margin:6px 0 12px}.tog svg{width:22px;height:22px}.tog input{margin-inline-start:auto;width:20px;height:20px;accent-color:var(--a)}
.sgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.sgrid button{aspect-ratio:1;border-radius:12px;background:#f7f4f6;display:grid;place-items:center;position:relative;padding:4px}.sgrid img,.sgrid canvas{width:100%;height:100%;object-fit:contain}
.sgrid .x{position:absolute;top:2px;inset-inline-end:2px;width:20px;height:20px;border-radius:50%;background:#0008;color:#fff;font-size:12px;display:grid;place-items:center}
.menu{position:fixed;z-index:30;background:#fff;border-radius:14px;box-shadow:0 6px 24px #0004;padding:6px;min-width:170px}.menu button{display:block;width:100%;text-align:start;padding:11px 14px;border-radius:10px}.menu button:hover{background:#f7ebf3}
.burst{position:absolute;z-index:6;width:90px;height:90px;margin:-45px 0 0 -45px;pointer-events:none;animation:burst .8s ease-out forwards;color:#ff2d6f}.burst svg{width:100%;height:100%;fill:currentColor;stroke:none}
@keyframes burst{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.15);opacity:1}100%{transform:translateY(-60px) scale(1);opacity:0}}
.pind{position:absolute;inset:0;margin:auto;width:76px;height:76px;border-radius:50%;background:#0007;display:grid;place-items:center;z-index:5;pointer-events:none;animation:pi .6s forwards}.pind svg{width:36px;height:36px;color:#fff;fill:none}
@keyframes pi{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.3)}}
.reel .snd{position:absolute;top:max(64px,calc(env(safe-area-inset-top) + 54px));right:12px;background:#0007;color:#fff;z-index:4}[dir=rtl] .reel .snd{right:auto;left:12px}
.reel .who2{display:inline-flex;gap:8px;align-items:center;background:#0006;border-radius:22px;padding:4px 12px 4px 4px;margin-bottom:8px;font-size:14px;font-weight:600}.reel .who2 .pp{width:28px;height:28px}
.reel .spon{background:#f59e0b;border-radius:8px;font-size:10px;padding:2px 7px;margin-inline-start:6px;font-weight:700}
.reel .price{font-weight:800;font-size:18px;margin-bottom:4px;display:block}
#sv{position:fixed;inset:0;z-index:14;background:#000;color:#fff;display:flex;flex-direction:column}
#sv .bars{display:flex;gap:4px;padding:max(10px,env(safe-area-inset-top)) 10px 6px}#sv .bars i{flex:1;height:3px;background:#fff4;border-radius:2px;overflow:hidden}#sv .bars b{display:block;height:100%;width:0;background:#fff}
#sv .top{display:flex;align-items:center;gap:8px;padding:4px 10px}#sv .top .nm{flex:1;font-weight:600;display:flex;gap:6px;align-items:center}#sv .top .ic{color:#fff}
#sv .stage{flex:1;position:relative;display:grid;place-items:center;overflow:hidden}#sv .stage img,#sv .stage video{max-width:100%;max-height:100%;object-fit:contain}
#sv .zl,#sv .zr{position:absolute;top:0;bottom:0;width:34%;z-index:2}#sv .zl{left:0}#sv .zr{right:0}
#sv .cap{padding:12px 16px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(transparent,#000c);text-align:start;font-size:15px;white-space:pre-wrap}
#sv .stat{font-size:12px;opacity:.85;padding:0 16px 6px}
.noshot{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.noshot img,.noshot video{pointer-events:none;-webkit-user-drag:none}
#once{position:fixed;inset:0;z-index:16;background:#000;display:flex;flex-direction:column}#once .stage{flex:1;position:relative;display:grid;place-items:center}#once img,#once video{max-width:100%;max-height:100%}
#once .wm{position:absolute;inset:0;pointer-events:none;opacity:.22;background-repeat:repeat}
#once.hid .stage>*{filter:blur(40px)}
`;
  document.head.append(st);
})();
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const timeFmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
let chatRole = null;
function popMenu(anchor, items) {
  document.querySelectorAll('.menu').forEach(m => m.remove());
  const m = el('div', 'menu'); for (const [txt, fn] of items) { const b = el('button', '', txt); b.onclick = () => { m.remove(); fn(); }; m.append(b); }
  document.body.append(m);
  const r = anchor.getBoundingClientRect(); m.style.top = Math.min(innerHeight - m.offsetHeight - 10, r.bottom + 4) + 'px';
  m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left - 100)) + 'px';
  setTimeout(() => document.addEventListener('click', () => m.remove(), { once: true }), 0);
}
// ---------- une ligne de message
function msgRow(m, d) {
  const mine = !m.admin && m.uid === d.me, row = el('div', 'm' + (mine ? ' me' : '')), b = el('div', 'b');
  const name = m.admin ? site.profile.name : m.user?.name || '?';
  const pp = face(m.admin ? site.profile.photo : m.user?.photo, name);
  if (!m.admin && m.user) { pp.style.cursor = 'pointer'; pp.onclick = () => { openProfile(m.user.username || m.user.id); }; }
  if (m.del) {
    b.classList.add('del');
    b.append(el('span', '', m.del.mod ? fmt(X('delMod'), { n: name, m: m.del.by }) : (m.del.by === name || m.del.own) && mine ? X('delOwn') : fmt(X('delBy'), { n: m.del.by })));
    b.append(el('time', '', new Date(m.del.at || m.at).toLocaleString(lang, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })));
    row.append(pp, b); return row;
  }
  const w = el('span', 'who', name); w.insertAdjacentHTML('beforeend', m.admin ? CERT : bdg(m.user)); b.append(w);
  if (!mine && m.user?.username) { w.onclick = () => addMention(m.user.username); w.style.cursor = 'pointer'; }
  const k = m.media?.type;
  if (m.media?.sticker) b.classList.add('stk');
  if (m.media?.once) {
    const o = el('button', 'once' + (m.media.opened || m.media.gone ? ' done' : '')); o.type = 'button'; o.innerHTML = icon('eye');
    o.append(el('span', '', mine ? X('onceSent') : m.media.opened ? X('onceDone') : m.media.gone ? X('onceGone') : X('onceOpen')));
    if (!mine && !m.media.opened && !m.media.gone) o.onclick = () => openOnce(m);
    b.append(o);
  } else if (k === 'audio') b.append(voicePlayer(m.media));
  else if (k) {
    const e = el(k === 'image' ? 'img' : k); e.src = m.media.url; if (m.media.sticker) e.className = 'stkimg';
    if (k !== 'image') { e.controls = !m.media.gif; e.playsInline = true; if (k === 'video') { e.muted = true; e.autoplay = !!m.media.gif; e.loop = !!m.media.gif; } }
    if (dmMode) { b.classList.add('noshot'); e.oncontextmenu = ev => ev.preventDefault(); e.draggable = false; }
    b.append(e);
  }
  if (m.text) richText(b, m.text);
  b.append(el('time', '', new Date(m.at).toLocaleString(lang, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })));
  const mm = iconBtn('dots', 'mm', 'menu');
  mm.onclick = ev => {
    ev.stopPropagation(); const items = [];
    if (m.text) items.push([X('copy'), () => navigator.clipboard?.writeText(m.text).catch(() => {})]);
    if (mine || chatRole) items.push([X('delMsg'), () => delMsg(m)]);
    if (!mine) items.push([X('reportMsg'), () => { const r = prompt(X('reportWhy')); if (r !== null) api('report', { method: 'POST', body: JSON.stringify({ kind: 'message', ref: m.id, reason: r }) }).then(() => alert(X('sent')), e => alert(e.message)); }]);
    popMenu(mm, items);
  };
  b.append(mm); row.append(pp, b); return row;
}
async function delMsg(m) {
  try { await api('msg?id=' + m.id + (dmMode && dmWith ? '&with=' + dmWith.id : ''), { method: 'DELETE' }); loadChat(true); } catch (e) { alert(e.message); }
}
// ---------- vue unique
async function openOnce(m) {
  let blob, type;
  try {
    const r = await fetch('api/once?id=' + m.id + (dmMode && dmWith ? '&with=' + dmWith.id : ''), { headers: { authorization: 'Bearer ' + session } });
    if (!r.ok) throw new Error((await r.json()).error); type = r.headers.get('content-type'); blob = await r.blob();
  } catch (e) { alert(e.message); return loadChat(true); }
  const url = URL.createObjectURL(blob), box = el('div', 'noshot'); box.id = 'once';
  const top = el('div', 'top'), close = iconBtn('close', 'ic'); close.style.color = '#fff'; top.style.cssText = 'padding:max(10px,env(safe-area-inset-top)) 10px 0;display:flex;align-items:center;gap:8px;color:#fff';
  top.append(close, el('span', '', X('once') + ' · ' + X('protect')));
  const st = el('div', 'stage'), media = el(type.startsWith('video') ? 'video' : 'img'); media.src = url; media.draggable = false;
  if (media.tagName === 'VIDEO') { media.autoplay = true; media.playsInline = true; media.controls = true; media.controlsList = 'nodownload'; }
  const wmTxt = (await api('me').then(d => d.name).catch(() => '')).slice(0, 24), wm = el('div', 'wm');
  wm.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='120'><text x='10' y='70' fill='white' font-size='18' font-family='sans-serif' transform='rotate(-25 100 60)'>${wmTxt.replace(/[<>&]/g, '')}</text></svg>`)}")`;
  st.append(media, wm); box.append(top, st); box.oncontextmenu = e => e.preventDefault(); document.body.append(box);
  const hide = () => box.classList.add('hid'), show = () => box.classList.remove('hid');
  const vis = () => document.hidden ? hide() : show(); document.addEventListener('visibilitychange', vis); window.addEventListener('blur', hide); window.addEventListener('focus', show);
  const end = () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('blur', hide); window.removeEventListener('focus', show); URL.revokeObjectURL(url); box.remove(); loadChat(true); };
  close.onclick = end; if (media.tagName === 'VIDEO') media.onended = end; else setTimeout(end, 30000);
}
// ---------- vocal
const playing = { a: null };
function voicePlayer(m) {
  const w = el('div', 'vp'), pb = iconBtn('playt', 'pb'), wv = el('div', 'wv'), tm = el('small', '', timeFmt(m.dur || 0)), sp = el('button', 'sp', '1×'); sp.type = 'button';
  const au = new Audio(); au.preload = 'metadata'; au.src = m.url;
  const peaks = (m.wave || '').split('').map(Number); const n = 28; const bars = [];
  for (let i = 0; i < n; i++) { const v = peaks.length ? peaks[Math.floor(i * peaks.length / n)] : 3 + ((i * 7 + 3) % 6); const x = el('i'); x.style.height = (12 + v * 9) + '%'; wv.append(x); bars.push(x); }
  const paint = () => { const f = au.duration ? au.currentTime / au.duration : 0; bars.forEach((x, i) => x.classList.toggle('on', i / n < f)); };
  au.onloadedmetadata = () => { if (isFinite(au.duration)) tm.textContent = timeFmt(au.duration); };
  au.ontimeupdate = () => { paint(); tm.textContent = timeFmt(au.paused && !au.currentTime ? (au.duration || m.dur || 0) : au.currentTime); };
  au.onended = () => { pb.innerHTML = icon('playt'); au.currentTime = 0; paint(); tm.textContent = timeFmt(au.duration || m.dur || 0); };
  pb.onclick = () => {
    if (au.paused) { if (playing.a && playing.a !== au) playing.a.pause(); playing.a = au; au.play().catch(() => {}); pb.innerHTML = icon('pause'); }
    else { au.pause(); pb.innerHTML = icon('playt'); }
  };
  wv.onclick = e => { const r = wv.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; if (au.duration) au.currentTime = (document.dir === 'rtl' ? 1 - f : f) * au.duration; paint(); };
  sp.onclick = () => { au.playbackRate = au.playbackRate === 1 ? 1.5 : au.playbackRate === 1.5 ? 2 : 1; sp.textContent = au.playbackRate + '×'; };
  w.append(pb, wv, tm, sp); return w;
}
let rec = null;
async function startRec() {
  if (rec) return;
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return alert(X('micDenied')); }
  const parts = [], r = new MediaRecorder(stream), ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(); an.fftSize = 256;
  ctx.createMediaStreamSource(stream).connect(an);
  const bar = el('div', 'rbar'), del = iconBtn('trash', 'ic', X('recDel')), dot = el('span', 'dot'), tm = el('b', '', '0:00'), wv = el('div', 'wv'), sb = iconBtn('send', 'ic sendb', X('recSend'));
  bar.append(del, dot, tm, wv, sb); const comp = $('#composer'); comp.hidden = true; comp.after(bar);
  const peaks = [], buf = new Uint8Array(an.fftSize), t0 = Date.now(); let keep = true;
  const tick = setInterval(() => {
    an.getByteTimeDomainData(buf); let mx = 0; for (const v of buf) mx = Math.max(mx, Math.abs(v - 128)); const lvl = Math.min(9, Math.round(mx / 128 * 14)); peaks.push(lvl);
    const i = el('i'); i.style.height = (10 + lvl * 9) + '%'; wv.append(i); while (wv.children.length > 40) wv.firstChild.remove();
    tm.textContent = timeFmt((Date.now() - t0) / 1000); if (Date.now() - t0 > 300000) sb.click();
  }, 100);
  const finish = () => { clearInterval(tick); stream.getTracks().forEach(x => x.stop()); ctx.close().catch(() => {}); bar.remove(); comp.hidden = false; rec = null; };
  r.ondataavailable = e => parts.push(e.data);
  r.onstop = () => {
    const dur = Math.round((Date.now() - t0) / 1000), type = (r.mimeType || 'audio/webm').split(';')[0], n = Math.min(60, peaks.length);
    const wave = n ? Array.from({ length: n }, (_, i) => peaks[Math.floor(i * peaks.length / n)]).join('') : '';
    finish(); if (keep && dur >= 1) send(new Blob(parts, { type }), type, { 'x-dur': String(dur), ...(wave.length >= 8 ? { 'x-wave': wave } : {}) });
  };
  del.onclick = () => { keep = false; r.stop(); }; sb.onclick = () => r.stop();
  r.start(); rec = r;
}
// ---------- envoi d'un média avec légende
function composeMedia(f) {
  if (!f) return; if (f.size > 20 << 20) return alert('20 Mo maximum');
  const url = URL.createObjectURL(f), vid = f.type.startsWith('video'), pv = el('div', 'pvm');
  const m = el(vid ? 'video' : 'img'); m.src = url; if (vid) { m.controls = true; m.playsInline = true; m.muted = true; } pv.append(m);
  const cap = el('textarea', 'txt'); cap.placeholder = X('caption'); cap.rows = 2; cap.style.minHeight = '60px';
  const lk = el('input', 'txt'); lk.placeholder = t.addLink; lk.type = 'url';
  const tog = el('label', 'tog'); tog.innerHTML = icon('eye'); const tx = el('div'); tx.append(el('b', '', X('once')), el('small', '', X('onceHint'))); tx.style.cssText = 'display:flex;flex-direction:column;font-size:14px';
  const cb = el('input'); cb.type = 'checkbox'; tog.append(tx, cb);
  const err = el('p', 'err'), go2 = el('button', 'primary', X('send'));
  go2.onclick = async () => {
    let l = lk.value.trim(); if (l && !/^https?:\/\//i.test(l)) l = 'https://' + l;
    go2.disabled = true; err.textContent = '';
    try {
      await api(dmMode && dmWith ? 'dm?with=' + dmWith.id : 'messages', { method: 'POST', headers: { 'content-type': f.type, 'x-caption': encodeURIComponent([cap.value.trim(), l].filter(Boolean).join('\n')), ...(cb.checked ? { 'x-once': '1' } : {}), ...(f.type === 'image/gif' ? { 'x-gif': '1' } : {}) }, body: f });
      URL.revokeObjectURL(url); closeSheet(); loadChat(true);
    } catch (e) { err.textContent = e.message; go2.disabled = false; if (/payant|plan/i.test(e.message)) { err.append(' '); const a = el('button', 'more', X('seePlans')); a.onclick = openPlans; err.append(a); } }
  };
  sheet(X('send'), pv, cap, lk, ...(/^(image|video)\//.test(f.type) ? [tog] : []), go2, err);
}
// ---------- encodeur GIF
function gifEncode(frames, w, h, delayCs) {
  const hist = new Map();
  for (const fr of frames) for (let i = 0; i < fr.length; i += 4 * 3) { const k = (fr[i] >> 3) << 10 | (fr[i + 1] >> 3) << 5 | (fr[i + 2] >> 3); hist.set(k, (hist.get(k) || 0) + 1); }
  const top = [...hist].sort((a, b) => b[1] - a[1]).slice(0, 256).map(x => x[0]);
  const pal = new Uint8Array(768); top.forEach((k, i) => { pal[i * 3] = ((k >> 10) & 31) << 3 | 4; pal[i * 3 + 1] = ((k >> 5) & 31) << 3 | 4; pal[i * 3 + 2] = (k & 31) << 3 | 4; });
  const cache = new Map(), near = (r, g, b) => {
    const k = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3); let v = cache.get(k); if (v !== undefined) return v;
    let best = 0, bd = 1e9; for (let i = 0; i < top.length; i++) { const dr = pal[i * 3] - r, dg = pal[i * 3 + 1] - g, db = pal[i * 3 + 2] - b, d = dr * dr + dg * dg + db * db; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best); return best;
  };
  const out = []; const u16 = n => out.push(n & 255, n >> 8 & 255);
  out.push(...'GIF89a'.split('').map(c => c.charCodeAt(0))); u16(w); u16(h); out.push(0xf7, 0, 0); for (const v of pal) out.push(v);
  out.push(0x21, 0xff, 11, ...'NETSCAPE2.0'.split('').map(c => c.charCodeAt(0)), 3, 1, 0, 0, 0);
  for (const fr of frames) {
    out.push(0x21, 0xf9, 4, 0x04, delayCs & 255, delayCs >> 8, 0, 0); out.push(0x2c); u16(0); u16(0); u16(w); u16(h); out.push(0, 8);
    const idx = new Uint8Array(w * h); for (let i = 0, j = 0; i < fr.length; i += 4, j++) idx[j] = near(fr[i], fr[i + 1], fr[i + 2]);
    const bytes = []; let cur = 0, sh = 0, size = 9, next = 258, table = new Map();
    const emit = c => { cur |= c << sh; sh += size; while (sh >= 8) { bytes.push(cur & 255); cur >>= 8; sh -= 8; } };
    emit(256); let code = idx[0];
    for (let i = 1; i < idx.length; i++) {
      const k = idx[i], key = code << 8 | k, v = table.get(key);
      if (v === undefined) {
        emit(code);
        if (next === 4096) { emit(256); next = 258; size = 9; table = new Map(); }
        else { if (next >= (1 << size)) size++; table.set(key, next++); }
        code = k;
      } else code = v;
    }
    emit(code); emit(257); if (sh > 0) bytes.push(cur & 255);
    for (let i = 0; i < bytes.length; i += 255) { const c = bytes.slice(i, i + 255); out.push(c.length, ...c); } out.push(0);
  }
  out.push(0x3b); return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}
async function videoFrames(file, maxS = 6, fps = 8, W = 240) {
  const v = document.createElement('video'); v.src = URL.createObjectURL(file); v.muted = true; v.playsInline = true;
  await new Promise((ok, no) => { v.onloadedmetadata = ok; v.onerror = () => no(new Error('Vidéo illisible')); });
  const dur = Math.min(maxS, v.duration || maxS), H = Math.round(W * v.videoHeight / v.videoWidth / 2) * 2, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }), frames = [];
  for (let tt = 0; tt < dur; tt += 1 / fps) { v.currentTime = tt; await new Promise(ok => v.onseeked = ok); g.drawImage(v, 0, 0, W, H); frames.push(g.getImageData(0, 0, W, H).data.slice()); }
  URL.revokeObjectURL(v.src); return { frames, w: W, h: H, delay: Math.round(100 / fps) };
}
async function imageFrames(files, W = 240) {
  const imgs = await Promise.all([...files].map(f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Image illisible')); i.src = URL.createObjectURL(f); }))), H = W;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), frames = [];
  for (const i of imgs) { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const s = Math.min(W / i.width, H / i.height); g.drawImage(i, (W - i.width * s) / 2, (H - i.height * s) / 2, i.width * s, i.height * s); frames.push(g.getImageData(0, 0, W, H).data.slice()); }
  return { frames, w: W, h: H, delay: 60 };
}
// ---------- stickers et GIF
const toBlob = (c, type = 'image/png') => new Promise(ok => c.toBlob(ok, type));
const BUILTIN = [['MDR', '#f59e0b'], ['OK', '#22c55e'], ['Merci', '#ec4899'], ['Bravo', '#8b5cf6'], ['Non', '#ef4444'], ['Oui', '#0ea5e9'], ['Salut', '#14b8a6'], ['Wow', '#f97316'], ['Top', '#6366f1'], ['Bye', '#64748b'], ['GG', '#16a34a'], ['Zut', '#a16207']];
function textSticker(txt, col) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, 120, 484, 272, 70); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(30, 136, 452, 240, 56); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 150; g.font = `800 ${s}px system-ui,sans-serif`; while (g.measureText(txt).width > 400 && s > 40) { s -= 8; g.font = `800 ${s}px system-ui,sans-serif`; }
  g.fillText(txt, 256, 262); return c;
}
async function sendBlob(blob, type, headers) { return send(blob, type, headers); }
async function openStickers(tab = 'stk') {
  if (!myId) return needLogin();
  let list = [], max = 0; try { const d = await api('stickers'); list = d.list; max = d.max; } catch (e) { return alert(e.message); }
  const wrap = el('div'), tabs = el('div', 'chips'), body = el('div');
  const chip = (txt, k) => { const c = el('button', 'chip' + (tab === k ? ' on' : ''), txt); c.onclick = () => openStickers(k); tabs.append(c); };
  chip(X('stickers'), 'stk'); chip(X('gifs'), 'gif'); wrap.append(tabs, body);
  const grid = items => { const g = el('div', 'sgrid'); g.append(...items); return g; };
  const sendSaved = async s => { closeSheet(); await send(JSON.stringify({ sticker: s.id }), 'application/json'); };
  const mineGrid = filter => grid(list.filter(filter).map(s => { const b = el('button'); b.type = 'button'; const i = el('img'); i.src = s.url; i.alt = ''; b.append(i); b.onclick = () => sendSaved(s);
    const x = el('span', 'x', '×'); x.onclick = async ev => { ev.stopPropagation(); await api('stickers?id=' + s.id, { method: 'DELETE' }); openStickers(tab); }; b.append(x); return b; }));
  if (tab === 'stk') {
    const cr = el('button', 'primary', X('createSticker')); cr.style.marginTop = '0'; cr.onclick = stickerMaker;
    body.append(cr, el('p', 'st', X('quick')), grid(BUILTIN.map(([tx, col]) => { const b = el('button'); b.type = 'button'; const c = textSticker(tx, col); b.append(c); b.onclick = async () => { closeSheet(); send(await toBlob(c), 'image/png', { 'x-sticker': '1' }); }; return b; })),
      el('p', 'st', X('mine') + ' (' + list.filter(s => !s.gif).length + '/' + max + ')'), mineGrid(s => !s.gif));
  } else {
    const cr = el('button', 'primary', X('createGif')); cr.style.marginTop = '0'; cr.onclick = gifMaker;
    const imp = el('button', 'primary', X('importGif')); imp.style.background = '#6b7280'; const fi = el('input'); fi.type = 'file'; fi.accept = 'image/gif'; fi.hidden = true; imp.onclick = () => fi.click();
    fi.onchange = async () => { const f = fi.files[0]; if (!f) return; try { const r = await fetch('api/stickers', { method: 'POST', headers: { 'content-type': 'image/gif', authorization: 'Bearer ' + session }, body: f }), j = await r.json(); if (!r.ok) throw new Error(j.error); openStickers('gif'); } catch (e) { alert(e.message); } };
    body.append(cr, imp, fi, el('p', 'st', X('mine')), mineGrid(s => s.gif));
    if (!list.some(s => s.gif)) body.append(el('p', 'st', X('empty0')));
  }
  sheet(X('stickers') + ' / ' + X('gifs'), wrap);
}
function stickerMaker() {
  const f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = () => {
    const file = f.files[0]; if (!file) return; const img = new Image(); img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 512; c.style.cssText = 'width:100%;max-width:320px;border-radius:12px;background:repeating-conic-gradient(#e5e7eb 0 25%,#fff 0 50%) 0 0/20px 20px;display:block;margin:0 auto 10px';
      const g = c.getContext('2d'), tx = el('input', 'txt'); tx.placeholder = X('textOn'); tx.maxLength = 24; let round = true;
      const draw = () => {
        g.clearRect(0, 0, 512, 512); g.save(); g.beginPath(); if (round) g.arc(256, 256, 240, 0, 7); else g.roundRect(16, 16, 480, 480, 60); g.clip();
        const s = Math.max(480 / img.width, 480 / img.height); g.drawImage(img, 256 - img.width * s / 2, 256 - img.height * s / 2, img.width * s, img.height * s); g.restore();
        g.lineWidth = 14; g.strokeStyle = '#fff'; g.beginPath(); if (round) g.arc(256, 256, 240, 0, 7); else g.roundRect(16, 16, 480, 480, 60); g.stroke();
        if (tx.value) { g.font = '800 64px system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = '#000'; g.fillStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(tx.value, 256, 460); g.fillText(tx.value, 256, 460); }
      };
      tx.oninput = draw; draw();
      const sh = el('div', 'pfbar'), a = el('button', 'p', X('round')), b = el('button', '', X('square')); a.type = b.type = 'button';
      a.onclick = () => { round = true; a.className = 'p'; b.className = ''; draw(); }; b.onclick = () => { round = false; b.className = 'p'; a.className = ''; draw(); }; sh.append(a, b);
      const err = el('p', 'err'), s1 = el('button', 'primary', X('saveOnly')), s2 = el('button', 'primary', X('saveSend')); s2.style.background = '#6b7280';
      const save = async send2 => { try { const bl = await toBlob(c), r = await fetch('api/stickers', { method: 'POST', headers: { 'content-type': 'image/png', authorization: 'Bearer ' + session }, body: bl }), j = await r.json();
        if (!r.ok) { if (j.need) { err.textContent = j.error; return; } throw new Error(j.error); } if (send2) { closeSheet(); await send(JSON.stringify({ sticker: j.id }), 'application/json'); } else openStickers('stk'); } catch (e) { err.textContent = e.message; } };
      s1.onclick = () => save(false); s2.onclick = () => save(true); sheet(X('createSticker'), c, tx, sh, s1, s2, err);
    }; img.src = URL.createObjectURL(file);
  }; f.click();
}
function gifMaker() {
  const box = el('div'), err = el('p', 'err'), out = el('div');
  const mk = (txt, accept, multi, fn) => { const b = el('button', 'primary', txt), i = el('input'); i.type = 'file'; i.accept = accept; i.multiple = multi; i.hidden = true; b.onclick = () => i.click();
    i.onchange = async () => { if (!i.files.length) return; out.replaceChildren(el('p', 'st', X('preparing'))); err.textContent = '';
      try { const r = await fn(i.files); await new Promise(ok => setTimeout(ok, 20)); const blob = gifEncode(r.frames, r.w, r.h, r.delay); showGif(blob, out); } catch (e) { out.replaceChildren(); err.textContent = e.message; } }; box.append(b, i); };
  mk(X('fromVideo'), 'video/*', false, fs => videoFrames(fs[0])); mk(X('fromImages'), 'image/*', true, fs => { if (fs.length < 2 || fs.length > 10) throw new Error('2 à 10 photos'); return imageFrames(fs); });
  box.append(out, err); sheet(X('createGif'), box);
}
function showGif(blob, out) {
  const i = el('img'); i.src = URL.createObjectURL(blob); i.style.cssText = 'width:100%;max-width:300px;display:block;margin:12px auto;border-radius:12px'; const s1 = el('button', 'primary', X('saveOnly')), s2 = el('button', 'primary', X('saveSend')); s2.style.background = '#6b7280';
  const err = el('p', 'err');
  const save = async send2 => { try { const r = await fetch('api/stickers', { method: 'POST', headers: { 'content-type': 'image/gif', authorization: 'Bearer ' + session }, body: blob }), j = await r.json(); if (!r.ok) throw new Error(j.error);
    if (send2) { closeSheet(); await send(JSON.stringify({ sticker: j.id }), 'application/json'); } else openStickers('gif'); } catch (e) { err.textContent = e.message; } };
  s1.onclick = () => save(false); s2.onclick = () => save(true); out.replaceChildren(i, s1, s2, err);
}
// ---------- stories : visionneuse plein écran
async function openStories(list, user) {
  const mine = !!user && user.id && (await api('me').then(d => d.id).catch(() => null)) === user.id;
  let views = {}; if (mine) { try { const p = await api('profile?u=' + user.id); for (const s of p.stories) views[s.id] = s.views || 0; } catch {} }
  const sv = el('div', 'noshot'); sv.id = 'sv'; let i = 0, timer = 0, paused = false, el0 = null, started = 0, dur = 5000, left = 0;
  const bars = el('div', 'bars'); list.forEach(() => { const x = el('i'); x.append(el('b')); bars.append(x); });
  const top = el('div', 'top'), nm = el('div', 'nm'), close = iconBtn('close', 'ic'), face0 = user?.photo || site.profile.photo ? face(user ? user.photo : site.profile.photo, user ? user.name : site.profile.name) : '';
  nm.append(face0 || '', el('span', '', user ? user.name : site.profile.name)); if (user) nm.insertAdjacentHTML('beforeend', bdg(user)); else nm.insertAdjacentHTML('beforeend', CERT);
  if (user) nm.onclick = () => { end(); openProfile(user.username || user.id); }; top.append(nm);
  const del = mine ? iconBtn('trash', 'ic') : null; if (del) top.append(del); top.append(close);
  const stage = el('div', 'stage'), zl = el('div', 'zl'), zr = el('div', 'zr'), cap = el('div', 'cap'), stat = el('div', 'stat');
  stage.append(zl, zr); sv.append(bars, top, stage, stat, cap); document.body.append(sv);
  const end = () => { clearTimeout(timer); sv.remove(); if (wasMusic) music.play().catch(() => {}); };
  const wasMusic = !music.paused; if (wasMusic) music.pause();
  const fill = (k, f) => bars.children[k].firstChild.style.width = (f * 100) + '%';
  const show = k => {
    clearTimeout(timer); i = k; if (i >= list.length) return end(); if (i < 0) i = 0;
    list.forEach((_, j) => fill(j, j < i ? 1 : 0)); const s = list[i]; if (el0) el0.remove();
    el0 = mediaEl(s, 'feed'); el0.loop = false; el0.draggable = false; if (el0.tagName === 'VIDEO') { el0.muted = false; el0.autoplay = true; }
    stage.prepend(el0); cap.replaceChildren(); cap.hidden = !s.caption; if (s.caption) richText(cap, s.caption);
    stat.textContent = mine ? (views[s.id] || 0) + ' ' + X('viewsOf') : ''; if (s.id) api('storyview', { method: 'POST', body: JSON.stringify({ id: s.id }) }).catch(() => {});
    dur = 5000; left = dur; started = Date.now(); const run = () => { started = Date.now(); const step = () => { if (paused) return; const f = 1 - left / dur + (Date.now() - started) / dur; fill(i, Math.min(1, f)); if (f >= 1) return show(i + 1); timer = setTimeout(step, 50); }; step(); };
    if (el0.tagName === 'VIDEO') { el0.onloadedmetadata = () => { dur = Math.min(30000, (el0.duration || 10) * 1000); left = dur; run(); }; el0.play?.().catch(() => { el0.muted = true; el0.play().catch(() => {}); }); } else run();
  };
  const pause = on => { paused = on; if (on) { left -= Date.now() - started; clearTimeout(timer); el0?.pause?.(); } else { el0?.play?.().catch(() => {}); started = Date.now(); const f = 1 - left / dur; const step = () => { if (paused) return; const g = f + (Date.now() - started) / dur; fill(i, Math.min(1, g)); if (g >= 1) return show(i + 1); timer = setTimeout(step, 50); }; step(); } };
  zl.onclick = () => show(i - 1); zr.onclick = () => show(i + 1); close.onclick = end;
  for (const z of [zl, zr, stage]) { z.addEventListener('pointerdown', () => { z._h = setTimeout(() => pause(true), 220); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) z.addEventListener(ev, () => { clearTimeout(z._h); if (paused) pause(false); }); }
  if (del) del.onclick = async () => { if (!confirm(X('storyDel'))) return; try { await api('story?id=' + list[i].id, { method: 'DELETE' }); end(); site = await api('site'); renderSite(); } catch (e) { alert(e.message); } };
  show(0);
}
// ---------- live
const liveState = { muted: true };
function burstAt(box, x, y) { const b = el('div', 'burst'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + P.heart + '"/></svg>'; b.style.left = x + 'px'; b.style.top = y + 'px'; box.append(b); setTimeout(() => b.remove(), 850); }
function liveReel(p) {
  const r = el('section', 'reel'), sl = el('div', 'slides'), info = el('div', 'info');
  r.dataset.id = p.id; sl.dir = 'ltr';
  for (const m of p.media) { const e = mediaEl(m, 'feed'); if (e.tagName === 'VIDEO') { e.autoplay = false; e.muted = liveState.muted; e.dataset.live = '1'; } sl.append(e); }
  const cur = () => [...sl.children][Math.round(Math.abs(sl.scrollLeft) / (sl.clientWidth || 1))];
  let tap = 0, tmr = 0;
  sl.addEventListener('click', ev => {
    const now = Date.now(); const rc = r.getBoundingClientRect();
    if (now - tap < 300) { clearTimeout(tmr); tap = 0; const lk = r.querySelector('.act[data-k=heart]'); if (lk && !lk.classList.contains('on')) lk.click(); burstAt(r, ev.clientX - rc.left, ev.clientY - rc.top); return; }
    tap = now; tmr = setTimeout(() => { tap = 0; const v = cur(); if (v?.tagName !== 'VIDEO') return; const ind = el('div', 'pind'); if (v.paused) { v.play().catch(() => {}); ind.innerHTML = icon('playt'); } else { v.pause(); ind.innerHTML = icon('pause'); } r.append(ind); setTimeout(() => ind.remove(), 650); }, 300);
  });
  const snd = iconBtn(liveState.muted ? 'mute' : 'play', 'ic snd', X('soundOn'));
  snd.onclick = () => { liveState.muted = !liveState.muted; document.querySelectorAll('#liveFeed video').forEach(v => v.muted = liveState.muted); document.querySelectorAll('#liveFeed .snd').forEach(b => b.innerHTML = icon(liveState.muted ? 'mute' : 'play')); };
  if (p.user) { const w = el('button', 'who2'); w.append(face(p.user.photo, p.user.name), el('span', '', p.user.name)); w.insertAdjacentHTML('beforeend', bdg(p.user)); w.onclick = () => { closeLive(); openProfile(p.user.username || p.user.id); }; info.append(w); }
  if (p.boosted) { const s = el('span', 'spon', 'Sponsorisé'); info.append(s); }
  if (p.price) info.append(el('span', 'price', p.price));
  if (p.desc) info.append(el('p', '', p.desc));
  info.append(buyBtn(p, 'primary'));
  r.append(sl, snd, info, actions(p)); return r;
}
// ---------- initialisation du chat enrichi
function initSocial() {
  const comp = $('#composer');
  if (!$('#stkBtn')) { const sb = iconBtn('sticker', 'ic', X('stickers')); sb.id = 'stkBtn'; $('#linkBtn').before(sb); sb.onclick = () => openStickers(); }
  $('#file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; composeMedia(f); };
  $('#camFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; composeMedia(f); };
  $('#rec').onclick = startRec;
  if (!$('#cmdTab')) { const c = el('button', '', X('commands')); c.id = 'cmdTab'; c.onclick = () => openCmds(); $('.tabs').append(c); }
  document.addEventListener('visibilitychange', () => { $('#msgs').style.filter = document.hidden && dmMode ? 'blur(18px)' : ''; });
}
