/* Atelier Penh · the pin drops on each label when it scrolls into view */
(function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    var els = [].slice.call(document.querySelectorAll('.label'));
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pin-w'); e.target.classList.add('pin-in'); io.unobserve(e.target); } }); }, { threshold: .6 });
    els.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top > innerHeight * .9) { el.classList.add('pin-w'); io.observe(el); } });
  } catch (e) {}
})();
