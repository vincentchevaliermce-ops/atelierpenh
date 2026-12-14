/* Atelier Penh · the virtuous circle, cinema version (three.js r128).
   One big ring. It turns one step at a time; a pulse of light runs to the next station; each station plays its own
   scene on its own clock (never scrubbed); the lit rails keep flowing. Finale: the ring stands up, closes, flares,
   the P lands in the middle and the light keeps circulating. HDR scene, bloom, soft shadows, image-based reflections.
   Driven by ap-cycle.js: update(fs, uf) with fs = 0..7 (which step) and uf = 0..1 (finale zone). */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lp(a, b, t) { return a + (b - a) * t; }
  function sm(x, a, b) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function eo(t) { return 1 - Math.pow(1 - t, 3); }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function back(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function bounce(t) { var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }

  function create(stage, wheel, N) {
    var THREE = window.THREE; if (!THREE) throw new Error('no three');
    var qs = location.search, FREEZE = /[?&]czfreeze/.test(qs), FU = (qs.match(/[?&]czu=([\d.]+)/) || [])[1], FF = (qs.match(/[?&]czf=([\d.]+)/) || [])[1], FONT = '"Bricolage Grotesque",system-ui,sans-serif';
    FU = FU == null ? 1 : +FU; FF = FF == null ? 1 : +FF;
    var mobile = Math.min(window.innerWidth, window.innerHeight) < 700 || /Mobi|Android/i.test(navigator.userAgent);
    var cv = document.createElement('canvas'); cv.className = 'cz-gl'; cv.setAttribute('aria-hidden', 'true');
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    var isGL2 = renderer.capabilities.isWebGL2;
    stage.insertBefore(cv, stage.firstChild);

    var scene = new THREE.Scene(), FOV = 32, camera = new THREE.PerspectiveCamera(FOV, 1, .5, 900);
    var RR = 11, R1 = RR - 2.3, R2 = RR + 2.3, PS = 1.12, W = 1, H = 1, DPR = 1, dStep = 16, dFinal = 60, wide = true, i, j;
    var SUN = 0xEE8A33, CREAM = 0xF4EEE6, GOLD = 0xFFC24A, SLAB = 0x16302D, SLAB2 = 0x27504A, DIMC = 0x4F6C66, INK = 0x0B1A19;
    function C(h) { return new THREE.Color(h).convertSRGBToLinear(); }
    var curMats = null, redraws = [];
    function M(hex, o) { o = o || {}; var m = new THREE.MeshStandardMaterial({ color: C(hex), roughness: o.r == null ? .5 : o.r, metalness: o.m || 0, emissive: C(o.e == null ? 0 : o.e), emissiveIntensity: o.ei || 0, envMapIntensity: o.env == null ? .7 : o.env });
      m.userData = { ei0: o.ei || 0, c0: m.color.clone(), env0: m.envMapIntensity, dyn: o.dyn ? 1 : 0 }; if (curMats) curMats.push(m); return m; }
    function GLOW(hex, ei, o) { o = o || {}; o.e = hex; o.ei = ei; if (o.r == null) o.r = .4; return M(hex, o); } // a surface that reads as its colour and blooms a little

    /* ---------- image-based light: a small studio, rendered once ---------- */
    (function () { var es = new THREE.Scene(), sg = new THREE.SphereGeometry(60, 32, 16), col = [], p = sg.attributes.position, q, y;
      for (q = 0; q < p.count; q++) { y = p.getY(q) / 60; var k = sm(y, -.3, .9); col.push(lp(.003, .016, k), lp(.007, .038, k), lp(.0065, .035, k)); }
      sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); es.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      function panel(w, h, x, y2, z, r, g, b) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y2, z); m.lookAt(0, 0, 0); es.add(m); }
      panel(30, 18, -22, 34, 26, 4.2, 3.1, 2.0);   // warm key, high front left
      panel(20, 30, 40, 12, -22, 1.2, 2.6, 2.8);   // cool rim, back right
      panel(60, 4, 0, 5, 50, 1.6, .85, .35);       // low warm strip in front
      panel(26, 12, -40, 4, -18, .5, 1.0, 1.0);    // soft cool fill, left back
      var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .035).texture; pm.dispose(); })();

    /* ---------- lights ---------- */
    scene.add(new THREE.HemisphereLight(0x9fd6cf, 0x05100f, .22));
    var key = new THREE.DirectionalLight(0xffe6c8, 1.25); key.castShadow = true; key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 3.5;
    var sc = key.shadow.camera; sc.left = -6.5; sc.right = 6.5; sc.top = 7; sc.bottom = -5; sc.near = 2; sc.far = 46; scene.add(key); scene.add(key.target);
    var pool = new THREE.PointLight(0xff9a3c, 0, 13, 2); scene.add(pool); // warm pool of light on the active station

    /* ---------- shapes ---------- */
    function rrShape(w, h, r) { var s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
    function slab(w, h, d, r) { var g = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; }
    function block(w, d, h, r) { var g = new THREE.ExtrudeGeometry(rrShape(w, d, r), { depth: h - .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, .05, 0); return g; }
    function starShape(R, n, k) { var s = new THREE.Shape(); for (var q = 0; q < n * 2; q++) { var a = Math.PI / 2 + q * Math.PI / n, rr = q % 2 ? R * k : R, x = rr * Math.cos(a), y = rr * Math.sin(a); if (q) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; }
    function sparkShape(R) { var s = new THREE.Shape(), c = R * .13; s.moveTo(0, R); s.quadraticCurveTo(c, c, R, 0); s.quadraticCurveTo(c, -c, 0, -R); s.quadraticCurveTo(-c, -c, -R, 0); s.quadraticCurveTo(-c, c, 0, R); return s; }
    function pinShape() { var s = new THREE.Shape(), q, th, x, y; // the logo's P-pin: 48 wide, 75 tall, tip at (2.6, -6)
      for (q = 0; q <= 64; q++) { th = (180 + 283.25 * q / 64) * Math.PI / 180; x = 24 + 24 * Math.cos(th); y = 45 - 24 * Math.sin(th); if (q) s.lineTo(x, y); else s.moveTo(x, y); }
      s.lineTo(18.5, 14); s.lineTo(2.6, -6); s.lineTo(0, 9); s.closePath();
      var h = new THREE.Path(); h.absarc(24, 45, 8.2, 0, TAU, true); s.holes.push(h); return s; }
    var starG = new THREE.ExtrudeGeometry(starShape(.36, 5, .5), { depth: .08, bevelEnabled: true, bevelThickness: .09, bevelSize: .08, bevelSegments: 5 }); starG.translate(0, 0, -.04);
    var sparkG = new THREE.ExtrudeGeometry(sparkShape(.62), { depth: .12, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 3, curveSegments: 12 }); sparkG.translate(0, 0, -.06);
    var pinRaw = new THREE.ExtrudeGeometry(pinShape(), { depth: 8, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 2.0, bevelSegments: 6, curveSegments: 28 });
    var pinG = pinRaw.clone(); pinG.translate(-24, 6, -4);      // origin: bottom centre
    var pinGc = pinRaw.clone(); pinGc.translate(-24, -31.5, -4); // origin: centre
    function box(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
    function lbox(w, h, d) { var g = new THREE.BoxGeometry(w, h, d); g.translate(w / 2, 0, 0); return g; } // grows from its left edge
    function txTex(str, px, wgt, w, h) { var c = document.createElement('canvas'); c.width = w || 128; c.height = h || 128; var x = c.getContext('2d'); function draw() { x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.font = (wgt || 800) + ' ' + px + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(str, c.width / 2, c.height * .54); }
      draw(); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; redraws.push(function () { draw(); t.needsUpdate = true; }); return t; }

    /* ---------- the ring: one broad track of dark glass with two rails of light ---------- */
    var tilt = new THREE.Group(), spin = new THREE.Group(); scene.add(tilt); tilt.add(spin);
    function bandGeo(segs) { var PF = [[R1, -.55], [R1, -.08], [R1 + .08, 0], [R2 - .08, 0], [R2, -.08], [R2, -.55]], pos = [], nor = [], ab = [], idx = [], e, q, a, v = 0;
      for (e = 0; e < 5; e++) { var p0 = PF[e], p1 = PF[e + 1], dr = p1[0] - p0[0], dy = p1[1] - p0[1], ln = Math.hypot(dr, dy), top = e === 2; dr /= ln; dy /= ln;
        for (q = 0; q <= segs; q++) { a = q / segs * TAU; var rx = Math.sin(a), rz = Math.cos(a), nx = -dy * rx, ny = dr, nz = -dy * rz, t = q / segs;
          pos.push(p0[0] * rx, p0[1], p0[0] * rz, p1[0] * rx, p1[1], p1[0] * rz); nor.push(nx, ny, nz, nx, ny, nz);
          var fz = top ? 0 : (e === 1 || e === 3 ? 1 : 2); ab.push(t, (p0[0] - R1) / (R2 - R1), fz, t, (p1[0] - R1) / (R2 - R1), fz); }
        for (q = 0; q < segs; q++) { var b = v + q * 2; idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } v += (segs + 1) * 2; }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(ab, 3)); g.setIndex(idx); return g; }
    var BU = { uArc: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uHead: { value: 0 }, uLap: { value: -1 } };
    var bandM = new THREE.MeshStandardMaterial({ color: C(0x0C1E1C), roughness: .24, metalness: .6, envMapIntensity: 1.0 });
    bandM.onBeforeCompile = function (sh) { for (var k in BU) sh.uniforms[k] = BU[k];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aB; varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aB;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uArc; uniform float uGlow; uniform float uTime; uniform float uHead; uniform float uLap; varying vec3 vB;')
        .replace('#include <emissivemap_fragment>', ['#include <emissivemap_fragment>',
          'float czLit = 1. - smoothstep(uArc - .002, uArc + .002, vB.x);',
          'float czE = min(vB.y, 1. - vB.y); float czTop = 1. - step(.5, vB.z); float czWall = step(1.5, vB.z); float czCh = step(.5, vB.z) * (1. - czWall);',
          'float czRail = (1. - smoothstep(.007, .013, abs(czE - .075))) * czTop;',
          'float czBeads = pow(.5 + .5 * sin((vB.x * 28. - uTime * .55) * 6.2832), 14.);',
          'float czSpill = exp(-max(czE - .075, 0.) * 13.) * czTop;',
          'float czDx = abs(vB.x - uArc); czDx = min(czDx, 1. - czDx); float czHead = exp(-czDx * 150.) * uHead;',
          'float czDl = abs(vB.x - fract(uLap)); czDl = min(czDl, 1. - czDl); float czLap = exp(-czDl * 34.) * step(0., uLap);',
          
          'vec3 czSun = vec3(.855, .254, .033); vec3 czHot = vec3(1., .70, .36);',
          'vec3 czEm = czSun * czRail * czLit * (2.4 + 4.5 * czBeads + 3.0 * uGlow + 8.0 * czLap);',
          'czEm += vec3(.045, .08, .075) * czRail * (1. - czLit);',
          'czEm += czSun * czSpill * czLit * (.09 + .16 * uGlow + .5 * czLap) + czSun * czTop * czLit * uGlow * (.55 + .25 * czBeads);',
          'czEm += czSun * czLit * (czCh * (1.5 + 2.0 * uGlow + 5.0 * czLap) + czWall * (.02 + .16 * uGlow + .45 * czLap));',
          'czEm += czHot * czHead * (1.6 * czTop * (.2 + .8 * czSpill) + 6. * czRail + 3. * czCh + .3 * czWall);',
          
          'totalEmissiveRadiance += czEm;'].join('\n')); };
    var band = new THREE.Mesh(bandGeo(mobile ? 240 : 360), bandM); band.receiveShadow = true; spin.add(band);
    /* a faint street grid inside the ring: the circle sits on the map */
    var gridM = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uR: { value: R1 - .2 } }, transparent: true, depthWrite: false, extensions: { derivatives: true },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uK; uniform float uR; varying vec2 vP; void main(){ float r = length(vP) / uR; vec2 q = vP / 1.05; vec2 g = abs(fract(q - .5) - .5) / fwidth(q); float line = 1. - min(min(g.x, g.y), 1.); float a = line * (1. - smoothstep(.15, 1., r)) * (.07 + .2 * uK); gl_FragColor = vec4(vec3(.9, .5, .2) * (.5 + 1.2 * uK), a); }' });
    var grid = new THREE.Mesh(new THREE.CircleGeometry(R1 - .2, 72), gridM); grid.rotation.x = -Math.PI / 2; grid.position.y = -.3; spin.add(grid);

    /* ---------- sparks: one small pool of additive points, world space ---------- */
    var SN = 320, sP = new Float32Array(SN * 3), sC = new Float32Array(SN * 3), sS = new Float32Array(SN), sV = new Float32Array(SN * 3), sC0 = new Float32Array(SN * 3), sS0 = new Float32Array(SN), sL = new Float32Array(SN), sLm = new Float32Array(SN), sI = 0, sLive = 0;
    var spG = new THREE.BufferGeometry(); spG.setAttribute('position', new THREE.BufferAttribute(sP, 3)); spG.setAttribute('aC', new THREE.BufferAttribute(sC, 3)); spG.setAttribute('aS', new THREE.BufferAttribute(sS, 1));
    var spM = new THREE.ShaderMaterial({ uniforms: { uPx: { value: 600 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: 'attribute vec3 aC; attribute float aS; varying vec3 vC; uniform float uPx; void main(){ vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aS * uPx / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; void main(){ float a = smoothstep(.5, .0, length(gl_PointCoord - .5)); gl_FragColor = vec4(vC * a * a, 0.); }' });
    var sparks = new THREE.Points(spG, spM); sparks.frustumCulled = false; scene.add(sparks);
    var V3 = new THREE.Vector3(), SUNL = C(SUN), HOTL = new THREE.Color(1, .72, .4);
    function emit(x, y, z, n, spd, col, size, life, up) { if (FREEZE) return; for (var q = 0; q < n; q++) { var k = sI; sI = (sI + 1) % SN; var a = Math.random() * TAU, b = Math.acos(2 * Math.random() - 1), s = spd * (.35 + .65 * Math.random());
        sP[k * 3] = x; sP[k * 3 + 1] = y; sP[k * 3 + 2] = z; sV[k * 3] = s * Math.sin(b) * Math.cos(a); sV[k * 3 + 1] = s * Math.cos(b) * .8 + (up || 0); sV[k * 3 + 2] = s * Math.sin(b) * Math.sin(a);
        var g = 2.2 + 2.4 * Math.random(); sC0[k * 3] = col.r * g; sC0[k * 3 + 1] = col.g * g; sC0[k * 3 + 2] = col.b * g; sS0[k] = size * (.5 + Math.random()); sL[k] = sLm[k] = life * (.6 + .5 * Math.random()); } sLive = 1; }
    function stepSparks(dt) { if (!sLive) return; var any = 0, k, f; for (k = 0; k < SN; k++) { if (sL[k] <= 0) { sS[k] = 0; continue; } any = 1; sL[k] -= dt; f = Math.max(0, sL[k] / sLm[k]);
        sV[k * 3] *= 1 - 2.4 * dt; sV[k * 3 + 1] = sV[k * 3 + 1] * (1 - 2.4 * dt) - 2.6 * dt; sV[k * 3 + 2] *= 1 - 2.4 * dt; sP[k * 3] += sV[k * 3] * dt; sP[k * 3 + 1] += sV[k * 3 + 1] * dt; sP[k * 3 + 2] += sV[k * 3 + 2] * dt;
        sS[k] = sS0[k] * (.35 + .65 * f); sC[k * 3] = sC0[k * 3] * f * f; sC[k * 3 + 1] = sC0[k * 3 + 1] * f * f; sC[k * 3 + 2] = sC0[k * 3 + 2] * f * f; }
      spG.attributes.position.needsUpdate = spG.attributes.aC.needsUpdate = spG.attributes.aS.needsUpdate = true; sLive = any; }

    /* ---------- the seven scenes. Each returns upd(u, t, pu): u runs 0 → 1 on its own clock, pu = u at the last frame ---------- */
    function hit(pu, u, th) { return pu < th && u >= th; }
    function s1(g, fx) { // Google profile and reviews: three stars become five, the reviews pile up
      var stars = [], cards = [], q, c0 = C(0x1A3531), c1 = C(SUN), CP = [[-.28, 2.02, .1, .035], [.3, 1.24, .5, -.03], [-.1, .5, .88, .02]], cardG = slab(2.5, .64, .09, .16), avG = new THREE.CylinderGeometry(.2, .2, .06, 28);
      for (q = 0; q < 5; q++) { var m = new THREE.Mesh(starG, M(0x1A3531, { r: .26, m: .3, e: SUN, env: 1.1, dyn: 1 })); m.position.set((q - 2) * .92, 3.2, .3); g.add(m); stars.push(m); }
      for (q = 0; q < 3; q++) { var c = new THREE.Group(); c.add(new THREE.Mesh(cardG, M(0xE9E2D8, { r: .75, env: .35 })));
        var av = new THREE.Mesh(avG, M(SLAB2, { r: .5 })); av.rotation.x = Math.PI / 2; av.position.set(-.92, 0, .07); c.add(av);
        for (var w = 0; w < 5; w++) { var ms = new THREE.Mesh(starG, GLOW(SUN, .5)); ms.scale.setScalar(.2); ms.position.set(-.52 + w * .2, .12, .08); c.add(ms); }
        var l = new THREE.Mesh(box(1.25, .07, .03), M(0x9AA8A3)); l.position.set(.1, -.14, .06); c.add(l);
        c.position.set(CP[q][0], CP[q][1], CP[q][2]); c.rotation.z = CP[q][3]; g.add(c); cards.push(c); }
      return function (u, t, pu) { var q, k, a, wv = sm(u, .8, 1);
        for (q = 0; q < 5; q++) { k = q < 3 ? 1 : sm(u, q === 3 ? .3 : .6, q === 3 ? .42 : .72); var m = stars[q], hop = Math.sin(Math.PI * cl(wv * 1.9 - q * .22, 0, 1));
          m.material.color.copy(c0).lerp(c1, k); m.material.userData.ei = .95 * k + 1.5 * Math.sin(Math.PI * k) + .5 * hop;
          m.rotation.y = (1 - back(cl(k, 0, 1))) * -TAU + .14 * Math.sin(t * 1.3 + q); m.rotation.z = .05 * Math.sin(t * 1.1 + q * 2);
          m.scale.setScalar(1 + .5 * Math.sin(Math.PI * k) + .12 * hop); m.position.y = 3.2 + .07 * Math.sin(t * 1.7 + q * .9) + .3 * hop; }
        if (hit(pu, u, .38)) fx(.92, 3.2, .3, 22, 3.2, SUNL, .2, .8); if (hit(pu, u, .68)) fx(1.84, 3.2, .3, 34, 3.8, HOTL, .22, .9);
        for (q = 0; q < 3; q++) { a = q === 0 ? 1 : sm(u, q === 1 ? .1 : .44, q === 1 ? .3 : .64); var c = cards[q]; c.visible = a > .001; c.scale.setScalar(Math.max(.001, back(a))); c.position.set(CP[q][0], CP[q][1] - (1 - eo(a)) * .7 + .03 * Math.sin(t * 1.4 + q * 2), CP[q][2] - (1 - eo(a)) * 1.2); c.rotation.x = (1 - eo(a)) * .7; } }; }
    function s2(g, fx) { // better ranking: the pin climbs the podium, 3 → 2 → 1
      var HH = [.62, 1.16, 1.74], XX = [-1.34, 0, 1.34], q, top, numTop, c0 = C(SLAB2), c1 = C(SUN);
      for (q = 0; q < 3; q++) { var last = q === 2, b = new THREE.Mesh(block(1.26, 1.3, HH[q], .14), M(last ? SLAB2 : SLAB, last ? { r: .45, e: SUN, dyn: 1 } : { r: .45, env: .9 })); b.position.x = XX[q]; g.add(b); if (last) top = b;
        var n = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: txTex(String(3 - q), 104), transparent: true, depthWrite: false, color: C(0xB9C7C2) })); n.position.set(XX[q], HH[q] * .5, .725); g.add(n); if (last) numTop = n; }
      var pin = new THREE.Mesh(pinG, GLOW(SUN, .85, { r: .3, env: 1 })), S0 = 1.3 / 75; g.add(pin);
      var PP = [[-2.62, 0], [XX[0], HH[0]], [XX[1], HH[1]], [XX[2], HH[2]]], SEG = [[.06, .26], [.34, .54], [.62, .82]], nA = C(0xB9C7C2), nB = C(INK);
      return function (u, t, pu) { var x = PP[0][0], y = 0, sy = 1, lean = 0, q, e;
        for (q = 0; q < 3; q++) { e = cl((u - SEG[q][0]) / (SEG[q][1] - SEG[q][0]), 0, 1); if (e <= 0) break; var ee = eio(e); x = lp(PP[q][0], PP[q + 1][0], ee); y = lp(PP[q][1], PP[q + 1][1], ee) + 1.15 * Math.sin(Math.PI * e); sy = 1 + .22 * Math.sin(Math.PI * e) - .2 * Math.sin(Math.PI * cl((e - .86) / .14, 0, 1)); lean = -.3 * Math.sin(TAU * e);
          if (hit(pu, u, SEG[q][1])) fx(PP[q + 1][0], PP[q + 1][1] + .1, .2, q === 2 ? 40 : 10, q === 2 ? 4 : 2, q === 2 ? HOTL : SUNL, .2, q === 2 ? 1 : .5, q === 2 ? 1.5 : .6); }
        var win = sm(u, .82, .9), w2 = sm(u, .86, 1), jump = Math.abs(Math.sin(Math.PI * 2 * w2)) * .28 * (1 - w2);
        pin.position.set(x + .1, y + jump + .02, .12); pin.scale.set(S0 / Math.sqrt(sy), S0 * sy, S0); pin.rotation.z = lean; pin.rotation.y = .2 * Math.sin(t * 1.1) * win;
        top.material.color.copy(c0).lerp(c1, win); top.material.userData.ei = .7 * win + 1.2 * Math.sin(Math.PI * win); numTop.material.color.copy(nA).lerp(nB, win); }; }
    function s3(g, fx) { // seen in AI answers: the AI thinks, then answers with our pin
      var sp = new THREE.Mesh(sparkG, GLOW(CREAM, 1.5, { r: .3 })); sp.position.set(-1.5, 3.02, .2); g.add(sp);
      var sp2 = new THREE.Mesh(sparkG, GLOW(SUN, 1.6)); sp2.scale.setScalar(.38); sp2.position.set(-.82, 3.52, .2); g.add(sp2);
      var dots = [], q; for (q = 0; q < 3; q++) { var d = new THREE.Mesh(new THREE.SphereGeometry(.105, 18, 12), GLOW(SUN, 1.4)); d.position.set(-.55 + q * .36, 2.95, .2); g.add(d); dots.push(d); }
      var card = new THREE.Group(), frame = new THREE.Mesh(slab(3.56, 1.78, .06, .32), GLOW(SUN, .3)); frame.position.z = -.05; card.add(frame); card.add(new THREE.Mesh(slab(3.42, 1.64, .16, .27), M(SLAB, { r: .28, m: .3, env: 1.1 })));
      var pin = new THREE.Mesh(pinG, GLOW(SUN, .9, { r: .3, env: 1 })); pin.scale.setScalar(1.06 / 75); card.add(pin);
      var LL = [[1.5, .18, -.2, .3, CREAM], [1.85, .1, -.2, -.04, DIMC], [1.2, .1, -.2, -.32, DIMC]], lines = [];
      LL.forEach(function (a) { var l = new THREE.Mesh(lbox(a[0], a[1], .04), a[4] === CREAM ? GLOW(CREAM, .55, { r: .6 }) : M(a[4])); l.position.set(a[2], a[3], .12); card.add(l); lines.push(l); });
      g.add(card);
      return function (u, t, pu) { var th = sm(u, 0, .06) * (1 - sm(u, .3, .36)), q;
        for (q = 0; q < 3; q++) { dots[q].visible = th > .01; dots[q].scale.setScalar(Math.max(.01, th)); dots[q].position.y = 2.95 + .2 * Math.abs(Math.sin(t * 5.5 + q * .9)); }
        var a = sm(u, .3, .56), fl = Math.sin(Math.PI * sm(u, .28, .5));
        sp.rotation.y = t * (1.0 + 3 * th); sp.scale.setScalar(1 + .14 * Math.sin(t * 6) * th + .35 * fl); sp.material.userData.ei = 1.5 + 2.5 * fl; sp2.rotation.y = -t * 1.6; sp2.position.y = 3.52 + .06 * Math.sin(t * 2);
        card.visible = a > .001; card.scale.setScalar(Math.max(.001, back(a))); card.position.set(lp(-1.2, .22, eo(a)), lp(2.7, 1.38, eo(a)), .25); card.rotation.y = (1 - eo(a)) * -.5 + .05 * Math.sin(t * .8); card.rotation.x = -.06;
        var pk = cl((u - .54) / .22, 0, 1); pin.visible = pk > 0; pin.position.set(-1.16, -.54 + (1 - bounce(pk)) * 1.5, .16); if (hit(pu, u, .64)) fx(-.95, 1.2, .5, 26, 3, HOTL, .18, .8, .8);
        for (q = 0; q < 3; q++) lines[q].scale.x = Math.max(.001, eo(sm(u, .6 + q * .08, .78 + q * .08)));
        frame.material.userData.ei = .25 + 1.1 * sm(u, .6, .8) + .2 * Math.sin(t * 2.2) * sm(u, .8, 1); }; }
    function s4(g, fx) { // more visits to the site: streaks of light fly into the screen, the traffic rises
      var root = new THREE.Group(); root.position.set(0, 1.95, 0); root.rotation.x = -.1; g.add(root);
      root.add(new THREE.Mesh(slab(3.7, 2.5, .14, .2), M(SLAB, { r: .24, m: .35, env: 1.2 }))); var top = new THREE.Mesh(slab(3.7, .36, .05, .14), M(SLAB2, { r: .4 })); top.position.set(0, 1.07, .09); root.add(top);
      var q; for (q = 0; q < 3; q++) { var d = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 8), q ? M(DIMC) : GLOW(SUN, 1.2)); d.position.set(-1.6 + q * .17, 1.07, .14); root.add(d); }
      var pill = new THREE.Mesh(slab(1.7, .15, .03, .07), M(DIMC)); pill.position.set(.25, 1.07, .13); root.add(pill);
      var h1 = new THREE.Mesh(lbox(1.25, .17, .04), GLOW(CREAM, .5, { r: .6 })); h1.position.set(-1.55, .52, .1); root.add(h1); var h2 = new THREE.Mesh(lbox(.95, .09, .04), M(DIMC)); h2.position.set(-1.55, .26, .1); root.add(h2);
      var btn = new THREE.Mesh(slab(.72, .25, .06, .12), GLOW(SUN, 1.1)); btn.position.set(-1.19, -.1, .11); root.add(btn);
      var bars = [], HB = [.32, .5, .44, .78, 1.02, 1.42], bg = box(.21, 1, .14); bg.translate(0, .5, 0);
      for (q = 0; q < 6; q++) { var b = new THREE.Mesh(bg, GLOW(SUN, .7)); b.position.set(.02 + q * .29, -1.05, .15); root.add(b); bars.push(b); }
      var NV = 8, TR = 4, vs = [], S = [], sg0 = new THREE.SphereGeometry(.075, 12, 10);
      for (q = 0; q < NV; q++) { var th = (-78 + q * 22 + (q % 2) * 9) * Math.PI / 180, arr = []; for (var w = 0; w < TR; w++) { var v = new THREE.Mesh(sg0, GLOW(w ? SUN : CREAM, w ? 2.2 : 3.2)); v.scale.setScalar(1 - w * .2); v.userData.ns = 1; root.add(v); arr.push(v); }
        vs.push(arr); S.push([3.6 * Math.sin(th), -.6 + 1.1 * ((q * 7) % 5) / 4, 2.6 * Math.cos(th) + 1.4, -.9 + ((q * 5) % 8) * .28, -.2 + ((q * 3) % 5) * .2]); }
      function path(o, s, e) { e = cl(e, 0, 1); var k = eio(e); o.position.set(lp(s[0], s[3], k), lp(s[1], s[4], k) + .7 * Math.sin(Math.PI * e), lp(s[2], .16, k)); }
      return function (u, t, pu) { var q, w, a;
        for (q = 0; q < 6; q++) bars[q].scale.y = Math.max(.02, HB[q] * back(cl(u * 1.5 - .25 - q * .11, 0, 1)));
        for (q = 0; q < NV; q++) { var t0 = .04 + q * .095; a = (u - t0) / .3; for (w = 0; w < TR; w++) { var aw = a - w * .07, o = vs[q][w]; o.visible = aw > 0 && aw < 1; if (o.visible) path(o, S[q], aw); } if (hit(pu, u, t0 + .3)) fx(S[q][3], S[q][4] + 1.95, .3, 5, 1.2, SUNL, .12, .4); }
        btn.material.userData.ei = 1.1 + .9 * Math.abs(Math.sin(t * 2.4)) * sm(u, .5, .9); }; }
    function s5(g, fx) { // more bookings in the app: the calendar fills, day after day
      var root = new THREE.Group(); root.position.set(0, 1.82, -.1); root.rotation.x = -.34; g.add(root);
      root.add(new THREE.Mesh(slab(3.5, 2.8, .16, .2), M(SLAB, { r: .3, m: .3, env: 1.1 }))); var head = new THREE.Mesh(slab(3.5, .5, .07, .16), GLOW(SUN, .6)); head.position.set(0, 1.15, .1); root.add(head);
      var q; for (q = 0; q < 2; q++) { var rg = new THREE.Mesh(new THREE.TorusGeometry(.14, .04, 10, 20), M(CREAM, { r: .3, m: .6, env: 1.2 })); rg.rotation.y = Math.PI / 2; rg.position.set(q ? .95 : -.95, 1.42, .04); root.add(rg); }
      var tiles = [], tg = box(.37, .35, .1), ORDER = [3, 9, 15, 5, 11, 19, 1, 8, 22, 13, 25, 17, 6, 20, 10, 27, 4, 23, 14, 2], rank = [];
      for (q = 0; q < 28; q++) { var tl = new THREE.Mesh(tg, M(SLAB2, { r: .45, e: SUN, dyn: 1 })); tl.position.set(((q % 7) - 3) * .455, .56 - Math.floor(q / 7) * .455, .12); root.add(tl); tiles.push(tl); rank[q] = ORDER.indexOf(q); }
      var c0 = C(SLAB2), c1 = C(SUN);
      return function (u, t, pu) { var n = eio(sm(u, .04, .8)) * 20, sweep = lp(-4.5, 4.5, sm(u, .8, 1)), q, a;
        for (q = 0; q < 28; q++) { a = rank[q] < 0 ? 0 : cl(n - rank[q], 0, 1); var m = tiles[q], col = (q % 7) - 3, sw = Math.exp(-Math.pow(col - sweep, 2) * .9) * (u > .8 && u < 1 ? 1 : 0), on = sm(a, .4, .6);
          m.material.color.copy(c0).lerp(c1, on); m.material.userData.ei = (.6 + 1.4 * Math.sin(Math.PI * a) + 1.3 * sw) * on; m.rotation.x = Math.PI * eo(a); m.position.z = .12 + .32 * Math.sin(Math.PI * a) + .07 * sw; }
        if (hit(pu, u, .8)) fx(0, 3.4, 0, 30, 3.4, HOTL, .2, .9, 1); }; }
    function s6(g, fx) { // more customers: people walk in from both sides and gather around the pin
      var pin = new THREE.Mesh(pinG, GLOW(SUN, .85, { r: .3, env: 1 })), S0 = 2.5 / 75; pin.position.set(.1, 0, -.5); g.add(pin);
      var pf = [[0, 0], [.16, 0], [.2, .06], [.2, .36], [.13, .56], [0, .6]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), bodyG = new THREE.LatheGeometry(pf, 20), headG = new THREE.SphereGeometry(.15, 18, 14), ppl = [], q;
      var TG = [[-1.3, .55], [1.25, .6], [-.55, 1.05], [.6, 1.1], [-1.95, .1], [1.95, .2], [0, 1.5], [-1.2, 1.5], [1.25, 1.55], [-.1, .45]];
      for (q = 0; q < TG.length; q++) { var p = new THREE.Group(), mm = M(q % 4 === 3 ? 0xF7C08A : CREAM, { r: .55, env: .6, e: CREAM, ei: .12 }); p.add(new THREE.Mesh(bodyG, mm)); var h = new THREE.Mesh(headG, mm); h.position.y = .78; p.add(h); p.scale.setScalar(.92 + ((q * 3) % 4) * .05); g.add(p);
        ppl.push({ g: p, x0: (q % 2 ? 1 : -1) * (3.7 + (q % 3) * .3), z0: .6 + ((q * 5) % 4) * .3, x1: TG[q][0], z1: TG[q][1], s: p.scale.x }); }
      return function (u, t, pu) { var arrived = 0, wv = sm(u, .84, 1);
        ppl.forEach(function (p, q) { var a = sm(u, .04 + q * .07, .34 + q * .07), e = eio(a), hop = a < 1 ? .16 * Math.abs(Math.sin(a * Math.PI * 5)) : .22 * Math.sin(Math.PI * cl(wv * 2.2 - q * .12, 0, 1)); arrived += a >= 1 ? 1 : 0;
          p.g.visible = a > .001; p.g.scale.setScalar(p.s * Math.min(1, a * 6 + .001)); p.g.position.set(lp(p.x0, p.x1, e), hop, lp(p.z0, p.z1, e)); p.g.rotation.z = a < 1 ? .12 * Math.sin(a * Math.PI * 5) * (p.x0 > 0 ? 1 : -1) : 0; if (hit(pu, u, .34 + q * .07)) fx(.1, 1.8, -.3, 5, 1.5, SUNL, .14, .5); });
        var beat = Math.sin(Math.PI * cl(((u - .04) * 14.3) % 1, 0, 1)) * (u > .34 && u < 1 ? 1 : 0);
        pin.scale.setScalar(S0 * (1 + .05 * beat + .03 * Math.sin(t * 1.6))); pin.rotation.y = .3 * Math.sin(t * .9); pin.material.userData.ei = .85 + .08 * arrived + .6 * beat; }; }
    function s7(g, fx) { // more revenue: the coins rain down and the stack triples
      var coinG = new THREE.CylinderGeometry(.47, .47, .16, 36), coinM = M(GOLD, { m: 1, r: .22, env: 1.5, e: 0xD98A00, ei: .35 }), rimM = M(0xFFDD8A, { m: 1, r: .3, env: 1.4, e: 0xD98A00, ei: .3 }), coins = [], XS = [-1.14, 0, 1.14], NS = [3, 6, 9], k = 0, s, q, inG = new THREE.CylinderGeometry(.33, .33, .17, 28);
      for (s = 0; s < 3; s++) for (q = 0; q < NS[s]; q++) { var c = new THREE.Group(); c.add(new THREE.Mesh(coinG, coinM)); c.add(new THREE.Mesh(inG, rimM)); c.position.set(XS[s] + ((q * 7) % 5 - 2) * .012, .09 + q * .205, .15 + ((q * 3) % 5 - 2) * .012); g.add(c); coins.push({ m: c, y: .09 + q * .205, k: s === 0 ? -1 : k++, top: q === NS[s] - 1, x: XS[s] }); }
      var lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: txTex('×3', 150, 800, 384, 192), transparent: true, opacity: 0, depthWrite: false, color: new THREE.Color(2.4, 1.5, .45) })); lab.position.set(1.14, 2.85, .2); g.add(lab);
      return function (u, t, pu) { coins.forEach(function (c) { if (c.k < 0) return; var t0 = .05 + c.k * .047, a = cl((u - t0) / .2, 0, 1); c.m.visible = a > 0; c.m.position.y = c.y + (1 - bounce(a)) * 3.4; c.m.rotation.x = (1 - eo(a)) * 2.2; if (c.top && hit(pu, u, t0 + .1)) fx(c.x, c.y + .2, .3, 16, 2.6, HOTL, .16, .7, .8); });
        var la = sm(u, .82, .94); lab.material.opacity = la; var ls = Math.max(.01, back(la)) * (1 + .04 * Math.sin(t * 3)); lab.scale.set(2.2 * ls, 1.1 * ls, 1); if (hit(pu, u, .84)) fx(1.14, 2.85, .3, 36, 3.6, HOTL, .2, 1, .6); }; }

    /* ---------- stations ---------- */
    var builders = [s1, s2, s3, s4, s5, s6, s7], DUR = [2.5, 2.7, 2.5, 2.5, 2.4, 2.7, 2.6], stations = [], numG = new THREE.PlaneGeometry(.95, 1.3), nOff = C(0x4F6661), nOn = new THREE.Color(1.9, .58, .08);
    function mkFx(sg) { return function (x, y, z, n, spd, col, size, life, up) { V3.set(x * PS, y * PS, z * PS); sg.updateMatrixWorld(true); V3.applyMatrix4(sg.matrixWorld); emit(V3.x, V3.y, V3.z, n, spd, col, size, life, up); }; }
    for (j = 0; j < N; j++) { var a = j * TAU / N, sg = new THREE.Group(); sg.position.set(RR * Math.sin(a), 0, RR * Math.cos(a)); sg.rotation.y = a; spin.add(sg);
      var props = new THREE.Group(); sg.add(props); curMats = []; var upd = builders[j](props, mkFx(sg));
      props.traverse(function (o) { if (o.isMesh && !o.userData.ns && !o.material.transparent) o.castShadow = true; });
      var num = new THREE.Mesh(numG, new THREE.MeshBasicMaterial({ map: txTex(String(j + 1), 108), transparent: true, depthWrite: false, color: nOff.clone() })); num.rotation.x = -Math.PI / 2; num.position.set(1.85, .02, 1.62); sg.add(num);
      stations.push({ a: a, g: sg, props: props, upd: upd, mats: curMats, num: num, u: 0, pu: 0 }); }
    curMats = null;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { redraws.forEach(function (f) { f(); }); if (FREEZE) render(2, 0); });

    /* ---------- finale: the P ---------- */
    var bigS = R1 * 1.2 / 75, bigPin = new THREE.Mesh(pinGc, new THREE.MeshStandardMaterial({ color: C(SUN), emissive: C(SUN), emissiveIntensity: .9, roughness: .28, metalness: .1, envMapIntensity: 1.1 })); bigPin.visible = false; scene.add(bigPin);

    /* ---------- post: HDR scene → bloom → grade. The page shows through wherever the scene is empty. ---------- */
    var HF = isGL2 || renderer.extensions.get('OES_texture_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    var rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: HF };
    var rtS = isGL2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(4, 4, rtOpt) : new THREE.WebGLRenderTarget(4, 4, rtOpt); if (rtS.samples !== undefined) rtS.samples = mobile ? 2 : 4;
    var rtA = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtB = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtC = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtD = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtE = new THREE.WebGLRenderTarget(4, 4, rtOpt);
    var qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qScene.add(quad);
    var VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    function QM(u, fs) { var m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs }); m.blending = THREE.NoBlending; m.depthTest = false; m.depthWrite = false; return m; }
    var mBright = QM({ t: { value: null }, th: { value: 1.75 } }, 'uniform sampler2D t; uniform float th; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); float k = max(0., l - th) / max(l, 1e-4); gl_FragColor = vec4(min(c * k, vec3(24.)), 1.); }');
    var mBlur = QM({ t: { value: null }, dir: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * .227; c += texture2D(t, vUv + dir * 1.3846).rgb * .3162; c += texture2D(t, vUv - dir * 1.3846).rgb * .3162; c += texture2D(t, vUv + dir * 3.2308).rgb * .0703; c += texture2D(t, vUv - dir * 3.2308).rgb * .0703; gl_FragColor = vec4(c, 1.); }');
    var mComp = QM({ tS: { value: null }, tB1: { value: null }, tB2: { value: null }, tB3: { value: null }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uExp: { value: 1 }, uFlash: { value: 0 } }, [
      'uniform sampler2D tS; uniform sampler2D tB1; uniform sampler2D tB2; uniform sampler2D tB3; uniform float uT; uniform float uExp; uniform float uFlash; uniform vec2 uRes; varying vec2 vUv;',
      'float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'void main(){ vec4 s = texture2D(tS, vUv); vec3 bl = texture2D(tB1, vUv).rgb * .3 + texture2D(tB2, vUv).rgb * .3 + texture2D(tB3, vUv).rgb * .38;',
      ' vec3 c = max((s.rgb + bl * (1. + uFlash)) * uExp, 0.); float m = max(c.r, max(c.g, c.b)); float tm = 1. - exp(-m * 1.08);',  // hue-preserving: the brand orange stays the brand orange
      ' c = m > 1e-5 ? c * (tm / m) : vec3(0.); c = mix(c, tm * vec3(1., .88, .66), smoothstep(3.2, 14., m) * .55);',                                   // only the hottest cores go towards white
      ' c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(vec3(.0031308), c));',
      ' float lum = max(c.r, max(c.g, c.b)); c += (h(vUv * uRes + fract(uT) * 91.) - .5) * .026 * smoothstep(0., .12, lum);',
      ' gl_FragColor = vec4(max(c, 0.), clamp(s.a, 0., 1.)); }'].join('\n'));
    function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qScene, qCam); }
    function blur(src, tmp, dst, s) { mBlur.uniforms.t.value = src.texture; mBlur.uniforms.dir.value.set(s / tmp.width, 0); pass(mBlur, tmp); mBlur.uniforms.t.value = tmp.texture; mBlur.uniforms.dir.value.set(0, s / dst.height); pass(mBlur, dst); }
    /* fog fades the far side of the ring into the page's own colour, after grading */
    var bgL = C(0x0B1A19), bgm = Math.max(bgL.r, bgL.g, bgL.b), fk = -Math.log(1 - bgm) / 1.08 / bgm; scene.fog = new THREE.Fog(new THREE.Color(bgL.r * fk, bgL.g * fk, bgL.b * fk), 10, 60);

    /* ---------- choreography: the scroll only says which step; everything else runs on the clock ---------- */
    var tgt = { fs: 0, uf: 0 }, ang = 0, om = 0, finK = 0, landed = false, flash = 0, lapT = -1, lastActive = 0, LAND = .65;
    function advance(dt) {
      var active = cl(Math.floor(tgt.fs + 1e-4), 0, N - 1), fin = tgt.uf > .02, angT = active * TAU / N, q;
      if (FREEZE) { ang = angT; om = 0; finK = fin ? FF : 0; }
      else { var acc = (angT - ang) * 36 - om * 9.6; om += acc * dt; ang += om * dt; finK = cl(finK + (fin ? dt / 3.0 : -dt / .8), 0, 1); }
      var arrived = Math.abs(angT - ang) < .07 && Math.abs(om) < .9;
      if (active !== lastActive) { if (active > lastActive && !FREEZE) flash = Math.max(flash, .35); lastActive = active; }
      for (q = 0; q < N; q++) { var st = stations[q], goal = fin || q < active ? 1 : (q === active && arrived ? 1 : 0); st.pu = st.u;
        if (FREEZE) st.u = goal ? (q === active && !fin ? FU : 1) : 0; else if (goal > st.u) st.u = Math.min(1, st.u + dt * (q < active || fin ? 2.6 : 1 / DUR[q])); else if (goal < st.u) st.u = Math.max(0, st.u - dt * 3); }
      if (finK > LAND && !landed) { landed = true; lapT = 0; if (!FREEZE) { flash = 1; for (q = 0; q < 80; q++) { var a = Math.random() * TAU, r = R1 * (.15 + .4 * Math.random()); emit(r * Math.cos(a), r * Math.sin(a) - R1 * .35, 1.2, 1, 10, Math.random() < .5 ? HOTL : SUNL, .55, 1.6, 2.5); } } }
      if (finK < LAND - .08) { landed = false; lapT = -1; }
      if (lapT >= 0) lapT += dt * .16; if (FREEZE && landed) lapT = .31; flash = Math.max(0, flash - dt * 1.6);
      return active;
    }
    function render(t, dt) {
      var si = advance(dt), q;
      var K = eio(cl(finK / .5, 0, 1)), arc = lp(cl(ang / TAU, 0, 1), 1, sm(finK, .02, .3)), speed = Math.min(1, Math.abs(om) * 1.6);
      spin.rotation.y = -(ang + TAU * 1.25 * eio(cl(finK / .56, 0, 1))); tilt.rotation.x = Math.PI / 2 * K;
      var g = sm(finK, .25, .6), land = Math.sin(Math.PI * cl((finK - LAND) / .2, 0, 1));
      BU.uArc.value = arc * 1.004; BU.uGlow.value = g * .55 + land * 1.2 + flash * .6; BU.uTime.value = t; BU.uHead.value = Math.max(speed, sm(finK, .02, .2) * (1 - sm(finK, .3, .5))); BU.uLap.value = lapT >= 0 ? 1000 - lapT : -1;
      gridM.uniforms.uK.value = g;
      var hide = 1 - eio(cl(finK / .32, 0, 1)), sway = cl(om * .05, -.1, .1);
      for (q = 0; q < N; q++) { var st = stations[q], rel = Math.abs(((st.a - ang) % TAU + TAU + Math.PI) % TAU - Math.PI), foc = sm(rel, .9, .04), lit = q === 0 ? 1 : sm(arc * TAU - st.a, -.5, .02);
        var pop = q === si ? Math.sin(Math.PI * sm(st.u, 0, .2)) : 0, ps = PS * (.74 + .42 * foc * foc + .06 * pop) * hide; st.props.visible = ps > .004;
        if (st.props.visible) { st.props.scale.setScalar(ps); st.props.rotation.z = sway * (.4 + .6 * foc); st.upd(st.u, t + q * 1.7, st.pu); var L = .2 + .8 * lit, mm = st.mats, w, m0; for (w = 0; w < mm.length; w++) { m0 = mm[w]; m0.emissiveIntensity = (m0.userData.ei != null ? m0.userData.ei : m0.userData.ei0) * L * L; m0.envMapIntensity = m0.userData.env0 * (.3 + .7 * L); if (m0.userData.dyn) m0.color.multiplyScalar(L); else m0.color.copy(m0.userData.c0).multiplyScalar(L); } }
        st.num.visible = hide > .01; st.num.material.color.copy(nOff).lerp(nOn, lit); st.num.material.opacity = (.55 + .45 * lit) * hide; }
      /* camera: three-quarter view on the front station, a slow drift; crane back and level for the finale */
      var az = lp(wide ? .07 : .06, 0, K) + .03 * Math.sin(t * .23) * (1 - K), el = lp(wide ? .43 : .46, 0, K) + .012 * Math.sin(t * .31) * (1 - K), push = 1 - .05 * stations[si].u * (1 - speed), dist = lp(dStep * push, dFinal, K), ty = lp(1.95, 0, K), tz = lp(RR, 0, K);
      camera.position.set(dist * Math.sin(az) * Math.cos(el), ty + dist * Math.sin(el), tz + dist * Math.cos(az) * Math.cos(el)); camera.lookAt(0, ty, tz);
      key.position.set(lp(7, 10, K), 14, lp(RR + 8, 30, K)); key.target.position.set(0, 0, lp(RR, 0, K)); key.intensity = lp(1.25, 1.0, K);
      pool.position.set(0, 3.2, RR + 2.6); pool.intensity = (1.0 + 1.0 * stations[si].u) * (1 - speed) * hide;
      scene.fog.near = lp(dist + 3, 400, K); scene.fog.far = lp(dist + 2 * RR + 22, 900, K);
      /* the P falls, lands, squashes, settles; then it breathes */
      var pk = cl((finK - .5) / .3, 0, 1); bigPin.visible = pk > 0;
      if (pk > 0) { var fall = cl(pk / .5, 0, 1), r = cl((pk - .5) / .5, 0, 1), sq = Math.sin(Math.PI * cl((pk - .5) / .16, 0, 1)), idle = sm(finK, .9, 1);
        bigPin.position.set(0, 34 * (1 - fall * fall) + 1.5 * Math.abs(Math.sin(Math.PI * r)) * (1 - r) * (1 - r) + .22 * Math.sin(t * 1.1) * idle, .6); bigPin.rotation.y = (1 - eo(cl(pk / .62, 0, 1))) * -TAU * 1.25 + .22 * Math.sin(t * .7) * idle; bigPin.rotation.x = .06 * Math.sin(t * .9) * idle;
        bigPin.scale.set(bigS * (1 + .13 * sq), bigS * (1 - .16 * sq), bigS); bigPin.material.emissiveIntensity = .95 + 1.5 * land + .12 * Math.sin(t * 2) * idle; }
      stepSparks(dt);
      /* scene → bloom → grade */
      renderer.setRenderTarget(rtS); renderer.clear(); renderer.render(scene, camera);
      mBright.uniforms.t.value = rtS.texture; pass(mBright, rtA); blur(rtA, rtB, rtA, 1); blur(rtA, rtB, rtC, 2.2); blur(rtC, rtD, rtE, 2.4);
      var mc = mComp.uniforms; mc.tS.value = rtS.texture; mc.tB1.value = rtA.texture; mc.tB2.value = rtC.texture; mc.tB3.value = rtE.texture; mc.uT.value = t; mc.uFlash.value = flash * .9 + land * .5; mc.uExp.value = 1 + .25 * flash;
      pass(mComp, null);
    }
    function fit() {
      W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; wide = W / H > 1.1;
      renderer.setPixelRatio(DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 2, DPRMAX)); renderer.setSize(W, H, false);
      var pw = Math.round(W * DPR), ph = Math.round(H * DPR), hw = Math.max(2, pw >> 1), hh = Math.max(2, ph >> 1), qw = Math.max(2, pw >> 2), qh = Math.max(2, ph >> 2), ew = Math.max(2, pw >> 3), eh = Math.max(2, ph >> 3);
      rtS.setSize(pw, ph); rtA.setSize(hw, hh); rtB.setSize(hw, hh); rtC.setSize(qw, qh); rtD.setSize(ew, eh); rtE.setSize(ew, eh); mComp.uniforms.uRes.value.set(pw, ph);
      var S = wheel.offsetWidth || Math.min(W, H), cx = wheel.offsetLeft + S / 2, cy = wheel.offsetTop + wheel.offsetHeight / 2, k = 2 * Math.tan(FOV / 2 * Math.PI / 180);
      camera.aspect = W / H; camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
      dStep = H * (wide ? 6.9 : 7.4) / (S * k); dFinal = H * (2 * R2 + 3) / (S * .94 * k); camera.updateProjectionMatrix(); spM.uniforms.uPx.value = ph / k;
      if (FREEZE) render(2, 0);
    }
    var raf = 0, last = 0, T = 0, vis = false, slow = 0, frames = 0, DPRMAX = 9;
    function tick(now) { raf = 0; if (!vis) return; var raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; T += dt;
      /* a device that cannot keep up gets a lighter picture instead of a slideshow */
      if (frames++ > 20 && frames < 240) { slow += raw > .034 ? 1 : -.5; if (slow > 28) { slow = -1e9; renderer.shadowMap.enabled = false; key.castShadow = false; bandM.needsUpdate = true; DPRMAX = Math.max(1, DPR * .7); fit(); } }
      render(T, dt); raf = requestAnimationFrame(tick); }
    function wake() { if (!raf && vis && !FREEZE) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    if ('IntersectionObserver' in window) { new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; wake(); }, { rootMargin: '120px' }).observe(stage); } else { vis = true; wake(); }
    fit();
    return { fit: fit, update: function (fs, uf) { tgt.fs = fs; tgt.uf = uf; if (FREEZE) render(2, 0); else wake(); } };
  }
  window.APCycle3D = { create: create };
})();
