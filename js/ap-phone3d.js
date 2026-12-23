/* Atelier Penh · phones in real 3D, without a library.
   <div class="p3" data-p3="booking"></div> becomes a small stage: phones built from planes (front, back, 28 lit sides), real screens of the apps
   that change by themselves, pieces of those screens that come out, notifications that land. The stage leans to the pointer, and to the scroll on a phone.
   Nothing is built before the stage is near the screen, and nothing runs when it is out of sight. Styles: css/ap-phone3d.css. Placed by tools/mk_phone3d.py. */
(function () {
  'use strict';
  if (!window.IntersectionObserver) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var FR = /^fr/.test(document.documentElement.lang), DIR = '/img/p3/', V = '?v=2', K = 284 / 780, K1 = 272 / 780, RAD = Math.PI / 180;
  /* screens: colour of the status bar, then flags: full = the capture has its own top margin, own = it has its own clock, dk = white clock, long = taller than the phone */
  var SH = { b1: '#eef1f6', b5: '#fffeff', b8: '#eef1f6', bcard: '#eef1f6', bday: '#f8fafb', bnet: '#a4a6a7', s1: '#f8f2e6', s2: '#fffcf5', s4: '#f8f2e6', s8: '#f8f2e6',
    stoday: '#fbf7ee full', smonth: '#fbf7ee full', scal: '#fffcf5 full', search: '#f3f4f6 full own', rev: '#f3f4f6 full own', site: '#faf5ef full own', fon0: '#f1f2f6 full own', fon1: '#f1f2f6 full own', fon2: '#f1f2f6 full own',
    wal3: '#000 full own dk', wal4: '#000 full own dk', lock: '#120b09 full noh dk', shop: '#14213B full noh dk', week: '#fff7f4', today: '#fff7f4', mbook: '#f5e6e0', mhome: '#f6e7e1 long', hhome: '#fef8f3 long' };
  var URLS = { shop: '/img/barber-shop.webp?v=1' };
  function src(n) { return URLS[n] || DIR + n + '.webp' + V; }
  function el(cls, parent, html) { var e = document.createElement('div'); e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  function px(e, o) { for (var k in o) e.style[k] = typeof o[k] === 'number' ? o[k].toFixed(2) + 'px' : o[k]; return e; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 4); }

  /* ---------- a phone ---------- */
  function Phone(stage, o) {
    this.o = o; this.s = stage; this.cur = null; this.up = []; this.ho = []; this.sides = []; this.lit = 1e9;
    this.top = el('p3-ph', stage.front); /* what comes out of the screen lives in the front layer: never cut by the sides of a phone */
    var g = this.g = el('p3-ph', stage.rig), W = 300, H = 656, D = 15, R = 50, i, c, self = this;
    function side(x, y, a, w, d) { /* a = direction the side looks at, in degrees */
      var e = el('p3-e', g); px(e, { width: w, height: d || D, left: x - w / 2, top: y - (d || D) / 2 }); e.style.transform = 'rotateZ(' + (a + 90) + 'deg) rotateX(90deg)';
      self.sides.push([e, Math.cos(a * RAD), Math.sin(a * RAD)]);
    }
    side(0, -H / 2, -90, W - 2 * R + 1); side(0, H / 2, 90, W - 2 * R + 1); side(-W / 2, 0, 180, H - 2 * R + 1); side(W / 2, 0, 0, H - 2 * R + 1);
    var N = 6, st = 90 / N, ch = 2 * R * Math.sin(st / 2 * RAD) + .9, rr = R * Math.cos(st / 2 * RAD);
    [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(function (q) { for (i = 0; i < N; i++) { c = q[2] + st * (i + .5); side(q[0] * (W / 2 - R) + rr * Math.cos(c * RAD), q[1] * (H / 2 - R) + rr * Math.sin(c * RAD), c, ch); } });
    side(W / 2 + 2, -120, 0, 84, 6); side(-W / 2 - 2, -150, 180, 44, 6); side(-W / 2 - 2, -92, 180, 44, 6);
    el('p3-b', g).style.transform = 'rotateY(180deg) translateZ(' + D / 2 + 'px)';
    el('p3-f', g).style.transform = 'translateZ(' + D / 2 + 'px)';
    this.z = D / 2;
    this.scr = el('p3-s', g); this.scr.style.transform = 'translateZ(' + (D / 2 + .4) + 'px)';
    this.dim = el('p3-dim', this.scr); this.bar = el('p3-sb', this.scr, '<u>' + (o.time || '10:42') + '</u><u></u>'); el('p3-is', this.scr); this.gl = el('p3-gl', this.scr);
  }
  Phone.prototype = {
    make: function (n, html) {
      var d = (SH[n] || '#f7f4ee full noh').split(' '), e = el('p3-sh ' + d.slice(1).join(' ')); e.style.background = d[0];
      if (html != null) { e.innerHTML = html; e.style.background = d[0]; }
      else { var i = document.createElement('i'); i.style.backgroundImage = 'url(' + src(n) + ')'; if (n === 'shop') i.style.cssText += ';background-size:cover;background-position:58% 50%'; e.appendChild(i); }
      e._n = n; return e;
    },
    /* show a screen: how = 'push' (rises over the old one, whole: a sliding screen showed cut words, 23 Dec), 'fade', or nothing (at once) */
    show: function (n, how, html) {
      var old = this.cur, e = this.make(n, html); this.down();
      if (how && !calm) e.className += how === 'push' ? ' r' : ' z';
      this.scr.insertBefore(e, this.dim); this.cur = e; this.bar.className = 'p3-sb ' + (SH[n] || 'x full noh').split(' ').slice(1).join(' ');
      if (how && !calm) { e.offsetWidth; e.classList.remove('r', 'z'); }
      if (old) { if (how && !calm) setTimeout(function () { old.remove(); }, 700); else old.remove(); }
      return e;
    },
    scroll: function (y) { var i = this.cur && this.cur.querySelector('i'); if (i) i.style.backgroundPosition = '0 ' + -y + 'px'; },
    /* a capture without its own top margin is a little narrower than the screen, so that its last line stays clear of the round corners */
    k: function () { return /full/.test(this.cur.className) ? K : K1; },
    at: function (x, y) { var f = /full/.test(this.cur.className), k = this.k(); return [(f ? -142 : -136) + x * k, -320 + (f ? 0 : 34) + y * k]; },
    tap: function (x, y) { if (calm) return; var p = this.at(x, y), e = el('p3-tap', this.scr); px(e, { left: p[0] + 142, top: p[1] + 320 }); setTimeout(function () { e.remove(); }, 800); },
    /* lift a rectangle of a screen out of the phone; o: z, dx, dy, ry, sc, r (radius), drop (lands on the screen instead), of (other screen), t: [name, service, edge, ground] = the block of a diary written in full */
    lift: function (x, y, w, h, o) {
      o = o || {}; var K = this.k(), p = this.at(x, y), e = el('p3-l' + (o.drop ? ' drop' : ''), this.top);
      px(e, { left: p[0], top: p[1], width: w * K, height: o.t ? 'auto' : h * K, backgroundPosition: (-x * K) + 'px ' + (-y * K) + 'px', backgroundSize: 780 * K + 'px auto', backgroundImage: 'url(' + src(o.of || this.cur._n) + ')' });
      if (o.t) { e.innerHTML = '<b>' + o.t[0] + '</b>' + o.t[1]; e.className += ' tx'; px(e, { background: o.t[3], borderLeftColor: o.t[2], width: 'auto', minWidth: w * K, minHeight: h * K }); }
      if (!o.drop) { var hole = el('p3-ho', null); px(hole, { left: p[0] + 142, top: p[1] + 320, width: w * K, height: h * K, background: this.cur.style.backgroundColor, borderRadius: o.r || '14px' }); this.scr.insertBefore(hole, this.dim); this.ho.push(hole); }
      if (o.r) e.style.borderRadius = o.r;
      e.style.setProperty('--z', (o.z || 80) + 'px'); ['dx', 'dy'].forEach(function (k) { if (o[k] != null) e.style.setProperty('--' + k, o[k] + 'px'); });
      if (o.ry) e.style.setProperty('--ry', o.ry + 'deg'); if (o.sc) e.style.setProperty('--sc', o.sc);
      e.offsetWidth; e.classList.add('on'); this.up.push(e); if (!o.drop) this.dim.style.opacity = .26; return e;
    },
    down: function () { this.dim.style.opacity = 0; this.up.forEach(function (e) { e.classList.remove('drop'); e.classList.remove('on'); setTimeout(function () { e.remove(); }, 800); }); this.up = []; this.ho.forEach(function (e) { setTimeout(function () { e.remove(); }, 420); }); this.ho = []; },
    /* light: each side takes the colour of the angle it makes with the lamp (up, left, in front) */
    light: function (rx, ry) {
      if (Math.abs(rx - this.lx || 0) + Math.abs(ry - this.ly || 0) < .5 && this.lit !== 1e9) return; this.lx = rx; this.ly = ry; this.lit = 0;
      var cy = Math.cos(ry * RAD), sy = Math.sin(ry * RAD), cx = Math.cos(rx * RAD), sx = Math.sin(rx * RAD);
      this.sides.forEach(function (q) { var x = q[1] * cy, z = -q[1] * sy, y = q[2] * cx - z * sx; z = q[2] * sx + z * cx;
        var d = Math.max(0, -.45 * x - .62 * y + .64 * z), k = .3 + .5 * d + .6 * Math.pow(d, 6); k = Math.min(1, k);
        q[0].style.backgroundColor = 'rgb(' + Math.round(40 + 205 * k) + ',' + Math.round(41 + 200 * k) + ',' + Math.round(42 + 190 * k) + ')'; });
    }
  };

  /* ---------- a stage ---------- */
  var live = [];
  function Stage(box) {
    this.box = box; this.t = 0; this.k = 0; this.age = 0; this.rx = this.ry = this.vx = this.vy = 0; this.ph = []; this.cards = [];
    this.st = el('p3-st', box); if (!box.hasAttribute('data-nofloor')) box.insertBefore(el('p3-fs'), this.st);
    this.bk = el('p3-rig', this.st); this.rig = el('p3-rig', this.st); this.front = el('p3-rig', this.st); /* three layers with the same lean: window, phones, what floats */
    var d = SCENES[box.getAttribute('data-p3').split(':')[0]](this, box.getAttribute('data-p3').split(':')[1]);
    (PRE[box.getAttribute('data-p3').split(':')[0]] || '').split(' ').forEach(function (n) { if (n && !(n === 'mbook' && /hanmei/.test(box.getAttribute('data-p3')))) new Image().src = src(n); });
    this.ev = d.ev; this.dur = d.dur; this.reset = d.reset; this.still = d.still || d.dur * .6; this.fit(); d.reset();
    var s = this; if (window.ResizeObserver) new ResizeObserver(function () { s.fit(); }).observe(box); else addEventListener('resize', function () { s.fit(); });
    if (calm) { this.ev.forEach(function (e) { if (e[0] <= s.still) e[1](); }); this.age = 9; this.draw(0); }
  }
  Stage.prototype = {
    fit: function () { var w = parseFloat(getComputedStyle(this.box).getPropertyValue('--w')) || 640; this.sc = this.box.clientWidth / w; this.st.style.transform = 'scale(' + this.sc.toFixed(4) + ')'; },
    phone: function (o) { var p = new Phone(this, o); this.ph.push(p); return p; },
    /* a card that floats at x, y (from the middle), z in front of the phone */
    card: function (html, x, y, z, ry) { var f = el('p3-fl', this.front), c = el('p3-c', f, html); f.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotateY(' + (ry || 0) + 'deg)'; f.style.setProperty('--bd', -(this.cards.length * 1.7) + 's'); this.cards.push(c);
      c.on = function () { c.classList.add('on'); var n = c.querySelector('[data-to]'); if (n) count(n); }; c.off = function () { c.classList.remove('on'); }; return c; },
    clear: function () { this.cards.forEach(function (c) { c.off(); }); },
    step: function (dt) {
      this.age += dt; if (this.age > .9) this.t += dt;
      while (this.k < this.ev.length && this.ev[this.k][0] <= this.t) this.ev[this.k++][1]();
      if (this.t >= this.dur) { this.t = 0; this.k = 0; this.clear(); this.reset(true); }
      /* where to lean: pointer, then scroll, then a slow breath */
      var r = this.box.getBoundingClientRect(), vh = innerHeight, sy = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1), a = this.age;
      var tx = -sy * 13, ty = Math.sin(a * .55) * 4, on = 0;
      if (fine && P.x != null) { var mx = (P.x - r.left - r.width / 2) / (innerWidth * .5), my = (P.y - r.top - r.height / 2) / (vh * .5); on = P.x > r.left && P.x < r.right && P.y > r.top && P.y < r.bottom; ty = ty * .4 + clamp(mx, -1, 1) * (on ? 30 : 15); tx = tx * .45 - clamp(my, -1, 1) * (on ? 17 : 8); }
      else ty += sy * 16;
      this.vx += ((tx - this.rx) * 46 - this.vx * 9.5) * dt; this.vy += ((ty - this.ry) * 46 - this.vy * 9.5) * dt; this.rx += this.vx * dt; this.ry += this.vy * dt;
      this.hv = (this.hv || 0) + ((on ? 1 : 0) - (this.hv || 0)) * Math.min(1, dt * 6); this.sy = sy; this.draw();
    },
    draw: function () {
      var s = this, sy = this.sy || 0;
      this.bk.style.transform = this.rig.style.transform = this.front.style.transform = 'rotateX(' + this.rx.toFixed(2) + 'deg) rotateY(' + this.ry.toFixed(2) + 'deg)';
      this.ph.forEach(function (p, i) {
        var o = p.o, lead = s.big && i === s.ph.length - 1, e = calm ? 1 : ease(clamp((s.age - (s.big && !lead ? .45 : lead ? 0 : i * .16)) / 1.5, 0, 1)), ry = (o.ry || 0) - (1 - e) * (lead ? 360 : 215), z = (o.z || 0) + (s.hv || 0) * 26 * (i ? .4 : 1) - (lead ? 0 : (1 - e) * 420);
        p.top.style.transform = p.g.style.transform = 'translate3d(' + (o.x || 0) + 'px,' + ((o.y || 0) + sy * (o.par || 0) + (lead ? 0 : (1 - e) * 120)).toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + (o.rx || 0) + 'deg) rotateZ(' + (o.rz || 0) + 'deg)';
        p.gl.style.transform = 'translateX(' + ((s.ry + ry) * 5.5).toFixed(1) + 'px)'; p.light(s.rx, s.ry + ry);
      });
    }
  };
  function count(n) { var to = +n.getAttribute('data-to'), f = function (v) { v = Math.round(v).toString(); if (to > 999) v = v.replace(/\B(?=(\d{3})+$)/, FR ? ' ' : ','); n.textContent = n.hasAttribute('data-usd') ? (FR ? v + ' $' : '$' + v) : v; }, t0; if (calm) return f(to);
    requestAnimationFrame(function g(t) { t0 = t0 || t; var k = clamp((t - t0) / 1300, 0, 1); f(to * ease(k)); if (k < 1) requestAnimationFrame(g); }); }

  /* ---------- the scenes: every screen is the real app with an invented business ---------- */
  function L(en, fr) { return FR ? fr : en; }
  function note(ic, name, txt, when) { return '<div class="p3-n"><img src="' + ic + '" alt="" width="44" height="44"><span><b>' + name + '<small>' + (when || L('now', 'maintenant')) + '</small></b>' + txt + '</span></div>'; }
  function money(lab, to, cls) { return '<div class="p3-m ' + (cls || '') + '"><span>' + lab + '</span><b data-to="' + to + '" data-usd>$0</b></div>'; }
  function stars(lab) { return '<div class="p3-m"><div class="st">' + [0, 1, 2, 3, 4].map(function (i) { return '<i style="--i:' + i + '">★</i>'; }).join('') + '</div><span>' + lab + '</span></div>'; }
  function pic(f, w) { return '<img class="p3-im" src="' + f + '" alt="" width="' + w + '" style="width:' + w + 'px">'; }
  function win(s, img, x, y, z, ry) { var g = el('p3-fl', s.bk), w = el('p3-w', g, '<img src="' + img + '" alt="" width="900" height="562">'); g.style.transform = 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotateY(' + ry + 'deg)'; return w; }
  var JAS = DIR + 'jasmine.webp' + V, BAR = '/img/barber-icon.webp?v=1', MOA = '/img/pp/logo-moana.webp?v=2';

  function bookSpa(p, t) { return [ /* the client books: treatment, day, time */
    [t + 1.0, function () { p.tap(300, 1105); }], [t + 1.6, function () { p.show('s2', 'push'); }],
    [t + 2.6, function () { p.lift(70, 795, 640, 145, { z: 70 }); }], [t + 4.0, function () { p.down(); p.tap(640, 1617); }], [t + 4.6, function () { p.show('s4', 'push'); }],
    [t + 5.5, function () { p.tap(390, 1402); }], [t + 5.8, function () { p.lift(288, 1345, 204, 112, { z: 95, sc: 1.5, r: '30px 30px 14px 14px' }); }], [t + 7.1, function () { p.down(); p.tap(640, 1617); }], [t + 7.7, function () { p.show('s8', 'push'); }],
    [t + 8.5, function () { p.lift(66, 622, 644, 452, { z: 85, ry: -7 }); }]]; }
  function bookBarber(p, t) { return [
    [t + 1.0, function () { p.lift(70, 748, 642, 144, { z: 70 }); }], [t + 2.4, function () { p.down(); p.tap(640, 1617); }], [t + 3.0, function () { p.show('b5', 'push'); }],
    [t + 3.8, function () { p.lift(258, 198, 172, 208, { z: 95, sc: 1.25, dy: -8 }); }], [t + 5.2, function () { p.down(); p.tap(390, 1005); }], [t + 5.5, function () { p.lift(288, 950, 204, 110, { z: 95, sc: 1.5, r: '30px 30px 14px 14px' }); }],
    [t + 6.9, function () { p.down(); p.tap(640, 1617); }], [t + 7.5, function () { p.show('b8', 'push'); }], [t + 8.3, function () { p.lift(66, 622, 644, 542, { z: 85, ry: 7 }); }]]; }

  var SCENES = {
    /* a client books on one phone, the owner's phone hears about it */
    booking: function (s) {
      var b = s.phone({ x: 176, y: -18, z: -170, ry: -20, par: -46 }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26, time: '23:05' });
      var n = s.card(note(JAS, L('New booking', 'Nouvelle réservation'), 'Sophea · Hot Stone Oil Massage<br>Tue 19 Jan, 14:00'), 112, -196, 130, -8), m = s.card(money(L('This month', 'Ce mois-ci'), 2430), 178, 172, 110, -10);
      return { dur: 17, still: 12, reset: function (again) { a.show('s1', again && 'fade'); b.show('stoday', again && 'fade'); }, ev: bookSpa(a, 0).concat([
        [10.0, function () { n.on(); }], [11.2, function () { a.down(); b.show('scal', 'fade'); }], [12.2, function () { b.lift(538, 1046, 204, 118, { t: ['Sophea', 'Hot Stone Oil', '#4c6b43', '#e2e8e0'], z: 80, sc: 1.55, dx: -20 }); }],
        [13.6, function () { b.show('smonth', 'fade'); m.on(); }]]) };
    },
    booking1: function (s) {
      var a = s.phone({ ry: 14, z: 10, par: 20, time: '23:05' }), n = s.card(note(JAS, L('New booking', 'Nouvelle réservation'), 'Sophea, Tue 19 Jan, 14:00'), 26, -196, 130, -6);
      return { dur: 14, still: 11, reset: function (g) { a.show('s1', g && 'fade'); }, ev: bookSpa(a, 0).concat([[10.2, function () { n.on(); }]]) };
    },
    /* ---- barbers ---- */
    lock: function (s) {
      var p = s.phone({ ry: -14, z: 0, par: 20 }), html = '<i style="background:linear-gradient(rgba(9,15,28,.7),rgba(9,15,28,.3) 45%,rgba(9,15,28,.8)),url(/img/barber-shop.webp?v=1) 58% 50%/cover"></i><div class="p3-lk"><p>' + L('Friday 25 December', 'Vendredi 25 décembre') + '</p><b>10:00</b></div>';
      var n = s.card(note(BAR, 'Monsoon Barbershop', 'Visal, time for your next beard trim! It has been 2 weeks since your last visit.'), -14, -56, 120, 5);
      var c = s.card('<div class="p3-wc"><p>' + L('Loyalty card', 'Carte de fidélité') + '<span>' + L('3 of 5', '3 sur 5') + '</span></p><img src="/img/barber-stamps.webp?v=1" alt="" width="750" height="288"></div>', 34, 190, 80, -7);
      return { dur: 15, still: 3, reset: function (g) { p.show('shop', g && 'fade', html); }, ev: [[.3, function () { n.on(); }], [1.7, function () { c.on(); }],
        [6.0, function () { n.off(); c.off(); }], [6.5, function () { p.show('bcard', 'push'); }], [7.4, function () { p.lift(66, 584, 646, 144, { z: 90, sc: 1.18 }); }], [9.6, function () { p.down(); }], [9.9, function () { p.lift(66, 1278, 646, 100, { z: 80, r: '30px' }); }], [11.6, function () { p.down(); p.tap(390, 1328); }], [12.2, function () { p.show('b5', 'push'); }]] };
    },
    bbook: function (s) { var p = s.phone({ ry: 16, par: 14 }); return { dur: 13, still: 9, reset: function (g) { p.show('b1', g && 'fade'); }, ev: bookBarber(p, 0) }; },
    bday: function (s) {
      var p = s.phone({ ry: 0, z: 20, par: -14 }), n = s.card(note(BAR, L('New booking', 'Nouvelle réservation'), 'Sokha · Skin Fade, 18:00'), 0, -214, 125, 0);
      return { dur: 13, still: 6, reset: function (g) { p.show('bday', g && 'fade'); }, ev: [[.8, function () { n.on(); }], [2.2, function () { p.lift(276, 1218, 156, 122, { t: ['Sokha', 'Skin Fade', '#14213b', '#d8dde3'], z: 100, sc: 1.7, dx: -34, dy: -20, ry: 8 }); }], [4.4, function () { p.down(); n.off(); }],
        [5.0, function () { p.lift(276, 452, 156, 122, { t: ['Vannak', 'Skin Fade', '#14213b', '#d8dde3'], z: 90, sc: 1.16 }); }], [5.5, function () { p.lift(592, 452, 156, 96, { t: ['Ratanak', 'Haircut', '#14213b', '#d8dde3'], z: 70, sc: 1.16 }); }], [5.75, function () { p.lift(276, 836, 156, 92, { t: ['Lucas', 'Haircut', '#14213b', '#d8dde3'], z: 60, sc: 1.16 }); }], [6.0, function () { p.lift(434, 738, 156, 72, { t: ['Bora', 'Skin Fade', '#c26a3a', '#f6e6df'], z: 95, sc: 1.16 }); }], [6.25, function () { p.lift(592, 1076, 156, 72, { t: ['Kimheng', 'Skin Fade', '#c26a3a', '#f6e6df'], z: 85, sc: 1.16 }); }], [10, function () { p.down(); }]] };
    },
    bnet: function (s) {
      var p = s.phone({ ry: -16, par: 14 });
      return { dur: 13, still: 3, reset: function (g) { p.show('bnet', g && 'fade'); }, ev: [[1, function () { p.lift(32, 372, 716, 310, { z: 95, ry: 6, r: '18px' }); }], [4.0, function () { p.down(); }], [4.4, function () { p.lift(32, 706, 716, 572, { z: 70, r: '18px', ry: 6 }); }], [7.4, function () { p.down(); }], [7.8, function () { p.lift(32, 1304, 716, 370, { z: 105, r: '18px', ry: 6 }); }], [11.4, function () { p.down(); }]] };
    },
    /* ---- Fully Back ---- */
    back: function (s) {
      var p = s.phone({ ry: -15, par: 20 }), m = s.card('<div class="p3-m sun"><span>' + L('One more visit', 'Encore une visite') + '</span><b style="font-size:27px">' + L('A free hair wash', 'Un soin offert') + '</b></div>', 24, 262, 120, 6);
      return { dur: 12, still: 6, reset: function (g) { p.show('wal3', g && 'fade'); }, ev: [[.8, function () { p.lift(24, 452, 732, 140, { z: 60 }); }], [2.6, function () { p.down(); }],
        [3.2, function () { p.lift(476, 464, 114, 114, { of: 'wal4', drop: 1, r: '50%' }); }], [4.6, function () { p.show('wal4'); }], [4.9, function () { p.lift(24, 236, 732, 356, { z: 85, ry: 7 }); }], [5.6, function () { m.on(); }], [9.6, function () { m.off(); p.down(); }]] };
    },
    remind: function (s) {
      var p = s.phone({ ry: 15, par: 18 }), lk = '<i style="background-image:url(' + src('lock') + ')"></i>', n = s.card(note(JAS, 'Jasmine Spa', 'Sophea, it has been a while. Your card is at 4 of 5. Book your next visit.'), -8, 34, 130, -6);
      return { dur: 13, still: 2, reset: function (g) { p.show('lock', g && 'fade', lk); }, ev: [[.7, function () { n.on(); }], [4.4, function () { n.off(); p.show('wal4', 'push'); }], [5.4, function () { p.lift(24, 236, 732, 356, { z: 80, ry: -6 }); }], [7.6, function () { p.show('s4', 'push'); }], [8.6, function () { p.lift(288, 1345, 204, 112, { z: 95, sc: 1.5, r: '30px 30px 14px 14px' }); }], [10, function () { p.show('s8', 'push'); }], [10.8, function () { p.lift(66, 622, 644, 452, { z: 80 }); }]] };
    },
    /* ---- Fully On ---- */
    on: function (s) {
      var p = s.phone({ ry: -15, par: 20 }), m = s.card('<div class="p3-m"><span>' + L('Your assistant', 'Votre assistant') + '</span><b style="font-size:27px">' + L('Answered in seconds', 'Répond en secondes') + '</b></div>', 0, 272, 120, 6);
      return { dur: 14, still: 9, reset: function (g) { p.show('fon0', g && 'fade'); }, ev: [[.8, function () { p.lift(28, 138, 722, 760, { z: 60, r: '16px' }); }], [3.2, function () { p.down(); p.tap(600, 844); }], [3.9, function () { p.show('fon1'); p.lift(28, 932, 604, 142, { z: 80, r: '18px', ry: 8 }); }], [6.0, function () { p.show('fon2'); p.lift(146, 1106, 606, 350, { z: 95, r: '20px', ry: 6 }); }], [7.0, function () { m.on(); }], [12.4, function () { m.off(); p.down(); }]] };
    },
    onbook: function (s) {
      var p = s.phone({ ry: 15, par: 18 }), n = s.card(note(JAS, L('New booking', 'Nouvelle réservation'), 'Sophea, Tue 19 Jan, 14:00'), 14, -200, 130, -6);
      return { dur: 13, still: 8, reset: function (g) { p.show('fon2', g && 'fade'); }, ev: [[.8, function () { p.lift(178, 1340, 540, 88, { z: 100, sc: 1.2, r: '18px' }); }], [2.4, function () { p.down(); p.tap(450, 1384); }], [3.0, function () { p.show('s4', 'push'); }], [4.0, function () { p.lift(288, 1345, 204, 112, { z: 95, sc: 1.5, r: '30px 30px 14px 14px' }); }], [5.6, function () { p.show('s8', 'push'); }], [6.4, function () { p.lift(66, 622, 644, 452, { z: 80, ry: -7 }); }], [7.4, function () { n.on(); }]] };
    },
    /* ---- the two offers seen big (a phone of the home takes the page): the whole story on two phones ---- */
    onbig: function (s) {
      var b = s.phone({ x: 176, y: -18, z: -170, ry: -20, par: -46, time: '23:07' }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26 });
      var m = s.card('<div class="p3-m"><span>' + L('Your assistant', 'Votre assistant') + '</span><b style="font-size:27px">' + L('Answered in seconds', 'Répond en secondes') + '</b></div>', -150, 278, 120, 6), n = s.card(note(JAS, L('New booking', 'Nouvelle réservation'), 'Sophea, Tue 19 Jan, 14:00'), 150, -214, 130, -8);
      return { dur: 16, still: 13, reset: function (g) { a.show('fon0', g && 'fade'); b.show('stoday', g && 'fade'); }, ev: [[.3, function () { a.lift(28, 138, 722, 760, { z: 60, r: '16px' }); }], [2.0, function () { a.down(); a.tap(600, 844); }], [2.6, function () { a.show('fon1'); a.lift(28, 932, 604, 142, { z: 80, r: '18px', ry: 6 }); }], [4.2, function () { a.show('fon2'); a.lift(146, 1106, 606, 350, { z: 95, r: '20px', ry: 6 }); }], [4.9, function () { m.on(); }],
        [7.4, function () { m.off(); a.down(); a.tap(450, 1384); }], [8.0, function () { a.show('s4', 'push'); }], [8.8, function () { a.lift(288, 1345, 204, 112, { z: 95, sc: 1.5, r: '30px 30px 14px 14px' }); }], [10.2, function () { a.show('s8', 'push'); }], [10.9, function () { a.lift(66, 622, 644, 452, { z: 80, ry: -6 }); }], [11.7, function () { n.on(); b.show('scal', 'fade'); }], [12.6, function () { b.lift(538, 1046, 204, 118, { t: ['Sophea', 'Hot Stone Oil', '#4c6b43', '#e2e8e0'], z: 80, sc: 1.55, dx: -20 }); }]] };
    },
    backbig: function (s) {
      var lk = '<i style="background-image:url(' + src('lock') + ')"></i>', b = s.phone({ x: 176, y: -18, z: -170, ry: -20, par: -46 }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26 });
      var m = s.card('<div class="p3-m"><span>' + L('One more visit', 'Encore une visite') + '</span><b style="font-size:27px">' + L('A free hair wash', 'Un soin offert') + '</b></div>', -150, 278, 120, 6), n = s.card(note(JAS, 'Jasmine Spa', 'Sophea, it has been a while. Your card is at 4 of 5. Book your next visit.'), 158, 20, 120, -8);
      return { dur: 15, still: 7, reset: function (g) { a.show('wal3', g && 'fade'); b.show('lock', g && 'fade', lk); }, ev: [[.3, function () { a.lift(24, 452, 732, 140, { z: 70 }); }], [1.6, function () { a.down(); }], [2.0, function () { a.lift(476, 464, 114, 114, { of: 'wal4', drop: 1, r: '50%' }); }], [3.3, function () { a.show('wal4'); }], [3.6, function () { a.lift(24, 236, 732, 356, { z: 85, ry: -6 }); }], [4.3, function () { m.on(); }],
        [6.4, function () { n.on(); }], [8.6, function () { n.off(); a.down(); b.show('s4', 'push'); }], [9.5, function () { b.lift(288, 1345, 204, 112, { z: 95, sc: 1.5, r: '30px 30px 14px 14px' }); }], [11, function () { b.show('s8', 'push'); }], [11.8, function () { b.lift(66, 622, 644, 452, { z: 80, ry: 6 }); }]] };
    },
    /* ---- Google ---- */
    google: function (s) {
      var b = s.phone({ x: 176, y: -14, z: -170, ry: -20, par: -46 }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26 }), c = s.card(stars(L('A new review', 'Un nouvel avis')), 172, 290, 110, -8);
      return { dur: 15, still: 6, reset: function (g) { a.show('search', g && 'fade'); b.show('rev', g && 'fade'); }, ev: [[.8, function () { a.lift(38, 138, 706, 106, { z: 80, r: '30px' }); }], [2.4, function () { a.down(); a.lift(340, 398, 90, 110, { z: 120, sc: 1.9, dy: -20, r: '50%' }); }], [4.2, function () { a.down(); a.lift(50, 1020, 680, 360, { z: 80, ry: -6 }); }], [5.2, function () { c.on(); b.lift(36, 330, 708, 474, { z: 90, ry: 6 }); }], [8.2, function () { b.down(); b.lift(36, 830, 708, 474, { z: 90, ry: 6 }); }],
        [9.4, function () { a.down(); a.tap(168, 1328); }], [10, function () { a.show('site', 'push'); }], [11, function () { a.lift(44, 862, 482, 108, { z: 100, sc: 1.2, r: '30px' }); }]] };
    },
    owner: function (s) {
      var b = s.phone({ x: 176, y: -14, z: -170, ry: -20, par: -46 }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26 }), m = s.card(money(L('Profit this month', 'Bénéfice du mois'), 1890, 'sun'), 172, -190, 120, -8);
      return { dur: 14, still: 6, reset: function (g) { a.show('smonth', g && 'fade'); b.show('scal', g && 'fade'); }, ev: [[.8, function () { a.lift(140, 520, 500, 180, { z: 90, sc: 1.12 }); }], [2.8, function () { a.down(); a.lift(32, 1004, 716, 380, { z: 85, ry: -6 }); }], [4.2, function () { m.on(); }], [5.2, function () { b.lift(538, 1046, 204, 118, { t: ['Sophea', 'Hot Stone Oil', '#4c6b43', '#e2e8e0'], z: 110, sc: 1.6, dx: -16, dy: 10 }); }], [8.4, function () { m.off(); b.down(); a.show('stoday', 'push'); }], [9.4, function () { a.lift(32, 560, 716, 396, { z: 85, ry: -6 }); }]] };
    },
    /* the whole chain: found, booked, counted */
    suite: function (s) {
      var c = s.phone({ x: 338, y: -22, z: -250, ry: -26, par: -70 }), b = s.phone({ x: -338, y: -22, z: -250, ry: 26, par: -70, time: '23:05' }), a = s.phone({ x: 0, y: 14, z: 30, ry: 0, par: 24, time: '23:06' });
      var n = s.card(note(JAS, L('New booking', 'Nouvelle réservation'), 'Sophea, Tue 19 Jan, 14:00'), 0, -214, 130, 0), m = s.card(money(L('This month', 'Ce mois-ci'), 2430, 'sun'), 322, 196, 60, -10), r = s.card(stars(L('Found on Google', 'Trouvé sur Google')), -328, 262, 60, 10);
      return { dur: 15, still: 12, reset: function (g) { b.show('search', g && 'fade'); a.show('s1', g && 'fade'); c.show('smonth', g && 'fade'); }, ev: [[.4, function () { r.on(); }]].concat(bookSpa(a, .4), [[9.9, function () { n.on(); }], [11.0, function () { m.on(); }]]) };
    },
    /* ---- websites ---- */
    site: function (s, who) {
      var h = who === 'hanmei', w = win(s, DIR + (h ? 'hdesk' : 'mdesk') + '.webp' + V, 26, -96, -150, -14), p = s.phone({ x: -128, y: 50, z: 70, ry: 16, par: 40 }), n = null;
      if (!h) n = s.card(note(MOA, L('New booking', 'Nouvelle réservation'), 'ASMR Hair Wash + Blow Dry, $15'), 128, 176, 130, -8); else n = s.card(note('/img/hm-gbp.webp', L('Free trial class', 'Cours d’essai gratuit'), L('A parent just asked for a place', 'Un parent vient de demander une place')), 128, 176, 130, -8);
      return { dur: 15, still: 1, reset: function (g) { p.show(h ? 'hhome' : 'mhome', g && 'fade'); }, ev: [[.6, function () { p.scroll(h ? 400 : 560); }], h ? [5.8, function () { p.scroll(0); }] : [6.0, function () { p.show('mbook', 'push'); }]].concat(h ? [] : [[7.0, function () { p.lift(74, 756, 632, 200, { z: 90, ry: -6 }); }]], [[8.0, function () { n.on(); }]]) };
    },
    works: function (s) {
      var b = s.phone({ x: 176, y: -14, z: -170, ry: -20, par: -46 }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26 }), c = s.card(pic('/img/mo-giftcard.webp', 210), -170, 262, 130, 10);
      return { dur: 15, still: 2, reset: function (g) { a.show('mhome', g && 'fade'); b.show('hhome', g && 'fade'); }, ev: [[.4, function () { c.on(); }], [.8, function () { a.scroll(560); }], [2, function () { b.scroll(410); }], [7.4, function () { a.show('mbook', 'push'); }], [8.4, function () { a.lift(74, 756, 632, 200, { z: 90, ry: -6 }); }], [9, function () { b.scroll(0); }]] };
    },
    mbook: function (s) { var p = s.phone({ ry: 15, par: 16 }), n = s.card(note(MOA, L('New booking', 'Nouvelle réservation'), 'ASMR Hair Wash + Blow Dry, $15'), 6, -206, 130, -6); return { dur: 11, still: 5, reset: function (g) { p.show('mbook', g && 'fade'); }, ev: [[.9, function () { p.tap(130, 852); }], [1.2, function () { p.lift(74, 756, 632, 200, { z: 95 }); }], [3.2, function () { n.on(); }], [8, function () { n.off(); p.down(); }]] }; },
    mhome: function (s) { var p = s.phone({ ry: -15, par: 16 }), c = s.card(pic('/img/mo-giftcard.webp', 250), 10, 176, 130, 6); return { dur: 12, still: 2, reset: function (g) { p.show('mhome', g && 'fade'); }, ev: [[.7, function () { p.scroll(560); }], [1.4, function () { c.on(); }], [6.4, function () { p.scroll(0); }]] }; },
    social: function (s) {
      var p = s.phone({ x: 0, y: 6, z: -90, ry: -12, par: 20 }), q = [['mo-post-trio', 210, -222, -206, 60, 14], ['hm-post-hao', 164, 232, -150, 60, -14], ['hm-post-bd', 160, -236, 130, 60, 14], ['mo-post-gift', 200, 224, 184, 60, -12]].map(function (i) { return s.card(pic('/img/' + i[0] + '.webp', i[1]), i[2], i[3], i[4], i[5]); });
      return { dur: 14, still: 9, reset: function (g) { p.show('fon0', g && 'fade'); }, ev: q.map(function (c, i) { return [.3 + i * .35, function () { c.on(); }]; }).concat([[4, function () { p.tap(600, 844); }], [4.6, function () { p.show('fon1'); p.lift(28, 932, 604, 142, { z: 70, r: '18px' }); }], [7, function () { p.show('fon2'); p.lift(146, 1106, 606, 350, { z: 80, r: '20px' }); }]]) };
    },
    brand: function (s) {
      var p = s.phone({ x: 0, y: 6, z: -110, ry: 12, par: 20 }), q = [['mo-poster', 170, -230, -130, 50, 16], ['hm-kit-cover', 196, 220, -200, 50, -12], ['mo-giftcard', 196, 220, 176, 60, -12], ['hm-review-stand', 140, -230, 170, 50, 12]].map(function (i) { return s.card(pic('/img/' + i[0] + '.webp', i[1]), i[2], i[3], i[4], i[5]); });
      return { dur: 16, still: 3, reset: function (g) { p.show('mhome', g && 'fade'); q.forEach(function (c) { c.on(); }); }, ev: [[1, function () { p.scroll(560); }], [7.6, function () { p.show('hhome', 'push'); }], [8.6, function () { p.scroll(410); }]] };
    },
    school: function (s) {
      var b = s.phone({ x: 176, y: -14, z: -170, ry: -20, par: -46 }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26 }), n = s.card(note('/img/hm-gbp.webp', L('Free trial class', 'Cours d’essai gratuit'), L('A parent just asked for a place', 'Un parent vient de demander une place')), 112, -204, 130, -8);
      return { dur: 13, still: 6, reset: function (g) { a.show('today', g && 'fade'); b.show('week', g && 'fade'); }, ev: [[.8, function () { a.lift(154, 850, 590, 520, { z: 80, ry: -6 }); }], [3.4, function () { n.on(); }], [4.2, function () { b.lift(32, 340, 712, 248, { z: 95, ry: 6 }); }], [8, function () { n.off(); a.down(); b.down(); }]] };
    },
    /* a trade without an app yet: the request form of its website, then the message that arrives (drawn, no real business) */
    trade: function (s, k) {
      var T = { food: [L('Book a table', 'Réserver une table'), ['Fri', 'Sat', 'Sun'], ['18:30', '19:30', '20:30'], L('4 guests', '4 personnes'), L('Hello, a table for 4, Friday at 19:30. Dara', 'Bonjour, une table pour 4, vendredi à 19:30. Dara'), L('Confirmed, see you Friday!', 'C’est noté, à vendredi !')],
        hotel: [L('Book a room', 'Réserver une chambre'), ['Fri', 'Sat', 'Sun'], [L('1 night', '1 nuit'), L('2 nights', '2 nuits'), L('3 nights', '3 nuits')], L('2 guests', '2 personnes'), L('Hello, a room for 2, from Friday, 2 nights. Emma', 'Bonjour, une chambre pour 2, dès vendredi, 2 nuits. Emma'), L('Yes, we have one. Breakfast included?', 'Oui, il en reste une. Avec petit déjeuner ?')],
        shop: [L('Ask for this item', 'Demander cet article'), ['S', 'M', 'L'], [L('White', 'Blanc'), L('Sand', 'Sable'), L('Navy', 'Marine')], L('Pick up in store', 'Retrait en boutique'), L('Hello, the linen shirt in S, sand. Is it in store? Lina', 'Bonjour, la chemise en lin, S, sable. Elle est en boutique ? Lina'), L('Yes! I keep it for you until Sunday.', 'Oui ! Je la garde jusqu’à dimanche.')],
        clinic: [L('Ask for a time', 'Demander un créneau'), ['Fri', 'Sat', 'Mon'], ['09:00', '10:30', '15:00'], L('First visit', 'Première visite'), L('Hello, a first visit, Friday at 10:30. Lucas', 'Bonjour, une première visite, vendredi à 10:30. Lucas'), L('Confirmed. Please come 10 minutes early.', 'C’est noté. Venez 10 minutes avant.')] }[k || 'food'];
      var fr = { Fri: 'Ven', Sat: 'Sam', Sun: 'Dim', Mon: 'Lun' }, o = function (a) { return '<div class="o">' + a.map(function (x) { return '<span>' + (FR && fr[x] || x) + '</span>'; }).join('') + '</div>'; };
      var form = '<div class="p3-q"><div class="im"></div><h5>' + T[0] + '</h5><p>' + L('Your website, your name', 'Votre site, votre nom') + '</p>' + o(T[1]) + o(T[2]) + '<div class="w">' + T[3] + '</div><div class="go">' + L('Send', 'Envoyer') + '</div></div>';
      var chat = '<div class="p3-q ch"><header>' + L('Your messages', 'Vos messages') + '<small>WhatsApp · Telegram</small></header><div class="m">' + T[4] + '</div><div class="m me">' + T[5] + '</div></div>';
      var b = s.phone({ x: 176, y: -14, z: -150, ry: -20, par: -46 }), a = s.phone({ x: -160, y: 14, z: 30, ry: 15, par: 26 }), f, c, n = s.card(note('/img/logo-atelier-penh-512.png', L('New request', 'Nouvelle demande'), T[4]), 116, -170, 130, -8);
      function pick(g, i) { f.querySelectorAll('.o')[g].children[i].classList.add('k'); }
      return { dur: 12, still: 8, reset: function (g) { f = a.show('form', g && 'fade', form); c = b.show('chat', g && 'fade', chat); }, ev: [[.7, function () { pick(0, 0); }], [1.5, function () { pick(1, 1); }], [2.4, function () { a.tap(390, 1340); }], [3.2, function () { n.on(); }], [5.6, function () { n.off(); }], [5.9, function () { c.querySelectorAll('.m')[0].classList.add('on'); }], [7.4, function () { c.querySelectorAll('.m')[1].classList.add('on'); }]] };
    }
  };

  /* screens to fetch as soon as a stage is built, so that none shows up blank */
  var PRE = { booking: 's2 s4 s8 scal smonth', booking1: 's2 s4 s8', lock: 'bcard b5', bbook: 'b5 b8', back: 'wal4', remind: 'wal4 s4 s8', on: 'fon1 fon2', onbook: 's4 s8', onbig: 'fon1 fon2 s4 s8 scal', backbig: 'wal4 s4 s8', google: 'site', owner: 'stoday', suite: 's2 s4 s8', site: 'mbook', works: 'mbook', social: 'fon1 fon2', brand: 'hhome' };

  /* ---------- the engine ---------- */
  var P = {}, last = 0, raf = 0, big = null; /* big: the phone that has taken the page, the others wait */
  if (fine) { addEventListener('pointermove', function (e) { P.x = e.clientX; P.y = e.clientY; }, { passive: true }); document.documentElement.addEventListener('pointerleave', function () { P.x = null; }); }
  function loop(t) { raf = 0; var dt = Math.min(.034, (t - (last || t)) / 1000); last = t; if (big) big.stage.step(dt); else live.forEach(function (s) { s.step(dt); }); go(); }
  function go() { if (!raf && (big || live.length) && !document.hidden) raf = requestAnimationFrame(loop); else if (!live.length) last = 0; }
  document.addEventListener('visibilitychange', function () { last = 0; go(); });
  var see = new IntersectionObserver(function (es) { es.forEach(function (e) { var s = e.target._p3, i = live.indexOf(s); if (e.isIntersecting && i < 0) live.push(s); if (!e.isIntersecting && i > -1) live.splice(i, 1); }); go(); }, { rootMargin: '-6% 0px' });
  var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; near.unobserve(e.target); e.target._p3 = new Stage(e.target); if (!calm) see.observe(e.target); }); }, { rootMargin: '500px 0px' });
  [].forEach.call(document.querySelectorAll('.p3[data-p3]'), function (b) { near.observe(b); });

  /* ---------- the offers of the home: the phone under the pointer grows, takes the page and plays its offer (Vincent, 23 Dec) ----------
     Opens after .38 s of a pointer that stays on the phone (never when it only crosses, never on a scroll), on a click, a tap, or the button.
     Closes with Escape, the cross, a click on the ground, a scroll, a swipe, or when the pointer goes to the edge of the page. The words are those of the card. */
  var BIG = { booking1: ['booking', '#132A28', '#fff', '#EE8A33'], on: ['onbig', '#A8461A', '#fff', '#FFD9B0'], back: ['backbig', '#EE8A33', '#14211f', '#14211f'] }, mute = false, offers = [];
  function esc(e) { if (big && e.key === 'Escape') { e.preventDefault(); shut(); } else if (big && e.key === 'Tab') { var f = big.el.querySelectorAll('a,button'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
  function open(o, from) {
    var was = big, c = BIG[o.k], w = document.createElement('div'), h = o.li.querySelector('h3'), a = o.li.querySelector('a.more'), ps = o.li.querySelectorAll(':scope>p'), i = 0;
    if (was && was.o === o) return; clearTimeout(o.tm); o.tm = 0;
    function put(tag, cls, txt, par) { var e = document.createElement(tag); e.className = cls; e.textContent = txt; e.style.setProperty('--i', i++); (par || tx).appendChild(e); return e; }
    w.className = 'pb'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', h.textContent); w.style.cssText = '--c:' + c[1] + ';--t:' + c[2] + ';--a:' + c[3];
    var inn = document.createElement('div'); inn.className = 'pb-in'; w.appendChild(inn);
    var tx = document.createElement('div'); tx.className = 'pb-tx'; inn.appendChild(tx);
    put('span', 'pb-s', o.li.querySelector(':scope>span').textContent); put('strong', 'pb-h', h.textContent); put('p', 'pb-p', ps[0].textContent); put('p', 'pb-d', ps[1].textContent);
    var go1 = put('a', 'pb-a', a.textContent); go1.href = a.getAttribute('href');
    var fly = document.createElement('div'); fly.className = 'pb-ph'; fly.innerHTML = '<div class="p3" data-p3="' + c[0] + '" aria-hidden="true"></div>'; inn.appendChild(fly);
    var nav = document.createElement('div'); nav.className = 'pb-n'; inn.appendChild(nav);
    offers.forEach(function (q) { var b = put('button', q === o ? 'on' : '', q.li.querySelector('h3').textContent, nav), t; b.type = 'button'; if (q === o) { b.setAttribute('aria-current', 'true'); return; } function g() { open(q, b.getBoundingClientRect()); } b.onclick = g; if (fine && !calm) { b.onpointermove = function () { if (!t) t = setTimeout(g, 280); }; b.onpointerleave = function () { clearTimeout(t); t = 0; }; } });
    var x = document.createElement('button'); x.type = 'button'; x.className = 'pb-x'; x.setAttribute('aria-label', L('Close', 'Fermer')); x.onclick = shut; w.appendChild(x);
    document.body.appendChild(w); document.documentElement.classList.add('pb-open');
    var box = fly.firstChild, st = new Stage(box); st.big = true; box._p3 = st; st.sy = 0; if (!calm) st.draw();
    big = { el: w, stage: st, o: o, back: was ? was.back : document.activeElement, fly: fly };
    var f = from || o.box.getBoundingClientRect(), t = box.getBoundingClientRect(), cx = f.left + f.width / 2, cy = f.top + f.height / 2, k = from ? .25 : f.width / 460 / st.sc / 1.03, px0 = t.left + t.width / 2 - 163 * st.sc, py0 = t.top + t.height / 2 + 14 * st.sc;
    big.from = 'translate(' + (cx - px0) + 'px,' + (cy - py0) + 'px) scale(' + k + ')'; fly.style.transformOrigin = (px0 - t.left) + 'px ' + (py0 - t.top) + 'px'; big.at = cx + 'px ' + cy + 'px';
    if (!calm && w.animate) {
      w.animate([{ clipPath: 'circle(' + (from ? 0 : f.width * .3) + 'px at ' + big.at + ')' }, { clipPath: 'circle(150vmax at ' + big.at + ')' }], { duration: 950, easing: 'cubic-bezier(.6,0,.15,1)' });
      fly.animate([{ transform: big.from }, { transform: 'none' }], { duration: 1050, easing: 'cubic-bezier(.3,1.25,.4,1)' });
    }
    o.box.style.visibility = 'hidden'; if (was) { was.o.box.style.visibility = ''; setTimeout(function () { was.el.remove(); }, calm ? 0 : 900); }
    w.tabIndex = -1; w.focus({ preventScroll: true }); last = 0; go();
    /* ways out */
    w.addEventListener('click', function (e) { if (!e.target.closest('a,button,.pb-tx,.p3-st')) shut(); });
    w.addEventListener('wheel', shut, { passive: true });
    var y0 = null, seen = false, edge = 0; w.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); w.addEventListener('touchmove', function (e) { if (y0 != null && Math.abs(e.touches[0].clientY - y0) > 70) { y0 = null; shut(); } }, { passive: true });
    if (fine) w.addEventListener('pointermove', function (e) { var r = inn.getBoundingClientRect(), pad = parseFloat(getComputedStyle(inn).paddingLeft), inside = e.clientX > r.left + pad * .5 && e.clientX < r.right - pad * .5 && e.clientY > 24 && e.clientY < innerHeight - 14 || !!e.target.closest('button'); if (inside) { seen = true; clearTimeout(edge); edge = 0; } else if (seen && !edge) edge = setTimeout(function () { if (big && big.el === w) shut(); }, 450); });
  }
  function shut() {
    if (!big) return; var b = big, end = function () { b.el.remove(); b.o.box.style.visibility = ''; }; big = null; mute = true; document.documentElement.classList.remove('pb-open'); b.el.style.pointerEvents = 'none';
    if (b.back && b.back.focus) b.back.focus({ preventScroll: true }); last = 0; go();
    if (calm || !b.el.animate) return end();
    var f = b.o.box.getBoundingClientRect(), at = f.left + f.width / 2 + 'px ' + (f.top + f.height / 2) + 'px'; b.el.classList.add('bye');
    b.el.animate([{ clipPath: 'circle(150vmax at ' + at + ')' }, { clipPath: 'circle(0px at ' + at + ')' }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).onfinish = end; setTimeout(end, 700);
  }
  [].forEach.call(document.querySelectorAll('.ofr3>li>.p3'), function (box) {
    var k = box.getAttribute('data-p3'), li = box.parentNode, o = { k: k, li: li, box: box, tm: 0 }, b; if (!BIG[k]) return; offers.push(o); li.classList.add('p3-go');
    b = document.createElement('button'); b.type = 'button'; b.className = 'p3-xp'; b.setAttribute('aria-label', li.querySelector('h3').textContent + ' · ' + L('see it big', 'voir en grand')); b.setAttribute('aria-haspopup', 'dialog'); li.insertBefore(b, box.nextSibling);
    b.onclick = function () { open(o); }; box.addEventListener('click', function () { open(o); });
    if (!fine || calm) return;
    function stop() { clearTimeout(o.tm); o.tm = 0; li.classList.remove('arm'); }
    box.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || mute || big || o.tm) return; li.classList.add('arm'); o.tm = setTimeout(function () { stop(); open(o); }, 380); });
    box.addEventListener('pointerleave', stop); addEventListener('scroll', stop, { passive: true });
  });
  if (offers.length) { document.addEventListener('keydown', esc); document.documentElement.addEventListener('pointerleave', function () { if (big && fine) shut(); }); addEventListener('pointermove', function (e) { if (mute && !big && !(e.target.closest && e.target.closest('.ofr3>li>.p3'))) mute = false; }, { passive: true }); }

  /* every other screen shown flat in the page: leans to the pointer, or a little with the scroll on a phone */
  if (calm) return;
  var flat = [].slice.call(document.querySelectorAll('.ft-s,.cs-gal img,.cs-gal video,.apd-g video,.cc a .frame'));
  flat.forEach(function (e) { e.classList.add('p3-t'); if (!fine) return; var h = e.closest('li,figure,a') || e;
    h.addEventListener('pointermove', function (v) { var r = h.getBoundingClientRect(); e.classList.add('go'); e.style.setProperty('--ty', ((v.clientX - r.left) / r.width - .5) * 22 + 'deg'); e.style.setProperty('--tx', (.5 - (v.clientY - r.top) / r.height) * 14 + 'deg'); e.style.setProperty('--ts', 1.04); });
    h.addEventListener('pointerleave', function () { e.classList.remove('go'); e.style.setProperty('--tx', '0deg'); e.style.setProperty('--ty', '0deg'); e.style.setProperty('--ts', 1); }); });
  if (!fine && flat.length) { var vis = [], tk = 0, lean = function () { tk = 0; vis.forEach(function (e) { var r = e.getBoundingClientRect(); e.style.setProperty('--tx', clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -.6, .6) * -16 + 'deg'); e.style.setProperty('--ty', clamp((r.left + r.width / 2 - innerWidth / 2) / innerWidth, -.8, .8) * 14 + 'deg'); }); };
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var i = vis.indexOf(e.target); if (e.isIntersecting) { if (i < 0) vis.push(e.target); } else if (i > -1) vis.splice(i, 1); }); }); flat.forEach(function (e) { io.observe(e); });
    addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(lean); }, { passive: true, capture: true }); }
})();
