/* Atelier Penh · pages études de cas et services : vidéos lues seulement à l'écran, jamais si mouvement réduit */
(function () {
  var vs = document.querySelectorAll('video[data-inview]'); if (!vs.length || !('IntersectionObserver' in window)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { }); } else v.pause(); });
  }, { threshold: .35 });
  for (var i = 0; i < vs.length; i++) io.observe(vs[i]);
})();

/* vignettes des vidéos chargées seulement à l'approche de l'écran */
(function () {
  var vs = document.querySelectorAll('video[data-poster]'); if (!vs.length) return;
  function set(v) { if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); } }
  if (!('IntersectionObserver' in window)) { for (var i = 0; i < vs.length; i++) set(vs[i]); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { set(e.target); io.unobserve(e.target); } }); }, { rootMargin: '800px 0px' });
  for (var j = 0; j < vs.length; j++) io.observe(vs[j]);
})();
