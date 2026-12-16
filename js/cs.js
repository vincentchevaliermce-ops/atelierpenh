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

/* Accueil : le film Fully Booked dans l'en-tête. Il tourne sans le son tant qu'il est à l'écran (bloc ci-dessus) ;
   ce bouton le relance depuis le début avec le son, et le lecteur reçoit ses commandes. À la fin, il reprend en boucle sans le son. */
(function () {
  var boxes = document.querySelectorAll('.hxf'); if (!boxes.length) return;
  for (var i = 0; i < boxes.length; i++) (function (box) {
    var b = box.querySelector('.fsnd'); if (!b) return;
    function shown() { var vs = box.querySelectorAll('video'); for (var k = 0; k < vs.length; k++) if (vs[k].offsetParent !== null) return vs[k]; return vs[0]; }
    function go(v) { var p = v.play(); if (p && p.catch) p.catch(function () { }); }
    b.addEventListener('click', function () {
      var v = shown(); if (!v) return;
      v.muted = false; v.loop = false; v.controls = true; v.dataset.user = '';
      try { v.currentTime = 0; } catch (e) { }
      box.classList.add('snd'); go(v);
      v.addEventListener('ended', function back() { v.removeEventListener('ended', back); v.controls = false; v.muted = true; v.loop = true; box.classList.remove('snd'); go(v); });
    });
  })(boxes[i]);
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
  return; /* remplacé par /js/ap-stats.js (base D1 atelierpenh-stats) le 15/12/2026 */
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
    else if (/^((\/|\/fr)?#contact|\/start-a-project|\/demarrer-un-projet)$/.test(h)) hit('cta');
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
  var cur = document.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); cur.textContent = document.documentElement.lang === 'km' ? 'មើលករណីសិក្សា →' : fr ? 'Voir le cas →' : 'View the case →'; document.body.appendChild(cur);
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

/* ===== Effets « agence » : titres mot à mot, chiffres qui défilent, images qui se dévoilent, parallaxe, boutons aimantés, curseur, bandeau au défilement. Tout est coupé si mouvement réduit. ===== */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var D = document, R = D.documentElement;
  R.classList.add('fx');

  /* 1. titres découpés mot à mot */
  function split(el) {
    if (el.dataset.sp) return; el.dataset.sp = 1;
    var i = 0, walk = function (n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = D.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(D.createTextNode(w)); return; }
            var o = D.createElement('span'); o.className = 'w'; var s = D.createElement('span'); s.textContent = w; s.style.setProperty('--i', i++); o.appendChild(s); frag.appendChild(o);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    };
    walk(el); el.classList.add('sp');
  }
  var hero = D.querySelector('.show h1, .hero h1');
  if (hero) { split(hero); requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('in'); }); }); }
  var hs = D.querySelectorAll('main h2:not(.foot-h)');
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' }) : null;
  for (var k = 0; k < hs.length; k++) { var h = hs[k]; if (h.getBoundingClientRect().top < innerHeight * .9) continue; h.classList.remove('rv8'); split(h); io && io.observe(h); }

  /* 2. chiffres qui défilent */
  function count(el, delay) {
    if (el.dataset.ct) return; el.dataset.ct = 1;
    var parts = el.innerHTML.split(/(\d[\d,   ]*\d|\d)/), nums = [];
    parts.forEach(function (p, j) { if (j % 2) { var sep = (p.match(/[,   ]/) || [''])[0]; nums.push({ j: j, v: parseInt(p.replace(/\D/g, ''), 10), sep: sep }); } });
    if (!nums.length) return;
    function fmt(v, sep) { var s = String(v); return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s; }
    var t0 = 0, dur = 1400;
    function f(t) {
      if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3), out = parts.slice();
      nums.forEach(function (n) { out[n.j] = fmt(Math.round(n.v * e), n.sep); });
      el.innerHTML = out.join(''); if (p < 1) requestAnimationFrame(f);
    }
    setTimeout(function () { requestAnimationFrame(f); }, delay || 0);
  }
  D.querySelectorAll('.hx-chip b').forEach(function (b, i) { count(b, 900 + i * 200); });
  var cs = D.querySelectorAll('.roi-g b, .ofr-p b, .ofr-math b.big, .proof b');
  var io2 = io && new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); io2.unobserve(e.target); } }); }, { threshold: .6 });
  cs.forEach(function (b) { io2 && io2.observe(b); });

  /* 3. images qui se dévoilent */
  var imgs = D.querySelectorAll('.feat img, .cc img, .phones, .ba-in, .me img, .roi-g > div, .uniq > div, .svl a, .cs-gal figure, .chain li');
  var io3 = io && new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io3.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
  imgs.forEach(function (el, i) { if (el.getBoundingClientRect().top < innerHeight) return; el.classList.add('ir'); var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0; el.style.setProperty('--d', (sib % 6) * 80 + 'ms'); io3 && io3.observe(el); });

  /* 4. barre de progression, bandeau qui suit le défilement, chaîne qui se remplit */
  var bar = D.createElement('div'); bar.className = 'scrollbar'; bar.setAttribute('aria-hidden', 'true'); D.body.appendChild(bar);
  var tk = D.querySelector('.ticker > div'), chain = D.querySelector('.chain ol'), last = scrollY, vel = 0, off = 0, raf = 0;
  function loop() {
    var y = scrollY, h = R.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    vel += ((y - last) - vel) * .12; last = y;
    if (tk) { off -= 0.6 + Math.abs(vel) * .35; var w = tk.scrollWidth / 2; if (-off > w) off += w; tk.style.transform = 'translate3d(' + off + 'px,0,0) skewX(' + Math.max(-8, Math.min(8, -vel * .15)) + 'deg)'; }
    if (chain) { var r = chain.getBoundingClientRect(), p = (innerHeight * .85 - r.top) / (r.height + innerHeight * .4); chain.style.setProperty('--p', Math.max(0, Math.min(1, p))); }
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  D.addEventListener('visibilitychange', function () { if (D.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(loop); });

  if (!fine) return;
  /* 5. parallaxe du visuel d'accueil */
  var hv = D.querySelector('.hx-v');
  if (hv) {
    var mx = 0, my = 0, tx = 0, ty = 0, on = false;
    D.querySelector('.show').addEventListener('mousemove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; if (!on) { on = true; requestAnimationFrame(pl); } });
    function pl() { mx += (tx - mx) * .08; my += (ty - my) * .08; hv.style.setProperty('--mx', mx.toFixed(4)); hv.style.setProperty('--my', my.toFixed(4)); if (Math.abs(tx - mx) + Math.abs(ty - my) > .001) requestAnimationFrame(pl); else on = false; }
  }
  /* 6. boutons aimantés */
  D.querySelectorAll('.btn, header .cta, .wtog button').forEach(function (b) {
    b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * .22 + 'px,' + (e.clientY - r.top - r.height / 2) * .3 + 'px)'; });
    b.addEventListener('mouseleave', function () { b.style.transform = ''; });
  });
  /* 7. curseur point */
  var dot = D.createElement('div'); dot.className = 'cdot'; dot.setAttribute('aria-hidden', 'true'); D.body.appendChild(dot);
  var cx = -100, cy = -100, dx = -100, dy = -100, moving = false;
  addEventListener('mousemove', function (e) { cx = e.clientX; cy = e.clientY; if (!moving) { moving = true; requestAnimationFrame(cm); } }, { passive: true });
  function cm() { dx += (cx - dx) * .25; dy += (cy - dy) * .25; dot.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)'; if (Math.abs(cx - dx) + Math.abs(cy - dy) > .3) requestAnimationFrame(cm); else moving = false; }
  D.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('a,button,input,select,textarea,summary,label');
    dot.classList.toggle('big', !!a); dot.classList.toggle('off', !!(e.target.closest && e.target.closest('.cc a,.feat,.cases a,.wlist a')));
  });
  D.addEventListener('mouseleave', function () { dot.classList.add('off'); });
})();
