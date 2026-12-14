/* Atelier Penh · the clients on the map of Phnom Penh (home hero).
   RULE: every new client gets a pin here. Add ONE line to the list below, then bump ?v= on the script tag.
   lat / lng: right-click the place in Google Maps and copy the two numbers. rating / reviews: from the Google profile. */
window.AP_CLIENTS = [
  { name: 'Han Mei Centre',   lat: 11.5850, lng: 104.9130, rating: 4.4, reviews: 38 },
  { name: 'Moana Beauty Spa', lat: 11.5518, lng: 104.9292, rating: 4.9, reviews: 95 }
];
(function () {
  'use strict';
  try {
    var box = document.querySelector('.hxm'), svg = box && box.querySelector('svg'), L = window.AP_CLIENTS; if (!svg || !L || !L.length) return;
    var NS = 'http://www.w3.org/2000/svg', FR = /^fr/i.test(document.documentElement.lang || ''), W = 640, H = 512;
    /* the rivers meet at (520, 215) on the drawing = 11.5625 N, 104.9400 E; 1 km = 50 units */
    function xy(c) { return [520 + (c.lng - 104.94) * 107 * 50, 215 - (c.lat - 11.5625) * 110.6 * 50]; }
    [].slice.call(svg.querySelectorAll('#hxa,#hxb')).forEach(function (g) { g.remove(); });
    [].slice.call(box.querySelectorAll('.hxm-chip')).forEach(function (c) { c.remove(); });
    function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
    L.slice().sort(function (a, b) { return b.lat - a.lat; }).forEach(function (c, i) {
      var p = xy(c), x = Math.max(60, Math.min(W - 60, p[0])), y = Math.max(86, Math.min(H - 70, p[1])), d = .5 + i * .9, g = el('g', {});
      var ring = el('circle', { 'class': 'hxm-ring', cx: x, cy: y, r: 30, pathLength: 100 }); ring.style.animationDelay = (d + .4) + 's'; g.appendChild(ring);
      g.appendChild(el('ellipse', { cx: x, cy: y, rx: 13, ry: 4.5, fill: 'rgba(0,0,0,.45)' }));
      var use = el('use', { 'class': 'hxm-pin', href: '#hxp', x: x - 19 + 16.3, y: y - 60, width: 38, height: 60, fill: '#EE8A33' }); use.style.animationDelay = d + 's'; g.appendChild(use);
      svg.appendChild(g);
      var chip = document.createElement('div'); chip.className = 'hxm-chip'; chip.style.left = (x / W * 100).toFixed(1) + '%'; chip.style.top = ((y + 16) / H * 100).toFixed(1) + '%'; chip.style.animationDelay = (d + .7) + 's';
      var b = document.createElement('b'); b.textContent = c.name; chip.appendChild(b);
      if (c.rating) { var s = document.createElement('i'); s.textContent = '★ ' + (FR ? String(c.rating).replace('.', ',') : c.rating) + (c.reviews ? ' · ' + c.reviews + (FR ? ' avis' : ' reviews') : ''); chip.appendChild(s); }
      box.appendChild(chip);
    });
  } catch (e) {}
})();
