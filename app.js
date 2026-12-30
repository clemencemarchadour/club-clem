/* Le Club Clem · app */
const SB_URL = 'https://rqlvodbmlctxgjtrlehe.supabase.co';
const SB_KEY = 'sb_publishable_tYvlB9impvgQ_4zdGYX2-w_kwhMPA_x';
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = {
  guides: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Z"/><path d="M12 6.5v13"/></svg>',
  journee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  table: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M9 21h6M12 7c0-2 1.5-3 3-3M8 8c0-1.5 1-2.5 2-3"/></svg>',
  bouger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 16.5h19v1.5a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1Z"/><path d="M2.5 16.5V9.5l4-1 2 2.5 5 2.5 6 1.5c1 .3 2 1 2 2.5"/><path d="M9 11l1-1.5M11 12l1-1.5M13 13l1-1.5"/></svg>',
  rituel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
  journal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5Z"/><path d="M8 3.5v17"/><path d="M13.5 14.5s-2.5-1.5-2.5-3a1.2 1.2 0 0 1 2.5-.5 1.2 1.2 0 0 1 2.5.5c0 1.5-2.5 3-2.5 3Z"/></svg>'
};
const TABS = [['journee', 'Ma journée'], ['table', 'À table'], ['bouger', 'Bouger'], ['rituel', 'Mon rituel'], ['journal', 'Mon journal'], ['guides', 'Guides']];
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const SPORTS = ['Marche', 'Course', 'Vélo', 'Natation', 'Yoga', 'Pilates', 'Renfo / salle', 'Danse', 'Cours collectif', 'Autre'];
const LEVELS = { debute: ['Je débute', 30, 30], reprends: ['Je reprends', 40, 20], aise: ["Je suis à l'aise", 45, 15] };
const SLOTS = [['b', 'Petit-déj'], ['l', 'Midi'], ['s', 'En-cas'], ['d', 'Soir']];
const slotUsed = (d, k) => !!((S.plan[d] || {})[k] || eatOf(d, k).length);
const MYSLOTS = d => SLOTS.filter(([k]) => !(S.hide || []).includes(k) || (d && slotUsed(d, k)));
const hiddenAdd = d => { const h = SLOTS.filter(([k]) => (S.hide || []).includes(k) && !slotUsed(d, k)); return h.length ? `<div class="row" style="gap:8px;flex-wrap:wrap;padding-top:10px"><span class="small muted">Ajouter aujourd'hui :</span>${h.map(([k, l]) => `<button class="chip" style="padding:6px 12px" data-act="pick" data-v="${d}|${k}">+ ${l}</button>`).join('')}</div>` : ''; };
const slotChips = () => `<div class="chips" style="flex-wrap:wrap;padding-top:8px">${SLOTS.map(([k, l]) => `<button class="chip ${(S.hide || []).includes(k) ? '' : 'on'}" data-act="slotToggle" data-v="${k}">${l}</button>`).join('')}</div>`;
const MOMENTS = [['matin', 'Le matin'], ['repas', 'Avant ton plus gros repas'], ['soir', 'Au dîner'], ['coucher', 'Au coucher']];

let C = null;          // contenu
let ME = null;         // membre
let USER = null;
let S = null;          // état synchronisé
let L = null;          // état local (journal, mesures)
let ui = { tab: 'journee', sub: null, arg: null, tableSeg: 'semaine', filter: 'all', day: null, jday: null, timer: null };

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNow = () => new Date(Date.now() - 4 * 3600e3); // la journée bascule à 4 h du matin
const today = () => iso(dayNow());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const longDate = s => { const d = parse(s); return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- stockage ---------- */
const DEF_S = () => ({ favs: [], plan: {}, extra: [], checked: {}, mine: {}, taken: {}, moves: {}, acts: {}, badges: {}, water: {}, hide: [], eat: {}, por: {}, open: {}, recentF: [], favF: [], level: 'debute', own: [], updated: 0 });
const DEF_L = () => ({ journal: {}, mesures: [], showMes: true, ess: [], essT: {} });
function loadLocal() {
  try { S = Object.assign(DEF_S(), JSON.parse(localStorage.getItem('cc_s_' + USER.id) || '{}')); } catch (e) { S = DEF_S(); }
  try { L = Object.assign(DEF_L(), JSON.parse(localStorage.getItem('cc_l_' + USER.id) || '{}')); } catch (e) { L = DEF_L(); }
}
let syncT = null;
function save() {
  S.updated = Date.now();
  try { localStorage.setItem('cc_s_' + USER.id, JSON.stringify(S)); localStorage.setItem('cc_l_' + USER.id, JSON.stringify(L)); } catch (e) { }
  clearTimeout(syncT);
  syncT = setTimeout(async () => { try { await sb.from('user_state').upsert({ user_id: USER.id, data: S, updated_at: new Date().toISOString() }); } catch (e) { } }, 1500);
}
async function pullRemote() {
  try {
    const { data } = await sb.from('user_state').select('data').eq('user_id', USER.id).maybeSingle();
    if (data && data.data && (data.data.updated || 0) > (S.updated || 0)) S = Object.assign(DEF_S(), data.data);
  } catch (e) { }
}

/* ---------- utilitaires UI ---------- */
function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800); }
function go(tab, sub = null, arg = null) { if (ui.sub === 'note' && document.getElementById('nt')) noteKeep(); stopTimer(); if (tab !== 'journee') ui.jd = null; ui.tab = tab; ui.sub = sub; ui.arg = arg; render(); window.scrollTo(0, 0); }
function sheet(html, onmount) {
  const el = document.createElement('div'); el.className = 'sheet';
  el.innerHTML = `<div class="in"><div class="wrapi">${html}</div></div>`;
  el.addEventListener('click', e => { if (e.target === el) el.remove(); });
  document.body.appendChild(el); if (onmount) onmount(el); return el;
}
const R = id => C.recipes.find(r => r.id === id) || S.own.find(r => r.id === id);
const P = id => C.produits.find(p => p.id === id);
const back = (label, tab, sub = null, arg = null) => `<button class="back" data-go="${tab}|${sub || ''}|${arg || ''}">‹ ${esc(label)}</button>`;

function nav() {
  return `<nav class="tabs">${TABS.map(([k, l]) => `<button class="${ui.tab === k ? 'on' : ''}" data-go="${k}||">${ICON[k]}<span>${l}</span></button>`).join('')}</nav>`;
}

/* ---------- connexion ---------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if (!isStandalone() && document.getElementById('skip')) installView(); });
const UA = navigator.userAgent;
const IS_IOS = /iphone|ipad|ipod/i.test(UA), IN_APP = /Instagram|FBAN|FBAV|FB_IAB|Snapchat|TikTok|musical_ly|Line\//i.test(UA), IOS_CHROME = /CriOS|FxiOS|EdgiOS/i.test(UA);
const SHARE_ICO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8"/></svg>';
function installSteps() {
  const st = (n, t) => `<div class="row" style="align-items:flex-start;gap:12px;padding:12px 0;border-bottom:1px solid var(--filet)"><span style="width:28px;height:28px;border-radius:50%;background:var(--brun);color:var(--ivoire);display:flex;align-items:center;justify-content:center;font-size:14px;flex:none">${n}</span><div style="padding-top:3px">${t}</div></div>`;
  if (IN_APP) return st(1, `Tu es dans le navigateur d'Instagram (ou d'une autre app) : il ne permet pas d'installer le Club. Appuie sur les <b>trois petits points ⋯</b> en haut à droite, puis sur <b>Ouvrir dans ${IS_IOS ? 'Safari' : 'le navigateur'}</b>.`) + st(2, `Une fois la page ouverte, suis les étapes qui s'afficheront.`);
  if (IS_IOS && IOS_CHROME) return st(1, `Appuie sur l'icône <b>Partager</b> ${SHARE_ICO}, en haut à droite à côté de l'adresse.`) + st(2, `Choisis <b>Sur l'écran d'accueil</b> (fais défiler si besoin), puis <b>Ajouter</b>.`) + st(3, `Ferme ton navigateur et ouvre l'icône <b>Club Clem</b> qui vient d'apparaître sur ton écran d'accueil.`);
  if (IS_IOS) return st(1, `Appuie sur l'icône <b>Partager</b> ${SHARE_ICO}, en bas de l'écran (sur certains iPhone, elle est dans le menu <b>⋯</b>).`) + st(2, `Fais défiler et choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b> en haut à droite.`) + st(3, `Ferme ton navigateur et ouvre l'icône <b>Club Clem</b> qui vient d'apparaître sur ton écran d'accueil.`);
  if (deferredPrompt) return `<button class="btn full mt" id="inst">Installer le Club sur mon téléphone</button>` + st(2, `Ouvre ensuite l'icône <b>Club Clem</b> sur ton écran d'accueil.`);
  return st(1, `Ouvre le menu <b>⋮</b> de ton navigateur, en haut à droite.`) + st(2, `Choisis <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>.`) + st(3, `Ouvre l'icône <b>Club Clem</b> qui vient d'apparaître sur ton écran d'accueil.`);
}
function installView() {
  document.body.classList.add('nonav');
  app.innerHTML = `<div class="wrap" style="padding-top:calc(48px + env(safe-area-inset-top))">
    <div class="head"><span class="lab">Le Club</span><div class="clem">Clem</div><div class="sub">pour celles qui m'ont fait confiance</div></div>
    <div class="card mt2"><span class="lab">Étape 1 sur 2</span><h3 class="mt">D'abord, installe le Club sur ton téléphone</h3>
    <p class="small muted">C'est gratuit et ça prend 10 secondes. Le Club s'ouvrira ensuite comme une vraie app, depuis ton écran d'accueil.</p>
    ${installSteps()}</div>
    <div class="card"><span class="lab">Étape 2 sur 2</span><p style="margin:8px 0 0">Dans l'app installée, entre l'adresse e-mail de tes commandes : tu recevras ton code de connexion.</p></div>
    <p class="center mt"><button class="link small" id="skip">Je préfère continuer sans installer</button></p></div>`;
  $('#skip').onclick = () => loginView('email', localStorage.getItem('cc_email') || '', true);
  const ib = $('#inst'); if (ib) ib.onclick = async () => { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; installView(); };
}
function loginView(step = 'email', email = '', forced = false) {
  if (step === 'email' && !forced && !isStandalone() && !sessionStorage.getItem('cc_skip')) { installView(); return; }
  if (forced) sessionStorage.setItem('cc_skip', '1');
  document.body.classList.add('nonav');
  app.innerHTML = `<div class="wrap" style="padding-top:calc(60px + env(safe-area-inset-top))">
    <div class="head"><span class="lab">Le Club</span><div class="clem">Clem</div><div class="sub">pour celles qui m'ont fait confiance</div></div>
    <div class="card mt2">
    ${step === 'email' ? `
      <h3>${isStandalone() ? 'Bienvenue dans le Club' : 'Bienvenue'}</h3>
      <p class="muted small">Entre l'adresse e-mail que tu utilises pour tes commandes chez Clem. Tu vas recevoir un code de connexion par e-mail.</p>
      <input id="em" type="email" autocomplete="email" inputmode="email" placeholder="ton@email.fr" value="${esc(email)}">
      <button class="btn full mt" id="send">Recevoir mon code</button>`
      : `
      <h3>Ton code</h3>
      <p class="muted small">Un e-mail vient d'être envoyé à <b>${esc(email)}</b> (pense à regarder dans tes spams).</p>
      <p class="small">Entre ci-dessous le code qu'il contient, en entier.</p>
      <input id="code" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="200" placeholder="Ton code">
      <button class="btn full mt" id="verify">Entrer dans le Club</button>
      <details class="mt"><summary class="small" style="cursor:pointer;color:var(--txt2);text-decoration:underline">Je n'ai pas reçu de code</summary>
      <div class="small" style="margin-top:8px;line-height:1.5">Le code arrive en général en moins d'une minute, de la part de <b>Le Club Clem</b> (leclubclem@gmail.com).<br>• Regarde dans tes <b>courriers indésirables</b> ou <b>spams</b>, et dans l'onglet <b>Autres</b> si tu es sur Hotmail ou Outlook.<br>• Ajoute leclubclem@gmail.com à tes contacts, puis redemande un code.<br>• Toujours rien ? Écris-moi sur Instagram, <b>@clemence.marchadour</b>, je t'aide.</div>
      <button class="btn ghost full mt" id="resend" disabled>Renvoyer un code</button></details>
      <p class="center mt"><button class="link" id="again">Changer d'adresse</button></p>`}
      <p class="small" id="err" style="color:#9b2c2c"></p>
    </div>
  </div>`;
  if (step === 'email') {
    $('#send').onclick = async () => {
      const em = $('#em').value.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(em)) { $('#err').textContent = "Cette adresse ne semble pas valide."; return; }
      $('#send').disabled = true; $('#send').textContent = 'Envoi…';
      const { error } = await sb.auth.signInWithOtp({ email: em, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      if (error && (error.status === 403 || /réservé|reserve/i.test(error.message || ''))) { $('#send').disabled = false; $('#send').textContent = 'Recevoir mon code'; $('#err').innerHTML = "Cet espace est réservé à mes clientes. Si tu as déjà commandé chez moi, essaie avec l'adresse utilisée pour tes commandes.<br><br><span style='color:var(--brun)'>Pas encore cliente ? Ta première commande t'ouvre les portes du Club.</span><a class='btn full mt' href='https://shop.sellingathome.com/clemencemarchadour/products' target='_blank'>Découvrir la boutique</a>"; return; }
      if (error) { $('#send').disabled = false; $('#send').textContent = 'Recevoir mon code'; $('#err').textContent = /rate|limit|seconds/i.test(error.message) ? "Trop de demandes d'un coup. Réessaie dans quelques minutes." : "L'envoi n'a pas marché : " + error.message; return; }
      localStorage.setItem('cc_email', em); loginView('code', em);
    };
  } else {
    $('#again').onclick = () => loginView('email', email, true);
    let wait = 60; const rb = $('#resend');
    const tickR = setInterval(() => { if (!document.body.contains(rb)) { clearInterval(tickR); return; } wait--; rb.textContent = wait > 0 ? `Renvoyer un code (${wait} s)` : 'Renvoyer un code'; rb.disabled = wait > 0; if (wait <= 0) clearInterval(tickR); }, 1000);
    rb.onclick = async () => { rb.disabled = true; const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } }); if (error) { $('#err').textContent = /rate|limit|seconds/i.test(error.message) ? "Patiente encore un peu avant de redemander un code." : "L'envoi n'a pas marché : " + error.message; rb.disabled = false; return; } toast('Nouveau code envoyé'); loginView('code', email); };
    $('#verify').onclick = async () => {
      const raw = $('#code').value.trim();
      let res;
      const m = raw.match(/[?&]token=([^&\s]+)/);
      if (m) {
        const ty = (raw.match(/[?&]type=([a-z_]+)/) || [])[1] || 'magiclink';
        $('#verify').disabled = true;
        res = await sb.auth.verifyOtp({ token_hash: decodeURIComponent(m[1]), type: ty === 'signup' ? 'signup' : ty === 'invite' ? 'invite' : 'magiclink' });
      } else {
        const token = raw.replace(/\D/g, '');
        if (token.length < 6) { $('#err').textContent = 'Le code semble incomplet : recopie-le en entier.'; return; }
        $('#verify').disabled = true;
        res = await sb.auth.verifyOtp({ email, token, type: 'email' });
      }
      const { error } = res;
      if (error) { $('#verify').disabled = false; $('#err').textContent = 'Ce code ne fonctionne pas ou a expiré. Redemande un code.'; return; }
      boot();
    };
  }
}
function isStandalone() { return window.navigator.standalone || matchMedia('(display-mode: standalone)').matches; }
function installHint() {
  if (isStandalone()) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<div class="card"><span class="lab">Installe le Club sur ton téléphone</span>
  ${ios ? `<ol class="steps small"><li>Ouvre cette page dans <b>Safari</b>.</li><li>Appuie sur l'icône <b>Partager</b> (le carré avec une flèche vers le haut).</li><li>Choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.</li></ol>`
      : `<p class="small muted">Dans Chrome, ouvre le menu ⋮ puis choisis <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>.</p>`}</div>`;
}
function gateView() {
  document.body.classList.add('nonav');
  app.innerHTML = `<div class="wrap" style="padding-top:calc(60px + env(safe-area-inset-top))">
  <div class="head"><span class="lab">Le Club</span><div class="clem">Clem</div></div>
  <div class="card mt2 center"><h3>Cet espace est réservé à mes clientes</h3>
  <p class="muted">Je ne retrouve pas ton adresse dans ma liste. Si tu as déjà commandé chez moi, c'est peut-être une autre adresse : essaie avec celle de tes commandes.</p>
  <a class="btn full mt" href="${C ? C.shop : 'https://shop.sellingathome.com/clemencemarchadour/products'}" target="_blank">Découvrir la boutique</a>
  <p class="mt"><button class="link" id="out">Essayer une autre adresse</button></p></div></div>`;
  $('#out').onclick = async () => { await sb.auth.signOut(); loginView(); };
}

/* ---------- démarrage ---------- */
async function decryptContent(k) {
  const buf = await (await fetch('content.bin', { cache: 'no-cache' })).arrayBuffer();
  const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)), 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, key, new Uint8Array(buf, 12));
  return JSON.parse(new TextDecoder().decode(plain));
}
async function boot() {
  app.innerHTML = '<div class="wrap center" style="padding-top:30vh"><div class="lab">Le Club</div><div class="serif" style="font-size:40px">Clem</div></div>';
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { loginView('email', localStorage.getItem('cc_email') || ''); return; }
  USER = session.user;
  let k = localStorage.getItem('cc_k');
  try {
    const { data, error } = await sb.from('app_keys').select('k').eq('id', 1).maybeSingle();
    if (data && data.k) { k = data.k; localStorage.setItem('cc_k', k); }
    else if (!error) { localStorage.removeItem('cc_k'); gateView(); return; }
  } catch (e) { }
  if (!k) { gateView(); return; }
  try { C = await decryptContent(k); if (!C.foods.some(f => f[0] === 'Cannoli italien')) C.foods.push(['Cannoli italien', 360, 8, 35, 21, 100, 'cannolo', 1]); C.recipes.forEach(r => { if (/n_galette_filo/.test(r.img || '')) r.added = '2026-12-29'; }); C.recipes = C.recipes.filter(r => !r.added || r.added <= today()); } catch (e) { app.innerHTML = '<div class="wrap"><div class="card">Impossible de charger le Club. Vérifie ta connexion et réessaie.</div></div>'; return; }
  try { const { data } = await sb.from('members').select('prenom,role').maybeSingle(); ME = data || {}; } catch (e) { ME = {}; }
  try { sb.rpc('member_count').then(({ data }) => { if (typeof data === 'number' && data !== MEMBERS) { MEMBERS = data; if (ui.tab === 'journee' && !document.querySelector('.sheet, .bmodal')) render(); } }).catch(() => { }); } catch (e) { }
  loadLocal(); await pullRemote();
  document.body.classList.remove('nonav');
  render();
}
sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { C = null; loginView(); } });

/* ---------- rendu ---------- */
function render() {
  // Jour actif = jour où la cliente ouvre l'app (validé par Clem)
  if (typeof S === 'object' && S && !(S.open || {})[today()]) { (S.open = S.open || {})[today()] = 1; save(); }
  const v = { journee: vJournee, table: vTable, bouger: vBouger, rituel: vRituel, journal: vJournal, guides: vGuidesTab, profil: vProfil }[ui.tab];
  const full = ui.sub === 'seance';
  app.innerHTML = `<div class="wrap">${v()}</div>${full ? '' : nav()}`;
  document.body.classList.toggle('nonav', full);
  bind();
  setTimeout(checkBadges, 400);
}
function bind() {
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = e => { e.stopPropagation(); const [t, s, a] = b.dataset.go.split('|'); go(t, s || null, a || null); });
  app.querySelectorAll('[data-act]').forEach(b => b.onclick = e => { e.stopPropagation(); ACT[b.dataset.act](b.dataset.v, b); });
}
const prenom = () => (S.prenom || (ME && ME.prenom) || '').trim();
const avatarInner = () => S.photo ? `<img src="${S.photo}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">` : esc((prenom() || 'C').charAt(0).toUpperCase());
let MEMBERS = 0;
function headBlock() {
  return `<div class="top"><span style="width:40px"></span><div class="head"><span class="lab">Le Club</span><div class="clem">Clem</div><div class="sub">pour celles qui m'ont fait confiance</div>${ui.tab === 'journee' && MEMBERS >= 100 ? `<div class="small" style="margin-top:6px;color:var(--brun);font-weight:500">🤎 ${MEMBERS.toLocaleString('fr-FR')} membres dans le Club</div>` : ''}</div><button class="avatar" data-go="profil||" style="padding:0;overflow:hidden">${avatarInner()}</button></div>`;
}

/* ---------- badges ---------- */
const BADGES = [
  [1, 'Premier pas', "Tu as fait le premier pas, et c'est souvent le plus dur. Je suis fière de toi.", 1, '1', 'jour'],
  [2, "C'est parti", "Deux jours où tu t'es choisie. On continue ensemble.", 1, '2', 'jours'],
  [3, 'Trois jours pour toi', 'Trois jours rien que pour toi. Tu mérites ce temps-là.', 1, '3', 'jours'],
  [4, 'Tu prends le pli', 'Ton corps commence à reconnaître ce nouveau rythme. Garde le cap, en douceur.', 1, '4', 'jours'],
  [5, 'Cinq jours, bravo', "Pas besoin d'être parfaite, juste présente. Et tu l'es.", 1, '5', 'jours'],
  [6, 'Presque une semaine', "Encore un jour et tu boucles ta première semaine. Je t'attends demain.", 1, '6', 'jours'],
  [7, 'Ta première semaine', "Une semaine entière à prendre soin de toi. Savoure, tu l'as méritée.", 1, '7', 'jours'],
  [14, 'Deux semaines', 'Ce qui te demandait un effort devient peu à peu naturel.', 2, '14', 'jours'],
  [21, 'Ton habitude est ancrée', 'Vingt et un jours de petits gestes. Ils font maintenant partie de toi.', 2, '21', 'jours'],
  [30, 'Ton premier mois', 'Regarde le chemin parcouru, et sois fière de chaque pas.', 2, '1', 'mois'],
  [60, 'Deux mois', "Tu n'as plus besoin de te motiver : c'est devenu ton rythme.", 3, '2', 'mois'],
  [90, 'Un rituel complet', "Trois mois de constance. C'est là que tout s'installe vraiment.", 3, '3', 'mois'],
  [120, 'Quatre mois', "Ce n'est plus un essai, c'est ta nouvelle façon de prendre soin de toi.", 3, '4', 'mois'],
  [150, 'Cinq mois', "Des petits gestes répétés, encore et encore. C'est comme ça que les grandes choses se construisent.", 3, '5', 'mois'],
  [180, 'Six mois', "Tu as construit quelque chose de solide, et ça, personne ne te l'enlève.", 3, '6', 'mois'],
  [210, 'Sept mois', 'Prends une seconde aujourd’hui pour te remercier, toi.', 3, '7', 'mois'],
  [240, 'Huit mois', "Même les jours plus calmes, tu es restée. C'est ça, la vraie constance.", 3, '8', 'mois'],
  [270, 'Neuf mois', "Tu n'as rien lâché, et tu peux en être fière.", 3, '9', 'mois'],
  [300, 'Dix mois', 'Ce que tu as construit t’appartient. Continue à te choisir.', 3, '10', 'mois'],
  [330, 'Onze mois', 'Ta première année est toute proche. Je suis là, jusqu’au bout.', 3, '11', 'mois'],
  [365, 'Un an', "Merci de ta confiance, du fond du cœur. Ce chemin, c'est toi qui l'as tracé. 🤎", 3, '1', 'an']];
function activeDays() {
  const ks = new Set([...Object.keys(S.open || {}), ...Object.keys(S.taken || {}), ...Object.keys(S.moves || {}), ...Object.keys(S.plan || {}), ...Object.keys(S.water || {}), ...Object.keys(L.journal || {}), ...Object.keys(L.essT || {})]);
  let n = 0;
  ks.forEach(x => { if (x > today()) return; if ((S.open || {})[x] || (S.taken[x] && Object.values(S.taken[x]).some(Boolean)) || ((L.essT || {})[x] && Object.values(L.essT[x]).some(Boolean)) || S.moves[x] || dayHas(x) || (S.water && S.water[x]) || (L.journal[x] && Object.keys(L.journal[x]).length)) n++; });
  return n;
}
const medal = (b, cls = '') => `<div class="med t${b[3]} ${cls}"><b>${b[4]}</b><span>${b[5]}</span></div>`;
let badgeShown = false;
function motDuJour() {
  const t = today(), d = dayNow(), md = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return FETES_MOTS[t] || (C.special && C.special[md]) || C.mots[((diffDays('2026-11-09', t) % C.mots.length) + C.mots.length) % C.mots.length];
}
function showMot(after) {
  if (!document.querySelector('.bmodal') && ((today() === '2027-01-01' && !(S.bsdSeen || {}).anPop) || /an_pop=1/.test(location.search))) return showAnPop(() => showMot(after));
  if (!document.querySelector('.bmodal') && ((RESET_POP_ON && today() === '2026-12-31' && new Date().getHours() >= 8 && !(S.bsdSeen || {}).nyePop) || /nye_pop=1/.test(location.search))) return showNyePop(() => showMot(after));
  if (!document.querySelector('.bmodal') && ((RESET_POP_ON && today() >= '2026-12-26' && today() <= '2027-01-04' && !(today() === '2026-12-31' && new Date().getHours() >= 8) && today() !== '2027-01-01' && !(S.bsdSeen || {}).resetPop2) || /reset_pop=1/.test(location.search))) return showResetPop(() => showMot(after));
  if (L.motSeen === today() || document.querySelector('.bmodal')) return after && after();
  L.motSeen = today(); save();
  const ph = bsdPhase();
  if (ph && (S.bsdSeen || {})[ph] !== 1) return showBsd(ph, after);
  if (bsdWe() && !(S.bsdSeen || {}).fin && finList().length) return showFin(finList(), after);
  const nw = C.recipes.filter(r => r.added === today());
  if (nw.length) return showNew(nw, after);
  const h = new Date().getHours(), p = prenom();
  const hi = (h < 12 ? 'Bonjour' : h < 18 ? 'Bel après-midi' : 'Bonsoir') + (p ? ' ' + p : '');
  const o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox"><span class="lab" style="color:var(--sauge-f)">Le mot de Clem</span>
  <h2 class="serif" style="font-size:28px;margin:14px 0 0">${esc(hi)}</h2><p class="bmot">« ${esc(motDuJour())} »</p><p class="lab" style="margin:10px 0 24px">Clem 🤎</p>
  <button class="btn full" id="bok">Merci Clem</button></div>`;
  document.body.appendChild(o);
  o.querySelector('#bok').onclick = () => { o.remove(); if (after) after(); };
}
const newWhat = nw => { const k = { plat: ['un nouveau plat', 'nouveaux plats'], dessert: ['un nouveau dessert', 'nouveaux desserts'], encas: ['un nouvel en-cas', 'nouveaux en-cas'], pdj: ['un nouveau petit-déj', 'nouveaux petits-déj'] }; const c = {}; nw.forEach(r => { const t = k[r.cat] ? r.cat : r.type === 'pdj' ? 'pdj' : 'plat'; c[t] = (c[t] || 0) + 1; }); const parts = Object.entries(c).map(([t, n]) => n > 1 ? n + ' ' + k[t][1] : k[t][0]); const s = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' et ' + parts[parts.length - 1] : parts[0]; return s.charAt(0).toUpperCase() + s.slice(1); };
function showNew(nw, after) {
  const p = prenom(), o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox" style="padding:0;overflow:hidden">${nw[0].img ? `<img src="${nw[0].img}" alt="" style="width:100%;height:170px;object-fit:cover;display:block">` : ''}
  <div style="padding:22px 22px 24px"><span class="lab" style="color:var(--or)">Nouveau cette semaine</span>
  <h2 class="serif" style="font-size:27px;line-height:1.15;margin:12px 0 0">${p ? esc(p) + ', de' : 'De'} nouvelles recettes sont dispo !</h2>
  <p class="muted" style="margin:12px 0 0;line-height:1.5">${newWhat(nw)} t'attend${nw.length > 1 ? 'ent' : ''} dans À table. Bon appétit 🤎</p>
  <button class="btn full" style="margin-top:20px" id="bgo">Je découvre</button>
  <button class="link" style="margin-top:14px" id="bok">Plus tard</button></div></div>`;
  document.body.appendChild(o);
  o.querySelector('#bok').onclick = () => { o.remove(); if (after) after(); };
  o.querySelector('#bgo').onclick = () => { o.remove(); ui.tableSeg = 'recettes'; ui.filter = 'new'; go('table'); };
}
const RESET_POP_ON = true; // go de Clem le 28/12
function showResetPop(after) {
  S.bsdSeen = S.bsdSeen || {}; S.bsdSeen.resetPop2 = 1; save();
  const p = prenom(), o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox" style="padding:0;overflow:hidden"><div><span style="display:block;background:var(--lin);color:var(--brun);font-size:11px;letter-spacing:.12em;text-transform:uppercase;text-align:center;padding:7px 10px">Avant les compléments Belles Sœurs</span><img src="img/ban/temoignage-avant.jpg" alt="Mon ventre avant" style="width:100%;aspect-ratio:2;object-fit:cover;display:block"><span style="display:block;background:var(--lin);color:var(--brun);font-size:11px;letter-spacing:.12em;text-transform:uppercase;text-align:center;padding:7px 10px">Le 26/12 au matin</span><img src="img/ban/temoignage-apres.jpg" alt="Mon ventre le 26/12" style="width:100%;aspect-ratio:2;object-fit:cover;display:block"></div>
  <div style="padding:20px 22px 22px"><span class="lab" style="color:var(--or)">January reset · jusqu'au 4 janvier</span>
  <h2 class="serif" style="font-size:24px;line-height:1.15;margin:10px 0 0">${p ? esc(p) + ', voici' : 'Voici'} mon ventre, avant et après</h2>
  <p class="muted" style="margin:10px 0 0;line-height:1.5">Mon duo du quotidien : <b style="color:var(--brun)">Body Boost et <span style="white-space:nowrap">Anti-Sucres</span></b>. C'est exactement le rituel <span style="white-space:nowrap">Carbs & Fat Control</span>, en ce moment <span style="white-space:nowrap">jusqu'à -30\u00a0%</span>.</p>
  <a class="btn full" style="margin-top:18px" id="bgo" href="${RESET_URL.reg || C.shop}" target="_blank" rel="noopener">Je découvre le rituel</a>
  <a class="link" style="display:block;text-align:center;margin-top:12px" id="ball" href="${C.shop}" target="_blank" rel="noopener">Voir toutes les offres</a>
  <button class="link" style="margin-top:10px" id="bok">Plus tard</button></div></div>`;
  document.body.appendChild(o);
  o.querySelector('#bok').onclick = () => { o.remove(); if (after) after(); };
  ['#bgo', '#ball'].forEach(id => o.querySelector(id).addEventListener('click', () => { o.remove(); if (after) after(); }));
}
function showFin(list, after) {
  S.bsdSeen = S.bsdSeen || {}; S.bsdSeen.fin = 1; save();
  const p = prenom(), n = list.length, f = list[0];
  const titre = n > 1 ? `${p ? esc(p) + ', tes' : 'Tes'} boîtes arrivent bientôt au bout` : `${p ? esc(p) + ', ta' : 'Ta'} boîte de ${esc(f.name)} arrive bientôt au bout`;
  const o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox" style="padding:0;overflow:hidden"><img src="img/ban/v4.jpg" alt="" style="width:100%;height:150px;object-fit:cover;object-position:50% 56%;display:block">
  <div style="padding:22px 22px 24px"><span class="lab" style="color:var(--or)">Mon rituel · Spécial week-end</span>
  <h2 class="serif" style="font-size:25px;line-height:1.15;margin:12px 0 0">${titre}</h2>
  <div style="margin:12px 0 0">${list.map(x => `<div class="row between small" style="padding:4px 0"><span>${esc(x.name)}</span><b style="color:var(--or)">${stockLeft(x.id) > 0 ? 'vers le ' + dateCourte(stockEnd(x.id)) : 'terminée'}</b></div>`).join('')}</div>
  <p class="muted" style="margin:12px 0 0;line-height:1.5">Pour ne pas couper ton élan, c'est le bon moment pour passer au rituel de 3 mois : ton mois de Collagène Liquide est <b style="color:var(--brun)">OFFERT</b> dès ${BSD_MIN} d'achat (valeur 79 €), jusqu'au 2 décembre.</p>
  <a class="btn full" style="margin-top:20px" id="bgo" href="${C.shop}" target="_blank" rel="noopener">Je renouvelle mon rituel</a>
  <button class="link" style="margin-top:14px" id="bok">Plus tard</button></div></div>`;
  document.body.appendChild(o);
  o.querySelector('#bok').onclick = () => { o.remove(); if (after) after(); };
  o.querySelector('#bgo').addEventListener('click', () => { o.remove(); if (after) after(); });
}
function showBsd(ph, after) {
  S.bsdSeen = S.bsdSeen || {}; S.bsdSeen[ph] = 1; save();
  const av = ph === 'avant', p = prenom();
  const o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox" style="padding:0;overflow:hidden"><img src="img/ban/v4.jpg" alt="" style="width:100%;height:170px;object-fit:cover;object-position:50% 56%;display:block">
  <div style="padding:22px 22px 24px"><span class="lab" style="color:var(--or);white-space:nowrap;font-size:min(11px,2.85vw);letter-spacing:.1em">${av ? `Belles Sœurs Days · ${bsdQ().des}` : "Belles Sœurs Days · C'est parti"}</span>
  <h2 class="serif" style="font-size:27px;line-height:1.15;margin:12px 0 0">${av ? `${p ? esc(p) + ', ton' : 'Ton'} mois de Collagène OFFERT` : `${p ? esc(p) + ', c' : 'C'}'est le moment !`}</h2>
  <p class="muted" style="margin:12px 0 0;line-height:1.5">${av ? `Parce que tu fais partie du Club, tu es la première au courant, avant tout le monde : pendant les Belles Sœurs Days, ${bsdQ().apartir}, ton mois de Collagène Liquide est offert dès ${BSD_MIN} d'achat, d'une valeur de 79 €. Dans la limite des stocks disponibles.` : `Les Belles Sœurs Days ont commencé : ton mois de Collagène Liquide est offert dès ${BSD_MIN} d'achat, d'une valeur de 79 €. Dans la limite des stocks disponibles.`}</p>
  ${av ? `<button class="btn full" style="margin-top:20px" id="bgo">Découvrir mon cadeau</button>` : `<a class="btn full" style="margin-top:20px" id="bgo" href="${C.shop}" target="_blank" rel="noopener">J'en profite</a>`}
  <button class="link" style="margin-top:14px" id="bok">Plus tard</button></div></div>`;
  document.body.appendChild(o);
  o.querySelector('#bok').onclick = () => { o.remove(); if (after) after(); };
  o.querySelector('#bgo').onclick = () => { o.remove(); if (av) go('rituel', 'fiche', 'collagene'); };
}
function checkBadges() {
  if (!S || !L || badgeShown || document.querySelector('.bmodal')) return;
  S.badges = S.badges || {};
  const n = activeDays(), news = BADGES.filter(b => n >= b[0] && !S.badges[b[0]]);
  if (!news.length) return showMot();
  if (L.motSeen !== today()) return showMot(checkBadges);
  news.forEach(b => S.badges[b[0]] = today()); save();
  const b = news[news.length - 1], nx = BADGES.find(x => x[0] > b[0]);
  badgeShown = true;
  const o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox"><span class="lab" style="color:var(--sauge-f)">Nouveau badge</span><div class="bd big">${medal(b)}</div>
  <h2 class="serif" style="font-size:30px;margin:22px 0 0">${esc(b[1])}</h2><p class="muted" style="margin:12px 0 24px">Bravo, tu viens de débloquer un nouveau badge 🤎</p>
  <button class="btn full" id="bok">Merci</button>${nx ? `<p class="small muted" style="margin-top:14px">Prochain badge à ton ${nx[0] < 30 ? nx[0] + 'e jour actif' : nx[0] === 30 ? '1er mois' : nx[4] + (nx[5] === 'an' ? ' an' : ' mois')}</p>` : ''}</div>`;
  document.body.appendChild(o);
  o.querySelector('#bok').onclick = () => { o.remove(); badgeShown = false; };
}
const lastBadge = () => { const g = S.badges || {}; return BADGES.filter(b => g[b[0]]).pop(); };
const nextBadge = () => { const g = S.badges || {}; return BADGES.find(b => !g[b[0]]); };
const mini = (b, sz, off) => `<div class="med t${b[3]} ${off ? 'off' : ''}" style="width:${sz}px;height:${sz}px;flex:none"><b style="font-size:${Math.round(sz * .38)}px">${b[4]}</b><span style="font-size:${Math.max(6, Math.round(sz * .1))}px;margin-top:1px">${b[5]}</span></div>`;
function nextBadgeCard() {
  const nx = nextBadge(); if (!nx) return '';
  const n = activeDays(), left = Math.max(1, nx[0] - n), pc = Math.min(100, Math.max(4, n / nx[0] * 100));
  return `<div class="card tap" data-go="profil||"><div class="row between"><span class="lab">Mon prochain badge</span><span class="small muted">${n} / ${nx[0]} jours actifs</span></div>
  <div class="row mt" style="gap:14px">${mini(nx, 52, true)}<div class="grow"><div class="serif" style="font-size:19px">Encore ${left} jour${left > 1 ? 's' : ''} actif${left > 1 ? 's' : ''}</div><div class="progress" style="margin-top:8px"><i style="width:${pc}%"></i></div></div></div></div>`;
}
function activeCard() {
  const b = lastBadge(), n = activeDays();
  return `<div class="card tap" data-go="profil||" style="margin:0"><div class="row between" style="align-items:flex-start"><span class="lab">Jours actifs</span>${b ? mini(b, 34) : ''}</div><div class="serif" style="font-size:28px;margin-top:6px">${n} jour${n > 1 ? 's' : ''}</div><div class="small muted">${b ? 'dernier badge : ' + esc(b[1]) : 'ton premier badge t’attend'}</div></div>`;
}
function badgesBlock() {
  const got = S.badges || {}, n = BADGES.filter(b => got[b[0]]).length;
  const grp = (l, t) => `<p class="lab mt2">${l}</p><div class="bgrid">${BADGES.filter(b => b[3] === t).map(b => `<div class="bd">${medal(b, got[b[0]] ? '' : 'off')}<div class="nm">${esc(b[1])}</div></div>`).join('')}</div>`;
  return `<div class="row between mt2"><h3>Mes badges</h3><span class="small muted">${n} sur ${BADGES.length}</span></div>
  ${grp('Ta première semaine', 1)}${grp('Ton premier mois', 2)}${grp('Et ensuite', 3)}`;
}

