/* Atelier Penh · the virtuous circle. Scroll lights the ring step by step; each step plays a small scene;
   the circle closes, glows, and the P lands in the middle. Reads the steps from the <ol> (any language). */
(function () {
  'use strict';
  try {
    var sec = document.querySelector('section.chain'); if (!sec) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ol = sec.querySelector('ol'), proof = sec.querySelector('.proof'), lede = sec.querySelector('.lede'); if (!ol || !lede) return;
    var items = [].slice.call(ol.children).map(function (li) { var s = li.querySelector('small'); return { n: s ? s.textContent : '', t: li.querySelector('b').textContent, d: li.querySelector('span').textContent }; });
    var N = items.length; if (N !== 7) return;
    var NS = 'http://www.w3.org/2000/svg', cl = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, lp = function (a, b, t) { return a + (b - a) * t; }, eo = function (t) { return 1 - Math.pow(1 - t, 3); }, eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var PIN = 'M0,-45 A24,24 0 1 1 18.5,-21.64 L18.5,-14 L2.6,6 L0,-9 Z M15.8,-45 a8.2,8.2 0 1 0 16.4,0 a8.2,8.2 0 1 0 -16.4,0 Z';
    function STAR(cx, cy, r) { var d = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .47 : r; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'Z'; }
    var R = 200, C = 260, i, k;
    function pt(f, r) { var a = -Math.PI / 2 + f * Math.PI * 2; return [C + (r || R) * Math.cos(a), C + (r || R) * Math.sin(a)]; }

    /* ---------- markup ---------- */
    var box = document.createElement('div'); box.className = 'cz';
    var nodesSvg = '', numSvg = '';
    for (i = 0; i < N; i++) { var p = pt(i / N); nodesSvg += '<g class="cz-n" data-i="' + i + '"><circle class="cz-nh" cx="' + p[0] + '" cy="' + p[1] + '" r="26"/><circle class="cz-nc" cx="' + p[0] + '" cy="' + p[1] + '" r="15"/><text x="' + p[0] + '" y="' + (p[1] + 4.5) + '">' + (i + 1) + '</text></g>'; }
    box.innerHTML = '<div class="cz-st"><div class="cz-cap"><span class="cz-k" aria-hidden="true"></span><b class="cz-t" aria-hidden="true"></b><span class="cz-d" aria-hidden="true"></span><a class="btn solid cz-cta"></a></div>' +
      '<div class="cz-wheel"><svg viewBox="0 0 520 520" aria-hidden="true"><defs><symbol id="czp" viewBox="0 -69 48 75"><path fill-rule="evenodd" d="' + PIN + '"/></symbol></defs>' +
      '<circle class="cz-base" cx="260" cy="260" r="200"/><circle class="cz-arc" cx="260" cy="260" r="200" pathLength="100"/><circle class="cz-spark" cx="260" cy="60" r="7"/>' + nodesSvg + '</svg>' +
      '<div class="cz-core"></div><svg class="cz-pin" viewBox="0 0 520 520" aria-hidden="true"><circle class="cz-r1" cx="260" cy="300" r="90"/><circle class="cz-r2" cx="260" cy="300" r="90"/><use class="cz-p" href="#czp" x="205" y="195" width="110" height="172"/></svg></div></div>';
    lede.parentNode.insertBefore(box, ol); ol.classList.add('cz-ol'); sec.classList.add('cz-on');
    var core = box.querySelector('.cz-core'), arc = box.querySelector('.cz-arc'), spark = box.querySelector('.cz-spark'), wheel = box.querySelector('.cz-wheel'), st = box.querySelector('.cz-st');
    var FR = /^fr/i.test(document.documentElement.lang || ''), cta = box.querySelector('.cz-cta'), heroBtn = document.querySelector('.hx .cta .btn.solid'); cta.href = heroBtn ? heroBtn.getAttribute('href') : (FR ? '/demarrer-un-projet' : '/start-a-project'); cta.textContent = FR ? 'Mettez votre commerce sur la carte' : 'Pin your business on the map';
    var capK = box.querySelector('.cz-k'), capT = box.querySelector('.cz-t'), capD = box.querySelector('.cz-d'), cap = box.querySelector('.cz-cap'), pinS = box.querySelector('.cz-pin'), nodes = [].slice.call(box.querySelectorAll('.cz-n'));

    /* ---------- the seven little scenes (language free) ---------- */
    var V = [];
    function mk(html) { var d = document.createElement('div'); d.className = 'cz-v'; d.innerHTML = html; core.appendChild(d); return d; }
    // 1 · listing and reviews: stars fill up to five, reviews count up
    (function () { var s = ''; for (var j = 0; j < 5; j++) s += '<path class="s" d="' + STAR(30 + j * 40, 30, 17) + '"/>'; var d = mk('<svg viewBox="0 0 220 60" class="v1s">' + s + '</svg><div class="v1n"><b>3.0</b><i>★</i></div>'); var st5 = [].slice.call(d.querySelectorAll('.s')), nb = d.querySelector('b');
      V.push(function (u) { var lit = lp(3, 5.001, eio(cl(u * 1.25, 0, 1))); st5.forEach(function (e, j) { var f = cl(lit - j, 0, 1); e.style.fillOpacity = f; e.style.transform = 'scale(' + (1 + .25 * Math.sin(Math.PI * f)) + ')'; }); nb.textContent = Math.min(5, lit).toFixed(1); }); })();
    // 2 · ranking: our bar climbs from last to first
    (function () { var h = ''; for (var j = 0; j < 6; j++) h += '<i class="r" style="width:' + (88 - j * 7) + '%"></i>'; var d = mk('<div class="v2">' + h + '</div>'), rows = [].slice.call(d.querySelectorAll('.r')), HH = 9.6;
      rows[5].className += ' me';
      V.push(function (u) { var o = 5 * (1 - eio(u)); rows.forEach(function (e, j) { var slot; if (j === 5) slot = o; else slot = j + cl(j + 1 - o, 0, 1); e.style.transform = 'translateY(' + slot * HH + 'cqw)'; }); }); })();
    // 3 · AI answer: a question, typing dots, then our name with a pin
    (function () { var d = mk('<div class="v3"><i class="q"><u></u><u></u></i><i class="dots"><u></u><u></u><u></u></i><i class="a"><svg viewBox="0 -69 48 75"><use href="#czp" x="0" y="-69" width="48" height="75"/></svg><span><b></b><s></s></span></i></div>'), q = d.querySelector('.q'), dots = d.querySelector('.dots'), a = d.querySelector('.a');
      V.push(function (u) { q.style.opacity = eo(cl(u / .2, 0, 1)); q.style.transform = 'translateY(' + (1 - eo(cl(u / .2, 0, 1))) * 14 + 'px)'; var dd = cl((u - .25) / .1, 0, 1) * (1 - cl((u - .55) / .08, 0, 1)); dots.style.opacity = dd; var ua = eo(cl((u - .55) / .3, 0, 1)); a.style.opacity = ua; a.style.transform = 'translateY(' + (1 - ua) * 16 + 'px) scale(' + (.94 + .06 * ua) + ')'; }); })();
    // 4 · visits: the site's traffic bars rise
    (function () { var b = ''; for (var j = 0; j < 7; j++) b += '<i class="b" style="--h:' + (22 + j * 11) + '%"></i>'; var d = mk('<div class="v4"><div class="bar"><u></u><u></u><u></u></div><div class="bs">' + b + '</div></div>'), bars = [].slice.call(d.querySelectorAll('.b'));
      V.push(function (u) { bars.forEach(function (e, j) { e.style.transform = 'scaleY(' + eo(cl(u * 1.6 - j * .13, 0, 1)) + ')'; }); }); })();
    // 5 · bookings: the calendar fills
    (function () { var c = ''; for (var j = 0; j < 28; j++) c += '<i class="c"></i>'; var d = mk('<div class="v5">' + c + '</div>'), cells = [].slice.call(d.querySelectorAll('.c')), order = [3, 9, 15, 5, 11, 19, 1, 8, 22, 13, 25, 17, 6, 20, 10, 27, 4, 23, 14, 2, 18, 26, 12, 7, 21, 0, 16, 24];
      V.push(function (u) { cells.forEach(function (e) { e.classList.remove('on'); e.style.transform = ''; }); var n = Math.floor(eio(u) * 20.99); for (var j = 0; j < n; j++) cells[order[j]].classList.add('on'); if (n > 0 && n < 21) { var f = (eio(u) * 21) % 1; cells[order[n - 1]].style.transform = 'scale(' + (1 + .35 * Math.sin(Math.PI * cl(f * 1.6, 0, 1))) + ')'; } }); })();
    // 6 · customers: people walk in and come back
    (function () { var p = ''; for (var j = 0; j < 8; j++) p += '<i class="pp"></i>'; var d = mk('<div class="v6"><svg viewBox="0 -69 48 75" class="mid"><use href="#czp" x="0" y="-69" width="48" height="75"/></svg>' + p + '</div>'), pp = [].slice.call(d.querySelectorAll('.pp'));
      V.push(function (u) { pp.forEach(function (e, j) { var a = j / 8 * Math.PI * 2 - Math.PI / 2, t = cl(u * 1.5 - j * .1, 0, 1), rr = lp(46, 6, eio(t)), o = Math.sin(Math.PI * t) > .01 ? 1 : (t >= 1 ? 0 : .0); e.style.transform = 'translate(' + Math.cos(a) * rr + 'cqw,' + Math.sin(a) * rr + 'cqw)'; e.style.opacity = t <= 0 ? 0 : (t >= 1 ? 0 : 1); }); }); })();
    // 7 · revenue: the bars grow, ×3
    (function () { var b = ''; for (var j = 0; j < 7; j++) b += '<i class="b" style="--h:' + (14 + j * 12.5) + '%"></i>'; var d = mk('<div class="v7"><div class="bs">' + b + '</div><b>×3</b></div>'), bars = [].slice.call(d.querySelectorAll('.b')), x3 = d.querySelector('b');
      V.push(function (u) { bars.forEach(function (e, j) { e.style.transform = 'scaleY(' + eo(cl(u * 1.5 - j * .1, 0, 1)) + ')'; }); x3.style.opacity = eo(cl((u - .6) / .3, 0, 1)); x3.style.transform = 'scale(' + (.8 + .2 * eo(cl((u - .6) / .3, 0, 1))) + ')'; }); })();
    var layers = [].slice.call(core.children);
    layers[2].querySelector('b').textContent = (document.querySelector('.trust2 b') || {}).textContent || 'Moana Beauty Spa'; layers[2].querySelector('b').textContent = 'Moana Beauty Spa';

    /* ---------- scroll ---------- */
    var END = .84, cur = -1, pinOn = false, vh, top, span, g3 = null, l3 = 0;
    function measure() { vh = innerHeight; var hdr = document.querySelector('header'); box.style.setProperty('--hh', ((hdr ? hdr.offsetHeight : 72)) + 'px'); box.style.height = (N * (g3 ? .82 : .75) + 1.3) * vh + 'px'; top = box.getBoundingClientRect().top + scrollY; span = box.offsetHeight - st.offsetHeight; if (g3) g3.fit(); }
    function setCap(i) { cur = i; cap.classList.remove('in'); void cap.offsetWidth; capK.textContent = items[i].n + ' / 0' + N; capT.textContent = items[i].t; capD.textContent = items[i].d; cap.classList.add('in'); }
    var tick = 0;
    function frame() {
      tick = 0;
      var p = cl((scrollY - top) / span, 0, 1), f = cl(p / END, 0, 1), fs = f * N, idx = Math.min(N - 1, Math.floor(fs)), uf = cl((p - END) / (1 - END), 0, 1);
      arc.style.strokeDasharray = (f * 100) + ' 100'; var sp = pt(f); spark.setAttribute('cx', sp[0]); spark.setAttribute('cy', sp[1]); spark.style.opacity = f > 0 && f < 1 ? 1 : 0;
      nodes.forEach(function (n, j) { var lit = f * N >= j - 1e-6 && f > 0 || (j === 0 && p > 0); n.classList.toggle('lit', fs >= j && (j > 0 || p > .001)); n.classList.toggle('act', j === idx && uf === 0 && p > .001); });
      layers.forEach(function (L, j) { var on = j === idx && uf < .05 && p > .001, ul = cl(fs - j, 0, 1); L.style.opacity = on ? 1 : 0; if (on) V[j](ul); });
      var capI = g3 ? Math.min(N - 1, Math.floor(fs + .15)) : idx; if (g3) g3.update(fs, uf);
      if (p > .001 && capI !== cur && uf === 0) setCap(capI); if (uf > 0 && cur !== 99) { cur = 99; cap.classList.remove('in'); capK.textContent = ''; capT.textContent = proof ? proof.querySelector('b') ? proof.querySelector('b').textContent : '' : ''; capD.textContent = proof ? proof.textContent.replace(proof.querySelector('b') ? proof.querySelector('b').textContent : '', '').trim() : ''; void cap.offsetWidth; cap.classList.add('in'); }
      if (p <= .001) { cap.classList.remove('in'); cur = -1; }
      box.style.setProperty('--glow', eo(uf).toFixed(3)); box.classList.toggle('full', uf > .02); cap.classList.toggle('fin', uf > .55);
      var sc = lp(1.16, .9, eio(cl(uf * 1.4, 0, 1))); wheel.style.transform = 'scale(' + sc + ')';
      var on = uf > .38; if (on !== pinOn) { pinOn = on; pinS.classList.toggle('drop', on); }
    }
    function req() { if (!tick) tick = requestAnimationFrame(frame); }
    /* real-time 3D when WebGL is there; the flat wheel above stays as the fallback */
    function has3d() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
    function load(src, ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; document.head.appendChild(s); }
    function boot3d() {
      if (g3 || l3) return; if (document.documentElement.classList.contains('intro')) { setTimeout(boot3d, 500); return; } l3 = 1;
      var next = function () { load('/js/ap-cycle3d.js?v=1', function () { try { g3 = window.APCycle3D.create(st, wheel, N); box.classList.add('cz-3d'); cur = -1; measure(); frame(); } catch (e) { g3 = null; box.classList.remove('cz-3d'); var gl0 = st.querySelector('.cz-gl'); if (gl0) gl0.remove(); try { console.warn('cycle3d', e && e.message, e && e.stack); } catch (_) {} } }); };
      if (window.THREE) next(); else load('/js/three.min.js?v=1', next);
    }
    if (!/[?&]cz2d/.test(location.search) && has3d()) { if (document.readyState === 'complete') setTimeout(boot3d, 200); else addEventListener('load', function () { setTimeout(boot3d, 200); }); }
    measure(); frame(); addEventListener('scroll', req, { passive: true }); addEventListener('resize', function () { measure(); req(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); req(); });
    window.addEventListener('load', function () { measure(); req(); });
  } catch (e) { try { console.warn('cycle', e); } catch (_) {} }
})();
