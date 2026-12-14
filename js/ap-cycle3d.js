/* Atelier Penh · the virtuous circle in real-time 3D (three.js r128).
   A ring of seven stations turns one step at a time; each station plays a small 3D scene;
   the lit arc grows with every step; at the end the ring stands up, closes, glows, and the P lands in the middle.
   Driven by ap-cycle.js: update(fs, uf) with fs = 0..7 (steps) and uf = 0..1 (finale). */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lp(a, b, t) { return a + (b - a) * t; }
  function eo(t) { return 1 - Math.pow(1 - t, 3); }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function back(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  function create(stage, wheel, N) {
    var THREE = window.THREE; if (!THREE) throw new Error('no three');
    var FREEZE = /[?&]czfreeze/.test(location.search), FONT = '"Bricolage Grotesque",system-ui,sans-serif';
    var cv = document.createElement('canvas'); cv.className = 'cz-gl'; cv.setAttribute('aria-hidden', 'true');
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setClearColor(0x0B1A19, 1); renderer.outputEncoding = THREE.sRGBEncoding;
    stage.insertBefore(cv, stage.firstChild);

    var scene = new THREE.Scene(), FOV = 34, camera = new THREE.PerspectiveCamera(FOV, 1, .5, 600);
    var RR = 11, R1 = RR - 2.3, R2 = RR + 2.3, PS = 1.15, EL = 30 * Math.PI / 180, W = 1, H = 1, dStep = 13, dFinal = 50, i, j;
    var SUN = 0xEE8A33, CREAM = 0xF4EEE6, GOLD = 0xFFC64F, SLAB = 0x1B3935, SLAB2 = 0x2A4E49, DIMC = 0x47625D, INK = 0x0B1A19;
    function C(h) { return new THREE.Color(h).convertSRGBToLinear(); }
    var curMats = null, redraws = [];
    function M(hex, o) { o = o || {}; var m = new THREE.MeshStandardMaterial({ color: C(hex), roughness: o.r == null ? .55 : o.r, metalness: o.m || 0, emissive: C(o.e == null ? 0 : o.e), emissiveIntensity: o.ei || 0 }); m.userData.ei0 = o.ei || 0; m.userData.c0 = m.color.clone(); if (o.dyn) m.userData.dyn = 1; if (curMats) curMats.push(m); return m; }

    /* ---------- lights ---------- */
    scene.add(new THREE.AmbientLight(0xffffff, .34));
    var sunL = new THREE.DirectionalLight(0xfff0dc, .6); sunL.position.set(5, 12, 9); scene.add(sunL);
    var key = new THREE.PointLight(0xffd2a6, 1.0, 30, 2); scene.add(key);

    /* ---------- shapes ---------- */
    function rrShape(w, h, r) { var s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
    function slab(w, h, d, r) { var g = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -d / 2); return g; }
    function starShape(R, n, k) { var s = new THREE.Shape(); for (var q = 0; q < n * 2; q++) { var a = Math.PI / 2 + q * Math.PI / n, rr = q % 2 ? R * k : R, x = rr * Math.cos(a), y = rr * Math.sin(a); if (q) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; }
    function sparkShape(R) { var s = new THREE.Shape(), c = R * .13; s.moveTo(0, R); s.quadraticCurveTo(c, c, R, 0); s.quadraticCurveTo(c, -c, 0, -R); s.quadraticCurveTo(-c, -c, -R, 0); s.quadraticCurveTo(-c, c, 0, R); return s; }
    function pinShape() { var s = new THREE.Shape(), q, th, x, y; // the logo's P-pin, 48 wide, 75 tall, tip at (2.6, -6)
      for (q = 0; q <= 56; q++) { th = (180 + 283.25 * q / 56) * Math.PI / 180; x = 24 + 24 * Math.cos(th); y = 45 - 24 * Math.sin(th); if (q) s.lineTo(x, y); else s.moveTo(x, y); }
      s.lineTo(18.5, 14); s.lineTo(2.6, -6); s.lineTo(0, 9); s.closePath();
      var h = new THREE.Path(); h.absarc(24, 45, 8.2, 0, TAU, true); s.holes.push(h); return s; }
    var starG = new THREE.ExtrudeGeometry(starShape(.37, 5, .47), { depth: .12, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 2 }); starG.translate(0, 0, -.06);
    var sparkG = new THREE.ExtrudeGeometry(sparkShape(.62), { depth: .14, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 2, curveSegments: 10 }); sparkG.translate(0, 0, -.07);
    var pinRaw = new THREE.ExtrudeGeometry(pinShape(), { depth: 9, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.3, bevelSegments: 3, curveSegments: 20 });
    var pinG = pinRaw.clone(); pinG.translate(-24, 6, -4.5);      // origin: bottom centre
    var pinGc = pinRaw.clone(); pinGc.translate(-24, -31.5, -4.5); // origin: centre
    function box(w, h, d) { return new THREE.BoxGeometry(w, h, d); }

    /* ---------- the ring ---------- */
    var tilt = new THREE.Group(), spin = new THREE.Group(); scene.add(tilt); tilt.add(spin);
    function ringTube(R, r, segs, rs, y0) { var pos = [], nor = [], tt = [], idx = [], a, b, q, w;
      for (q = 0; q <= segs; q++) { a = q / segs * TAU; var cx = -R * Math.sin(a), cz = R * Math.cos(a), rx = -Math.sin(a), rz = Math.cos(a);
        for (w = 0; w <= rs; w++) { b = w / rs * TAU; var nx = rx * Math.cos(b), ny = Math.sin(b), nz = rz * Math.cos(b); pos.push(cx + nx * r, y0 + ny * r, cz + nz * r); nor.push(nx, ny, nz); tt.push(q / segs); } }
      for (q = 0; q < segs; q++) for (w = 0; w < rs; w++) { var a0 = q * (rs + 1) + w, b0 = a0 + rs + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tt, 1)); g.setIndex(idx); return g; }
    function bandGeo(r1, r2, segs, h) { var pos = [], tt = [], ar = [], idx = [], q, a, sn, cs, t;
      for (q = 0; q <= segs; q++) { a = q / segs * TAU; sn = -Math.sin(a); cs = Math.cos(a); t = q / segs; pos.push(r1 * sn, -h, r1 * cs, r1 * sn, 0, r1 * cs, r2 * sn, 0, r2 * cs, r2 * sn, -h, r2 * cs); tt.push(t, t, t, t); ar.push(0, 0, 1, 1); }
      for (q = 0; q < segs; q++) { var b = q * 4, d = b + 4; idx.push(b, b + 1, d, b + 1, d + 1, d, b + 1, b + 2, d + 1, b + 2, d + 2, d + 1, b + 2, b + 3, d + 2, b + 3, d + 3, d + 2); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tt, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(ar, 1)); g.setIndex(idx); return g; }
    var bandM = new THREE.ShaderMaterial({ uniforms: { uArc: { value: 0 }, uGlow: { value: 0 } }, side: THREE.DoubleSide,
      vertexShader: 'attribute float aT; attribute float aR; varying float vT; varying float vR; void main(){ vT = aT; vR = aR; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uArc; uniform float uGlow; varying float vT; varying float vR; void main(){ float l = 1. - smoothstep(uArc - .003, uArc + .003, vT); float e = min(vR, 1. - vR); float line = 1. - smoothstep(.012, .03, e); float inner = exp(-e * 9.); float head = exp(-abs(vT - uArc) * 90.) * step(.0005, uArc) * (1. - step(.9995, uArc)); vec3 base = vec3(.05, .115, .108); vec3 off = base + vec3(.2, .27, .25) * line * .55; vec3 sun = vec3(.933, .541, .2); vec3 cream = vec3(1., .86, .62); vec3 on = base * 1.3 + sun * (.07 + .42 * inner + .16 * uGlow) + mix(sun, cream, .16 + .22 * uGlow) * line * (.55 + .15 * uGlow); gl_FragColor = vec4(mix(off, on, l) + cream * head * .5, 1.); }' });
    spin.add(new THREE.Mesh(bandGeo(R1, R2, 280, .26), bandM));
    var RV = 'attribute float aT; varying float vT; varying vec3 vN; varying vec3 vV; void main(){ vT = aT; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
    var glowM = new THREE.ShaderMaterial({ uniforms: { uArc: { value: 0 }, uGlow: { value: 0 } }, vertexShader: RV, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      fragmentShader: 'uniform float uArc; uniform float uGlow; varying float vT; varying vec3 vN; varying vec3 vV; void main(){ float l = 1. - smoothstep(uArc - .004, uArc + .004, vT); float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.4); gl_FragColor = vec4(vec3(.933, .541, .2) * f * l * (.2 + .42 * uGlow), 1.); }' });
    spin.add(new THREE.Mesh(ringTube(R1, .38, 280, 8, -.06), glowM)); spin.add(new THREE.Mesh(ringTube(R2, .38, 280, 8, -.06), glowM));
    /* a faint street grid inside the ring: the circle sits on the map */
    var gridM = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uR: { value: R1 - .3 } }, transparent: true, depthWrite: false, extensions: { derivatives: true },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uK; uniform float uR; varying vec2 vP; void main(){ float r = length(vP) / uR; vec2 q = vP / 1.05; vec2 g = abs(fract(q - .5) - .5) / fwidth(q); float line = 1. - min(min(g.x, g.y), 1.); float a = line * (1. - smoothstep(.2, 1., r)) * (.11 + .2 * uK); gl_FragColor = vec4(.95, .78, .56, a); }' });
    var grid = new THREE.Mesh(new THREE.CircleGeometry(R1 - .3, 72), gridM); grid.rotation.x = -Math.PI / 2; grid.position.y = -.2; spin.add(grid);
    function glowTex(inner, outer) { var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, inner); g.addColorStop(.35, outer); g.addColorStop(1, 'rgba(238,138,51,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; }

    /* ---------- the seven scenes: each returns update(u, t), u = 0 before, 1 after ---------- */
    function s1(g) { // Google profile and reviews: 3 stars become 5, review cards pile up
      var stars = [], cards = [], q, cardG = slab(1.55, .56, .06, .1), CP = [[-1.0, .62, .55, .05], [.85, .8, .25, -.06], [-.35, 1.32, 0, .03], [1.0, 1.62, -.2, .06], [-1.05, 1.98, -.35, -.04]];
      for (q = 0; q < 5; q++) { var m = new THREE.Mesh(starG, M(0x2A4440, { e: SUN, r: .4, dyn: 1 })); m.position.set((q - 2) * .82, 2.95, .1); g.add(m); stars.push(m); }
      for (q = 0; q < 5; q++) { var c = new THREE.Group(); c.add(new THREE.Mesh(cardG, M(CREAM, { r: .8 })));
        var l1 = new THREE.Mesh(box(.7, .1, .03), M(SUN, { e: SUN, ei: .5 })); l1.position.set(-.28, .1, .05); c.add(l1);
        var l2 = new THREE.Mesh(box(1.05, .07, .03), M(0x9AA8A3)); l2.position.set(-.1, -.11, .05); c.add(l2);
        c.position.set(CP[q][0], CP[q][1], CP[q][2]); c.rotation.z = CP[q][3]; g.add(c); cards.push(c); }
      var dark = C(0x2A4440), sun = C(SUN);
      return function (u, t) { var q, k, a;
        for (q = 0; q < 5; q++) { k = q < 3 ? 1 : cl((u - (q === 3 ? .3 : .62)) / .22, 0, 1); var m = stars[q]; m.material.color.copy(dark).lerp(sun, k); m.material.userData.ei = .5 * k;
          m.rotation.y = (1 - eo(k)) * -TAU + .16 * Math.sin(t * 1.3 + q); m.scale.setScalar(1 + .45 * Math.sin(Math.PI * k)); m.position.y = 2.95 + .06 * Math.sin(t * 1.7 + q * .9); }
        for (q = 0; q < 5; q++) { a = q === 0 ? 1 : cl((u * 1.15 - .04 - q * .17) / .2, 0, 1); var c = cards[q]; c.visible = a > 0; c.scale.setScalar(Math.max(.001, back(a))); c.position.y = CP[q][1] - (1 - eo(a)) * .5 + .03 * Math.sin(t * 1.4 + q * 2); } }; }
    function s2(g) { // better ranking: our result climbs from last to first
      var root = new THREE.Group(); root.rotation.x = -.1; g.add(root); var rows = [], q, barG = slab(3.3, .5, .2, .14), dotG = new THREE.CylinderGeometry(.13, .13, .05, 20);
      for (q = 0; q < 5; q++) { var me = q === 4, r = new THREE.Group(); r.add(new THREE.Mesh(barG, me ? M(SUN, { e: SUN, ei: .32, r: .45 }) : M(SLAB2, { r: .7 })));
        if (me) { var p = new THREE.Mesh(pinG, M(INK, { r: .6 })); p.scale.setScalar(.36 / 75); p.position.set(-1.3, -.15, .12); r.add(p); }
        else { var d = new THREE.Mesh(dotG, M(DIMC)); d.rotation.x = Math.PI / 2; d.position.set(-1.3, 0, .12); r.add(d); }
        var lw = me ? 1.75 : 1.15 + .3 * (q % 3), l = new THREE.Mesh(box(lw, .1, .04), M(me ? INK : DIMC)); l.position.set(-.98 + lw / 2, 0, .12); r.add(l);
        root.add(r); rows.push(r); }
      return function (u) { var up = eio(cl((u - .18) / .55, 0, 1)), o = 4 * (1 - up), out = eio(cl(u / .18, 0, 1)) * (1 - eio(cl((u - .76) / .2, 0, 1))), q;
        for (q = 0; q < 5; q++) { var slot = q === 4 ? o : q + cl(q + 1 - o, 0, 1), r = rows[q]; r.position.y = 3.08 - slot * .64; r.position.z = q === 4 ? .8 * out : 0; if (q === 4) r.scale.setScalar(1 + .05 * out + .1 * Math.sin(Math.PI * cl((u - .9) / .1, 0, 1))); } }; }
    function s3(g) { // seen in AI answers: the AI thinks, then answers with our pin
      var sp = new THREE.Mesh(sparkG, M(CREAM, { e: CREAM, ei: .5, r: .35 })); sp.position.set(-1.15, 3.0, 0); g.add(sp);
      var sp2 = new THREE.Mesh(sparkG, M(SUN, { e: SUN, ei: .6, r: .35 })); sp2.scale.setScalar(.4); sp2.position.set(-.42, 3.48, 0); g.add(sp2);
      var dots = [], q; for (q = 0; q < 3; q++) { var d = new THREE.Mesh(new THREE.SphereGeometry(.1, 14, 10), M(SUN, { e: SUN, ei: .8 })); d.position.set(-.1 + q * .34, 2.9, 0); g.add(d); dots.push(d); }
      var card = new THREE.Group(), frame = new THREE.Mesh(slab(3.44, 1.64, .08, .24), M(SUN, { e: SUN, ei: .2 })); frame.position.z = -.04; card.add(frame); card.add(new THREE.Mesh(slab(3.3, 1.5, .14, .2), M(SLAB, { r: .6 })));
      var pin = new THREE.Mesh(pinG, M(SUN, { e: SUN, ei: .34, r: .45 })); pin.scale.setScalar(1.0 / 75); card.add(pin);
      var L = [[1.45, .17, .42, .26, CREAM], [1.75, .1, .57, -.06, DIMC], [1.1, .1, .25, -.32, DIMC]]; L.forEach(function (a) { var l = new THREE.Mesh(box(a[0], a[1], .04), M(a[4], a[4] === CREAM ? { e: CREAM, ei: .25 } : {})); l.position.set(a[2], a[3], .1); card.add(l); });
      g.add(card);
      return function (u, t) { var th = cl(u / .1, 0, 1) * (1 - cl((u - .42) / .08, 0, 1)), q;
        for (q = 0; q < 3; q++) { dots[q].visible = th > .01; dots[q].scale.setScalar(Math.max(.01, th)); dots[q].position.y = 2.9 + .18 * Math.abs(Math.sin(t * 5 + q * .9)); }
        sp.rotation.y = t * 1.1; sp.scale.setScalar(1 + .16 * Math.sin(t * 6) * th); sp2.rotation.y = -t * 1.6;
        var a = cl((u - .42) / .3, 0, 1); card.visible = a > 0; card.scale.setScalar(Math.max(.001, back(a))); card.position.set(0, 1.5 - (1 - eo(a)) * .6, .15);
        var pk = cl((u - .68) / .26, 0, 1); pin.visible = pk > 0; pin.position.set(-1.05, -.5 + (1 - eo(pk)) * .9, .14 + (1 - back(pk)) * 1.6); frame.material.userData.ei = .12 + .3 * pk; }; }
    function s4(g) { // more visits to the site: visitors fly in, the traffic bars rise
      var root = new THREE.Group(); root.position.set(0, 1.85, 0); root.rotation.x = -.12; g.add(root);
      root.add(new THREE.Mesh(slab(3.4, 2.4, .12, .16), M(SLAB, { r: .65 }))); var top = new THREE.Mesh(slab(3.4, .34, .05, .12), M(SLAB2)); top.position.set(0, 1.03, .08); root.add(top);
      var q; for (q = 0; q < 3; q++) { var d = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), q ? M(DIMC) : M(SUN, { e: SUN, ei: .6 })); d.position.set(-1.45 + q * .17, 1.03, .13); root.add(d); }
      var bars = [], HH = [.4, .62, .55, .9, 1.15, 1.5], bg = box(.34, 1, .16); bg.translate(0, .5, 0);
      for (q = 0; q < 6; q++) { var b = new THREE.Mesh(bg, M(SUN, { e: SUN, ei: .34, r: .45 })); b.position.set(-1.2 + q * .48, -1.02, .16); root.add(b); bars.push(b); }
      var vs = [], S = []; for (q = 0; q < 7; q++) { var v = new THREE.Mesh(new THREE.SphereGeometry(.085, 12, 10), M(CREAM, { e: CREAM, ei: .9 })); root.add(v); vs.push(v); var th = (-70 + q * 23.3) * Math.PI / 180; S.push([2.7 * Math.sin(th), -1.25 + .3 * (q % 3), 2.2 * Math.cos(th) + .4, -.85 + q * .28]); }
      return function (u) { var q, k, a;
        for (q = 0; q < 6; q++) { k = eo(cl(u * 1.5 - q * .1, 0, 1)); bars[q].scale.y = Math.max(.03, HH[q] * k); }
        for (q = 0; q < 7; q++) { a = cl((u * 1.3 - q * .11) / .3, 0, 1); vs[q].visible = a > 0 && a < 1; var e = eio(a); vs[q].position.set(lp(S[q][0], S[q][3], e), lp(S[q][1], -.1, e) + .55 * Math.sin(Math.PI * e), lp(S[q][2], .2, e)); } }; }
    function s5(g) { // more bookings in the app: the calendar fills
      var root = new THREE.Group(); root.position.set(0, 1.78, -.1); root.rotation.x = -.36; g.add(root);
      root.add(new THREE.Mesh(slab(3.4, 2.7, .14, .16), M(SLAB, { r: .65 }))); var head = new THREE.Mesh(slab(3.4, .48, .06, .14), M(SUN, { e: SUN, ei: .3 })); head.position.set(0, 1.11, .09); root.add(head);
      var q; for (q = 0; q < 2; q++) { var rg = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 8, 16), M(CREAM)); rg.rotation.y = Math.PI / 2; rg.position.set(q ? .9 : -.9, 1.36, .04); root.add(rg); }
      var tiles = [], tg = box(.36, .34, .12), ORDER = [3, 9, 15, 5, 11, 19, 1, 8, 22, 13, 25, 17, 6, 20, 10, 27, 4, 23, 14, 2]; tg.translate(0, 0, .06);
      for (q = 0; q < 28; q++) { var tl = new THREE.Mesh(tg, M(SLAB2, { e: SUN, dyn: 1 })); tl.position.set(((q % 7) - 3) * .44, .56 - Math.floor(q / 7) * .44, .08); root.add(tl); tiles.push(tl); }
      var c0 = C(SLAB2), c1 = C(SUN), rank = []; for (q = 0; q < 28; q++) rank[q] = ORDER.indexOf(q);
      return function (u) { var n = eio(u) * 20, q, a; for (q = 0; q < 28; q++) { a = rank[q] < 0 ? 0 : cl(n - rank[q], 0, 1); var m = tiles[q]; m.material.color.copy(c0).lerp(c1, a); m.material.userData.ei = .38 * a; m.scale.z = 1 + 1.4 * a + 1.2 * Math.sin(Math.PI * a); } }; }
    function s6(g) { // more customers: people walk to the pin and gather
      var pin = new THREE.Mesh(pinG, M(SUN, { e: SUN, ei: .34, r: .45 })); pin.scale.setScalar(2.1 / 75); g.add(pin);
      var ppl = [], q, bodyG = new THREE.ConeGeometry(.16, .5, 12); bodyG.translate(0, .25, 0); var headG = new THREE.SphereGeometry(.125, 12, 10);
      for (q = 0; q < 9; q++) { var p = new THREE.Group(), mm = M(CREAM, { e: CREAM, ei: .3, r: .6 }); p.add(new THREE.Mesh(bodyG, mm)); var h = new THREE.Mesh(headG, mm); h.position.y = .62; p.add(h); g.add(p);
        ppl.push({ g: p, th: q < 4 ? (q * 90 + 45) * Math.PI / 180 : ((q - 4) * 72 + 10) * Math.PI / 180, r: q < 4 ? 1.0 : 1.55, o: [0, 4, 1, 5, 2, 6, 3, 7, 8].indexOf(q) }); }
      return function (u, t) { pin.rotation.y = .28 * Math.sin(t * .9); pin.position.y = .05 + .04 * Math.sin(t * 1.8);
        ppl.forEach(function (p) { var a = cl((u * 1.25 - p.o * .09) / .34, 0, 1), r = lp(2.05, p.r, eio(a)); p.g.visible = a > 0; p.g.scale.setScalar(Math.min(1, a * 5) || .001); p.g.position.set(r * Math.sin(p.th), a < 1 ? .14 * Math.abs(Math.sin(a * Math.PI * 4)) : .03 * Math.abs(Math.sin(t * 2 + p.o)), r * Math.cos(p.th)); });
        }; }
    function s7(g) { // more revenue: the stack of coins triples
      var coinG = new THREE.CylinderGeometry(.46, .46, .17, 28), coinM = M(GOLD, { e: 0xB87400, ei: .4, m: .35, r: .4 }), coins = [], XS = [-1.1, 0, 1.1], NS = [3, 6, 9], k = 0, s, q;
      for (s = 0; s < 3; s++) for (q = 0; q < NS[s]; q++) { var c = new THREE.Mesh(coinG, coinM); c.position.set(XS[s], .1 + q * .21, .2); c.rotation.y = q * .7; g.add(c); coins.push({ m: c, y: .1 + q * .21, k: s === 0 ? -1 : k++ }); }
      var cvs = document.createElement('canvas'); cvs.width = 256; cvs.height = 128; var x = cvs.getContext('2d'); function draw() { x.clearRect(0, 0, 256, 128); x.fillStyle = '#FFC64F'; x.font = '800 104px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('×3', 128, 70); }
      draw(); var tx = new THREE.CanvasTexture(cvs); tx.encoding = THREE.sRGBEncoding; redraws.push(function () { draw(); tx.needsUpdate = true; });
      var lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false })); lab.position.set(1.1, 2.75, .2); g.add(lab);
      return function (u, t) { coins.forEach(function (c) { if (c.k < 0) return; var a = cl((u * 1.12 - c.k * .052) / .16, 0, 1); c.m.visible = a > 0; c.m.position.y = c.y + (1 - eo(a)) * 2.6; });
        var la = cl((u - .84) / .16, 0, 1); lab.material.opacity = la; var ls = Math.max(.01, back(la)) * (1 + .04 * Math.sin(t * 3)); lab.scale.set(1.7 * ls, .85 * ls, 1); }; }

    /* ---------- stations ---------- */
    function numTex(n) { var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'); function draw() { x.clearRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = '800 108px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 64, 70); }
      draw(); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; redraws.push(function () { draw(); t.needsUpdate = true; }); return t; }
    var builders = [s1, s2, s3, s4, s5, s6, s7], stations = [], numG = new THREE.PlaneGeometry(.95, 1.3), nOff = C(0x5F746F), nOn = C(SUN);
    for (j = 0; j < N; j++) { var a = j * TAU / N, sg = new THREE.Group(); sg.position.set(-RR * Math.sin(a), 0, RR * Math.cos(a)); sg.rotation.y = -a; spin.add(sg);
      var props = new THREE.Group(); sg.add(props); curMats = []; var upd = builders[j](props);
      var num = new THREE.Mesh(numG, new THREE.MeshBasicMaterial({ map: numTex(j + 1), transparent: true, depthWrite: false, color: nOff.clone() })); num.rotation.x = -Math.PI / 2; num.position.set(-1.75, .02, 1.55); sg.add(num);
      stations.push({ a: a, props: props, upd: upd, mats: curMats, num: num }); }
    curMats = null;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { redraws.forEach(function (f) { f(); }); if (FREEZE) render(2); });

    /* ---------- finale: one glowing circle and the P ---------- */
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,190,110,.55)', 'rgba(238,138,51,.22)'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); halo.scale.set(R2 * 3.6, R2 * 3.6, 1); halo.position.z = -1; halo.renderOrder = -1; scene.add(halo);
    var bigS = R1 * 1.22 / 75, bigPin = new THREE.Mesh(pinGc, new THREE.MeshStandardMaterial({ color: C(SUN), emissive: C(SUN), emissiveIntensity: .3, roughness: .5 })); bigPin.visible = false; scene.add(bigPin);

    /* ---------- one frame ---------- */
    var cur = { fs: 0, uf: 0 }, tgt = { fs: 0, uf: 0 }, pinK = 0, waveT = 0;
    function render(t) {
      var fs = cl(cur.fs, 0, N), uf = cl(cur.uf, 0, 1), si = Math.min(N - 1, Math.floor(fs)), ul = cl(fs - si, 0, 1), us = cl(ul / .68, 0, 1), rot = eio(cl((ul - .7) / .3, 0, 1));
      var K = eio(cl(uf / .55, 0, 1)), arc = (si + rot) / N, ang = arc * TAU + Math.PI * K, q;
      spin.rotation.y = ang; tilt.rotation.x = Math.PI / 2 * K;
      bandM.uniforms.uArc.value = glowM.uniforms.uArc.value = arc * 1.004;
      var g = eo(cl((uf - .3) / .5, 0, 1)), land = Math.sin(Math.PI * cl((pinK - .6) / .4, 0, 1));
      bandM.uniforms.uGlow.value = g + .6 * land; glowM.uniforms.uGlow.value = g + 1.2 * land; gridM.uniforms.uK.value = g;
      var hide = 1 - eio(cl(uf / .4, 0, 1));
      for (q = 0; q < N; q++) { var st = stations[q], lit = q <= si ? 1 : (q === si + 1 ? rot : 0), foc = q === si ? 1 - rot : (q === (si + 1) % N ? rot : 0), u = q < si ? 1 : (q === si ? us : 0);
        var ps = PS * (.82 + .18 * foc) * hide; st.props.visible = ps > .004;
        if (st.props.visible) { st.props.scale.setScalar(ps); st.upd(u, t + q * 1.7); var L = .22 + .78 * lit, mm = st.mats, w, m0; for (w = 0; w < mm.length; w++) { m0 = mm[w]; m0.emissiveIntensity = (m0.userData.ei != null ? m0.userData.ei : m0.userData.ei0) * L * L; if (m0.userData.dyn) m0.color.multiplyScalar(L); else m0.color.copy(m0.userData.c0).multiplyScalar(L); } }
        st.num.visible = hide > .01; st.num.material.color.copy(nOff).lerp(nOn, lit); st.num.material.opacity = (.5 + .5 * lit) * hide; }
      /* camera: close on the front station, then back and level for the finale */
      var el = lp(EL, 0, K), dist = lp(dStep, dFinal, K), ty = lp(1.95, 0, K), tz = lp(RR, 0, K);
      camera.position.set(.3 * Math.sin(t * .35) * (1 - K), ty + dist * Math.sin(el), tz + dist * Math.cos(el)); camera.lookAt(0, ty, tz);
      key.position.set(0, lp(7, 2, K), lp(RR + 5, 22, K)); key.intensity = lp(1.0, .45, K);
      halo.material.opacity = .5 * g + .35 * land;
      /* the P lands in the middle */
      bigPin.visible = pinK > 0;
      if (pinK > 0) { var b = back(pinK), sq = Math.sin(Math.PI * cl((pinK - .62) / .38, 0, 1)); bigPin.position.set(0, (1 - b) * 30, .5); bigPin.rotation.y = (1 - eo(pinK)) * -TAU * 1.5; bigPin.scale.set(bigS * (1 + .1 * sq), bigS * (1 - .12 * sq), bigS); bigPin.material.emissiveIntensity = .3 + .35 * land; }
      renderer.render(scene, camera);
    }
    function fit() {
      W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
      var S = wheel.offsetWidth || Math.min(W, H), cx = wheel.offsetLeft + S / 2, cy = wheel.offsetTop + wheel.offsetHeight / 2, k = 2 * Math.tan(FOV / 2 * Math.PI / 180);
      camera.aspect = W / H; camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
      dStep = H * (W / H > 1.1 ? 8.5 : 7.2) / (S * k); dFinal = H * (2 * R2 + 2.6) / (S * .94 * k); camera.updateProjectionMatrix();
      if (FREEZE) render(2);
    }
    var raf = 0, last = 0, T = 0, vis = false;
    function tick(now) { raf = 0; if (!vis) return; var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += dt;
      var k = 1 - Math.exp(-dt * 9); cur.fs += (tgt.fs - cur.fs) * k; cur.uf += (tgt.uf - cur.uf) * k;
      if (cur.uf > .5) { pinK = Math.min(1, pinK + dt / 1.05); waveT += dt; } else { pinK = Math.max(0, pinK - dt / .3); waveT = 0; }
      render(T); raf = requestAnimationFrame(tick); }
    function wake() { if (!raf && vis && !FREEZE) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    if ('IntersectionObserver' in window) { new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; wake(); }, { rootMargin: '120px' }).observe(stage); } else { vis = true; wake(); }
    fit();
    return {
      fit: fit,
      update: function (fs, uf) { tgt.fs = fs; tgt.uf = uf; if (FREEZE) { cur.fs = fs; cur.uf = uf; pinK = uf > .5 ? 1 : 0; waveT = uf > .5 ? 1.35 : 0; render(2); } else wake(); }
    };
  }
  window.APCycle3D = { create: create };
})();