/* ---------- Ma journée ---------- */
function streak() {
  let n = 0, d = today();
  const active = x => (S.taken[x] && Object.values(S.taken[x]).some(Boolean)) || S.moves[x] || L.journal[x];
  if (!active(d)) d = addDays(d, -1);
  while (active(d)) { n++; d = addDays(d, -1); }
  return n;
}
const JD = () => ui.tab === 'journee' && ui.jd && ui.jd === addDays(today(), -1) ? ui.jd : today();
function vJournee() {
  const t = JD(), d = dayNow(), yest = t !== today();
  const md = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const mot = motDuJour();
  const plan = S.plan[t] || {};
  const prises = todayPrises(t);
  const ess = essList(), nTot = prises.length + ess.length;
  const done = prises.filter(p => (S.taken[t] || {})[p.id]).length + ess.filter(e => essOn(t, e.id)).length;
  const nav = `<div class="row between" style="margin:0 0 10px">${yest ? `<span class="lab">Ma journée d'hier</span><button class="link" data-act="jdGo" data-v="0">Aujourd'hui ›</button>` : `<button class="link" data-act="jdGo" data-v="-1">‹ Compléter hier</button><span></span>`}</div>`;
  if (ui.sub === 'prep' && bsdPhase()) return vPrep();
  const bsd = !yest && bsdPhase();
  return `${headBlock()}
  ${nav}${bsd ? bsdBanner(bsd) + prepCard() : fetesPh() ? fetesBanner(fetesPh()) : ''}
  ${yest ? `<div class="card" style="background:var(--sauge-c);border-color:var(--sauge-c)"><span class="lab">${esc(longDate(t).toUpperCase())}</span>
    <h2 class="mt">Ta journée d'hier</h2>
    <p class="muted" style="margin:8px 0 0">Tu as oublié de noter quelque chose ? Coche ton rituel, ajoute tes repas, tes verres d'eau ou ton activité d'hier.</p></div>` : `<div class="card"><span class="lab">${esc(longDate(t).toUpperCase())}</span>
    <h2 class="mt">Bonjour${prenom() ? ' ' + esc(prenom()) : ''}</h2>
    <p class="muted" style="margin:8px 0 0">${esc(mot)}</p>
    <p class="lab mt" style="text-align:right">Le mot de Clem</p></div>
  ${nextBadgeCard()}`}
  <div class="card tap ${nTot >= 4 ? 'compact' : ''}" data-go="rituel||"><div class="row between"><span class="lab">Mon rituel</span><span class="pill">${nTot ? done + ' / ' + nTot : 'à configurer'}</span></div>
    ${nTot ? prises.map(p => `<div class="check ${(S.taken[t] || {})[p.id] ? 'on' : ''}" data-act="take" data-v="${p.id}"><span class="box">${(S.taken[t] || {})[p.id] ? '✓' : ''}</span><span class="ctext grow">${esc(p.name)} <span class="small muted">· ${esc(p.dose)}</span></span></div>`).join('') + (ess.length ? `<p class="lab" style="margin:10px 0 0;font-size:10px">Mes essentiels</p>` + ess.map(e => essLine(t, e)).join('') : '')
      : '<p class="muted small" style="margin:8px 0 0">Choisis tes compléments pour retrouver tes prises du jour ici.</p>'}</div>
  <div class="card"><div class="row between"><span class="lab">Au menu ${yest ? 'hier' : "aujourd'hui"}</span><button class="link" data-act="tableSemaine">Ma semaine</button></div>
    ${MYSLOTS(t).map(([k, l]) => slotRow(t, k, l)).join('')}${hiddenAdd(t)}</div>
  ${waterCard(t)}
  ${yest ? actsCard(t) + `<button class="btn ghost full" data-act="jdGo" data-v="0">Revenir à aujourd'hui</button>` : `<div class="grid2">
    <div class="card tap" data-go="bouger||" style="margin:0"><span class="lab">Bouger</span><div class="serif" style="font-size:28px;margin-top:6px">${S.moves[t] || 0} min</div><div class="small muted">aujourd'hui</div></div>
    ${activeCard()}
  </div>
  <div class="card tap" data-act="sucre"><span class="lab">Un petit creux ?</span><h3 class="mt">Mes en-cas salés et sucrés</h3><p class="small muted" style="margin:4px 0 0">De quoi tenir jusqu'au prochain repas, sans culpabiliser.</p></div>`}`;
}
const GLASS = on => `<svg viewBox="0 0 24 30" width="26" height="32"><path d="M3 3h18l-2.2 23.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z" fill="${on ? 'var(--sauge-c)' : 'none'}" stroke="${on ? 'var(--sauge)' : 'var(--filet)'}" stroke-width="1.6" stroke-linejoin="round"/>${on ? '<path d="M5.2 11h13.6l-1.5 15.2a1.2 1.2 0 0 1-1.2 1H7.9a1.2 1.2 0 0 1-1.2-1z" fill="var(--sauge)"/>' : ''}</svg>`;
function waterCard(t) {
  const n = (S.water && S.water[t]) || 0, cl = 25, goal = 8, min = 150, tot = n * cl;
  const L = x => (x / 100).toFixed(2).replace(/0$/, '').replace('.', ',') + ' L';
  return `<div class="card"><div class="row between"><span class="lab">Mes verres d'eau</span><span class="serif" style="font-size:22px">${L(tot)}</span></div>
  <div class="row between mt" style="gap:2px">${Array.from({ length: goal }, (_, i) => `<button data-act="water" data-v="${i + 1}" aria-label="Verre ${i + 1}" style="background:none;border:0;padding:4px;cursor:pointer">${GLASS(i < n)}</button>`).join('')}</div>
  <div style="position:relative;margin-top:10px"><div class="progress" style="margin:0"><i style="width:${Math.min(100, tot / (goal * cl) * 100)}%"></i></div><span style="position:absolute;left:${min / (goal * cl) * 100}%;top:-4px;width:2px;height:14px;background:var(--brun);border-radius:2px"></span></div>
  <div class="row between small muted" style="margin-top:6px"><span>1 verre = 25 cl</span><span>${tot >= goal * cl ? '2 L, bravo 🤎' : tot >= min ? '1,5 L atteint, bravo !' : 'Minimum : 1,5 L'}</span></div></div>`;
}
const eatOf = (day, k) => ((S.eat || {})[day] || {})[k] || [];
// Unités : 'u' = unité de l'aliment, 'u2' = c. à café (pour les aliments dosés en c. à soupe), 'g' = grammes
const U2 = f => f && f[5] && f[6] === 'c. à soupe' ? ['c. à café', Math.round(f[5] / 3 * 2) / 2] : null;
const uG = (f, u) => !f ? 0 : u === 'u' ? f[5] || 0 : u === 'u2' ? (U2(f) || [0, 0])[1] : 0;
const uN = (f, u) => u === 'u2' ? 'c. à café' : f[6];
const uOpts = (f, cur, grams) => (f && f[5] ? `<option value="u"${cur === 'u' ? ' selected' : ''}>${esc(f[6])}${grams ? ` (${f[5]} g)` : ''}</option>` : '') + (U2(f) ? `<option value="u2"${cur === 'u2' ? ' selected' : ''}>c. à café${grams ? ` (${String(U2(f)[1]).replace('.', ',')} g)` : ''}</option>` : '') + `<option value="g"${cur === 'g' ? ' selected' : ''}>grammes</option>`;
const fGrams = e => { const f = foodOf(e.f); const q = +e.q || 0; const k = uG(f, e.u); return k ? q * k : q; };
const OUT_W = [['resto', 'Resto'], ['amis', 'Chez des amis ou en famille'], ['emporter', 'À emporter']], OUT_S = [['leger', 'Léger', 500, 'une salade composée, un poisson et des légumes…'], ['normal', 'Normal', 800, 'un plat et un dessert, ou une entrée et un plat'], ['copieux', 'Copieux', 1100, 'entrée, plat, dessert, un verre de vin…']];
const fVals = e => { if (e.out) { const o = OUT_S.find(x => x[0] === e.out.s); return { kcal: o ? o[2] : 0, p: 0, g: 0, l: 0 }; }
  return fVals0(e); };
const fVals0 = e => { const f = foodOf(e.f), g = fGrams(e); return f ? { kcal: f[1] * g / 100, p: f[2] * g / 100, g: f[3] * g / 100, l: f[4] * g / 100 } : { kcal: 0, p: 0, g: 0, l: 0 }; };
const plu = (u, q) => { if (!u || +q <= 1) return u; const w = u.split(' '); if (/[sx.]$/.test(w[0])) return u; w[0] = w[0] + (/(eau|eu)$/.test(w[0]) ? 'x' : 's'); return w.join(' '); };
const fQty = e => { if (e.out) return 'estimation'; const f = foodOf(e.f); const q = String(e.q).replace('.', ','); return uG(f, e.u) ? `${q} ${plu(uN(f, e.u), e.q)}` : `${q} g`; };
const porOf = (d, k) => ((S.por || {})[d] || {})[k] || 1;
const porSet = (d, k, q) => { const p = S.por || (S.por = {}); if (q === 1) { if (p[d]) { delete p[d][k]; if (!Object.keys(p[d]).length) delete p[d]; } } else (p[d] = p[d] || {})[k] = q; };
const PORS = [[0.5, '½'], [1, '1'], [1.5, '1½'], [2, '2']];
const porRow = (d, k) => { const q = porOf(d, k); return `<div class="addf row" style="gap:6px;margin:2px 0 8px;align-items:center"><span class="small muted" style="margin-right:2px">Portion</span>${PORS.map(([v, l]) => `<button data-act="por" data-v="${d}|${k}|${v}" style="min-width:38px;height:30px;padding:0 10px;border-radius:15px;font:inherit;font-size:14px;cursor:pointer;${v === q ? 'background:var(--sauge);color:#fff;border:1px solid var(--sauge)' : 'background:transparent;color:var(--brun);border:1px solid var(--filet)'}">${l}</button>`).join('')}</div>`; };
function dayTotal(day) {
  const plan = S.plan[day] || {}, tot = { kcal: 0, p: 0, g: 0, l: 0 };
  SLOTS.forEach(([k]) => { const r = plan[k] && R(plan[k]), q = porOf(day, k); if (r) ['kcal', 'p', 'g', 'l'].forEach(x => tot[x] += (+r[x] || 0) * q); eatOf(day, k).forEach(e => { const v = fVals(e); ['kcal', 'p', 'g', 'l'].forEach(x => tot[x] += v[x]); }); });
  ['kcal', 'p', 'g', 'l'].forEach(x => tot[x] = Math.round(tot[x])); return tot;
}
const dayHas = d => Object.values(S.plan[d] || {}).some(Boolean) || Object.values((S.eat || {})[d] || {}).some(a => a && a.length);
function slotRow(day, k, l) {
  const id = (S.plan[day] || {})[k], r = id && R(id), foods = eatOf(day, k);
  const fk = Math.round(foods.reduce((a, e) => a + fVals(e).kcal, 0));
  const head = r
    ? `<div class="slot">${r.img ? `<img src="${r.img}" alt="">` : '<div class="empty filled">✎</div>'}
      <div class="grow" data-go="table|recette|${r.id}" style="cursor:pointer"><div class="lab">${l}</div><div>${esc(r.t)}</div>${r.kcal || r.time ? `<div class="small muted">${[r.time, r.kcal ? Math.round(r.kcal * porOf(day, k)) + ' kcal' : ''].filter(Boolean).map(esc).join(' · ')}</div>` : ''}</div>
      <button class="heart" data-act="unplan" data-v="${day}|${k}" aria-label="Retirer">×</button></div>`
    : foods.length
      ? `<div class="slot" style="border-bottom:0;padding-bottom:2px"><div class="empty filled" data-act="pick" data-v="${day}|${k}|f">+</div><div class="grow" data-act="pick" data-v="${day}|${k}|f" style="cursor:pointer"><div class="lab">${l}</div><div class="small muted">${fk} kcal</div></div></div>`
      : `<div class="slot"><div class="empty" data-act="pick" data-v="${day}|${k}">+</div><div class="grow" data-act="pick" data-v="${day}|${k}" style="cursor:pointer"><div class="lab">${l}</div><div><span class="muted">Ajouter des aliments ou une recette</span></div></div></div>`;
  if (!foods.length) return r ? `<div class="slotwrap">${head}${porRow(day, k)}<div class="addf"><button class="link small" data-act="pick" data-v="${day}|${k}|f">+ Ajouter un aliment</button></div></div>` : head;
  return `<div class="slotwrap">${head}${r ? porRow(day, k) : ''}<div class="flist">${foods.map((e, i) => `<div class="fline"><span class="grow">${esc(e.f)} <span class="muted">· ${esc(fQty(e))}</span></span><span class="small muted">${Math.round(fVals(e).kcal)} kcal</span><button class="heart" data-act="rmFood" data-v="${day}|${k}|${i}" aria-label="Retirer">×</button></div>`).join('')}
    <button class="link small" data-act="pick" data-v="${day}|${k}|f">+ Ajouter un aliment</button></div></div>`;
}

/* ---------- À table ---------- */
const FAM = { 'Protéines': ['Œufs', 'Poulet', 'Dinde', 'Bœuf', 'Porc', 'Jambon', 'Lardons', 'Chorizo', 'Saumon', 'Truite', 'Thon', 'Cabillaud', 'Colin', 'Merlu', 'Maquereau', 'Sardines', 'Crevettes', 'Crabe', 'Tofu', 'Tempeh', 'Seitan', 'Falafels'],
  'Frais': ['Skyr', 'Fromage blanc', 'Cottage cheese', 'Fromage frais', 'Cream cheese', 'Ricotta', 'Mascarpone', 'Yaourt', 'Feta', 'Mozzarella', 'Parmesan', 'Emmental', 'Chèvre', 'Halloumi', 'Lait', 'Crème'],
  'Légumes': ['Avocat', 'Tomates', 'Tomates cerises', 'Concombre', 'Courgette', 'Carottes', 'Brocoli', 'Épinards', 'Champignons', 'Poivron', 'Aubergine', 'Poireau', 'Chou', 'Fenouil', 'Céleri', 'Asperges', 'Radis', 'Betterave', 'Haricots verts', 'Petits pois', 'Edamame', 'Patate douce', 'Pommes de terre', 'Potimarron', 'Salade', 'Roquette', 'Mâche', 'Oignon nouveau', 'Olives'],
  'Féculents': ['Riz', 'Pâtes', 'Nouilles', 'Gnocchis', 'Quinoa', 'Semoule', 'Boulgour', 'Sarrasin', 'Lentilles', 'Pois chiches', 'Pois cassés', 'Haricots rouges', 'Haricots blancs', 'Pain', 'Tortillas', 'Galettes de blé', "Flocons d'avoine", 'Flocons de petit épeautre', 'Granola'],
  'Fruits': ['Bananes', 'Pommes', 'Poires', 'Fruits rouges', 'Myrtilles', 'Framboises', 'Fraises', 'Mangue', 'Kiwis', 'Ananas', 'Orange', 'Clémentines', 'Abricots', 'Dattes'],
  'Placard': ['Lait de coco', 'Sauce tomate', 'Tomates concassées', 'Pâte de curry', 'Pâte miso', 'Tahini', 'Houmous', 'Chocolat noir', 'Cacao', 'Amandes', 'Noix', 'Beurre de cacahuète', 'Graines de chia', 'Biscuits'] };
