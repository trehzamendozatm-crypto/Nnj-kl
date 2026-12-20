// Profils, vente, plans, compte, conditions. Chargé avant le script principal : tout est appelé plus tard.
const XT = {
 fr: { sell:'Commencer à vendre', me:'Mon compte', legal:'Conditions', msgUser:'Message', shareP:'Partager', invite:'Inviter', more:'Plus', report:'Signaler', edit:'Modifier',
  lvl:'Niv.', posts:'Publications', views:'Vues', clicks:'Clics', likes:'J’aime', noPosts:'Aucune publication.', seller:'Vendeur', joined:'Membre depuis',
  plans:'Plans et prix', perMonth:'/ mois', choose:'Choisir', current:'Plan actuel', until:'Actif jusqu’au', buyStars:'Payer avec Telegram Stars', buyOther:'Autre moyen de paiement',
  planNeed:'Cette fonction demande un plan supérieur.', seePlans:'Voir les plans', newPost:'Nouvelle publication', myPosts:'Mes publications', publish:'Publier', price:'Prix (ex : 5000 F)',
  desc:'Description', buyLink:'Lien d’achat (https://...)', addMedia:'Ajouter photos / vidéos', del:'Supprimer', boost:'Demander un boost', sent:'Envoyé', saved:'Enregistré',
  name:'Nom', bio:'Description', bioLang:'Description par langue', links:'Liens', label:'Nom', url:'https://...', layout:'Modèle de profil', theme:'Style', pattern:'Motif animé',
  badge:'Badge', badgeImg:'Mon image comme badge', certify:'Demander la certification', certPend:'Demande en cours d’examen', certOk:'Compte certifié', storeT:'Nom de la boutique',
  privacy:'Confidentialité', privProf:'Profil privé (masquer mes publications)', hideLvl:'Masquer mon niveau', photo:'Changer la photo', cover:'Changer la couverture',
  security:'Sécurité du compte', logout:'Se déconnecter', logoutAll:'Déconnecter tous mes appareils', exp:'Télécharger mes données', delAcc:'Supprimer mon compte',
  delWarn:'Action définitive : profil, publications, stories, messages et plan seront supprimés. Tapez SUPPRIMER pour confirmer.', copied:'Lien copié', loginFirst:'Connectez-vous d’abord à la communauté.',
  stats:'Statistiques', xpHow:'Gagnez de l’expérience en discutant, publiant, recevant des j’aime et en invitant des amis.', verify:'Vérifiable dans l’application',
  trust:'Achetez en confiance', trust1:'Paiement par Telegram Stars : reçu officiel Telegram à chaque achat.', trust2:'Pas de renouvellement automatique : vous payez 30 jours, rien de caché.',
  trust3:'Remboursement possible pendant {n} jours si une fonction promise ne marche pas.', trust4:'Support direct : écrivez au propriétaire depuis le bouton Contact.', trust5:'Vos données : export et suppression du compte à tout moment.',
  tryModels:'Aperçu des 8 modèles', free:'Gratuit', prodTrust:'Vendeur indépendant. Vérifiez le vendeur et le produit avant de payer. Ne payez jamais à l’avance un inconnu sans garantie.',
  nBadges:'modèles de badge', nTheme:'styles', nLay:'modèles de profil', nPat:'motifs animés', nStk:'stickers enregistrables', nPost:'publications', nMedia:'médias par publication',
  needCert:'Disponible après certification', stat:'Statistiques détaillées', boostReq:'demandes de boost / mois', perk0:'Messagerie privée', perk1:'commandes', perk2:'fonds animés', perk3:'Vue unique, stickers et GIF',
  open:'Ouvrir', share:'Partager', back:'Retour', save:'Enregistrer', preview:'Aperçu', noLink:'Pas de lien', delPost:'Supprimer cette publication ?', viewsN:'vues', uses:'utilisées' },
 en: { sell:'Start selling', me:'My account', legal:'Terms', msgUser:'Message', shareP:'Share', invite:'Invite', more:'More', report:'Report', edit:'Edit',
  lvl:'Lv.', posts:'Posts', views:'Views', clicks:'Clicks', likes:'Likes', noPosts:'No posts yet.', seller:'Seller', joined:'Member since',
  plans:'Plans and prices', perMonth:'/ month', choose:'Choose', current:'Current plan', until:'Active until', buyStars:'Pay with Telegram Stars', buyOther:'Other payment method',
  planNeed:'This feature needs a higher plan.', seePlans:'See plans', newPost:'New post', myPosts:'My posts', publish:'Publish', price:'Price (e.g. $9)',
  desc:'Description', buyLink:'Buy link (https://...)', addMedia:'Add photos / videos', del:'Delete', boost:'Request a boost', sent:'Sent', saved:'Saved',
  name:'Name', bio:'Bio', bioLang:'Bio per language', links:'Links', label:'Label', url:'https://...', layout:'Profile layout', theme:'Style', pattern:'Animated pattern',
  badge:'Badge', badgeImg:'Use my image as badge', certify:'Request certification', certPend:'Request under review', certOk:'Certified account', storeT:'Shop name',
  privacy:'Privacy', privProf:'Private profile (hide my posts)', hideLvl:'Hide my level', photo:'Change photo', cover:'Change cover',
  security:'Account security', logout:'Log out', logoutAll:'Log out all my devices', exp:'Download my data', delAcc:'Delete my account',
  delWarn:'This is permanent: profile, posts, stories, messages and plan will be deleted. Type SUPPRIMER to confirm.', copied:'Link copied', loginFirst:'Log in to the community first.',
  stats:'Statistics', xpHow:'Earn experience by chatting, posting, receiving likes and inviting friends.', verify:'Verifiable in the app',
  trust:'Buy with confidence', trust1:'Paid with Telegram Stars: official Telegram receipt for every purchase.', trust2:'No automatic renewal: you pay for 30 days, nothing hidden.',
  trust3:'Refund possible within {n} days if a promised feature does not work.', trust4:'Direct support: write to the owner from the Contact button.', trust5:'Your data: export and delete your account at any time.',
  tryModels:'Preview the 8 layouts', free:'Free', prodTrust:'Independent seller. Check the seller and the product before paying. Never prepay a stranger without a guarantee.',
  nBadges:'badge designs', nTheme:'styles', nLay:'profile layouts', nPat:'animated patterns', nStk:'saved stickers', nPost:'posts', nMedia:'media per post',
  needCert:'Available after certification', stat:'Detailed statistics', boostReq:'boost requests / month', perk0:'Private messaging', perk1:'commands', perk2:'live wallpapers', perk3:'View once, stickers and GIFs',
  open:'Open', share:'Share', back:'Back', save:'Save', preview:'Preview', noLink:'No link', delPost:'Delete this post?', viewsN:'views', uses:'used' },
 es: { sell:'Empezar a vender', me:'Mi cuenta', legal:'Condiciones', msgUser:'Mensaje', shareP:'Compartir', invite:'Invitar', more:'Más', report:'Denunciar', edit:'Editar', plans:'Planes y precios', choose:'Elegir', save:'Guardar', publish:'Publicar', del:'Eliminar', logout:'Cerrar sesión', seePlans:'Ver planes', free:'Gratis', copied:'Enlace copiado', trust:'Compra con confianza' },
 it: { sell:'Inizia a vendere', me:'Il mio account', legal:'Condizioni', msgUser:'Messaggio', shareP:'Condividi', invite:'Invita', more:'Altro', report:'Segnala', edit:'Modifica', plans:'Piani e prezzi', choose:'Scegli', save:'Salva', publish:'Pubblica', del:'Elimina', logout:'Esci', seePlans:'Vedi i piani', free:'Gratis', copied:'Link copiato', trust:'Acquista in sicurezza' },
 ar: { sell:'ابدأ البيع', me:'حسابي', legal:'الشروط', msgUser:'رسالة', shareP:'مشاركة', invite:'دعوة', more:'المزيد', report:'إبلاغ', edit:'تعديل', plans:'الخطط والأسعار', choose:'اختر', save:'حفظ', publish:'نشر', del:'حذف', logout:'تسجيل الخروج', seePlans:'عرض الخطط', free:'مجاني', copied:'تم نسخ الرابط', trust:'اشترِ بثقة' }
};
const X = k => (XT[lang] && XT[lang][k]) ?? XT.en[k] ?? XT.fr[k] ?? k;

