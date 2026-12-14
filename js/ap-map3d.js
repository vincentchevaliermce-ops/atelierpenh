/* Atelier Penh · the clients' map, alive (home hero, three.js r128).
   A small model of Phnom Penh in dark glass: the rivers, the street grid, low blocks. Every client is a P-pin that
   drops on its real spot; lights run along the streets towards it; a ring fills around its foot. The camera follows
   the pointer a little. Same light and grade as the virtuous circle. Driven by ap-map.js (window.AP_MAP). */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lp(a, b, t) { return a + (b - a) * t; }
  function sm(x, a, b) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function bounce(t) { var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  function rng(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function create(MAP) {
    var THREE = window.THREE; if (!THREE) throw new Error('no three');
    var box = MAP.box, items = MAP.items, FREEZE = /[?&]czfreeze/.test(location.search), FR = /^fr/i.test(document.documentElement.lang || '');
    var mobile = Math.min(window.innerWidth, window.innerHeight) < 700 || /Mobi|Android/i.test(navigator.userAgent);
    var cv = document.createElement('canvas'); cv.className = 'hxm-gl'; cv.setAttribute('aria-hidden', 'true');
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    var isGL2 = renderer.capabilities.isWebGL2;
    box.insertBefore(cv, MAP.svg ? MAP.svg.nextSibling : box.firstChild);
    /* cine mode (case studies): the camera comes down on one client, its pin drops, then MAP.onDone(x, y) is called */
    var CINE = MAP.cine || null, FT = (location.search.match(/[?&]mapt=([\d.]+)/) || [])[1], cineDone = false;
    var scene = new THREE.Scene(), FOV = 30, camera = new THREE.PerspectiveCamera(FOV, 1.25, 1.5, 300), W = 1, H = 1, DPR = 1, DPRMAX = 9, i, j;
    var SUN = 0xEE8A33;
    function C(h) { return new THREE.Color(h).convertSRGBToLinear(); }
    function wx(X) { return (X - 320) / 40; } function wz(Y) { return (Y - 256) / 40; }

    /* ---------- studio light (same as the circle) ---------- */
    (function () { var es = new THREE.Scene(), sg = new THREE.SphereGeometry(60, 32, 16), col = [], p = sg.attributes.position, q, y;
      for (q = 0; q < p.count; q++) { y = p.getY(q) / 60; var k = sm(y, -.3, .9); col.push(lp(.003, .016, k), lp(.007, .038, k), lp(.0065, .035, k)); }
      sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); es.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      function panel(w, h, x, y2, z, r, g, b) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y2, z); m.lookAt(0, 0, 0); es.add(m); }
      panel(30, 18, -22, 34, 26, 4.2, 3.1, 2.0); panel(20, 30, 40, 12, -22, 1.2, 2.6, 2.8); panel(60, 4, 0, 5, 50, 1.6, .85, .35); panel(26, 12, -40, 4, -18, .5, 1.0, 1.0);
      var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .035).texture; pm.dispose(); })();
    scene.add(new THREE.HemisphereLight(0x9fd6cf, 0x05100f, .3));
    var key = new THREE.DirectionalLight(0xffe2c0, 1.35); key.castShadow = true; key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02; key.shadow.radius = 3;
    var sc = key.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 11; sc.bottom = -11; sc.near = 2; sc.far = 50; scene.add(key); scene.add(key.target);

    /* ---------- the city: rivers, streets, blocks ---------- */
    function bez(p0, c1, c2, p1, n) { var o = []; for (var q = 0; q <= n; q++) { var t = q / n, u = 1 - t; o.push([wx(u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0]), wz(u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1])]); } return o; }
    function extend(pts, atStart, len) { var a = atStart ? pts[0] : pts[pts.length - 1], b = atStart ? pts[1] : pts[pts.length - 2], dx = a[0] - b[0], dz = a[1] - b[1], l = Math.hypot(dx, dz), e = [a[0] + dx / l * len, a[1] + dz / l * len]; if (atStart) pts.unshift(e); else pts.push(e); return pts; }
    var RIV = [extend(bez([395, -30], [430, 70], [470, 150], [520, 215], 26), true, 14), extend(bez([690, 60], [610, 130], [565, 180], [520, 215], 22), true, 14), extend(bez([520, 215], [492, 320], [548, 420], [520, 560], 28), false, 14)], RS = [];
    RIV.forEach(function (r) { for (var q = 0; q < r.length - 1; q++) { var n = Math.ceil(Math.hypot(r[q + 1][0] - r[q][0], r[q + 1][1] - r[q][1]) / .3); for (var w = 0; w < n; w++) RS.push([lp(r[q][0], r[q + 1][0], w / n), lp(r[q][1], r[q + 1][1], w / n)]); } });
    function nearRiver(x, z, d) { for (var q = 0; q < RS.length; q++) if (Math.abs(RS[q][0] - x) < d && Math.hypot(RS[q][0] - x, RS[q][1] - z) < d) return true; return false; }
    function ribbon(pts, hw, y) { var pos = [], nor = [], idx = [], q; for (q = 0; q < pts.length; q++) { var a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
        pos.push(pts[q][0] + nx * hw, y, pts[q][1] + nz * hw, pts[q][0] - nx * hw, y, pts[q][1] - nz * hw); nor.push(0, 1, 0, 0, 1, 0); }
      for (q = 0; q < pts.length - 1; q++) { var L = q * 2, R = L + 1; idx.push(L, L + 2, R, R, L + 2, R + 2); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; }
    var water = new THREE.MeshStandardMaterial({ color: C(0x103A42), roughness: .1, metalness: .75, envMapIntensity: 1.5, emissive: C(0x0F4650), emissiveIntensity: .5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    RIV.forEach(function (r) { var m = new THREE.Mesh(ribbon(r, .7, .05), water); m.receiveShadow = true; scene.add(m); });
    /* ground: dark glass, the street grid drawn in the shader */
    var TH = 9 * Math.PI / 180, CS = Math.cos(TH), SN = Math.sin(TH), CX = .9, CZ = .85;
    function toGrid(x, z) { return [CS * x + SN * z, -SN * x + CS * z]; } function toWorld(gx, gz) { return [CS * gx - SN * gz, SN * gx + CS * gz]; }
    var ground = new THREE.MeshStandardMaterial({ color: C(0x0A1B19), roughness: .5, metalness: .3, envMapIntensity: .55 }); ground.extensions = { derivatives: true };
    ground.onBeforeCompile = function (sh) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;').replace('#include <emissivemap_fragment>', ['#include <emissivemap_fragment>',
        'vec2 mg = vec2(' + CS.toFixed(5) + ' * vWp.x + ' + SN.toFixed(5) + ' * vWp.y, -' + SN.toFixed(5) + ' * vWp.x + ' + CS.toFixed(5) + ' * vWp.y) / vec2(' + CX + ', ' + CZ + ');',
        'vec2 md = (.5 - abs(fract(mg) - .5)) * vec2(' + CX + ', ' + CZ + '); float mdl = min(md.x, md.y); float mw = fwidth(mdl) * 1.2;',
        'float mst = 1. - smoothstep(.045 - mw, .045 + mw, mdl);',
        'vec2 mbig = (.5 - abs(fract(mg / 4. + .5) - .5)) * 4. * vec2(' + CX + ', ' + CZ + '); float mav = 1. - smoothstep(.05 - mw, .05 + mw, min(mbig.x, mbig.y));',
        'float mfade = 1. - smoothstep(9., 20., length(vWp));',
        'totalEmissiveRadiance += (vec3(.55, .62, .58) * mst * .035 + vec3(.855, .254, .033) * mav * .06) * mfade;',
        'diffuseColor.rgb *= 1. + mst * .9;'].join('\n')); };
    var gm = new THREE.Mesh(new THREE.PlaneGeometry(90, 80), ground); gm.rotation.x = -Math.PI / 2; gm.receiveShadow = true; scene.add(gm);
    /* pins first (the blocks leave them a little square) */
    var pins = items.map(function (it) { return { it: it, x: wx(it.px), z: wz(it.py) }; });
    function nearPin(x, z, d) { for (var q = 0; q < pins.length; q++) if (Math.hypot(pins[q].x - x, pins[q].z - z) < d) return true; return false; }
    var R = rng(20261214), cells = [], gi, gj;
    for (gi = -24; gi <= 24; gi++) for (gj = -22; gj <= 22; gj++) { var w0 = toWorld((gi + .5) * CX, (gj + .5) * CZ), dd = Math.hypot(w0[0], w0[1]); if (dd > 21 || R() < .2 || nearRiver(w0[0], w0[1], 1.02) || nearPin(w0[0], w0[1], 1.05)) continue;
      var tall = R() < .07 ? .32 + R() * .4 : .06 + R() * R() * .2; cells.push([w0[0], w0[1], .56 + R() * .16, tall, .52 + R() * .16, .8 + R() * .5]); }
    var bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0);
    var blocks = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: C(0x17302C), roughness: .45, metalness: .25, envMapIntensity: 1.0 }), cells.length), D = new THREE.Object3D(), tc = new THREE.Color();
    cells.forEach(function (c, q) { D.position.set(c[0], 0, c[1]); D.rotation.y = -TH; D.scale.set(c[2], c[3], c[4]); D.updateMatrix(); blocks.setMatrixAt(q, D.matrix); tc.setRGB(c[5], c[5], c[5]); blocks.setColorAt(q, tc); });
    blocks.castShadow = true; blocks.receiveShadow = true; scene.add(blocks);

    /* ---------- points of light: street lamps that twinkle, and the people on their way to a pin ---------- */
    var NL = 150, NPP = 6, TR = 4, NP = pins.length * NPP * TR, NT = NL + NP, pP = new Float32Array(NT * 3), pC = new Float32Array(NT * 3), pS = new Float32Array(NT), pPh = new Float32Array(NT), q;
    for (q = 0; q < NL; q++) { var lw = toWorld(Math.round((R() * 2 - 1) * 14) * CX, Math.round((R() * 2 - 1) * 13) * CZ); pP[q * 3] = lw[0]; pP[q * 3 + 1] = .09; pP[q * 3 + 2] = lw[1]; var warm = R() < .7; pC[q * 3] = warm ? 1.5 : .8; pC[q * 3 + 1] = warm ? .75 : 1.2; pC[q * 3 + 2] = warm ? .3 : 1.2; pS[q] = nearRiver(lw[0], lw[1], .8) ? 0 : .1 + R() * .07; pPh[q] = R() * TAU; }
    var ptG = new THREE.BufferGeometry(); ptG.setAttribute('position', new THREE.BufferAttribute(pP, 3)); ptG.setAttribute('aC', new THREE.BufferAttribute(pC, 3)); ptG.setAttribute('aS', new THREE.BufferAttribute(pS, 1)); ptG.setAttribute('aP', new THREE.BufferAttribute(pPh, 1));
    var ptM = new THREE.ShaderMaterial({ uniforms: { uPx: { value: 600 }, uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: 'attribute vec3 aC; attribute float aS; attribute float aP; varying vec3 vC; uniform float uPx; uniform float uT; void main(){ vC = aC * (aP > 50. ? 1. : .55 + .45 * sin(uT * 1.3 + aP)); vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aS * uPx / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; void main(){ float a = smoothstep(.5, .0, length(gl_PointCoord - .5)); gl_FragColor = vec4(vC * a * a, 0.); }' });
    var pts = new THREE.Points(ptG, ptM); pts.frustumCulled = false; scene.add(pts);
    var walkers = [];
    pins.forEach(function (p, k) { var g0 = toGrid(p.x, p.z), ix = Math.round(g0[0] / CX) * CX, iz = Math.round(g0[1] / CZ) * CZ; p.beat = 0;
      for (var n = 0; n < NPP; n++) { var kx = 0, kz = 0; while (!kx && !kz) { kx = Math.round((R() * 2 - 1) * 6); kz = Math.round((R() * 2 - 1) * 5); } walkers.push({ p: p, ix: ix, iz: iz, sx: ix + kx * CX, sz: iz + kz * CZ, len: Math.abs(kx) * CX + Math.abs(kz) * CZ, l1: Math.abs(kx) * CX, ph: R() * 6 + n * .9, sp: 1.5 + R() * .7, base: NL + (k * NPP + n) * TR }); } });
    for (q = NL; q < NT; q++) { pPh[q] = 99; pC[q * 3] = 2.6; pC[q * 3 + 1] = 1.5; pC[q * 3 + 2] = .7; }
    function walk(t, dt) { walkers.forEach(function (w) { var cyc = w.len / w.sp + 1.2, tt = (t + w.ph) % cyc, s = tt * w.sp, done = s >= w.len; if (!FREEZE && w.was === false && done) w.p.beat = 1; w.was = done;
        for (var n = 0; n < TR; n++) { var ss = s - n * .16, o = (w.base + n) * 3, gx, gz; if (ss < 0 || ss > w.len) { pS[w.base + n] = 0; continue; }
          if (ss < w.l1) { gx = lp(w.sx, w.ix, ss / w.l1); gz = w.sz; } else { gx = w.ix; gz = lp(w.sz, w.iz, (ss - w.l1) / Math.max(1e-4, w.len - w.l1)); }
          var ww = toWorld(gx, gz); pP[o] = ww[0]; pP[o + 1] = .1; pP[o + 2] = ww[1]; pS[w.base + n] = (.2 - n * .035) * sm(ss, 0, .5); } });
      ptG.attributes.position.needsUpdate = ptG.attributes.aS.needsUpdate = true; }

    /* ---------- the pins ---------- */
    function pinShape() { var s = new THREE.Shape(), k, th, x, y; for (k = 0; k <= 64; k++) { th = (180 + 283.25 * k / 64) * Math.PI / 180; x = 24 + 24 * Math.cos(th); y = 45 - 24 * Math.sin(th); if (k) s.lineTo(x, y); else s.moveTo(x, y); }
      s.lineTo(18.5, 14); s.lineTo(2.6, -6); s.lineTo(0, 9); s.closePath(); var h = new THREE.Path(); h.absarc(24, 45, 8.2, 0, TAU, true); s.holes.push(h); return s; }
    var pinG = new THREE.ExtrudeGeometry(pinShape(), { depth: 8, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 2.0, bevelSegments: 6, curveSegments: 28 }); pinG.translate(-2.6, 6, -4); // origin: the tip
    var PSC = 2.1 / 75, ringG = new THREE.RingGeometry(.74, .82, 96), ringBaseM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, .09, .012), transparent: true, opacity: .9, depthWrite: false });
    pins.forEach(function (p, k) { p.g = new THREE.Group(); p.g.position.set(p.x, 0, p.z); scene.add(p.g);
      p.m = new THREE.Mesh(pinG, new THREE.MeshStandardMaterial({ color: C(SUN), emissive: C(SUN), emissiveIntensity: .9, roughness: .3, metalness: .1, envMapIntensity: 1.1 })); p.m.castShadow = true; p.m.scale.setScalar(PSC); p.g.add(p.m);
      var rb = new THREE.Mesh(ringG, ringBaseM); rb.rotation.x = -Math.PI / 2; rb.position.y = .03; p.g.add(rb);
      p.rm = new THREE.ShaderMaterial({ uniforms: { uFill: { value: 0 }, uGlow: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'uniform float uFill; uniform float uGlow; varying vec2 vP; void main(){ float a = fract(.25 - atan(vP.y, vP.x) / 6.2832); if (a > uFill) discard; gl_FragColor = vec4(vec3(.855, .254, .033) * (2.6 + 3. * uGlow), 1.); }' });
      var rf = new THREE.Mesh(ringG, p.rm); rf.rotation.x = -Math.PI / 2; rf.position.y = .035; p.g.add(rf); p.ring = [rb, rf]; p.t0 = CINE ? (k === CINE.focus ? .8 : -9) : .5 + k * .55; p.hover = 0; p.land = false; });

    /* ---------- post: HDR → bloom → grade (same as the circle) ---------- */
    var HF = isGL2 || renderer.extensions.get('OES_texture_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType, rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: HF };
    var rtS = isGL2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(4, 4, rtOpt) : new THREE.WebGLRenderTarget(4, 4, rtOpt); if (rtS.samples !== undefined) rtS.samples = mobile ? 2 : 4;
    var rtA = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtB = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtC = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtD = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtE = new THREE.WebGLRenderTarget(4, 4, rtOpt);
    var qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qScene.add(quad);
    var VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    function QM(u, fs) { var m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs }); m.blending = THREE.NoBlending; m.depthTest = false; m.depthWrite = false; return m; }
    var mBright = QM({ t: { value: null }, th: { value: 1.6 } }, 'uniform sampler2D t; uniform float th; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); float k = max(0., l - th) / max(l, 1e-4); gl_FragColor = vec4(min(c * k, vec3(24.)), 1.); }');
    var mBlur = QM({ t: { value: null }, dir: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * .227; c += texture2D(t, vUv + dir * 1.3846).rgb * .3162; c += texture2D(t, vUv - dir * 1.3846).rgb * .3162; c += texture2D(t, vUv + dir * 3.2308).rgb * .0703; c += texture2D(t, vUv - dir * 3.2308).rgb * .0703; gl_FragColor = vec4(c, 1.); }');
    var mComp = QM({ tS: { value: null }, tB1: { value: null }, tB2: { value: null }, tB3: { value: null }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } }, [
      'uniform sampler2D tS; uniform sampler2D tB1; uniform sampler2D tB2; uniform sampler2D tB3; uniform float uT; uniform vec2 uRes; varying vec2 vUv;',
      'float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'void main(){ vec3 c = max(texture2D(tS, vUv).rgb + texture2D(tB1, vUv).rgb * .3 + texture2D(tB2, vUv).rgb * .32 + texture2D(tB3, vUv).rgb * .4, 0.);',
      ' float m = max(c.r, max(c.g, c.b)); float tm = 1. - exp(-m * 1.08); c = m > 1e-5 ? c * (tm / m) : vec3(0.); c = mix(c, tm * vec3(1., .88, .66), smoothstep(3.2, 14., m) * .55);',
      ' c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(vec3(.0031308), c));',
      ' vec2 d = vUv - .5; c *= 1. - .55 * smoothstep(.35, .85, length(d * vec2(1., 1.15)));',
      ' c += (h(vUv * uRes + fract(uT) * 91.) - .5) * .024; gl_FragColor = vec4(max(c, 0.), 1.); }'].join('\n'));
    function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qScene, qCam); }
    function blur(src, tmp, dst, s) { mBlur.uniforms.t.value = src.texture; mBlur.uniforms.dir.value.set(s / tmp.width, 0); pass(mBlur, tmp); mBlur.uniforms.t.value = tmp.texture; mBlur.uniforms.dir.value.set(0, s / dst.height); pass(mBlur, dst); }
    var bgL = C(0x0A1B19), bgm = Math.max(bgL.r, bgL.g, bgL.b), fk = -Math.log(1 - bgm) / 1.08 / bgm, fogC = new THREE.Color(bgL.r * fk, bgL.g * fk, bgL.b * fk); scene.background = fogC; scene.fog = new THREE.Fog(fogC, 16, 34);

    /* ---------- framing: every pin in view, whatever the list holds ---------- */
    var cxm = 0, czm = 0, span = 4; pins.forEach(function (p) { cxm += p.x / pins.length; czm += p.z / pins.length; }); pins.forEach(function (p) { span = Math.max(span, 2 * Math.hypot(p.x - cxm, p.z - czm)); });
    var TX = cxm * .7, TZ = czm * .7 - .2, dist0 = 11 + span * 1.55, mx = 0, my = 0, sxm = 0, sym = 0, scr = 0, V = new THREE.Vector3(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hov = -1, T0 = -1;
    function place(t, tt) {
      var az = -.26 + sxm * .13 + .02 * Math.sin(t * .2), el = .6 - sym * .05 - .08 * scr, d = dist0 * (W / H < 1.15 ? 1.12 : 1) * (1 - .1 * scr), tx = TX, ty = .3, tz = TZ;
      if (CINE) { var f = pins[CINE.focus], K = eio(cl(tt / 1.35, 0, 1)), slow = 1 - .04 * sm(tt, 1.35, 3.2); az = lp(-.85, -.3, K) + .05 * sm(tt, 1.3, 3.2); el = lp(1.2, .56, K); d = lp(dist0 * 2.4, (W / H < 1 ? 17 : 12.5) * slow, K); tx = lp(TX, f.x + .3, K); ty = lp(.3, .9, K); tz = lp(TZ, f.z, K); }
      camera.position.set(tx + d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el)); camera.lookAt(tx, ty, tz);
      key.position.set(tx - 9, 15, tz + 8); key.target.position.set(tx, 0, tz); fogNear(Math.max(d, 9)); }
    function fogNear(d) { scene.fog.near = d + 1; scene.fog.far = d + 15; }
    function render(t, dt) {
      if (T0 < 0) T0 = t; var tt = FREEZE ? (FT != null ? +FT : 9) : t - T0, k;
      sxm += (mx - sxm) * Math.min(1, dt * 3.5); sym += (my - sym) * Math.min(1, dt * 3.5); place(t, tt);
      for (k = 0; k < pins.length; k++) { var p = pins[k], a = cl((tt - p.t0) / .85, 0, 1), on = a > 0, b = bounce(a), sq = Math.sin(Math.PI * cl((a - .36) / .12, 0, 1));
        p.hover += ((hov === k ? 1 : 0) - p.hover) * Math.min(1, dt * 10); p.beat = Math.max(0, p.beat - dt * 2.6);
        if (CINE && k !== CINE.focus) on = false;
        p.g.visible = on; if (!on) { p.it.chip.classList.remove('show'); continue; }
        var s = PSC * (1 + .16 * p.hover + .09 * Math.sin(Math.PI * p.beat)); p.m.position.y = (1 - b) * 9 + .06 + .05 * Math.sin(t * 1.5 + k * 2) * (a >= 1 ? 1 : 0); p.m.scale.set(s * (1 + .12 * sq), s * (1 - .15 * sq), s); p.m.rotation.y = -.26 + .16 * Math.sin(t * .7 + k * 1.7) + sxm * .3;
        p.m.material.emissiveIntensity = .9 + .5 * p.hover + .9 * Math.sin(Math.PI * p.beat) + 1.2 * sq;
        var ra = cl((tt - p.t0 - .5) / .5, 0, 1), cyc = ((tt + k * 2.2) % 7) / 7; p.ring[0].visible = p.ring[1].visible = ra > 0; p.ring[0].scale.setScalar(ra); p.ring[1].scale.setScalar(ra); p.rm.uniforms.uFill.value = sm(cyc, .05, .6) * (1 - sm(cyc, .9, 1)); p.rm.uniforms.uGlow.value = p.hover * .6 + Math.sin(Math.PI * p.beat) * .8;
        /* the label follows its pin */
        V.set(p.x + 1.3, 1.25, p.z).project(camera); var px = (V.x * .5 + .5) * W, py = (-V.y * .5 + .5) * H, chip = p.it.chip, cw = chip.offsetWidth, left = px + 16 + cw > W - 8; if (left) { V.set(p.x - .1, 1.25, p.z).project(camera); px = (V.x * .5 + .5) * W; }
        chip.style.transform = 'translate3d(' + (left ? px - 16 - cw : px + 16).toFixed(1) + 'px,' + (py - chip.offsetHeight / 2).toFixed(1) + 'px,0)'; chip.classList.toggle('show', a > .6); chip.classList.toggle('on', hov === k); }
      if (!FREEZE) walk(tt, dt); ptM.uniforms.uT.value = t;
      renderer.setRenderTarget(rtS); renderer.render(scene, camera);
      mBright.uniforms.t.value = rtS.texture; pass(mBright, rtA); blur(rtA, rtB, rtA, 1); blur(rtA, rtB, rtC, 2.2); blur(rtC, rtD, rtE, 2.4);
      var mc = mComp.uniforms; mc.tS.value = rtS.texture; mc.tB1.value = rtA.texture; mc.tB2.value = rtC.texture; mc.tB3.value = rtE.texture; mc.uT.value = t; pass(mComp, null);
      if (CINE && !cineDone && !FREEZE && tt >= CINE.dur) { cineDone = true; var fp = pins[CINE.focus]; V.set(fp.x + .55, 1.0, fp.z).project(camera); if (MAP.onDone) MAP.onDone((V.x * .5 + .5) * W, (-V.y * .5 + .5) * H); }
    }
    function fit() { W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; renderer.setPixelRatio(DPR = Math.min(window.devicePixelRatio || 1, 2, DPRMAX)); renderer.setSize(W, H, false);
      var pw = Math.round(W * DPR), ph = Math.round(H * DPR); rtS.setSize(pw, ph); rtA.setSize(pw >> 1, ph >> 1); rtB.setSize(pw >> 1, ph >> 1); rtC.setSize(pw >> 2, ph >> 2); rtD.setSize(pw >> 3, ph >> 3); rtE.setSize(pw >> 3, ph >> 3); mComp.uniforms.uRes.value.set(pw, ph);
      camera.aspect = W / H; camera.updateProjectionMatrix(); ptM.uniforms.uPx.value = ph / (2 * Math.tan(FOV / 2 * Math.PI / 180)); if (FREEZE) render(2, 0); }
    /* pointer: the camera leans, a pin under the pointer wakes up, a click opens the client's case */
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || CINE) return; mx = cl(e.clientX / window.innerWidth * 2 - 1, -1, 1); my = cl(e.clientY / window.innerHeight * 2 - 1, -1, 1);
      var r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { hov = -1; box.style.cursor = ''; return; }
      ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(ndc, camera); var hit = ray.intersectObjects(pins.map(function (p) { return p.m; })); hov = hit.length ? pins.map(function (p) { return p.m; }).indexOf(hit[0].object) : -1; box.style.cursor = hov >= 0 && pins[hov].it.c[FR ? 'urlFr' : 'url'] ? 'pointer' : ''; }, { passive: true });
    box.addEventListener('click', function () { if (hov >= 0 && !CINE) { var u = pins[hov].it.c[FR ? 'urlFr' : 'url']; if (u) location.href = u; } });
    window.addEventListener('scroll', function () { if (CINE) return; var r = box.getBoundingClientRect(); scr = cl(-r.top / Math.max(1, r.height) * .8 + .1, 0, 1); }, { passive: true });
    window.addEventListener('resize', fit);
    var raf = 0, last = 0, T = 0, vis = false, slow = 0, frames = 0;
    function tick(now) { raf = 0; if (!vis) return; var raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; T += dt;
      if (frames++ > 20 && frames < 240) { slow += raw > .034 ? 1 : -.5; if (slow > 28) { slow = -1e9; renderer.shadowMap.enabled = false; key.castShadow = false; ground.needsUpdate = true; DPRMAX = Math.max(1, DPR * .7); fit(); } }
      render(T, dt); raf = requestAnimationFrame(tick); }
    function wake() { if (!raf && vis && !FREEZE) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    if ('IntersectionObserver' in window) { new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; wake(); }).observe(box); } else { vis = true; wake(); }
    fit(); if (FREEZE) render(2, 0);
    return { fit: fit, dispose: function () { vis = false; try { window.removeEventListener('resize', fit); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {} } };
  }
  window.APMap3D = { create: create };
})();