const STAPLE = new Set(["Huile d'olive", 'Miel', 'Sauce soja', 'Citron', 'Citron vert', 'Oignons']);
let FK = null; const FKEYS = () => FK || (FK = C_KEYS.concat([['filet mignon', 'Porc'], ['porc', 'Porc'], ['chèvre', 'Chèvre'], ['betterave', 'Betterave'], ['datte', 'Dattes'], ['amande', 'Amandes'], ['noix', 'Noix'], ['edamame', 'Edamame'], ['clémentine', 'Clémentines'], ['nouilles', 'Nouilles'], ['beurre de cacahuète', 'Beurre de cacahuète'], ['crème', 'Crème'], ['gnocchi', 'Gnocchis'], ['chou', 'Chou'], ['poireau', 'Poireau'], ['aubergine', 'Aubergine'], ['fenouil', 'Fenouil'], ['radis', 'Radis'], ['salade', 'Salade'], ['roquette', 'Roquette'], ['mâche', 'Mâche'], ['houmous', 'Houmous'], ['ananas', 'Ananas'], ['orange', 'Orange'], ['abricot', 'Abricots'], ['framboise', 'Framboises'], ['fraise', 'Fraises'], ['chorizo', 'Chorizo'], ['lardon', 'Lardons'], ['merlu', 'Merlu'], ['maquereau', 'Maquereau'], ['sardine', 'Sardines'], ['crabe', 'Crabe'], ['seitan', 'Seitan'], ['tempeh', 'Tempeh'], ['blanc d\'œuf', 'Œufs'], ['blancs (', 'Œufs'], ['potimarron', 'Potimarron'], ['asperge', 'Asperges'], ['halloumi', 'Halloumi'], ['olive', 'Olives'], ['steak', 'Bœuf'], ['rumsteck', 'Bœuf'], ['bavette', 'Bœuf'], ['penne', 'Pâtes'], ['tagliatelle', 'Pâtes'], ['lasagne', 'Pâtes'], ['spaghetti', 'Pâtes'], ['céleri', 'Céleri'], ['mascarpone', 'Mascarpone'], ['biscuits', 'Biscuits'], ['granola', 'Granola'], ['galette de blé', 'Galettes de blé'], ['falafel', 'Falafels'], ['romaine', 'Salade'], ['jeunes pousses', 'Salade'], ['chia', 'Graines de chia'], ['pâte de curry', 'Pâte de curry'], ['miso', 'Pâte miso'], ['tahini', 'Tahini']]));
const recKeys = r => { const k = new Set(); (r.ing || []).forEach(line => String(line).toLowerCase().split(/ · | \+ /).forEach(seg => { const head = seg.split(',')[0]; const m = FKEYS().find(([w]) => head.includes(w)); if (m && !STAPLE.has(m[1])) k.add(m[1]); })); return k; };
function frigoList() {
  const have = new Set(S.frigo || []); if (!have.size) return [];
  return C.recipes.concat(S.own).map(r => { const k = [...recKeys(r)]; const got = k.filter(x => have.has(x)); return { r, got, miss: k.filter(x => !have.has(x)) }; })
    .filter(x => x.got.length).sort((a, b) => a.miss.length - b.miss.length || b.got.length - a.got.length).slice(0, 40);
}
const frigoKeys = () => { const k = new Set(); C.recipes.concat(S.own).forEach(r => recKeys(r).forEach(x => k.add(x))); return k; };
function vFrigo() {
  if (S.frigoD !== today() && (S.frigo || []).length) { S.frigo = []; S.frigoD = today(); save(); }
  const have = new Set(S.frigo || []), L = frigoList(), all = frigoKeys(), fq = norm(ui.fq || '');
  const fams = Object.entries(FAM).map(([g, xs]) => [g, xs.filter(x => all.has(x))]);
  const known = new Set(Object.values(FAM).flat()); const others = [...all].filter(x => !known.has(x)).sort((a, b) => a.localeCompare(b, 'fr'));
  if (others.length) fams.push(['Autres', others]);
  const FRIGO = fams.map(([g, xs]) => [g, xs.filter(x => !fq || norm(x).includes(fq))]).filter(([, xs]) => xs.length);
  return `${headBlock()}<button class="link" data-act="seg" data-v="recettes">‹ Recettes</button>
  <div class="card acts mt"><h3 class="serif" style="margin:0 0 4px;font-size:22px">Dans mon frigo</h3>
  <p class="small" style="margin:0;color:var(--txt2)">Coche ce que tu as sous la main : je te montre les recettes du Club que tu peux faire.</p></div>
  <input type="search" id="fq" placeholder="Chercher un ingrédient : feta, quinoa…" value="${esc(ui.fq || '')}" autocomplete="off" enterkeyhint="search">
  ${have.size ? `<p class="lab mt">Ma sélection (${have.size})</p><div class="chips" style="flex-wrap:wrap;overflow:visible;padding-top:4px">${[...have].map(x => `<button class="chip on" data-act="frigoTog" data-v="${esc(x)}">${esc(x)} ×</button>`).join('')}</div>` : ''}
  ${fq && !FRIGO.length ? '<p class="muted small mt">Aucune recette du Club n\'utilise cet ingrédient pour l\'instant.</p>' : ''}
  <div id="fchips">${FRIGO.map(([g, xs]) => `<p class="lab mt">${g}</p><div class="chips" style="flex-wrap:wrap;overflow:visible;padding-top:4px">${xs.map(x => `<button class="chip ${have.has(x) ? 'on' : ''}" data-act="frigoTog" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join('')}</div>
  ${have.size ? `<button class="link mt" data-act="frigoClear">Tout décocher</button>` : ''}
  <h3 class="mt2">${have.size ? (L.length ? 'Tu peux cuisiner' : 'Aucune recette trouvée') : 'Tes idées de recettes'}</h3>
  ${!have.size ? '<p class="muted small">Coche au moins un ingrédient pour voir tes idées.</p>' : L.map(({ r, miss }) => `<div class="card" style="padding:10px"><div class="row tap" data-go="table|recette|${r.id}">${r.img ? `<img class="thumb" style="width:64px;height:64px" src="${r.img}" alt="" loading="lazy">` : ''}<div class="grow"><div class="serif" style="font-size:17px">${esc(r.t)}</div>
    <div class="small" style="color:${miss.length ? 'var(--or)' : 'var(--sauge-f)'}">${miss.length ? 'Il te manque : ' + miss.map(esc).join(', ') : 'Tu as tout ✓'}</div></div></div>
    ${miss.length ? `<button class="link small" data-act="frigoCourses" data-v="${r.id}" style="margin-top:6px">+ Ajouter ce qui manque à mes courses</button>` : ''}</div>`).join('')}
  <p class="fine mt">Le sel, le poivre, les épices, l'huile, le miel, le citron et l'oignon sont considérés comme toujours dans tes placards.</p>`;
}
function vTable() {
  if (ui.sub === 'recette') return vRecette(ui.arg);
  if (ui.sub === 'frigo') return vFrigo();
  if (ui.sub === 'ajout') return vAjout();
  const seg = ui.tableSeg;
  return `${headBlock()}
  <div class="seg">${[['semaine', 'Ma semaine'], ['recettes', 'Recettes'], ['courses', 'Courses']].map(([k, l]) => `<button class="${seg === k ? 'on' : ''}" data-act="seg" data-v="${k}">${l}</button>`).join('')}</div>
  ${seg === 'semaine' ? vSemaine() : seg === 'recettes' ? vRecettes() : vCourses()}`;
}
function vSemaine() {
  const t = today(); if (!ui.day) ui.day = t;
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i));
  const plan = S.plan[ui.day] || {};
  const tot = dayTotal(ui.day);
  return `<div class="days">${days.map(d => { const x = parse(d); return `<div class="day ${d === ui.day ? 'on' : ''} ${dayHas(d) ? 'has' : ''}" data-act="day" data-v="${d}"><span>${JOURS[x.getDay()].slice(0, 3)}</span><b>${x.getDate()}</b></div>`; }).join('')}</div>
  <div class="card"><span class="lab">${esc(longDate(ui.day))}</span>${MYSLOTS(ui.day).map(([k, l]) => slotRow(ui.day, k, l)).join('')}${hiddenAdd(ui.day).replace("Ajouter aujourd'hui", 'Ajouter ce jour-là')}</div>
  <div class="card"><span class="lab">Total de la journée</span>
    <div class="macros"><div><b>${tot.kcal}</b><span>kcal</span></div><div><b>${tot.p}</b><span>protéines</span></div><div><b>${tot.g}</b><span>glucides</span></div><div><b>${tot.l}</b><span>lipides</span></div></div>
    <p class="fine" style="margin:0">Des repères, pas un régime : écoute ta faim et adapte les portions.</p></div>
  <div class="card"><span class="lab">Repas affichés</span>${slotChips()}</div>
  <button class="btn ghost full" data-act="seg" data-v="courses">Voir ma liste de courses</button>`;
}
function filtered() {
  const f = ui.filter;
  const all = C.recipes.concat(S.own.map(r => Object.assign({ mine: true }, r)));
  const q = norm(ui.q || '').split(/\s+/).filter(Boolean);
  return all.filter(r => !q.length || q.every(w => norm([r.t, r.tag, (r.ing || []).join(' ')].join(' ')).includes(w))).filter(r => f === 'all' || (f === 'sucre' && r.type === 'pdj' && r.cat === 'sucre') || (f === 'sale' && r.type === 'pdj' && r.cat === 'sale')
    || (f === 'plat' && r.type === 'plat' && r.cat === 'plat') || (f === 'encas' && r.cat === 'encas') || (f === 'dessert' && (r.cat === 'dessert' || r.dess)) || (f === 'favs' && S.favs.includes(r.id)) || (f === 'mine' && r.mine) || (f === 'new' && isNew(r)) || (f === 'ainf' && ANTI_INF.has(r.id))).sort((a, b) => (isNew(b) ? 1 : 0) - (isNew(a) ? 1 : 0) || (f === 'dessert' ? dw(a) - dw(b) : 0));
}
// Sélection « Anti-inflammatoire » (validée par Clem le 01/12)
const ANTI_INF = new Set(['poke', 'saumon', 'tartare', 'tagliatelles_saumon', 'n_saumon_poireaux', 'quinoa_med', 'p2_15', 'saumon_four', 'p2_16', 'galettes_corail', 'salade_printemps', 'p2_21', 'p2_20', 'curry_pc', 'lentilles', 'soupe_poti', 'poulet_brocoli', 'wok_crevettes', 'n_bouillon_thai', 'curry_verts', 'chak', 'p2_07', 'chiapudding', 'l1_01', 'toastavocat', 'l1_18', 'l1_21', 'l1_23', 'n_salade_soba']);
function vRecettes() {
  const F = [...(C.recipes.some(isNew) ? [['new', 'Nouveautés ✨']] : []), ['all', 'Toutes'], ['ainf', 'Anti-inflammatoire 🌿'], ['sucre', 'Petit-déj sucré'], ['sale', 'Petit-déj salé'], ['plat', 'Plats'], ['encas', 'En-cas'], ['dessert', 'Desserts'], ['favs', 'Préférées'], ['mine', 'Mes recettes']];
  const list = filtered();
  return `<div class="card acts tap row mt" data-go="table|frigo|" style="padding:14px 16px"><span style="font-size:26px">🧺</span><div class="grow"><div class="serif" style="font-size:18px">Dans mon frigo</div><div class="small" style="color:var(--txt2)">Dis-moi ce que tu as, je te dis quoi cuisiner</div></div><span>›</span></div>
  <input type="search" id="rq" class="mt" placeholder="Rechercher : poulet, avocat, pancakes…" value="${esc(ui.q || '')}" autocomplete="off" enterkeyhint="search">
  <div class="chips">${F.map(([k, l]) => `<button class="chip ${ui.filter === k ? 'on' : ''}" data-act="filter" data-v="${k}">${l}</button>`).join('')}</div>
  ${ui.filter === 'ainf' ? `<div class="note small" style="margin-top:12px;line-height:1.5">Une sélection inspirée de l'alimentation anti-inflammatoire : poissons riches en oméga-3, légumineuses, légumes verts, huile d'olive, oléagineux, céréales complètes, épices comme le curcuma et le gingembre, et peu de sucres ajoutés. C'est une façon de manger au quotidien, pas un traitement : en cas de problème de santé, parles-en à ton médecin.</div>` : ''}
  <div class="rlist">${rList(list)}</div>
  <button class="btn ghost full mt" data-act="newOwn">+ Ajouter ma propre recette</button>`;
}
// Nouveautés : visibles 7 jours avec la pastille « Nouveau »
const isNew = r => r.added && r.added <= today() && diffDays(r.added, today()) < 7;
const newPill = r => isNew(r) ? `<span class="pill" style="background:#FBF5E8;color:var(--or);border:1px solid var(--or);margin-left:6px;vertical-align:1px">Nouveau</span>` : '';
const dw = r => r.dess ? 2 : String(r.id).startsWith('d3_') ? 0 : 1;
const prixTxt = r => r.prix ? '≈\u00a0' + (Math.round(r.prix * 10) / 10).toFixed(2).replace('.', ',') + '\u00a0€' : '';
function rList(list) {
  return list.map(rCard).join('') || `<p class="muted center mt2">${ui.q ? 'Aucune recette ne correspond à ta recherche.' : 'Rien ici pour l\'instant.'}</p>`;
}
function rCard(r) {
  return `<div class="card tap row" data-go="table|recette|${r.id}">${r.img ? `<img class="thumb" src="${r.img}" alt="" loading="lazy">` : '<div class="thumb"></div>'}
  <div class="grow"><div class="lab">${esc(r.tag || 'Ma recette')}${newPill(r)}</div><div class="serif" style="font-size:17px;margin:3px 0">${esc(r.t)}</div><div class="small muted">${esc(r.time || '')}${r.kcal ? ' · ' + r.kcal + ' kcal' : ''}${r.prix ? ` · <span style="white-space:nowrap">${prixTxt(r)}</span>` : ''}</div></div>
  <button class="heart" data-act="fav" data-v="${r.id}" aria-label="Favori">${S.favs.includes(r.id) ? '♥' : '♡'}</button></div>`;
}
function vRecette(id) {
  const r = R(id); if (!r) return back('Recettes', 'table') + '<p>Recette introuvable.</p>';
  return `${back('Recettes', 'table')}
  ${r.img ? `<img class="hero" src="${r.img}" alt="">` : ''}
  <div class="row between mt"><span class="lab">${esc(r.tag || 'Ma recette')}${newPill(r)}</span><button class="heart" data-act="fav" data-v="${r.id}">${S.favs.includes(r.id) ? '♥' : '♡'}</button></div>
  <h1 style="margin-top:4px">${esc(r.t)}</h1>
  <p class="muted small">${[r.time, r.pers].filter(Boolean).map(esc).join(' · ')}${r.prix ? ` · <span style="color:var(--or);font-weight:500;white-space:nowrap">${prixTxt(r)} la portion</span>` : ''}</p>
  ${r.kcal ? `<div class="macros"><div><b>${r.kcal}</b><span>kcal</span></div><div><b>${r.p}</b><span>protéines</span></div><div><b>${r.g}</b><span>glucides</span></div><div><b>${r.l}</b><span>lipides</span></div></div><p class="fine center" style="margin-top:-6px">par portion</p>` : ''}
  <div class="grid2 mt"><button class="btn" data-act="addDay" data-v="${r.id}">+ À ma journée</button><button class="btn ghost" data-act="addCourses" data-v="${r.id}">+ Courses</button></div>
  <div class="card"><span class="lab">Ingrédients</span><ul class="clean mt">${(r.ing || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>
  <div class="card"><span class="lab">Préparation</span><ol class="steps">${(r.steps || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
  ${r.note ? `<div class="note">${esc(r.note)}<div class="lab" style="font-style:normal;margin-top:6px">La note de Clem</div></div>` : ''}
  ${r.air ? `<div class="card" style="background:var(--sauge-c);border-color:var(--sauge-c)"><span class="lab" style="color:var(--sauge-f)">Au air fryer</span><p style="margin:8px 0 0">${esc(r.air)}</p></div>` : ''}
  ${r.alt ? `<div class="card"><span class="lab">Variante</span><p style="margin:8px 0 0">${esc(r.alt)}</p></div>` : ''}
  ${String(r.id).startsWith('own') ? `<button class="link mt" data-act="delOwn" data-v="${r.id}">Supprimer cette recette</button>` : ''}`;
}
function vAjout() {
  const pd = ui.pending;
  if (!ui.draft) ui.draft = { rows: [{ f: '', g: '' }], pers: 1, img: null };
  const d = ui.draft;
  const sel = v => pd && ((pd.slot === 'b' && v === 'sucre') || (pd.slot !== 'b' && v === 'plat')) ? ' selected' : '';
  return `${pd ? `<button class="back" data-act="cancelOwn">‹ Retour</button>` : `<button class="back" data-act="cancelOwn">‹ Recettes</button>`}<h2>Ma recette</h2>
  ${pd ? `<p class="small muted">Elle sera ajoutée à : ${SLOTS.find(x => x[0] === pd.slot)[1].toLowerCase()}, ${esc(longDate(pd.day))}.</p>` : ''}
  <label style="display:block;cursor:pointer;margin-top:12px">${d.img ? `<img class="hero" src="${d.img}" alt="">` : `<div class="hero" style="display:flex;align-items:center;justify-content:center;aspect-ratio:16/9;border:1.5px dashed var(--taupe);background:var(--ivoire);color:var(--txt2)">+ Ajouter une photo</div>`}<input type="file" accept="image/*" id="o_img" style="display:none"></label>
  <div class="field mt"><label>Nom de la recette</label><input id="o_t" placeholder="Ex. : Salade de ma grand-mère" value="${esc(d.t || '')}"></div>
  <div class="grid2 mt"><div class="field"><label>Type</label><select id="o_type"><option value="plat"${sel('plat')}>Plat</option><option value="sucre"${sel('sucre')}>Petit-déj sucré</option><option value="sale">Petit-déj salé</option><option value="dessert">Dessert</option></select></div>
  <div class="field"><label>Nombre de portions</label><input id="o_pers" inputmode="numeric" value="${d.pers}"></div></div>
  <div class="card"><span class="lab">Ingrédients</span>
  <p class="fine" style="margin:6px 0 10px">Tape l'aliment comme tu le dis, par exemple « 2 œufs » ou « 150 g de riz », puis touche la bonne proposition : les calories et les macros se calculent toutes seules.</p>
  ${d.rows.map((r, i) => { const f = foodOf(r.f), hasU = f && f[5]; if (!hasU) r.u = 'g'; else if (!r.u) r.u = 'u';
    return `<div style="padding:10px 0;border-bottom:1px solid var(--filet)"><div class="row" style="gap:8px"><input enterkeyhint="next" data-row="${i}" data-k="f" placeholder="Tape un aliment : œuf, riz, pomme…" value="${esc(r.f)}" autocomplete="off" autocorrect="off" style="flex:1"><button class="heart" data-act="rmRow" data-v="${i}">×</button></div>
    <div id="sug_${i}"></div>
    <div class="row" style="gap:8px;margin-top:8px"><input inputmode="decimal" enterkeyhint="next" data-row="${i}" data-k="g" placeholder="Quantité" value="${esc(r.g)}" style="flex:1">
    <select data-row="${i}" data-k="u" style="flex:1">${uOpts(hasU ? f : null, r.u, true)}</select></div></div>`; }).join('')}
  <button class="link" data-act="addRow">+ Ajouter un ingrédient</button>
  <div id="o_tot">${totBlock()}</div></div>
  <div class="field mt"><label>Préparation (facultatif, une étape par ligne)</label><textarea id="o_steps">${esc(d.steps || '')}</textarea></div>
  <button class="btn full mt" data-act="saveOwn">Enregistrer</button>`;
}
const norm = t => String(t || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const sing = w => { w = w.length > 3 ? w.replace(/(s|x)$/, '') : w; return w.length > 3 ? w.replace(/ee$/, 'e') : w; };
const ALIAS = { cannolo: 'Cannoli italien', cannoli: 'Cannoli italien', 'pave saumon': 'Saumon cuit', 'pave truite': 'Truite, rôtie/cuite au four', 'pave truite saumonee': 'Truite saumonée, sautée/poêlée', 'truite saumonee': 'Truite saumonée, sautée/poêlée', 'poudre amande': "Poudre d'amande", 'amande poudre': "Poudre d'amande", 'avocat mur': 'Avocat', 'coeur romaine': 'Laitue romaine, crue', romaine: 'Laitue romaine, crue', 'galette ble': 'Tortilla de blé', 'galette ble complet': 'Tortilla de blé', levure: 'Levure chimique ou poudre à lever', 'beurre fondu': 'Beurre', 'sucre canne': 'Sucre', 'fruit rouge melange': 'Fruits rouges', 'tagliatelle fraiche': 'Pâtes fraîches, crues', 'pate fraiche': 'Pâtes fraîches, crues', 'feuille lasagne': 'Feuille de lasagne, crue', 'feuille lasagne complete': 'Feuille de lasagne, crue', 'pain burger': 'Pain pour burger ou hot dog (bun) complet, préemballé', 'pain burger complet': 'Pain pour burger ou hot dog (bun) complet, préemballé', radis: 'Radis rouge, cru', radi: 'Radis rouge, cru', menthe: 'Menthe, fraîche', 'menthe fraiche': 'Menthe, fraîche', tahini: 'Tahini (purée de sésame)', 'vinaigre vin': 'Vinaigre', 'vinaigre vin rouge': 'Vinaigre', noisette: 'Noisette, sans sel ajouté', 'gingembre rape': 'Gingembre frais râpé', gingembre: 'Gingembre frais râpé', 'gingembre frai': 'Gingembre frais râpé', zeste: 'Zeste de citron', 'zeste citron': 'Zeste de citron', ail: 'Ail frais', citron: 'Citron', lait: 'Lait demi-écrémé', cafe: 'Thé ou café sans sucre', expresso: 'Thé ou café sans sucre', espresso: 'Thé ou café sans sucre', the: 'Thé ou café sans sucre', 'tisane': 'Thé ou café sans sucre', smoothie: 'Smoothie fruits', 'fromage frai': 'Cream cheese / fromage frais à tartiner', omelette: 'Omelette nature (2 œufs)', magret: 'Magret de canard cuit', 'magret canard': 'Magret de canard cuit', moule: 'Moules marinières', 'moule mariniere': 'Moules marinières', chip: 'Chips', cacahuete: 'Cacahuètes grillées', fondue: 'Fondue savoyarde', raclette: 'Raclette (repas)', couscou: 'Couscous royal', taboule: 'Taboulé (portion)', paella: 'Paëlla', tartiflette: 'Tartiflette', ratatouille: 'Ratatouille', crevette: 'Crevettes (portion)', cereale: 'Céréales du petit-déjeuner', frite: 'Frites (portion)', baguette: 'Baguette', 'pain individuel': 'Petit pain individuel', nutella: 'Nutella / pâte à tartiner', 'pate tartiner': 'Nutella / pâte à tartiner', champagne: 'Champagne', lasagne: 'Lasagnes', 'pot feu': 'Pot-au-feu', pain: 'Pain blanc / baguette', 'lait amande': "Lait d'amande sans sucre", 'roti porc': 'Rôti de porc cuit', potaufeu: 'Pot-au-feu', chocolat: 'Chocolat noir 70 %', chocolatchaud: 'Chocolat chaud', cakesale: 'Cake salé (olives, jambon…)', picardcake: 'Picard Hyperprotéiné, encas salé cake poulet tomate emmental', cassoulet: 'Cassoulet (assiette)', blancpoireau: 'Blanc de poireau cuit', yaourt: 'Yaourt nature', 'yaourt grec': 'Yaourt à la grecque', poulet: 'Blanc de poulet cuit', saumon: 'Saumon cuit', thon: 'Thon au naturel', riz: 'Riz blanc cuit', pate: 'Pâtes cuites', salade: 'Salade verte', fromage: 'Comté', vin: 'Vin', biere: 'Bière', glace: 'Glace' };
const SOFT = new Set(['dur', 'coque', 'mollet', 'plat', 'poele', 'poelee', 'grille', 'grillee', 'vapeur', 'saute', 'sautee', 'roti', 'rotie', 'cuit', 'cuite', 'maison', 'braise', 'braisee', 'mijote', 'four', 'rape', 'rapee', 'frai', 'fraiche', 'nature', 'chaud', 'chaude', 'froid', 'froide', 'leger', 'legere', 'brouille', 'brouillee', 'poche', 'pochee']);
const splitQty = t => { const m = String(t || '').trim().match(/^(\d+(?:[.,]\d+)?)\s*(?:g\b|gr\b|grammes?\b)?\s*(?:de |d')?(.*)$/i); return m ? { q: m[1].replace(',', '.'), g: /^\d+(?:[.,]\d+)?\s*(g|gr|gramme)/i.test(t), name: m[2] } : { q: '', name: t }; };
const SPICE = new Set(['muscade', 'sel', 'poivre', 'epice', 'epices', 'herbe', 'herbes', 'provence', 'cannelle', 'paprika', 'cumin', 'curcuma', 'aneth', 'ciboulette', 'persil', 'basilic', 'coriandre', 'thym', 'romarin', 'origan', 'estragon', 'piment', 'gingembre', 'fines', 'ail', 'espelette', 'brin', 'brins', 'tandoori', 'garam', 'masala', 'laurier', 'sauge']);
const STOP = new Set(['de', 'des', 'du', 'la', 'le', 'les', 'au', 'aux', 'a', 'en', 'et', 'd', 'l', 'un', 'une', 'avec', 'sans', 'g', 'gr']);
let FIDX = null;
function fidx() { if (!FIDX) FIDX = C.foods.map(f => { const n = norm(f[0]); return { f, n, w: n.split(' ').map(sing) }; }); return FIDX; }
function suggest(t) {
  const full = norm(splitQty(t).name), words = full.split(' ').filter(w => w && !STOP.has(w)).map(sing);
  if (!words.length) return [];
  const score = (strict) => fidx().map(({ f, n, w: nw }) => { let sc = 0, hit = 0;
    const hard = words.filter(w => !SOFT.has(w)), need = hard.length ? hard : words;
    for (const w of words) { const ws = w.replace(/e$/, ''); if (nw.includes(w) || nw.some(x => x.replace(/e$/, '') === ws)) { sc += SOFT.has(w) ? 1 : 3; hit++; } else if (nw.some(x => x.startsWith(w))) { sc += SOFT.has(w) ? 0.5 : 2; hit++; } else if (w.length > 3 && n.includes(w)) { sc += 1; hit++; } else if (strict && need.includes(w)) return null; }
    if (!hit) return null; if (!strict) sc -= (need.length - Math.min(hit, need.length)) * 3;
    if (nw[0] === need[0] || nw[0].startsWith(need[0])) sc += 2;
    if (!words.some(w => w.startsWith('cru')) && /\bcrue?s?\b/.test(n)) sc -= 2.5;
    if (f[7]) sc += 2.5; if (n === full || n.split(' ').map(sing).join(' ') === full.split(' ').map(sing).join(' ')) sc += 10; return [sc - n.length / 60, f]; }).filter(Boolean).sort((x, y) => y[0] - x[0]).slice(0, 8).map(x => x[1]);
  const r = score(true); return r.length ? r : score(false);
}
const NUMW = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, demi: 0.5, demie: 0.5, moitie: 0.5, quart: 0.25, quarts: 0.25, tiers: 0.33 };
const UNITW = [[/^(kg|kilos?)$/, 1000], [/^(g|gr|grs|grammes?)$/, 1], [/^(ml)$/, 1], [/^(cl)$/, 10], [/^(l|litres?)$/, 1000], [/^(cs|cas|soupe)$/, 15], [/^(cc|cac|cafe)$/, 5], [/^(tranches?)$/, 30], [/^(bols?)$/, 250], [/^(verres?)$/, 200], [/^(poignees?)$/, 30], [/^(pots?)$/, 125], [/^(sachets?)$/, 10], [/^(carres?)$/, 10]];
function parseMeal(txt) {
  const segs = String(txt || '').replace(/\([^)]*\)/g, ' ').replace(/,\s*ou\s+[^,]*/gi, ' ').replace(/\s+ou\s+[^,·;\n]*/gi, ' ').replace(/(?:^|\s|,)(à côté|pour servir|pour la sauce|pour la pâte|pour la garniture|pour le dessus|de ton choix|au choix|si possible|facultatifs?|option\s*:?)/gi, ' ').replace(/\s*·\s*/g, ', ').replace(/\d+([.,]\d+)?\s*%/g, ' ').replace(/omelettes?\s+(?:de\s+|à\s+|a\s+)?(\d+)\s+(oeufs?|œufs?)/gi, '$1 œufs').replace(/\bpetits?\s+pains?\b(?!\s+(au|aux)\b)/gi, 'pain individuel').replace(/\bpot[\s-]+au[\s-]+feu\b/gi, 'potaufeu').replace(/(\S)\s+frites\b/gi, '$1, frites').replace(/\bc\.?\s*[àa]\.?\s*s\b\.?/gi, 'c à soupe').replace(/\bc\.?\s*[àa]\.?\s*c\b\.?/gi, 'c à café').replace(/\bc\.\s*s\b\.?/gi, 'c à soupe').replace(/\bc\.\s*c\b\.?/gi, 'c à café').replace(/\b(?:cakes?\b[^,.;]*?\bpicard|picard\b[^,.;]*?\bcakes?)\b(?:\s+(?:au\s+)?poulet)?/gi, 'picardcake').replace(/\bcakes?\s+(?:sal[ée]s?|(?:aux?|à la|a la)\s+(?:olives?|jambon|lardons|l[ée]gumes|thon|ch[èe]vre|courgettes?|feta|tomates?))\b/gi, 'cakesale').replace(/\bchocolats?\s+chauds?\b/gi, 'chocolatchaud').replace(/\bnoix\s+(?:de\s+)?muscade\b/gi, 'muscade').replace(/\bair\s*fryer\b/gi, ' ').replace(/\bblancs?\s+(?:de\s+|d')?poireaux?\b/gi, 'blancpoireau').replace(/(?:\b(?:une|la|de la|ma)\s+)?(?:petite\s+|bonne\s+)?\bsauces?\s+(?:au|à la|a la|aux|de)\s+(fromage blanc|yaourt grec|yaourt|skyr)\b/gi, ', 60 g $1').split(/[;\n+]|,(?!\d)|(?<!\d),|(?<!(?:^|[\s.])[a-zA-Z])\.(?!\d)|\bet\b|\bavec\b|\bpuis\b|\bplus\b/i).map(x => x.trim()).filter(Boolean);
  return segs.map(x => /^(?:(?:une?|\d+)\s+)?salades?\s+(de\s+|d')\S+\s+\S/i.test(x) ? x.replace(/^(?:(?:une?|\d+)\s+)?salades?\s+(de\s+|d')/i, '') : x).flatMap(raw => {
    let size = 1, uname = '', unitWord = false, spoon = '', w = norm(String(raw).replace(/(\d)\s*\/\s*(\d)/g, '$1frac$2').replace(/(\d)[.,](\d)/g, '$1dec$2')).replace(/(\d)dec(\d)/g, '$1.$2').replace(/(\d)(?!frac)([a-z])/g, '$1 $2').split(' ').filter(Boolean), q = null, mult = null;
    const out = [];
    for (let i = 0; i < w.length; i++) {
      const x = w[i];
      if (/^\d+([.,]\d+)?$/.test(x)) { q = (q && q < 1 ? q : 0) + parseFloat(x.replace(',', '.')); continue; }
      if (/^\d+frac\d+$/.test(x)) { const [a, b] = x.split('frac'); q = (q || 0) + a / b; continue; }
      if (x in NUMW && out.length === 0 && !mult) { const v = NUMW[x]; q = v < 1 ? (q && q >= 1 && x !== 'demi' ? q * v : v) : (q && q < 1 ? q * v : v); if (/^quarts?$/.test(x) && w[i - 1] === 'trois') q = 0.75; continue; }
      if (/^(petite?s?|mini)$/.test(x)) { size = 0.6; continue; }
      if (/^(gros|grosses?|grande?s?|grand)$/.test(x)) { size = 1.7; continue; }
      if (/^(fines?|cm|belles?|beaux?|bon|bonne)$/.test(x)) continue;
      if (/^paves?$/.test(x) && out.length === 0 && !mult) { mult = 130; continue; }
      if (/^(quelques?|peu)$/.test(x) && out.length === 0) continue;
      if (/^batonnets?$/.test(x) && out.length === 0 && !mult) { mult = 30; continue; }
      if (x === 'en' && /^(batonnets?|des|cubes?|rondelles?|lamelles?|morceaux|poudre|tranches?|quartiers?)$/.test(w[i + 1] || '')) break;
      if (/^feuilles?$/.test(x) && /^(de|d)$/.test(w[i + 1] || '') && /^(menthe|basilic|laurier|salade|coriandre|persil|sauge)/.test(w[i + 2] || '')) continue;
      if (/^(moyenne?s?)$/.test(x)) { continue; }
      if (SPICE.has(x)) continue;
      if (/^gousses?$/.test(x) && out.length === 0 && !mult) { unitWord = true; uname = 'gousse'; mult = 5; continue; }
      if (/^pincees?$/.test(x) && out.length === 0 && !mult) { mult = 0.5; continue; }
      if (/^rases?$/.test(x)) continue;
      if (/^filets?$/.test(x) && out.length === 0 && !mult && /huile|vinaigre|citron|miel|sauce|creme|sirop/.test(w.slice(i + 1).join(' '))) { mult = 5; continue; }
      if (/^filets?$/.test(x) && out.length === 0 && !mult && /^(de|d)$/.test(w[i + 1] || '')) continue;
      if (/^(morceaux?|portions?|parts?|tartines?|boules?|carres?|coupes?|parts?)$/.test(x) && out.length === 0 && !mult) { unitWord = true; uname = sing(x); mult = /^coupe/.test(x) ? 100 : 30; continue; }
      if (/^noisettes?$/.test(x) && out.length === 0 && !mult && /beurre/.test(w.slice(i + 1).join(' '))) { mult = 10; continue; }
      if (/^bols?$/.test(x) && out.length === 0 && !mult && /cereale|muesli|granola|flocon/.test(w.slice(i + 1).join(' '))) { mult = 40; continue; }
      const u = UNITW.find(([re]) => re.test(x)); if (u && out.length === 0 && !mult && (!/^(soupe|cafe)$/.test(x) || /^(a|c|cuilleres?)$/.test(w[i - 1] || ''))) { spoon = /^(cs|cas|soupe)$/.test(x) ? 'u' : /^(cc|cac|cafe)$/.test(x) ? 'u2' : ''; mult = /^verres?$/.test(x) && /vin|champagne|biere/.test(w.slice(i + 1).join(' ')) ? (/biere/.test(w.join(' ')) ? 250 : 125) : u[1]; unitWord = /^(tranches?|carres?|pots?|sachets?)$/.test(x); if (unitWord) uname = sing(x); continue; }
      if ((x === 'c' || x === 'cuillere' || x === 'cuilleres' || x === 'a' || x === 'la' || x === 'le' || x === 'de' || x === 'd' || x === 'des' || x === 'du' || x === 'l' || x === 'aux' || x === 'au') && out.length === 0) continue;
      out.push(x);
    }
    if (!out.length || out.every(x => /^(rapee?s?|frais|fraiche|moulue?s?|concassee?s?|hachee?s?|en|poudre|de|d|des|cubes?|morceaux|lamelles?|rondelles?|peu|un|quelques)$/.test(x))) return [];
    const name = out.join(' '), sg = name ? suggest(name) : [];
    const _n = norm(name).split(' ').map(sing).join(' ');
    if (!sg.length && !(ALIAS[_n] || ALIAS[_n.split(' ').filter(x => !STOP.has(x)).join(' ')])) return [{ raw, f: null }];
    const nS = v => norm(v).split(' ').map(sing).join(' '), nm = nS(name), nmh = nm.split(' ').filter(x => !STOP.has(x) && !SOFT.has(x)).join(' ');
    const al = ALIAS[nm] || ALIAS[nm.split(' ').filter(x => !STOP.has(x)).join(' ')] || ALIAS[nmh];
    let f = (al && foodOf(al)) || sg.find(x => nS(x[0]) === nm) || sg.find(x => nS(x[0]).startsWith(nm + ' ') && !/grenaille/.test(nS(x[0]))) || sg.find(x => nS(x[0]).startsWith(nm)) || sg[0];
    if (uname) { const fu2 = sg.concat(f).find(x => x[5] && sing(norm(x[6] || '')).startsWith(uname.replace(/^tartine$/, 'tranche'))); if (fu2) f = fu2; else if (uname === 'tartine') uname = 'tranche'; }
    if (out.length > 1 && !al && !out.some(x => /^(de|d|du|des|a|au|aux|l|la|le|en)$/.test(x))) { const w0 = sing(out[0]), fw0 = sing(norm(f[0]).split(' ')[0]); if (!(fw0 === w0 || fw0.startsWith(w0) || w0.startsWith(fw0))) { const alt = suggest(out[0]).find(x => { const y = sing(norm(x[0]).split(' ')[0]); return y === w0 || y.startsWith(w0); }); if (alt) f = alt; } }
    if (!mult && !f[5]) { const base = norm(f[0]).split(' ')[0].replace(/s$/, ''); const fu = sg.find(x => x[5] && norm(x[0]).replace(/s$/, '') === base) || C.foods.find(x => x[5] && norm(x[0]).replace(/s$/, '') === base); if (fu && fu[5]) f = fu; else if (q && q < 20) { const any = sg.find(x => x[5]); if (any) f = any; } }
    let row;
    const su = !spoon ? '' : f[6] === 'c. à soupe' ? spoon : f[6] === 'c. à café' && spoon === 'u2' ? 'u' : '';
    if (mult && su) row = { raw, f: f[0], q: q || 1, u: su };
    else if (mult && f[5] && unitWord) row = { raw, f: f[0], q: q || 1, u: 'u' };
    else if (mult) row = { raw, f: f[0], q: Math.round((q || 1) * mult), u: 'g' };
    else if (f[5] && !q && f[5] >= 250 && norm(f[0]).startsWith(norm(f[6]))) row = { raw, f: f[0], q: 150, u: 'g', check: true };
    else if (f[5]) row = { raw, f: f[0], q: q || 1, u: 'u' };
    else if (q && q >= 20) row = { raw, f: f[0], q, u: 'g' };
    else row = { raw, f: f[0], q: 100, u: 'g', check: true };
    // mots restants (ex. « omelette aux champignons », « tomates mozzarella ») : un aliment en plus
    const DISHU = /^(bol|assiette|part|sandwich|wrap|burger|kebab|bagel|tacos|burrito|pizza|toast|calzone|hot-dog|panini|croque|bowl cake)$/;
    const fw = norm(f[0]).split(' ').map(sing), left = DISHU.test(f[6] || '') || al ? [] : out.map(sing).filter(x => x.length > 2 && !STOP.has(x) && !SOFT.has(x) && !/^(boule|portion|part|morceau|tartine|tranche|carre|coupe|noisette|bol|verre)$/.test(x) && !fw.some(y => y === x || y.startsWith(x) || x.startsWith(y)));
    if (size !== 1 && row.u === 'u') { const fo = foodOf(row.f); if (fo && fo[5]) { row.q = Math.round(row.q * fo[5] * size); row.u = 'g'; } }
    const rows = [row];
    if (left.length) { const s2 = suggest(left.join(' ')); const g = s2.find(x => { const y = sing(norm(x[0]).split(' ')[0]); return y === left[0] || y.startsWith(left[0]); }); if (g && g[0] !== f[0]) rows.push(g[5] && ((g[5] >= 60 && g[5] < 250) || /^c\. à/.test(g[6] || '')) ? { raw: left.join(' '), f: g[0], q: 1, u: 'u' } : { raw: left.join(' '), f: g[0], q: 50, u: 'g', check: true }); }
    return rows;
  });
}
const foodOf = n => C.foods.find(f => f[0].toLowerCase() === String(n || '').trim().toLowerCase());
function resolveRow(r) {
  if (!r.f || foodOf(r.f)) return;
  const sq = splitQty(r.f), sg = suggest(r.f);
  if (sg.length) { r.f = sg[0][0]; if (sq.q && !r.g) { r.g = sq.q; r.u = sg[0][5] && !sq.g ? 'u' : 'g'; } }
}
function calcDraft() {
  const d = ui.draft, t = { kcal: 0, p: 0, g: 0, l: 0 }, miss = [];
  d.rows.forEach(r => { const q = parseFloat(String(r.g).replace(',', '.')) || 0; if (!r.f) return; const f = foodOf(r.f); if (!f) { miss.push(r.f); return; } const g = uG(f, r.u) ? q * uG(f, r.u) : q; t.kcal += f[1] * g / 100; t.p += f[2] * g / 100; t.g += f[3] * g / 100; t.l += f[4] * g / 100; });
  const n = Math.max(1, parseInt(d.pers) || 1);
  return { kcal: Math.round(t.kcal / n), p: Math.round(t.p / n), g: Math.round(t.g / n), l: Math.round(t.l / n), miss };
}
function totBlock() {
  const t = calcDraft();
  return `<div class="macros" style="margin-bottom:4px"><div><b>${t.kcal}</b><span>kcal</span></div><div><b>${t.p}</b><span>protéines</span></div><div><b>${t.g}</b><span>glucides</span></div><div><b>${t.l}</b><span>lipides</span></div></div><p class="fine center" style="margin:0">par portion · valeurs moyennes</p>
  ${t.miss.length ? `<p class="fine" style="color:#9b2c2c">Non compté (pas dans la liste) : ${t.miss.map(esc).join(', ')}</p>` : ''}`;
}
const C_KEYS = [['œuf', 'Œufs'], ['poulet', 'Poulet'], ['dinde', 'Dinde'], ['bœuf', 'Bœuf'], ['boeuf', 'Bœuf'], ['saumon', 'Saumon'], ['truite', 'Truite'], ['thon', 'Thon'], ['cabillaud', 'Cabillaud'], ['colin', 'Colin'], ['crevette', 'Crevettes'], ['jambon', 'Jambon'], ['tofu', 'Tofu'], ['skyr', 'Skyr'], ['fromage blanc', 'Fromage blanc'], ['cottage', 'Cottage cheese'], ['fromage frais', 'Fromage frais'], ['cream cheese', 'Cream cheese'], ['ricotta', 'Ricotta'], ['feta', 'Feta'], ['mozzarella', 'Mozzarella'], ['parmesan', 'Parmesan'], ['emmental', 'Emmental'], ['yaourt', 'Yaourt'], ['lait de coco', 'Lait de coco'], ['lait', 'Lait'], ['avocat', 'Avocat'], ['tomates cerises', 'Tomates cerises'], ['tomate cerise', 'Tomates cerises'], ['concombre', 'Concombre'], ['courgette', 'Courgette'], ['carotte', 'Carottes'], ['brocoli', 'Brocoli'], ['épinard', 'Épinards'], ['champignon', 'Champignons'], ['patate douce', 'Patate douce'], ['pomme de terre', 'Pommes de terre'], ['pommes de terre', 'Pommes de terre'], ['oignon nouveau', 'Oignon nouveau'], ['oignon', 'Oignons'], ['poivron', 'Poivron'], ['riz', 'Riz'], ['pâtes', 'Pâtes'], ['quinoa', 'Quinoa'], ['boulgour', 'Boulgour'], ['semoule', 'Semoule'], ['sarrasin', 'Sarrasin'], ['flocons d\'avoine', 'Flocons d\'avoine'], ['épeautre', 'Flocons de petit épeautre'], ['tortilla', 'Tortillas'], ['pain', 'Pain'], ['banane', 'Bananes'], ['pomme', 'Pommes'], ['poire', 'Poires'], ['fruits rouges', 'Fruits rouges'], ['myrtille', 'Myrtilles'], ['kiwi', 'Kiwis'], ['mangue', 'Mangue'], ['citron vert', 'Citron vert'], ['citron', 'Citron'], ['miel', 'Miel'], ['huile d\'olive', 'Huile d\'olive'], ['sauce soja', 'Sauce soja'], ['lentille', 'Lentilles'], ['pois chiche', 'Pois chiches'], ['pois cassé', 'Pois cassés'], ['haricots rouges', 'Haricots rouges'], ['haricots blancs', 'Haricots blancs'], ['haricots verts', 'Haricots verts'], ['petits pois', 'Petits pois'], ['sauce tomate', 'Sauce tomate'], ['tomates concassées', 'Tomates concassées'], ['tomate', 'Tomates'], ['chocolat', 'Chocolat noir'], ['cacao', 'Cacao']];
function coursesLines(list) {
  const g = new Map();
  list.forEach(r => (r.ing || []).forEach(line => {
    const l = String(line).toLowerCase(), alt = / ou \d|, ou /.test(l), head = l.split(',')[0];
    const k = alt ? null : (C_KEYS.find(([w]) => head.includes(w)) || null);
    const key = k ? k[1] : line.trim().replace(/^./, c => c.toUpperCase());
    if (!g.has(key)) g.set(key, { label: key, raw: [], gr: 0, allG: true, n: 0, merged: !!k, rec: new Set() });
    const e = g.get(key); e.rec.add(r.t);
    if (!e.raw.includes(line)) e.raw.push(line); else if (!k) return;
    const m = l.match(/(\d+(?:[.,]\d+)?)\s*(kg|g)\b/), c = l.match(/^(\d+)\s/);
    if (key === 'Œufs' && c) e.n += +c[1]; else if (m) e.gr += parseFloat(m[1].replace(',', '.')) * (m[2] === 'kg' ? 1000 : 1); else e.allG = false;
  }));
  return [...g.values()].map(e => ({ ...e, qty: e.merged ? (e.label === 'Œufs' && e.n ? `${e.n} au total` : e.allG && e.gr ? `${e.gr >= 1000 ? (e.gr / 1000).toString().replace('.', ',') + ' kg' : Math.round(e.gr) + ' g'} au total` : '') : '' }))
    .sort((a, b) => (b.merged - a.merged) || a.label.localeCompare(b.label, 'fr'));
}
function vCourses() {
  const t = today(), ids = new Set(S.extra);
  for (let i = 0; i < 7; i++) Object.values(S.plan[addDays(t, i)] || {}).forEach(id => ids.add(id));
  const list = [...ids].map(R).filter(Boolean), mine = S.cMine || (S.cMine = []);
  const lines = coursesLines(list);
  const own = `<div class="card"><span class="lab">À ajouter à la main</span>
    <div class="row" style="gap:8px;margin-top:10px"><input id="cAdd" placeholder="Ex. : éponges, café, lait…" autocomplete="off" enterkeyhint="done" style="flex:1"><button class="btn" data-act="cAdd" style="flex:none;width:52px;height:52px;padding:0;border-radius:50%;font-size:24px;margin:0">+</button></div>
    ${mine.map((x, i) => `<div class="row" style="gap:6px"><div class="check ${x.d ? 'on' : ''}" data-act="cTog" data-v="${i}" style="flex:1"><span class="box">${x.d ? '✓' : ''}</span><span class="ctext">${esc(x.t)}</span></div><button class="heart" data-act="cRm" data-v="${i}" aria-label="Retirer">×</button></div>`).join('')}</div>`;
  const rec = list.length ? `<div class="card"><span class="lab">Pour mes recettes</span>
    ${lines.map(e => { const k = 'g:' + e.label; return `<div class="check ${S.checked[k] ? 'on' : ''}" data-act="chk" data-v="${esc(k)}"><span class="box">${S.checked[k] ? '✓' : ''}</span><span class="ctext grow">${e.merged ? `<b style="font-weight:500">${esc(e.label)}</b>${e.qty ? ` <span class="small muted">· ${esc(e.qty)}</span>` : ''}${e.raw.length > 1 || e.rec.size > 1 || !e.qty ? `<br><span class="small muted">${e.raw.map(esc).join(' · ')}</span>` : ''}` : esc(e.label)}</span></div>`; }).join('')}</div>
    <div class="card"><span class="lab">Recettes de ma liste</span>${list.map(r => `<div class="row between" style="padding:6px 0"><span class="small">${esc(r.t)}</span>${S.extra.includes(r.id) ? `<button class="heart" data-act="rmCourses" data-v="${r.id}">×</button>` : '<span class="small muted">au menu</span>'}</div>`).join('')}</div>`
    : '<div class="card center"><p class="muted">Ajoute des recettes à ta semaine ou appuie sur « + Courses » dans une recette : leurs ingrédients s\'ajoutent ici automatiquement.</p></div>';
  return own + rec + '<button class="btn soft full" data-act="clearCourses">Tout décocher</button>';
}
function pickSheet(day, slot, mode = 'f') {
  const isB = r => r.type === 'pdj' || ['sucre', 'sale'].includes(r.cat);
  const opts = C.recipes.concat(S.own).filter(r => slot === 'b' ? isB(r) : slot === 's' ? (isB(r) || r.cat === 'dessert' || r.cat === 'encas') : (!isB(r) && r.cat !== 'encas'));
  const list = () => (((S.eat = S.eat || {})[day] = S.eat[day] || {})[slot] = S.eat[day][slot] || []);
  const el = sheet(`<div class="shead"><div class="row between"><h3>${SLOTS.find(s => s[0] === slot)[1]} · ${esc(longDate(day))}</h3><button class="done-btn" data-x>Terminé</button></div>
    <div class="seg mini" style="margin:6px 0 8px"><button data-mode="f">Aliments</button><button data-mode="r">Recettes</button><button data-mode="o">Sorties</button></div>
    <input type="search" data-pq autocomplete="off" enterkeyhint="search"></div>
    <div data-body></div>`);
  el.classList.add('full');
  const pq = el.querySelector('[data-pq]'), body = el.querySelector('[data-body]');
  let fsub = (S.favF || []).length ? 'fav' : 'rec';
  const done = () => { el.remove(); render(); };
  const recBody = () => {
    const q = norm(pq.value).split(/\s+/).filter(Boolean);
    const L = opts.filter(r => q.every(w => norm([r.t, r.tag, (r.ing || []).join(' ')].join(' ')).includes(w)));
    body.innerHTML = `<button class="btn ghost full mt" data-own>+ Créer ma propre recette</button>
      ${L.length ? L.map(r => `<div class="card tap row" data-pick="${r.id}" style="padding:10px">${r.img ? `<img class="thumb" style="width:60px;height:60px" src="${r.img}" alt="" loading="lazy">` : ''}<div class="grow"><div>${esc(r.t)}</div><div class="small muted">${esc(r.time || '')}${r.kcal ? ' · ' + r.kcal + ' kcal' : ''}</div></div></div>`).join('') : '<p class="muted small center mt">Aucune recette ne correspond à ta recherche.</p>'}`;
    body.querySelector('[data-own]').onclick = () => { el.remove(); ui.draft = null; ui.pending = { day, slot, from: ui.tab }; go('table', 'ajout'); };
    body.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { (S.plan[day] = S.plan[day] || {})[slot] = b.dataset.pick; porSet(day, slot, 1); save(); done(); toast('Ajouté à ta journée'); });
  };
  const addedHtml = () => { const a = list(); if (!a.length) return ''; const k = Math.round(a.reduce((x, e) => x + fVals(e).kcal, 0));
    return `<div class="card" style="padding:12px 14px"><div class="row between"><span class="lab">Dans ce repas</span><span class="small muted">${k} kcal</span></div>
    ${a.map((e, i) => { if (e.out) return `<div class="fedit"><div class="row between"><span>${esc(e.f)}</span><button class="heart" data-rm="${i}">×</button></div><div class="small muted" style="margin-top:4px">environ ${Math.round(fVals(e).kcal)} kcal · estimation</div></div>`; const f = foodOf(e.f) || []; return `<div class="fedit"><div class="row between"><span>${esc(e.f)}</span><button class="heart" data-rm="${i}">×</button></div>
      <div class="row" style="gap:8px;margin-top:6px"><button class="stp" data-st="${i}|-1">−</button><input inputmode="decimal" data-q="${i}" value="${esc(String(e.q).replace('.', ','))}" style="flex:1;text-align:center;padding:8px">
      <button class="stp" data-st="${i}|1">+</button><select data-u="${i}" style="flex:1.3;padding:8px">${uOpts(f, e.u, false)}</select></div>
      <div class="small muted" style="margin-top:4px">${Math.round(fVals(e).kcal)} kcal · ${Math.round(fVals(e).p)} g de protéines</div></div>`; }).join('')}
    <p class="fine center" style="margin:10px 0 0">Ajoute tous tes aliments, puis touche <b>Terminé</b> en haut.</p></div>`; };
  let meal = null;
  const mealCard = () => `<div class="card acts" style="padding:14px 16px;margin-top:12px"><div class="serif" style="font-size:18px">✍️ Écris ce que tu as mangé</div>
    <textarea data-meal rows="3" placeholder="Ex. : 2 œufs brouillés, 50 g de blanc d'œuf, 100 g de poulet, un demi-avocat" style="width:100%;margin-top:8px;padding:10px;border-radius:14px;border:1px solid var(--filet);font:inherit;resize:vertical">${esc(meal ? meal.txt : '')}</textarea>
    ${meal && meal.rows ? `<div style="margin-top:8px">${meal.rows.map((r, i) => r.f ? `<div class="row between" style="padding:5px 0;border-bottom:1px solid var(--filet)"><span class="small">${esc(r.f)} · <b>${r.u !== 'g' && uG(foodOf(r.f), r.u) ? String(r.q).replace('.', ',') + ' ' + esc(plu(uN(foodOf(r.f), r.u), r.q)) + ' <span class="muted">(' + Math.round(r.q * uG(foodOf(r.f), r.u)) + ' g)</span>': r.q + ' g'}</b>${r.check ? ' <span style="color:var(--or)">(quantité à vérifier)</span>' : ''}</span><span class="small muted">${Math.round(fVals(r).kcal)} kcal <button class="heart" data-mrm="${i}">×</button></span></div>` : `<div class="small" style="padding:5px 0;color:var(--or)">Je n'ai pas reconnu « ${esc(r.raw)} » : ajoute-le avec la recherche. <button class="heart" data-mrm="${i}">×</button></div>`).join('')}</div>
      <div class="grid2 mt"><button class="btn ghost sm" data-mcalc>Recalculer</button><button class="btn sm" data-madd ${meal.rows.some(r => r.f) ? '' : 'disabled'}>Ajouter</button></div>` : `<button class="btn full mt" data-mcalc style="background:var(--sauge-f);border-color:var(--sauge-f)">Calculer</button>`}</div>`;
  const mealWire = () => {
    const ta = body.querySelector('[data-meal]'); if (!ta) return;
    ta.oninput = () => { meal = Object.assign(meal || {}, { txt: ta.value }); };
    const c = body.querySelector('[data-mcalc]'); if (c) c.onclick = () => { meal = { txt: ta.value, rows: parseMeal(ta.value) }; foodBody(); };
    body.querySelectorAll('[data-mrm]').forEach(b => b.onclick = () => { meal.rows.splice(+b.dataset.mrm, 1); foodBody(); });
    const a = body.querySelector('[data-madd]'); if (a) a.onclick = () => { const ok = meal.rows.filter(r => r.f); ok.slice().reverse().forEach(r => list().unshift({ f: r.f, q: r.q, u: r.u }));
      S.recentF = [...new Set(ok.map(r => r.f).concat(S.recentF || []))].slice(0, 12); save(); meal = null; foodBody(); el.querySelector('.in').scrollTop = 0; toast('Ajouté à ton repas'); };
  };
  const foodBody = () => {
    const q = pq.value.trim();
    const fav = S.favF || (S.favF = []);
    const res = q ? suggest(q) : (fsub === 'fav' ? fav : (S.recentF || [])).map(foodOf).filter(Boolean);
    const inMeal = new Set(list().map(e => e.f));
    const yd = addDays(day, -1), yEat = ((S.eat || {})[yd] || {})[slot] || [], yRec = (S.plan[yd] || {})[slot] && R(S.plan[yd][slot]);
    const yNames = (yRec ? [yRec.t] : []).concat(yEat.map(e => e.f.replace(/^🍽 /, '')));
    const yK = Math.round(yEat.reduce((x, e) => x + fVals(e).kcal, 0) + (yRec ? (+yRec.kcal || 0) * porOf(yd, slot) : 0));
    const yDone = yEat.every(e => inMeal.has(e.f)) && (!yRec || (S.plan[day] || {})[slot]);
    const copyHtml = !q && yNames.length && !yDone ? `<div class="card tap" data-copy style="padding:12px 14px;margin-top:12px;border:1.5px solid var(--sauge)"><div class="row between"><b style="font-weight:500;color:var(--sauge-f)">↺ Comme hier, ${esc(SLOTS.find(s => s[0] === slot)[1].toLowerCase())}</b><span class="small muted">${yK} kcal</span></div><div class="small muted" style="margin-top:4px">${esc(yNames.slice(0, 4).join(', '))}${yNames.length > 4 ? '…' : ''}</div><div class="small" style="margin-top:6px;color:var(--brun);font-weight:500">Tout reprendre en un geste</div></div>` : '';
    const tabs = q ? '' : `<div class="chips" style="padding-top:12px"><button class="chip ${fsub === 'rec' ? 'on' : ''}" data-fsub="rec">Récents</button><button class="chip ${fsub === 'fav' ? 'on' : ''}" data-fsub="fav">♥ Favoris${fav.length ? ' (' + fav.length + ')' : ''}</button></div>`;
    const emptyMsg = fsub === 'fav' ? 'Pas encore de favoris. Touche le ♡ à côté d\'un aliment pour le retrouver ici.' : 'Tape un aliment : compote, pain, banane, yaourt…';
    const resHtml = tabs + `<p class="small muted ${q ? 'mt' : ''}">${q ? 'Touche un aliment pour l\'ajouter :' : (res.length ? (fsub === 'fav' ? 'Tes aliments favoris :' : 'Tes aliments récents :') : emptyMsg)}</p>
      ${res.map(f => `<div class="card tap row" data-addf="${esc(f[0])}" style="padding:10px 14px"><div class="grow"><div>${esc(f[0])}${!q && inMeal.has(f[0]) ? ' <span style="color:var(--sauge-f);font-weight:500">✓</span>' : ''}</div><div class="small muted">${f[5] ? `1 ${esc(f[6])} (${f[5]} g) · ${Math.round(f[1] * f[5] / 100)} kcal` : `100 g · ${Math.round(f[1])} kcal`}</div></div><button class="heart" data-favf="${esc(f[0])}" aria-label="Favori">${fav.includes(f[0]) ? '♥' : '♡'}</button><span style="font-size:22px;color:var(--sauge-f);margin-left:4px">+</span></div>`).join('')}
      ${q && !res.length ? '<p class="muted small center">Rien trouvé. Essaie un mot plus simple.</p>' : ''}`;
    body.innerHTML = q ? resHtml + addedHtml() : copyHtml + addedHtml() + mealCard() + resHtml; mealWire();
    body.querySelectorAll('[data-fsub]').forEach(b => b.onclick = () => { fsub = b.dataset.fsub; foodBody(); });
    body.querySelectorAll('[data-favf]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const n = b.dataset.favf, fv = S.favF; const i = fv.indexOf(n); if (i >= 0) fv.splice(i, 1); else fv.unshift(n); save(); foodBody(); });
    body.querySelectorAll('[data-addf]').forEach(b => b.onclick = () => { const f = foodOf(b.dataset.addf); list().unshift({ f: f[0], q: f[5] ? 1 : 100, u: f[5] ? 'u' : 'g' });
      const inn = el.querySelector('.in'), fromList = !pq.value.trim(), y0 = b.getBoundingClientRect().top;
      if (fromList) { save(); foodBody(); const nb = [...body.querySelectorAll('[data-addf]')].find(x => x.dataset.addf === f[0]); if (nb) inn.scrollTop += nb.getBoundingClientRect().top - y0; toast('Ajouté : ' + f[0]); }
      else { S.recentF = [f[0]].concat((S.recentF || []).filter(x => x !== f[0])).slice(0, 12); save(); pq.value = ''; foodBody(); inn.scrollTop = 0; } });
    const cp = body.querySelector('[data-copy]'); if (cp) cp.onclick = () => { const y = addDays(day, -1), ys = ((S.eat || {})[y] || {})[slot] || [], yr = (S.plan[y] || {})[slot];
      ys.slice().reverse().forEach(e => list().unshift(JSON.parse(JSON.stringify(e))));
      if (yr && !(S.plan[day] || {})[slot]) { (S.plan[day] = S.plan[day] || {})[slot] = yr; porSet(day, slot, porOf(y, slot)); }
      save(); foodBody(); el.querySelector('.in').scrollTop = 0; toast('Repas d\'hier repris'); };
    body.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { list().splice(+b.dataset.rm, 1); save(); foodBody(); });
    body.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.st.split('|'); const e = list()[+i]; const step = e.u === 'g' ? 10 : 0.5; e.q = Math.max(step, Math.round(((+e.q || 0) + d * step) * 10) / 10); save(); foodBody(); });
    body.querySelectorAll('[data-q]').forEach(b => b.onchange = () => { const v = parseFloat(b.value.replace(',', '.')); if (v > 0) { list()[+b.dataset.q].q = v; save(); } foodBody(); });
    body.querySelectorAll('[data-u]').forEach(b => b.onchange = () => { const e = list()[+b.dataset.u], f = foodOf(e.f); e.u = b.value; e.q = e.u === 'g' ? (f && f[5]) || 100 : 1; save(); foodBody(); });
  };
  let ow = 'resto';
  const outBody = () => {
    body.innerHTML = `<div class="card mt" style="padding:16px"><h3 class="serif" style="margin:0 0 4px;font-size:21px">J'ai mangé dehors</h3>
    <p class="lab mt">Où ?</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${OUT_W.map(([k, l]) => `<button class="chip ${ow === k ? 'on' : ''}" data-ow="${k}">${l}</button>`).join('')}</div>
    <p class="lab mt">Comment ?</p>${OUT_S.map(([k, l, kc, ex]) => `<div class="card tap row" data-os="${k}" style="padding:12px 14px;margin:8px 0 0"><div class="grow"><div>${l} <span class="small muted">· environ ${kc.toLocaleString('fr-FR')} kcal</span></div><div class="small muted">${ex}</div></div><span style="font-size:22px;color:var(--sauge-f)">+</span></div>`).join('')}
    <p class="small" style="margin:14px 0 0;color:var(--txt2)">Une simple estimation, pour garder le fil de ta journée. Un dîner entre amis ou au resto, ça se savoure sans culpabiliser : c'est aussi ça, l'équilibre.</p></div>` + addedHtml().replace('Ajoute tous tes aliments, puis touche', 'Touche');
    body.querySelectorAll('[data-ow]').forEach(b => b.onclick = () => { ow = b.dataset.ow; outBody(); });
    body.querySelectorAll('[data-os]').forEach(b => b.onclick = () => { const w = OUT_W.find(x => x[0] === ow), o = OUT_S.find(x => x[0] === b.dataset.os);
      list().push({ f: `🍽 ${{ resto: 'Resto', amis: 'Chez des amis', emporter: 'À emporter' }[ow]} · ${o[1].toLowerCase()}`, out: { w: ow, s: o[0] } }); save(); done(); toast('Repas enregistré'); });
    body.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { list().splice(+b.dataset.rm, 1); save(); outBody(); });
  };
  const setMode = m => { mode = m; el.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m)); pq.value = ''; pq.style.display = m === 'o' ? 'none' : ''; pq.placeholder = m === 'f' ? 'Rechercher un aliment : compote, pain…' : 'Rechercher : poulet, avocat, pancakes…'; (m === 'f' ? foodBody : m === 'o' ? outBody : recBody)(); };
  el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  pq.oninput = () => { (mode === 'f' ? foodBody : recBody)(); el.querySelector('.in').scrollTop = 0; };
  pq.onkeydown = e => { if (e.key === 'Enter') pq.blur(); };
  el.querySelector('[data-x]').onclick = () => { const n = list().length; done(); if (mode === 'f' && n) toast('Repas enregistré'); };
  el.addEventListener('click', e => { if (e.target === el) render(); });
  setMode(mode);
}