// ---------- badges, thèmes, motifs
const SHAPE = {
  seal: 'M12 1l2.600 2 3.300-.2 1 3.100 2.700 1.900-1 3.200 1 3.200-2.700 1.900-1 3.100-3.300-.2-2.600 2-2.600-2-3.300.2-1-3.100-2.700-1.900 1-3.200-1-3.200 2.700-1.900 1-3.100 3.300.2z',
  shield: 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z', star: 'M12 2l3 6.500 7 .8-5.200 4.800 1.500 7-6.300-3.600-6.300 3.600 1.500-7L2 9.300l7-.8z',
  heart: 'M12 21S3 15 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 15 12 21 12 21z', diamond: 'M12 2l9 8-9 12L3 10z', crown: 'M3 8l4.500 4L12 4l4.500 8L21 8l-2 12H5z',
  bolt: 'M13 2L4 14h6l-1 8 9-12h-6z', flame: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-6 .5 1.500 1 2 2 2-1-3 0-5 1-8z', leaf: 'M5 19C5 9 11 4 20 4c0 9-5 15-15 15z'
};
const SYM = ['', 'ghost', 'heart', 'star', 'bolt', 'diamond', 'flower', 'moon', 'crown', 'leaf'];
const SYMP = { ...SHAPE, ghost: 'M5 21V11a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2z', flower: 'M12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6M12 23a3 3 0 1 0 0-6 3 3 0 0 0 0 6M7 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0M23 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', moon: 'M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10z' };
const BCOL = { blue: '#1d9bf0', gold: '#f5b301', green: '#16a34a', purple: '#8b5cf6', red: '#e11d48', black: '#111827' };
function bdg(u, size = 15) {
  const b = u && u.badge; if (!b) return u && u.certified ? CERT : '';
  if (b.img) return `<img class="bdgimg" src="${b.img}" alt="" width="${size}" height="${size}">`;
  const [s, c] = String(b.model).split('-'); if (!SHAPE[s]) return CERT;
  return `<svg class="cert" viewBox="0 0 24 24" width="${size}" height="${size}"><path fill="${BCOL[c] || '#1d9bf0'}" d="${SHAPE[s]}"/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M8.500 12.300l2.500 2.500 4.500-5"/></svg>`;
}
const THEMES = [['#f472b6', '#be185d'], ['#38bdf8', '#1d4ed8'], ['#fb923c', '#be123c'], ['#34d399', '#0f766e'], ['#a78bfa', '#6d28d9'], ['#334155', '#0f172a'], ['#fbbf24', '#b45309'], ['#fda4af', '#e11d48'],
  ['#4ade80', '#15803d'], ['#7dd3fc', '#0284c7'], ['#f9a8d4', '#a78bfa'], ['#f87171', '#7f1d1d'], ['#6b7280', '#111827'], ['#c4b5fd', '#f0abfc'], ['#fdba74', '#f472b6'], ['#2dd4bf', '#0e7490'],
  ['#818cf8', '#312e81'], ['#fb7185', '#f97316'], ['#bef264', '#16a34a'], ['#9f1239', '#450a0a'], ['#22d3ee', '#0891b2'], ['#e7d3a8', '#a16207'], ['#e0f2fe', '#7dd3fc'], ['#e5e7eb', '#4b5563']];
const themeBg = n => { const c = THEMES[+String(n).slice(1)] || THEMES[0]; return `linear-gradient(160deg,${c[0]},${c[1]})`; };
const lightTheme = n => [22, 23].includes(+String(n).slice(1));
function patUrl(pat) {
  const s = SYM[+String(pat).slice(1)]; if (!s) return 'none';
  const d = SYMP[s], g = (x, y, r, sc) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${sc})" d="${d}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="130" fill="#fff" fill-opacity=".16">${g(12, 14, -12, .9)}${g(78, 8, 18, .7)}${g(52, 62, 6, 1.1)}${g(100, 80, -20, .8)}${g(8, 88, 24, .75)}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
const symSvg = (s, sz = 26) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="#fff" fill-opacity=".85"><path d="${SYMP[s]}"/></svg>`;

// ---------- styles
(function () {
  const st = document.createElement('style'); st.id = 'pcss';
  st.textContent = `
