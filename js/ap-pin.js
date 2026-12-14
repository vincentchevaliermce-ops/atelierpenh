/* Atelier Penh · "Le repère" in motion, on every page:
   the pin drops on each label, the P of the footer wordmark falls into place, cards lean to the pointer, the hero words drift away. */
(function () {
  try {
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pin-w'); e.target.classList.add('pin-in'); io.unobserve(e.target); } }); }, { threshold: .6 });
    [].slice.call(document.querySelectorAll('.label')).forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top > innerHeight * .9) { el.classList.add('pin-w'); io.observe(el); } });
    var fw = document.querySelector('.fwm'); if (fw) { fw.classList.add('pin-w'); new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { fw.classList.remove('pin-w'); fw.classList.add('pin-in'); o.disconnect(); } }, { threshold: .55 }).observe(fw); }
    /* cards lean (mouse only) */
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      [].slice.call(document.querySelectorAll('.roi-g > div, .uniq > div, .cc a, .plan')).forEach(function (el) { el.classList.add('tilt');
        el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.classList.add('tilting'); el.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg'); el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); el.style.setProperty('--gl', '1'); });
        el.addEventListener('pointerleave', function () { el.classList.remove('tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--gl', '0'); }); });
    }
    /* hero words drift away with the scroll */
    var hero = document.querySelector('.show.hx'), tk = 0;
    if (hero) { var hs = function () { tk = 0; hero.style.setProperty('--hs', Math.max(0, Math.min(1, scrollY / Math.max(1, hero.offsetHeight * .8))).toFixed(3)); }; addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(hs); }, { passive: true }); hs(); }
  } catch (e) {}
})();
