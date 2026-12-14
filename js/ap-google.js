/* Atelier Penh · the visitor's Google listing, drawn by Google itself (Places UI Kit).
   Google allows this kit next to a map that is not theirs (Google Maps Platform Service Specific Terms, "Places UI Kit").
   The page never reads the figures inside Google's card: the visitor confirms them by hand, and that is what counts in the score.
   Off until a browser key is set in /js/ap-gkey.js. */
(function () {
  'use strict';
  var KEY = String(window.AP_GKEY || '').trim(), ready = null;
  function load() { if (ready) return ready;
    ready = new Promise(function (ok, no) {
      window.__apG = function () { try { window.google.maps.importLibrary('places').then(ok, no); } catch (e) { no(e); } };
      var s = document.createElement('script'); s.async = true; s.onerror = no;
      s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(KEY) + '&v=weekly&loading=async&libraries=places&callback=__apG';
      document.head.appendChild(s); });
    return ready; }
  function el(tag, attrs) { var e = document.createElement(tag), k; for (k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
  /* step 2: the one listing the visitor picked, as Google's compact card */
  function card(box, place) { box.innerHTML = ''; var dc = el('gmp-place-details-compact', { orientation: 'horizontal', 'truncation-preferred': '' }), rq = el('gmp-place-details-place-request');
    rq.place = place; dc.appendChild(rq); ['gmp-place-media', 'gmp-place-rating', 'gmp-place-type', 'gmp-place-open-now-status', 'gmp-place-attribution'].forEach(function (t) { dc.appendChild(el(t)); });
    box.appendChild(dc); box.setAttribute('data-picked', '1'); }
  /* step 1: up to three listings found by Google for this name, near the pin; the visitor taps theirs */
  function show(box, q, onPick) { if (!KEY || !box || !q || !q.name) return false; box.hidden = false; box.className = 'pp-gcard is-load'; box.removeAttribute('data-picked'); box.innerHTML = '';
    load().then(function () {
      var ps = el('gmp-place-search', { selectable: '' }), rq = el('gmp-place-text-search-request', { 'max-result-count': '3' });
      ps.appendChild(el('gmp-place-standard-content')); ps.appendChild(rq); ps.appendChild(el('gmp-place-attribution'));
      rq.textQuery = q.name + ', Phnom Penh'; rq.locationBias = { lat: q.lat, lng: q.lng };
      ps.addEventListener('gmp-select', function (e) { if (!e.place) return; card(box, e.place); if (onPick) onPick(); });
      box.appendChild(ps); box.className = 'pp-gcard';
    }).catch(function () { box.hidden = true; });
    return true; }
  window.APGoogle = { on: !!KEY, show: show };
})();
