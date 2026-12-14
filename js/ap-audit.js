/* Atelier Penh · the live check, browser side.
   Sends the pinned business to the Worker (ap-audit), reads the answers as they arrive, and turns each one into a line
   of the wheel: what was found, where, and what I would do about it. Nothing here invents a figure: a link the Worker
   could not see says so. Without a Worker address the check is off; "?audit=demo" plays sample data, labelled as such. */
(function () {
  'use strict';
  var ENDPOINT = '';   /* the Worker's address once it is deployed, e.g. 'https://ap-audit.<account>.workers.dev/audit' */
  var FR = /^fr/i.test(document.documentElement.lang || ''), DEMO = /[?&]audit=demo/.test(location.search);
  var T = FR ? {
    looking: 'Je cherche…', na: 'Pas vérifiable de l’extérieur', err: 'Recherche interrompue', src: 'source', demo: 'Données d’exemple',
    g_ok: '★ {r} · {n} avis Google', g_no: 'Aucune note Google trouvée', rk_ok: 'Dans les premiers résultats pour « {q} »', rk_no: 'Absent des premiers résultats pour « {q} »', rk_top: 'On y trouve : {l}',
    ai_ok: 'Une IA vous cite', ai_no: 'Une IA ne vous cite pas', ai_top: 'Elle cite : {l}', ai_sub: 'Claude, interrogé sans le web',
    w_ok: '{h} · répond en {s} s', w_slow: '{h} · lent ({s} s)', w_down: '{h} ne répond pas', w_no: 'Aucun site trouvé', w_mob: 'adapté au téléphone', w_nomob: 'pas adapté au téléphone', w_sec: 'sécurisé', w_nosec: 'non sécurisé', w_nodesc: 'sans description pour Google',
    b_own: 'Réservation en ligne trouvée', b_plat: 'Réservable sur une plateforme, avec commission', b_msg: 'Réservation par message seulement', b_no: 'Aucune réservation en ligne trouvée',
    s_none: 'Aucun réseau social trouvé', rev: 'Vous seul le savez. Je le mesure avec vous chaque mois.',
    reco: ['Une machine à avis : un QR au comptoir, un message au bon moment, chaque avis reçoit une réponse.', 'Une fiche Google complète et tenue à jour : c’est ce que Google classe.', 'Un site et une fiche que les IA savent lire : faits clairs, prix, horaires, avis.', 'Un site vitrine rapide, à votre image, en anglais et en français.', 'La réservation directe, jour et nuit, avec rappel. Sans commission.', 'Vos réseaux reliés à la page de réservation. Leur animation se fait sur devis.'],
    limit: 'Trop de bilans aujourd’hui. Écrivez-moi, je fais le vôtre à la main.', off: 'Le bilan en direct est en pause. Écrivez-moi, je fais le vôtre à la main.'
  } : {
    looking: 'Looking…', na: 'Cannot be seen from outside', err: 'Search interrupted', src: 'source', demo: 'Sample data',
    g_ok: '★ {r} · {n} Google reviews', g_no: 'No Google rating found', rk_ok: 'In the first results for “{q}”', rk_no: 'Not in the first results for “{q}”', rk_top: 'They show: {l}',
    ai_ok: 'An AI names you', ai_no: 'An AI does not name you', ai_top: 'It names: {l}', ai_sub: 'Claude, asked without the web',
    w_ok: '{h} · answers in {s} s', w_slow: '{h} · slow ({s} s)', w_down: '{h} does not answer', w_no: 'No website found', w_mob: 'phone-ready', w_nomob: 'not made for phones', w_sec: 'secure', w_nosec: 'not secure', w_nodesc: 'no description for Google',
    b_own: 'Online booking found', b_plat: 'Bookable on a platform, with commission', b_msg: 'Booking by message only', b_no: 'No online booking found',
    s_none: 'No social media found', rev: 'Only you know. I measure it with you every month.',
    reco: ['A review machine: a QR at the counter, a message at the right moment, every review answered.', 'A complete Google listing, kept alive: that is what Google ranks.', 'A site and a listing the AIs can read: clear facts, prices, hours, reviews.', 'A fast showcase site in your image, in English and French.', 'Direct booking, day and night, with a reminder. No commission.', 'Your social pages tied to the booking page. Running them is a separate quote.'],
    limit: 'Too many checks today. Write to me and I will do yours by hand.', off: 'The live check is paused. Write to me and I will do yours by hand.'
  };
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k] == null ? '' : o[k]; }); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function num(x) { return FR ? String(x).replace('.', ',') : String(x); }
  /* one answer of the Worker → one line: state (ok, weak, miss), what to show, a second line, a source */
  function line(e) { var st = e.error ? 'miss' : e.p >= .75 * e.m ? 'ok' : e.p > 0 ? 'weak' : 'miss', v = '', sub = '', src = e.source_url || ((e.sources || [])[0] || {}).url || '';
    if (e.error) return { st: 'miss', v: T.err, sub: '', src: '', err: true };
    if (e.n === 1) v = e.found ? f(T.g_ok, { r: num(e.rating), n: e.reviews == null ? '?' : e.reviews }) : T.g_no;
    if (e.n === 2) { v = f(e.listed ? T.rk_ok : T.rk_no, { q: e.query || '' }); if (!e.listed && e.top && e.top.length) sub = f(T.rk_top, { l: e.top.slice(0, 3).join(', ') }); }
    if (e.n === 3) { v = e.listed ? T.ai_ok : T.ai_no; sub = !e.listed && e.names && e.names.length ? f(T.ai_top, { l: e.names.slice(0, 3).join(', ') }) : T.ai_sub; src = ''; }
    if (e.n === 4) { var c = e.check; if (!e.url) v = T.w_no; else if (!c || !c.ok) v = f(T.w_down, { h: host(e.url) }); else { v = f(c.ms < 2500 ? T.w_ok : T.w_slow, { h: host(e.url), s: num((c.ms / 1000).toFixed(1)) }); sub = [c.mobile ? T.w_mob : T.w_nomob, c.https ? T.w_sec : T.w_nosec, c.desc ? '' : T.w_nodesc].filter(Boolean).join(' · '); } src = e.url || ''; }
    if (e.n === 5) { v = e.type === 'own' ? T.b_own : e.type === 'platform' ? T.b_plat : e.type === 'message' ? T.b_msg : T.b_no; src = e.url || ''; }
    if (e.n === 6) { var l = []; if (e.facebook) l.push('Facebook'); if (e.instagram) l.push('Instagram'); if (e.tiktok) l.push('TikTok'); v = l.length ? l.join(' · ') : T.s_none; src = e.facebook || e.instagram || e.tiktok || ''; }
    return { st: st, v: v, sub: sub, src: /^https?:\/\//.test(src) ? src : '' }; }
  /* sample answers, for looking at the page before the Worker exists: never shown without the "?audit=demo" switch */
  function demo(q, on) { var ev = [{ t: 'link', n: 3, names: ['Bodia Spa', 'Soma Spa', 'Champei Spa'], listed: false, p: 0, m: 15 }, { t: 'link', n: 1, found: true, rating: 4.3, reviews: 27, p: 17, m: 30, source_url: 'https://www.google.com/maps' },
      { t: 'link', n: 6, facebook: 'https://www.facebook.com/', instagram: '', tiktok: '', p: 4, m: 10 }, { t: 'link', n: 5, type: 'message', url: '', p: 4, m: 10 }, { t: 'link', n: 2, query: 'best ' + (q.kindLabel || 'spa') + ' in ' + (q.area || 'Phnom Penh'), top: ['Bodia Spa', 'Soma Spa', 'Devi Nature Spa'], listed: false, p: 0, m: 15 }, { t: 'link', n: 4, url: '', check: null, p: 0, m: 20 }, { t: 'done', score: 25 }], i = 0;
    (function next() { if (i >= ev.length) return; var e = ev[i++]; setTimeout(function () { on(e); next(); }, 700 + Math.random() * 900); })(); }
  function run(q, on) { if (DEMO || !ENDPOINT) { if (DEMO) demo(q, on); else on({ t: 'err', why: 'off' }); return; }
    fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q), credentials: 'omit' }).then(function (r) { if (r.status === 429) { on({ t: 'err', why: 'limit' }); return; } if (!r.ok || !r.body) throw new Error('http ' + r.status);
      var rd = r.body.getReader(), dec = new TextDecoder(), buf = '', done = false;
      (function pump() { rd.read().then(function (x) { if (x.done) { if (!done) on({ t: 'err' }); return; } buf += dec.decode(x.value, { stream: true }); var parts = buf.split('\n\n'); buf = parts.pop();
        parts.forEach(function (p) { var m = p.match(/^data: (.*)$/m); if (!m) return; try { var e = JSON.parse(m[1]); if (e.t === 'done') done = true; on(e); } catch (_) {} }); pump(); }).catch(function () { if (!done) on({ t: 'err' }); }); })();
    }).catch(function () { on({ t: 'err' }); }); }
  window.APAudit = { on: DEMO || !!ENDPOINT, demo: DEMO, run: run, line: line, T: T };
})();
