/* Atelier Penh · the live check, browser side.
   Sends the pinned business to the Worker (ap-audit), reads the answers as they arrive, and turns each one into a line
   of the wheel: what was found, where, and what I would do about it. Nothing here invents a figure: a link the Worker
   could not see says so. Without a Worker address the check is off; "?audit=demo" plays sample data, labelled as such. */
(function () {
  'use strict';
  var ENDPOINT = 'https://ap-audit.vincent-chevalier-mce.workers.dev/audit';   /* the Worker (ap-audit), deployed on 15 Dec 2026 */
  var FR = /^fr/i.test(document.documentElement.lang || ''), DEMO = /[?&]audit=demo/.test(location.search);
  var T = FR ? {
    looking: 'Je vérifie…', err: 'Vérification interrompue', src: 'source', demo: 'Données d’exemple',
    p_ok: 'Fiche Google trouvée : {n}', p_no: 'Fiche Google introuvable par une recherche web', p_mine: 'Fiche Google confirmée', p_none: 'Pas de fiche Google (votre réponse)', mine: 'confirmé par vous', p_h: 'horaires affichés', p_nh: 'horaires absents ou introuvables',
    g_ok: '★ {r} · {n} avis Google', g_no: 'Note Google illisible depuis le web', g_none: 'Pas d’avis Google (votre réponse)', rk_ok: 'Dans les premiers résultats pour « {q} »', rk_no: 'Absent des premiers résultats pour « {q} »', rk_top: 'On y trouve : {l}',
    ai_ok: 'Une IA vous cite pour « {q} »', ai_no: 'Une IA ne vous cite pas pour « {q} »', ai_none: 'Une IA ne cite encore personne pour « {q} »', ai_top: 'Elle cite : {l}', ai_sub: 'Claude, interrogé sans le web',
    w_ok: '{h} · répond en {s} s', w_slow: '{h} · lent ({s} s)', w_down: '{h} ne répond pas', w_no: 'Aucun site trouvé', w_mob: 'adapté au téléphone', w_sec: 'sécurisé', w_desc: 'description pour Google',
    b_own: 'Réservation en ligne', b_plat: 'Réservable sur une plateforme, avec commission', b_msg: 'Réservation par message seulement', b_no: 'Aucune réservation en ligne trouvée', c_chat: 'WhatsApp, Telegram ou Messenger en un clic', c_tel: 'téléphone en un clic', c_none: 'pas de site où vérifier le contact',
    s_none: 'Aucun réseau social trouvé',
    reco: ['Une fiche Google complète : catégories, horaires, photos, services avec prix.', 'Une machine à avis : un QR au comptoir, un message au bon moment, chaque avis reçoit une réponse.', 'Une fiche tenue à jour et un site que Google sait lire : c’est ce qui classe.', 'Un site et une fiche que les IA savent lire : faits clairs, prix, horaires, avis.', 'Un site vitrine rapide, adapté au téléphone, en anglais et en français.', 'La réservation directe, jour et nuit, avec rappel. Et un contact en un clic.', 'Vos réseaux reliés à la page de réservation. Leur animation se fait sur devis.'],
    limit: 'Trop de bilans aujourd’hui. Écrivez-moi, je fais le vôtre à la main.', off: 'Le bilan en direct est en pause. Écrivez-moi, je fais le vôtre à la main.'
  } : {
    looking: 'Checking…', err: 'Check interrupted', src: 'source', demo: 'Sample data',
    p_ok: 'Google listing found: {n}', p_no: 'Google listing not found by a web search', p_mine: 'Google listing confirmed', p_none: 'No Google listing (your answer)', mine: 'confirmed by you', p_h: 'opening hours shown', p_nh: 'opening hours missing or not found',
    g_ok: '★ {r} · {n} Google reviews', g_no: 'Google rating not readable from the web', g_none: 'No Google reviews (your answer)', rk_ok: 'In the first results for “{q}”', rk_no: 'Not in the first results for “{q}”', rk_top: 'They show: {l}',
    ai_ok: 'An AI names you for “{q}”', ai_no: 'An AI does not name you for “{q}”', ai_none: 'An AI names nobody yet for “{q}”', ai_top: 'It names: {l}', ai_sub: 'Claude, asked without the web',
    w_ok: '{h} · answers in {s} s', w_slow: '{h} · slow ({s} s)', w_down: '{h} does not answer', w_no: 'No website found', w_mob: 'phone-ready', w_sec: 'secure', w_desc: 'description for Google',
    b_own: 'Online booking', b_plat: 'Bookable on a platform, with commission', b_msg: 'Booking by message only', b_no: 'No online booking found', c_chat: 'WhatsApp, Telegram or Messenger in one tap', c_tel: 'phone in one tap', c_none: 'no website to check the contact on',
    s_none: 'No social media found',
    reco: ['A complete Google listing: categories, hours, photos, services with prices.', 'A review machine: a QR at the counter, a message at the right moment, every review answered.', 'A listing kept alive and a site Google can read: that is what ranks.', 'A site and a listing the AIs can read: clear facts, prices, hours, reviews.', 'A fast, phone-ready showcase site, in English and French.', 'Direct booking, day and night, with a reminder. And contact in one tap.', 'Your social pages tied to the booking page. Running them is a separate quote.'],
    limit: 'Too many checks today. Write to me and I will do yours by hand.', off: 'The live check is paused. Write to me and I will do yours by hand.'
  };
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k] == null ? '' : o[k]; }); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function num(x) { return FR ? String(x).replace('.', ',') : String(x); }
  function ck(ok, t) { return (ok ? '✓ ' : '✗ ') + t; }
  /* one answer of the Worker → one line of the checklist: state (ok, weak, miss), the finding, its ticks, a source.
     Seven indicators of online presence: 1 Google profile, 2 reviews, 3 search, 4 AI, 5 website, 6 booking and contact, 7 social. */
  function line(e) { var st = e.error ? 'miss' : e.p >= .75 * e.m ? 'ok' : e.p > 0 ? 'weak' : 'miss', v = '', sub = '', src = e.source_url || ((e.sources || [])[0] || {}).url || '';
    if (e.error) return { st: 'miss', v: T.err, sub: '', src: '', err: true };
    if (e.n === 1) { if (e.declared) { v = e.found ? T.p_mine : T.p_none; sub = e.found ? ck(e.hours, e.hours ? T.p_h : T.p_nh) + ' · ' + T.mine : ''; } else { v = e.found ? f(T.p_ok, { n: e.name || '' }).replace(/[:：]\s*$/, '') : T.p_no; if (e.found) sub = ck(e.hours, e.hours ? T.p_h : T.p_nh); } }
    if (e.n === 2) { v = e.rating != null ? f(T.g_ok, { r: num(e.rating), n: e.reviews == null ? '?' : e.reviews }) : e.declared ? T.g_none : T.g_no; if (e.declared && e.rating != null) sub = T.mine; }
    if (e.n === 3) { v = f(e.listed ? T.rk_ok : T.rk_no, { q: e.query || '' }); if (!e.listed && e.top && e.top.length) sub = f(T.rk_top, { l: e.top.slice(0, 3).join(', ') }); }
    if (e.n === 4) { v = f(e.listed ? T.ai_ok : e.none ? T.ai_none : T.ai_no, { q: e.query || '' }); if (!e.query) v = v.replace(/\s+(for|pour)\s+[“«].*$/, ''); sub = !e.listed && e.names && e.names.length ? f(T.ai_top, { l: e.names.slice(0, 3).join(', ') }) : T.ai_sub; src = ''; }
    if (e.n === 5) { var c = e.check; if (!e.url) v = T.w_no; else if (!c || !c.ok) v = f(T.w_down, { h: host(e.url) }); else { v = f(c.ms < 2500 ? T.w_ok : T.w_slow, { h: host(e.url), s: num((c.ms / 1000).toFixed(1)) }); sub = [ck(c.mobile, T.w_mob), ck(c.https, T.w_sec), ck(c.desc, T.w_desc)].join('  '); } src = e.url || ''; }
    if (e.n === 6) { var k = e.contact; v = e.type === 'own' ? T.b_own : e.type === 'platform' ? T.b_plat : e.type === 'message' ? T.b_msg : T.b_no; sub = k ? [ck(k.wa || k.tg || k.msgr, T.c_chat), ck(k.tel, T.c_tel)].join('  ') : T.c_none; src = e.url || ''; }
    if (e.n === 7) { v = e.facebook || e.instagram || e.tiktok ? [ck(!!e.facebook, 'Facebook'), ck(!!e.instagram, 'Instagram'), ck(!!e.tiktok, 'TikTok')].join('  ') : T.s_none; src = e.facebook || e.instagram || e.tiktok || ''; }
    return { st: st, v: v, sub: sub, src: /^https?:\/\//.test(src) ? src : '' }; }
  /* sample answers, for looking at the page before the Worker exists: never shown without the "?audit=demo" switch */
  function demo(q, on) { var ev = [{ t: 'link', n: 4, query: (q.kindLabel || 'spa').toLowerCase() + ' in ' + (q.area || 'Phnom Penh'), names: ['Bodia Spa', 'Soma Spa', 'Champei Spa'], listed: false, p: 0, m: 15 }, { t: 'link', n: 1, found: true, name: q.name, hours: false, p: 7, m: 10, source_url: 'https://www.google.com/maps' }, { t: 'link', n: 2, rating: 4.3, reviews: 27, p: 14, m: 25, source_url: 'https://www.google.com/maps' },
      { t: 'link', n: 7, facebook: 'https://www.facebook.com/', instagram: '', tiktok: '', p: 2, m: 5 }, { t: 'link', n: 3, query: 'best ' + (q.kindLabel || 'spa').toLowerCase() + ' in ' + (q.area || 'Phnom Penh'), top: ['Bodia Spa', 'Soma Spa', 'Devi Nature Spa'], listed: false, p: 0, m: 15 },
      { t: 'link', n: 5, url: 'https://example.com/', check: { ok: true, https: true, mobile: false, desc: false, ms: 4100 }, p: 11, m: 20 }, { t: 'link', n: 6, type: 'message', url: '', contact: { wa: false, tg: false, msgr: true, tel: false }, p: 5, m: 10 }, { t: 'done', score: 39 }], i = 0;
    (function next() { if (i >= ev.length) return; var e = ev[i++]; setTimeout(function () { on(e); next(); }, 600 + Math.random() * 800); })(); }
  function run(q, on) { if (DEMO || !ENDPOINT) { if (DEMO) demo(q, on); else on({ t: 'err', why: 'off' }); return; }
    fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q), credentials: 'omit' }).then(function (r) { if (r.status === 429) { on({ t: 'err', why: 'limit' }); return; } if (!r.ok || !r.body) throw new Error('http ' + r.status);
      var rd = r.body.getReader(), dec = new TextDecoder(), buf = '', done = false;
      (function pump() { rd.read().then(function (x) { if (x.done) { if (!done) on({ t: 'err' }); return; } buf += dec.decode(x.value, { stream: true }); var parts = buf.split('\n\n'); buf = parts.pop();
        parts.forEach(function (p) { var m = p.match(/^data: (.*)$/m); if (!m) return; try { var e = JSON.parse(m[1]); if (e.t === 'done') done = true; on(e); } catch (_) {} }); pump(); }).catch(function () { if (!done) on({ t: 'err' }); }); })();
    }).catch(function () { on({ t: 'err' }); }); }
  /* the same scale as the Worker, for the two lines the visitor confirms by hand: Google profile (10) and reviews (25) */
  function points12(found, hours, rating, reviews) { return [found ? 7 + (hours ? 3 : 0) : 0, !found || rating == null ? 0 : (rating >= 4.6 ? 12 : rating >= 4.2 ? 8 : 4) + (reviews >= 100 ? 13 : reviews >= 50 ? 10 : reviews >= 20 ? 6 : reviews >= 1 ? 3 : 0)]; }
  window.APAudit = { on: DEMO || !!ENDPOINT, demo: DEMO, run: run, line: line, T: T, points12: points12 };
})();
