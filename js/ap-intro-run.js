/* Atelier Penh · plays the 3D intro once, then opens the screen through the pin.
   About five seconds in all (15 Dec 2026, 11 h 28, Vincent: longer than the three-second cut, and the P goes back into the logo at the end):
   the pin lands, five stars, the streets light up, the camera rises, the P returns into the logo, the line "Get found. Get booked." holds, then the page opens through the P. */
(function () {
  'use strict';
  var html0 = document.documentElement;
  try {
  var html = document.documentElement, ov = document.getElementById('apIntro'), ring = document.getElementById('apIntroRing'), skipB = document.getElementById('apIntroSkip');
  var A = window.APIntro3D; if (!A) throw new Error('no intro');
  var TRIAL = !!window.AP_TRIAL, kids = [document.getElementById('apIntroC'), document.getElementById('apIntroO')];
  A.fit(); window.addEventListener('resize', A.fit);
  var q = location.search.match(/[?&]introt=([\d.]+)/), FZ = q ? +q[1] : null;
  var t0 = performance.now(), PLAY = 4.8, OPEN = 1,   /* the film reaches its last picture at 3.9 s: the logo and the whole line then hold for 0.9 s (11 h 30: "avec la tagline") */
      opening = false, tOpen = 0, done = false, ox = 0, oy = 0, guard = 0;
  /* seconds since the start -> time on the film's own clock: the landing almost at speed, the rise of the city fast, then it settles */
  function clock(el) { return el < .3 ? 1.95 + el / .3 * .5 : el < 2.2 ? 2.45 + (el - .3) / 1.9 * 4 : Math.min(A.END, 6.45 + (el - 2.2) / 1.7 * (A.END - 6.45)); }
  function finish() {
    if (done) return; done = true; clearTimeout(guard);
    try { if (!TRIAL) sessionStorage.setItem('apIntro', '1'); } catch (e) {}
    html.classList.remove('intro', 'intro-out');
    if (TRIAL) { if (window.AP_TRIAL.onEnd) window.AP_TRIAL.onEnd(); return; }
    ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.removeEventListener(ev, onAny, true); }); window.removeEventListener('resize', A.fit);
    if (ov) ov.remove(); if (ring) ring.remove();
  }
  function open(now) { if (opening) return; opening = true; tOpen = now; var p = A.pinXY(); ox = isFinite(p[0]) ? Math.max(0, Math.min(innerWidth, p[0])) : innerWidth / 2; oy = isFinite(p[1]) ? Math.max(0, Math.min(innerHeight, p[1])) : innerHeight * .45; html.classList.add('intro-out'); }
  function skip() { if (opening || done || FZ != null) return; var now = performance.now(); t0 = now - PLAY * 1000; try { A.frame(clock(PLAY)); } catch (e) {} open(now); }
  function onAny(e) { if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return; skip(); }
  ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.addEventListener(ev, onAny, { capture: true, passive: true }); });
  ov.addEventListener('click', function (e) { if (e.target !== skipB) skip(); }); if (skipB) skipB.addEventListener('click', skip);
  function loop(now) {
    if (done) return;
    var el = (now - t0) / 1000, t = FZ != null ? FZ : clock(el);
    if (!opening && FZ == null && el >= PLAY) open(now);
    try { A.frame(Math.min(t, A.DUR)); } catch (e) { finish(); return; }
    if (opening) {
      var u = Math.min(1, (now - tOpen) / 1000 / OPEN), e = u * u * u * (u * (6 * u - 15) + 10);
      var far = Math.hypot(Math.max(ox, innerWidth - ox), Math.max(oy, innerHeight - oy)) + 60, R = 4 + far * Math.pow(e, 1.35);
      var m = 'radial-gradient(circle at ' + ox + 'px ' + oy + 'px, transparent ' + R + 'px, #000 ' + (R + 2) + 'px)'; ov.style.webkitMaskImage = m; ov.style.maskImage = m;
      kids.forEach(function (k) { k.style.transformOrigin = ox + 'px ' + oy + 'px'; k.style.transform = 'scale(' + (1 + 1.3 * e) + ')'; });
      if (ring) { var d = R * 2 + 8; ring.style.width = ring.style.height = d + 'px'; ring.style.transform = 'translate(' + (ox - d / 2) + 'px,' + (oy - d / 2) + 'px)'; ring.style.opacity = String(Math.min(1, u * 8) * (1 - e * e)); }
      if (u >= 1) { finish(); return; }
    }
    requestAnimationFrame(loop);
  }
  function start() {
    done = false; opening = false; t0 = performance.now(); html.classList.remove('intro-out'); html.classList.add('intro');
    ov.style.webkitMaskImage = ov.style.maskImage = ''; kids.forEach(function (k) { k.style.transform = ''; }); if (ring) ring.style.opacity = '0';
    A.fit(); if (FZ == null) guard = setTimeout(finish, 9000); window.APIntroOn = 1; requestAnimationFrame(loop);
  }
  window.APIntroReplay = start; if (!html.classList.contains('intro') && !TRIAL) throw new Error('intro called off'); start();
  } catch (e) { html0.classList.remove('intro', 'intro-out'); var o = document.getElementById('apIntro'), g = document.getElementById('apIntroRing'); if (o) o.remove(); if (g) g.remove(); }
})();
