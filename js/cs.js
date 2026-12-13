/* Atelier Penh · pages études de cas et services : vidéos lues seulement à l'écran, jamais si mouvement réduit */
(function () {
  var vs = document.querySelectorAll('video[data-inview]'); if (!vs.length || !('IntersectionObserver' in window)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) return;
  var fr = document.documentElement.lang === 'fr';
  var IP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2h3v12H4zM9 2h3v12H9z"/></svg>', IL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2l10 6-10 6z"/></svg>';
  function lab(b, paused) { b.innerHTML = paused ? IL : IP; b.setAttribute('aria-label', paused ? (fr ? 'Lire la vidéo' : 'Play video') : (fr ? 'Mettre la vidéo en pause' : 'Pause video')); }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (v.dataset.user === 'off') return; if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { }); } else v.pause(); });
  }, { threshold: .35 });
  for (var i = 0; i < vs.length; i++) {
    (function (v) {
      var host = v.closest('figure') || v.parentNode; host.classList.add('vwrap');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'vbtn'; lab(b, false);
      b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); if (v.paused) { v.dataset.user = ''; var p = v.play(); if (p && p.catch) p.catch(function () { }); lab(b, false); } else { v.dataset.user = 'off'; v.pause(); lab(b, true); } });
      host.appendChild(b); io.observe(v);
    })(vs[i]);
  }
})();

/* vignettes des vidéos chargées seulement à l'approche de l'écran */
(function () {
  var vs = document.querySelectorAll('video[data-poster]'); if (!vs.length) return;
  function set(v) { if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); } }
  if (!('IntersectionObserver' in window)) { for (var i = 0; i < vs.length; i++) set(vs[i]); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { set(e.target); io.unobserve(e.target); } }); }, { rootMargin: '800px 0px' });
  for (var j = 0; j < vs.length; j++) io.observe(vs[j]);
})();

/* révélations douces au défilement (transform et opacity seulement, jamais si mouvement réduit) */
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = document.querySelectorAll('main section:not(.hero):not(.show) .wrap > *, main .band');
  var vh = innerHeight, list = [];
  for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (r.top > vh * .92) { els[i].classList.add('rv8'); list.push(els[i]); } }
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  list.forEach(function (el) { io.observe(el); });
})();

/* compteurs anonymes Abacus (même espace que l'ancien accueil) : pages vues, langue, appareil, source, clics de contact ; aucun cookie */
(function () {
  var p = location.pathname.replace(/\/$/, '') || '/';
  if (!/^(\/|\/fr|\/start-a-project|\/demarrer-un-projet)$/.test(p) || !window.fetch) return;
  try { if (/^(localhost|127\.|192\.168\.)/.test(location.hostname) || location.protocol === 'file:') return; } catch (_) { return; }
  var fr = document.documentElement.lang === 'fr';
  function hit(k) {
    var day = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10).replace(/-/g, '');
    try { fetch('https://abacus.jasoncameron.dev/hit/atelierpenh-com/' + k + '-' + day, { mode: 'no-cors', credentials: 'omit', keepalive: true, cache: 'no-store', referrerPolicy: 'no-referrer' }).catch(function () { }); } catch (_) { }
  }
  var home = p === '/' || p === '/fr';
  if (home) {
    hit('pv');
    var seen = false; try { seen = sessionStorage.getItem('ap-v') === '1'; sessionStorage.setItem('ap-v', '1'); } catch (_) { }
    if (!seen) {
      var mob = false; try { mob = matchMedia('(pointer: coarse)').matches; } catch (_) { }
      hit('v-' + (fr ? 'fr' : 'en') + '-' + (mob ? 'm' : 'd'));
      var rf = ''; try { rf = document.referrer ? new URL(document.referrer).hostname : ''; } catch (_) { }
      hit('s-' + (!rf ? 'direct' : /google\./.test(rf) ? 'google' : /(facebook|fb\.|instagram|t\.co$|twitter|x\.com|linkedin|tiktok|whatsapp|telegram)/.test(rf) ? 'social' : /atelierpenh\.com$/.test(rf) ? 'direct' : 'other'));
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href'), src = home ? (a.closest('#contact') ? 'contact' : 'hero') : 'contact';
    if (/wa\.me\//.test(h)) hit('wa-' + src); else if (/t\.me\//.test(h)) hit('tg'); else if (/^mailto:/.test(h)) hit('mail');
    else if (/^\/(start-a-project|demarrer-un-projet)$/.test(h)) hit('cta');
  }, true);
})();

/* comparateur avant/après */
(function () {
  var r = document.querySelectorAll('.ba-in input');
  for (var i = 0; i < r.length; i++) (function (inp) {
    var box = inp.parentNode; function set() { box.style.setProperty('--p', inp.value + '%'); }
    inp.addEventListener('input', set); set();
  })(r[i]);
})();

/* travaux : bascule grille / liste */
(function () {
  var t = document.querySelectorAll('.wtog button'); if (!t.length) return;
  var g = document.getElementById('wgrid'), l = document.getElementById('wlist');
  for (var i = 0; i < t.length; i++) t[i].addEventListener('click', function () {
    var list = this.dataset.v === 'list';
    for (var j = 0; j < t.length; j++) t[j].setAttribute('aria-pressed', String(t[j] === this));
    g.hidden = list; l.hidden = !list;
  });
})();

/* curseur « Voir le cas » et aperçu flottant (souris seulement) */
(function () {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var fr = document.documentElement.lang === 'fr';
  var cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); cur.textContent = fr ? 'Voir le cas →' : 'View the case →'; document.body.appendChild(cur);
  var pv = document.createElement('div'); pv.className = 'wprev'; pv.setAttribute('aria-hidden', 'true'); pv.innerHTML = '<img alt="">'; document.body.appendChild(pv);
  var x = 0, y = 0, raf = 0;
  function draw() { raf = 0; cur.style.left = x + 'px'; cur.style.top = y + 'px'; pv.style.left = x + 'px'; pv.style.top = y + 'px'; }
  addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('.cc a, .feat, .cases a, .wlist a');
    cur.classList.toggle('on', !!a && !(a.closest('.wlist')));
    var row = a && a.closest('.wlist') ? a : null;
    if (row && row.dataset.img) { pv.firstChild.src = row.dataset.img; pv.classList.add('on'); } else pv.classList.remove('on');
  });
})();
