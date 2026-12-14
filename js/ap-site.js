/* Atelier Penh · the site as a map of Phnom Penh (drives js/ap-city3d.js).
   The city stays behind the page. The hero sits on it; the circle covers it; then each step that scrolls by sends the
   camera somewhere: the whole city, a client and its wheel, the offer, and the visitor's own pin. In the last step the
   visitor types an address or a business name (search on OpenStreetMap data), or taps the map: the P falls there. */
(function () {
  'use strict';
  var stage = document.querySelector('.pp-stage'), mapBox = stage && stage.querySelector('.pp-map'), sec = document.querySelector('.ppmap'); if (!stage || !mapBox || !sec) return;
  var FR = /^fr/i.test(document.documentElement.lang || ''), FREEZE = /[?&]czfreeze/.test(location.search);
  function qs(k) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var L = FR ? { you: 'Votre commerce', rev: ' avis', near: 'Près de ', tap: 'Position choisie sur la carte', none: 'Introuvable. Touchez la carte là où vous êtes.', net: 'La recherche ne répond pas. Touchez la carte là où vous êtes.', water: 'Ce point tombe dans l’eau. Touchez la carte un peu plus loin.', far: 'C’est en dehors de cette carte. Écrivez-moi directement, je me déplace.', hint: 'Pas dans la liste ? Touchez la carte là où vous êtes.', landed: 'Vous êtes sur la carte. Personne ne vous voit encore.', lit: 'Voilà ce que Fully Booked met en place autour de vous.',
        brief0: 'Bonjour Vincent, j’aimerais parler d’un projet.', hi: 'Bonjour Vincent, je suis {n}', frm: ' de {b}', for_: 'Bonjour Vincent, je vous écris pour {b}', hello: 'Bonjour Vincent', ask: 'J’aimerais mettre mon commerce sur la carte.', proj: 'Projet', budg: 'Budget', time: 'Échéance', addr: 'Adresse', map: 'Carte', sep: ' : ', subj: 'Projet', copied: 'Message copié : collez-le dans Telegram.' }
             : { you: 'Your business', rev: ' reviews', near: 'Near ', tap: 'Position picked on the map', none: 'Not found. Tap the map where you are.', net: 'The search is not answering. Tap the map where you are.', water: 'That point is in the water. Tap the map a little further.', far: 'That is outside this map. Write to me directly: I travel.', hint: 'Not listed? Tap the map where you are.', landed: 'You are on the map. Nobody sees you yet.', lit: 'This is what Fully Booked switches on around you.',
        brief0: 'Hello Vincent, I\'d like to talk about a project.', hi: 'Hello Vincent, I\'m {n}', frm: ' from {b}', for_: 'Hello Vincent, I\'m writing for {b}', hello: 'Hello Vincent', ask: 'I\'d like to put my business on the map.', proj: 'Project', budg: 'Budget', time: 'Timing', addr: 'Address', map: 'Map', sep: ': ', subj: 'Project', copied: 'Message copied: paste it in Telegram.' };
  var steps = [].slice.call(sec.querySelectorAll('.pp-step')), hero = document.querySelector('.pp-hero'), chain = document.querySelector('.chain'), clients = window.AP_CLIENTS || [];
  var gl = null, cur = '', auto = 0, YOU = { k: -1, lat: null, lng: null, label: '', sub: '', pinned: false, lit: false };
  function wide() { return window.innerWidth > 820; }

  /* ---------- the hour in Phnom Penh ---------- */
  var ck = stage.querySelector('[data-pp-clock]');
  function clock() { if (!ck) return; var d = new Date(), h = (d.getUTCHours() + 7) % 24, m = d.getUTCMinutes(); ck.textContent = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  clock(); setInterval(clock, 20000);

  /* ---------- what each step shows ---------- */
  function links(step) { return [].slice.call(step.querySelectorAll('.pp-links li')); }
  function segs(step) { return links(step).map(function (li) { return li.classList.contains('on') ? 1 : 0; }); }
  function clientStep(k) { return steps.filter(function (s) { return s.getAttribute('data-ch') === 'client' && +s.getAttribute('data-k') === k; })[0]; }
  function shotFor(id) { var c = gl.city, w = wide();
    if (id === 'hero') return w ? { x: c.x, z: c.z, y: .3, d: c.d, az: -.3, el: .62, ox: .23, oy: .03 } : { x: c.x, z: c.z, y: .3, d: c.d * .98, az: -.22, el: .7, ox: 0, oy: .02 };
    if (id === 'city') return w ? { x: c.x, z: c.z, y: .3, d: c.d * .9, az: -.16, el: .88, ox: .17, oy: 0 } : { x: c.x, z: c.z, y: .3, d: c.d * .92, az: -.1, el: .92, ox: 0, oy: .02 };
    if (id === 'offer') return w ? { x: c.x, z: c.z, y: .3, d: c.d * 1.12, az: .16, el: 1.0, ox: .17, oy: 0 } : { x: c.x, z: c.z, y: .3, d: c.d * 1.08, az: .14, el: 1.02, ox: 0, oy: .02 };
    if (id === 'you') return YOU.pinned ? { k: YOU.k, d: w ? 13 : 11.5, az: -.3, el: .62, ox: w ? .17 : 0, oy: w ? 0 : .05, y: .7 } : { x: c.x + .6, z: c.z + .4, y: .3, d: c.d * (w ? .82 : .86), az: -.04, el: 1.12, ox: w ? .17 : 0, oy: 0 };
    return { k: +id.slice(1), d: w ? 13 : 11.5, az: -.34, el: .6, ox: w ? .17 : 0, oy: w ? 0 : .05, y: .7 }; }
  function setAct(k, step, i, user) { var ls = links(step), li = ls[i]; if (!li) return; ls.forEach(function (x, n) { x.classList.toggle('act', n === i); });
    var on = li.classList.contains('on'), t = li.querySelector('span'), v = li.querySelector(on ? 'strong' : 'em');
    gl.wheel(k, { act: i, call: '<b>' + esc(v ? v.textContent : '') + '</b><i>' + esc(t ? t.textContent : '') + '</i>', callOff: !on });
    if (user) { clearInterval(auto); auto = 0; } }
  function play(k, step) { clearInterval(auto); var ls = links(step), i = Math.max(0, ls.findIndex(function (x) { return x.classList.contains('on'); })); setAct(k, step, i);
    if (!FREEZE) auto = setInterval(function () { i = (i + 1) % ls.length; setAct(k, step, i); }, 2600); }
  function enter(id) { if (!gl || id === cur) return; cur = id; clearInterval(auto); auto = 0;
    gl.shot(shotFor(id));
    clients.forEach(function (c, k) { var st = clientStep(k), mine = id === 'c' + k; gl.wheel(k, { show: mine || id === 'offer', segs: st ? segs(st) : [1, 1, 1, 1, 1, 1, 1], act: false, call: '', glow: id === 'offer' ? .5 : 0, nums: mine, dim: id === 'you' && YOU.pinned }); if (mine && st) play(k, st); });
    if (YOU.k >= 0) gl.wheel(YOU.k, { show: YOU.pinned && id === 'you' });
    gl.pick(id === 'you' ? tapped : null);
    steps.forEach(function (s) { s.classList.toggle('is-in', stepId(s) === id); }); }
  function stepId(s) { var ch = s.getAttribute('data-ch'); return ch === 'client' ? 'c' + s.getAttribute('data-k') : ch; }
  function card(s) { return s.querySelector('.pp-card') || s; }
  function where() { var vh = window.innerHeight, w = wide(), y = vh * (w ? .64 : .74), r, i;
    if (chain) { r = chain.getBoundingClientRect(); if (r.top < vh * (w ? .25 : .5) && r.bottom > vh * (w ? .9 : .56)) return 'off'; if (r.top >= vh * (w ? .25 : .5)) return 'hero'; }
    else if (hero && hero.getBoundingClientRect().bottom > vh * .5) return 'hero';
    r = card(steps[steps.length - 1]).getBoundingClientRect(); if (r.bottom < vh * (w ? .04 : .5)) return 'off';
    for (i = steps.length - 1; i >= 0; i--) if (card(steps[i]).getBoundingClientRect().top <= y) return stepId(steps[i]);
    return 'city'; }
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; if (!gl) return; var w = where(); stage.classList.toggle('pp-away', w === 'off'); if (w === 'off') { gl.active(false); return; } gl.active(true); enter(w); }); }

  /* ---------- the visitor's pin ---------- */
  var find = $('ppFind'), q = $('ppQ'), sug = $('ppSug'), hint = $('ppHint'), pinned = $('ppPinned'), whereEl = $('ppWhere'), mine = $('ppMine'), lightB = $('ppLight'), form = $('form'), btns = sec.querySelector('.kbtns'), prev = sec.querySelector('.kprev'), youStep = steps.filter(function (s) { return s.getAttribute('data-ch') === 'you'; })[0];
  var youChip = document.createElement('div'); youChip.className = 'pp-chip you'; youChip.innerHTML = '<span><b></b></span>'; mapBox.appendChild(youChip);
  function say(t, warn) { if (hint) { hint.textContent = t; hint.classList.toggle('warn', !!warn); } }
  function near(lat, lng) { var P = (window.AP_PP || {}).places || [], best = null, bd = 1e9; P.forEach(function (p) { if (p.k === 0) return; var d = Math.hypot((p.lat - lat) * 110.6, (p.lng - lng) * 109.1); if (d < bd) { bd = d; best = p; } }); return best && bd < 2.2 ? L.near + (FR ? best.fr : best.n) : L.tap; }
  function place(lat, lng, label, sub) { if (!gl) return false; var w = window.AP_W(lat, lng), P = window.AP_PP, half = P.E * P.K / 2 - 2;
    if (Math.abs(w[0]) > half || Math.abs(w[1]) > half) { say(L.far, true); return false; }
    if (gl.water(w[0], w[1])) { say(L.water, true); return false; }
    YOU.lat = lat; YOU.lng = lng; YOU.label = label; YOU.sub = sub || ''; YOU.pinned = true; YOU.lit = false;
    YOU.k = gl.you({ x: w[0], z: w[1] }); gl.wheel(YOU.k, { show: true, segs: [0, 0, 0, 0, 0, 0, 0], act: false, call: '', glow: 0 }); cur = ''; enter('you');
    youChip.querySelector('b').textContent = bizName() || L.you;
    if (find) find.hidden = true; if (pinned) pinned.hidden = false; if (sug) sug.hidden = true;
    if (whereEl) whereEl.innerHTML = esc(label) + '<small>' + esc((sub ? sub + ' · ' : '') + lat.toFixed(4) + '° N, ' + lng.toFixed(4) + '° E') + '</small>';
    links(youStep).forEach(function (li) { li.classList.remove('on', 'act'); var st = li.querySelector('strong[data-off]'); if (st) { var e = document.createElement('em'); e.textContent = st.getAttribute('data-off'); e.setAttribute('data-on', st.textContent); st.parentNode.replaceChild(e, st); } }); if (lightB) lightB.hidden = false; showForm(false); upd(); return true; }
  function tapped(x, z, water) { if (water) { say(L.water, true); return; } var ll = window.AP_LL(x, z); place(ll[0], ll[1], near(ll[0], ll[1]), ''); }
  function unpin() { YOU.pinned = false; YOU.lit = false; if (gl) { gl.you(null); cur = ''; enter('you'); } if (find) find.hidden = false; if (pinned) pinned.hidden = true; showForm(false); say(L.hint); if (q) { q.focus(); q.select(); } upd(); }
  function showForm(v) { if (form) form.hidden = !v; if (btns) btns.hidden = !v; if (prev) prev.hidden = !v; }
  function light() { if (!gl || YOU.k < 0 || YOU.lit) return; YOU.lit = true; if (lightB) lightB.hidden = true; var ls = links(youStep), on = [0, 0, 0, 0, 0, 0, 0], i = 0;
    function one() { if (i >= 7) { gl.wheel(YOU.k, { act: false, call: '', glow: .6 }); ls.forEach(function (x) { x.classList.remove('act'); }); showForm(true); say(L.lit); return; }
      on[i] = 1; var t = ls[i] && ls[i].querySelector('span'); gl.wheel(YOU.k, { segs: on.slice(), act: i, call: '<b>' + esc(t ? t.textContent : '') + '</b>', callOff: false, glow: .25 });
      ls.forEach(function (x, n) { x.classList.toggle('on', !!on[n]); x.classList.toggle('act', n === i); var e = x.querySelector('[data-on]'); if (e && on[n]) { var st = document.createElement('strong'); st.textContent = e.getAttribute('data-on'); st.setAttribute('data-off', e.textContent); e.parentNode.replaceChild(st, e); } }); i++; setTimeout(one, FREEZE ? 0 : 1050); }
    one(); }
  sec.addEventListener('focusin', function (e) { if (wide() || !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; stage.classList.add('pp-kb'); setTimeout(function () { try { e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {} }, 380); });
  sec.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA)$/.test(a.tagName)) stage.classList.remove('pp-kb'); }, 120); });
  if (lightB) lightB.addEventListener('click', light);
  var chg = $('ppChange'); if (chg) chg.addEventListener('click', unpin);

  /* search: an address, a place or a business name in Phnom Penh, on OpenStreetMap data (Photon). A pasted pair of
     coordinates or a full Google Maps link works too. */
  var tmr = 0, ctl = null, res = [], sel = -1, lastQ = '';
  function coords(s) { var m = s.match(/@(-?\d{1,2}\.\d{3,}),\s*(-?\d{2,3}\.\d{3,})/) || s.match(/!3d(-?\d{1,2}\.\d{3,})!4d(-?\d{2,3}\.\d{3,})/) || s.match(/[?&]q=(-?\d{1,2}\.\d{3,}),\s*(-?\d{2,3}\.\d{3,})/) || s.match(/^\s*(-?\d{1,2}\.\d{3,})\s*[,; ]\s*(-?\d{2,3}\.\d{3,})\s*$/); return m ? [+m[1], +m[2]] : null; }
  function draw() { if (!sug) return; sug.innerHTML = ''; res.forEach(function (r, i) { var li = document.createElement('li'); li.setAttribute('role', 'option'); li.innerHTML = '<span><b>' + esc(r.label) + '</b><i>' + esc(r.sub) + '</i></span>'; if (i === sel) li.className = 'sel'; li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(i); }); sug.appendChild(li); }); sug.hidden = !res.length; }
  function choose(i) { var r = res[i]; if (!r) return; if (q) q.value = r.label; place(r.lat, r.lng, r.label, r.sub); }
  function search(text, then) { if (ctl) try { ctl.abort(); } catch (e) {} ctl = 'AbortController' in window ? new AbortController() : null; lastQ = text;
    var u = 'https://photon.komoot.io/api/?q=' + encodeURIComponent(text) + '&limit=6&lang=' + (FR ? 'fr' : 'en') + '&lat=11.5564&lon=104.9282&bbox=104.78,11.44,105.04,11.68';
    fetch(u, { signal: ctl ? ctl.signal : undefined, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(function (j) { if (text !== lastQ) return; var seen = {}; res = [];
      (j.features || []).forEach(function (f) { var p = f.properties || {}, c = (f.geometry || {}).coordinates; if (!c) return; var label = p.name || [p.housenumber, p.street].filter(Boolean).join(' ') || p.district || p.city; if (!label) return;
        var sub = [p.name && p.street ? [p.housenumber, p.street].filter(Boolean).join(' ') : '', p.district || p.locality, p.city && p.city !== label ? p.city : ''].filter(Boolean).join(', '), key = label + '|' + sub; if (seen[key]) return; seen[key] = 1; res.push({ label: label, sub: sub, lat: c[1], lng: c[0] }); });
      res = res.slice(0, 5); sel = -1; draw(); if (!res.length) say(L.none, true); else say(L.hint); if (then) then(true); }).catch(function (e) { if (e && e.name === 'AbortError') return; res = []; draw(); say(L.net, true); if (then) then(false); }); }
  if (q) { q.addEventListener('input', function () { clearTimeout(tmr); var v = q.value.trim(); if (v.length < 3 || coords(v)) { res = []; draw(); return; } tmr = setTimeout(function () { search(v); }, 320); });
    q.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!res.length) return; e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % res.length; draw(); } else if (e.key === 'Escape') { res = []; draw(); } });
    q.addEventListener('blur', function () { setTimeout(function () { if (sug) sug.hidden = true; }, 180); }); q.addEventListener('focus', function () { if (res.length && sug) sug.hidden = false; }); }
  if (find) find.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(tmr); var v = (q.value || '').trim(), c = coords(v); if (c) { place(c[0], c[1], near(c[0], c[1]), ''); return; } if (v.length < 2) { q.focus(); return; }
    if (res.length && v === lastQ) { choose(sel >= 0 ? sel : 0); return; } search(v, function (ok) { if (ok && res.length) choose(0); }); });

  /* ---------- the message: it writes itself, with the address and a map link ---------- */
  function v(id) { var e = $(id); return e ? e.value.trim() : ''; }
  function bizName() { return v('f-biz'); }
  var wa = $('kWa'), tg = $('kTg'), mail = $('kMail'), pv = $('waPrev'), note = $('kNote'), touched = false;
  function msg() { var n = v('f-name'), b = v('f-biz'), m = v('f-msg'), p = v('f-proj'), bu = v('f-budg'), t = v('f-time');
    if (!YOU.pinned && (!touched || (!n && !b && !m && !p && !bu && !t))) return L.brief0;
    var s = n ? L.hi.replace('{n}', n) + (b ? L.frm.replace('{b}', b) : '') : b ? L.for_.replace('{b}', b) : L.hello; s += '. ' + L.ask; var lines = [];
    if (YOU.pinned) { lines.push(L.addr + L.sep + YOU.label + (YOU.sub ? ', ' + YOU.sub : '')); lines.push(L.map + L.sep + 'https://maps.google.com/?q=' + YOU.lat.toFixed(5) + ',' + YOU.lng.toFixed(5)); }
    if (p) lines.push(L.proj + L.sep + p); if (bu) lines.push(L.budg + L.sep + bu); if (t) lines.push(L.time + L.sep + t);
    return s + (lines.length ? '\n' + lines.join('\n') : '') + (m ? '\n\n' + m : ''); }
  function upd() { var m = msg(); if (wa) wa.href = 'https://wa.me/33687723145?text=' + encodeURIComponent(m); if (mail) mail.href = 'mailto:vincent@atelierpenh.com?subject=' + encodeURIComponent(L.subj + (v('f-biz') ? ' · ' + v('f-biz') : '')) + '&body=' + encodeURIComponent(m); if (pv) pv.textContent = m;
    var b = youChip.querySelector('b'); if (b) b.textContent = bizName() || L.you; }
  if (form) { [].slice.call(form.querySelectorAll('input,select,textarea')).forEach(function (e) { e.addEventListener('input', function () { touched = true; upd(); }); e.addEventListener('change', function () { touched = true; upd(); }); });
    form.addEventListener('submit', function (e) { e.preventDefault(); upd(); if (wa) wa.click(); }); }
  if (tg) tg.addEventListener('click', function () { try { navigator.clipboard.writeText(msg()).then(function () { if (note) note.textContent = L.copied; }, function () {}); } catch (_) {} });
  function offer() { var s = $('f-proj'); if (s && s.options.length > 1) { s.selectedIndex = 1; touched = true; upd(); } }
  if (/[?&]offer=fully-booked/.test(location.search)) offer();
  [].slice.call(document.querySelectorAll('[data-offer]')).forEach(function (a) { a.addEventListener('click', offer); });
  /* a line of a client's wheel can be picked by hand */
  steps.forEach(function (s) { if (s.getAttribute('data-ch') !== 'client') return; var k = +s.getAttribute('data-k'); links(s).forEach(function (li, i) { li.addEventListener('mouseenter', function () { if (gl && cur === 'c' + k) setAct(k, s, i, true); }); li.addEventListener('click', function () { if (gl && cur === 'c' + k) setAct(k, s, i, true); }); }); });
  upd();

  /* ---------- start ---------- */
  function has3d() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
  function load(src, ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { stage.classList.add('no-gl'); }; document.head.appendChild(s); }
  function chipFor(c, k) { var d = document.createElement('div'); d.className = 'pp-chip'; d.innerHTML = '<span><b>' + esc(c.name) + '</b>' + (c.rating ? '<i>★ ' + (FR ? String(c.rating).replace('.', ',') : c.rating) + (c.reviews ? ' · ' + c.reviews + L.rev : '') + '</i>' : '') + '</span>';
    d.addEventListener('click', function () { var st = clientStep(k); if (st) st.scrollIntoView({ behavior: 'smooth', block: wide() ? 'center' : 'end' }); }); mapBox.appendChild(d); return d; }
  function start() { try { var W = window.AP_W, items = clients.map(function (c, k) { var w = W(c.lat, c.lng); return { c: c, x: w[0], z: w[1], chip: chipFor(c, k) }; }); items.push({ you: true, x: 0, z: 0, chip: youChip });
      var HM = window.AP_HOME, marks = []; if (HM) { var hw = W(HM.lat, HM.lng), hd = document.createElement('div'); hd.className = 'pp-chip home'; hd.innerHTML = '<span><b>' + esc(HM.name) + '</b><i>' + esc(FR ? HM.noteFr : HM.note) + '</i></span>'; mapBox.appendChild(hd); marks.push({ x: hw[0], z: hw[1], el: hd }); }
      gl = window.APCity3D.create({ box: mapBox, items: items, marks: marks, mode: 'site', onReady: function () { stage.classList.add('is-on'); },
        onPin: function (k) { var st = clientStep(k); if (st) st.scrollIntoView({ behavior: 'smooth', block: wide() ? 'center' : 'end' }); },
        onLand: function () { say(L.landed); } });
      YOU.k = items.length - 1; window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', function () { cur = ''; onScroll(); });
      /* test hooks: ?czfreeze&ch=hero|city|c0|c1|offer|you  &st=3 (link in front)  &pin=lat,lng  &lit */
      var ch = qs('ch'); if (ch) { var pin = qs('pin'); if (pin) { var a = pin.split(','); place(+a[0], +a[1], qs('pl') || 'Street 240', 'Daun Penh'); if (/[?&]lit\b/.test(location.search)) light(); }
        var tgt = ch === 'hero' ? null : steps.filter(function (s) { return stepId(s) === ch; })[0]; if (tgt) { tgt.classList.add('in'); (tgt.querySelector('.pp-card') || tgt).scrollIntoView({ block: wide() ? 'center' : 'end' }); }
        setTimeout(function () { onScroll(); setTimeout(function () { var st = qs('st'), cs = /^c\d/.test(ch) && clientStep(+ch.slice(1)); if (st != null && cs) setAct(+ch.slice(1), cs, +st, true); }, 200); }, 250); } else onScroll();
    } catch (e) { stage.classList.add('no-gl'); try { console.warn('site map', e && e.message, e && e.stack); } catch (_) {} } }
  function boot() { if (document.documentElement.classList.contains('intro')) { setTimeout(boot, 300); return; }
    var go = function () { load('/js/ap-pp.js?v=1', function () { load('/js/ap-city3d.js?v=2', start); }); }; if (window.THREE) go(); else load('/js/three.min.js?v=1', go); }
  if (!/[?&]map2d/.test(location.search) && has3d()) { if (document.readyState === 'complete') setTimeout(boot, 30); else window.addEventListener('load', function () { setTimeout(boot, 30); }); } else stage.classList.add('no-gl');
})();