.pf{width:100%;border-radius:20px;overflow:hidden;position:relative;color:var(--pt,#fff);--pt:#fff;text-align:center;padding-bottom:18px}
.pf.light{--pt:#1f2937}
.pf .hd{position:relative;padding:26px 16px 14px;display:flex;flex-direction:column;align-items:center;gap:6px}
.pf .av{width:104px;height:104px;border-radius:50%;object-fit:cover;border:3px solid #fff;background:#fff8;display:grid;place-items:center;font-size:38px;position:relative;z-index:1}
.pf h2{font-size:21px;display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;position:relative;z-index:1}
.pf .st{font-size:13px;opacity:.85;position:relative;z-index:1}
.pf .bio{font-size:14px;line-height:1.5;white-space:pre-line;padding:0 10px;position:relative;z-index:1;max-width:360px}
.pf .tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;position:relative;z-index:1}
.pf .tag{font-size:11px;background:#0003;border-radius:20px;padding:3px 9px}
.pf .pl{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;position:relative;z-index:1}
.pf .pl a{background:#fff;color:#1f1a24;border-radius:20px;padding:5px 11px 5px 5px;display:inline-flex;gap:6px;align-items:center;text-decoration:none;font-size:13px}
.pf .pl svg{width:24px;height:24px}
.pf .acts4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:6px 12px 0;width:100%;position:relative;z-index:1}
.pf .acts4 button{background:#fff3;backdrop-filter:blur(6px);border-radius:14px;padding:10px 2px;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:4px;color:inherit}
.pf .orb{position:absolute;z-index:0;animation:pfloat 5s ease-in-out infinite;pointer-events:none}
@keyframes pfloat{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-9px) rotate(10deg)}}
.pf .cv{width:100%;height:130px;background:#0003 center/cover;position:relative}
.pf .grid2,.pf .grid3{display:grid;gap:8px;padding:12px;width:100%}
.pf .grid2{grid-template-columns:1fr 1fr}.pf .grid3{grid-template-columns:repeat(3,1fr);gap:3px;padding:3px}
.pf .tile{position:relative;background:#fff;color:#1f1a24;border-radius:14px;overflow:hidden;text-align:start;cursor:pointer}
.pf .tile .im{aspect-ratio:1;background:#000}
.pf .tile img,.pf .tile video{width:100%;height:100%;object-fit:cover;display:block}
.pf .tile p{font-size:12px;padding:6px 8px 2px;max-height:2.6em;overflow:hidden}
.pf .tile .pr{display:block;padding:0 8px 8px;font-weight:700;font-size:13px;color:var(--a)}
.pf .tile .bs{position:absolute;top:6px;left:6px;background:#f59e0b;color:#fff;font-size:10px;border-radius:10px;padding:2px 7px}
.pf .g3 .tile{border-radius:0;aspect-ratio:1}.pf .g3 .tile .im{height:100%;aspect-ratio:auto}
.pf .col{display:flex;flex-direction:column;gap:10px;padding:12px;width:100%}
.pf .row{display:flex;gap:10px;background:#fff;color:#1f1a24;border-radius:14px;padding:8px;text-align:start;cursor:pointer;align-items:center}
.pf .row .th{width:64px;height:64px;border-radius:10px;overflow:hidden;flex:none;background:#000}.pf .row .th img,.pf .row .th video{width:100%;height:100%;object-fit:cover}
.pf .row b{display:block;font-size:13px}.pf .row small{opacity:.7}
.pf .big{margin:12px;border-radius:16px;overflow:hidden;position:relative;cursor:pointer;background:#000;text-align:start}
.pf .big img,.pf .big video{width:100%;max-height:340px;object-fit:cover;display:block}
.pf .big div{position:absolute;inset:auto 0 0 0;padding:30px 14px 12px;background:linear-gradient(transparent,#000c);color:#fff;font-size:14px}
.pf.neon{--pt:#e9d5ff;background:#0b0618!important}
.pf.neon h2{text-shadow:0 0 12px #c084fc,0 0 24px #7c3aed}.pf.neon .av{border-color:#c084fc;box-shadow:0 0 18px #a855f7}
.pf.neon .tile,.pf.neon .row{background:#150b2e;color:#e9d5ff;border:1px solid #a855f7;box-shadow:0 0 12px #a855f755}
.pf.min{background:#fff!important;--pt:#111;font-family:Georgia,serif}.pf.min .av{border:0}.pf.min .row{background:none;border-bottom:1px solid #0002;border-radius:0}
.pf.tg .av{width:112px;height:112px}
.pf .store{font-size:12px;opacity:.9}
.pf input.sq{width:calc(100% - 24px);margin:6px 12px 0;border:0;border-radius:20px;padding:10px 14px;font-size:14px;background:#fff;color:#1f1a24}
.pfbar{display:flex;gap:8px;margin:10px 0}.pfbar button{flex:1;background:#f7ebf3;border-radius:14px;padding:10px;font-size:13px}
.pfbar button.p{background:var(--a);color:#fff}
.bdgimg{border-radius:4px;object-fit:cover;vertical-align:middle}
.lvbar{height:8px;border-radius:6px;background:#0002;overflow:hidden}.lvbar i{display:block;height:100%;background:var(--a)}
.card{background:#fff;border-radius:16px;padding:14px;margin:10px 0;box-shadow:0 1px 6px #0001}
.card h3{font-size:16px;margin-bottom:6px}.card ul{padding-inline-start:18px;font-size:13px;line-height:1.6}
.plan{border:2px solid #0001}.plan.best{border-color:var(--a)}.plan .eur{font-size:28px;font-weight:800}.plan .eur small{font-size:13px;font-weight:500}
.ck li{list-style:none;position:relative}.ck li:before{content:'';position:absolute;inset-inline-start:-18px;top:.45em;width:9px;height:5px;border-left:2px solid #16a34a;border-bottom:2px solid #16a34a;transform:rotate(-45deg)}
.pick{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.pick button{aspect-ratio:1;border-radius:12px;border:2px solid transparent;position:relative;font-size:11px;color:#fff;text-shadow:0 1px 2px #0008;display:grid;place-items:center;background:#e5e7eb}
.pick button.on{border-color:var(--a);outline:2px solid #fff}.pick button.lk2{opacity:.45}
.pick.s6{grid-template-columns:repeat(6,1fr)}.pick.s5{grid-template-columns:repeat(5,1fr)}
.frm label{display:block;font-size:12px;opacity:.7;margin:12px 0 4px}
.frm input.txt,.frm textarea{width:100%;border:1px solid #0002;border-radius:12px;padding:11px;font-size:15px;background:#fff}
.frm textarea,.frm input{font:inherit}.frm textarea{min-height:80px;resize:vertical}.pf article.post{color:#1f1a24;text-align:start}
.lrow{display:flex;gap:6px;margin-bottom:6px}.lrow input{flex:1;min-width:0}
.pvbox{height:300px;overflow:hidden;border-radius:20px;position:relative;pointer-events:none;margin-bottom:8px}.pvbox>.pf{transform:scale(.78);transform-origin:top center;width:128%;margin-inline-start:-14%}
.tbl{width:100%;border-collapse:collapse;font-size:12px}.tbl td,.tbl th{padding:6px 4px;border-bottom:1px solid #0001;text-align:center}.tbl td:first-child{text-align:start}
.postrow{display:flex;gap:10px;align-items:center;margin:8px 0;background:#fff;border-radius:14px;padding:8px}.postrow .th{width:56px;height:56px;border-radius:10px;overflow:hidden;background:#000;flex:none}.postrow .th img,.postrow .th video{width:100%;height:100%;object-fit:cover}
.postrow .mid{flex:1;min-width:0;font-size:13px}.postrow small{display:block;opacity:.7}.postrow .mini{display:flex;gap:6px;margin-top:4px}.postrow .mini button{font-size:12px;background:#f7ebf3;border-radius:10px;padding:5px 9px}
.legal h3{margin:14px 0 4px}.legal p,.legal li{font-size:13px;line-height:1.55}
`;
  document.head.append(st);
})();

// ---------- rendu d'un profil
const LAYOUTS = ['Classique', 'Telegram', 'Couverture', 'Boutique', 'Néon', 'Magazine', 'Minimal', 'Collection'];
const bioOf = p => (p.bio_i18n && p.bio_i18n[lang]) || p.bio || (p.bio_i18n && p.bio_i18n.fr) || '';
const profLink = p => location.href.split(/[?#]/)[0] + '?u=' + encodeURIComponent(p.username || p.id);
function linkChips(p) {
  const box = el('div', 'pl');
  for (const l of p.links || []) {
    let h = ''; try { h = new URL(l.url).hostname.replace(/^www\./, ''); } catch { continue; }
    const br = brands.find(b => b[0].test(h)) || [0, h, '#6b7280', '<path d="M10 14l4-4M9 11l-2 2a3 3 0 0 0 4 4l2-2M15 13l2-2a3 3 0 0 0-4-4l-2 2"/>'];
    const a = el('a'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="12" fill="${br[2]}" stroke="none"/>${br[3]}</svg>`;
    a.append(el('span', '', l.label || br[1])); box.append(a);
  }
  return box;
}
function tileOf(p, kind) {
  const t0 = el('div', 'tile'), im = el('div', 'im'); im.append(mediaEl(p.media[0], 'feed')); t0.append(im);
  if (p.boosted) t0.append(el('span', 'bs', 'Boost'));
  if (kind !== 'g3') { if (p.desc) t0.append(el('p', '', p.desc)); if (p.price) t0.append(el('span', 'pr', p.price)); }
  t0.onclick = () => openPost(p); return t0;
}
function rowOf(p) {
  const r = el('div', 'row'), th = el('div', 'th'), m = el('div'); th.append(mediaEl(p.media[0], 'feed'));
  m.append(el('b', '', (p.desc || '').split('\n')[0].slice(0, 60) || '-'), el('small', '', p.price || ''));
  r.append(th, m); r.onclick = () => openPost(p); return r;
}
function renderProfile(p, opt = {}) {
  const lay = p.layout || 'l0', root = el('div', 'pf' + (lay === 'l4' ? ' neon' : lay === 'l6' ? ' min' : '') + (lay === 'l1' ? ' tg' : '') + (lightTheme(p.theme) && lay !== 'l4' && lay !== 'l6' ? ' light' : ''));
  if (lay !== 'l4' && lay !== 'l6') root.style.background = themeBg(p.theme);
  const hd = el('div', 'hd');
  if (lay !== 'l4' && lay !== 'l6' && p.pattern && p.pattern !== 'p0') { hd.style.backgroundImage = patUrl(p.pattern); }
  let cover = null;
  if (lay === 'l2') { cover = el('div', 'cv'); if (p.cover) cover.style.backgroundImage = `url("${p.cover}")`; }
  const av = p.photo ? el('img', 'av') : el('span', 'av', [...(p.name || '?')][0]); if (p.photo) { av.src = p.photo; av.alt = ''; }
  if (cover) { av.style.marginTop = '-52px'; }
  const nm = el('h2'); nm.append(el('span', '', p.name || '')); nm.insertAdjacentHTML('beforeend', bdg(p, 18));
  const lv = p.level, status = p.admin ? '' : (lv ? `${X('lvl')} ${lv.lvl} · ${lv.title}` : '');
  const tags = el('div', 'tags'); if (p.plan) tags.append(el('span', 'tag', X('seller')));
  if (p.username) tags.append(el('span', 'tag', '@' + p.username));
  hd.append(av, nm);
  if (status) hd.append(el('div', 'st', status));
  if (lay === 'l1' && p.pattern && p.pattern !== 'p0') {
    const s = SYM[+p.pattern.slice(1)], pos = [[10, 20], [82, 10], [4, 62], [88, 58], [24, 92], [70, 88]];
    pos.forEach(([x, y], i) => { const o = el('span', 'orb'); o.style.cssText = `left:${x}%;top:${y}%;animation-delay:${i * .7}s`; o.innerHTML = symSvg(s, 24 + (i % 3) * 6); hd.append(o); });
  }
  const b = bioOf(p); if (b) { const bi = el('div', 'bio'); bi.dir = 'auto'; richText(bi, b); hd.append(bi); }
  if (tags.children.length) hd.append(tags);
  if (p.links && p.links.length) hd.append(linkChips(p));
  if (lay === 'l7') {
    const s = el('div', 'tags'); s.append(el('span', 'tag', (p.posts || []).length + ' ' + X('posts')), el('span', 'tag', (p.posts || []).reduce((a, x) => a + (x.likes || 0), 0) + ' ' + X('likes')));
    hd.append(s);
  }
  if (lay === 'l3' && p.store && p.store.title) { hd.append(el('div', 'store', p.store.title)); }
  if (cover) root.append(cover);
  root.append(hd);
  if (lay === 'l1' && !opt.preview) {
    const a4 = el('div', 'acts4'), mk = (ic, txt, fn) => { const x = el('button'); x.type = 'button'; x.innerHTML = icon(ic); x.append(el('span', '', txt)); x.onclick = fn; a4.append(x); };
    if (!p.isMe) mk('dm', X('msgUser'), () => profMsg(p)); else mk('look', X('edit'), () => openMe('edit'));
    mk('share', X('shareP'), () => profShare(p)); mk('clip', X('invite'), () => profInvite(p)); mk('faq', X('more'), () => profMore(p)); root.append(a4);
  }
  const posts = p.posts || [];
  let box;
  if (!posts.length) box = el('p', 'st', X('noPosts')), box.style.padding = '16px';
  else if (lay === 'l2' || lay === 'l1') { box = el('div', 'grid2'); box.append(...posts.map(x => tileOf(x))); }
  else if (lay === 'l3') {
    box = el('div'); const q = el('input', 'sq'); q.type = 'search'; q.placeholder = t.search; const g = el('div', 'grid2');
    const paint = () => g.replaceChildren(...posts.filter(x => norm(x.desc).includes(norm(q.value))).map(x => tileOf(x))); q.oninput = paint; paint(); box.append(q, g);
  } else if (lay === 'l5') {
    box = el('div'); const f = posts[0], big = el('div', 'big'); big.append(mediaEl(f.media[0], 'feed'), el('div', '', (f.desc || '') + (f.price ? '  ·  ' + f.price : ''))); big.onclick = () => openPost(f);
    const col = el('div', 'col'); col.append(...posts.slice(1).map(rowOf)); box.append(big, col);
  } else if (lay === 'l6' || lay === 'l4') { box = el('div', 'col'); box.append(...posts.map(rowOf)); }
  else if (lay === 'l7') { box = el('div', 'grid3 g3'); box.append(...posts.map(x => tileOf(x, 'g3'))); }
  else { box = el('div', 'col'); box.append(...posts.map(x => { const c = el('article', 'post'), cv = el('div', 'cover'); cv.append(mediaEl(x.media[0], 'feed')); cv.onclick = () => openPost(x);
    c.append(cv); if (x.desc) c.append(el('p', 'clamp', x.desc)); if (x.price) { const pr = el('b', '', x.price); pr.style.color = 'var(--a)'; c.append(pr); } c.append(actions(x), buyBtn(x, 'buy')); return c; })); }
  if (opt.preview) box.style.pointerEvents = 'none';
  root.append(box); return root;
}
async function profMsg(p) {
  if (!myId) return needLogin();
  closeSheet(); $('#chat').hidden = false; dmMode = true; dmWith = { id: p.id, name: p.name, photo: p.photo, certified: p.certified, badge: p.badge, username: p.username }; last = ''; loadChat(true);
}
async function profShare(p) {
  const url = profLink(p);
  if (navigator.share) { try { return await navigator.share({ title: p.name, text: bioOf(p).slice(0, 100), url }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); alert(X('copied')); } catch { prompt(X('shareP'), url); }
}
async function profInvite(p) {
  let url = location.href.split(/[?#]/)[0] + '?u=' + encodeURIComponent(p.username || p.id);
  if (myId) { try { url = location.href.split(/[?#]/)[0] + '?ref=' + (await api('me')).id; } catch {} }
  if (navigator.share) { try { return await navigator.share({ title: site.site_name || '', url }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); alert(X('copied')); } catch { prompt(X('invite'), url); }
}
function profMore(p) {
  const r = prompt(X('report') + ' ' + p.name + ' : ?'); if (r === null) return;
  api('report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'user', ref: p.id, reason: r }) }).then(() => alert(X('sent')), e => alert(e.message));
}
async function openProfile(q) {
  let p; try { p = await api('profile?u=' + encodeURIComponent(q)); } catch (e) { return alert(e.message); }
  const node = renderProfile(p);
  const bar = el('div', 'pfbar');
  if (p.layout !== 'l1') {
    const mk = (txt, fn, cls) => { const b = el('button', cls, txt); b.onclick = fn; bar.append(b); };
    if (p.isMe) mk(X('edit'), () => openMe('edit'), 'p'); else if (!p.admin) mk(X('msgUser'), () => profMsg(p), 'p');
    mk(X('shareP'), () => profShare(p)); mk(X('invite'), () => profInvite(p)); if (!p.isMe) mk(X('report'), () => profMore(p));
  }
  const nodes = [node]; if (bar.children.length) nodes.unshift(bar);
  if (p.isMe && p.views != null) { const s = el('div', 'tags'); s.style.cssText = 'display:flex;gap:6px;justify-content:center;margin:8px 0'; s.append(el('span', 'chip', p.views + ' ' + X('viewsN'))); nodes.push(s); }
  sheet(p.name, ...nodes);
}

// ---------- plans
const plansCache = { d: null };
async function getPlans() { return plansCache.d = await api('plans'); }
const eur = n => String(n).replace('.', ',') + ' €';
async function openPlans() {
  let d; try { d = await getPlans(); } catch (e) { return alert(e.message); }
  const bot = site.links?.bot || 'https://t.me/MrhackertmBot';
  const cmds = await api('commands').then(x => x.list.length).catch(() => 570);
  const nodes = [];
  const intro = el('p', 'desc', ''); intro.style.marginTop = '0'; intro.textContent = (site.site_name || '') + ' - ' + X('plans'); nodes.push(intro);
  const names = { plus: 'Plus', pro: 'Pro', business: 'Business' };
  for (const [k, pl] of Object.entries(d.plans)) {
    const c = el('div', 'card plan' + (k === 'pro' ? ' best' : '')), cur = d.me?.plan === k;
    c.append(el('h3', '', names[k]));
    const e = el('div', 'eur', eur(pl.eur)); e.append(el('small', '', ' ' + X('perMonth'))); c.append(e);
    const ul = el('ul', 'ck');
    [`${X('perk0')}, ${cmds} ${X('perk1')}, ${Walls.list.length} ${X('perk2')}`, X('perk3'), `${pl.posts} ${X('nPost')}, ${pl.media} ${X('nMedia')}`, `${pl.layouts} ${X('nLay')}, ${pl.themes} ${X('nTheme')}, ${pl.patterns - 1} ${X('nPat')}`, `${pl.stickers} ${X('nStk')}`,
      ...(pl.badgeImg ? [X('badgeImg')] : []), ...(pl.stats ? [X('stat')] : []), ...(pl.boosts ? [pl.boosts + ' ' + X('boostReq')] : [])].forEach(x => ul.append(el('li', '', x)));
    c.append(ul);
    if (cur) c.append(el('p', 'st', X('current') + ' · ' + X('until') + ' ' + new Date(d.me.until).toLocaleDateString(lang)));
    const a = el('a', 'primary', X('buyStars') + ' (' + pl.stars + ' ★)'); a.href = bot + '?start=plans'; a.target = '_blank'; a.rel = 'noopener'; c.append(a);
    nodes.push(c);
  }
  const o = el('a', 'primary', X('buyOther')); o.href = site.links?.paiement || bot; o.target = '_blank'; o.rel = 'noopener'; o.style.background = '#6b7280'; nodes.push(o);
  const ver = el('div', 'card'); ver.append(el('h3', '', X('verify')));
  const vul = el('ul', 'ck'); [`${d.badges.length} ${X('nBadges')}`, `${Games.list.length} jeux`, `${Walls.list.length} ${X('perk2')} (${Walls.list.filter(w => w.free).length} ${X('free').toLowerCase()})`, `8 ${X('nLay')}`, `24 ${X('nTheme')}`].forEach(x => vul.append(el('li', '', x)));
  ver.append(vul); const tm = el('button', 'primary', X('tryModels')); tm.onclick = openModels; ver.append(tm); nodes.push(ver);
  const tr = el('div', 'card'); tr.append(el('h3', '', X('trust')));
  const tul = el('ul', 'ck'); [X('trust1'), X('trust2'), X('trust3').replace('{n}', d.refund_days), X('trust4'), X('trust5')].forEach(x => tul.append(el('li', '', x))); tr.append(tul);
  const lg = el('button', 'more', X('legal')); lg.onclick = () => go.legal(); tr.append(lg); nodes.push(tr);
  sheet(X('plans'), ...nodes);
}
function sampleProfile(layout) {
  const m = { url: 'img/profil.jpg', type: 'image' };
  return { name: site.profile.name, photo: site.profile.photo, bio: bioOf(site.profile), bio_i18n: site.profile.bio_i18n, layout, theme: 't' + (+layout.slice(1) * 3 % 24), pattern: 'p' + (+layout.slice(1) % 9 + 1), certified: true, badge: { model: 'seal-blue' },
    level: { lvl: 5, title: 'Confirmé' }, plan: 'pro', links: [{ label: 'WhatsApp', url: 'https://wa.me/226' }], store: { title: 'Ma boutique' },
    posts: [1, 2, 3, 4].map(i => ({ id: 's' + i, media: [{ url: 'img/fond' + i + '.jpg', type: 'image' }], desc: 'Produit ' + i, price: i * 1500 + ' F' })) };
}
function openModels() {
  const w = el('div'); w.append(...LAYOUTS.map((n, i) => { const c = el('div'), h = el('b', '', (i + 1) + '. ' + n), pv = el('div', 'pvbox'); h.style.cssText = 'display:block;margin:10px 0 4px';
    pv.append(renderProfile(sampleProfile('l' + i), { preview: true })); c.append(h, pv); return c; }));
  sheet(X('tryModels'), w);
}

// ---------- vendre
async function openSell() {
  if (!myId) { alert(X('loginFirst')); return go.chat(); }
  let d; try { d = await api('me'); } catch (e) { return alert(e.message); }
  if (d.plan === 'free') return openPlans();
  const nodes = [], L = d.limits;
  const top = el('div', 'card'); top.append(el('h3', '', 'Plan ' + d.plan[0].toUpperCase() + d.plan.slice(1)),
    el('p', 'st', X('until') + ' ' + (d.id && d.until ? new Date(d.until).toLocaleDateString(lang) : '-') + ' · ' + d.postsCount + '/' + L.posts + ' ' + X('nPost')));
  const lb = el('div', 'pfbar'); const mk = (txt, fn, c) => { const b = el('button', c, txt); b.onclick = fn; lb.append(b); };
  mk(X('me'), () => openProfile(d.id), 'p'); mk(X('edit'), () => openMe('edit')); mk(X('shareP'), () => profShare(d)); top.append(lb); nodes.push(top);
  if (d.stats) { const s = el('div', 'card'); s.append(el('h3', '', X('stats'))); const r = el('div', 'tags'); r.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    r.append(el('span', 'chip', d.stats.views + ' ' + X('viewsN')), el('span', 'chip', d.stats.clicks + ' ' + X('clicks')), el('span', 'chip', d.stats.likes + ' ' + X('likes'))); s.append(r); nodes.push(s); }
  // nouvelle publication
  const f = el('div', 'card frm'); f.append(el('h3', '', X('newPost')));
  const file = el('input'); file.type = 'file'; file.accept = 'image/*,video/mp4,video/webm'; file.multiple = true; file.hidden = true;
  const add = el('button', 'more', X('addMedia')); add.type = 'button'; add.onclick = () => file.click();
  const prev = el('div', 'pick s5'), media = [];
  const dsc = el('textarea'); dsc.placeholder = X('desc'); const pr = el('input', 'txt'); pr.placeholder = X('price'); const lk = el('input', 'txt'); lk.placeholder = X('buyLink'); lk.type = 'url';
  const err = el('p', 'err'), pub = el('button', 'primary', X('publish'));
  file.onchange = async () => {
    for (const fl of [...file.files].slice(0, L.media - media.length)) {
      try { const r = await fetch('api/upload?kind=post', { method: 'POST', headers: { 'content-type': fl.type, authorization: 'Bearer ' + session }, body: fl }), j = await r.json(); if (!r.ok) throw new Error(j.error);
        media.push(j); const th = el('button'); th.type = 'button'; th.style.cssText = 'overflow:hidden;background:#000;padding:0'; th.append(mediaEl(j, 'feed')); th.firstChild.style.cssText = 'width:100%;height:100%;object-fit:cover'; prev.append(th); }
      catch (e) { err.textContent = e.message; }
    }
    file.value = '';
  };
  pub.onclick = async () => {
    err.textContent = ''; pub.disabled = true;
    try { await api('mypost', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ media, desc: dsc.value, price: pr.value, link: lk.value }) }); openSell(); }
    catch (e) { err.textContent = e.message; pub.disabled = false; }
  };
  f.append(add, file, prev, dsc, pr, lk, err, pub); nodes.push(f);
  // mes publications
  const mine = (await api('profile?u=' + d.id).catch(() => ({ posts: [] }))).posts || [];
  const lst = el('div', 'card'); lst.append(el('h3', '', X('myPosts') + ' (' + mine.length + ')'));
  for (const p of mine) {
    const r = el('div', 'postrow'), th = el('div', 'th'), mid = el('div', 'mid'); th.append(mediaEl(p.media[0], 'feed'));
    mid.append(el('b', '', (p.desc || '-').slice(0, 40)), el('small', '', [p.price, p.likes + ' ' + X('likes'), d.stats ? (p.clicks || 0) + ' ' + X('clicks') : ''].filter(Boolean).join(' · ')));
    const mini = el('div', 'mini');
    const ed = el('button', '', X('edit')); ed.onclick = async () => {
      const nd = prompt(X('desc'), p.desc || ''); if (nd === null) return; const np = prompt(X('price'), p.price || ''); if (np === null) return; const nl = prompt(X('buyLink'), p.link || ''); if (nl === null) return;
      try { await api('mypost', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: p.id, desc: nd, price: np, link: nl }) }); openSell(); } catch (e) { alert(e.message); } };
    const dl = el('button', '', X('del')); dl.onclick = async () => { if (!confirm(X('delPost'))) return; await api('mypost?id=' + p.id, { method: 'DELETE' }).catch(e => alert(e.message)); openSell(); };
    mini.append(ed, dl);
    if (L.boosts) { const bo = el('button', '', X('boost')); bo.onclick = () => api('boostreq', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: p.id }) }).then(() => alert(X('sent')), e => alert(e.message)); mini.append(bo); }
    mid.append(mini); r.append(th, mid); lst.append(r);
  }
  nodes.push(lst); sheet(X('sell'), ...nodes);
}

// ---------- mon compte
const dl = (name, text) => { const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
async function openMe(tab) {
  if (!myId) { alert(X('loginFirst')); return go.chat(); }
  let d; try { d = await api('me'); } catch (e) { return alert(e.message); }
  if (tab === 'edit') return editProfile(d);
  const nodes = [], head = el('div', 'card'), lv = d.level;
  head.append(el('h3', '', d.name), el('p', 'st', `${X('lvl')} ${lv.lvl} · ${lv.title} · ${lv.xp} XP`));
  const bar = el('div', 'lvbar'), i = el('i'); i.style.width = Math.min(100, (lv.xp - lv.from) / Math.max(1, lv.to - lv.from) * 100) + '%'; bar.append(i); head.append(bar, el('p', 'st', X('xpHow')));
  nodes.push(head);
  const row = el('div', 'pfbar'); const mk = (txt, fn, c) => { const b = el('button', c, txt); b.onclick = fn; row.append(b); };
  mk(X('me'), () => openProfile(d.id), 'p'); mk(X('edit'), () => openMe('edit')); mk(X('invite'), () => profInvite(d)); nodes.push(row);
  const pc = el('div', 'card'); pc.append(el('h3', '', 'Plan : ' + (d.plan === 'free' ? X('free') : d.plan)));
  const pb = el('button', 'primary', X('seePlans')); pb.onclick = openPlans; pc.append(pb); nodes.push(pc);
  const cc = el('div', 'card'); cc.append(el('h3', '', X('badge')));
  if (d.certified) cc.append(el('p', 'st', X('certOk'))); else if (d.certPending) cc.append(el('p', 'st', X('certPend')));
  else { const b = el('button', 'primary', X('certify')); b.onclick = async () => { try { await api('certify', { method: 'POST', body: '{}', headers: { 'content-type': 'application/json' } }); openMe(); } catch (e) { alert(e.message); } }; cc.append(b); }
  nodes.push(cc);
  const sc = el('div', 'card'); sc.append(el('h3', '', X('security')));
  const b1 = el('button', 'primary', X('logout')); b1.onclick = async () => { await api('logout', { method: 'POST', body: '{}' }).catch(() => {}); ls.set('session', ''); session = ''; myId = null; location.href = location.href.split(/[?#]/)[0]; };
  const b2 = el('button', 'primary', X('logoutAll')); b2.style.background = '#6b7280'; b2.onclick = async () => { await api('logout?all=1', { method: 'POST', body: '{}' }).catch(() => {}); ls.set('session', ''); location.href = location.href.split(/[?#]/)[0]; };
  const b3 = el('button', 'primary', X('exp')); b3.style.background = '#6b7280'; b3.onclick = async () => dl('mes-donnees.json', JSON.stringify(await api('export'), null, 2));
  const b4 = el('button', 'primary', X('delAcc')); b4.style.background = '#b91c1c';
  b4.onclick = async () => { const c = prompt(X('delWarn')); if (c === null) return; try { await api('account', { method: 'DELETE', body: JSON.stringify({ confirm: c.trim() }), headers: { 'content-type': 'application/json' } }); ls.set('session', ''); location.href = location.href.split(/[?#]/)[0]; } catch (e) { alert(e.message); } };
  sc.append(b1, b2, b3, b4); nodes.push(sc);
  sheet(X('me'), ...nodes);
}
function editProfile(d) {
  const draft = { ...d, bio_i18n: { ...(d.bio_i18n || {}) }, links: (d.links || []).map(x => ({ ...x })), store: { ...(d.store || {}) }, privacy: { ...(d.privacy || {}) } };
  const L = d.limits, pv = el('div', 'pvbox'), frm = el('div', 'frm'), err = el('p', 'err');
  const paint = () => pv.replaceChildren(renderProfile({ ...draft, posts: draft.posts.slice(0, 4), isMe: true }, { preview: true }));
  const field = (lbl, node) => { const l = el('label', '', lbl); frm.append(l, node); return node; };
  const inp = (k, ph) => { const i = el('input', 'txt'); i.value = draft[k] || ''; i.maxLength = 40; i.placeholder = ph || ''; i.oninput = () => { draft[k] = i.value; paint(); }; return i; };
  const upload = (kind, lbl) => { const b = el('button', 'more', lbl), f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.hidden = true; b.type = 'button'; b.onclick = () => f.click();
    f.onchange = async () => { const fl = f.files[0]; if (!fl) return; try { const r = await fetch('api/upload?kind=' + kind, { method: 'POST', headers: { 'content-type': fl.type, authorization: 'Bearer ' + session }, body: fl }), j = await r.json(); if (!r.ok) { if (j.need) return openPlans(); throw new Error(j.error); }
      if (kind === 'photo') draft.photo = j.url; else if (kind === 'cover') draft.cover = j.url; else draft.badge = { img: j.url }; paint(); } catch (e) { err.textContent = e.message; } }; frm.append(b, f); };
  upload('photo', X('photo')); field(X('name'), inp('name'));
  const bio = el('textarea'); bio.value = draft.bio || ''; bio.maxLength = 500; bio.oninput = () => { draft.bio = bio.value; paint(); }; field(X('bio'), bio);
  const dt = el('details'); dt.append(el('summary', '', X('bioLang')));
  for (const k of ['fr', 'en', 'ar', 'es', 'it']) { const a = el('textarea'); a.placeholder = NAMES[k]; a.value = draft.bio_i18n[k] || ''; a.maxLength = 500; a.oninput = () => { draft.bio_i18n[k] = a.value; paint(); }; dt.append(a); }
  frm.append(dt);
  frm.append(el('label', '', X('links')));
  const lw = el('div'); const paintLinks = () => { lw.replaceChildren(...draft.links.map((l, i) => { const r = el('div', 'lrow'), a = el('input', 'txt'), u = el('input', 'txt'), x = el('button', 'more', '×');
    a.value = l.label || ''; a.placeholder = X('label'); a.style.maxWidth = '30%'; u.value = l.url || ''; u.placeholder = X('url'); a.oninput = () => { l.label = a.value; paint(); }; u.oninput = () => { l.url = u.value; paint(); };
    x.type = 'button'; x.onclick = () => { draft.links.splice(i, 1); paintLinks(); paint(); }; r.append(a, u, x); return r; })); }; paintLinks(); frm.append(lw);
  const ad = el('button', 'more', '+ ' + X('links')); ad.type = 'button'; ad.onclick = () => { if (draft.links.length < 8) { draft.links.push({ label: '', url: '' }); paintLinks(); } }; frm.append(ad);
  // modèles
  frm.append(el('label', '', X('layout')));
  const lp = el('div', 'pick s4'); LAYOUTS.forEach((n, i) => { const b = el('button', (draft.layout === 'l' + i ? 'on ' : '') + (i >= L.layouts ? 'lk2' : ''), n); b.type = 'button'; b.style.background = themeBg('t' + (i * 3));
    b.onclick = () => { if (i >= L.layouts) return alert(X('planNeed')), openPlans(); draft.layout = 'l' + i; [...lp.children].forEach((c, k) => c.classList.toggle('on', k === i)); paint(); }; lp.append(b); }); frm.append(lp);
  frm.append(el('label', '', X('theme')));
  const tp = el('div', 'pick s6'); THEMES.forEach((_, i) => { const b = el('button', (draft.theme === 't' + i ? 'on ' : '') + (i >= L.themes ? 'lk2' : '')); b.type = 'button'; b.style.background = themeBg('t' + i);
    b.onclick = () => { if (i >= L.themes) return alert(X('planNeed')), openPlans(); draft.theme = 't' + i; [...tp.children].forEach((c, k) => c.classList.toggle('on', k === i)); paint(); }; tp.append(b); }); frm.append(tp);
  frm.append(el('label', '', X('pattern')));
  const pp = el('div', 'pick s5'); SYM.forEach((s, i) => { const b = el('button', (draft.pattern === 'p' + i ? 'on ' : '') + (i >= L.patterns ? 'lk2' : '')); b.type = 'button'; b.style.background = '#6b7280'; b.innerHTML = s ? symSvg(s, 26) : '-';
    b.onclick = () => { if (i >= L.patterns) return alert(X('planNeed')), openPlans(); draft.pattern = 'p' + i; [...pp.children].forEach((c, k) => c.classList.toggle('on', k === i)); paint(); }; pp.append(b); }); frm.append(pp);
  if (draft.layout === 'l2' || true) upload('cover', X('cover'));
  const sn = el('input', 'txt'); sn.value = draft.store.title || ''; sn.maxLength = 40; sn.oninput = () => { draft.store.title = sn.value; paint(); }; field(X('storeT'), sn);
  // badge
  frm.append(el('label', '', X('badge')));
  if (d.certified) { const bp = el('div', 'pick s6'); api('plans').then(pl => pl.badges.forEach(m => { const b = el('button', draft.badge?.model === m ? 'on' : ''); b.type = 'button'; b.style.background = '#e5e7eb'; b.innerHTML = bdg({ badge: { model: m } }, 24);
    b.onclick = () => { draft.badge = { model: m }; draft.badgeModel = m; [...bp.children].forEach(c => c.classList.remove('on')); b.classList.add('on'); paint(); }; bp.append(b); })); frm.append(bp); }
  else frm.append(el('p', 'st', X('needCert')));
  if (L.badgeImg) upload('badge', X('badgeImg')); else { const n = el('p', 'st', X('badgeImg') + ' : Pro / Business'); frm.append(n); }
  // confidentialité
  frm.append(el('label', '', X('privacy')));
  const cb = (txt, get, set) => { const l = el('label'); l.style.cssText = 'display:flex;gap:8px;align-items:center;opacity:1;font-size:14px'; const c = el('input'); c.type = 'checkbox'; c.checked = !!get(); c.onchange = () => { set(c.checked); }; l.append(c, txt); frm.append(l); };
  cb(X('privProf'), () => draft.private, v => draft.private = v); cb(X('hideLvl'), () => draft.privacy.hideLevel, v => draft.privacy.hideLevel = v);
  const sv = el('button', 'primary', X('save'));
  sv.onclick = async () => {
    err.textContent = ''; sv.disabled = true;
    const body = { name: draft.name, bio: draft.bio, bio_i18n: draft.bio_i18n, links: draft.links.filter(l => l.url), layout: draft.layout, theme: draft.theme, pattern: draft.pattern, store: draft.store, privacy: draft.privacy, private: !!draft.private };
    if (draft.badgeModel) body.badge = draft.badgeModel;
    try { await api('me', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); alert(X('saved')); openProfile(d.id); }
    catch (e) { err.textContent = e.message; sv.disabled = false; if (/plan/.test(e.message)) openPlans(); }
  };
  paint(); sheet(X('edit'), pv, frm, err, sv);
}

// ---------- conditions et FAQ
const LEGAL = {
 fr: [['Conditions d’utilisation', ['Le service est une communauté, un espace de messagerie et une boutique de profils. En vous connectant avec Telegram, vous acceptez ces conditions.', 'Vous êtes responsable de ce que vous publiez. Sont interdits : arnaques, contenus illégaux, sexuels, haineux ou violents, usurpation d’identité, spam, atteintes aux droits d’autrui.', 'Les vendeurs sont indépendants : le site n’est pas partie aux ventes entre membres et ne garantit pas les produits. Vérifiez toujours le vendeur avant de payer.', 'L’administration peut supprimer un contenu, suspendre ou bannir un compte qui ne respecte pas ces règles.', 'Les messages à vue unique sont une commodité, pas une garantie : le destinataire peut toujours photographier son écran. N’envoyez rien de sensible.']],
  ['Confidentialité', ['Nous conservons : votre identifiant Telegram, nom, photo, profil, publications, stories, messages et statistiques d’usage.', 'Votre identifiant Telegram n’est jamais montré aux autres membres. Les messages privés ne sont lisibles que par les deux participants et l’administration technique du serveur.', 'Aucune donnée n’est vendue. Vous pouvez télécharger vos données et supprimer votre compte à tout moment (Mon compte).', 'Les fichiers à vue unique sont effacés du serveur après ouverture dans une conversation privée.']],
  ['Paiement et remboursement', ['Les plans coûtent 5 €, 15 € ou 20,5 € pour 30 jours. Le paiement est unique : aucun renouvellement automatique.', 'Le paiement par étoiles Telegram est traité par Telegram, qui délivre un reçu. Le montant en étoiles est une équivalence approximative.', 'Si une fonction décrite dans votre plan ne fonctionne pas, vous pouvez demander un remboursement dans les 7 jours suivant l’achat via le support.', 'À l’expiration, vos publications restent enregistrées mais le plan gratuit s’applique : vous ne pouvez plus en ajouter.']],
  ['Règles pour les vendeurs', ['Décrivez honnêtement le produit et le prix. Le lien d’achat doit mener à une page https valide.', 'Pas de produits interdits (armes, drogues, contrefaçons, faux documents, contenu pour adultes).', 'Un vendeur signalé plusieurs fois peut être suspendu. La certification est accordée sur demande et examen par l’administration.']]],
 en: [['Terms of use', ['The service is a community, a messaging space and a shop of profiles. By signing in with Telegram you accept these terms.', 'You are responsible for what you post. Forbidden: scams, illegal, sexual, hateful or violent content, impersonation, spam, infringing others’ rights.', 'Sellers are independent: the site is not a party to sales between members and does not guarantee products. Always check the seller before paying.', 'The administration may remove content and suspend or ban accounts that break these rules.', 'View-once messages are a convenience, not a guarantee: the recipient can still photograph their screen. Never send anything sensitive.']],
  ['Privacy', ['We keep: your Telegram ID, name, photo, profile, posts, stories, messages and usage statistics.', 'Your Telegram ID is never shown to other members. Private messages are readable only by the two participants and the server administrator.', 'Nothing is sold. You can download your data and delete your account at any time (My account).', 'View-once files are erased from the server after being opened in a private chat.']],
  ['Payment and refunds', ['Plans cost €5, €15 or €20.5 for 30 days. Payment is one-off: no automatic renewal.', 'Telegram Stars payments are handled by Telegram, which issues a receipt. The Stars amount is an approximate equivalent.', 'If a feature listed in your plan does not work, you can ask for a refund within 7 days of purchase through support.', 'When a plan expires your posts stay saved but the free plan applies: you cannot add new ones.']],
  ['Seller rules', ['Describe the product and price honestly. The buy link must lead to a valid https page.', 'No prohibited goods (weapons, drugs, counterfeits, fake documents, adult content).', 'A seller reported several times may be suspended. Certification is granted on request after review.']]]
};
const FAQ = {
 fr: [['Comment acheter ?', 'Appuyez sur Acheter sur la publication : vous allez sur la page du vendeur. Vérifiez le vendeur avant de payer.'], ['Comment rejoindre la communauté ?', 'Menu, Communauté, ID Telegram puis le code reçu du bot. Depuis le bot, la connexion est automatique.'],
  ['Comment vendre mes produits ?', 'Menu, Commencer à vendre : choisissez un plan, créez votre profil, publiez vos produits avec photos, prix et lien d’achat.'], ['Que contiennent les plans ?', 'Plus 5 €, Pro 15 €, Business 20,5 € par mois. Détails et aperçus dans Commencer à vendre.'],
  ['Comment payer ?', 'Avec les étoiles Telegram depuis le bot, ou par un autre moyen en contactant l’administration. Pas de renouvellement automatique.'], ['Comment obtenir la certification ?', 'Menu, Mon compte, Demander la certification. L’administration examine votre demande.'],
  ['Comment gagner des niveaux ?', 'En discutant, publiant, recevant des j’aime et en invitant des amis avec votre lien.'], ['Comment envoyer une photo à vue unique ?', 'Dans la messagerie, choisissez une photo : activez Vue unique avant d’envoyer.'],
  ['Comment supprimer un message ?', 'Touchez un de vos messages puis Supprimer. Tout le monde voit qui l’a supprimé.'], ['Comment supprimer mon compte ?', 'Menu, Mon compte, Supprimer mon compte. Vous pouvez aussi télécharger vos données avant.']],
 en: [['How do I buy?', 'Tap Buy on a post: you go to the seller’s page. Check the seller before paying.'], ['How do I join the community?', 'Menu, Community, your Telegram ID then the code from the bot. From the bot you are signed in automatically.'],
  ['How do I sell my products?', 'Menu, Start selling: pick a plan, build your profile, post products with photos, price and buy link.'], ['What do the plans include?', 'Plus €5, Pro €15, Business €20.5 per month. Details and previews in Start selling.'],
  ['How do I pay?', 'With Telegram Stars from the bot, or another method by contacting the administration. No automatic renewal.'], ['How do I get certified?', 'Menu, My account, Request certification. The administration reviews your request.'],
  ['How do I level up?', 'By chatting, posting, receiving likes and inviting friends with your link.'], ['How do I send a view-once photo?', 'In messaging pick a photo: switch on View once before sending.'],
  ['How do I delete a message?', 'Tap one of your messages then Delete. Everyone sees who deleted it.'], ['How do I delete my account?', 'Menu, My account, Delete my account. You can download your data first.']]
};
function openLegal() {
  const L = LEGAL[lang] || LEGAL.en, box = el('div', 'legal');
  for (const [h, ps] of L) { box.append(el('h3', '', h)); for (const x of ps) box.append(el('p', '', x)); }
  const n = el('p', 'st', 'Modèle de texte : à faire relire par un juriste avant usage commercial.'); n.style.opacity = '.6'; n.style.marginTop = '14px';
  sheet(X('legal'), box, n);
}
function openFaq() {
  sheet(t.faq, ...(FAQ[lang] || FAQ.en).map(([q, a]) => { const d = el('details'); d.append(el('summary', '', q), el('p', '', a)); return d; }));
}