/* ---------- Bouger ---------- */
function say() { }
function hush() { }
const SOUFFLE = {
  coherence: { t: 'Cohérence cardiaque', d: '5 min', ico: '🫧', intro: "Inspire quand la bulle grandit, expire quand elle rétrécit : 5 secondes chacun, pendant 5 minutes. Idéal le matin, avant un repas ou quand le stress monte.", br: [5, 0, 5, 0], dur: 300 },
  fringale: { t: 'Respiration anti-fringale', d: '2 min', ico: '🍃', intro: "Une envie soudaine de grignoter ? Avant de foncer vers le placard, offre-toi 2 minutes. Inspire 4 secondes, retiens 2 secondes, expire lentement 6 secondes. Ensuite, demande-toi : est-ce que j'ai vraiment faim, ou besoin d'une pause ?", br: [4, 2, 6, 0], dur: 120 },
  carre: { t: 'Respiration carrée', d: '3 min', ico: '◻️', intro: "Pour retrouver ton calme en quelques minutes. Inspire 4 secondes, retiens 4 secondes, expire 4 secondes, reste poumons vides 4 secondes. Comme si tu dessinais un carré avec ton souffle.", br: [4, 4, 4, 4], dur: 180 }
};
function vSouffle(id) {
  const x = SOUFFLE[id]; if (!x) return vBouger();
  const run = ui.sf && ui.sf.id === id;
  return `${headBlock()}<button class="link" data-act="sfStop">‹ Bouger</button>
  <div class="card mt" style="text-align:center"><div style="font-size:34px">${x.ico}</div><h2 class="serif" style="margin:6px 0 2px">${esc(x.t)}</h2><span class="lab">${x.d}</span>
  <p class="small" style="color:var(--txt2);margin:12px 0 0;text-align:left">${esc(x.intro)}</p></div>
  ${x.br ? `<div class="card" style="text-align:center;padding:30px 16px"><div id="sfb" style="width:190px;height:190px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 40% 35%,#C9D3BE,var(--sauge-f));transform:scale(.45);opacity:.9;transition:transform 1s ease-in-out"></div>
    <div class="serif" id="sfl" style="font-size:26px;margin-top:18px">${run ? '' : 'Prête ?'}</div><div class="small muted" id="sft" style="margin-top:4px">${run ? '' : 'Installe-toi confortablement'}</div></div>`
    : `<div class="card" style="text-align:center;padding:26px 18px;min-height:190px"><span class="lab" id="sfn">${run ? '' : x.steps.length + ' étapes'}</span><p class="serif" id="sfs" style="font-size:21px;line-height:1.4;margin:14px 0 0">${run ? '' : 'Quand tu es prête, lance la séance.'}</p><div class="small muted" id="sft" style="margin-top:12px"></div></div>`}
  ${run ? `<button class="btn ghost full" data-act="sfStop">Arrêter</button>` : `<button class="btn full" data-act="sfGo" data-v="${id}" style="background:var(--sauge-f);border-color:var(--sauge-f)">Commencer</button>`}
  <p class="fine mt">Ces exercices de respiration et de relaxation ne remplacent pas un avis médical. Si tu ressens un malaise, reprends une respiration normale.</p>`;
}
function fold(k, ico, t, sub, body) {
  const open = (ui.fold || {})[k];
  return `<div class="card tap row ${k === 'souffle' ? 'acts' : ''}" data-act="fold" data-v="${k}" style="padding:16px;margin-top:12px"><span style="font-size:26px">${ico}</span><div class="grow"><div class="serif" style="font-size:20px">${t}</div><div class="small" style="color:var(--txt2)">${sub}</div></div><span style="font-size:20px;transform:rotate(${open ? 90 : 0}deg);transition:transform .2s">›</span></div>${open ? `<div style="margin-bottom:8px">${body}</div>` : ''}`;
}
function souffleCard() {
  return `<p class="small muted" style="margin:4px 0 10px">Prendre soin de toi, c'est aussi apaiser ton mental.</p>
  ${Object.entries(SOUFFLE).map(([id, x]) => `<div class="card tap row" data-go="bouger|souffle|${id}" style="padding:14px 16px"><span style="font-size:24px">${x.ico}</span><div class="grow"><div class="serif" style="font-size:18px">${esc(x.t)}</div><div class="small muted">${x.d}</div></div><span>›</span></div>`).join('')}`;
}
function sfTick() {
  const sf = ui.sf; if (!sf) return; const x = SOUFFLE[sf.id]; const el = (q) => document.querySelector(q);
  const e = Math.floor((Date.now() - sf.t0) / 1000);
  if (x.br) {
    const total = x.dur; if (e >= total) return sfEnd();
    const cyc = x.br.reduce((a, b) => a + b, 0), p = e % cyc; let acc = 0, ph = 0; for (; ph < 4; ph++) { if (p < acc + x.br[ph]) break; acc += x.br[ph]; }
    const labels = ['Inspire', 'Retiens', 'Expire', 'Poumons vides'], left = x.br[ph] - (p - acc);
    if (sf.ph !== ph && x.br[ph]) say(['Inspire', 'Retiens', 'Expire', 'Bloque'][ph]);
    const b = el('#sfb'); if (b && sf.ph !== ph) { b.style.transition = `transform ${x.br[ph]}s ease-in-out`; b.style.transform = ph === 0 ? 'scale(1)' : ph === 2 ? 'scale(.45)' : b.style.transform; sf.ph = ph; }
    const l = el('#sfl'); if (l) l.textContent = labels[ph] + ' · ' + left;
    const t = el('#sft'); if (t) { const r = total - e; t.textContent = `Encore ${Math.floor(r / 60)} min ${String(r % 60).padStart(2, '0')}`; }
  } else {
    const i = Math.floor(e / x.step); if (i >= x.steps.length) return sfEnd();
    if (sf.i !== i) say(x.steps[i]);
    const s = el('#sfs'); if (s && sf.i !== i) { s.textContent = x.steps[i]; sf.i = i; }
    const n = el('#sfn'); if (n) n.textContent = `Étape ${i + 1} / ${x.steps.length}`;
  }
}
function sfEnd() {
  const sf = ui.sf; if (!sf) return; clearInterval(sf.iv); const x = SOUFFLE[sf.id], t = today();
  S.souffle = S.souffle || {}; S.souffle[t] = (S.souffle[t] || 0) + 1; save();
  ui.sf = null; render(); say('C\'est terminé. Prends soin de toi.'); toast('Bravo, prends soin de toi 🤎');
}
function vBouger() {
  if (ui.sub === 'souffle') return vSouffle(ui.arg);
  if (ui.sub === 'seance') return vSeance(ui.arg);
  if (ui.sub === 'exos') return vExos();
  if (ui.sub === 'exo') return vExo(ui.arg);
  const t = today();
  const week = Array.from({ length: 7 }, (_, i) => S.moves[addDays(t, -i)] || 0).reduce((a, b) => a + b, 0);
  const groups = [['express', '5 minutes'], ['court', '10 minutes'], ['complet', '20 minutes']];
  return `${headBlock()}
  <div class="card"><div class="row between"><div><span class="lab">Aujourd'hui</span><div class="serif" style="font-size:30px">${S.moves[t] || 0} / 30 min</div></div><div style="text-align:right"><span class="lab">Cette semaine</span><div class="serif" style="font-size:22px">${week} min</div></div></div>
  <div class="progress"><i style="width:${Math.min(100, (S.moves[t] || 0) / 30 * 100)}%"></i></div>
  <button class="btn full mt" data-act="five">Je n'ai que 5 minutes</button></div>
  ${actsCard(t)}
  ${fold('sport', '🏃‍♀️', 'Mes séances de sport', 'Des séances de 5, 10 ou 20 minutes, adaptées à ton niveau', `<span class="lab">Mon niveau</span>
  <div class="chips lvl">${Object.entries(LEVELS).map(([k, v]) => `<button class="chip ${S.level === k ? 'on' : ''}" data-act="level" data-v="${k}">${v[0]}</button>`).join('')}</div>
  ${groups.map(([g, l]) => `<h3 class="mt2" id="g_${g}">${l}</h3>${Object.entries(C.seances).filter(([, s]) => s.g === g).map(([id, s]) => seanceCard(id, s)).join('')}`).join('')}
  <button class="btn ghost full mt2" data-go="bouger|exos|">Tous les exercices</button>`)}
  <div class="card tap row" data-go="guides|guide|sommeil" style="padding:14px 16px;margin-top:12px"><div class="grow"><span class="lab">Mes guides</span><div class="serif" style="font-size:17px;margin-top:4px">Sommeil, stress et activité physique</div></div><span class="muted">›</span></div>
  ${fold('souffle', '🫧', 'Respirer & lâcher prise', 'Cohérence cardiaque, anti-fringale, respiration carrée', souffleCard())}
  <p class="fine mt">Écoute ton corps : en cas de douleur, arrête l'exercice. En cas de problème de santé, demande l'avis de ton médecin.</p>`;
}
function actsCard(t) {
  const xs = (S.acts && S.acts[t]) || [], f = ui.actForm, tot = xs.reduce((a, x) => a + (+x.m || 0), 0);
  return `<div class="card acts"><div class="row between" style="align-items:center"><h3 class="serif" style="margin:0 0 4px;font-size:22px">J'ai bougé ${t === today() ? "aujourd'hui" : 'hier'}</h3>${xs.length ? `<span class="pill" style="background:var(--ivoire)">${tot} min</span>` : ''}</div>
  ${xs.length ? xs.map((x, i) => `<div class="actline"><span class="actok">✓</span><span class="grow">${esc(x.a)}${x.pas ? `<span class="small muted"> · ${(+x.pas).toLocaleString('fr-FR')} pas · ${String(x.km).replace('.', ',')} km</span>` : ''}</span><b>${x.pas ? '≈ ' : ''}${x.m} min</b><button class="heart" data-act="actRm" data-v="${i}" aria-label="Retirer">×</button></div>`).join('') : (f ? '' : '<p class="small" style="margin:0 0 4px;color:var(--txt2)">Marche, course, vélo, cours de yoga… Tout ce que tu fais en dehors de l\'app compte aussi.</p>')}
  ${f ? `<p class="lab mt">Qu'as-tu fait ?</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${SPORTS.map(a => `<button class="chip ${f.a === a ? 'on' : ''}" data-act="actA" data-v="${a}">${a}</button>`).join('')}</div>
  ${f.a === 'Autre' ? `<div class="field mt"><input id="act_o" placeholder="Ex. : tennis, randonnée…" value="${esc(f.o || '')}"></div>` : ''}
  ${f.a === 'Marche' ? `<div class="chips mt" style="overflow:visible"><button class="chip ${!f.pm ? 'on' : ''}" data-act="actPM" data-v="">En minutes</button><button class="chip ${f.pm ? 'on' : ''}" data-act="actPM" data-v="1">En nombre de pas</button></div>` : ''}
  ${f.a === 'Marche' && f.pm ? `<p class="lab mt">Combien de pas ?</p><div class="field"><input id="act_p" inputmode="numeric" placeholder="Ex. : 8000 (regarde ta montre ou ton téléphone)" value="${esc(f.p || '')}"></div><p class="small" id="act_conv" style="margin:6px 0 0;color:var(--sauge-f)">${pasTxt(f.p)}</p>` : `
  <p class="lab mt">Combien de temps ?</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${[15, 30, 45, 60, 90].map(m => `<button class="chip ${f.m == m ? 'on' : ''}" data-act="actM" data-v="${m}">${m} min</button>`).join('')}</div>
  <div class="field mt"><input id="act_m" inputmode="numeric" placeholder="Ou tape le nombre de minutes" value="${f.m && ![15, 30, 45, 60, 90].includes(+f.m) ? f.m : ''}"></div>`}
  <div class="grid2 mt"><button class="btn ghost sm" data-act="actCancel">Annuler</button><button class="btn sm" data-act="actSave">Enregistrer</button></div>`
  : `<button class="btn full mt" data-act="actOpen" style="background:var(--sauge-f);border-color:var(--sauge-f)">+ Ajouter une activité</button>`}</div>`;
}
const pasN = v => parseInt(String(v || '').replace(/\D/g, '')) || 0;
const pasKm = p => Math.round(p * 0.7 / 100) / 10;
const pasTxt = v => { const p = pasN(v); return p ? `${p.toLocaleString('fr-FR')} pas ≈ ${String(pasKm(p)).replace('.', ',')} km de marche · environ ${Math.round(p / 100)} min` : 'En moyenne, 1 000 pas font environ 700 m.'; };
function keepAct() { const f = ui.actForm; if (!f) return; const o = $('#act_o'), m = $('#act_m'), p = $('#act_p'); if (o) f.o = o.value; if (m && m.value) f.m = m.value; if (p) f.p = p.value; }
function seanceCard(id, s) {
  const ids = [...new Set(s.steps.map(x => x[0]))].slice(0, 4);
  return `<div class="card tap" data-go="bouger|seance|${id}"><div class="row between"><div><div class="serif" style="font-size:18px">${esc(s.t)}</div><div class="small muted">${s.d} min · ${s.steps.length} exercices${s.rounds ? ' · ' + s.rounds + ' tours' : ''}</div></div><span class="pill">Go</span></div>
  <div class="row mt" style="gap:6px">${ids.map(e => `<img src="${C.ex[e].img}" style="width:54px;height:54px;border-radius:10px;object-fit:cover;background:#fff" alt="" loading="lazy">`).join('')}</div></div>`;
}
function seqOf(id) {
  const s = C.seances[id], lv = LEVELS[S.level] || LEVELS.debute, out = [];
  for (let r = 0; r < (s.rounds || 1); r++) s.steps.forEach(([e, side, sec]) => { out.push({ e, side, sec: sec || lv[1], rest: sec ? 0 : lv[2], round: r + 1 }); });
  return out;
}
let PL = null;
function vSeance(id) {
  const s = C.seances[id];
  if (!PL || PL.id !== id) PL = { id, i: 0, left: null, resting: false, run: false, done: false };
  const seq = seqOf(id);
  if (PL.done) return `<div class="center" style="padding-top:12vh"><span class="lab">Séance terminée</span><h1 class="mt">Bravo${prenom() ? ' ' + esc(prenom()) : ''} !</h1><p class="muted">${s.d} minutes ajoutées à ta journée.</p><button class="btn full mt2" data-act="endSeance">Retour</button></div>`;
  const st = seq[PL.i], ex = C.ex[st.e];
  if (PL.left === null) PL.left = st.sec;
  return `<div class="row between">${back('Bouger', 'bouger')}<span class="small muted">${PL.i + 1} / ${seq.length}${s.rounds ? ' · tour ' + st.round : ''}</span></div>
  <div class="progress"><i style="width:${PL.i / seq.length * 100}%"></i></div>
  ${PL.resting ? `<div class="center" style="padding:8vh 0"><span class="lab">Récupération</span><div class="timer" id="tm">${PL.left}</div><p class="muted">Ensuite : ${esc(C.ex[seq[PL.i + 1]?.e]?.n || '')}</p></div>`
      : `<img class="exi" src="${ex.img}" alt="">
  <h2 class="mt">${esc(ex.n)}</h2>${st.side ? `<span class="pill">${esc(st.side)}</span>` : ''}
  <div class="timer" id="tm">${PL.left}</div>`}
  <div class="grid2"><button class="btn ghost" data-act="pPrev" ${PL.i === 0 ? 'disabled' : ''}>‹ Précédent</button><button class="btn" data-act="pPlay">${PL.run ? 'Pause' : 'Démarrer'}</button></div>
  <button class="btn soft full mt" data-act="pNext">Exercice suivant ›</button>
  ${PL.resting ? '' : `<div class="card"><ol class="steps">${ex.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
  <div class="note">${esc(ex.c)}<div class="lab" style="font-style:normal;margin-top:6px">Le conseil de Clem</div></div>
  <div class="card"><span class="lab">Plus facile</span><p style="margin:6px 0 0">${esc(ex.f)}</p></div>`}`;
}
function stopTimer() { if (ui.sf) { clearInterval(ui.sf.iv); ui.sf = null; hush(); } if (ui.timer) { clearInterval(ui.timer); ui.timer = null; } if (PL) PL.run = false; }
function beep() { try { navigator.vibrate && navigator.vibrate(200); const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(); o.frequency.value = 880; o.connect(a.destination); o.start(); o.stop(a.currentTime + .15); } catch (e) { } }
function tick() {
  PL.left--;
  if (PL.left <= 0) {
    beep(); const seq = seqOf(PL.id), st = seq[PL.i];
    if (!PL.resting && st.rest && PL.i < seq.length - 1) { PL.resting = true; PL.left = st.rest; }
    else { PL.resting = false; PL.i++; if (PL.i >= seq.length) { finishSeance(); return; } PL.left = seq[PL.i].sec; }
    const run = PL.run; clearInterval(ui.timer); ui.timer = null; render(); if (run) { PL.run = true; ui.timer = setInterval(tick, 1000); app.querySelector('[data-act=pPlay]').textContent = 'Pause'; }
    return;
  }
  const t = $('#tm'); if (t) t.textContent = PL.left;
}
function finishSeance() { stopTimer(); const t = today(); S.moves[t] = (S.moves[t] || 0) + C.seances[PL.id].d; S.acts = S.acts || {}; (S.acts[t] = S.acts[t] || []).push({ a: 'Séance Club Clem : ' + C.seances[PL.id].t, m: C.seances[PL.id].d }); save(); PL.done = true; render(); }
function vExos() {
  return `${back('Bouger', 'bouger')}<h2>Les exercices</h2>${Object.entries(C.ex).map(([k, e]) => `<div class="card tap row" data-go="bouger|exo|${k}" style="padding:10px"><img src="${e.img}" class="thumb" style="width:64px;height:64px;background:#fff;object-fit:contain" alt="" loading="lazy"><div class="grow"><div class="serif" style="font-size:17px">${esc(e.n)}</div><div class="small muted">${esc(e.z)}</div></div></div>`).join('')}`;
}
function vExo(k) {
  const e = C.ex[k];
  return `${back('Exercices', 'bouger', 'exos')}<img class="exi" src="${e.img}" alt=""><h2 class="mt">${esc(e.n)}</h2><p class="small muted">${esc(e.z)}</p>
  <div class="card"><ol class="steps">${e.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
  <div class="note">${esc(e.c)}<div class="lab" style="font-style:normal;margin-top:6px">Le conseil de Clem</div></div>
  <div class="card"><span class="lab">Plus facile</span><p style="margin:6px 0 0">${esc(e.f)}</p></div>`;
}

/* ---------- Mon rituel ---------- */
function todayPrises(day = today()) {
  return C.produits.filter(p => S.mine[p.id]).filter(p => {
    if (p.id !== 'gut') return true;
    const n = diffDays(S.mine.gut.start, day); return n < 30 || (n - 30) % 2 === 0;
  });
}
const ESS_M = [['matin', 'Matin'], ['midi', 'Midi'], ['soir', 'Soir'], ['coucher', 'Coucher']];
const essList = () => (L.ess || []).slice().sort((a, b) => ESS_M.findIndex(m => m[0] === a.m) - ESS_M.findIndex(m => m[0] === b.m));
const essOn = (t, id) => !!((L.essT || {})[t] || {})[id];
const essLine = (t, e) => `<div class="check ${essOn(t, e.id) ? 'on' : ''}" data-act="essTake" data-v="${e.id}"><span class="box">${essOn(t, e.id) ? '✓' : ''}</span><span class="ctext grow">${esc(e.n)} <span class="small muted">· ${esc([ESS_M.find(m => m[0] === e.m)[1], e.d].filter(Boolean).join(', '))}</span></span></div>`;
function essCard(t) {
  const xs = essList(), f = ui.essForm;
  return `<div class="card"><span class="lab">Mes essentiels</span>
  <p class="small" style="margin:6px 0 4px;color:var(--txt2)">Ce que tu prends en plus de ton rituel Belles Sœurs : vitamines, magnésium, oméga 3, pilule, traitement… Ajoute-les ici pour avoir toute ta checklist du jour au même endroit.</p>
  ${xs.map(e => `<div class="row" style="gap:6px">${essLine(t, e).replace('class="check', 'style="flex:1" class="check')}<button class="heart" data-act="essRm" data-v="${e.id}" aria-label="Retirer">×</button></div>`).join('')}
  ${f ? `<div class="field mt"><input id="ess_n" placeholder="Ex. : magnésium, pilule…" value="${esc(f.n || '')}" autocomplete="off"></div>
  <p class="lab mt">Quand ?</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${ESS_M.map(([k, l]) => `<button class="chip ${f.m === k ? 'on' : ''}" data-act="essM" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="field mt"><input id="ess_d" placeholder="Dose (facultatif) : 1 gélule, 2 comprimés…" value="${esc(f.d || '')}" autocomplete="off"></div>
  <div class="grid2 mt"><button class="btn ghost sm" data-act="essCancel">Annuler</button><button class="btn sm" data-act="essSave">Enregistrer</button></div>`
  : `<button class="btn ghost full mt" data-act="essOpen">+ Ajouter un essentiel</button>`}</div>`;
}
function keepEss() { const f = ui.essForm; if (!f) return; const n = $('#ess_n'), d = $('#ess_d'); if (n) f.n = n.value; if (d) f.d = d.value; }
function boxDays(id, first) { return id === 'gut' && !first ? 60 : 30; }
function stockLeft(id) {
  const m = S.mine[id]; if (!m) return null;
  const end = boxDays(id, true) + (m.extra || 0) * boxDays(id, false);
  return end - diffDays(m.start, today());
}
function stockEnd(id) { const l = stockLeft(id); return l === null ? null : addDays(today(), l); }
const BOXLV = [['new', "Je viens de l'ouvrir", 30], ['half', 'À peu près à moitié', 15], ['some', 'Il en reste un peu', 7], ['end', 'Presque vide', 2]];
const lvOf = id => { const m = S.mine[id]; if (!m || m.todo) return null; const left = boxDays(id, true) - diffDays(m.start, today()); return left >= 23 ? 'new' : left >= 11 ? 'half' : left >= 5 ? 'some' : 'end'; };
const startFor = (id, lv) => addDays(today(), -(boxDays(id, true) - (BOXLV.find(x => x[0] === lv) || BOXLV[1])[2]));
function stockBlock(id, f) {
  const p = P(id);
  return `<div class="card"><div class="row" style="gap:12px;align-items:center"><img src="${p.img}" alt="" style="width:46px;height:46px;border-radius:12px;object-fit:cover"><span class="serif" style="font-size:19px">${esc(p.name)}</span></div>
  <p class="lab mt">Quand as-tu commencé cette boîte ?</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${[['today', "Je la commence aujourd'hui"], ['date', "J'ai commencé le…"], ['lv', 'Je ne sais plus exactement']].map(([v, l]) => `<button class="chip ${f.mode === v ? 'on' : ''}" data-act="stM" data-v="${id}|${v}">${l}</button>`).join('')}</div>
  ${f.mode === 'date' ? `<input type="date" class="mt" data-std="${id}" value="${f.d || today()}" min="${addDays(today(), -boxDays(id, true))}" max="${today()}" style="width:100%">` : ''}
  ${f.mode === 'lv' ? `<p class="lab mt">Regarde ta boîte : où en est-elle ?</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${BOXLV.map(([v, l]) => `<button class="chip ${f.lv === v ? 'on' : ''}" data-act="stL" data-v="${id}|${v}">${l}</button>`).join('')}</div>` : ''}
  <p class="lab mt">Boîtes d'avance</p><div class="chips" style="flex-wrap:wrap;overflow:visible">${[[0, 'Aucune'], [1, '1'], [2, '2'], [3, '3 ou plus']].map(([v, l]) => `<button class="chip ${f.extra === v ? 'on' : ''}" data-act="stX" data-v="${id}|${v}">${l}</button>`).join('')}</div></div>`;
}
function stockForms(ids) {
  ui.stocks = ui.stocks || {};
  ids.forEach(id => { if (!ui.stocks[id]) { const m = S.mine[id]; ui.stocks[id] = m && !m.todo ? { mode: m.start === today() ? 'today' : 'date', d: m.start, lv: lvOf(id), extra: m.extra || 0 } : { mode: 'today', extra: 0 }; } });
  return ids.map(id => stockBlock(id, ui.stocks[id])).join('');
}
function vStock(id) {
  const ids = id ? [id] : Object.keys(S.mine);
  return `${back('Retour', ui.stockFrom || 'rituel')}<h2>${ids.length > 1 ? 'Où en sont tes boîtes ?' : 'Où en est ta boîte ?'}</h2>
  <p class="muted small">Je te préviendrai quelques jours avant la fin de ta boîte, pour que tu ne sois jamais à court. Si tu ne te souviens plus de la date, regarde simplement ta boîte.</p>
  ${stockForms(ids)}
  <p class="small muted">Par exemple, avec un rituel de 3 mois, tu as 2 boîtes d'avance quand tu commences la première.</p>
  <button class="btn full mt" data-act="stSave" data-v="${id || ''}">C'est bon</button>`;
}
function vRituel() {
  if (ui.sub === 'stock') return vStock(ui.arg);
  if (ui.sub === 'fiche') return vFiche(ui.arg);
  if (ui.sub === 'choix' || !Object.keys(S.mine).length) return vChoix();
  const t = today(), pr = todayPrises(), tk = S.taken[t] || {};
  const low = Object.entries(S.mine).map(([id, m]) => ({ p: P(id), left: stockLeft(id) })).filter(x => x.p && x.left <= 5);
  return `${headBlock()}
  ${low.length ? `<div class="card" style="border-left:3px solid var(--or)"><span class="lab" style="color:var(--or)">Bientôt la fin de ${low.length > 1 ? 'tes boîtes' : 'ta boîte'}</span>
  ${low.map((x, i) => `<div class="row" style="gap:12px;padding:12px 0 ${i < low.length - 1 ? '12px' : '2px'};${i < low.length - 1 ? 'border-bottom:1px solid var(--filet)' : ''}"><img class="prod" src="${x.p.img}" alt=""><div class="grow"><div class="serif" style="font-size:17px">${esc(x.p.name)}</div><div class="small" style="color:var(--or);font-weight:500">${x.left > 0 ? `Encore environ ${x.left} jour${x.left > 1 ? 's' : ''}` : 'Ta boîte doit être terminée'}</div>
    <div class="row small" style="gap:16px;margin-top:6px"><a href="${x.p.link || C.shop}" target="_blank" style="color:var(--brun);font-weight:500;text-decoration:underline;text-underline-offset:3px">Recommander chez Clem</a><button class="link small" data-act="newBox" data-v="${x.p.id}" style="color:var(--sauge-f);font-weight:500">Je l'ai reçue</button></div></div></div>`).join('')}</div>` : ''}
  ${Object.values(S.mine).some(m => m.todo) ? `<div class="card tap" data-act="stAll" style="background:var(--sauge-c);border-color:var(--sauge-c)"><span class="lab" style="color:var(--sauge-f)">10 secondes</span><div class="serif" style="font-size:19px;margin-top:4px">Où en sont tes boîtes ?</div><p class="small" style="margin:4px 0 0;color:var(--txt2)">Dis-moi où tu en es pour que je te prévienne avant la fin de ton stock. →</p></div>` : ''}
  <div class="card"><span class="lab">Mes prises du jour</span>
  ${MOMENTS.map(([m, l]) => { const xs = pr.filter(p => p.moment === m); return xs.length ? `<p class="lab mt" style="color:var(--brun)">${l}</p>` + xs.map(p => `<div class="check ${tk[p.id] ? 'on' : ''}" data-act="take" data-v="${p.id}"><span class="box">${tk[p.id] ? '✓' : ''}</span><img class="prod" src="${p.img}" alt=""><span class="ctext grow">${esc(p.name)}<br><span class="small muted">${esc(p.dose)}</span></span></div>`).join('') : ''; }).join('')}
  ${S.mine.gut && !pr.find(p => p.id === 'gut') ? '<p class="small muted mt">Gut & Balance : pas de prise aujourd’hui, on est en un jour sur deux.</p>' : ''}
  </div>
  ${essCard(t)}
  <div class="card"><span class="lab">${cap(MOIS[dayNow().getMonth()])}</span>${calendar()}</div>
  <div class="row between mt2"><h3>Mes compléments</h3><button class="link" data-go="rituel|choix|">Modifier</button></div>
  ${C.produits.filter(p => S.mine[p.id]).map(p => `<div class="card tap row" data-go="rituel|fiche|${p.id}" style="padding:12px"><img class="prod" src="${p.img}" alt=""><div class="grow"><div class="serif" style="font-size:17px">${esc(p.name)}</div><div class="small muted">${stockLeft(p.id) > 0 ? `Stock : environ ${stockLeft(p.id)} jour${stockLeft(p.id) > 1 ? 's' : ''}` : 'Stock terminé'}</div></div><span class="muted">›</span></div>`).join('')}
  <h3 class="mt2">Toute la gamme</h3>
  ${C.produits.map(p => `<div class="card tap row" data-go="rituel|fiche|${p.id}" style="padding:12px"><img class="prod" src="${p.img}" alt=""><div class="grow"><div class="serif" style="font-size:17px">${esc(p.name)}</div><div class="small muted">${esc(cap(p.phrase || ''))}</div></div><span class="muted">›</span></div>`).join('')}
  <a class="btn full mt" href="${C.shop}" target="_blank">Commander chez Clem</a>
  <p class="fine mt">Les compléments alimentaires ne remplacent pas une alimentation variée et équilibrée ni un mode de vie sain. Ne pas dépasser la dose journalière recommandée. Tenir hors de portée des enfants.</p>`;
}
function calendar() {
  const d = dayNow(), y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate();
  const off = (first.getDay() + 6) % 7; let h = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<div class="small muted">${x}</div>`).join('') + '<div></div>'.repeat(off);
  for (let i = 1; i <= n; i++) {
    const k = `${y}-${pad(m + 1)}-${pad(i)}`, pr = todayPrises(k), tk = S.taken[k] || {}, c = pr.filter(p => tk[p.id]).length;
    h += `<div class="d ${pr.length && c === pr.length ? 'ok' : c ? 'part' : ''} ${k === today() ? 'today' : ''}">${i}</div>`;
  }
  return `<div class="cal mt">${h}</div>`;
}
function vChoix() {
  const has = Object.keys(S.mine).length;
  return `${has ? back('Mon rituel', 'rituel') : headBlock()}<h2 class="${has ? '' : 'mt'}">Quels compléments prends-tu ?</h2>
  <p class="muted small">Coche ceux que tu as commencés. Je te rappelle tes prises et je te préviens quand ta boîte arrive à sa fin.</p>
  <div class="pgrid mt">${C.produits.map(p => `<div class="card ${S.mine[p.id] ? 'on' : ''}" data-act="toggleMine" data-v="${p.id}">${S.mine[p.id] ? '<span class="tick">✓</span>' : ''}<img src="${p.img}" alt=""><div class="small" style="margin-top:6px">${esc(p.name)}</div></div>`).join('')}</div>
  <button class="btn full mt2" ${Object.values(S.mine).some(m => m.todo) ? 'data-act="stAll"' : 'data-go="rituel||"'}>C'est bon</button>`;
}
function vFiche(id) {
  const p = P(id); const sec = (l, k) => p[k] ? `<div class="card"><span class="lab">${l}</span><p style="margin:6px 0 0">${esc(cap(p[k]))}</p></div>` : '';
  return `${back('Mon rituel', 'rituel')}<img class="hero" src="${p.img}" style="aspect-ratio:1" alt="">
  <h1 class="mt">${esc(p.name)}</h1><p class="muted">${esc(cap(p.phrase || ''))}</p>
  ${sec('Pour qui', 'pourqui')}${sec("Ce qu'il fait", 'fait')}${sec('Les actifs clés', 'actifs')}${sec('Comment le prendre', 'comment')}
  ${p.note ? `<div class="note">${esc(p.note)}<div class="lab" style="font-style:normal;margin-top:6px">La note de Clem</div></div>` : ''}
  ${S.mine[id] ? `<div class="card row between" style="background:var(--sauge-c);border-color:var(--sauge-c)"><div><span class="lab" style="color:var(--sauge-f)">Mon stock</span><div>${stockLeft(id) > 0 ? `Environ ${stockLeft(id)} jour${stockLeft(id) > 1 ? 's' : ''}` : 'Terminé'}</div></div><button class="link" data-act="stEdit" data-v="${id}">Modifier</button></div>` : ''}
  <button class="btn ${S.mine[id] ? 'ghost' : ''} full mt" data-act="toggleMine" data-v="${id}">${S.mine[id] ? 'Retirer de mon rituel' : 'Ajouter à mon rituel'}</button>
  ${id === 'collagene' && bsdPhase() ? bsdFiche(bsdPhase()) : ''}
  <a class="btn ${id === 'collagene' && bsdPhase() === 'pendant' ? '' : 'soft'} full mt" href="${p.link || C.shop}" target="_blank">${id === 'collagene' && bsdPhase() === 'pendant' ? "J'en profite" : 'Commander chez Clem'}</a>
  ${p.precautions ? `<p class="fine mt2"><b>Précautions.</b> ${esc(p.precautions)}</p>` : ''}
  <p class="fine">Les compléments alimentaires ne remplacent pas une alimentation variée et équilibrée ni un mode de vie sain. Ne pas dépasser la dose journalière recommandée. Tenir hors de portée des enfants.</p>`;
}

/* ---------- Mon journal ---------- */
const FEEL = [['e', 'Énergie', ['À plat', 'Fatiguée', 'Correcte', 'En forme', 'Au top']], ['s', 'Sommeil', ['Très mauvaise nuit', 'Nuit agitée', 'Nuit correcte', 'Bonne nuit', 'Nuit réparatrice']],
  ['d', 'Digestion', ['Très inconfortable', 'Ballonnée', 'Correcte', 'Bonne', 'Ventre léger']], ['c', 'Envies de sucré', ['Aucune', 'Légères', 'Présentes', 'Fortes', 'Irrésistibles']]];
function vJournal() {
  if (!L.sucreV2) { Object.values(L.journal).forEach(j => { if (j && j.c) j.c = 6 - j.c; }); L.sucreV2 = 1; save(); }
  if (ui.sub === 'guide') return vGuide();
  if (ui.sub === 'note') return vNote();
  const d = ui.jday || today(), j = L.journal[d] || {};
  return `${headBlock()}
  <div class="row between"><button class="heart" data-act="jday" data-v="-1">‹</button><span class="lab">${esc(longDate(d))}</span><button class="heart" data-act="jday" data-v="1" ${d === today() ? 'disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="card"><span class="lab">Mon ressenti</span>
  ${FEEL.map(([k, l, w]) => `<div style="padding:10px 0;border-bottom:1px solid var(--filet)"><div class="row between"><span>${l}</span><div class="dots">${[1, 2, 3, 4, 5].map(n => `<button class="${(j[k] || 0) >= n ? 'on' : ''}" data-act="feel" data-v="${k}|${n}" aria-label="${esc(w[n - 1])}"></button>`).join('')}</div></div>
  <div class="small" style="text-align:right;margin-top:4px;color:${j[k] ? 'var(--brun)' : 'var(--taupe)'}">${j[k] ? esc(w[j[k] - 1]) : esc(w[0]) + ' → ' + esc(w[4])}</div></div>`).join('')}
  ${j.note || ui.jnOpen === d ? `<div style="padding-top:12px"><span class="small muted">Un mot sur ta journée</span><textarea id="jnote" placeholder="Ce que j'ai remarqué aujourd'hui…" style="margin-top:6px;min-height:46px;height:auto" rows="2">${esc(j.note || '')}</textarea></div>` : `<button class="link small" data-act="jnOpen" style="margin-top:12px">+ Un mot sur ta journée ? (facultatif)</button>`}</div>
  ${cycleCard(d)}
  ${weekCard()}
  <div class="card"><span class="lab">Mes 14 derniers jours</span>${chart()}</div>
  ${notesCard()}
  <div class="card"><div class="row between"><span class="lab">Mes mesures</span><button class="toggle ${L.showMes ? 'on' : ''}" data-act="showMes" aria-label="Afficher"></button></div>
  ${L.showMes ? `    <div class="grid2 mt">${[['poids', 'Poids', 'kg'], ['taille', 'Tour de taille', 'cm'], ['hanches', 'Tour de hanches', 'cm'], ['cuisse', 'Tour de cuisse', 'cm']].map(([k, l, u]) => `<div class="field"><label>${l}</label><div class="unit"><input id="m_${k}" inputmode="decimal" placeholder="..."><span>${u}</span></div></div>`).join('')}</div>
    <button class="btn full mt" data-act="saveMes">Enregistrer</button>
    <p class="center mt"><button class="link" data-go="journal|guide|">Comment prendre mes mensurations ?</button></p>
    ${L.mesures.length ? `<ul class="clean mt">${L.mesures.slice().reverse().slice(0, 8).map(m => `<li class="small"><b>${parse(m.date).getDate()} ${MOIS[parse(m.date).getMonth()]}</b> · ${['poids', 'taille', 'hanches', 'cuisse'].filter(k => m[k]).map(k => m[k] + (k === 'poids' ? ' kg' : ' cm') + ' ' + ({ poids: '', taille: 'taille', hanches: 'hanches', cuisse: 'cuisse' }[k])).join(' · ')}</li>`).join('')}</ul>` : ''}`
      : '<p class="fine">Tes mesures sont masquées.</p>'}</div>`;
}

function weekCard() {
  const t = today(), days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const rit = d => !!(S.taken[d] && Object.values(S.taken[d]).some(Boolean));
  const meal = d => dayHas(d), mv = d => (S.moves[d] || 0) > 0;
  const cell = on => `<span style="display:flex;justify-content:center"><i style="width:10px;height:10px;border-radius:50%;${on ? 'background:var(--sauge)' : 'border:1.5px solid var(--filet)'}"></i></span>`;
  const G = 'display:grid;grid-template-columns:1fr repeat(7,20px) 56px;align-items:center;gap:0 4px;padding:9px 0';
  const row = (lab, f, txt) => `<div style="${G};border-top:1px solid var(--filet)"><span style="white-space:nowrap">${lab}</span>${days.map(d => cell(f(d))).join('')}<b class="small" style="text-align:right;color:var(--or)">${txt}</b></div>`;
  const nR = days.filter(rit).length, nM = days.filter(meal).length, mins = days.reduce((a, d) => a + (S.moves[d] || 0), 0);
  const md = days.filter(meal), prot = md.length ? Math.round(md.reduce((a, d) => a + dayTotal(d).p, 0) / md.length) : 0;
  const wd = days.filter(d => S.water && S.water[d]), eau = wd.length ? (wd.reduce((a, d) => a + S.water[d], 0) * 0.25 / wd.length).toFixed(1).replace('.', ',') : null;
  const avg = k => { const v = days.map(d => (L.journal[d] || {})[k]).filter(Boolean); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0; };
  const fe = FEEL.map(([k, l, w]) => { const a = avg(k); return a ? `<div class="row between small" style="padding:3px 0"><span class="muted">${l}</span><b>${esc(w[a - 1])}</b></div>` : ''; }).join('');
  const p0 = parse(days[0]), p6 = parse(t);
  const mot = nR >= 6 ? "Ton rituel est bien installé, c'est ta régularité qui fera la différence." : nR >= 4 ? 'Belle semaine ! Ancre ton rituel au même moment chaque jour pour ne plus y penser.' : 'Chaque jour compte, on repart ensemble cette semaine.';
  return `<div class="card"><div class="row between"><span class="lab">Ma semaine</span><span class="small muted">${p0.getDate()} ${p0.getMonth() !== p6.getMonth() ? MOIS[p0.getMonth()] + ' ' : ''}→ ${p6.getDate()} ${MOIS[p6.getMonth()]}</span></div>
  <div style="${G};padding-top:12px"><span></span>${days.map(d => `<span class="muted" style="text-align:center;font-size:11px">${JOURS[parse(d).getDay()][0].toUpperCase()}</span>`).join('')}<span></span></div>
  ${row('Rituel', rit, `${nR}/7`)}${row('Repas', meal, `${nM}/7`)}${row('Bouger', mv, `${mins} min`)}
  <div class="row" style="border-top:1px solid var(--filet);padding-top:12px;gap:24px"><div><span class="small muted">Protéines</span><div class="serif" style="font-size:30px;color:var(--or)">${prot ? prot + ' g' : '–'}<span class="small muted" style="font-family:Jost"> /jour</span></div></div><div><span class="small muted">Hydratation</span><div class="serif" style="font-size:30px;color:var(--or)">${eau ? eau + ' L' : '–'}<span class="small muted" style="font-family:Jost"> /jour</span></div></div></div>
  ${fe ? `<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--filet)"><span class="small muted">Mon ressenti moyen</span>${fe}</div>` : ''}
  <p class="small muted" style="margin:12px 0 0;font-style:italic">« ${mot} » Clem</p></div>`;
}
// Cycle : uniquement sur le téléphone (L), aucune prédiction, juste le jour du cycle
const rgList = () => (L.regles || []).slice().sort();
function cycleDay(d) { const st = rgList().filter(x => x <= d).pop(); return st ? { st, n: diffDays(st, d) + 1 } : null; }
function cycleCard(d) {
  const c = cycleDay(d), l = rgList(), prev = l.filter(x => !c || x < c.st).pop();
  const lenPrev = c && prev ? diffDays(prev, c.st) : 0;
  const on = L.showCycle !== false;
  if (!on) return `<div class="card"><div class="row between"><span class="lab">Mon cycle</span><button class="toggle" data-act="showCycle" aria-label="Afficher"></button></div><p class="fine" style="margin-bottom:0">Le suivi du cycle est masqué. Active-le quand tu veux.</p></div>`;
  return `<div class="card"><div class="row between"><span class="lab">Mon cycle</span><button class="toggle on" data-act="showCycle" aria-label="Masquer"></button></div>
  ${c ? `<div class="row" style="gap:12px;margin-top:10px;align-items:center"><span style="flex-shrink:0;width:58px;height:58px;border-radius:50%;background:#F3E6E1;color:#9A5B4B;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1"><span style="font-size:10px;letter-spacing:.08em">JOUR</span><span class="serif" style="font-size:24px">${c.n}</span></span>
    <div class="small">Jour ${c.n} de ton cycle<br><span class="muted">Règles commencées le ${dateCourte(c.st)}${lenPrev ? ` · cycle précédent : ${lenPrev} jours` : ''}</span></div></div>`
    : `<p class="small muted" style="margin:8px 0 0">Note le premier jour de tes règles pour savoir en un coup d'œil à quel jour de ton cycle tu en es.</p>`}
  <p class="small" style="margin:14px 0 6px">Premier jour de mes règles</p>
  <div class="row" style="gap:8px"><input type="date" id="rgIn" value="${d}" max="${today()}" style="flex:1;min-width:0"><button class="btn" data-act="rgSave" style="flex-shrink:0;padding-left:18px;padding-right:18px">OK</button></div>
  ${l.length ? `<details class="mt"><summary class="small muted">Mes dates (${l.length})</summary><ul class="clean">${l.slice().reverse().slice(0, 12).map(x => `<li class="row between small"><span>${dateCourte(x)} ${parse(x).getFullYear()}</span><button class="link small" data-act="rgDel" data-v="${x}">Retirer</button></li>`).join('')}</ul></details>` : ''}
  </div>`;
}
function rgAdd(x) { if (!x || x > today()) return; L.regles = [...new Set([...(L.regles || []), x])].sort(); save(); render(); }
// Mes notes : carnet libre, uniquement sur le téléphone (L)
const notesL = () => (L.notes || []).slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.u - a.u);
function notesCard() {
  const n = notesL();
  return `<div class="card"><div class="row between"><span class="lab">Mes notes</span><button class="link small" data-act="noteNew">+ Nouvelle note</button></div>
  ${n.length ? n.map(x => `<div class="tap" data-act="noteOpen" data-v="${x.id}" style="padding:12px 0;border-bottom:1px solid var(--filet);cursor:pointer"><div class="row between"><b style="font-weight:500">${x.pin ? '📌 ' : ''}${esc(x.t || 'Sans titre')}</b><span class="small muted" style="flex-shrink:0;margin-left:8px">${dateCourte(iso(new Date(x.u)))}</span></div>${x.x ? `<div class="small muted" style="margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.x.split('\n')[0])}</div>` : ''}</div>`).join('')
    : `<p class="small muted" style="margin:8px 0 0">Un carnet rien qu'à toi, pour y mettre tout ce que tu veux : tes rendez-vous, les questions à poser à ton médecin, tes idées de recettes, tes envies, tes petites victoires, ce qui te fait du bien…</p>`}
  </div>`;
}
function vNote() {
  const x = (L.notes || []).find(n => n.id === ui.nid) || { t: '', x: '' };
  return `${back('Mon journal', 'journal')}<h2>${x.id ? 'Ma note' : 'Nouvelle note'}</h2>
  <div class="card"><input id="nt" placeholder="Titre" value="${esc(x.t)}" maxlength="80" style="width:100%;font-size:17px">
  <textarea id="nx" class="mt" placeholder="Écris ce que tu veux…" style="min-height:260px">${esc(x.x)}</textarea>
  <button class="btn full mt" data-act="noteSave">Enregistrer</button>
  ${x.id ? `<div class="row between mt"><button class="link small" data-act="notePin">${x.pin ? 'Désépingler' : '📌 Épingler en haut'}</button><button class="link small" data-act="noteDel" style="color:#9A5B4B">Supprimer</button></div>` : ''}
  </div>`;
}
function noteKeep() {
  const t = ($('#nt') || {}).value || '', x = ($('#nx') || {}).value || '';
  if (!t.trim() && !x.trim()) return null;
  L.notes = L.notes || [];
  let n = L.notes.find(n => n.id === ui.nid);
  if (!n) { n = { id: 'n' + Date.now().toString(36), pin: 0 }; L.notes.push(n); ui.nid = n.id; }
  n.t = t.trim(); n.x = x; n.u = Date.now(); save(); return n;
}
function chart() {
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 13));
  const W = 300, H = 54, x = i => 8 + i * (W - 16) / 13, y = v => H - 8 - (v - 1) * (H - 16) / 4;
  const COL = { e: '#3B2314', s: '#B08D57', d: '#8A9A7B', c: '#C07A5A' };
  const row = ([k, l, w]) => {
    const pts = days.map((d, i) => L.journal[d] && L.journal[d][k] ? [x(i), y(L.journal[d][k])] : null).filter(Boolean);
    return `<div style="padding:10px 0 4px;border-bottom:1px solid var(--filet)"><div class="row between small"><span>${esc(l)}</span><span class="muted" style="font-size:11px">${esc(w[0])} → ${esc(w[4])}</span></div>
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;margin-top:4px">${[1, 3, 5].map(v => `<line x1="8" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}" stroke="#EDE3D3"/>`).join('')}
    ${pts.length > 1 ? `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${COL[k]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
    ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${COL[k]}"/>`).join('')}</svg></div>`;
  };
  return FEEL.map(row).join('') + `<div class="row between small muted" style="margin-top:6px"><span>il y a 14 jours</span><span>aujourd'hui</span></div>`;
}
const SIL = `<svg width="140" height="262" viewBox="0 0 140 262" role="img" aria-label="Dessin d'une silhouette de femme indiquant où prendre le tour de taille, de hanches et de cuisse" style="flex-shrink: 0"> <path d="M63 18 C60 26 61 36 66 41 C68.5 43.6 72 43.6 75 41 C80 36 81 26 78 18 C75 12.6 66 12.6 63 18 Z" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M65.5 48 C58 50 49 51 46 56 C42 64 41 78 40 92 C39 104 38 116 37 126 C36 130 34.5 136 36.5 139.5 C38.5 141.5 41 138 41.2 133.5 C41.8 130 43 128 43.2 124 C45 112 46.5 98 48 84 C49 77 49.6 71 50 66" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M 74.5 48 C 82 50 91 51 94 56 C 98 64 99 78 100 92 C 101 104 102 116 103 126 C 104 130 105.5 136 103.5 139.5 C 101.5 141.5 99 138 98.8 133.5 C 98.2 130 97 128 96.8 124 C 95 112 93.5 98 92 84 C 91 77 90.4 71 90 66" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M50 66 C52 76 55.5 84 55 92 C53 100 46.5 108 45.5 118 C44.5 134 46.5 150 48.5 166 C50 186 51.5 210 52.5 228 C53 236 53 242 53 246 C52.5 250 50.5 253.5 53 255.5 L61 255.5 C62 252 62.2 248 62 244 C62.5 222 64 190 66 160 C67 146 68 136 70 129" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M 90 66 C 88 76 84.5 84 85 92 C 87 100 93.5 108 94.5 118 C 95.5 134 93.5 150 91.5 166 C 90 186 88.5 210 87.5 228 C 87 236 87 242 87 246 C 87.5 250 89.5 253.5 87 255.5 L 79 255.5 C 78 252 77.8 248 78 244 C 77.5 222 76 190 74 160 C 73 146 72 136 70 129" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M61 11 C53 21 52.5 40 54.5 50 C55.5 56 53.5 61 50.5 65" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M 79 11 C 87 21 87.5 40 85.5 50 C 84.5 56 86.5 61 89.5 65" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M61 11 C66 3.5 75 3 79 11" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M66.5 42 L65.5 48 M74 42 L74.5 48" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M53.5 69 C57 76 64 76.5 68 71 M72 71 C76 76.5 83 76 86.5 69" fill="none" stroke="#6F5F4F" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/> <path d="M44 92 H96" stroke="#3B2314" stroke-width="1.3" stroke-dasharray="3 3"/> <path d="M34 118 H106" stroke="#3B2314" stroke-width="1.3" stroke-dasharray="3 3"/> <path d="M38 148 H70" stroke="#3B2314" stroke-width="1.3" stroke-dasharray="3 3"/> <circle cx="112" cy="92" r="9" fill="#3B2314"/><text x="112" y="96" text-anchor="middle" font-family="Jost, sans-serif" font-size="11" fill="#FCFAF2">1</text> <circle cx="120" cy="118" r="9" fill="#3B2314"/><text x="120" y="122" text-anchor="middle" font-family="Jost, sans-serif" font-size="11" fill="#FCFAF2">2</text> <circle cx="26" cy="148" r="9" fill="#3B2314"/><text x="26" y="152" text-anchor="middle" font-family="Jost, sans-serif" font-size="11" fill="#FCFAF2">3</text> </svg>`;
function vGuide() {
  const step = (n, t, d) => `<div class="row" style="align-items:flex-start;gap:12px;padding:10px 0;border-bottom:1px solid var(--filet)"><span style="width:26px;height:26px;border-radius:50%;background:var(--brun);color:var(--ivoire);display:flex;align-items:center;justify-content:center;font-size:13px;flex:none">${n}</span><div><b>${t}</b><div class="small muted">${d}</div></div></div>`;
  return `${back('Mon journal', 'journal')}<h2>Bien prendre mes mensurations</h2>
  <div class="card"><div class="center">${SIL}</div>
  ${step(1, 'Tour de taille', "À l'endroit le plus fin, environ deux doigts au-dessus du nombril.")}
  ${step(2, 'Tour de hanches', "À l'endroit le plus large des fesses, pieds joints.")}
  ${step(3, 'Tour de cuisse', 'Au plus large, juste sous la fesse. Toujours la même jambe.')}</div>
  <div class="card"><span class="lab">Mes astuces</span><ul class="clean mt">
  <li>Le matin, avant le petit-déjeuner, toujours dans les mêmes conditions.</li>
  <li>Un mètre ruban souple, bien à plat, sans serrer.</li>
  <li>Debout, détendue, sans rentrer le ventre.</li>
  <li>Une fois toutes les deux semaines suffit, ton corps change plus lentement qu'on ne le croit.</li></ul></div>`;
}

/* ---------- Mes guides (ebook Mon Programme) ---------- */
const gP = t => `<p style="line-height:1.6;margin:0 0 12px">${t}</p>`;
const gH = t => `<span class="lab" style="display:block;margin:18px 0 8px;color:var(--or)">${t}</span>`;
const gL = a => `<ul class="clean" style="margin:0 0 12px">${a.map(x => `<li style="line-height:1.5">${x}</li>`).join('')}</ul>`;
const gBox = (t, d) => `<div style="background:var(--lin);border-radius:12px;padding:14px 16px;margin:0 0 12px"><b style="color:var(--brun)">${t}</b><p class="small" style="margin:6px 0 0;line-height:1.5">${d}</p></div>`;
const gDuo = (a, b, ta = 'On fait', tb = 'On évite') => `<div class="grid2" style="margin:0 0 12px"><div style="background:var(--lin);border-radius:12px;padding:12px 14px"><span class="lab" style="color:var(--sauge-f)">✓ ${ta}</span>${gL(a)}</div><div style="background:var(--lin);border-radius:12px;padding:12px 14px"><span class="lab" style="color:var(--brun)">✗ ${tb}</span>${gL(b)}</div></div>`;
const gCP = (pid, nom, d, quand) => `<div style="border:1.5px solid var(--or);border-radius:14px;padding:14px 16px;margin:16px 0 12px"><span class="lab" style="color:var(--or)">✦ Coup de pouce</span><div class="serif" style="font-size:19px;margin-top:6px">${nom}</div><p class="small" style="margin:6px 0 0;line-height:1.5">${d}</p>${quand ? `<p class="small muted" style="margin:6px 0 0">→ ${quand}</p>` : ''}<button class="link" style="margin-top:8px" data-go="rituel|fiche|${pid}">Voir la fiche ›</button></div>`;
const GUIDES = [
 { id: 'corps', t: 'Comprendre mon corps', d: 'Les bases pour avancer sans te priver', items: [
  { id: 'macros', t: 'Les macronutriments', html: () => gP("Avancer durablement ne se joue pas dans la privation, mais dans la compréhension. Ton corps est une mécanique de précision : lui donner les bons carburants, au bon moment, c'est la base de tout changement qui dure.") +
    gBox('Les protéines · repère ~70 g par jour', 'Essentielles à la satiété, aux muscles et au bon fonctionnement de tes cellules. Elles évitent la fonte musculaire quand ton corps change.') +
    gBox('Les glucides · repère ~260 g par jour', "Ta principale source d'énergie. Privilégie les glucides complexes à index glycémique bas : céréales complètes, légumineuses.") +
    gBox('Les lipides · repère ~70 g par jour', "Indispensables, même pour mincir. Les bons gras (oméga 3, huiles végétales) soutiennent le métabolisme, la peau et l'équilibre hormonal.") +
    gBox('Les micronutriments', "Vitamines, minéraux, oligo-éléments : ils orchestrent tout. Une assiette colorée et variée t'en apporte suffisamment, les compléments comblent les manques.") },
  { id: 'ig', t: "Les glucides et l'index glycémique", html: () => gP("L'index glycémique (IG) mesure la vitesse à laquelle un aliment fait monter ta glycémie. Plus il est élevé, plus le pic d'insuline est fort, et plus le stockage des graisses est favorisé.") +
    gBox('IG faible (moins de 55) : à privilégier', 'Lentilles, pois chiches, haricots rouges · noix, amandes, cacahuètes · quinoa, riz complet · chocolat noir 70 % · pomme, poire, kiwi, myrtilles, agrumes · légumes verts.') +
    gBox('IG moyen (55 à 70) : avec modération', "Pâtes complètes · riz blanc · flocons d'avoine · pain complet · coulis de tomate · banane mûre.") +
    gBox('IG élevé (plus de 70) : à limiter', 'Pâtes blanches bien cuites · galettes de riz · raisins secs, dattes · pain blanc, pain de mie · bonbons, biscuits industriels · céréales sucrées · sodas et jus de fruits.') +
    gP("<b>À retenir :</b> manger à IG bas, c'est la réponse la plus directe aux fringales.") +
    gCP('antisucres', 'Anti-Sucres', "Il aide à réguler le pic de glucose après le repas et à réduire les envies de sucre.", 'Avant le repas le plus important de la journée') },
  { id: 'proteines', t: 'Protéines et bons gras', html: () => gP("Les protéines sont précieuses : elles rassasient durablement et préservent tes muscles. Tu peux les trouver dans l'animal comme dans le végétal.") +
    gBox('Protéines animales', 'Viandes blanches, poissons, œufs, produits laitiers. Des sources complètes : préfère les versions de qualité (Label Rouge, bio, poissons sauvages).') +
    gBox('Protéines végétales', "Lentilles, pois chiches, tofu, tempeh, céréales complètes. À combiner entre elles pour un apport complet.") +
    gH('Choisir les bons gras') +
    gBox('Oméga 3', 'Poissons gras (saumon, sardines, maquereau), noix, graines de lin, huile de colza. Anti-inflammatoires, essentiels au cerveau et aux hormones.') +
    gBox('Oméga 6', "Huile de tournesol, soja, noix. Nécessaires mais souvent trop présents dans notre alimentation : à équilibrer avec les oméga 3.") +
    gBox('Oméga 9', "Huile d'olive, avocat, amandes. Protecteurs du cœur. L'huile d'olive est à privilégier au quotidien.") },
  { id: 'vitamines', t: 'Les vitamines essentielles', html: () => gP("Ton corps ne sait pas fabriquer seul la plupart des vitamines. Chacune a un rôle précis : métabolisme, peau, immunité, hormones.") +
    gBox('Vitamine A', 'Peau, protection contre le vieillissement cutané. Carottes, patate douce, mangue, foie.') +
    gBox('Vitamine B2', 'Énergie, métabolisme des graisses et des glucides. Œufs, produits laitiers, amandes, champignons.') +
    gBox('Vitamine B5', "Métabolisme énergétique. Champignons, poulet, avocat, œufs, légumineuses.") +
    gBox('Vitamine B12', 'Cellules et système nerveux. Viandes, poissons, fruits de mer, produits laitiers.') +
    gBox('Vitamine C', 'Collagène, renouvellement cellulaire, immunité. Agrumes, kiwi, poivron rouge, brocoli.') +
    gBox('Vitamine D', "Os, immunité, humeur. Le soleil (15 à 20 min par jour), les poissons gras, le jaune d'œuf.") +
    gBox('Vitamine E', 'Antioxydant puissant pour la peau. Noix, amandes, avocat, huile de germe de blé.') +
    gBox('Sélénium et zinc', 'Le sélénium soutient la thyroïde, le zinc protège la peau et l\'immunité. Noix du Brésil, fruits de mer.') },
  { id: 'eau', t: 'Superaliments et eau', html: () => gH("L'eau, ton premier geste") +
    gP("Ton corps est composé à 70 % d'eau, et tu en perds 2,5 à 3 litres toutes les 24 heures. L'eau soutient le métabolisme, la circulation, l'élimination et la qualité de ta peau. <b>Objectif : 2 litres minimum par jour.</b>") +
    gBox('Les bonnes boissons', "Eau plate ou gazeuse · tisanes · thé vert (antioxydant et drainant) · eau citronnée le matin à jeun · bouillons de légumes maison.") +
    gH('Les superaliments') +
    gP("Thé vert · safran · pamplemousse · pomme · konjac · psyllium · graines de chia · fromage blanc · légumineuses · fruits oléagineux · vinaigre de cidre · myrtilles · légumes à feuilles vertes · agrumes · oignons.") +
    gCP('daily', 'Daily Superfood', "115 nutriments essentiels, riches en protéines, vitamines, minéraux et antioxydants, pour faire le plein le matin et accompagner la détox de ton organisme.", 'Le matin, au petit-déjeuner') },
  { id: 'sucre', t: "L'addiction au sucre", html: () => gP("Ce n'est pas une question de volonté, c'est de la biochimie. Quand tu manges du sucre, ton cerveau libère de la dopamine, la molécule du plaisir, et il en réclame de plus en plus. En parallèle, le sucre provoque un pic d'insuline puis une chute de glycémie : le fameux coup de barre. Et la solution instinctive, c'est de reprendre du sucre. Le piège est refermé.") +
    gH('4 stratégies pour t\'en libérer') +
    gL(["<b>Des protéines au petit-déjeuner</b> : elles stabilisent ta glycémie dès le matin et calment les envies toute la journée.", "<b>Ne saute aucun repas</b> : la faim est le premier déclencheur des compulsions sucrées.", "<b>Repère tes déclencheurs</b> : stress, ennui, fatigue. Le sucre répond souvent à une émotion, pas à une vraie faim.", "<b>Remplace, ne supprime pas</b> : chocolat noir 70 %, fruits, oléagineux. La privation totale amplifie toujours le manque."]) +
    gCP('antisucres', 'Anti-Sucres', "Mûrier blanc breveté, pépins de raisin et chrome pour aider à réguler le pic de glucose, réduire les envies de sucre et soutenir le GLP-1 (hormone de la satiété).", 'Avant le repas le plus important de la journée') },
  { id: 'hormones', t: 'Hormones et silhouette', html: () => gP("Tu manges bien, tu bouges, et pourtant ça stagne ? Avant de te remettre en question, regarde du côté de tes hormones.") +
    gBox('Le cortisol, l\'hormone du stress', "Quand il reste élevé, il favorise le stockage au niveau du ventre et ouvre l'appétit. Gérer ton stress fait partie du chemin.") +
    gBox("L'insuline, l'hormone du stockage", "Une glycémie en montagnes russes, c'est un signal répété de « stockage ». Manger à IG bas est la réponse la plus directe.") +
    gBox('Œstrogènes et progestérone', "Les déséquilibres du cycle modifient la répartition des graisses et la rétention d'eau. L'alimentation peut aider à les équilibrer.") +
    gBox('Leptine et ghréline', "La leptine (satiété) et la ghréline (faim) dépendent directement de ton sommeil. Mal dormir, c'est avoir physiquement plus faim.") +
    gCP('mood', 'Mood & Stress', "Il accompagne la résistance au stress et la qualité du sommeil, pour désamorcer le stockage au niveau du ventre lié au cortisol.", 'Le soir, avant le coucher') +
    gCP('equilibre', 'Équilibre Féminin', "Sauge, houblon, cyprès, alchémille et prêle pour accompagner les fluctuations hormonales et la rétention d'eau.", 'Dès les premiers déséquilibres du cycle') },
  { id: 'progressif', t: 'Avancer pas à pas', html: () => gP("Au début, la motivation est forte : on veut tout bien faire, tout de suite. Tout cuisiner maison, supprimer le sucre, suivre toutes les recommandations en même temps. Mais entre le travail, la famille, la fatigue et les imprévus, cette exigence devient vite une pression. La charge mentale monte, la frustration arrive, et on abandonne. Ce qui fonctionne vraiment, c'est la progression.") +
    gH('Une habitude à la fois') +
    gL(['Ajouter des légumes à un repas que tu fais déjà', 'Améliorer ton petit-déjeuner en priorité', 'Avoir une collation simple à portée de main', 'Cuisiner un peu plus souvent, sans viser la perfection']) +
    gBox('Organiser tes repas', "Prendre un peu de temps pour y penser évite beaucoup de choix rapides. Fais ta liste de courses, garde des aliments simples à la maison.") +
    gBox('Écouter ton corps', "Apprends à reconnaître ta vraie faim, ta satiété et tes envies émotionnelles. C'est plus utile que n'importe quelle règle rigide.") +
    gBox('Ne pas chercher la perfection', "Personne ne mange parfaitement tous les jours. Ce qui compte, c'est ce que tu fais la plupart du temps, pas les exceptions.") +
    gP("<b>Les petits changements répétés deviennent des automatismes. Et ce sont eux qui transforment vraiment ton quotidien.</b>") }
 ] },
 { id: 'forme', t: 'Ma forme', d: 'Sommeil, stress et mouvement', items: [
  { id: 'sommeil', t: 'Le sommeil, ton allié méconnu', html: () => gP("Le manque de sommeil ralentit le métabolisme, fait monter le cortisol et stimule la faim. La régénération de tes cellules fonctionne moins bien, et la fatigue pousse au grignotage et à moins bouger.") +
    gBox('Ce que le sommeil t\'apporte', "Récupération physique et mentale · régénération des cellules et des muscles · concentration et mémoire · énergie · régulation du stress et des hormones.") +
    gDuo(['Dormir 7 à 9 h, à horaires fixes', 'Bouger dans la journée', 'Un rituel de détente le soir', 'Une chambre sombre et fraîche (18-19 °C)'], ["Les écrans jusqu'à l'endormissement", 'Les boissons énergisantes le soir', 'Les nuits courtes à répétition', 'Les siestes de plus de 20 min']) +
    gBox('Mes astuces', "Pas d'écran 1 h avant de dormir · 10 à 15 min d'étirements le soir · pas de caféine après 14 h · le même rituel de coucher chaque soir.") +
    gCP('mood', 'Mood & Stress', "Il agit sur l'humeur, la résistance au stress et la qualité du sommeil.", 'Le soir, avant le coucher') },
  { id: 'stress', t: 'Stress et activité physique', html: () => gH("Le stress, l'ennemi silencieux") +
    gP("Un cortisol qui reste élevé est l'un des premiers freins quand on veut mincir, surtout au niveau du ventre. Prendre soin de ton stress est aussi important que ton alimentation.") +
    gBox('Mes solutions anti-stress', "Écrire un journal · écouter de la musique · planifier, s'organiser · faire une pause pour toi · des exercices de respiration (dans l'onglet Bouger) · une journée 100 % toi · faire du sport · parler à une amie.") +
    gBox('Pour mieux dormir', "Podcasts relaxants · lecture · moins d'écrans · méditation guidée · bain chaud · tisanes apaisantes (valériane, mélisse, camomille) · étirements doux.") +
    gH("L'activité physique") +
    gP("L'objectif n'est pas d'enchaîner les séances intenses, mais d'intégrer le mouvement à ton quotidien. Cardio + renforcement + mouvement au quotidien, c'est la formule gagnante.") +
    gDuo(['30 min de marche par jour', '2 à 3 séances par semaine', 'Étirements 10 min, 3 fois par semaine', "Les escaliers plutôt que l'ascenseur", 'Des objectifs réalistes'], ['Les séances très intenses dès le début', 'Compenser par le sport après un repas plus riche', 'Un programme trop rigide', 'Négliger la récupération', 'Te décourager au bout de 2 semaines']) +
    `<button class="btn ghost full" data-go="bouger||">Voir mes séances</button>` +
    gCP('mood', 'Mood & Stress', "Il agit en synergie sur l'humeur, la résistance au stress et le sommeil, pour lever l'un des freins les plus silencieux.", 'Le soir, avant le coucher') }
 ] },
 { id: 'bonus', t: 'Bonus thématiques', d: 'Pour aller plus loin', items: [
  { id: 'thyroide', t: 'La thyroïde', html: () => gP("La thyroïde règle ton métabolisme de base : l'énergie que ton corps dépense au repos. Quand elle ralentit, tout peut stagner, même avec une alimentation irréprochable. Ce n'est pas dans ta tête, c'est dans ta biologie.") +
    gH('Les nutriments qui l\'aident') +
    gL(["<b>Sélénium</b> : noix du Brésil (2 à 3 par jour), poissons, œufs.", '<b>Zinc</b> : viandes, fruits de mer, graines de courge, légumineuses.', '<b>Iode</b> : poissons de mer, produits laitiers, avec modération.', "<b>Oméga 3</b> : ils réduisent l'inflammation qui peut la perturber."]) +
    gBox('Les aliments « goitrogènes »', "Choux, brocolis et soja crus peuvent, en grande quantité, gêner l'absorption de l'iode. La cuisson réduit beaucoup cet effet : pas besoin de les supprimer, il suffit de les cuire.") +
    gH('Mode de vie') +
    gL(['Éviter le jeûne intermittent trop strict', 'Des repas réguliers et nourrissants, sans en sauter', 'Un sport doux : yoga, marche, natation', 'La gestion du stress en priorité']) +
    `<p class="small muted" style="line-height:1.5">Cette fiche s'adresse aux personnes sans pathologie thyroïdienne diagnostiquée ni traitement. Si tu es suivie ou sous traitement, parles-en à ton médecin avant de changer ton alimentation.</p>` },
  { id: 'emotions', t: 'La nourriture émotionnelle', html: () => gP("Manger ses émotions n'est pas une faiblesse. C'est un mécanisme de réconfort appris, et on peut le désapprendre.") +
    gDuo(['Elle arrive progressivement', "N'importe quel aliment convient", "Elle s'arrête quand tu es rassasiée", 'Pas de culpabilité après'], ['Elle arrive soudainement', "Envie d'un aliment précis", 'Elle continue malgré la satiété', 'De la culpabilité après'], 'Faim physique', 'Faim émotionnelle') +
    gBox('Repérer tes déclencheurs', "Pendant une semaine, note dans « Mon journal » ce que tu manges et surtout comment tu te sentais avant. Les déclencheurs les plus fréquents : stress, solitude, ennui, fatigue, sentiment d'échec.") +
    gH('Mon mini protocole anti-compulsion') +
    gL(["<b>La règle des 10 minutes</b> : quand l'envie arrive, attends. Elle passe souvent toute seule.", "<b>Nomme l'émotion</b> : en prendre conscience désamorce souvent l'automatisme.", "<b>Propose une alternative</b> : une marche, un appel à une amie, de la musique.", "<b>Sans jugement</b> : la culpabilité entretient le cycle. Pas de perfection, juste de la progression."]) },
  { id: 'perimenopause', t: 'Hormones et périménopause', html: () => gP("À partir de 40 ans, les œstrogènes et la progestérone commencent à fluctuer. Elles jouent un rôle central dans la répartition des graisses, la rétention d'eau et le sommeil. Comprendre cette transition, c'est arrêter de te battre contre ton corps.") +
    gH('Ce qui change, et pourquoi') +
    gL(['<b>Le ventre</b> : la baisse des œstrogènes déplace les graisses vers le centre du corps.', "<b>La rétention d'eau</b> : des gonflements au fil des fluctuations hormonales.", "<b>La sensibilité à l'insuline baisse</b> : manger à IG bas devient essentiel.", '<b>Le sommeil se dérègle</b>, et avec lui le cortisol et la faim.']) +
    gH('Adapter ton alimentation') +
    gL(['Plus de protéines, pour préserver tes muscles', 'Des phytoœstrogènes naturels : soja, lin, pois chiches, en quantité raisonnable', 'Calcium et vitamine D : sardines, amandes, produits laitiers, soleil', "Moins d'alcool et de caféine, qui amplifient les symptômes"]) +
    gBox('Adapter ton sport', "Un renforcement léger préserve tes os, booste le métabolisme et améliore la sensibilité à l'insuline. Le yoga et le Pilates soutiennent le périnée et apaisent le stress.") +
    gCP('equilibre', 'Équilibre Féminin', "Sauge, houblon, cyprès, alchémille et prêle pour accompagner cette transition : un sommeil plus apaisé et des cycles plus réguliers.", 'Dès les premiers symptômes') +
    gCP('collagene', 'Collagène Liquide', "Il soutient la fermeté de la peau pendant cette période de bouleversements hormonaux.", 'Le matin, toujours au même moment') },
  { id: 'metabolisme', t: 'Relancer son métabolisme', html: () => gP("La stagnation, tout le monde la rencontre un jour. Ce n'est ni un échec ni le signe que rien ne marche : c'est une réaction naturelle du corps, qu'on peut anticiper.") +
    gH('Pourquoi le métabolisme ralentit') +
    gL(["<b>L'adaptation</b> : à force de changer, ton corps s'ajuste et dépense moins d'énergie pour les mêmes efforts.", '<b>Moins de muscle</b>, donc moins de dépense au repos.', "<b>Pas assez de protéines</b>, ce qui freine l'énergie dépensée pour digérer.", '<b>Le sommeil et le stress</b> : un cortisol élevé freine la dépense.']) +
    gH('Adapter ton alimentation') +
    gL(['Ne jamais descendre sous tes vrais besoins, avec des protéines à chaque repas', 'Miser sur les aliments qui réchauffent : thé vert, piment, agrumes', 'Bien boire, indispensable au métabolisme']) +
    gH('Adapter ton sport') +
    gL(['Du renforcement musculaire pour préserver tes muscles', 'Varier les intensités', 'Bouger un peu même les jours de repos']) +
    gCP('bodyboost', 'Anti-Sucres + Body Boost', "Le duo relance métabolisme : Anti-Sucres régule les pics de glycémie et les envies de sucre, Body Boost agit sur 4 axes : brûler plus, manger moins, absorber moins, mieux fonctionner.", 'Body Boost le matin au petit-déjeuner, Anti-Sucres avant le repas principal') }
 ] }
];
const SAISON = [
 ['Janvier', 'Ananas · avocat · banane · citron · clémentine · datte · grenade · kiwi · litchi · mandarine · mangue · orange · pamplemousse · papaye · poire · pomme', 'Carotte · céleri · chou blanc, rouge, frisé · citrouille · cresson · endive · mâche · oignon · poireau · pomme de terre · salsifis · topinambour'],
 ['Février', 'Ananas · avocat · banane · citron · clémentine · kiwi · litchi · mandarine · mangue · orange · pamplemousse · papaye · poire · pomme · grenade', 'Carotte · céleri · chou blanc, rouge, frisé · citrouille · endive · mâche · oignon · poireau · pomme de terre · salsifis · topinambour'],
 ['Mars', 'Ananas · avocat · banane · citron · kiwi · mandarine · mangue · orange sanguine · pamplemousse · papaye · pomme', 'Carotte · céleri · chou blanc, rouge, frisé, rave · endive · oignon blanc · poireau · salsifis'],
 ['Avril', 'Avocat · banane · citron · kiwi · litchi · mangue · papaye', 'Ail · asperge blanche · bette · carotte · chou blanc, rouge, rave · épinard · laitue · oignon blanc · radis'],
 ['Mai', 'Avocat · banane · citron · fraise · fraise des bois · kiwi · mangue · papaye · rhubarbe', 'Ail · asperge blanche et verte · aubergine · betterave · chou-fleur, rave · concombre · épinard · fenouil · petit pois · pomme de terre · radis'],
 ['Juin', 'Banane · cerise · citron · fraise · framboise · groseille · melon · nectarine · pastèque · pêche · rhubarbe', 'Ail · artichaut · aubergine · betterave · brocoli · courgette · fenouil · haricot · petit pois · poivron · pomme de terre · radis'],
 ['Juillet', 'Abricot · airelle · banane · cassis · cerise · citron · fraise · framboise · litchi · melon · mûre · myrtille · nectarine · pastèque · pêche', 'Artichaut · aubergine · brocoli · concombre · courgette · fenouil · haricot · maïs · poivron · potiron · radis · tomate'],
 ['Août', 'Abricot · amande · banane · cassis · figue · fraise · framboise · melon · mirabelle · mûre · myrtille · nectarine · pêche · poire · prune', 'Aubergine · betterave · brocoli · carotte · chou · concombre · courgette · fenouil · haricot · maïs · oignon · poivron · tomate'],
 ['Septembre', 'Amande · avocat · banane · châtaigne · citron · coing · figue · framboise · litchi · mangue · marron · melon · noisette · noix · poire · prune · raisin', 'Artichaut · aubergine · betterave · brocoli · carotte · céleri · chou · citrouille · courge · courgette · épinard · panais · poivron · potiron'],
 ['Octobre', 'Avocat · banane · châtaigne · citron · coing · datte · figue · litchi · mandarine · mangue · marron · noisette · noix · poire · pomme · prune · raisin', 'Betterave · brocoli · carotte · céleri · chou · citrouille · courge · cresson · épinard · fenouil · oignon · panais · poireau · potimarron · topinambour'],
 ['Novembre', 'Ananas · avocat · banane · châtaigne · citron · clémentine · datte · grenade · kiwi · mandarine · mangue · marron · noix · orange · poire · pomme', 'Betterave · carotte · céleri · chou · citrouille · courge · cresson · endive · épinard · fenouil · mâche · oignon · panais · poireau · potimarron · salsifis'],
 ['Décembre', 'Ananas · avocat · banane · châtaigne · citron · clémentine · datte · grenade · kiwi · mandarine · mangue · noix · orange · poire · pomme', 'Betterave · carotte · céleri · chou · citrouille · courge · cresson · endive · épinard · mâche · oignon · panais · poireau · potimarron · salsifis · topinambour']
];
const saisonHtml = () => { const m = new Date().getMonth(); const one = ([n, f, l], cur) => `<span class="lab" style="display:block;margin:0 0 6px;color:var(--brun)">Fruits</span><p class="small" style="margin:0 0 10px;line-height:1.5">${f}</p><span class="lab" style="display:block;margin:0 0 6px;color:var(--brun)">Légumes</span><p class="small" style="margin:0;line-height:1.5">${l}</p>`;
  return gP("Manger de saison, c'est plus de goût, plus de nutriments, et souvent moins cher.") + `<div style="border:1.5px solid var(--or);border-radius:14px;padding:14px 16px;margin:0 0 14px"><span class="lab" style="color:var(--or)">Ce mois-ci · ${SAISON[m][0]}</span><div style="margin-top:10px">${one(SAISON[m])}</div></div>` +
  SAISON.map((s, i) => i === m ? '' : `<details style="background:var(--lin);border-radius:12px;padding:12px 16px;margin:0 0 8px"><summary style="cursor:pointer;font-weight:500">${s[0]}</summary><div style="margin-top:10px">${one(s)}</div></details>`).join(''); };
const GUIDES_ALIM = { id: 'alim', t: 'Mon alimentation', d: 'Rééquilibrage, batch cooking et placard', items: [
  { id: 'reequilibrage', t: 'Rééquilibrage ou régime ?', html: () => gP("Un rééquilibrage, ce n'est pas manger moins, c'est manger mieux. Et c'est ce qui fait toute la différence sur la durée.") +
    gBox('Mon assiette équilibrée', '<b>50 %</b> de légumes et de fruits · <b>25 %</b> de protéines · <b>25 %</b> de glucides complexes.') +
    gDuo(['Personnalisé et durable', 'Manger mieux, pas moins', 'Des aliments bruts et de saison', 'On regarde les nutriments', 'Les plaisirs du quotidien gardés', 'Des résultats qui durent'], ['Standardisé et ponctuel', 'Manger moins, donc frustration', 'Substituts et produits industriels', 'On compte les calories', 'Carences et privation', 'Effet yoyo assuré'], 'Rééquilibrage', 'Régime classique') },
  { id: 'batch', t: 'Le batch cooking', html: () => gP("Pour manger plus sainement, ne pas sauter de repas et alléger ta charge mentale : le batch cooking. Tu cuisines en une fois dans la semaine, et les autres jours, tu n'as plus qu'à assembler ou réchauffer.") +
    gBox('Option 1 · Préparer les ingrédients', "Cuire le riz, les lentilles, rôtir les légumes, griller le poulet… Au moment du repas, il ne reste qu'à assembler. Idéal pour garder de la souplesse.") +
    gBox('Option 2 · Préparer les recettes', "Cuisiner les recettes de A à Z et remplir des lunchbox pour la semaine. Simple, mais attention à la conservation : 3 à 4 jours maximum.") +
    gDuo(['Un grand verre d\'eau au réveil', 'Cuisiner le plus possible', 'Des fruits et légumes de saison', 'Des céréales complètes', 'Écouter ta faim et ta satiété', '2 litres d\'eau par jour'], ['Les aliments ultra-transformés', 'Les boissons sucrées tous les jours', 'Les repas très riches le soir', 'Sauter des repas', 'Manger devant les écrans', 'La culpabilité']) +
    `<button class="btn ghost full" data-go="table||">Voir mes recettes</button>` },
  { id: 'placard', t: 'Les essentiels du placard', html: () => gP("Un placard bien rempli, c'est la clé pour cuisiner simple et équilibré même les soirs de fatigue.") +
    gBox('Légumineuses', 'Lentilles vertes et corail · haricots rouges et blancs · pois chiches · flageolets · fèves') +
    gBox('Céréales complètes', "Pâtes complètes · boulgour · quinoa · semoule · riz basmati · flocons d'avoine · pain complet au levain") +
    gBox('Protéines', 'Blancs de volaille · jambon de volaille · yaourts · fromage blanc · œufs · tofu · tempeh · saumon · sardines et maquereaux') +
    gBox('Fruits et légumes frais', 'Légumes et fruits de saison · pommes de terre et patates douces · oignons, ail, échalotes · salade verte') +
    gBox('Oléagineux et graines', 'Amandes · cacahuètes · noisettes · noix · noix de cajou · graines de chia, lin, courge, sésame, tournesol') +
    gBox('Surgelés', 'Poêlées de légumes nature · fruits bruts (framboises, mangue) · herbes · épinards · petits pois · crevettes décortiquées') +
    gBox('Conserves', 'Coulis, sauce et concentré de tomate · maïs · sardines et maquereaux · pois chiches et lentilles · haricots blancs') +
    gBox('Condiments', "Huiles d'olive et de colza · vinaigre de cidre et balsamique · purée d'oléagineux · moutarde · sauce soja · épices (curry, curcuma, cumin, ras el hanout) · herbes · cannelle, vanille · bouillon de légumes") +
    gH('Les substituts malins') +
    gL(['<b>Farine</b> : épeautre, châtaigne, noisette, pois chiches', '<b>Beurre</b> : avocat, huile, compote, banane écrasée, purée d\'oléagineux', '<b>Sucre blanc</b> : compote, stévia, miel, sucre de canne brut', '<b>Lait de vache</b> : avoine, soja, amande, riz, coco', '<b>Viande</b> : tofu, tempeh, pois chiches, lentilles, quinoa']) },
  { id: 'saison', t: 'Fruits et légumes de saison', html: saisonHtml }
] };
const GUIDES_SOINS = { id: 'soins', t: 'Mes soins', d: 'Peau, cellulite et automassage', items: [
  { id: 'peau', t: 'La peau et la cellulite', html: () => gP("Ta peau est le plus grand organe de ton corps, et elle est en première ligne quand ta silhouette change. Fermeté, élasticité, vergetures : le résultat dépend beaucoup des soins que tu lui apportes tout au long du chemin.") +
    gP("Dans le derme, les fibroblastes fabriquent le collagène, l'acide hyaluronique et l'élastine. Ce sont eux qui assurent l'hydratation, la régénération et l'élasticité de ta peau.") +
    gH('Comprendre la cellulite') +
    gP("La cellulite, ce sont des cellules graisseuses qui grossissent dans l'hypoderme et compriment les petits vaisseaux sanguins et lymphatiques. C'est ce qui crée l'effet « peau d'orange ». Bonne nouvelle : on peut agir dessus, avec de la régularité.") +
    gCP('bodyflow', 'Body Flow + Collagène : le duo anti-cellulite', "La cellulite se joue sur deux fronts. Body Flow soutient la circulation et le drainage, pour réduire l'effet capitonné. Le Collagène Liquide nourrit le derme en profondeur, pour une peau plus ferme et plus lisse.", 'Body Flow le matin · Collagène le matin, toujours au même moment') +
    gBox('Bonus : la Crème Corps', "La Crème Corps Belles Sœurs nourrit et sublime la peau de l'extérieur. À appliquer après la douche, tous les jours.") },
  { id: 'automassage', t: "L'automassage", html: () => gP("L'automassage stimule les fibroblastes grâce à une meilleure circulation du sang et de la lymphe, et aide à éliminer les déchets. En massant en profondeur, tu aides aussi à déloger les cellules graisseuses agglutinées.") +
    gP("C'est aussi une meilleure récupération après le sport, une vraie détente musculaire, un meilleur sommeil et moins de stress.") +
    gH('Les 2 gestes clés du rituel corps') +
    gBox("L'automassage à l'huile", "Après la douche, sur peau encore humide. Pétrir, pincer, puis drainer vers les ganglions. 5 minutes par zone, pour une différence visible en quelques semaines.") +
    gBox("L'hydratation, tous les jours", "Une peau qui change a besoin de nourrir ses fibres. La Crème Corps Belles Sœurs est l'alliée idéale : ne saute jamais cette étape.") +
    gP("<b>Prends 10 minutes pour toi chaque jour. C'est un investissement sur la durée, pas un luxe.</b>") }
] };
GUIDES.splice(1, 0, GUIDES_ALIM); GUIDES.splice(3, 0, GUIDES_SOINS);
const guideFind = id => { for (const g of GUIDES) { const it = g.items.find(i => i.id === id); if (it) return [g, it]; } return [null, null]; };
function vGuidesTab() { return ui.sub === 'guide' ? vGuideItem(ui.arg) : vGuides(); }
function vGuides() {
  return `<h2>Mes guides</h2><p class="muted" style="margin:-4px 0 14px">Tout ce qu'il faut savoir pour avancer sereinement.</p>
  ${GUIDES.map(g => `<span class="lab" style="display:block;margin:18px 0 8px">${g.t}</span>${g.items.map(i => `<div class="card tap row" data-go="guides|guide|${i.id}" style="padding:14px 16px;margin-bottom:8px"><div class="grow serif" style="font-size:17px">${i.t}</div><span class="muted">›</span></div>`).join('')}`).join('')}
  <p class="small muted center" style="margin-top:18px;line-height:1.5">Ces fiches sont des repères bien-être et ne remplacent pas l'avis de ton médecin. Enceinte, allaitante ou sous traitement : demande-lui conseil avant de changer ton alimentation ou de prendre des compléments.</p>`;
}
function vGuideItem(id) {
  const [g, it] = guideFind(id); if (!it) return vGuides();
  const i = g.items.indexOf(it), nx = g.items[i + 1];
  return `${back('Mes guides', 'guides')}<span class="lab" style="display:block;margin-top:10px;color:var(--or)">${g.t}</span><h2 style="margin-top:6px">${it.t}</h2><div class="card">${it.html()}</div>
  ${nx ? `<button class="btn ghost full" data-go="guides|guide|${nx.id}">Fiche suivante ›</button>` : `<button class="btn ghost full" data-go="guides||">Retour à mes guides</button>`}`;
}

/* ---------- Profil ---------- */
function vProfil() {
  return `${back('Ma journée', 'journee')}
  <div class="center"><label style="cursor:pointer;display:inline-block"><div class="avatar" style="width:88px;height:88px;font-size:36px;margin:0 auto;overflow:hidden">${avatarInner()}</div><input type="file" accept="image/*" id="photo" style="display:none"><div class="small muted mt" style="text-decoration:underline">${S.photo ? 'Changer ma photo' : 'Ajouter ma photo'}</div></label>
  ${S.photo ? '<div><button class="link small" data-act="rmPhoto">Retirer la photo</button></div>' : ''}${ui.nameEd ? `<div class="mt" style="display:flex;gap:8px;max-width:300px;margin-left:auto;margin-right:auto"><input id="pn" value="${esc(prenom())}" placeholder="Ton prénom" maxlength="30" autocomplete="given-name" style="flex:1"><button class="btn" data-act="nameOk">OK</button></div>` : `<div><h2 class="mt" data-act="nameEd" style="cursor:pointer;display:inline-flex;align-items:center;gap:8px" aria-label="Modifier mon prénom">${esc(prenom() || 'Mon prénom')}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="opacity:.55;pointer-events:none"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></h2></div>`}<p class="small muted">${esc(USER.email || '')}</p></div>
  <div class="grid2 mt"><div class="card" style="margin:0"><span class="lab">Jours actifs</span><div class="serif" style="font-size:26px">${activeDays()}</div></div><div class="card" style="margin:0"><span class="lab">Recettes préférées</span><div class="serif" style="font-size:26px">${S.favs.length}</div></div></div>
  ${badgesBlock()}
  <div class="card mt2"><span class="lab">Mes repas</span><p class="small muted" style="margin:6px 0 0">Choisis les repas qui s'affichent dans Ma journée et Ma semaine. Tu jeûnes le matin ? Retire le petit-déj.</p>${slotChips()}</div>
  <a class="card tap row" href="${C.shop}" target="_blank" style="text-decoration:none"><div class="grow"><span class="lab">Ma boutique</span><div>Commander chez Clem</div></div><span>›</span></a>
  <a class="card tap row" href="${C.insta}" target="_blank" style="text-decoration:none"><div class="grow"><span class="lab">Instagram</span><div>@clemence.marchadour</div></div><span>›</span></a>
  <a class="card tap row" href="mailto:clemence@belles-soeurs.com?subject=${encodeURIComponent('Le Club Clem')}" style="text-decoration:none"><div class="grow"><span class="lab">Une question, une idée ?</span><div>Contacter Clem</div><div class="small muted">clemence@belles-soeurs.com</div></div><span>✉️</span></a>
  ${installHint()}
  <div class="card"><span class="lab">Confidentialité</span><p class="small" style="margin:6px 0 0">Tes essentiels et tout ce que tu notes dans Mon journal (ressenti, cycle, notes, mesures) restent uniquement sur ton téléphone : personne n'y a accès, même pas moi. Ton rituel, tes repas, tes séances et tes favoris sont sauvegardés sur ton compte sécurisé, pour que tu les retrouves si tu changes de téléphone. Rien n'est jamais partagé, vendu ou utilisé à des fins publicitaires.</p></div>
  <button class="btn ghost full mt" data-act="logout">Me déconnecter</button>`;
}

/* ---------- actions ---------- */
const ACT = {
  jnOpen: () => { ui.jnOpen = ui.jday || today(); render(); setTimeout(() => { const t = $('#jnote'); if (t) t.focus(); }, 50); },
  noteNew: () => { ui.nid = null; go('journal', 'note'); },
  noteOpen: v => { ui.nid = v; go('journal', 'note'); },
  noteSave: () => { noteKeep(); ui.nid = null; go('journal'); },
  notePin: () => { const n = noteKeep() || (L.notes || []).find(n => n.id === ui.nid); if (n) { n.pin = n.pin ? 0 : 1; save(); } render(); },
  noteDel: () => { if (!confirm('Supprimer cette note ?')) return; L.notes = (L.notes || []).filter(n => n.id !== ui.nid); save(); ui.nid = null; go('journal'); },
  rgSave: () => { const i = $('#rgIn'); if (i) rgAdd(i.value); },
  rgDel: v => { L.regles = (L.regles || []).filter(x => x !== v); save(); render(); },
  prepT: v => { S.prep = S.prep || {}; S.prep[v] = !prepOn(v); save(); render(); },
  nameEd: () => { ui.nameEd = true; render(); setTimeout(() => { const n = $('#pn'); if (n) { n.focus(); n.select(); } }, 50); },
  nameOk: () => { const n = $('#pn'), v = n ? n.value.trim().replace(/\s+/g, ' ').slice(0, 30) : ''; if (v) { S.prenom = v.charAt(0).toUpperCase() + v.slice(1); save(); try { sb.from('members').update({ prenom: S.prenom }).eq('email', (USER.email || '').toLowerCase()).then(() => {}, () => {}); } catch (e) {} } ui.nameEd = false; render(); },
  essTake: v => { const t = JD(); const o = (L.essT = L.essT || {})[t] = L.essT[t] || {}; o[v] = !o[v]; save(); render(); },
  essOpen: () => { ui.essForm = { m: 'matin' }; render(); setTimeout(() => { const n = $('#ess_n'); if (n) n.focus(); }, 50); },
  essM: v => { keepEss(); ui.essForm.m = v; render(); },
  essCancel: () => { ui.essForm = null; render(); },
  essSave: () => { keepEss(); const f = ui.essForm; if (!f.n || !f.n.trim()) return toast('Donne un nom à ton essentiel'); (L.ess = L.ess || []).push({ id: 'e' + Date.now(), n: f.n.trim(), m: f.m || 'matin', d: (f.d || '').trim() }); ui.essForm = null; save(); render(); toast('Ajouté à ton rituel'); },
  essRm: v => { if (!confirm('Retirer cet essentiel de ton rituel ?')) return; L.ess = (L.ess || []).filter(e => e.id !== v); save(); render(); },
  take: v => { const t = JD(); (S.taken[t] = S.taken[t] || {})[v] = !S.taken[t][v]; save(); render(); },
  tableSemaine: () => { ui.tableSeg = 'semaine'; ui.day = today(); go('table'); },
  sucre: () => { ui.tableSeg = 'recettes'; ui.filter = 'encas'; go('table'); },
  pick: v => { const [d, s, m] = v.split('|'); pickSheet(d, s, m === 'r' ? 'r' : 'f'); },
  rmFood: v => { const [d, k, i] = v.split('|'); const a = eatOf(d, k); a.splice(+i, 1); save(); render(); },
  unplan: v => { const [d, s] = v.split('|'); if (S.plan[d]) delete S.plan[d][s]; porSet(d, s, 1); save(); render(); },
  por: v => { const [d, s, q] = v.split('|'); porSet(d, s, +q); save(); render(); },
  seg: v => { ui.tableSeg = v; ui.sub = null; render(); },
  frigoTog: v => { S.frigoD = today(); const f = S.frigo || (S.frigo = []); const i = f.indexOf(v); if (i >= 0) f.splice(i, 1); else f.push(v); save(); render(); },
  frigoClear: () => { S.frigo = []; save(); render(); },
  frigoCourses: v => { const x = frigoList().find(e => String(e.r.id) === String(v)); if (!x) return; const m = S.cMine || (S.cMine = []); x.miss.forEach(t => { if (!m.some(e => e.t.toLowerCase() === t.toLowerCase())) m.push({ t, d: 0 }); }); save(); toast(x.miss.length > 1 ? 'Ajoutés à tes courses' : 'Ajouté à tes courses'); },
  day: v => { ui.day = v; render(); },
  filter: v => { ui.filter = v; render(); },
  slotToggle: v => { const h = S.hide || (S.hide = []); const i = h.indexOf(v); if (i >= 0) h.splice(i, 1); else if (h.length >= SLOTS.length - 1) return toast('Garde au moins un repas'); else h.push(v); save(); render(); },
  fav: v => { S.favs = S.favs.includes(v) ? S.favs.filter(x => x !== v) : S.favs.concat(v); save(); render(); },
  addDay: v => {
    const r = R(v), t = today(), p = S.plan[t] = S.plan[t] || {};
    const breakfast = r.type === 'pdj' || ['sucre', 'sale'].includes(r.cat);
    const slot = r.cat === 'dessert' || r.cat === 'encas' ? 's' : breakfast ? 'b' : (!p.l ? 'l' : 'd');
    p[slot] = v; porSet(t, slot, 1); save(); toast('Ajouté : ' + SLOTS.find(s => s[0] === slot)[1].toLowerCase() + " d'aujourd'hui");
  },
  addCourses: v => { if (!S.extra.includes(v)) S.extra.push(v); save(); toast('Ajouté à tes courses'); },
  rmCourses: v => { S.extra = S.extra.filter(x => x !== v); save(); render(); },
  chk: v => { S.checked[v] = !S.checked[v]; save(); render(); },
  clearCourses: () => { S.checked = {}; (S.cMine || []).forEach(x => x.d = false); save(); render(); },
  cAdd: () => { const i = $('#cAdd'); const v = i && i.value.trim(); if (!v) return; (S.cMine = S.cMine || []).push({ t: v, d: false }); save(); render(); setTimeout(() => { const n = $('#cAdd'); if (n) n.focus(); }, 30); },
  cTog: v => { const x = (S.cMine || [])[+v]; if (x) { x.d = !x.d; save(); render(); } },
  cRm: v => { (S.cMine || []).splice(+v, 1); save(); render(); },
  saveOwn: () => {
    const d = ui.draft; d.t = $('#o_t').value.trim(); d.steps = $('#o_steps').value; d.pers = $('#o_pers').value;
    if (!d.t) { toast('Donne un nom à ta recette'); return; }
    const ty = $('#o_type').value, t = calcDraft(), n = Math.max(1, parseInt(d.pers) || 1);
    const r = { id: 'own' + Date.now(), t: d.t, type: ['sucre', 'sale'].includes(ty) ? 'pdj' : 'plat', cat: ty === 'plat' ? 'plat' : ty, tag: 'Ma recette', time: '', pers: n + (n > 1 ? ' pers.' : ' pers.'),
      kcal: t.kcal, p: t.p, g: t.g, l: t.l, img: d.img || null,
      ing: d.rows.filter(x => x.f).map(x => { const f = foodOf(x.f); if (!x.g) return x.f; if (f && x.u === 'u2' && U2(f)) return `${x.f} : ${x.g} c. à café`; if (f && x.u === 'u' && f[5]) return `${x.f} : ${x.g} ${f[6]}${parseFloat(x.g) > 1 && !f[6].includes(' ') && !/s$/.test(f[6]) ? 's' : ''}`; return `${x.f} : ${x.g} g`; }), steps: d.steps.split('\n').map(x => x.trim()).filter(Boolean) };
    S.own.push(r); ui.draft = null;
    const pd = ui.pending; ui.pending = null;
    if (pd) { (S.plan[pd.day] = S.plan[pd.day] || {})[pd.slot] = r.id; porSet(pd.day, pd.slot, 1); save(); if (pd.from === 'table') { ui.tableSeg = 'semaine'; ui.day = pd.day; } go(pd.from); toast('Ajouté à ta journée'); return; }
    save(); ui.filter = 'mine'; ui.tableSeg = 'recettes'; go('table'); toast('Recette enregistrée');
  },
  newOwn: () => { ui.draft = null; ui.pending = null; go('table', 'ajout'); },
  addRow: () => { keepDraft(); ui.draft.rows.push({ f: '', g: '', u: '' }); render(); },
  rmRow: v => { keepDraft(); ui.draft.rows.splice(+v, 1); if (!ui.draft.rows.length) ui.draft.rows.push({ f: '', g: '', u: '' }); render(); },
  cancelOwn: () => { const pd = ui.pending; ui.pending = null; ui.draft = null; go(pd ? pd.from : 'table'); },
  delOwn: v => { if (!confirm('Supprimer cette recette ?')) return; S.own = S.own.filter(r => r.id !== v); save(); go('table'); },
  water: v => { const t = JD(); S.water = S.water || {}; const n = S.water[t] || 0; S.water[t] = +v === n ? n - 1 : +v; save(); render(); },
  five: () => { ui.sub = null; ui.fold = Object.assign(ui.fold || {}, { sport: true }); render(); const g = $('#g_express'); if (g) g.scrollIntoView({ behavior: 'smooth' }); },
  actOpen: () => { ui.actForm = { a: '', m: '' }; render(); },
  actCancel: () => { ui.actForm = null; render(); },
  actA: v => { keepAct(); ui.actForm.a = v; render(); },
  sfGo: v => { if (ui.sf) clearInterval(ui.sf.iv); ui.sf = { id: v, t0: Date.now() + 1000 }; render(); setTimeout(() => { if (ui.sf) { ui.sf.iv = setInterval(sfTick, 250); sfTick(); } }, 900); },
  fold: v => { ui.fold = ui.fold || {}; ui.fold[v] = !ui.fold[v]; render(); },
  sfStop: () => { hush(); if (ui.sf) clearInterval(ui.sf.iv); ui.sf = null; ui.sub = null; render(); window.scrollTo(0, 0); },
  actPM: v => { keepAct(); ui.actForm.pm = !!v; render(); },
  actM: v => { keepAct(); ui.actForm.m = v; render(); },
  actSave: () => {
    keepAct(); const f = ui.actForm, t = JD();
    const a = f.a === 'Autre' ? (f.o || '').trim() || 'Autre activité' : f.a;
    if (!f.a) { toast('Choisis ton activité'); return; }
    if (f.a === 'Marche' && f.pm) { const p = pasN(f.p); if (p < 100 || p > 100000) { toast('Indique ton nombre de pas'); return; }
      const mm = Math.max(1, Math.round(p / 100)); S.acts = S.acts || {}; (S.acts[t] = S.acts[t] || []).push({ a, m: mm, pas: p, km: pasKm(p) }); S.moves[t] = (S.moves[t] || 0) + mm;
      ui.actForm = null; save(); render(); toast('Marche ajoutée 🤎'); return; }
    const m = parseInt(f.m);
    if (!m || m < 1 || m > 600) { toast('Indique la durée en minutes'); return; }
    S.acts = S.acts || {}; (S.acts[t] = S.acts[t] || []).push({ a, m }); S.moves[t] = (S.moves[t] || 0) + m;
    ui.actForm = null; save(); render(); toast('Activité ajoutée 🤎');
  },
  actRm: v => { const t = JD(), x = S.acts[t][+v]; if (!x) return; S.acts[t].splice(+v, 1); S.moves[t] = Math.max(0, (S.moves[t] || 0) - x.m); save(); render(); },
  level: v => { S.level = v; save(); render(); },
  pPlay: () => { if (PL.run) { stopTimer(); render(); } else { PL.run = true; ui.timer = setInterval(tick, 1000); render(); PL.run = true; } },
  pNext: () => { const seq = seqOf(PL.id), run = PL.run; stopTimer(); PL.resting = false; PL.i++; if (PL.i >= seq.length) { finishSeance(); return; } PL.left = seq[PL.i].sec; render(); if (run) ACT.pPlay(); },
  pPrev: () => { const run = PL.run; stopTimer(); PL.resting = false; PL.i = Math.max(0, PL.i - 1); PL.left = seqOf(PL.id)[PL.i].sec; render(); if (run) ACT.pPlay(); },
  endSeance: () => { PL = null; go('bouger'); },
  toggleMine: v => { if (S.mine[v]) delete S.mine[v]; else S.mine[v] = { start: today(), extra: 0, todo: 1 }; save(); render(); },
  stEdit: v => { ui.stocks = {}; ui.stockFrom = 'rituel|fiche|' + v; go('rituel', 'stock', v); },
  stAll: () => { ui.stocks = {}; ui.stockFrom = 'rituel||'; go('rituel', 'stock', ''); },
  newBox: v => { ui.stocks = { [v]: { mode: 'today', extra: 0 } }; ui.stockFrom = 'rituel||'; go('rituel', 'stock', v); },
  stM: v => { const [id, m] = v.split('|'); const f = ui.stocks[id]; f.mode = m; if (m === 'date' && !f.d) f.d = today(); if (m === 'lv' && !f.lv) f.lv = 'half'; render(); },
  stL: v => { const [id, lv] = v.split('|'); ui.stocks[id].lv = lv; render(); },
  stX: v => { const [id, x] = v.split('|'); ui.stocks[id].extra = +x; render(); },
  stSave: v => {
    const ids = v ? [v] : Object.keys(S.mine);
    ids.forEach(id => { const f = (ui.stocks || {})[id] || {}; S.mine[id] = { start: f.mode === 'date' && f.d && f.d <= today() ? f.d : f.mode === 'lv' ? startFor(id, f.lv || 'half') : today(), extra: f.extra || 0 }; });
    ui.stocks = null; save();
    const [t, sb, a] = (ui.stockFrom || 'rituel||').split('|'); go(t, sb || null, a || null); toast('Stock enregistré');
  },
  feel: v => { const [k, n] = v.split('|'), d = ui.jday || today(); const j = L.journal[d] = L.journal[d] || {}; j[k] = +n; save(); render(); },
  jdGo: v => { ui.jd = +v ? addDays(today(), +v) : null; ui.actForm = null; render(); window.scrollTo(0, 0); },
  jday: v => { const d = addDays(ui.jday || today(), +v); if (d > today()) return; ui.jday = d; render(); },
  showCycle: () => { L.showCycle = L.showCycle === false; save(); render(); },
  showMes: () => { L.showMes = !L.showMes; save(); render(); },
  saveMes: () => {
    const m = { date: today() }; let any = false;
    ['poids', 'taille', 'hanches', 'cuisse'].forEach(k => { const v = parseFloat(($('#m_' + k).value || '').replace(',', '.')); if (v) { m[k] = v; any = true; } });
    if (!any) { toast('Remplis au moins une mesure'); return; }
    L.mesures = L.mesures.filter(x => x.date !== m.date).concat(m); save(); render(); toast('Mesures enregistrées');
  },
  logout: async () => { await sb.auth.signOut(); localStorage.removeItem('cc_k'); location.reload(); }
};
function keepDraft() { const d = ui.draft; if (!d) return; const q = x => document.getElementById(x); if (q('o_t')) d.t = q('o_t').value; if (q('o_steps')) d.steps = q('o_steps').value; if (q('o_pers')) d.pers = q('o_pers').value; }
function shrink(file, n, square, cb) {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const c = document.createElement('canvas');
    if (square) { const k = Math.min(img.width, img.height); c.width = c.height = n; c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, n, n); }
    else { const r = Math.min(1, n / Math.max(img.width, img.height)); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); }
    URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', 0.8));
  };
  img.src = url;
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('[data-sug]'); if (!b || !ui.draft) return;
  e.preventDefault(); const r = ui.draft.rows[+b.dataset.sug], sq = splitQty(r.f), f = foodOf(b.dataset.name);
  r.f = f[0]; if (sq.q && !r.g) r.g = sq.q; r.u = f[5] && !sq.g ? 'u' : 'g'; keepDraft(); render();
  const q = document.querySelector(`[data-row="${b.dataset.sug}"][data-k="g"]`); if (q && !r.g) q.focus();
});
document.addEventListener('change', e => {
  if (e.target.id === 'o_img' && e.target.files[0]) { keepDraft(); shrink(e.target.files[0], 900, false, u => { ui.draft.img = u; render(); }); return; }
  if (e.target.dataset && e.target.dataset.row !== undefined) { const r = ui.draft.rows[+e.target.dataset.row], k = e.target.dataset.k; r[k] = e.target.value; if (k === 'f') { r.u = ''; resolveRow(r); keepDraft(); render(); return; } if (k === 'g' && r.f && r.g && +e.target.dataset.row === ui.draft.rows.length - 1) { keepDraft(); ui.draft.rows.push({ f: '', g: '', u: '' }); render(); const n = ui.draft.rows.length - 1; setTimeout(() => { const el = document.querySelector(`[data-row="${n}"][data-k="f"]`); if (el) el.focus(); }, 30); return; } const tb = document.getElementById('o_tot'); if (tb) tb.innerHTML = totBlock(); return; }
  if (e.target.dataset && e.target.dataset.std && ui.stocks && ui.stocks[e.target.dataset.std]) { ui.stocks[e.target.dataset.std].d = e.target.value; return; }
  if (e.target.id === 'o_pers' && ui.draft) { ui.draft.pers = e.target.value; const tb = document.getElementById('o_tot'); if (tb) tb.innerHTML = totBlock(); return; }
  if (e.target.id !== 'photo' || !e.target.files[0]) return;
  const f = e.target.files[0], img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => {
    const n = 240, c = document.createElement('canvas'); c.width = c.height = n;
    const k = Math.min(img.width, img.height), x = (img.width - k) / 2, y = (img.height - k) / 2;
    c.getContext('2d').drawImage(img, x, y, k, k, 0, 0, n, n);
    S.photo = c.toDataURL('image/jpeg', 0.82); URL.revokeObjectURL(url); save(); render(); toast('Photo enregistrée');
  };
  img.src = url;
});
document.addEventListener('input', e => {
  if (e.target.id === 'act_p') { const c = $('#act_conv'); if (c) c.textContent = pasTxt(e.target.value); if (ui.actForm) ui.actForm.p = e.target.value; return; }
  if (e.target.id === 'fq') { ui.fq = e.target.value; const d = document.createElement('div'); d.innerHTML = vFrigo(); const box = $('#fchips'), nb = d.querySelector('#fchips'); if (box && nb) { box.innerHTML = nb.innerHTML; box.querySelectorAll('[data-act]').forEach(b => b.onclick = ev => { ev.stopPropagation(); ACT[b.dataset.act](b.dataset.v, b); }); } return; }
  if (e.target.id === 'rq') { ui.q = e.target.value; const box = document.querySelector('.rlist'); if (box) box.innerHTML = rList(filtered()); return; }
  if (e.target.dataset && e.target.dataset.row !== undefined && ui.draft) { const i = +e.target.dataset.row; ui.draft.rows[i][e.target.dataset.k] = e.target.value; const tb = document.getElementById('o_tot'); if (tb) tb.innerHTML = totBlock();
    if (e.target.dataset.k === 'f') { const box = document.getElementById('sug_' + i); if (box) { const sg = foodOf(e.target.value) ? [] : suggest(e.target.value); box.innerHTML = sg.length ? `<div class="chips" style="flex-wrap:wrap;padding-top:8px">${sg.map(f => `<button class="chip" data-sug="${i}" data-name="${esc(f[0])}">${esc(f[0])}</button>`).join('')}</div>` : (e.target.value.trim().length > 2 ? '<p class="fine" style="margin:6px 0 0">Pas dans la liste : il ne sera pas compté.</p>' : ''); } } }
  if (e.target.dataset && e.target.dataset.std && ui.stocks && ui.stocks[e.target.dataset.std]) { ui.stocks[e.target.dataset.std].d = e.target.value; return; }
  if (e.target.id === 'o_pers' && ui.draft) { ui.draft.pers = e.target.value; const tb = document.getElementById('o_tot'); if (tb) tb.innerHTML = totBlock(); } if (e.target.id === 'jnote') { const d = ui.jday || today(); (L.journal[d] = L.journal[d] || {}).note = e.target.value; clearTimeout(e.target._t); e.target._t = setTimeout(save, 600); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'rq' || e.target.id === 'fq')) { e.target.blur(); return; }
  if (e.key === 'Enter' && e.target.id === 'cAdd') { e.preventDefault(); ACT.cAdd(); return; }
  if (e.key === 'Enter' && e.target.id === 'pn') { e.preventDefault(); ACT.nameOk(); return; }
  const t = e.target; if (e.key !== 'Enter' || !t.dataset || t.dataset.row === undefined || !ui.draft) return;
  e.preventDefault(); const i = +t.dataset.row, k = t.dataset.k, rows = ui.draft.rows, r = rows[i];
  const focus = (row, key) => setTimeout(() => { const el = document.querySelector(`[data-row="${row}"][data-k="${key}"]`); if (el) { el.focus(); if (el.select) el.select(); } }, 30);
  if (k === 'f') {
    r.f = t.value; if (!r.f.trim()) return; const had = r.g; r.u = ''; resolveRow(r); if (!r.u) { const f = foodOf(r.f); r.u = f && f[5] ? 'u' : 'g'; }
    keepDraft(); render(); if (!had && !r.g) { focus(i, 'g'); return; }
  } else if (k === 'g') { r.g = t.value; keepDraft(); }
  else return;
  if (i === rows.length - 1) { rows.push({ f: '', g: '', u: '' }); render(); }
  focus(i + 1, 'f');
});
document.addEventListener('visibilitychange', () => { if (document.hidden && PL && PL.run) { /* le minuteur continue en arrière-plan si possible */ } });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
boot();

