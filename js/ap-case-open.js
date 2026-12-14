/* Atelier Penh · a case study opens on the map: the camera comes down on Phnom Penh, the client's pin drops on its spot,
   then the page opens through a circle from the pin. Once per visit and per case. Skipped by a click, a key, the wheel, a touch. */
(function () {
  'use strict';
  var html = document.documentElement;
  function end() { html.classList.remove('copen', 'copen-out'); var o = document.getElementById('apCase'); if (o) o.remove(); }
  try {
    if (!html.classList.contains('copen')) return;
    var L = window.AP_CLIENTS, xy = window.AP_XY, path = location.pathname.replace(/\.html$/, '').replace(/\/$/, ''), FR = /^fr/i.test(html.lang || ''), idx = -1, FREEZE = /[?&]czfreeze/.test(location.search);
    if (L) L.forEach(function (c, i) { if (c.url === path || c.urlFr === path) idx = i; });
    if (idx < 0 || !window.APMap3D || !xy) return end();
    var build = function () {
      var ov = document.createElement('div'); ov.id = 'apCase'; ov.setAttribute('aria-hidden', 'true');
      var box = document.createElement('div'); box.className = 'hxm apc-map'; ov.appendChild(box);
      var skip = document.createElement('button'); skip.type = 'button'; skip.id = 'apCaseSkip'; skip.textContent = FR ? 'Passer' : 'Skip'; ov.appendChild(skip);
      document.body.insertBefore(ov, document.body.firstChild);
      var items = L.map(function (c, i) { var p = xy(c), chip = document.createElement('div'); chip.className = 'hxm-chip' + (i === idx ? '' : ' mute'); var b = document.createElement('b'); b.textContent = c.name; chip.appendChild(b);
        if (c.rating) { var s = document.createElement('i'); s.textContent = '★ ' + (FR ? String(c.rating).replace('.', ',') : c.rating) + (c.reviews ? ' · ' + c.reviews + (FR ? ' avis' : ' reviews') : ''); chip.appendChild(s); } box.appendChild(chip); return { c: c, px: p[0], py: p[1], chip: chip }; });
      var gl = null, opening = false, done = false, t0 = 0, ox = 0, oy = 0;
      function finish() { if (done) return; done = true; try { sessionStorage.setItem('apCase:' + path, '1'); } catch (e) {} ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.removeEventListener(ev, onAny, true); }); if (gl && gl.dispose) gl.dispose(); end(); }
      function step(now) { var u = Math.min(1, (now - t0) / 950), e = u * u * u * (u * (6 * u - 15) + 10), far = Math.hypot(Math.max(ox, innerWidth - ox), Math.max(oy, innerHeight - oy)) + 60, R = 4 + far * Math.pow(e, 1.35), m = 'radial-gradient(circle at ' + ox + 'px ' + oy + 'px, transparent ' + R + 'px, #000 ' + (R + 2) + 'px)';
        ov.style.webkitMaskImage = m; ov.style.maskImage = m; if (u >= 1) finish(); else requestAnimationFrame(step); }
      function open(px, py) { if (opening || FREEZE) return; opening = true; ox = px == null ? innerWidth / 2 : px; oy = py == null ? innerHeight * .45 : py; html.classList.add('copen-out'); t0 = performance.now(); requestAnimationFrame(step); }
      function onAny(e) { if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return; open(); }
      ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.addEventListener(ev, onAny, { capture: true, passive: true }); }); ov.addEventListener('click', function () { open(); });
      gl = window.APMap3D.create({ box: box, svg: null, items: items, cine: { focus: idx, dur: 2.3 }, onDone: open }); box.classList.add('is-3d');
      setTimeout(function () { open(); }, 6500);
    };
    if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
  } catch (e) { end(); }
})();
