/* Atelier Penh · mesure des visites, côté navigateur (service ap-stats + base Cloudflare D1 atelierpenh-stats, 15/12/2026).
   Envoie : la page vue ; en quittant la page, le temps passé et la part lue ; les clics sur WhatsApp, Telegram, e-mail, téléphone,
   Messenger, réseaux et « Lancer un projet » (avec l'endroit du bouton) ; l'envoi du formulaire de brief (canal et nombre de champs
   remplis, jamais leur contenu) ; le bilan en direct du lab (commerce, type, quartier, note).
   Aucun cookie. « ?notrack » sur n'importe quelle page marque ce navigateur comme celui de Vincent (compté à part) ; « ?track » l'annule.
   Chaque page doit charger ce fichier et autoriser https://ap-stats.vincent-chevalier-mce.workers.dev dans connect-src. */
(function () {
  'use strict';
  var EP = 'https://ap-stats.vincent-chevalier-mce.workers.dev/e';
  if (window.APStats || !/(^|\.)atelierpenh\.com$/.test(location.hostname)) return;
  var Q = location.search || '', me = 0;
  try {
    if (/[?&]notrack(=|&|$)/.test(Q)) localStorage.setItem('ap-me', '1');
    else if (/[?&]track(=|&|$)/.test(Q)) localStorage.removeItem('ap-me');
    me = localStorage.getItem('ap-me') === '1' ? 1 : 0;
  } catch (_) { }
  function rid() {
    var s = '';
    try { var a = new Uint8Array(9); crypto.getRandomValues(a); for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2); }
    catch (_) { s = (Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 18); }
    return s;
  }
  /* une visite = un onglet ; une nouvelle visite commence après 30 minutes sans activité */
  var sid = '', nw = 0, now = Date.now(), last = 0;
  try { sid = sessionStorage.getItem('ap-sid') || ''; last = +sessionStorage.getItem('ap-st') || 0; } catch (_) { }
  if (!sid || (last && now - last > 18e5)) { sid = rid(); nw = 1; try { sessionStorage.setItem('ap-sid', sid); } catch (_) { } }
  function touch() { try { sessionStorage.setItem('ap-st', String(Date.now())); } catch (_) { } }
  touch();
  var lang = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
  var path = (location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1') || '/').slice(0, 120);
  function send(e, o) {
    var b = { e: e, p: path, s: sid, l: lang, me: me }, k;
    try { if (navigator.webdriver) b.b = 1; } catch (_) { }
    if (o) for (k in o) if (Object.prototype.hasOwnProperty.call(o, k) && o[k] != null && o[k] !== '') b[k] = o[k];
    var s = JSON.stringify(b);
    try { if (navigator.sendBeacon && navigator.sendBeacon(EP, new Blob([s], { type: 'text/plain' }))) return; } catch (_) { }
    try { fetch(EP, { method: 'POST', body: s, mode: 'no-cors', keepalive: true, credentials: 'omit', headers: { 'content-type': 'text/plain' } }).catch(function () { }); } catch (_) { }
  }
  window.APStats = { send: send };

  /* page vue : d'où l'on arrive (nom du site seulement) et paramètres utm */
  function qp(n) { var m = Q.match(new RegExp('[?&]' + n + '=([^&#]*)')); try { return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 40) : ''; } catch (_) { return ''; } }
  var ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (_) { }
  var utm = [qp('utm_source'), qp('utm_medium'), qp('utm_campaign')].join('|');
  send('pv', { n: nw, r: ref, u: utm === '||' ? '' : utm, ck: /[?&](gclid|gbraid|wbraid)=/.test(Q) ? 'gclid' : /[?&]fbclid=/.test(Q) ? 'fbclid' : '' });

  /* départ : secondes visibles depuis le dernier envoi et part de la page lue au plus loin */
  var vt = document.visibilityState === 'hidden' ? 0 : Date.now(), acc = 0, maxs = 0;
  function sc() {
    var d = document.documentElement, b = document.body, h = Math.max(d.scrollHeight, b ? b.scrollHeight : 0) - (window.innerHeight || d.clientHeight);
    var y = window.pageYOffset || d.scrollTop || 0, p = h > 40 ? Math.round(100 * Math.min(1, (y + 4) / h)) : 100;
    if (p > maxs) maxs = p;
  }
  addEventListener('scroll', sc, { passive: true });
  function leave() {
    if (vt) { acc += Date.now() - vt; vt = 0; }
    sc(); if (acc < 500) return;
    send('end', { d: Math.round(acc / 1000), sp: maxs }); acc = 0;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') leave(); else { vt = Date.now(); touch(); }
  });
  addEventListener('pagehide', leave);

  /* clics de contact, réseaux et « Lancer un projet » ; boutons du formulaire de brief (kWa, kTg, kMail) */
  function kind(h) {
    if (/^(https?:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|web\.whatsapp\.com)\/|whatsapp:)/i.test(h)) return 'wa';
    if (/^(https?:\/\/(t\.me|telegram\.me)\/|tg:)/i.test(h)) return 'tg';
    if (/^mailto:/i.test(h)) return 'mail';
    if (/^tel:/i.test(h)) return 'tel';
    if (/^https?:\/\/(m\.me|(www\.)?messenger\.com)\//i.test(h)) return 'msgr';
    if (/^https?:\/\/([a-z0-9-]+\.)*(facebook\.com|fb\.com|fb\.me)\//i.test(h)) return 'fb';
    if (/^https?:\/\/([a-z0-9-]+\.)*instagram\.com\//i.test(h)) return 'ig';
    if (/^https?:\/\/([a-z0-9-]+\.)*tiktok\.com\//i.test(h)) return 'tt';
    if (/^https?:\/\/([a-z0-9-]+\.)*linkedin\.com\//i.test(h)) return 'li';
    if (/^https?:\/\/([a-z0-9-]+\.)*(youtube\.com|youtu\.be)\//i.test(h)) return 'yt';
    if (/^https?:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(h)) return 'map';
    if (/^(\/|\/fr)?#contact$/i.test(h)) return 'cta';   /* the one button of the site, since 16 Dec 2026 */
    if (/^(https?:\/\/(www\.)?atelierpenh\.com)?\/(km\/)?(start-a-project|demarrer-un-projet|contact)(\.html)?([?#]|$)/i.test(h)) return 'cta';
    return '';
  }
  function where(el) {
    var t = el.getAttribute && (el.getAttribute('data-track') || el.getAttribute('data-src'));
    if (t) return t.slice(0, 40);
    for (var n = el; n && n !== document.body && n.nodeType === 1; n = n.parentNode) {
      if (n !== el && n.id) return n.id.slice(0, 40);
      var tn = n.tagName;
      if (tn === 'HEADER' || tn === 'FOOTER' || tn === 'NAV') return tn.toLowerCase();
      if (n.className && typeof n.className === 'string' && /(^|\s)(fab|float|sticky)/.test(n.className)) return 'fab';
    }
    return 'page';
  }
  function txt(a) { return (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30); }
  function filled() {
    var ids = ['f-name', 'f-biz', 'f-msg', 'f-proj', 'f-budg', 'f-time'], n = 0;
    for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && String(e.value || '').trim()) n++; }
    return n;
  }
  document.addEventListener('click', function (ev) {
    try {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a) return;
      var h = a.getAttribute('href') || '', k = kind(h), id = a.id;
      if (id === 'kWa' || id === 'kTg' || id === 'kMail') {
        var f = document.getElementById('form');
        send('brief', { k: id === 'kWa' ? 'wa' : id === 'kTg' ? 'tg' : 'mail', w: f ? where(f) : 'form', x: { f: filled(), pin: (/\/lab$/.test(path) || !!document.querySelector('.pp-stage')) && /maps\.google\.com/.test(decodeURIComponent(h)) ? 1 : 0   /* the map is the home since 15 Dec 2026 */ } });
        touch(); return;
      }
      if (!k) return;
      send('click', { k: k, w: where(a), x: { t: txt(a) } }); touch();
    } catch (_) { }
  }, true);

  /* bilan en direct (lab) : début, fin avec la note, ou erreur ; « ?audit=demo » est marqué comme démo */
  function hookAudit() {
    var A = window.APAudit;
    if (!A || typeof A.run !== 'function') return false;
    if (A.__st) return true;
    var run = A.run; A.__st = 1;
    A.run = function (q, on) {
      q = q || {};
      var info = { nm: String(q.name || '').slice(0, 60), kd: String(q.kindLabel || q.kind || '').slice(0, 40), ar: String(q.area || '').slice(0, 40), demo: A.demo ? 1 : 0 };
      var t0 = Date.now(), fin = false;
      send('audit_start', { x: info }); touch();
      return run.call(this, q, function (e) {
        try {
          if (!fin && e && e.t === 'done') { fin = true; send('audit_done', { x: { nm: info.nm, kd: info.kd, ar: info.ar, sc: typeof e.score === 'number' ? e.score : null, s: Math.round((Date.now() - t0) / 1000), demo: info.demo } }); }
          else if (!fin && e && e.t === 'err') { fin = true; send('audit_err', { x: { nm: info.nm, why: String(e.why || 'error').slice(0, 20), demo: info.demo } }); }
        } catch (_) { }
        return on.apply(this, arguments);
      });
    };
    return true;
  }
  if (!hookAudit()) {
    document.addEventListener('DOMContentLoaded', hookAudit);
    addEventListener('load', hookAudit);
  }
})();