// ===== Belles Sœurs Days =====
// BSD_PHASE : null (rien), 'avant' (annonce « Dès le 22 »), 'pendant' (offre en ligne).
// On ne change de phase QUE sur le go de Clem. Retrait automatique après BSD_END. Aperçu : ?bsd=avant ou ?bsd=pendant
const BSD_PHASE = 'pendant', BSD_END = '2026-12-01', BSD_MIN = '145 €';
// Quand : « dès demain » la veille, « dès aujourd'hui » le jour J, sinon la date
const bsdQ = () => { const t = today(); return t === '2026-11-21' ? { des: 'Dès demain', apartir: 'à partir de demain' } : t === '2026-11-22' ? { des: "Dès aujourd'hui", apartir: "à partir d'aujourd'hui" } : { des: 'Dès le 22 novembre', apartir: 'à partir du 22 novembre' }; };
const BSD_PREVIEW = (location.search.match(/[?&]bsd=(avant|pendant)/) || [])[1];
// Spécial week-end (validé par Clem) : bannière 3 mois + fenêtre « fin de boîte », du 28 au 30 novembre. Aperçu : ?we=1
const bsdWe = () => bsdPhase() === 'pendant' && (/[?&]we=1/.test(location.search) || (today() >= '2026-11-28' && today() <= '2026-11-30'));
const finList = () => prepMine().filter(p => { const l = stockLeft(p.id); return l <= 14 && l > -45; });
function bsdPhase() {
  if (BSD_PREVIEW) return BSD_PREVIEW;
  return BSD_PHASE && today() <= BSD_END ? BSD_PHASE : null;
}
const dateCourte = s => { const d = parse(s); return `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`; };
// Coffrets de Noël (aperçu : ?noel=1) : après les BS Days, jusqu'au 24 décembre
const noelOn = () => /[?&]noel=1/.test(location.search) || (today() > BSD_END && today() <= '2026-12-24');
const COFFRETS = [['coffret-visage.jpg', 'Essentiel Visage', '114', '99', '387338', "L'Huile démaquillante et la Gelée nettoyante"], ['coffret-matin.jpg', 'Routine Matin', '150', '135', '471273', 'Un sérum et une crème au choix, et les UV Glow Drops'], ['coffret-soir.jpg', 'Routine du Soir', '171', '145', '471283', "L'Huile démaquillante, la Gelée nettoyante, un sérum et une crème au choix"]];
// Fêtes : bannière du 21/12 au 01/01. Aperçu : ?fetes=1, ?fetes=noel, ?fetes=an
const fetesPh = () => { const q = (location.search.match(/[?&]fetes=(\w+)/) || [])[1]; if (q) return ['noel','an','detox','reset','nye'].includes(q) ? q : 'fetes';
  const t = today(); return t === '2026-12-25' ? 'noel' : t === '2027-01-01' ? 'an' : t === '2026-12-31' && RESET_ON && new Date().getHours() >= 8 ? 'nye' : t === '2027-01-01' && RESET_ON ? 'reset' : RESET_ON && (t > '2026-12-26' || (t === '2026-12-26' && new Date().getHours() >= 12)) && t <= '2026-12-31' ? 'reset' : t >= '2026-12-21' && t <= '2026-12-31' ? 'fetes' : t >= '2027-01-02' && t <= '2027-01-15' ? 'detox' : null; };
