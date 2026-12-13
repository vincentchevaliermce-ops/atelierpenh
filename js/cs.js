/* Atelier Penh · pages études de cas et services : vidéos lues seulement à l'écran, jamais si mouvement réduit */
(function () {
  var vs = document.querySelectorAll('video[data-inview]'); if (!vs.length || !('IntersectionObserver' in window)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { }); } else v.pause(); });
  }, { threshold: .35 });
  for (var i = 0; i < vs.length; i++) io.observe(vs[i]);
})();
