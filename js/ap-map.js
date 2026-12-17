/* Atelier Penh · the clients on the map of Phnom Penh (home hero).
   RULE: every new client gets a pin here. Add ONE line to the list below, then bump ?v= on the script tag.
   lat / lng: right-click the place in Google Maps and copy the two numbers. rating / reviews: from the Google profile.
   url / urlFr (optional): the page a click on the pin opens. */
window.AP_CLIENTS = [
  { name: 'Han Mei Centre',   lat: 11.5763, lng: 104.9052, rating: 4.4, reviews: 38, win: 'Better rating', winFr: 'Mieux notée', url: '/case-study-han-mei', urlFr: '/etude-de-cas-han-mei', logo: '/img/pp/logo-han-mei.webp?v=2' },
  { name: 'Moana Beauty Spa', lat: 11.5525, lng: 104.9309, rating: 4.9, reviews: 97, win: 'More bookings', winFr: 'Plus de réservations', url: '/case-study-moana',   urlFr: '/etude-de-cas-moana', logo: '/img/pp/logo-moana.webp?v=2' },
  /* wip: signed, work not finished yet (Vincent, 17 Dec 2026). The pin shows "Work in progress" and a loading bar, no figures, no case.
     When the work is live, remove wip and add rating, reviews, win and the case pages. */
  { name: 'AEMC',                 lat: 11.5593, lng: 104.9264, wip: true, logo: '/img/pp/logo-aemc.webp?v=1' },                 /* Advance European Medicare Center, 3 Street 240 */
  { name: 'Pharmacie de la Gare', lat: 11.5723, lng: 104.9180, wip: true, logo: '/img/pp/logo-pharmacie-de-la-gare.webp?v=1' }, /* main branch, 124 Monivong Blvd */
  { name: 'Jiu Hu Weng',          lat: 11.5748, lng: 104.9098, wip: true, logo: '/img/pp/logo-jiu-hu-weng.webp?v=1' }           /* 九壶翁, Chinese herbal body care, S-03 One Park (11.5761, 104.9057). One Park is 60 m from Han Mei: the pin sits 450 m east so both logos show */
];
window.AP_WIP = { en: 'Work in progress', fr: 'Travail en cours' };
/* the studio itself: on the map too */
window.AP_HOME = { name: 'Atelier Penh', lat: 11.5526, lng: 104.9308, note: 'The studio · Street 312', noteFr: 'L’atelier · rue 312' };
/* where a client sits on the drawing (640 × 512): the rivers meet at (520, 215) = 11.5625 N, 104.9400 E; 1 km = 50 units */
window.AP_XY = function (c) { return [520 + (c.lng - 104.94) * 107 * 50, 215 - (c.lat - 11.5625) * 110.6 * 50]; };
(function () {
  'use strict';
  try {
    var box = document.querySelector('.hxm'), svg = box && box.querySelector('svg'), L = window.AP_CLIENTS; if (!svg || !L || !L.length) return;
    var NS = 'http://www.w3.org/2000/svg', FR = /^fr/i.test(document.documentElement.lang || ''), W = 640, H = 512;
    var xy = window.AP_XY;
    [].slice.call(svg.querySelectorAll('#hxa,#hxb')).forEach(function (g) { g.remove(); });
    [].slice.call(box.querySelectorAll('.hxm-chip')).forEach(function (c) { c.remove(); });
    var items = [];
    function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
    L.slice().sort(function (a, b) { return b.lat - a.lat; }).forEach(function (c, i) {
      var p = xy(c), x = Math.max(60, Math.min(W - 60, p[0])), y = Math.max(86, Math.min(H - 70, p[1])), d = .5 + i * .9, g = el('g', {});
      var ring = el('circle', { 'class': 'hxm-ring', cx: x, cy: y, r: 30, pathLength: 100 }); ring.style.animationDelay = (d + .4) + 's'; g.appendChild(ring);
      g.appendChild(el('ellipse', { cx: x, cy: y, rx: 13, ry: 4.5, fill: 'rgba(0,0,0,.45)' }));
      var use = el('use', { 'class': 'hxm-pin', href: '#hxp', x: x - 19 + 16.3, y: y - 60, width: 38, height: 60, fill: '#EE8A33' }); use.style.animationDelay = d + 's'; g.appendChild(use);
      svg.appendChild(g);
      var chip = document.createElement('div'); chip.className = 'hxm-chip'; chip.style.left = (x / W * 100).toFixed(1) + '%'; chip.style.top = ((y + 16) / H * 100).toFixed(1) + '%'; chip.style.animationDelay = (d + .7) + 's';
      var b = document.createElement('b'); b.textContent = c.name; chip.appendChild(b);
      if (c.wip) { var w = document.createElement('i'); w.className = 'wip'; w.textContent = FR ? window.AP_WIP.fr : window.AP_WIP.en; chip.appendChild(w); var bar = document.createElement('u'); bar.className = 'ap-load'; bar.appendChild(document.createElement('s')); chip.appendChild(bar); }
      else if (c.rating) { var s = document.createElement('i'); s.textContent = '★ ' + (FR ? String(c.rating).replace('.', ',') : c.rating) + (c.reviews ? ' · ' + c.reviews + (FR ? ' avis' : ' reviews') : ''); chip.appendChild(s); }
      box.appendChild(chip); items.push({ c: c, px: p[0], py: p[1], chip: chip });
    });
    /* alive in 3D when WebGL is there; the drawing above stays as the fallback */
    var MAP = window.AP_MAP = { box: box, svg: svg, items: items }, busy = 0;
    function has3d() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
    function load(src, ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; document.head.appendChild(s); }
    function boot() { if (busy) return; if (document.documentElement.classList.contains('intro')) { setTimeout(boot, 400); return; } busy = 1;
      var next = function () { load('/js/ap-map3d.js?v=2', function () { try { MAP.gl = window.APMap3D.create(MAP); box.classList.add('is-3d'); } catch (e) { box.classList.remove('is-3d'); var g = box.querySelector('.hxm-gl'); if (g) g.remove(); try { console.warn('map3d', e && e.message, e && e.stack); } catch (_) {} } }); };
      if (window.THREE) next(); else load('/js/three.min.js?v=1', next); }
    if (!/[?&]map2d/.test(location.search) && !matchMedia('(prefers-reduced-motion: reduce)').matches && has3d()) { if (document.readyState === 'complete') setTimeout(boot, 60); else addEventListener('load', function () { setTimeout(boot, 60); }); }
  } catch (e) {}
})();