const DETOX_PROD = [['daily.jpg', 'Daily Superfood', 'https://relancepertedepoids.netlify.app/', "Ta détox d'après les fêtes : 115 nutriments pour soutenir ton foie et relancer ta perte de poids."], ['bodyflow.jpg', 'Body Flow', 'https://draineurbodyflow.netlify.app', "Pour dégonfler : il aide ton corps à éliminer l'eau retenue, et soulage les jambes lourdes et les chevilles gonflées."]];
const FETES_PROD = [['antisucres.jpg', 'Anti-Sucres', '69', 'https://antisucres.netlify.app', '2 gélules juste avant le repas de fête : il limite le pic de glycémie et les envies de sucre qui suivent.'], ['bodyboost.jpg', 'Body Boost', '55', 'https://boostbody.netlify.app', 'Ton capteur de graisses : son chitosan piège une partie des graisses du repas, et il favorise la satiété.']];
// January reset : liens à compléter (en attendant : boutique)
const RESET_ON = true; // passer à true uniquement après le go de Clem le 26/12
const RESET_URL = { reg: 'https://carbsandfat.netlify.app', bf: 'https://shop.sellingathome.com/clemencemarchadour/products/470171', pd: 'https://shop.sellingathome.com/clemencemarchadour/products/471292', trio: 'https://shop.sellingathome.com/clemencemarchadour/products/471294' };
const RESET_ROWS = [['reg', 'Carbs & Fat Control', '320', '272'], ['bf', 'Boost & Flow', '265', '225'], ['pd', 'Poids & Détox', '199', '169']];
const resetRow = ([k, n], i) => `<a href="${RESET_URL[k] || C.shop}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:10px;padding:12px 0;text-decoration:none;color:inherit;${i ? 'border-top:1px solid var(--filet)' : ''}"><span class="grow" style="font-size:15px">${n}</span><u class="small" style="color:var(--brun);white-space:nowrap">Voir mon prix ›</u></a>`;
const OFFRES_URL = 'https://offresjanuaryreset.netlify.app';
function showAnPop(after) {
  S.bsdSeen = S.bsdSeen || {}; S.bsdSeen.anPop = 1; save();
  const p = prenom(), o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox center" style="padding:28px 24px 22px"><span class="lab" style="color:var(--or)">1er janvier 2027</span>
  <h2 class="serif" style="font-size:30px;line-height:1.1;margin:12px 0 0;text-wrap:balance">Belle et douce année${p ? ' ' + esc(p) : ''}\u00a0✨</h2>
  <p style="margin:16px 0 0;line-height:1.6;color:var(--brun);text-wrap:balance">Merci d'avoir été là en 2026 et de m'avoir fait\u00a0confiance.</p>
  <p style="margin:10px 0 0;line-height:1.6;color:var(--brun);text-wrap:balance">Hâte qu'on vive 2027 ensemble, ici et sur\u00a0Insta\u00a0🤎</p>
  <p style="margin:10px 0 0;line-height:1.6;color:var(--brun);text-wrap:balance">Je reste à tes côtés, un petit pas après\u00a0l'autre.</p>
  <p class="serif" style="font-size:22px;margin:16px 0 0">Clem</p>
  <button class="btn full" style="margin-top:20px" id="bok">Merci 🤎</button></div>`;
  document.body.appendChild(o);
  o.querySelector('#bok').onclick = () => { o.remove(); if (after) after(); };
}
function showNyePop(after) {
  S.bsdSeen = S.bsdSeen || {}; S.bsdSeen.nyePop = 1; S.bsdSeen.resetPop2 = 1; save();
  const o = document.createElement('div'); o.className = 'bmodal';
  o.innerHTML = `<div class="bbox" style="padding:0;overflow:hidden">${nyeBanner().replace('class="card" style="border:1.5px solid var(--or);', 'style="').replace('</div>`', '')}<button class="link" style="margin:0 0 16px" id="bok">Plus tard</button></div>`;
  document.body.appendChild(o);
  const close = () => { o.remove(); if (after) after(); };
  o.querySelector('#bok').onclick = close;
  o.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
}
function nyeBanner() {
  return `<div class="card" style="border:1.5px solid var(--or);padding:0;overflow:hidden">
  <div style="padding:20px 18px 16px;text-align:center"><span class="lab" style="color:var(--or)">31 décembre · January reset</span>
  <div class="serif" style="font-size:27px;line-height:1.12;margin-top:8px">Démarre 2027 avec ton rituel ✨</div>
  <p class="small" style="margin:8px 0 0;color:var(--brun);line-height:1.45">Jusqu'à -30\u00a0% sur tes rituels et compléments préférés, <span style="white-space:nowrap">jusqu'au 4 janvier.</span></p></div>
  <div class="row" style="gap:12px;align-items:center;background:var(--lin);padding:12px 16px"><div style="width:36%;flex:none;border-radius:10px;overflow:hidden"><img src="img/ban/temoignage-avant.jpg" alt="" style="width:100%;aspect-ratio:2;object-fit:cover;display:block"><img src="img/ban/temoignage-apres.jpg" alt="" style="width:100%;aspect-ratio:2;object-fit:cover;display:block"></div>
  <div style="font-size:14px;line-height:1.45">Mon ventre, entre mai et décembre 2026. Mon duo : <b>Body Boost + <span style="white-space:nowrap">Anti-Sucres</span></b>.<a href="${RESET_URL.reg || C.shop}" target="_blank" rel="noopener" style="display:block;margin-top:6px;color:var(--brun)"><u>Je découvre mon duo ›</u></a></div></div>
  <div style="padding:16px 18px 18px"><a class="btn full" href="${OFFRES_URL}" target="_blank" rel="noopener">Je découvre toutes les offres</a></div></div>`;
}
function resetBanner() {
  return `<div class="card center" style="border:1.5px solid var(--or);padding:20px 16px">
  <span class="lab" style="color:var(--or)">Offre exceptionnelle</span>
  <div class="serif" style="font-size:28px;line-height:1.1;margin-top:8px">January reset</div>
  <p class="small" style="margin:6px 0 0;color:var(--or)">Jusqu'au 4 janvier inclus</p>
  <div class="serif" style="font-size:22px;line-height:1.2;margin-top:12px">Jusqu'à -30\u00a0% sur tes rituels et compléments préférés</div>
  <p class="small" style="margin:6px 0 0;color:var(--brun);line-height:1.45">Les plus belles offres pour démarrer l'année en douceur. Mes coups de cœur :</p>
  <div style="margin-top:10px;text-align:left">${RESET_ROWS.map(resetRow).join('')}</div>
  <a href="${C.shop}" target="_blank" rel="noopener" style="display:block;margin-top:6px;padding:12px;border-radius:10px;background:var(--lin);text-decoration:none;color:inherit;font-size:14px;line-height:1.4">Anti-Sucres, Body Boost, Collagène… <b>tes produits préférés sont aussi en promo.</b> <u style="color:var(--brun);white-space:nowrap">Je découvre toutes les offres ›</u></a>
  <p class="small muted" style="margin:10px 0 0">Dans la limite des stocks disponibles</p></div>`;
}
const resetStrip = (txt) => `<a href="${RESET_URL.trio || C.shop}" target="_blank" rel="noopener" style="display:block;margin-top:12px;padding:12px;border-radius:10px;background:var(--lin);text-decoration:none;color:inherit;font-size:14px;line-height:1.4">${txt}</a>`;
function fetesBanner(ph) {
  if (ph === 'nye') return nyeBanner();
  if (ph === 'reset') return resetBanner();
  if (ph === 'detox') return `<div class="card center" style="border:1.5px solid var(--sauge);padding:20px 16px">
  <span class="lab" style="color:var(--sauge-f)">Reprise en douceur</span>
  <div class="serif" style="font-size:24px;line-height:1.15;margin-top:8px">Ma détox d'après les fêtes 🌿</div>
  <p class="small" style="margin:8px 0 0;color:var(--brun);line-height:1.45">Pas de privation, pas de culpabilité. Juste les bons gestes pour dégonfler et relancer ta perte de poids.</p>
  <div style="margin-top:14px;text-align:left">${DETOX_PROD.map(([img, n, url, c], k) => `<a href="${url}" target="_blank" rel="noopener" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;padding:10px 0;${k ? 'border-top:1px solid var(--filet)' : ''}"><img src="img/prod/${img}" alt="" style="width:34%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block;flex:none"><div><div class="serif" style="font-size:17px;line-height:1.15">${n}</div><div class="small muted" style="margin-top:4px;line-height:1.35">${c}</div><div style="margin-top:6px;font-size:13px;color:var(--brun)"><u>Je découvre</u> ›</div></div></a>`).join('')}</div>
  <a href="https://goalventreplat.netlify.app" target="_blank" rel="noopener" style="display:block;margin-top:6px;padding:12px;border-radius:10px;background:var(--lin);text-decoration:none;color:inherit;font-size:14px;line-height:1.4">Le ventre ballonné après les fêtes ? <b style="white-space:nowrap">Gut &amp; Balance</b> prend soin de ton microbiote et aide ton ventre à dégonfler. <u style="color:var(--brun)">Je découvre</u> ›</a>
  ${(RESET_ON && today() <= '2027-01-04') || /fetes=detox/.test(location.search) ? resetStrip(`<b>January reset jusqu'au 4 janvier</b> : jusqu'à -30\u00a0% sur tes rituels et compléments préférés, comme <b>Poids & Détox</b> ou le <b>Trio Détox & vitalité</b>. <u style="color:var(--brun);white-space:nowrap">J'en profite ›</u>`) : ''}
  <a style="display:block;margin-top:10px;font-size:13px;color:var(--txt2);text-decoration:none" href="mailto:clemence@belles-soeurs.com?subject=${encodeURIComponent('Club Clem · Ma détox')}">Une question ? <u style="color:var(--brun)">Écris-moi</u></a></div>`;
  if (ph !== 'fetes') {
    const n = ph === 'noel';
    return `<div class="card center" style="border:1.5px solid var(--or);padding:22px 16px"><span class="lab" style="color:var(--or)">${n ? '25 décembre' : '1er janvier'}</span>
  <div class="serif" style="font-size:26px;line-height:1.15;margin-top:8px">${n ? 'Joyeux Noël 🎄' : 'Bonne année ✨'}</div>
  <p class="small" style="margin:10px 0 0;color:var(--brun);line-height:1.5">${n ? "Merci d'être là, toute l'année. Profite de chaque instant avec celles et ceux que tu aimes." : "Que 2027 te ressemble. Je suis là pour t'accompagner, un petit geste après l'autre."}</p>
  <p class="lab" style="margin:12px 0 0">Clem 🤎</p>${n || !RESET_ON ? '' : resetStrip(`<b>January reset</b> jusqu'au 4 janvier : jusqu'à -30\u00a0% sur tes rituels et compléments préférés. <u style="color:var(--brun);white-space:nowrap">Je découvre ›</u>`)}</div>`;
  }
  return `<div class="card center" style="border:1.5px solid var(--or);padding:20px 16px">
  <span class="lab" style="color:var(--or)">Bonnes fêtes</span>
  <div class="serif" style="font-size:24px;line-height:1.15;margin-top:8px">Profite des fêtes, sereine ✨</div>
  <p class="small" style="margin:8px 0 0;color:var(--brun);line-height:1.45">Mes deux alliées pour savourer chaque repas, sans y penser.</p>
  <div style="margin-top:14px;text-align:left">${FETES_PROD.map(([img, n, p, url, c], k) => `<a href="${url}" target="_blank" rel="noopener" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;padding:10px 0;${k ? 'border-top:1px solid var(--filet)' : ''}"><img src="img/prod/${img}" alt="" style="width:34%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block;flex:none"><div><div class="serif" style="font-size:17px;line-height:1.15">${n}</div><div class="small muted" style="margin-top:4px;line-height:1.35">${c}</div><div style="margin-top:6px;font-size:13px;color:var(--brun)"><u>Je découvre</u> ›</div></div></a>`).join('')}</div>
  <a href="https://boostbody.netlify.app" target="_blank" rel="noopener" style="display:block;margin-top:6px;padding:12px;border-radius:10px;background:var(--lin);text-decoration:none;color:inherit;font-size:14px;line-height:1.4">Elles existent aussi <b>en duo</b>, dans le rituel <b style="white-space:nowrap">Anti-Sucres</b> <b>+ Body Boost</b>. <u style="color:var(--brun)">Je le découvre</u> ›</a>
  <a style="display:block;margin-top:10px;font-size:13px;color:var(--txt2);text-decoration:none" href="mailto:clemence@belles-soeurs.com?subject=${encodeURIComponent('Club Clem · Conseil fêtes')}">Une question ? <u style="color:var(--brun)">Écris-moi</u></a></div>`;
}
const FETES_MOTS = {
  '2026-12-21': "Les fêtes commencent. Ton seul objectif : en profiter, avec quelques gestes simples pour te sentir bien.",
  '2026-12-22': "Un repas de fête ce soir ? Prends ton Anti-Sucres juste avant : il limite le pic de glycémie et les envies de sucre qui suivent.",
  '2026-12-23': "Ton Body Boost, c'est ton capteur de graisses des fêtes : son chitosan piège une partie des graisses alimentaires. Prends-le le matin, pendant ton petit-déjeuner, avec un grand verre d'eau.",
  '2026-12-24': "Ce soir, savoure chaque bouchée. Ton Anti-Sucres juste avant le dîner, et tout le reste, c'est du bonheur.",
  '2026-12-25': "Joyeux Noël ! Aujourd'hui, pas de règles : juste les gens que tu aimes, et un peu de temps pour toi. 🎄",
  '2026-12-26': "Le lendemain de fête, on ne compense pas : on reprend simplement son rythme. Une assiette riche en protéines et un grand verre d'eau, c'est parfait.",
  '2026-12-27': "Une petite marche après le repas aide ton corps à mieux gérer les sucres. Même dix minutes, ça compte.",
  '2026-12-28': "Pendant les fêtes, ton meilleur réflexe : l'Anti-Sucres juste avant le repas le plus riche de ta journée.",
  '2026-12-29': "Commence ton assiette par les légumes, puis les protéines, et garde les féculents pour la fin : ton pic de glycémie sera plus doux.",
  '2026-12-30': "Les jours de fête, Body Boost t'aide sur trois plans : il favorise la satiété, soutient le métabolisme des graisses et capte une partie des graisses du repas.",
  '2026-12-31': "Dernier soir de l'année : ton Anti-Sucres avant le dîner, et surtout, fête tout ce que tu as accompli cette année. ✨",
  '2027-01-01': "Bonne année ! Cette année encore, continue à te choisir, un petit geste après l'autre. 🤎",
  '2027-01-02': "Pas besoin de tout recommencer : on reprend simplement là où on s'était arrêtées.",
  '2027-01-03': "Ta détox commence au réveil : un grand verre d'eau, et ton Daily Superfood au petit-déjeuner.",
  '2027-01-04': "Aujourd'hui, une assiette simple et faite maison. La nouvelle recette de la semaine est là pour ça.",
  '2027-01-05': "Des protéines à chaque repas : c'est ce qui t'aide le plus à relancer ta perte de poids, sans avoir faim.",
  '2027-01-06': "Jambes lourdes, chevilles gonflées ? Ton Body Flow aide ton corps à éliminer l'eau retenue. Et ce soir, jambes contre le mur.",
  '2027-01-07': "Dix minutes de marche après le repas : c'est simple, et ça aide ton ventre à dégonfler.",
  '2027-01-08': "Daily Superfood, c'est 115 nutriments pour soutenir ton foie après les fêtes. Ton geste détox du matin.",
  '2027-01-09': "Ce week-end, offre-toi une séance de l'onglet Bouger. Ton corps te dira merci.",
  '2027-01-10': "Ce soir, couche-toi un peu plus tôt : le sommeil aide aussi ton corps à se réguler.",
  '2027-01-11': "Déjà une semaine de reprise. Regarde tout ce que tu as remis en place, en douceur. Je suis fière de toi. 🤎"
};
function noelBanner() {
  return `<div class="card center" style="border:1.5px solid var(--or);padding:20px 16px">
  <span class="lab" style="color:var(--or)">Noël · Édition limitée</span>
  <div class="serif" style="font-size:24px;line-height:1.15;margin-top:8px">Les coffrets de Noël sont arrivés 🎁</div>
  <p class="small" style="margin:8px 0 0;color:var(--brun);line-height:1.45">Un cadeau pour penser à soi, ou à celles qu'on aime.</p>
  <div style="margin-top:14px;text-align:left">${COFFRETS.map(([img, n, a, p, id, c], k) => `<a href="https://shop.sellingathome.com/clemencemarchadour/products/${id}" target="_blank" rel="noopener" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;padding:10px 0;${k ? 'border-top:1px solid var(--filet)' : ''}"><img src="img/ban/${img}" alt="" style="width:44%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;display:block;flex:none"><div><div class="serif" style="font-size:17px;line-height:1.15">${n}</div><div class="small muted" style="margin-top:4px;line-height:1.35">${c}</div><div style="margin-top:6px;font-size:14px"><s class="muted">${a}\u00a0€</s> <b style="color:var(--brun)">${p}\u00a0€</b></div></div></a>`).join('')}</div>
  <a class="btn full mt" href="${C.shop}" target="_blank" rel="noopener">Je découvre les coffrets</a>
  <a style="display:block;margin-top:12px;font-size:13px;color:var(--txt2);text-decoration:none" href="mailto:clemence@belles-soeurs.com?subject=${encodeURIComponent('Club Clem · Conseil coffret de Noël')}">Tu hésites pour un cadeau ? <u style="color:var(--brun)">Écris-moi</u></a></div>`;
}
function bsdBanner(ph) {
  const av = ph === 'avant', we = !av && bsdWe(), last = !av && (/[?&]last=1/.test(location.search) || today() === BSD_END);
  const sub = encodeURIComponent('Club Clem · Conseil Belles Sœurs Days');
  return `<div class="card center" style="border:1.5px solid var(--or);padding:0;overflow:hidden">
  <img src="img/ban/${last ? 'noel.jpg' : 'v4.jpg'}" style="width:100%;height:190px;object-fit:cover;object-position:${last ? '50% 50%' : '50% 56%'};display:block" alt="">
  <div style="padding:18px 20px 20px"><span class="lab" style="color:var(--or);white-space:nowrap;font-size:min(11px,2.85vw);letter-spacing:.1em">${av ? `Belles Sœurs Days · ${bsdQ().des}` : last ? 'Belles Sœurs Days · Dernier jour' : we ? 'Belles Sœurs Days · Spécial week-end' : 'Belles Sœurs Days · En ce moment'}</span>
  <div class="serif" style="font-size:24px;line-height:1.15;margin-top:8px">${last ? 'Dernier jour pour ton Collagène OFFERT' : we ? 'Le bon moment pour ton rituel de 3 mois' : 'Ton mois de Collagène OFFERT'}</div>${last ? `<p class="small" style="margin:8px 0 0;color:var(--brun);line-height:1.45">Les Belles Sœurs Days se terminent aujourd'hui. Et pour tes cadeaux de Noël, pense à jeter un œil aux coffrets soins 🎁</p>` : ''}${av ? `<p class="small" style="margin:6px 0 0;color:var(--brun)">En avant-première, rien que pour les membres du Club : personne d'autre n'est encore au courant.</p>` : ''}
  ${we ? `<p class="small" style="margin:8px 0 0;color:var(--brun);line-height:1.45">Tu es tranquille jusqu'en mars, et ton mois de Collagène Liquide est <b>OFFERT</b> dès ${BSD_MIN} d'achat (valeur 79 €).</p><p class="small muted" style="margin:6px 0 0">Jusqu'au 2 décembre, dans la limite des stocks disponibles.</p>` : `<p class="small muted" style="margin:6px 0 0">Dès ${BSD_MIN} d'achat, d'une valeur de 79 €. ${av ? cap(bsdQ().apartir) + ', dans' : 'Dans'} la limite des stocks disponibles.</p>`}
  ${av ? `<button class="btn full mt" data-go="rituel|fiche|collagene">Découvrir mon cadeau</button>` : `<a class="btn full mt" href="${C.shop}" target="_blank" rel="noopener">${last ? "J'en profite avant la fin" : we ? 'Je choisis mon rituel' : "J'en profite"}</a>`}
  <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--filet);display:flex;flex-direction:column;gap:8px;text-align:left">
  <a style="font-size:13px;color:var(--txt2);text-decoration:none;line-height:1.4" href="mailto:clemence@belles-soeurs.com?subject=${sub}">Un conseil pour choisir ? <u style="color:var(--brun)">Écris-moi</u></a>
  <a style="font-size:13px;color:var(--txt2);text-decoration:none;line-height:1.4" href="mailto:contact@belles-soeurs.com">Une question sur ta commande ou ta livraison ? <u style="color:var(--brun)">contact@belles-soeurs.com</u></a>
  </div></div></div>`;
}
const prepMine = () => C.produits.filter(p => S.mine[p.id] && !S.mine[p.id].todo && stockEnd(p.id)).sort((a, b) => stockEnd(a.id) < stockEnd(b.id) ? -1 : 1);
const prepOn = id => S.prep && id in S.prep ? !!S.prep[id] : !!(S.mine[id] && !S.mine[id].todo);
function prepCard() {
  const m = prepMine(), n = C.produits.filter(p => prepOn(p.id)).length, f = m[0];
  const titre = f ? (stockLeft(f.id) > 0 ? `Ton stock de ${esc(f.name)} se termine vers le ${dateCourte(stockEnd(f.id))}` : `Ton stock de ${esc(f.name)} est terminé`) : 'Fais ta liste pour les Belles Sœurs Days';
  return `<div class="card tap" data-go="journee|prep|"><div class="row between"><span class="lab">Préparer ma commande</span>${n ? `<span class="pill">${n} produit${n > 1 ? 's' : ''}</span>` : ''}</div>
  <div class="serif" style="font-size:19px;margin-top:8px">${titre}</div>
  <div class="small muted" style="margin-top:4px">Fais ta liste maintenant, elle reste enregistrée ici.</div></div>`;
}
function bsdFiche(ph) {
  const t = ph === 'avant'
    ? `<b>Belles Sœurs Days, ${bsdQ().des.toLowerCase()}</b><br>Ton mois de Collagène Liquide est offert dès ${BSD_MIN} d'achat, quels que soient les produits de ton panier : compléments, soins, tout compte.<br><br><span class="small">Par exemple, si tu prends ton rituel de 3 mois de Collagène, ton 4e mois est offert : 4 mois pour le prix de 3.</span><br><br>Dans la limite des stocks disponibles.`
    : `<b>C'est le moment</b><br>Ton mois de Collagène Liquide est offert dès ${BSD_MIN} d'achat, quels que soient les produits de ton panier : compléments, soins, tout compte.<br><br><span class="small">Par exemple, si tu prends ton rituel de 3 mois de Collagène, ton 4e mois est offert : 4 mois pour le prix de 3.</span><br><br>Dans la limite des stocks disponibles.`;
  return `<div class="card" style="border:1.5px solid var(--or);background:#FBF5E8;margin-top:16px"><span style="font-size:20px">🎁</span><p style="margin:6px 0 0;line-height:1.45">${t}</p></div>`;
}
function prow(p) {
  const on = prepOn(p.id), mine = S.mine[p.id] && !S.mine[p.id].todo && stockEnd(p.id);
  const note = mine ? (stockLeft(p.id) > 0 ? `ton stock se termine vers le ${dateCourte(stockEnd(p.id))}` : 'ton stock est terminé') : p.id === 'collagene' ? `offert dès ${BSD_MIN} d'achat` : '';
  return `<div class="check ${on ? 'on' : ''}" data-act="prepT" data-v="${p.id}" style="padding:10px 0"><span class="box">${on ? '✓' : ''}</span><img class="prod" src="${p.img}" alt=""><span class="ctext grow" style="text-decoration:none;opacity:1;color:var(--brun)">${esc(p.name)}${note ? `<br><span class="small" style="text-decoration:none;color:${mine ? 'var(--sauge-f)' : 'var(--or)'}">${note}</span>` : ''}</span></div>`;
}
function vPrep() {
  const mine = prepMine(), ids = new Set(mine.map(p => p.id)), rest = C.produits.filter(p => !ids.has(p.id));
  const av = bsdPhase() === 'avant';
  return `${back('Ma journée', 'journee')}<h2>Préparer ma commande</h2>
  <p class="muted small">Coche ce que tu veux commander pendant les Belles Sœurs Days. Ta liste reste enregistrée ici${av ? ', prête pour le grand jour' : ''}.</p>
  <div class="card" style="border:1.5px solid var(--or);background:#FBF5E8"><span style="font-size:20px">🎁</span><p class="small" style="margin:6px 0 0">${av ? 'Rappel' : 'En ce moment'} : ton mois de Collagène Liquide est offert dès <b>${BSD_MIN} d'achat</b>${av ? ', ' + bsdQ().apartir : ''}, dans la limite des stocks disponibles.</p></div>
  ${mine.length ? `<p class="lab mt2">Mon rituel</p>${mine.map(prow).join('')}` : ''}
  <p class="lab mt2">${mine.length ? 'Toute la gamme' : 'La gamme'}</p>${rest.map(prow).join('')}
  <p class="lab mt2">Et aussi</p>
  <a class="card tap row" href="${C.shop}" target="_blank" rel="noopener" style="padding:14px 16px;text-decoration:none"><div class="grow"><div class="serif" style="font-size:17px">Découvrir les soins Belles Sœurs</div><div class="small muted">Pour compléter ta commande</div></div><span class="muted">›</span></a>
  <a class="btn full mt" href="${C.shop}" target="_blank" rel="noopener">Commander chez Clem</a>
  <p class="fine mt">Le bouton de commande ouvre ta boutique. Les prix et l'offre sont ceux indiqués sur la boutique au moment de ta commande.</p>`;
}
