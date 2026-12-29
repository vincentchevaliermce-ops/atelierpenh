/* Atelier Penh · formulaire de brief : le message s'écrit tout seul, envoi par WhatsApp, Telegram ou e-mail */
(function () {
  var form = document.getElementById('form'); if (!form) return;
  var fr = document.documentElement.lang === 'fr';
  var L = fr ? { brief0: 'Bonjour Vincent, j’aimerais parler d’un projet.', hi: 'Bonjour Vincent, je suis {n}', frm: ' de {b}', for_: 'Bonjour Vincent, je vous écris pour {b}', hello: 'Bonjour Vincent', ask: 'J’aimerais parler de mon projet.', proj: 'Projet', budg: 'Budget', time: 'Échéance', sep: ' : ', subj: 'Projet', copied: 'Message copié : collez-le dans Telegram.' }
               : { brief0: 'Hello Vincent, I\'d like to talk about a project.', hi: 'Hello Vincent, I\'m {n}', frm: ' from {b}', for_: 'Hello Vincent, I\'m writing for {b}', hello: 'Hello Vincent', ask: 'I\'d like to talk about my project.', proj: 'Project', budg: 'Budget', time: 'Timing', sep: ': ', subj: 'Project', copied: 'Message copied: paste it in Telegram.' };
  function $(id) { return document.getElementById(id); }
  function v(id) { var e = $(id); return e ? e.value.trim() : ''; }
  var wa = $('kWa'), tg = $('kTg'), mail = $('kMail'), prev = $('waPrev'), note = $('kNote'), touched = false;
  function msg() {
    var n = v('f-name'), b = v('f-biz'), m = v('f-msg'), p = v('f-proj'), bu = v('f-budg'), t = v('f-time');
    if (!touched || (!n && !b && !m && !p && !bu && !t)) return L.brief0;
    var s = n ? L.hi.replace('{n}', n) + (b ? L.frm.replace('{b}', b) : '') : b ? L.for_.replace('{b}', b) : L.hello;
    s += '. ' + L.ask;
    var lines = [];
    if (p) lines.push(L.proj + L.sep + p); if (bu) lines.push(L.budg + L.sep + bu); if (t) lines.push(L.time + L.sep + t);
    return s + (lines.length ? '\n' + lines.join('\n') : '') + (m ? '\n\n' + m : '');
  }
  function upd() {
    var m = msg();
    if (wa) wa.href = 'https://wa.me/855968085673?text=' + encodeURIComponent(m);
    if (mail) mail.href = 'mailto:vincent@atelierpenh.com?subject=' + encodeURIComponent(L.subj + (v('f-biz') ? ' · ' + v('f-biz') : '')) + '&body=' + encodeURIComponent(m);
    if (prev) prev.textContent = m;
  }
  var els = form.querySelectorAll('input,select,textarea');
  for (var i = 0; i < els.length; i++) {
    els[i].addEventListener('input', function () { touched = true; upd(); });
    els[i].addEventListener('change', function () { touched = true; upd(); });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); upd(); if (wa) wa.click(); });
  if (tg) tg.addEventListener('click', function () {
    var m = msg();
    try { navigator.clipboard.writeText(m).then(function () { if (note) note.textContent = L.copied; }, function () { }); } catch (_) { }
  });
  upd();
})();

/* ?offer=fully-booked : présélectionne l'offre */
(function () {
  if (!/[?&]offer=fully-booked/.test(location.search)) return;
  var s = document.getElementById('f-proj'); if (s && s.options.length > 1) { s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })); }
})();
