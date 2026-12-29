/* Atelier Penh · the site as a map of Phnom Penh (drives js/ap-city3d.js).
   The city stays behind the page. The hero sits on it; the circle covers it; then each step that scrolls by sends the
   camera somewhere: the whole city, a client and its wheel, the offer, and the visitor's own pin. In the last step the
   visitor types an address or a business name (search on OpenStreetMap data), or taps the map: the P falls there. */
(function () {
  'use strict';
  var stage = document.querySelector('.pp-stage'), mapBox = stage && stage.querySelector('.pp-map'), sec = document.querySelector('.ppmap'); if (!stage || !mapBox || !sec) return;
  var FR = /^fr/i.test(document.documentElement.lang || ''), KM = /^km/i.test(document.documentElement.lang || ''), FREEZE = /[?&]czfreeze/.test(location.search);
  function qs(k) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var L = FR ? { you: 'Votre commerce', rev: ' avis', near: 'Près de ', tap: 'Position choisie sur la carte', none: 'Introuvable. Touchez la carte là où vous êtes.', net: 'La recherche ne répond pas. Touchez la carte là où vous êtes.', water: 'Ce point tombe dans l’eau. Touchez la carte un peu plus loin.', far: 'C’est en dehors de cette carte. Écrivez-moi directement, je me déplace.', hint: 'Pas dans la liste ? Touchez la carte là où vous êtes.', landed: 'Vous êtes sur la carte. Personne ne vous voit encore.', needName: 'Le nom de votre commerce, tel que vos clients le connaissent.', checking: 'Je vous cherche sur le web, comme le ferait un client.', checked: 'Votre bilan est prêt. Envoyez-le-moi, je vous réponds dans la journée.', sum: 'Bilan en direct sur atelierpenh.com', scoreT: ['Presque invisible. Tout est à construire, et ça va vite.', 'Des bases, mais vos clients vous trouvent mal.', 'Bien parti. Quelques maillons vous coûtent des clients.', 'Solide. Il reste à tout relier.'], lit: 'Voilà ce que Fully Booked met en place autour de vous.',
        brief0: 'Bonjour Vincent, j’aimerais parler d’un projet.', hi: 'Bonjour Vincent, je suis {n}', frm: ' de {b}', for_: 'Bonjour Vincent, je vous écris pour {b}', hello: 'Bonjour Vincent', ask: 'J’aimerais mettre mon commerce sur la carte.', proj: 'Projet', budg: 'Budget', time: 'Échéance', addr: 'Adresse', map: 'Carte', sep: ' : ', subj: 'Projet', copied: 'Message copié : collez-le dans Telegram.' }
             : { you: 'Your business', rev: ' reviews', near: 'Near ', tap: 'Position picked on the map', none: 'Not found. Tap the map where you are.', net: 'The search is not answering. Tap the map where you are.', water: 'That point is in the water. Tap the map a little further.', far: 'That is outside this map. Write to me directly: I travel.', hint: 'Not listed? Tap the map where you are.', landed: 'You are on the map. Nobody sees you yet.', needName: 'The name of your business, as your customers know it.', checking: 'Looking you up on the web, the way a customer would.', checked: 'Your check is ready. Send it to me: I reply within 24 hours.', sum: 'Live check on atelierpenh.com', scoreT: ['Almost invisible. Everything is to build, and it goes fast.', 'Some basics, but customers struggle to find you.', 'Well started. A few links are costing you customers.', 'Solid. What is left is to connect it all.'], lit: 'This is what Fully Booked switches on around you.',
        brief0: 'Hello Vincent, I\'d like to talk about a project.', hi: 'Hello Vincent, I\'m {n}', frm: ' from {b}', for_: 'Hello Vincent, I\'m writing for {b}', hello: 'Hello Vincent', ask: 'I\'d like to put my business on the map.', proj: 'Project', budg: 'Budget', time: 'Timing', addr: 'Address', map: 'Map', sep: ': ', subj: 'Project', copied: 'Message copied: paste it in Telegram.' };
  if (KM) { L.rev = ' ការវាយតម្លៃ'; L.you = 'អាជីវកម្មរបស់អ្នក'; }   /* the Khmer pages (tools/mk_km.py) have no pin search: only these two show */
  var steps = [].slice.call(sec.querySelectorAll('.pp-step')), hero = document.querySelector('.pp-hero'), chain = document.querySelector('.chain'), clients = window.AP_CLIENTS || [];
  var gl = null, cur = '', auto = 0, YOU = { k: -1, lat: null, lng: null, label: '', sub: '', pinned: false, lit: false };
  function wide() { return window.innerWidth > 820; }
  function snd(n, o) { if (window.apS) window.apS(n, o); }   /* the sound: js/ap-snd.js, when the visitor has turned it on */

  /* ---------- the hour in Phnom Penh ---------- */
  var ck = stage.querySelector('[data-pp-clock]');
  function clock() { if (!ck) return; var d = new Date(), h = (d.getUTCHours() + 7) % 24, m = d.getUTCMinutes(); ck.textContent = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  clock(); setInterval(clock, 20000);

  /* ---------- what each step shows ---------- */
  function links(step) { return [].slice.call(step.querySelectorAll('.pp-links li')); }
  function segs(step) { return links(step).map(function (li) { return li.classList.contains('on') ? 1 : 0; }); }
  function clientStep(k) { return steps.filter(function (s) { return s.getAttribute('data-ch') === 'client' && +s.getAttribute('data-k') === k; })[0]; }
  function shotFor(id) { var c = gl.city, w = wide();
    if (id === 'hero' && FOR && YOU.pinned) return { k: YOU.k, d: w ? 11 : 13, az: -.42, el: .4, ox: w ? .2 : 0, oy: w ? -.02 : -.17, y: .8 };
    if (id === 'hero') return w ? { x: c.x - 1.5, z: c.z + 1, y: 0, d: window.innerWidth < 1240 ? 25 : 22, az: -.34, el: .46, ox: window.innerWidth < 1240 ? .1 : .13, oy: window.innerHeight < 740 ? .01 : -.035 } : { x: c.x, z: c.z + 1, y: 0, d: window.innerWidth < 560 ? 58 : 42, az: -.34, el: .62, ox: 0, oy: window.innerHeight < 700 ? -.135 : -.17 };
    if (id === 't0') return { k: 1, d: w ? 19 : 22, az: -.2, el: .5, ox: w ? .24 : .1, oy: w ? -.06 : -.2, y: .9 };
    if (id === 't1') return { k: 1, d: w ? 15 : 18, az: .35, el: .42, ox: w ? .4 : .3, oy: w ? -.1 : -.2, y: .9 };
    if (id === 't3') return { k: 1, d: w ? 19 : 20, az: 1.15, el: .46, ox: w ? .36 : .3, oy: w ? -.12 : -.2, y: .9 };
    if (id === 't2') return { k: 1, d: w ? 12 : 13, az: .75, el: .36, ox: w ? .39 : .34, oy: w ? -.12 : -.2, y: .9 };
    if (id === 'offer') return { x: c.x + .5, z: c.z + 1, y: 0, d: w ? 23 : 32, az: .2, el: .42, ox: 0, oy: 0 };
    if (id === 'you') return YOU.pinned ? { k: YOU.k, d: w ? 12.5 : 13, az: -.3, el: .55, ox: w ? .2 : 0, oy: w ? 0 : -.2, y: .8 } : { x: c.x, z: c.z, y: 0, d: w ? 26 : 34, az: -.06, el: 1.02, ox: w ? .16 : 0, oy: w ? 0 : -.12 };
    return { k: +id.slice(1), d: w ? 10.5 : 12, az: id === 'c0' ? -.5 : .42, el: .36, ox: w ? .2 : 0, oy: w ? -.04 : -.14, y: .9 }; }
  function setAct(k, step, i, user) { var ls = links(step), li = ls[i]; if (!li) return; ls.forEach(function (x, n) { x.classList.toggle('act', n === i); });
    var on = li.classList.contains('on'), t = li.querySelector('span'), v = li.querySelector(on ? 'strong' : 'em');
    gl.wheel(k, { act: i, call: '<b>' + esc(v ? v.textContent : '') + '</b><i>' + esc(t ? t.textContent : '') + '</i>', callOff: !on });
    if (user) { clearInterval(auto); auto = 0; } }
  function enter(id) { if (!gl || id === cur) return; cur = id; clearInterval(auto); auto = 0;
    gl.shot(shotFor(id)); gl.focus(id === 'you' && YOU.pinned ? YOU.k : /^c\d/.test(id) ? +id.slice(1) : id === 't2' || id === 't3' ? 1 : -1); gl.torch(id === 'offer' || (id === 'hero' && FOR) || /^c\d/.test(id) || id === 't2' || id === 't3' || (id === 'you' && YOU.pinned) ? 0 : 1);
    stage.classList.toggle('lx-names', id === 'you'); stage.classList.toggle('lx-quiet', id !== 'hero' && id !== 'you');
    clients.forEach(function (c, k) { var st = clientStep(k), mine = id === 'c' + k; gl.wheel(k, { show: mine, segs: [1, 1, 1, 1, 1, 1, 1], act: false, call: '', glow: id === 'offer' ? .5 : 0, nums: false, dim: id === 'you' && YOU.pinned }); });
    clients.forEach(function (c, k) { var away = !!FOR && YOU.pinned && (id === 'hero' || id === 'you'); gl.pins[k].medOff = away; gl.wheel(k, { hideChip: away, dim: away || (id === 'you' && YOU.pinned) }); });   /* on a personal link, nobody else's logo beside the visitor's pin */
    if (YOU.k >= 0) gl.wheel(YOU.k, { show: YOU.pinned && id === 'you' });
    gl.pick(id === 'you' ? tapped : null);
    steps.forEach(function (s) { s.classList.toggle('is-in', stepId(s) === id); }); }
  function stepId(s) { var ch = s.getAttribute('data-ch'); return ch === 'client' ? 'c' + s.getAttribute('data-k') : ch; }
  function card(s) { return s.querySelector('.pp-card') || s; }
  /* ---------- the scroll drives everything (16 Dec 2026): the story on the phone, the two clients, the offer, then the visitor.
     With 3D, the objects are drawn by js/ap-stage3d.js in the scene of the city; without it, the same words come with plain pictures. */
  var body = document.body, offerS = sec.querySelector('.lx-offer'), youS = sec.querySelector('[data-ch="you"]'), taleS = sec.querySelector('.tl'), typeEl = taleS.querySelector('[data-q]'), priceB = offerS.querySelector('.pp-price b'), bandS = sec.querySelector('.lx-band'), heroT = hero && hero.querySelector('.hx-t'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, loopOn = 0, LT = 0, tied = false, st3 = null;
  function all(root, q) { return [].slice.call(root.querySelectorAll(q)); }
  /* the titles come up line by line behind a mask: each line gets a window (.ln) and slides in it (.li) */
  function mask(h, whole) { (whole ? [h] : [].slice.call(h.childNodes)).forEach(function (n) { if (!whole && n.nodeType === 3 && !n.textContent.trim()) return; var o = document.createElement('span'), i = document.createElement('span'); o.className = 'ln' + (n.nodeName === 'EM' ? ' e' : ''); i.className = 'li'; if (whole) { while (h.firstChild) i.appendChild(h.firstChild); o.appendChild(i); h.appendChild(o); } else { h.replaceChild(o, n); if (n.nodeType === 3) n.textContent = n.textContent.trim(); i.appendChild(n); o.appendChild(i); } }); }
  all(sec, '.tl-t h2,.of-s h2').forEach(function (h) { mask(h); }); all(sec, '.wd-n>b').forEach(function (h) { mask(h, true); });
  var BT = [0, 1, 2, 3].map(function (n) { return taleS.querySelector('.b' + n); }), OF = all(offerS, '.of-s>div:not(.sq)'), now1 = {};
  function turn(name, list, i) { if (now1[name] === i) return; if (name === 'tale' || (name === 'offer' && i < 10)) snd('flap', { v: .55, p: -.4 }); now1[name] = i; list.forEach(function (e, n) { e.classList.toggle('on', n === i); e.classList.toggle('past', n < i); }); }
  var whoS = bandS && bandS.querySelector('.lx-who'), whoP = bandS && bandS.querySelector('.who-p'); if (whoS) { mask(whoS.querySelector('h2')); whoS.classList.add('who-js'); }
  var offK = offerS.querySelector('.of-t .of-k'), offW = offerS.querySelector('.of-t .of-w'), TK = all(taleS, '.sq i'), OK = all(offerS, '.sq i');
  var INKS = [['#FBE2A1', '#F6BDCA', '#BFE0EE'], ['#2D1A14', '#472B20', '#3A2219']];
  var WORLDS = all(sec, '.lx-client').map(function (a) { return { a: a, k: +a.getAttribute('data-k'), pin: a.querySelector('.lx-pin'), w: a.querySelector('.lx-world'), wd: a.querySelector('.wd'), cur: 0, words: all(a, '.rl em'), i: -1, tm: 0, run: false, fb: !!a.querySelector('.w1') }; });
  /* The first word stays, the next ones roll behind its line, and something flies out of the phone with each of them (js/ap-stage3d.js, beat).
     The last one is the name of the offer (Vincent, 16 Dec 2026, 23 h 13): "More booked" becomes "Fully booked", and the phone turns round on a full day.
     The words follow the clock; whoever scrolls on still sees the end, because the scroll calls it (p). */
  function show(o, i, end) { var was = o.el, e = o.words[i], t = e.getAttribute('data-t'); o.i = i; o.el = e; o.end = !!end; if (end) o.fin = true; o.words.forEach(function (w) { w.className = w === e ? 'on' : w === was ? 'up' : ''; }); o.wd.classList.toggle('full', o.end); snd('flap', { v: end ? 1.2 : 1, p: -.3 }); if (st3 && was && !end && t !== 'full') snd('tok', { k: t, p: .15, d: .05 }); if (st3) { st3.full(o.k, o.end); if (!calm && (end || t !== 'full')) st3.beat(o.k, end ? 'full' : t); } }
  function step(o) { var n = o.words.length, end = o.fb && !o.end && (o.i === n - 1 || (KM && o.i === n - 2)), i = end ? n - 1 : (o.i + 1) % n; show(o, i, end); o.tm = setTimeout(function () { step(o); }, end ? 4600 : o.fb && i === n - 1 ? 1000 : i ? 1200 : 1500); }
  function roll(o, st, p) { var n = o.words.length, k;
    if (st !== 1) { if (!o.run) return; o.run = false; clearTimeout(o.tm); if (st === 0) { o.words.forEach(function (w) { w.className = w === o.el ? 'dn' : ''; }); o.wd.classList.remove('full'); } if (st3 && st === 0) st3.full(o.k, false); return; }
    if (!o.run) { o.run = true; o.i = -1; o.el = null; o.end = o.fin = false; if (calm || FREEZE) { k = +(qs('say') || 0); show(o, Math.min(k, n - 1), o.fb && k >= n); } else step(o); return; }
    if (calm || FREEZE || !o.fb || o.fin) return; k = p > .66 ? 2 : p > .54 ? 1 : 0; if (k === 2 || (k === 1 && o.i < n - 1)) { clearTimeout(o.tm); o.i = n - 3 + k; step(o); } }
  WORLDS.forEach(function (o) { o.pin.addEventListener('focusin', function (e) { o.pin.scrollLeft = o.pin.scrollTop = 0; if (o.wd.contains(e.target)) { var r = o.a.getBoundingClientRect(); window.scrollTo(0, window.scrollY + r.top + (r.height - window.innerHeight) * .65); } }); });
  /* the personal link (16 Dec 2026): /?for=Café Lotus&at=11.5625,104.9225 opens the page on that business, on its own street, in the dark.
     The words ask a question, they claim nothing about the business. Text only, 40 characters at most; nothing is sent anywhere until the visitor runs the check. */
  var FOR = null; (function () { var o = window.AP_FOR || { n: qs('for'), at: qs('at') }, m = String(o.at || '').match(/^(-?\d{1,2}\.\d+),\s*(-?\d{2,3}\.\d+)$/), n = String(o.n || '').replace(/\+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); if (!m || n.length < 2 || KM || !heroT) return;
    FOR = { n: n, lat: +m[1], lng: +m[2] }; var h = heroT.querySelector('h1'), l = heroT.querySelector('.lede'), b = heroT.querySelector('.cta .btn'), em = document.createElement('em'); body.classList.add('lx-for');
    h.textContent = ''; var a = document.createElement('span'); a.textContent = n + '.'; h.appendChild(a); h.appendChild(document.createTextNode(' ')); em.textContent = FR ? 'On vous trouve ?' : 'Can they find you?'; h.appendChild(em); h.style.setProperty('--n', Math.max(11, n.length + 1));
    if (l) l.textContent = FR ? 'Voici votre rue, ce soir. Vos clients cherchent sur Google, sur Maps ou demandent à une IA. Regardez ce qu’ils trouvent.' : 'This is your street, tonight. Customers search on Google, on Maps, or ask an AI. See what they find.';
    if (b && b.firstChild) { for (var i = 0; i < b.childNodes.length; i++) if (b.childNodes[i].nodeType === 3 && b.childNodes[i].textContent.trim()) { b.childNodes[i].textContent = FR ? 'Recevoir mon bilan gratuit' : 'Get my free check'; break; } } })();
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ez(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
  /* on a phone: where the words of the story end and where its small print starts (the 3D phone stands between the two) */
  var tBox = null; function taleBox() { var k = window.innerWidth + 'x' + window.innerHeight; if (!tBox || tBox[2] !== k) { var p = taleS.querySelector('.lx-pin').getBoundingClientRect().top, b = 0; BT.forEach(function (e) { b = Math.max(b, e.getBoundingClientRect().bottom - p); }); tBox = [b, taleS.querySelector('.tl-src').getBoundingClientRect().top - p, k]; } return tBox; }
  function lights() { var vh = window.innerHeight, vw = window.innerWidth, w = wide(), now = performance.now(), dt = Math.min(.05, (now - LT) / 1000 || 0), f = FREEZE || calm ? 1 : 1 - Math.exp(-dt * 11), deep = !!st3 && st3.ready(), id = 'hero', ink = false, full = false, cover = false, move = false, open = null, r, lit = 0, band = false, opening = false; LT = now;
    /* the first screen leaves before the phone comes */
    if (heroT) { var out = 1 - ez((-hero.getBoundingClientRect().top / vh - .06) / .24); heroT.style.opacity = out; heroT.style.visibility = out > .01 ? '' : 'hidden'; }
    /* 1. the story, four beats: you climb, they choose you, they book, you earn more */
    r = taleS.getBoundingClientRect(); var tp = cl(-r.top / Math.max(1, r.height - vh), 0, 1), bt = tp < .3 ? 0 : tp < .54 ? 1 : tp < .775 ? 2 : 3, Q = typeEl.getAttribute('data-q'), tn = Math.round(cl((vh * .35 - r.top) / (vh * .75), 0, 1) * Q.length), next = WORLDS[0].a.getBoundingClientRect().top;
    if (r.top < vh * .7) id = 't' + bt; turn('ticks', TK, bt); turn('tale', BT, r.top > vh * .42 ? -1 : next < vh * .24 ? 4 : bt); taleS.classList.toggle('end', next < vh * .24 || r.top > vh * .3);
    if (taleS.getAttribute('data-b') !== String(bt)) taleS.setAttribute('data-b', bt); if (!deep) { if (typeEl.textContent.length !== tn) typeEl.textContent = Q.slice(0, tn); taleS.classList.toggle('typed', tn === Q.length); taleS.classList.toggle('tap', (tp > .24 && bt === 0) || (tp > .5 && bt === 1)); } taleS.classList.toggle('done', tp > .68);
    if (st3) st3.set({ i: cl((vh * .85 - r.top) / (vh * .8), 0, 1), o: 1 - cl((next - vh * .12) / (vh * .42), 0, 1), tp: tp, ty: tn, y0: w ? 0 : taleBox()[0], y1: w ? 0 : taleBox()[1] });
    /* 2. the clients: the circle starts from the logo (Vincent, 16 Dec 2026), same centre, same size, and opens on the client's colours */
    WORLDS.forEach(function (o) { var b = o.a.getBoundingClientRect(), vis = b.top < vh && b.bottom > 0, p = cl(-b.top / Math.max(1, b.height - vh), 0, 1), to = vis ? ez((p - .02) / .4) * (1 - ez((p - .86) / .14)) : 0; if (b.top < vh * .3) id = 'c' + o.k;
      o.cur += (to - o.cur) * f; if (Math.abs(to - o.cur) < .0012) o.cur = to; else move = true; var op = o.cur; if (op > 0 && op < 1) opening = true;
      var lg = gl && gl.logo(o.k), xy = lg || (gl ? gl.xy(o.k) : [vw * .7, vh * .45]), r0 = lg ? lg[2] : 0, x = cl(xy[0], 0, vw), y = cl(xy[1], 0, vh), R = op > 0 ? r0 + (Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.02 - r0) * op : 0;
      if (gl) gl.face(o.k, vis && b.top < vh * .5);
      if (!o.logo && clients[o.k] && clients[o.k].logo) { o.logo = document.createElement('img'); o.logo.className = 'lx-logo'; o.logo.alt = ''; o.logo.src = clients[o.k].logo; o.pin.appendChild(o.logo); }
      if (o.logo) { var la = lg && op > 0 ? 1 - ez((R / r0 - 1.15) / 1.5) : 0; if (gl && gl.aside) gl.aside(o.k, la > .98); o.logo.style.visibility = la > 0 ? 'visible' : 'hidden'; o.logo.style.opacity = la; if (la > 0) { o.logo.style.width = o.logo.style.height = (2 * R).toFixed(1) + 'px'; o.logo.style.borderWidth = (R * .1).toFixed(1) + 'px'; o.logo.style.transform = 'translate(' + (x - R).toFixed(1) + 'px,' + (y - R).toFixed(1) + 'px)'; } }
      o.w.style.visibility = op > 0 ? 'visible' : 'hidden'; o.w.style.clipPath = op >= 1 ? 'none' : 'circle(' + R.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)'; o.wd.classList.toggle('on', op > .5 && p < .87); o.wd.classList.toggle('past', p >= .87); roll(o, p >= .87 ? 2 : op > .5 ? 1 : 0, p);
      if (op > 0) open = { o: o, p: p, x: x, y: y, r: R, v: op, full: op > .998, c: INKS[o.k] || INKS[1] };
      if (!deep) { var so = op > .04 && p < .87; if (so !== o.so) { if (o.so != null) snd(so ? 'open' : 'close', { v: so ? .8 : .45 }); o.so = so; } if (!o.eager && b.top < vh * 3.5) { o.eager = true; all(o.wd, 'img').forEach(function (m) { m.loading = 'eager'; }); } if (op > .985) cover = true; o.wd.style.setProperty('--e', (1 - ez((p - .12) / .4)).toFixed(3)); }
      if (op > 0 && R > Math.hypot(vw * .93 - x, y - 36) && o.k === 0) { ink = true; full = R > Math.hypot(x - 40, y - 36); } });
    if (deep) { gl.world(open); st3.world(open ? open.o.k : -1, open ? open.p : 0, open ? open.o.cur : 0, open && !w ? open.o.wd.firstElementChild.getBoundingClientRect().bottom : 0); stage.classList.toggle('lx-cover', !!open && open.full); }
    /* 3. the offer: ten things, one by one, then all of them, then the price */
    r = offerS.getBoundingClientRect(); if (r.top < vh * .45) id = 'offer'; var oq = cl(-r.top / Math.max(1, r.height - vh), 0, 1), oi = !deep ? 11 : r.top > vh * .3 ? -1 : oq < .575 ? cl(Math.round(oq / .57 * 10 - .55), 0, 9) : oq < .8 ? 10 : oq < .905 ? 12 : 11;   /* 12: the price alone, in the middle */
    turn('offer', OF, oi); turn('tens', OK, oi); if (offerS.getAttribute('data-o') !== String(oi)) offerS.setAttribute('data-o', oi); if (id === 'offer') lit = cl((vh * .45 - r.top) / (vh * .75), 0, 1) * (deep && oq < .801 ? 1 - .94 * ez((oq - .715) / .08) : 1);   /* the ten things draw in the lights of the city, the price gives them back */
    offerS.classList.toggle('lit', deep ? oq > .905 : (lit > .5 || !gl)); if (!deep) offerS.style.setProperty('--off', cl((r.bottom / vh - .72) / .22, 0, 1).toFixed(3));
    if (deep) { var pr = oq > .7 && r.bottom > 0 ? priceB.getBoundingClientRect() : null; st3.deck(r.top > 0 ? -r.top / vh * .07 : oq, id === 'offer' && r.bottom > 0 ? 1 : 0, Math.max(0, vh - r.bottom) / vh, pr && pr.height ? { x: pr.left, y: pr.top + pr.height / 2, f: parseFloat(getComputedStyle(priceB).fontSize),  k: 0 } : null); }
    /* 4. who does it, and the visitor's own pin */
    if (r.bottom < 0) cover = true; r = youS.getBoundingClientRect(); if (r.top < vh) cover = false; if (r.top < vh * .55) { id = 'you'; lit = 0; }
    if (bandS) { var br = bandS.getBoundingClientRect(); band = br.top < 44 && br.bottom > 44; if (band) { var wr = whoP.getBoundingClientRect(), hh = w ? 84 : 70; full = wr.top >= hh || wr.bottom < hh; /* the menu is over the portrait only while the portrait is up there: the offers come before it */ if (w || full) ink = true; else band = false; } if (br.top < vh * 3 && !whoS.eager) { whoS.eager = true; whoP.firstElementChild.loading = 'eager'; } if (br.top < vh && br.bottom > 0) { whoS.style.setProperty('--p', cl((br.top + br.height / 2 - vh / 2) / vh, -1, 1).toFixed(3)); if (br.top < vh * .62) whoS.classList.add('on'); } else if (br.top > vh) whoS.classList.remove('on'); } body.classList.toggle('lx-paper', band); body.classList.toggle('lx-ink', ink); body.classList.toggle('lx-full', full);
    if (gl) { var spa = (id === 't2' && tp > .68) || id === 't3' || id === 'c1', t = id.charAt(0) === 't'; gl.wave(spa ? 15 : lit * 34, spa ? 1 : null); gl.dark(id === 'hero' && !FOR ? .8 : 1); gl.scrim(w ? (t || (id === 'offer' && oi < 10) ? .93 : id === 'offer' && oi === 11 ? .72 : 0) : 0, id === 'offer' && oi > 9 ? (oi === 12 ? .35 : w ? (oi === 11 ? .55 : .9) : oi === 11 ? 1.6 : .97) : 0, w ? 0 : t || (id === 'offer' && oi < 10) ? .96 : 0); if (deep) { st3.hero(id === 'hero' && !FOR ? 1 : 0); gl.gone(id === 'offer' ? (oq > .785 ? 1 : ez((oq - .715) / .07)) : 0); }
      if (window.APSnd) { var wb = bandS && id === 'offer' && bandS.getBoundingClientRect().top < vh * .55; window.APSnd.place(r.bottom < 0 ? 'you' : wb ? 'who' : id === 'offer' && !deep ? 'offer0' : id, oq); }
      if (r.bottom < 0) gl.active(false); else { gl.active(!cover); enter(id); }
      /* the offer flies over the city: the camera goes up the river while the ten things pass */
      if (deep && id === 'offer') { var c = gl.city, u = ez(oq / .6), z = ez((oq - .55) / .2); gl.glide({ x: c.x - 7 + 12 * u, z: c.z + 8 - 13 * u, az: -.55 + 1.15 * u - .4 * z, el: .3 + .05 * u + .12 * z, d: (w ? 13 : 17) + (w ? 10 : 14) * z }); } if (FREEZE) gl.redraw(); }
    tied = opening; if (move && !opening && !loopOn && !FREEZE) { loopOn = 1; requestAnimationFrame(function () { loopOn = 0; lights(); }); } }
  if (!calm) window.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; sec.style.setProperty('--mx', (e.clientX / window.innerWidth * 2 - 1).toFixed(3)); sec.style.setProperty('--my', (e.clientY / window.innerHeight * 2 - 1).toFixed(3)); }, { passive: true });
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; lights(); }); }
  window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); onScroll();

  /* ---------- the visitor's pin ---------- */
  var find = $('ppFind'), q = $('ppQ'), sug = $('ppSug'), hint = $('ppHint'), pinned = $('ppPinned'), whereEl = $('ppWhere'), mine = $('ppMine'), lightB = $('ppLight'), form = $('form'), btns = sec.querySelector('.kbtns'), prev = sec.querySelector('.kprev'), youStep = steps.filter(function (s) { return s.getAttribute('data-ch') === 'you'; })[0];
  var youChip = document.createElement('div'); youChip.className = 'pp-chip you'; youChip.innerHTML = '<span><b></b></span>'; mapBox.appendChild(youChip);
  function say(t, warn) { if (hint) { hint.textContent = t; hint.classList.toggle('warn', !!warn); } }
  function near(lat, lng) { var P = (window.AP_PP || {}).places || [], best = null, bd = 1e9; P.forEach(function (p) { if (p.k === 0) return; var d = Math.hypot((p.lat - lat) * 110.6, (p.lng - lng) * 109.1); if (d < bd) { bd = d; best = p; } }); return best && bd < 2.2 ? L.near + (FR ? best.fr : best.n) : L.tap; }
  function district(lat, lng) { var P = (window.AP_PP || {}).places || [], best = '', bd = 1e9; P.forEach(function (p) { if (p.k !== 1) return; var d = Math.hypot((p.lat - lat) * 110.6, (p.lng - lng) * 109.1); if (d < bd) { bd = d; best = p.n; } }); return bd < 3 ? best : ''; }
  function place(lat, lng, label, sub, named) { if (!gl) return false; var w = window.AP_W(lat, lng), P = window.AP_PP, half = P.E * P.K / 2 - 2;
    if (Math.abs(w[0]) > half || Math.abs(w[1]) > half) { say(L.far, true); return false; }
    if (gl.water(w[0], w[1])) { say(L.water, true); return false; }
    YOU.lat = lat; YOU.lng = lng; YOU.label = label; YOU.sub = sub || ''; YOU.pinned = true; YOU.lit = false;
    YOU.k = gl.you({ x: w[0], z: w[1] }); gl.wheel(YOU.k, { show: true, segs: [0, 0, 0, 0, 0, 0, 0], act: false, call: '', glow: 0 }); cur = ''; enter('you');
    youChip.querySelector('b').textContent = bizName() || L.you;
    if (find) find.hidden = true; if (pinned) pinned.hidden = false; if (sug) sug.hidden = true;
    if (whereEl) whereEl.innerHTML = esc(label) + '<small>' + esc((sub ? sub + ' · ' : '') + lat.toFixed(4) + '° N, ' + lng.toFixed(4) + '° E') + '</small>';
    links(youStep).forEach(function (li) { li.classList.remove('on', 'act'); var st = li.querySelector('strong[data-off]'); if (st) { var e = document.createElement('em'); e.textContent = st.getAttribute('data-off'); e.setAttribute('data-on', st.textContent); st.parentNode.replaceChild(e, st); } }); resetCheck(); if (AU && AU.on) { if (ask) ask.hidden = false; if (lightB) lightB.hidden = true; if (bizIn && !bizIn.value && named) { bizIn.value = label; sync(); } } else { if (ask) ask.hidden = true; if (lightB) lightB.hidden = false; } showForm(false); upd(); return true; }
  function tapped(x, z, water) { if (water) { say(L.water, true); return; } var ll = window.AP_LL(x, z); place(ll[0], ll[1], near(ll[0], ll[1]), ''); }
  function unpin() { resetCheck(); if (ask) ask.hidden = true; YOU.pinned = false; YOU.lit = false; if (gl) { gl.you(null); cur = ''; enter('you'); } if (find) find.hidden = false; if (pinned) pinned.hidden = true; showForm(false); say(L.hint); if (q) { q.focus(); q.select(); } upd(); }
  function showForm(v) { if (form) form.hidden = !v; if (btns) btns.hidden = !v; if (prev) prev.hidden = !v; }
  function light() { if (!gl || YOU.k < 0 || YOU.lit) return; YOU.lit = true; if (lightB) lightB.hidden = true; var ls = links(youStep), on = [0, 0, 0, 0, 0, 0, 0], i = 0;
    function one() { if (i >= 7) { gl.wheel(YOU.k, { act: false, call: '', glow: .6 }); ls.forEach(function (x) { x.classList.remove('act'); }); showForm(true); say(L.lit); return; }
      on[i] = 1; snd('step', { i: 3 + i, v: 1.1, p: .3 }); var t = ls[i] && ls[i].querySelector('span'); gl.wheel(YOU.k, { segs: on.slice(), act: i, call: '<b>' + esc(t ? t.textContent : '') + '</b>', callOff: false, glow: .25 });
      ls.forEach(function (x, n) { x.classList.toggle('on', !!on[n]); x.classList.toggle('act', n === i); var e = x.querySelector('[data-on]'); if (e && on[n]) { var st = document.createElement('strong'); st.textContent = e.getAttribute('data-on'); st.setAttribute('data-off', e.textContent); e.parentNode.replaceChild(st, e); } }); i++; setTimeout(one, FREEZE ? 0 : 1050); }
    one(); }
  sec.addEventListener('focusin', function (e) { if (wide() || !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; stage.classList.add('pp-kb'); setTimeout(function () { try { e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {} }, 380); });
  sec.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA)$/.test(a.tagName)) stage.classList.remove('pp-kb'); }, 120); });
  /* ---------- the live check: each link loads, answers, and the wheel turns to the next ---------- */
  var AU = window.APAudit, ask = $('ppAsk'), bizIn = $('ppBiz'), kinds = $('ppKinds'), runB = $('ppRun'), scoreEl = $('ppScore'), scoreN = $('ppScN'), scoreT = $('ppScT'), recoEl = $('ppReco'), recoL = $('ppRecoL'), demoEl = $('ppDemo'), CHK = { on: false, got: {}, lines: {}, score: null, tm: 0, kind: 'other', summary: '' };
  function sync() { var b = $('f-biz'); if (b && bizIn) { b.value = bizIn.value; touched = true; upd(); } }
  if (bizIn) bizIn.addEventListener('input', sync);
  if (kinds) kinds.addEventListener('click', function (e) { var b = e.target.closest('[data-kind]'); if (!b) return; CHK.kind = b.getAttribute('data-kind'); CHK.kindLabel = b.textContent; [].slice.call(kinds.children).forEach(function (x) { x.classList.toggle('sel', x === b); }); });
  if (demoEl && AU && AU.demo) { demoEl.textContent = demoEl.getAttribute('data-t') || ''; demoEl.hidden = false; }   /* the words are written only when the demo is on: a reader of the page source must not take the real check for a sample */
  function setLine(li, st, v, sub, src) { var d = li.querySelector('div'), t = d.querySelector('span'); d.innerHTML = ''; d.appendChild(t); li.className = st === 'load' ? 'load act' : 'st-' + st + (st === 'ok' || st === 'weak' ? ' on' : '');
    var a = document.createElement(st === 'ok' || st === 'weak' ? 'strong' : 'em'); a.textContent = v; d.appendChild(a);
    if (sub || src) { var sm = document.createElement('small'); if (sub) sm.appendChild(document.createTextNode(sub)); if (src) { if (sub) sm.appendChild(document.createTextNode(' · ')); var l = document.createElement('a'); l.href = src; l.target = '_blank'; l.rel = 'noopener nofollow'; l.textContent = AU.T.src; sm.appendChild(l); } d.appendChild(sm); } }
  function resetCheck() { clearInterval(CHK.tm); CHK.on = false; CHK.got = {}; CHK.lines = {}; CHK.score = null; CHK.summary = ''; CHK.seg = null; CHK.gOn = false; if (gBox) gBox.hidden = true; if (scoreEl) scoreEl.hidden = true; if (recoEl) recoEl.hidden = true; if (gl && gl.score) gl.score(null);
    if (youStep) links(youStep).forEach(function (li) { var d = li.querySelector('div'), t = d.querySelector('span'), o = li.getAttribute('data-do'); li.className = ''; d.innerHTML = ''; d.appendChild(t); var e = document.createElement('em'); e.textContent = FR ? 'Éteint' : 'Off'; if (o) e.setAttribute('data-on', o); d.appendChild(e); }); }
  function check() { if (!gl || !AU || !AU.on || CHK.on || !YOU.pinned) return; var name = (bizIn && bizIn.value || '').trim(); if (name.length < 2) { say(L.needName, true); if (bizIn) bizIn.focus(); return; }
    CHK.on = true; if (ask) ask.hidden = true; say(L.checking); var ls = links(youStep), seg = [0, 0, 0, 0, 0, 0, 0], i = 1, t0 = Date.now(), fail = null;
    AU.run({ name: name, address: YOU.label + (YOU.sub ? ', ' + YOU.sub : ''), area: district(YOU.lat, YOU.lng), kind: CHK.kind, kindLabel: CHK.kindLabel, lat: YOU.lat, lng: YOU.lng, lang: FR ? 'fr' : 'en' }, function (e) { if (e.t === 'link') CHK.got[e.n] = e; else if (e.t === 'done') CHK.score = e.score; else if (e.t === 'err') fail = e.why || 'err'; });
    function front(n) { var li = ls[n - 1]; if (!li) return; snd('radar', { v: .32, p: .3 }); setLine(li, 'load', AU.T.looking); var t = li.querySelector('span'); gl.wheel(YOU.k, { act: n - 1, call: '<b>' + esc(t ? t.textContent : '') + '</b><i>' + esc(AU.T.looking) + '</i>', callOff: false, glow: .2 }); }
    front(1);
    CHK.tm = setInterval(function () { var now = Date.now();
      if (fail && !CHK.got[i] && i <= 7) { clearInterval(CHK.tm); CHK.on = false; say(fail === 'limit' ? AU.T.limit : AU.T.off, true); gl.wheel(YOU.k, { act: false, call: '' }); ls.forEach(function (li, n) { if (li.classList.contains('load')) setLine(li, 'miss', AU.T.err); }); showForm(true); return; }
      if (i <= 7) { var e = CHK.got[i]; if (e && now - t0 > (FREEZE ? 0 : 1050)) { var ln = AU.line(e); CHK.lines[i] = { e: e, ln: ln }; setLine(ls[i - 1], ln.st, ln.v, ln.sub, ln.src); if (ln.st === 'miss') snd('n', { n: 57, v: .9, p: .2 }); else snd('step', { i: 2 + i, v: 1.1, p: .2 }); seg[i - 1] = ln.st === 'ok' ? 1 : ln.st === 'weak' ? .5 : 0;
          gl.wheel(YOU.k, { segs: seg.slice(), call: '<b>' + esc(ln.v) + '</b><i>' + esc(ls[i - 1].querySelector('span').textContent) + '</i>', callOff: ln.st === 'miss' }); i++; t0 = now; setTimeout(function () { if (CHK.on && i <= 7) front(i); }, FREEZE ? 0 : 550); }
        else if (!e) { seg[i - 1] = Math.min(.9, seg[i - 1] + .012); gl.wheel(YOU.k, { segs: seg.slice() }); } return; }
      if (CHK.score == null && now - t0 < 9000) return;
      clearInterval(CHK.tm); CHK.on = false; finish(seg); }, FREEZE ? 5 : 110); }
  /* The Google rating. The open web does not always show it, and the page never reads Google's own card: the visitor confirms what
     their listing says, and that is what counts in the score (decision of 15 Dec 2026). */
  var gBox = $('ppG'), gR = $('ppGR'), gN = $('ppGN'), gH = $('ppGH'), gOk = $('ppGOk'), gNo = $('ppGNo'), gT = $('ppGT'), gCard = $('ppGCard'),
    LG = FR ? { has: 'Lu sur le web. Corrigez si votre fiche Google affiche autre chose : cela compte dans votre note.', none: 'Une recherche web n’a pas pu lire votre note Google. Tapez ce qu’affiche votre fiche : cela compte dans votre note.', pick: 'Touchez votre commerce dans la liste de Google, puis recopiez sa note.', badR: 'Une note Google est entre 1 et 5.', badN: 'Combien d’avis Google avez-vous ?', done: 'Pris en compte. Votre note est à jour.' }
            : { has: 'Read on the web. Correct it if your Google listing shows something else: it counts in your score.', none: 'A web search could not read your Google rating. Type what your listing shows: it counts in your score.', pick: 'Tap your business in Google’s list, then copy its rating here.', badR: 'A Google rating is between 1 and 5.', badN: 'How many Google reviews do you have?', done: 'Counted. Your score is up to date.' };
  function gShow() { if (!gBox || !AU || !AU.points12) return; var e2 = CHK.lines[2] && CHK.lines[2].e, e1 = CHK.lines[1] && CHK.lines[1].e, has = !!(e2 && !e2.error && e2.rating != null);
    gBox.hidden = false; if (gR) gR.value = has ? (FR ? String(e2.rating).replace('.', ',') : String(e2.rating)) : ''; if (gN) gN.value = has && e2.reviews != null ? e2.reviews : ''; if (gH) gH.checked = !!(e1 && !e1.error && e1.hours);
    var card = window.APGoogle && gCard && window.APGoogle.show(gCard, { name: (bizIn && bizIn.value || '').trim(), lat: YOU.lat, lng: YOU.lng });
    if (gT) gT.textContent = card ? LG.pick : has ? LG.has : LG.none; }
  function declare(on) { if (!CHK.seg || CHK.on || !AU.points12) return; var ls = links(youStep), r = null, n = null, name = (bizIn && bizIn.value || '').trim();
    if (on) { r = parseFloat(String(gR.value).replace(',', '.')); n = parseInt(String(gN.value).replace(/[^\d]/g, ''), 10); if (!(r >= 1 && r <= 5)) { say(LG.badR, true); gR.focus(); return; } if (!(n >= 0)) { say(LG.badN, true); gN.focus(); return; } r = Math.round(r * 10) / 10; }
    var pt = AU.points12(on, on && gH.checked, r, n);
    [{ t: 'link', n: 1, declared: true, found: on, name: name, hours: on && gH.checked, p: pt[0], m: 10 }, { t: 'link', n: 2, declared: true, rating: r, reviews: n, p: pt[1], m: 25 }].forEach(function (e) {
      var ln = AU.line(e); CHK.lines[e.n] = { e: e, ln: ln }; setLine(ls[e.n - 1], ln.st, ln.v, ln.sub, ln.src); CHK.seg[e.n - 1] = ln.st === 'ok' ? 1 : ln.st === 'weak' ? .5 : 0; });
    CHK.score = null; finish(CHK.seg); say(LG.done); }
  if (gOk) gOk.addEventListener('click', function () { declare(true); });
  if (gNo) gNo.addEventListener('click', function () { declare(false); });
  function finish(seg) { CHK.seg = seg; var sc = CHK.score, ls = links(youStep), todo = [], sumL = [];
    if (sc == null) { sc = 0; for (var n = 1; n <= 7; n++) if (CHK.lines[n]) sc += CHK.lines[n].e.p || 0; }
    for (var k = 1; k <= 7; k++) { var x = CHK.lines[k]; if (!x) continue; sumL.push(ls[k - 1].querySelector('span').textContent + L.sep + x.ln.v + (x.e.declared ? ' (' + AU.T.mine + ')' : '')); if (!x.ln.err && x.e.p < x.e.m) todo.push({ n: k, lost: x.e.m - x.e.p }); }
    todo.sort(function (a, b) { return b.lost - a.lost; }); if (recoL) { recoL.innerHTML = ''; todo.slice(0, 4).forEach(function (t) { var li = document.createElement('li'), b = document.createElement('b'); b.textContent = '0' + t.n; li.appendChild(b); li.appendChild(document.createTextNode(AU.T.reco[t.n - 1])); recoL.appendChild(li); }); }
    snd('booked', { v: .9 }); if (scoreEl) { scoreEl.hidden = false; var t1 = Date.now(); (function up() { var u = Math.min(1, (Date.now() - t1) / 1100), v = Math.round(sc * (1 - Math.pow(1 - u, 3))); if (scoreN) scoreN.textContent = v; if (u < 1 && !FREEZE) requestAnimationFrame(up); else if (scoreN) scoreN.textContent = sc; })(); if (scoreT) scoreT.textContent = L.scoreT[sc < 30 ? 0 : sc < 55 ? 1 : sc < 80 ? 2 : 3]; }
    if (recoEl) recoEl.hidden = false; if (gl.score) gl.score(sc); gl.wheel(YOU.k, { act: false, call: '', glow: .35, segs: seg.slice() });
    CHK.summary = L.sum + L.sep + sc + '/100' + (AU.demo ? ' (' + AU.T.demo + ')' : '') + '\n' + sumL.join('\n'); showForm(true); say(L.checked); upd(); if (!CHK.gOn) { CHK.gOn = true; gShow(); } }
  if (runB) runB.addEventListener('click', check);
  if (lightB) lightB.addEventListener('click', light);
  var chg = $('ppChange'); if (chg) chg.addEventListener('click', unpin);

  /* search: an address, a place or a business name in Phnom Penh, on OpenStreetMap data (Photon). A pasted pair of
     coordinates or a full Google Maps link works too. */
  var tmr = 0, ctl = null, res = [], sel = -1, lastQ = '';
  function coords(s) { var m = s.match(/@(-?\d{1,2}\.\d{3,}),\s*(-?\d{2,3}\.\d{3,})/) || s.match(/!3d(-?\d{1,2}\.\d{3,})!4d(-?\d{2,3}\.\d{3,})/) || s.match(/[?&]q=(-?\d{1,2}\.\d{3,}),\s*(-?\d{2,3}\.\d{3,})/) || s.match(/^\s*(-?\d{1,2}\.\d{3,})\s*[,; ]\s*(-?\d{2,3}\.\d{3,})\s*$/); return m ? [+m[1], +m[2]] : null; }
  function draw() { if (!sug) return; sug.innerHTML = ''; res.forEach(function (r, i) { var li = document.createElement('li'); li.setAttribute('role', 'option'); li.innerHTML = '<span><b>' + esc(r.label) + '</b><i>' + esc(r.sub) + '</i></span>'; if (i === sel) li.className = 'sel'; li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(i); }); sug.appendChild(li); }); sug.hidden = !res.length; }
  function choose(i) { var r = res[i]; if (!r) return; if (q) q.value = r.label; place(r.lat, r.lng, r.label, r.sub, r.named); }
  function search(text, then) { if (ctl) try { ctl.abort(); } catch (e) {} ctl = 'AbortController' in window ? new AbortController() : null; lastQ = text;
    var u = 'https://photon.komoot.io/api/?q=' + encodeURIComponent(text) + '&limit=6&lang=' + (FR ? 'fr' : 'en') + '&lat=11.5564&lon=104.9282&bbox=104.78,11.44,105.04,11.68';
    fetch(u, { signal: ctl ? ctl.signal : undefined, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(function (j) { if (text !== lastQ) return; var seen = {}; res = [];
      (j.features || []).forEach(function (f) { var p = f.properties || {}, c = (f.geometry || {}).coordinates; if (!c) return; var label = p.name || [p.housenumber, p.street].filter(Boolean).join(' ') || p.district || p.city; if (!label) return;
        var sub = [p.name && p.street ? [p.housenumber, p.street].filter(Boolean).join(' ') : '', p.district || p.locality, p.city && p.city !== label ? p.city : ''].filter(Boolean).join(', '), key = label + '|' + sub; if (seen[key]) return; seen[key] = 1; res.push({ label: label, sub: sub, lat: c[1], lng: c[0], named: !!p.name && !/^(highway|place|boundary|waterway|natural)$/.test(p.osm_key || '') }); });
      res = res.slice(0, 5); sel = -1; draw(); if (!res.length) say(L.none, true); else say(L.hint); if (then) then(true); }).catch(function (e) { if (e && e.name === 'AbortError') return; res = []; draw(); say(L.net, true); if (then) then(false); }); }
  if (q) { q.addEventListener('input', function () { clearTimeout(tmr); var v = q.value.trim(); if (v.length < 3 || coords(v)) { res = []; draw(); return; } tmr = setTimeout(function () { search(v); }, 320); });
    q.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!res.length) return; e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % res.length; draw(); } else if (e.key === 'Escape') { res = []; draw(); } });
    q.addEventListener('blur', function () { setTimeout(function () { if (sug) sug.hidden = true; }, 180); }); q.addEventListener('focus', function () { if (res.length && sug) sug.hidden = false; }); }
  if (find) find.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(tmr); var v = (q.value || '').trim(), c = coords(v); if (c) { place(c[0], c[1], near(c[0], c[1]), ''); return; } if (v.length < 2) { q.focus(); return; }
    if (res.length && v === lastQ) { choose(sel >= 0 ? sel : 0); return; } search(v, function (ok) { if (ok && res.length) choose(0); }); });

  /* ---------- the message: it writes itself, with the address and a map link ---------- */
  function v(id) { var e = $(id); return e ? e.value.trim() : ''; }
  function bizName() { return v('f-biz'); }
  var wa = $('kWa'), tg = $('kTg'), mail = $('kMail'), pv = $('waPrev'), note = $('kNote'), touched = false;
  function msg() { var n = v('f-name'), b = v('f-biz'), m = v('f-msg'), p = v('f-proj'), bu = v('f-budg'), t = v('f-time');
    if (!YOU.pinned && (!touched || (!n && !b && !m && !p && !bu && !t))) return L.brief0;
    var s = n ? L.hi.replace('{n}', n) + (b ? L.frm.replace('{b}', b) : '') : b ? L.for_.replace('{b}', b) : L.hello; s += '. ' + L.ask; var lines = [];
    if (YOU.pinned) { lines.push(L.addr + L.sep + YOU.label + (YOU.sub ? ', ' + YOU.sub : '')); lines.push(L.map + L.sep + 'https://maps.google.com/?q=' + YOU.lat.toFixed(5) + ',' + YOU.lng.toFixed(5)); }
    if (p) lines.push(L.proj + L.sep + p); if (bu) lines.push(L.budg + L.sep + bu); if (t) lines.push(L.time + L.sep + t);
    return s + (lines.length ? '\n' + lines.join('\n') : '') + (CHK.summary ? '\n\n' + CHK.summary : '') + (m ? '\n\n' + m : ''); }
  function upd() { var m = msg(); if (wa) wa.href = 'https://wa.me/855968085673?text=' + encodeURIComponent(m); if (mail) mail.href = 'mailto:vincent@atelierpenh.com?subject=' + encodeURIComponent(L.subj + (v('f-biz') ? ' · ' + v('f-biz') : '')) + '&body=' + encodeURIComponent(m); if (pv) pv.textContent = m;
    var b = youChip.querySelector('b'); if (b) b.textContent = bizName() || L.you; }
  if (form) { [].slice.call(form.querySelectorAll('input,select,textarea')).forEach(function (e) { e.addEventListener('input', function () { touched = true; upd(); }); e.addEventListener('change', function () { touched = true; upd(); }); });
    form.addEventListener('submit', function (e) { e.preventDefault(); upd(); if (wa) wa.click(); }); }
  if (tg) tg.addEventListener('click', function () { try { navigator.clipboard.writeText(msg()).then(function () { if (note) note.textContent = L.copied; }, function () {}); } catch (_) {} });
  function offer() { var s = $('f-proj'); if (s && s.options.length > 1) { s.selectedIndex = 1; touched = true; upd(); } }
  if (/[?&]offer=fully-booked/.test(location.search)) offer();
  [].slice.call(document.querySelectorAll('[data-offer]')).forEach(function (a) { a.addEventListener('click', offer); });
  /* a line of a client's wheel can be picked by hand */
  steps.forEach(function (s) { if (s.getAttribute('data-ch') !== 'client') return; var k = +s.getAttribute('data-k'); links(s).forEach(function (li, i) { li.addEventListener('mouseenter', function () { if (gl && cur === 'c' + k) setAct(k, s, i, true); }); li.addEventListener('click', function () { if (gl && cur === 'c' + k) setAct(k, s, i, true); }); }); });
  upd();

  /* ---------- start ---------- */
  function has3d() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  function load(src, ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { stage.classList.add('no-gl'); }; document.head.appendChild(s); }
  function chipFor(c, k) { var d = document.createElement('div'); d.className = 'pp-chip' + (c.wip ? ' wip' : ''); d.innerHTML = '<span><b>' + esc(c.name) + '</b>' + (c.wip ? '<i>' + esc(FR ? window.AP_WIP.fr : window.AP_WIP.en) + '</i><u class="ap-load"><s></s></u>'   /* signed, not finished: a loading bar, no figures (Vincent, 17 Dec 2026) */ : c.win && !KM ? '<i>' + esc(FR ? c.winFr : c.win) + '</i>' : '')   /* words, no figures (Vincent, 16 Dec 2026, 22 h 32) */  + '</span>';
    d.addEventListener('click', function () { var st = clientStep(k); if (st) st.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); mapBox.appendChild(d); return d; }
  function start() { try { var W = window.AP_W, items = clients.map(function (c, k) { var w = W(c.lat, c.lng); return { c: c, x: w[0], z: w[1], chip: chipFor(c, k) }; }); items.push({ you: true, x: 0, z: 0, chip: youChip });
      var HM = window.AP_HOME, marks = []; if (HM) { var hw = W(HM.lat, HM.lng), hd = document.createElement('div'); hd.className = 'pp-chip home'; hd.innerHTML = '<span><b>' + esc(HM.name) + '</b><i>' + esc(KM ? 'ស្ទូឌីយោ · ផ្លូវ 312' : FR ? HM.noteFr : HM.note) + '</i></span>'; mapBox.appendChild(hd); marks.push({ x: hw[0], z: hw[1], el: hd }); }
      gl = window.APCity3D.create({ box: mapBox, items: items, marks: marks, mode: 'site', dark: 1, hour: 21, onReady: function () { stage.classList.add('is-on'); }, onLost: function (v) { stage.classList.toggle('gl-lost', !!v); }, onFrame: function () { if (tied) lights(); },
        onPin: function (k) { var st = clientStep(k); if (st) st.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
        onLand: function () { say(L.landed); snd('pin', { v: .95, p: wide() ? .4 : 0 }); snd('radar', { v: .5, d: .25 }); } });
      st3 = KM ? null : gl.stage(FR ? { still: calm, price: '999 $', q: typeEl.getAttribute('data-q'), photos: 'Vos photos', prices: 'Vos prix', yrev: 'Vos avis', reviews: 'Avis Google', kind: 'Spa de beauté · rue 312', site: 'Site web', dir: 'Itinéraire', nb: 'Nouvelle réservation', when: 'Demain, 9 h 00', ok: 'Réservé', bk: 'Réserver', d3: 'Votre avis compte', d4a: 'Réponse du spa', d4b: 'Merci pour votre visite.', d4c: 'À très bientôt !', d8a: 'Bonjour, demain 9 h ?', d8b: 'Oui, c’est réservé.', d8c: 'Parfait, merci !', d9: 'votrecommerce.com', d9a: 'Domaine à votre nom', d9b: 'Hébergement, 1 an', d9c: '3 modifications', d10: 'Votre rapport', d10l: ['Appels', 'Itinéraires', 'Réservations', 'Avis', 'Réponses d’IA'], f1: 'Vos avis', f2: 'Votre site', f3: 'Le SEO', ask: 'Demander à l’IA', aiq: ['Un bon spa à Tonle', 'Bassac, Phnom Penh ?'], aia: 'Essayez Moana Beauty Spa.', mon: 'Votre mois', mon2: 'Dans votre appli', g1: 'Plus d’avis', g2: 'Plus de réservations', g3: 'Plus de revenus', r1: 'Nouvelles réservations', r2: 'Clientes qui reviennent', day: 'Votre journée', full: 'Complet', hrs: ['9 h', '10 h', '11 h', '12 h', '13 h', '14 h', '15 h', '16 h', '17 h', '18 h'] }
        : { still: calm, price: '$999', q: typeEl.getAttribute('data-q'), photos: 'Your photos', prices: 'Your prices', yrev: 'Your reviews', reviews: 'Google reviews', kind: 'Beauty spa · Street 312', site: 'Website', dir: 'Directions', nb: 'New booking', when: 'Tomorrow, 9:00 am', ok: 'Booked', bk: 'Book', d3: 'Tell us what you think', d4a: 'Reply from the spa', d4b: 'Thank you for your visit.', d4c: 'See you very soon!', d8a: 'Hello, tomorrow at 9?', d8b: 'Yes, you are booked.', d8c: 'Perfect, thank you!', d9: 'yourbusiness.com', d9a: 'Domain in your name', d9b: 'Hosting for a year', d9c: '3 changes included', d10: 'Your report', d10l: ['Calls', 'Directions', 'Bookings', 'Reviews', 'AI answers'], f1: 'Reviews', f2: 'Website', f3: 'SEO', ask: 'Ask an AI', aiq: ['Best beauty spa in Tonle', 'Bassac, Phnom Penh?'], aia: 'Try Moana Beauty Spa.', mon: 'Your month', mon2: 'In your app', g1: 'More reviews', g2: 'More bookings', g3: 'More revenue', r1: 'New bookings', r2: 'Clients who come back', day: 'Your day', full: 'Fully booked', hrs: ['9 am', '10 am', '11 am', '12 pm', '1 pm', '2 pm', '3 pm', '4 pm', '5 pm', '6 pm'] },
        function () { stage.classList.add('is-phone'); body.classList.add('lx-3d'); lights(); });
      YOU.k = items.length - 1; if (FOR) { var near0 = near(FOR.lat, FOR.lng); if (bizIn) { bizIn.value = FOR.n; sync(); } if (place(FOR.lat, FOR.lng, FOR.n, near0, true)) { cur = ''; lights(); } } window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', function () { cur = ''; onScroll(); });
      /* test hooks: ?czfreeze&ch=hero|city|c0|c1|offer|you  &st=3 (link in front)  &pin=lat,lng  &lit */
      var ch = qs('ch'); if (ch) { var pin = qs('pin'); if (pin) { var a = pin.split(','); place(+a[0], +a[1], qs('pl') || 'Street 240', 'Daun Penh'); if (/[?&]lit\b/.test(location.search)) light(); if (/[?&]run\b/.test(location.search) && bizIn) { bizIn.value = qs('biz') || 'Demo Spa'; sync(); check(); } }
        var tgt = ch === 'hero' ? null : steps.filter(function (s) { return stepId(s) === ch; })[0]; if (tgt) { tgt.classList.add('in'); (tgt.querySelector('.pp-card') || tgt).scrollIntoView({ block: 'start' }); }
        setTimeout(function () { onScroll(); setTimeout(function () { var st = qs('st'), cs = /^c\d/.test(ch) && clientStep(+ch.slice(1)); if (st != null && cs) setAct(+ch.slice(1), cs, +st, true); }, 200); }, 250); } else onScroll();
    } catch (e) { stage.classList.add('no-gl'); try { console.warn('site map', e && e.message, e && e.stack); } catch (_) {} } }
  /* ---------- the sound (17 Dec 2026): off until the visitor asks for it. One button in the menu, one line under the first title. js/ap-snd.js and the music come with the first click.
     LIVE: for every visitor since 17 Dec 2026 (Vincent: "1a"). false: only with ?son in the address */
  var LIVE = true; (function () { var AC = window.AudioContext || window.webkitAudioContext, nav = document.querySelector('header.top nav'), cta = hero && hero.querySelector('.cta'); if (!AC || !window.fetch || !nav || !(LIVE || /[?&]son\b/.test(location.search))) return;
    var W = KM ? { on: 'បើកសំឡេង', off: 'បិទសំឡេង', line: 'បើកសំឡេង', sm: 'សំឡេង', lit: 'សំឡេងកំពុងបើក' } : FR ? { on: 'Mettre le son', off: 'Couper le son', line: 'Avec le son', sm: 'Son', lit: 'Son activé' } : { on: 'Turn the sound on', off: 'Turn the sound off', line: 'With sound', sm: 'Sound', lit: 'Sound is on' }, BR = '<span class="sb" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
    var b = document.createElement('button'), l = document.createElement('button'), want = false, ctx = null, bars, raf = 0, armed = false; [b, l].forEach(function (x) { x.type = 'button'; x.innerHTML = BR; }); b.className = 'snd'; l.className = 'hx-snd'; l.innerHTML += '<span class="sl"></span>'; nav.insertBefore(b, nav.querySelector('.lang') || nav.querySelector('.btn.cta')); if (cta) cta.appendChild(l); bars = all(document, '.sb'); var word = l.querySelector('.sl');
    function keep(v) { try { sessionStorage.setItem('ap-snd', v); } catch (_) {} }
    function paint(busy) { b.setAttribute('aria-pressed', want); b.setAttribute('aria-label', want ? W.off : W.on); b.title = want ? W.off : W.on; l.setAttribute('aria-pressed', want); word.innerHTML = '<b>' + (want ? W.lit : W.line) + '</b><i>' + W.sm + '</i>'; body.classList.toggle('snd-on', want); body.classList.toggle('snd-wait', !!busy); }
    function dance() { raf = 0; var A = window.APSnd; if (!A) return; A.lv = A.level(); bars.forEach(function (s) { if (s.offsetParent) for (var i = 0; i < 4; i++) s.children[i].style.transform = 'scaleY(' + (.18 + .82 * A.band(i)).toFixed(3) + ')'; }); if (want) raf = requestAnimationFrame(dance); else { A.lv = 0; bars.forEach(function (s) { for (var i = 0; i < 4; i++) s.children[i].style.transform = ''; }); } }
    function failed() { want = false; paint(); }
    function go() { if (want) return; want = true; keep('1'); paint(true);
      /* the browser wants the sound to start inside the click itself */
      if (!ctx) { ctx = new AC(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {} } var n = ctx.createBufferSource(); n.buffer = ctx.createBuffer(1, 1, 22050); n.connect(ctx.destination); n.start(0); if (ctx.state !== 'running') ctx.resume();
      var up = function () { window.APSnd.start(ctx, { small: Math.min(window.innerWidth, window.innerHeight) < 700, fail: failed, ready: function () { if (!want) { window.APSnd.off(); return; } paint(); if (gl && gl.flare) { var H = window.AP_HOME, h = H && window.AP_W(H.lat, H.lng), c = gl.city; gl.flare(h ? h[0] : c.x, h ? h[1] : c.z); } lights(); if (!raf) dance(); } }); };
      if (window.APSnd) up(); else { var s = document.createElement('script'); s.src = '/js/ap-snd.js?v=2'; s.onload = up; s.onerror = failed; document.head.appendChild(s); } }
    function stop() { want = false; keep('0'); paint(); if (window.APSnd) window.APSnd.off(); }
    function flip(e) { e.preventDefault(); if (want) stop(); else go(); } b.addEventListener('click', flip); l.addEventListener('click', flip); paint();
    /* a new visit is always silent. Whoever turned it on and comes back from another page in the same tab finds it again at the first touch (a browser never plays before one) */
    var was = null; try { was = sessionStorage.getItem('ap-snd'); } catch (_) {} if (was === '1') { var first = function (e) { if (armed) return; armed = true; ['pointerup', 'keydown'].forEach(function (k) { window.removeEventListener(k, first, true); }); if (!(e.target.closest && e.target.closest('.snd,.hx-snd'))) go(); }; ['pointerup', 'keydown'].forEach(function (k) { window.addEventListener(k, first, true); }); }
    document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('a,button')) snd('click', { v: .5 }); }, { passive: true });
    if (matchMedia('(hover:hover)').matches) document.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest('.btn,header nav a,.lx-how'); if (t && !(e.relatedTarget && t.contains(e.relatedTarget))) snd('hover'); }, { passive: true }); })();
  /* the first visit opens with a film of a few seconds: the city and the phone are fetched meanwhile, so that they are there when it ends */
  var JSF = ['/js/ap-pp.js?v=2', '/js/ap-stage3d.js?v=19', '/js/ap-city3d.js?v=27'], ahead = false;
  function fetchAhead() { if (ahead) return; ahead = true; var c = navigator.connection; if (c && c.saveData) return; setTimeout(function () { var m = Math.min(window.innerWidth, window.innerHeight) < 700 || /Mobi|Android/i.test(navigator.userAgent);   /* the same test as js/ap-city3d.js */
    if (window.fetch) JSF.forEach(function (u) { fetch(u, { credentials: 'same-origin' }).catch(function () {}); });
    [m ? 'pp/streets-2048' : 'pp/streets-4096', m ? 'pp/water-1024' : 'pp/water-2048'].concat(KM ? [] : ['mo-live-home', 'mo-live-book', 'mo-live-desk', 'mo-card', 'mo-post-trio', 'hm-live-home', 'hm-live-desk', 'hm-post-bd']).forEach(function (n) { new Image().src = '/img/' + n + '.webp'; }); }, 900); }
  function boot() { if (document.documentElement.classList.contains('intro')) { fetchAhead(); setTimeout(boot, 120); return; }
    var go = function () { load(JSF[0], function () { load(JSF[1], function () { load(JSF[2], start); }); }); }; if (window.THREE) go(); else load('/js/three.min.js?v=1', go); }
  if (!/[?&]map2d/.test(location.search) && has3d()) { if (document.readyState === 'complete') setTimeout(boot, 30); else window.addEventListener('load', function () { setTimeout(boot, 30); }); } else stage.classList.add('no-gl');
})();
/* the film under the hero: fetched only when it comes on screen, the small file on a phone, then it plays without sound, in a loop */
(function () { 'use strict'; try { var v = document.querySelector('.pp-film video'); if (!v) return; var b = v.parentNode.querySelector('.pp-play'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go() { if (!v.getAttribute('src')) v.src = v.getAttribute(innerWidth < 821 ? 'data-src-s' : 'data-src'); var p = v.play(); if (p && p.catch) p.catch(function () { if (b) b.hidden = false; }); }
  if (b) b.addEventListener('click', function () { b.hidden = true; v.controls = true; go(); });
  if (calm || !('IntersectionObserver' in window)) { if (b) b.hidden = false; return; }
  new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else if (v.getAttribute('src')) v.pause(); }); }, { threshold: .35 }).observe(v); } catch (e) {} })();
