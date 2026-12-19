/* Atelier Penh · Phnom Penh, the real one, in dark glass (three.js r128).
   The ground is the city itself: rivers, streets and avenues come from OpenStreetMap (js/ap-pp.js + img/pp/*), one low
   building sits in each real block. Every client is a P-pin on its true address, with its wheel: the seven links of the
   virtuous circle, lit one by one by real results. A visitor can drop a pin of their own. Same light and grade as the
   circle of the home page. Driven by ap-site.js (the map as a site), and later by the hero and the case openings. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lp(a, b, t) { return a + (b - a) * t; }
  function sm(x, a, b) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function bounce(t) { var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }
  function rng(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function qs(k) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; }

  function create(O) {
    var THREE = window.THREE, PP = window.AP_PP; if (!THREE || !PP) throw new Error('no three / no map data');
    var box = O.box, items = O.items, FREEZE = /[?&]czfreeze/.test(location.search), FR = /^fr/i.test(document.documentElement.lang || ''), KM = /^km/i.test(document.documentElement.lang || '');
    var KMN = KM ? {'Tonle Sap': 'ទន្លេសាប', 'Mekong': 'ទន្លេមេគង្គ', 'Bassac': 'ទន្លេបាសាក់', 'Daun Penh': 'ដូនពេញ', 'BKK1': 'បឹងកេងកង 1', 'Tonle Bassac': 'សង្កាត់ទន្លេបាសាក់', 'Toul Kork': 'ទួលគោក', 'Chroy Changvar': 'ជ្រោយចង្វារ', 'Russian Market': 'ផ្សារទួលទំពូង', 'Koh Pich': 'កោះពេជ្រ', 'Boeung Kak': 'បឹងកក់', '7 Makara': '7 មករា', 'Chamkar Mon': 'ចំការមន', 'Sen Sok': 'សែនសុខ', 'Russey Keo': 'ឫស្សីកែវ', 'Mean Chey': 'មានជ័យ', 'Chbar Ampov': 'ច្បារអំពៅ', 'Pou Senchey': 'ពោធិ៍សែនជ័យ', 'Wat Phnom': 'វត្តភ្នំ', 'Central Market': 'ផ្សារធំថ្មី', 'Royal Palace': 'ព្រះបរមរាជវាំង', 'Independence Monument': 'វិមានឯករាជ្យ', 'Olympic Stadium': 'ពហុកីឡដ្ឋានអូឡាំពិក', 'Riverside': 'មាត់ទន្លេ', 'Airport': 'ព្រលានយន្តហោះ'} : null;   /* the names of the city on a Khmer page; a name that is not here stays as it is */
    var mobile = Math.min(window.innerWidth, window.innerHeight) < 700 || /Mobi|Android/i.test(navigator.userAgent);
    var cv = document.createElement('canvas'); cv.className = 'pp-gl'; cv.setAttribute('aria-hidden', 'true');
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    var isGL2 = renderer.capabilities.isWebGL2; box.insertBefore(cv, box.firstChild);
    var scene = new THREE.Scene(), FOV = 30, camera = new THREE.PerspectiveCamera(FOV, 1.25, 1.5, 420), W = 1, H = 1, DPR = 1, DPRMAX = 9, i;
    var SUN = 0xEE8A33, R = rng(20261214), V = new THREE.Vector3(), HALF = PP.E * PP.K / 2;
    function C(h) { return new THREE.Color(h).convertSRGBToLinear(); }

    /* ---------- light: the studio of the circle, and the real hour of Phnom Penh ---------- */
    (function () { var es = new THREE.Scene(), sg = new THREE.SphereGeometry(60, 32, 16), col = [], p = sg.attributes.position, q, y;
      for (q = 0; q < p.count; q++) { y = p.getY(q) / 60; var k = sm(y, -.3, .9); col.push(lp(.003, .016, k), lp(.007, .038, k), lp(.0065, .035, k)); }
      sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); es.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      function panel(w, h, x, y2, z, r, g, b) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y2, z); m.lookAt(0, 0, 0); es.add(m); }
      panel(30, 18, -22, 34, 26, 4.2, 3.1, 2.0); panel(20, 30, 40, 12, -22, 1.2, 2.6, 2.8); panel(60, 4, 0, 5, 50, 1.6, .85, .35); panel(26, 12, -40, 4, -18, .5, 1.0, 1.0);
      var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .035).texture; pm.dispose(); })();
    var hemi = new THREE.HemisphereLight(0x9fd6cf, 0x05100f, .3); scene.add(hemi);
    var key = new THREE.DirectionalLight(0xffe2c0, 1.35); key.castShadow = true; key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02; key.shadow.radius = 3;
    var sc = key.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 14; sc.bottom = -14; sc.near = 2; sc.far = 70; scene.add(key); scene.add(key.target);
    var bgNight = C(0x0A1B19), bgDay = C(0x15332F), fogC = new THREE.Color(); scene.background = fogC; scene.fog = new THREE.Fog(fogC, 30, 60);
    var SKY = { day: 0, dir: new THREE.Vector3(-9, 15, 8), glow: 1 }, hourQ = qs('pph') != null ? qs('pph') : O.hour;
    function sky() { /* the sun of Phnom Penh (UTC+7), kept low-key: the city stays dark glass, the light and the shadows turn with the day */
      var d = new Date(), h = hourQ != null ? +hourQ : (d.getUTCHours() + 7 + d.getUTCMinutes() / 60) % 24, ph = (h - 6) / 12 * Math.PI, up = Math.sin(ph);
      var day = sm(up, -.08, .22), gold = sm(up, -.1, .12) * (1 - sm(up, .25, .6));
      SKY.day = day; SKY.glow = lp(1, .5, day);
      if (day > .02) SKY.dir.set(Math.cos(ph) * 13, 3 + Math.max(0, up) * 16, 5).lerp(V.set(-9, 15, 8), 1 - day); else SKY.dir.set(-9, 15, 8);
      key.color.copy(C(0xffe2c0)).lerp(C(0xfff4e2), day * (1 - gold)).lerp(C(0xff9a4a), gold * .8); key.intensity = lp(1.35, 2.05, day) - .35 * gold;
      hemi.intensity = lp(.3, .62, day);
      var b = bgNight.clone().lerp(bgDay, day * .85), m = Math.max(b.r, b.g, b.b), fk = -Math.log(1 - m) / 1.08 / m; fogC.setRGB(b.r * fk, b.g * fk, b.b * fk); }
    sky(); if (hourQ == null) setInterval(sky, 60000);

    /* ---------- the ground: the real streets and the real water, read from two images ---------- */
    var big = !mobile && renderer.capabilities.maxTextureSize >= 4096, TL = new THREE.TextureLoader(), left = 2, ready = false, stM = null, waM = null, MS = 512;
    function tex(src) { var t = TL.load(src, function () { if (!--left) loaded(); }); t.format = THREE.LuminanceFormat; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; }
    var tSt = tex(big ? PP.img.s4 : PP.img.s2), tWa = tex(big ? PP.img.w2 : PP.img.w1);
    var SPOT = []; for (i = 0; i < 6; i++) SPOT.push(new THREE.Vector4(0, 0, 0, 3));
    var GU = { tSt: { value: tSt }, tWa: { value: tWa }, uSpot: { value: SPOT }, uTime: { value: 0 }, uGlow: { value: 1 }, uNight: { value: 1 } };
    var POOL = 'float ppPool = 0., ppRun = 0.; for (int i = 0; i < 6; i++) { float r = distance(vWp, uSpot[i].xy); float k = uSpot[i].z * exp(-r * r / (uSpot[i].w * uSpot[i].w)); ppPool += k; ppRun += k * pow(.5 + .5 * sin((r * .9 + uTime * .5) * 6.2832), 10.) * smoothstep(.4, 1.4, r); }';
    GU.uDark = { value: O.dark || 0 }; GU.uTorch = { value: new THREE.Vector4(0, 0, 0, 3) }; GU.uWave = { value: new THREE.Vector4(0, 0, 0, 0) };
    var LIT = ['uniform float uDark; uniform vec4 uTorch; uniform vec4 uWave;', 'float ppLit(vec2 p){ float m = 0.; for (int i = 0; i < 6; i++) { float r = distance(p, uSpot[i].xy) / (uSpot[i].w * 1.45); m += min(1.1, uSpot[i].z * 1.3) * exp(-r * r); }',
      ' float t = distance(p, uTorch.xy) / uTorch.w; m += uTorch.z * exp(-t * t); m += 1. - smoothstep(uWave.z - 3., uWave.z, distance(p, uWave.xy) + .001); return clamp(m, 0., 1.2); }',
      'float ppWv(vec2 p){ return (1. - smoothstep(uWave.z - 3., uWave.z, distance(p, uWave.xy) + .001)) * step(.2, uWave.z); }',
      'float ppFront(vec2 p){ float d = distance(p, uWave.xy) - uWave.z + 1.; return exp(-d * d * .8) * uWave.w; }'].join('\n');
    var OUT = 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );';
    function lights(sh) { sh.uniforms.uDark = GU.uDark; sh.uniforms.uTorch = GU.uTorch; sh.uniforms.uWave = GU.uWave; }
    var ground = new THREE.MeshStandardMaterial({ color: C(0x0A1B19), roughness: .55, metalness: .3, envMapIntensity: .55 }); ground.defines = { USE_UV: '' };
    ground.onBeforeCompile = function (sh) { for (var k in GU) sh.uniforms[k] = GU[k];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tSt; uniform sampler2D tWa; uniform vec4 uSpot[6]; uniform float uTime; uniform float uGlow; varying vec2 vWp; float ppWa; float ppSt;\n' + LIT)
        .replace('#include <map_fragment>', '#include <map_fragment>\nppWa = texture2D(tWa, vUv).r; ppSt = texture2D(tSt, vUv).r * (1. - ppWa);\ndiffuseColor.rgb = mix(diffuseColor.rgb * (1. + ppSt * 1.3), vec3(.0045, .041, .055), ppWa);')
        .replace(OUT, 'outgoingLight *= mix(1., .03 + ppLit(vWp) * 1.5, uDark); outgoingLight += vec3(1., .36, .07) * ppSt * ppFront(vWp) * 1.6 * uDark; outgoingLight += vec3(1., .42, .1) * ppSt * ppWv(vWp) * uDark * .85;\n' + OUT).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .09, ppWa);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .8, ppWa);')
        .replace('#include <emissivemap_fragment>', ['#include <emissivemap_fragment>', POOL,
          'float ppMaj = smoothstep(.5, .92, ppSt); vec3 ppSun = vec3(.855, .254, .033);',
          'totalEmissiveRadiance += mix(vec3(.5, .62, .58) * .075, ppSun * .42, ppMaj) * ppSt * uGlow;',
          'totalEmissiveRadiance += ppSun * ppSt * (ppPool * .5 + ppRun * 2.4);',
          'totalEmissiveRadiance += vec3(.004, .03, .036) * ppWa + ppSun * ppPool * .006 * (1. - ppWa);'].join('\n')); };
    var gm = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), ground); gm.rotation.x = -Math.PI / 2; gm.receiveShadow = true; scene.add(gm);
    var under = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: 0x000000 })); under.rotation.x = -Math.PI / 2; under.position.y = -.05; scene.add(under);
    function mask(m, x, z) { if (!m) return 0; var u = cl((x + HALF) / (2 * HALF), 0, .9999), v = cl((z + HALF) / (2 * HALF), 0, .9999); return m[((v * MS) | 0) * MS + ((u * MS) | 0)] / 255; }

    /* ---------- the blocks: one building in each real city block ---------- */
    var NB = PP.n, I16 = new Int16Array(NB * 6); (function () { var raw = atob(PP.blocks), u8 = new Uint8Array(I16.buffer); for (var q = 0; q < raw.length; q++) u8[q] = raw.charCodeAt(q); })();
    var bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0);
    var blockM = new THREE.MeshStandardMaterial({ color: C(0x17302C), roughness: .45, metalness: .25, envMapIntensity: 1.0 });
    blockM.extensions = { derivatives: true };
    blockM.onBeforeCompile = function (sh) { sh.uniforms.uSpot = GU.uSpot; sh.uniforms.uTime = GU.uTime; sh.uniforms.uNight = GU.uNight; lights(sh);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp; varying vec3 vBp; varying vec3 vBs; varying vec3 vBn; varying float vBr;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 ppW = vec4(transformed, 1.); vBp = position; vBn = normal; vBs = vec3(1.); vBr = 0.;\n#ifdef USE_INSTANCING\nppW = instanceMatrix * ppW; vBs = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vBr = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);\n#endif\nvWp = (modelMatrix * ppW).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSpot[6]; uniform float uTime; uniform float uNight; varying vec2 vWp; varying vec3 vBp; varying vec3 vBs; varying vec3 vBn; varying float vBr;\n' + LIT).replace(OUT, 'outgoingLight *= mix(1., .03 + ppLit(vWp) * 1.5, uDark); outgoingLight += vec3(1., .5, .16) * ppWv(vWp) * uDark * (.015 + .13 * step(.7, vBr));\n' + OUT)
        .replace('#include <emissivemap_fragment>', ['#include <emissivemap_fragment>', POOL,
          'float wSide = 1. - step(.5, abs(vBn.y)); float wX = step(.5, abs(vBn.x));',
          'vec2 wuv = vec2(mix(vBp.x * vBs.x, vBp.z * vBs.z, wX), vBp.y * vBs.y) / vec2(.036, .031); vec2 wc = floor(wuv), wf = fract(wuv);',
          'float wr = fract(sin(dot(wc + vBr * 57. + wX * 13., vec2(127.1, 311.7))) * 43758.5453);',
          'float wOn = step(1. - (.07 + .42 * min(ppPool, 1.2)) * uNight - .34 * uDark * ppLit(vWp), wr);',
          'float wMask = step(.2, wf.x) * step(wf.x, .8) * step(.24, wf.y) * step(wf.y, .82) * smoothstep(1.1, .3, max(fwidth(wuv.x), fwidth(wuv.y)));',
          'totalEmissiveRadiance += vec3(1., .7, .36) * wSide * wOn * wMask * (.5 + .7 * wr) + vec3(.855, .254, .033) * ppPool * .04;'].join('\n')); };
    var blocks = new THREE.InstancedMesh(bg, blockM, NB), D = new THREE.Object3D(), tc = new THREE.Color(), BM = [], ZERO = new THREE.Matrix4().makeScale(0, 0, 0), hidden = {};
    for (i = 0; i < NB; i++) { var o = i * 6; D.position.set(I16[o] / 400, 0, I16[o + 1] / 400); D.rotation.set(0, -I16[o + 5] / 10000, 0); D.scale.set(I16[o + 2] / 2000, I16[o + 4] / 4000, I16[o + 3] / 2000); D.updateMatrix(); BM.push(D.matrix.clone()); blocks.setMatrixAt(i, D.matrix); var g0 = .78 + R() * .5; tc.setRGB(g0, g0, g0); blocks.setColorAt(i, tc); }
    if (mobile && PP.n0) blocks.count = Math.min(NB, PP.n0 + 2600);   /* the outer districts added by tools/pp_extend.py come nearest first: a phone draws half of them */
    blocks.castShadow = true; blocks.receiveShadow = true; scene.add(blocks);
    /* a pin keeps its foot and the track of its wheel free of buildings */
    function clear(id, x, z, r0, r1, r2) { var hd = hidden[id] || (hidden[id] = []), q; for (q = 0; q < hd.length; q++) blocks.setMatrixAt(hd[q], BM[hd[q]]); hd.length = 0;
      if (x != null) for (q = 0; q < NB; q++) { var dd = Math.hypot(I16[q * 6] / 400 - x, I16[q * 6 + 1] / 400 - z), hs = Math.max(I16[q * 6 + 2], I16[q * 6 + 3]) / 4000 * 1.3; if (dd < r0 + hs || (dd > r1 - hs && dd < r2 + hs)) { blocks.setMatrixAt(q, ZERO); hd.push(q); } }
      blocks.instanceMatrix.needsUpdate = true; }

    /* ---------- points of light: lamps along the real avenues, sparks when a pin lands ---------- */
    var NL = mobile ? 180 : 320, NSP = 70, NT = NL + NSP, pP = new Float32Array(NT * 3), pC = new Float32Array(NT * 3), pS = new Float32Array(NT), pPh = new Float32Array(NT), sparks = [];
    var ptG = new THREE.BufferGeometry(); ptG.setAttribute('position', new THREE.BufferAttribute(pP, 3)); ptG.setAttribute('aC', new THREE.BufferAttribute(pC, 3)); ptG.setAttribute('aS', new THREE.BufferAttribute(pS, 1)); ptG.setAttribute('aP', new THREE.BufferAttribute(pPh, 1));
    var ptM = new THREE.ShaderMaterial({ uniforms: { uPx: { value: 600 }, uT: { value: 0 }, uGlow: GU.uGlow, uSpot: GU.uSpot, uDark: GU.uDark, uTorch: GU.uTorch, uWave: GU.uWave }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: 'uniform vec4 uSpot[6];' + LIT + 'attribute vec3 aC; attribute float aS; attribute float aP; varying vec3 vC; uniform float uPx; uniform float uT; uniform float uGlow; void main(){ vC = aC * (aP > 50. ? 1. : (.55 + .45 * sin(uT * 1.3 + aP)) * uGlow * mix(1., .06 + ppLit(position.xz) * 1.3, uDark)); vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aS * uPx / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; void main(){ float a = smoothstep(.5, .0, length(gl_PointCoord - .5)); gl_FragColor = vec4(vC * a * a, 0.); }' });
    var pts = new THREE.Points(ptG, ptM); pts.frustumCulled = false; scene.add(pts);
    for (i = 0; i < NSP; i++) { var s0 = NL + i; pPh[s0] = 99; pC[s0 * 3] = 3.2; pC[s0 * 3 + 1] = 1.7; pC[s0 * 3 + 2] = .7; sparks.push({ i: s0, life: 0 }); }
    function lamps() { var n = 0, tries = 0; while (n < NL && tries++ < 60000) { var x = (R() * 2 - 1) * 17 + 1.5, z = (R() * 2 - 1) * 15; if (mask(stM, x, z) < .62 || mask(waM, x, z) > .3) continue; pP[n * 3] = x; pP[n * 3 + 1] = .1; pP[n * 3 + 2] = z; var warm = R() < .72; pC[n * 3] = warm ? 1.5 : .8; pC[n * 3 + 1] = warm ? .75 : 1.2; pC[n * 3 + 2] = warm ? .3 : 1.2; pS[n] = .1 + R() * .08; pPh[n] = R() * TAU; n++; }
      ptG.attributes.position.needsUpdate = ptG.attributes.aC.needsUpdate = ptG.attributes.aS.needsUpdate = ptG.attributes.aP.needsUpdate = true; }
    function burst(x, z, n) { for (var q = 0, k = 0; q < NSP && k < n; q++) { var s = sparks[q]; if (s.life > 0) continue; var a = R() * TAU, v = 2.2 + R() * 4.2; s.x = x; s.y = .15; s.z = z; s.vx = Math.cos(a) * v; s.vz = Math.sin(a) * v; s.vy = 2.5 + R() * 5; s.life = s.max = .6 + R() * .6; k++; } }
    function stepSparks(dt) { for (var q = 0; q < NSP; q++) { var s = sparks[q], o = s.i * 3; if (s.life <= 0) { pS[s.i] = 0; continue; } s.life -= dt; s.vy -= 13 * dt; s.x += s.vx * dt; s.y = Math.max(.05, s.y + s.vy * dt); s.z += s.vz * dt; pP[o] = s.x; pP[o + 1] = s.y; pP[o + 2] = s.z; pS[s.i] = .22 * cl(s.life / s.max, 0, 1); }
      ptG.attributes.position.needsUpdate = ptG.attributes.aS.needsUpdate = true; }

    /* ---------- the pins ---------- */
    function pinShape() { var s = new THREE.Shape(), k, th, x, y; for (k = 0; k <= 64; k++) { th = (180 + 283.25 * k / 64) * Math.PI / 180; x = 24 + 24 * Math.cos(th); y = 45 - 24 * Math.sin(th); if (k) s.lineTo(x, y); else s.moveTo(x, y); }
      s.lineTo(18.5, 14); s.lineTo(2.6, -6); s.lineTo(0, 9); s.closePath(); var h = new THREE.Path(); h.absarc(24, 45, 8.2, 0, TAU, true); s.holes.push(h); return s; }
    var pinG = new THREE.ExtrudeGeometry(pinShape(), { depth: 8, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 2.0, bevelSegments: 6, curveSegments: 28 }); pinG.translate(-2.6, 6, -4); // origin: the tip
    var MR = .8, MD = .15, PH = .86, MY = PH + MR + .3, PSC = PH / 75, ringG = new THREE.RingGeometry(.36, .41, 96), ringBaseM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, .09, .012), transparent: true, opacity: .9, depthWrite: false });
    var waveG = new THREE.RingGeometry(.93, 1, 96);
    /* the wheel: the same track of dark glass with two rails of light as the circle of the home page, in seven links */
    var WR1 = 1.22, WR2 = 1.62,   /* a quarter smaller on 15 Dec 2026: the circles around the pins were too wide */
         WRM = (WR1 + WR2) / 2, wheelG = (function (segs) { var PF = [[WR1, -.3], [WR1, -.035], [WR1 + .035, 0], [WR2 - .035, 0], [WR2, -.035], [WR2, -.3]], pos = [], nor = [], ab = [], idx = [], e, q, a, v = 0;
      for (e = 0; e < 5; e++) { var p0 = PF[e], p1 = PF[e + 1], dr = p1[0] - p0[0], dy = p1[1] - p0[1], ln = Math.hypot(dr, dy), top = e === 2; dr /= ln; dy /= ln;
        for (q = 0; q <= segs; q++) { a = q / segs * TAU; var rx = Math.sin(a), rz = Math.cos(a), nx = -dy * rx, ny = dr, nz = -dy * rz, t = q / segs;
          pos.push(p0[0] * rx, p0[1], p0[0] * rz, p1[0] * rx, p1[1], p1[0] * rz); nor.push(nx, ny, nz, nx, ny, nz);
          var fz = top ? 0 : (e === 1 || e === 3 ? 1 : 2); ab.push(t, (p0[0] - WR1) / (WR2 - WR1), fz, t, (p1[0] - WR1) / (WR2 - WR1), fz); }
        for (q = 0; q < segs; q++) { var b = v + q * 2; idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } v += (segs + 1) * 2; }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(ab, 3)); g.setIndex(idx); return g; })(mobile ? 168 : 252);
    function wheelMat(U) { var m = new THREE.MeshStandardMaterial({ color: C(0x0C1E1C), roughness: .24, metalness: .6, envMapIntensity: 1.0 });
      m.onBeforeCompile = function (sh) { for (var k in U) sh.uniforms[k] = U[k];
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aB; varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aB;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSeg[7]; uniform float uGlow; uniform float uTime; uniform float uAct; varying vec3 vB;')
          .replace('#include <emissivemap_fragment>', ['#include <emissivemap_fragment>',
            'float wT = fract(vB.x + .0714286); float wI = floor(wT * 7.); float wF = fract(wT * 7.); float wLit = 0.;',
            'float wV = 0.; for (int i = 0; i < 7; i++) { if (abs(float(i) - wI) < .5) wV = uSeg[i]; }',
            'wLit = (1. - smoothstep(wV - .03, wV + .008, wF)) * step(.004, wV); float wHead = exp(-abs(wF - wV) * 46.) * step(.004, wV) * step(wV, .985);',
            'float wGap = smoothstep(.0, .028, wF) * smoothstep(1., .972, wF);',
            'float wE = min(vB.y, 1. - vB.y); float wTop = 1. - step(.5, vB.z); float wWall = step(1.5, vB.z); float wCh = step(.5, vB.z) * (1. - wWall);',
            'float wRail = (1. - smoothstep(.035, .07, abs(wE - .16))) * wTop;',
            'float wBeads = pow(.5 + .5 * sin((vB.x * 21. - uTime * .45) * 6.2832), 14.);',
            'float wSpill = exp(-max(wE - .16, 0.) * 7.) * wTop;',
            'float wAc = 1. - smoothstep(.4, .6, min(abs(wI - uAct), 7. - abs(wI - uAct)));',
            'float wStud = wTop * (1. - smoothstep(.11, .145, length(vec2((wF - .5) * ' + (TAU * WRM / 7).toFixed(3) + ', (vB.y - .5) * ' + (WR2 - WR1).toFixed(3) + '))));',
            'vec3 wSun = vec3(.855, .254, .033); vec3 wHot = vec3(1., .70, .36);',
            'vec3 wEm = wSun * wRail * wLit * wGap * (2.2 + 4. * wBeads + 3. * uGlow + 3.5 * wAc);',
            'wEm += vec3(.045, .08, .075) * wRail * (1. - wLit) * wGap * (1. + 2.5 * wAc);',
            'wEm += wSun * wSpill * wLit * wGap * (.1 + .16 * uGlow + .3 * wAc);',
            'wEm += wSun * wLit * wGap * (wCh * (1.4 + 2. * uGlow + 2. * wAc) + wWall * (.03 + .16 * uGlow));',
            'wEm += wHot * wHead * wGap * (5. * wRail + 1.2 * wTop * wSpill + 2. * wCh);',
            'wEm = mix(wEm, mix(vec3(.05, .09, .085) * (1. + 2. * wAc), wHot * (3.2 + 3. * wAc), step(.5, wV)), wStud);',
            'totalEmissiveRadiance += wEm;'].join('\n')); };
      return m; }
    function label(cls, html) { var d = document.createElement('div'); d.className = cls; if (html != null) d.innerHTML = html; box.appendChild(d); return d; }
    var pins = items.map(function (it, k) { var p = { it: it, k: k, x: it.x, z: it.z, you: !!it.you, t0: it.you ? 1e9 : .5 + k * .55, hover: 0, beat: 0, dim: 0, show: 0, showT: 0, rot: 0, act: 0, glow: 0, seg: [0, 0, 0, 0, 0, 0, 0], segT: [0, 0, 0, 0, 0, 0, 0], wave: -1, landed: false, focus: false };
      p.g = new THREE.Group(); p.g.position.set(p.x, 0, p.z); scene.add(p.g);
      p.m = new THREE.Mesh(pinG, new THREE.MeshStandardMaterial({ color: C(SUN), emissive: C(SUN), emissiveIntensity: .9, roughness: .3, metalness: .1, envMapIntensity: 1.1 })); p.m.castShadow = true; p.m.scale.setScalar(PSC); p.g.add(p.m);
      var rb = new THREE.Mesh(ringG, ringBaseM); rb.rotation.x = -Math.PI / 2; rb.position.y = .03; p.g.add(rb);
      p.rm = new THREE.ShaderMaterial({ uniforms: { uFill: { value: 0 }, uGlow: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'uniform float uFill; uniform float uGlow; varying vec2 vP; void main(){ float a = fract(.25 - atan(vP.y, vP.x) / 6.2832); if (a > uFill) discard; gl_FragColor = vec4(vec3(.855, .254, .033) * (2.6 + 3. * uGlow), 1.); }' });
      var rf = new THREE.Mesh(ringG, p.rm); rf.rotation.x = -Math.PI / 2; rf.position.y = .035; p.g.add(rf); p.ring = [rb, rf];
      p.wm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, .8, .16), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); p.wv = new THREE.Mesh(waveG, p.wm); p.wv.rotation.x = -Math.PI / 2; p.wv.position.y = .05; p.wv.visible = false; p.g.add(p.wv);
      p.U = { uSeg: { value: p.seg }, uGlow: { value: 0 }, uTime: GU.uTime, uAct: { value: -9 } };
      p.wh = new THREE.Mesh(wheelG, wheelMat(p.U)); p.wh.position.y = .17; p.wh.receiveShadow = true; p.wh.visible = false; p.g.add(p.wh);
      p.disc = new THREE.Mesh(new THREE.CircleGeometry(WR1, 72), new THREE.MeshBasicMaterial({ color: new THREE.Color(.012, .03, .028), transparent: true, opacity: 0, depthWrite: false })); p.disc.rotation.x = -Math.PI / 2; p.disc.position.y = .02; p.disc.visible = false; p.g.add(p.disc);
      if (it.c && it.c.logo) { var mt = TL.load(it.c.logo, function () { if (FREEZE && ready) render(2, 0); }); mt.encoding = THREE.sRGBEncoding; mt.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
        var rimM = new THREE.MeshStandardMaterial({ color: C(SUN), emissive: C(SUN), emissiveIntensity: .75, roughness: .28, metalness: .3, envMapIntensity: 1.2 }), faceM = new THREE.MeshStandardMaterial({ map: mt, emissive: new THREE.Color(1, 1, 1), emissiveMap: mt, emissiveIntensity: .62, roughness: .5, metalness: 0, envMapIntensity: .35 });
        p.med = new THREE.Group(); var rim = new THREE.Mesh(new THREE.CylinderGeometry(MR, MR, MD, 64, 1, true), rimM); rim.rotation.x = Math.PI / 2; p.med.add(rim);
        [1, -1].forEach(function (sd) { var f = new THREE.Mesh(new THREE.CircleGeometry(MR - .07, 64), faceM), bz = new THREE.Mesh(new THREE.RingGeometry(MR - .075, MR, 64), rimM); f.position.z = bz.position.z = sd * MD / 2; if (sd < 0) { f.rotation.y = Math.PI; bz.rotation.y = Math.PI; } p.med.add(f); p.med.add(bz); });
        p.med.traverse(function (o) { if (o.isMesh) o.castShadow = true; }); p.med.position.y = MY; p.med.visible = false; p.g.add(p.med); }
      p.mkMed = function (faceM) { var rimM = new THREE.MeshStandardMaterial({ color: C(SUN), emissive: C(SUN), emissiveIntensity: .75, roughness: .28, metalness: .3, envMapIntensity: 1.2 }), g = new THREE.Group(), rim = new THREE.Mesh(new THREE.CylinderGeometry(MR, MR, MD, 64, 1, true), rimM); rim.rotation.x = Math.PI / 2; g.add(rim);
        [1, -1].forEach(function (sd) { var f = new THREE.Mesh(new THREE.CircleGeometry(MR - .07, 64), faceM), bz = new THREE.Mesh(new THREE.RingGeometry(MR - .075, MR, 64), rimM); f.position.z = bz.position.z = sd * MD / 2; if (sd < 0) { f.rotation.y = Math.PI; bz.rotation.y = Math.PI; } g.add(f); g.add(bz); });
        g.traverse(function (o) { if (o.isMesh) o.castShadow = true; }); g.position.y = MY; g.visible = false; p.g.add(g); return g; };
      p.nums = []; for (var n = 0; n < 7; n++) p.nums.push(label('ppw-n', '0' + (n + 1)));
      p.call = label('ppw-call', '');
      if (!p.you) clear('p' + k, p.x, p.z, .34, WR1 - .08, WR2 + .08);
      return p; });

    /* ---------- the names of the city ---------- */
    var marks = O.marks || [];
    var names = (PP.places || []).map(function (a) { var w = window.AP_W(a.lat, a.lng), t = KMN ? KMN[a.n] || a.n : FR ? a.fr : a.n; return { a: a, x: w[0], z: w[1], el: label('ppl ppl-' + a.k, a.k === 2 ? '<i></i><span></span>' : '<span></span>'), w: t.length * (KMN ? 6 : a.k === 1 ? 8.6 : 7) + (a.k === 2 ? 16 : 0), on: false, t: t }; });
    var BX = [];   /* the boxes of the chips and call-outs on screen this frame: a place name never sits under one of them */
    names.forEach(function (n) { n.el.querySelector('span').textContent = n.t; }); names.sort(function (a, b) { return (a.a.k === 1 ? 0 : a.a.k === 0 ? 1 : 2) * 100 + a.a.r - ((b.a.k === 1 ? 0 : b.a.k === 0 ? 1 : 2) * 100 + b.a.r); });

    /* ---------- post: HDR → bloom → grade (same as the circle) ---------- */
    var HF = isGL2 || renderer.extensions.get('OES_texture_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType, rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: HF };
    var rtS = isGL2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(4, 4, rtOpt) : new THREE.WebGLRenderTarget(4, 4, rtOpt); if (rtS.samples !== undefined) rtS.samples = mobile ? 2 : 4;
    /* when the city is only seen out of focus it is drawn at half the size, apart from the objects: same picture, a quarter of the work */
    var rtL = isGL2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(4, 4, rtOpt) : new THREE.WebGLRenderTarget(4, 4, rtOpt); if (rtL.samples !== undefined) rtL.samples = mobile ? 2 : 4;
    var LOWOK = !window.AP_NOLOW, isLow = false, FRM = 0, BLK = new THREE.Color(0), PX0 = 600;
    var rtA = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtB = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtC = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtD = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtE = new THREE.WebGLRenderTarget(4, 4, rtOpt);
    var qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qScene.add(quad);
    var VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    function QM(u, fs) { var m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs }); m.blending = THREE.NoBlending; m.depthTest = false; m.depthWrite = false; return m; }
    var mBright = QM({ t: { value: null }, t2: { value: null }, uLow: { value: 0 }, th: { value: 1.6 }, uOn: { value: 0 } }, 'uniform sampler2D t; uniform sampler2D t2; uniform float uLow; uniform float th; uniform float uOn; varying vec2 vUv; void main(){ vec4 s = texture2D(t, vUv); vec3 c = s.rgb * (1. - uOn); if (uLow > .5) c += texture2D(t2, vUv).rgb * clamp(s.a, 0., 1.); float l = max(c.r, max(c.g, c.b)); float k = max(0., l - th) / max(l, 1e-4); gl_FragColor = vec4(min(c * k, vec3(24.)), 1.); }');
    var mBlur = QM({ t: { value: null }, dir: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * .227; c += texture2D(t, vUv + dir * 1.3846).rgb * .3162; c += texture2D(t, vUv - dir * 1.3846).rgb * .3162; c += texture2D(t, vUv + dir * 3.2308).rgb * .0703; c += texture2D(t, vUv - dir * 3.2308).rgb * .0703; gl_FragColor = vec4(c, 1.); }');
    var mComp = QM({ tS: { value: null }, tB1: { value: null }, tB2: { value: null }, tB3: { value: null }, tF: { value: null }, uLow: { value: 0 }, uDof: { value: 0 }, uSc: { value: new THREE.Vector3() }, uFl: { value: 0 }, uW: { value: new THREE.Vector4() }, uWa: { value: new THREE.Vector3() }, uWb: { value: new THREE.Vector3() }, uWc: { value: new THREE.Vector3() }, uWp: { value: new THREE.Vector2() }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uVig: { value: O.mode === 'site' ? .3 : .55 } }, [
      'uniform sampler2D tS; uniform sampler2D tB1; uniform sampler2D tB2; uniform sampler2D tB3; uniform sampler2D tF; uniform float uLow; uniform float uDof; uniform vec3 uSc; uniform float uFl; uniform vec4 uW; uniform vec3 uWa; uniform vec3 uWb; uniform vec3 uWc; uniform vec2 uWp; uniform float uT; uniform float uVig; uniform vec2 uRes; varying vec2 vUv;',
      'float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'void main(){ vec4 s0 = texture2D(tS, vUv); if (uLow > .5) s0.rgb += texture2D(tF, vUv).rgb * mix(1., .62, uDof) * clamp(s0.a, 0., 1.); else if (uDof > .01) s0.rgb = mix(s0.rgb, texture2D(tF, vUv).rgb * mix(1., .62, uDof), clamp(s0.a, 0., 1.) * smoothstep(.0, .35, uDof)); vec3 c = max(s0.rgb + texture2D(tB1, vUv).rgb * .3 + texture2D(tB2, vUv).rgb * .32 + texture2D(tB3, vUv).rgb * .4, 0.);',
      ' float bg = clamp(s0.a, 0., 1.); c *= mix(1., (1. - uSc.x * (1. - smoothstep(.06, .6, vUv.x))) * (1. - min(uSc.y, .97) * (1. - smoothstep(max(0., uSc.y - 1.) * .62, .58 + max(0., uSc.y - 1.) * .3, vUv.y))) * (1. - uSc.z * smoothstep(.5, .78, vUv.y)) * (1. - .78 * smoothstep(.86, .985, vUv.y)), bg); c *= 1. + uFl * (.35 + .65 * bg);',   /* shades for the words: on the city only, never on the objects */
      ' float m = max(c.r, max(c.g, c.b)); float tm = 1. - exp(-m * 1.08); c = m > 1e-5 ? c * (tm / m) : vec3(0.); c = mix(c, tm * vec3(1., .88, .66), smoothstep(3.2, 14., m) * .55);',
      ' c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(vec3(.0031308), c));',
      ' vec2 d = vUv - .5; c *= 1. - uVig * mix(.2, 1., bg) * smoothstep(.35, .85, length(d * vec2(1., 1.15)));',
      ' c += (h(vUv * uRes + fract(uT) * 91.) - .5) * mix(.006, .024, bg);',
      /* a client's colours: a flat ground and two discs inside the circle that opens from the logo, with the soft shadow of what stands in front */
      ' if (uW.w > .5) { vec2 px = vUv * uRes; float H = uRes.y, d = distance(px, uW.xy) - uW.z, ins = 1. - smoothstep(-1., 1., d); vec3 w = uWa; w = mix(w, uWb, 1. - smoothstep(-1., 1., distance(px, vec2(uRes.x - .26 * H, .88 * H) + uWp * H * .03) - .48 * H)); w = mix(w, uWc, 1. - smoothstep(-1., 1., distance(px, vec2(.14 * H, .02 * H) - uWp * H * .02) - .28 * H));',
      '  float sh = texture2D(tF, vUv + vec2(-.014 * H / uRes.x, .036)).r; w *= 1. - .46 * sh * sh * (3. - 2. * sh); c = mix(c, w, ins * bg); c = mix(c, vec3(.933, .541, .2), (1. - smoothstep(0., 2., abs(d))) * bg * .9 * (1. - ins * .5)); }',
      ' gl_FragColor = vec4(max(c, 0.), 1.); }'].join('\n'));
    /* depth of field: what is marked with alpha 0 (js/ap-stage3d.js: the phone, the cards, the price) stays sharp, the city behind turns into discs of light */
    var rtF = new THREE.WebGLRenderTarget(4, 4, rtOpt), TAPS = mobile ? 18 : 44;
    var mDof = QM({ t: { value: null }, r: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 r; varying vec2 vUv; void main(){ vec3 c = vec3(0.); float w = 1e-4; for (int i = 0; i < ' + TAPS + '; i++) { float f = float(i), a = f * 2.39996, q = sqrt((f + .5) / ' + TAPS + '.); vec4 s = texture2D(t, vUv + vec2(cos(a), sin(a)) * q * r); vec3 k = min(max(s.rgb, 0.), vec3(9.)); float m = smoothstep(.9, .99, s.a) * (1. + 1.1 * min(4., max(k.r, max(k.g, k.b)))); c += k * m; w += m; } gl_FragColor = vec4(c / w, 1.); }');
    /* the soft shadow of the objects on a client's colours: how much of the neighbourhood they cover */
    var mSh = QM({ t: { value: null }, r: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 r; varying vec2 vUv; void main(){ float c = 0.; for (int i = 0; i < 24; i++) { float f = float(i), a = f * 2.39996, q = sqrt((f + .5) / 24.); c += 1. - clamp(texture2D(t, vUv + vec2(cos(a), sin(a)) * q * r).a, 0., 1.); } gl_FragColor = vec4(vec3(c / 24.), 1.); }');
    function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qScene, qCam); }
    function blur(src, tmp, dst, s) { mBlur.uniforms.t.value = src.texture; mBlur.uniforms.dir.value.set(s / tmp.width, 0); pass(mBlur, tmp); mBlur.uniforms.t.value = tmp.texture; mBlur.uniforms.dir.value.set(0, s / dst.height); pass(mBlur, dst); }

    /* ---------- the camera: a shot is where it looks, from how far, and where that lands on the screen ---------- */
    var cxm = 0, czm = 0, span = 4, nC = 0; pins.forEach(function (p) { if (!p.you) { cxm += p.x; czm += p.z; nC++; } }); cxm /= nC || 1; czm /= nC || 1; pins.forEach(function (p) { if (!p.you) span = Math.max(span, 2 * Math.hypot(p.x - cxm, p.z - czm)); });
    var CITY = { x: cxm, z: czm, d: 14 + span * 1.75, az: -.24, el: .74, ox: 0, oy: 0, y: .3 };
    var cam = { x: CITY.x, z: CITY.z, y: .3, d: CITY.d * 1.5, az: -.5, el: 1.05, ox: 0, oy: 0 }, tg = { x: CITY.x, z: CITY.z, y: .3, d: CITY.d, az: CITY.az, el: CITY.el, ox: 0, oy: 0 }, hop = 0, hopT = 1, hopD = 1.5, mx = 0, my = 0, sxm = 0, sym = 0, T0 = -1, TT = 0, hov = -1, ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    function shot(s, now) { var k; if (s.k != null && pins[s.k]) { s.x = pins[s.k].x + (s.dx || 0); s.z = pins[s.k].z + (s.dz || 0); if (s.y == null) s.y = .95; }
      var far = Math.hypot((s.x != null ? s.x : tg.x) - tg.x, (s.z != null ? s.z : tg.z) - tg.z);
      for (k in tg) if (s[k] != null) tg[k] = s[k];
      if (now || FREEZE) { for (k in tg) cam[k] = tg[k]; hop = 0; } else if (far > 3) { hop = Math.min(far * .5, 9); hopT = 0; hopD = cl(.9 + far * .09, 1.1, 2.2); } }
    function place(t, dt) { var k, e = 1 - Math.exp(-dt * (hopT < 1 ? 2.6 / hopD * 1.6 : 3.2)); for (k in tg) cam[k] += (tg[k] - cam[k]) * e;
      if (hopT < 1) hopT = Math.min(1, hopT + dt / hopD);
      var d = cam.d + hop * Math.sin(Math.PI * hopT), az = cam.az + sxm * .1 + .02 * Math.sin(t * .2), el = cl(cam.el - sym * .04, .2, 1.4);
      camera.position.set(cam.x + d * Math.sin(az) * Math.cos(el), cam.y + d * Math.sin(el), cam.z + d * Math.cos(az) * Math.cos(el)); camera.lookAt(cam.x, cam.y, cam.z);
      if (cam.ox || cam.oy) camera.setViewOffset(W, H, -cam.ox * W, -cam.oy * H, W, H); else if (camera.view) camera.clearViewOffset();
      key.position.set(cam.x + SKY.dir.x * 1.6, SKY.dir.y * 1.6, cam.z + SKY.dir.z * 1.6); key.target.position.set(cam.x, 0, cam.z); scene.fog.near = d + 6; scene.fog.far = d + 42; return d; }

    /* lights on (16 Dec 2026): the city is dark; a lamp follows the pointer, a client in focus lights its district (focus), the wave lights the whole city */
    var DK = { d: O.dark || 0, dT: O.dark || 0, w: 0, wT: 0, tz: 0, on: 1, px: .62, py: .42, seen: false, fog: new THREE.Color(), x: 0, z: 0 };
    window.addEventListener('pointermove', function (e) { DK.seen = e.pointerType !== 'touch'; DK.px = e.clientX / window.innerWidth; DK.py = e.clientY / window.innerHeight; }, { passive: true });
    function step2(t, dt) { var f = FREEZE ? 1 : 1 - Math.exp(-dt * 3), q; DK.d += (DK.dT - DK.d) * f; DK.w += ((FLR > 0 ? 46 : DK.wT) - DK.w) * (FREEZE ? 1 : 1 - Math.exp(-dt * 2.4)); if (FLR > 0) FLR -= dt; GU.uDark.value = DK.d;
      GU.uWave.value.set(DK.cx != null ? DK.cx : CITY.x, DK.cz != null ? DK.cz : CITY.z, DK.w, DK.w > .3 ? cl(1.4 - DK.w / 30, 0, 1) : 0);
      for (q = 0; q < pins.length; q++) pins[q].foc = (pins[q].foc || 0) + ((pins[q].focT || 0) - (pins[q].foc || 0)) * (FREEZE ? 1 : 1 - Math.exp(-dt * 1.6));
      if (!DK.seen) { DK.px = .5 + .3 * Math.sin(t * .37 + 1.2); DK.py = .5 + .2 * Math.sin(t * .53); }
      ndc.set(DK.px * 2 - 1, -(DK.py * 2 - 1)); ray.setFromCamera(ndc, camera); var g = ray.ray.intersectPlane(plane, V); if (g && V.distanceTo(camera.position) < 60) { var e = FREEZE ? 1 : 1 - Math.exp(-dt * 7); DK.x += (V.x - DK.x) * e; DK.z += (V.z - DK.z) * e; }
      DK.tz += (DK.on - DK.tz) * f; GU.uTorch.value.set(DK.x, DK.z, .62 * DK.tz, 2.1 + cam.d * .035);
      var lum = 1 - DK.d * .8 * (1 - cl(DK.w / 24, 0, 1) * .7); DK.fog.copy(fogC).multiplyScalar(lum); scene.background = DK.fog; scene.fog.color.copy(DK.fog); }

    var stage = null, DOF = 0, slow2 = 0, SC = { l: 0, b: 0, t: 0, lT: 0, bT: 0, tT: 0 }, SK = 0, FLS = 0, GONE = 0, FLR = 0, LV = 0, WO = null, COV = false, WBG = new THREE.Color();
    function curve(h) { /* the colour the render needs so that the screen shows exactly this one */ var c = new THREE.Color(h), l = c.clone().convertSRGBToLinear(), m = Math.max(l.r, l.g, l.b, 1e-4), k = -Math.log(1 - Math.min(m, .965)) / 1.08 / m; return { s: new THREE.Vector3(c.r, c.g, c.b), h: l.multiplyScalar(k) }; }
    function render(t, dt) {
      if (T0 < 0) T0 = t; var tt = TT = FREEZE ? 9 : t - T0, k, n, nSpot = 0, d = place(t, dt);
      sxm += (mx - sxm) * Math.min(1, dt * 3.5); sym += (my - sym) * Math.min(1, dt * 3.5); GU.uTime.value = t; LV = window.APSnd && !FREEZE ? window.APSnd.lv || 0 : 0; GU.uGlow.value = SKY.glow * (1 + .8 * LV);   /* with the sound on, the lamps breathe with the low notes */ GU.uNight.value = 1 - .9 * SKY.day;
      for (k = 0; k < pins.length; k++) { var p = pins[k], a = cl((tt - p.t0) / (p.you ? 1.05 : .85), 0, 1), on = a > 0, b = bounce(a), sq = Math.sin(Math.PI * cl((a - .36) / .12, 0, 1));
        p.dim += ((p.dimT || 0) - p.dim) * Math.min(1, dt * 3); if (FREEZE) p.dim = p.dimT || 0; p.gone = FREEZE ? GONE : (p.gone || 0) + (GONE - (p.gone || 0)) * Math.min(1, dt * (GONE > (p.gone || 0) ? 9 : 5)); p.g.scale.setScalar((1 - .42 * p.dim) * Math.max(.001, 1 - p.gone));
        p.hover += ((hov === k ? 1 : 0) - p.hover) * Math.min(1, dt * 10); p.beat = Math.max(0, p.beat - dt * 2.6);
        p.g.visible = on; if (!on) { if (p.it.chip) p.it.chip.classList.remove('is-v'); for (n = 0; n < 7; n++) p.nums[n].classList.remove('is-v'); p.call.classList.remove('is-v'); continue; }
        if (a >= .36 && !p.landed) { p.landed = true; if (!FREEZE) { p.wave = 0; burst(p.x, p.z, p.you ? 46 : 22); p.flash = 1; } if (p.you && O.onLand) O.onLand(k); }
        var s = PSC * (1 + .16 * p.hover + .09 * Math.sin(Math.PI * p.beat)); p.m.position.y = (1 - b) * (p.you ? 13 : 8) + .05 + .05 * Math.sin(t * 1.5 + k * 2) * (a >= 1 ? 1 : 0); p.m.scale.set(s * (1 + .14 * sq), s * (1 - .17 * sq), s); p.m.rotation.y = -.26 + .16 * Math.sin(t * .7 + k * 1.7) + sxm * .3 + (1 - a) * 2.2 * (p.you ? 1 : 0);
        p.flash = Math.max(0, (p.flash || 0) - dt * 1.4); p.m.material.emissiveIntensity = .9 + .5 * p.hover + .9 * Math.sin(Math.PI * p.beat) + 1.2 * sq + 1.5 * p.flash;
        if (p.med) { var ma = p.medOff ? 0 : cl((tt - (p.medT0 != null ? p.medT0 : p.t0 + .6)) / .75, 0, 1), mb = ma - 1, msc = ma <= 0 ? 0 : 1 + 2.70158 * mb * mb * mb + 1.70158 * mb * mb, mw = t * .7 + k * 1.3; p.med.visible = ma > 0; p.med.scale.setScalar(Math.max(.001, msc) * (1 + .08 * p.hover) * (1 - .1 * p.dim));
          var mr = FREEZE ? .32 : mw - .37 * Math.sin(2 * mw) + (1 - ma) * 7; p.fac = (p.fac || 0) + ((p.facT || 0) - (p.fac || 0)) * (FREEZE ? 1 : 1 - Math.exp(-dt * 7)); mr += (Math.round(mr / Math.PI) * Math.PI - mr) * p.fac; p.med.rotation.y = cam.az + mr; /* the score never sits on a business's logo. Measured on screen, where it matters: if the two discs overlap, the score climbs
             just far enough for its lower edge to clear the top of the logo */
          var lift = 0; if (p.you && ma > 0) { var gs = p.g.scale.x, rs = MR * p.med.scale.x * gs, rx = Math.cos(cam.az), rz = -Math.sin(cam.az),
              px = function (x, y, z) { V.set(x, y, z).project(camera); return [(V.x * .5 + .5) * W, (-V.y * .5 + .5) * H]; };
            for (var q2 = 0; q2 < pins.length; q2++) { var o2 = pins[q2]; if (o2 === p || o2.you || !o2.med || !o2.med.visible) continue;
              var g2 = o2.g.scale.x, r2 = MR * o2.med.scale.x * g2, y2 = o2.med.position.y * g2, c2 = px(o2.x, y2, o2.z), top2 = px(o2.x, y2 + r2, o2.z)[1], bot2 = px(o2.x, y2 - r2, o2.z)[1], w2 = Math.abs(px(o2.x + rx * r2, y2, o2.z + rz * r2)[0] - c2[0]);
              var clear = function (L) { var y = (MY + L) * gs, c = px(p.x, y, p.z), lo = px(p.x, y - rs, p.z)[1], hi = px(p.x, y + rs, p.z)[1], w = Math.abs(px(p.x + rx * rs, y, p.z + rz * rs)[0] - c[0]);
                return Math.abs(c[0] - c2[0]) > w + w2 + 4 || lo < top2 - 8 || (L === 0 && hi > bot2 + 8); };
              if (!clear(0)) { var a0 = 0, a1 = 4; for (var it = 0; it < 10; it++) { var mid = (a0 + a1) / 2; if (clear(mid)) a1 = mid; else a0 = mid; } lift = Math.max(lift, a1); } } }
          p.lift = p.lift == null || FREEZE ? lift : p.lift + (lift - p.lift) * (1 - Math.exp(-dt * 6));
          p.med.position.y = MY + p.lift + .07 * Math.sin(t * 1.3 + k * 2.1); }
        if (p.wave >= 0) { p.wave += dt / 1.1; if (p.wave >= 1) { p.wave = -1; p.wv.visible = false; } else { p.wv.visible = true; p.wv.scale.setScalar(.3 + 2.6 * (1 - Math.pow(1 - p.wave, 3)));   /* the wave of a landing pin stops just past its wheel (was twice as wide) */ p.wm.opacity = .9 * (1 - p.wave) * (1 - p.wave); } }
        /* the small ring under a pin, and the wheel that opens out of it when the pin is in focus */
        p.show += ((p.showT) - p.show) * (1 - Math.exp(-dt * 4.2)); if (FREEZE) p.show = p.showT; var sh = p.show, lit = 0;
        for (n = 0; n < 7; n++) { var sd = p.segT[n] - p.seg[n]; p.seg[n] += Math.sign(sd) * Math.min(Math.abs(sd), dt * (sd > 0 ? 1.5 : 4)); if (FREEZE) p.seg[n] = p.segT[n]; lit += p.seg[n]; }
        var ra = cl((tt - p.t0 - .5) / .5, 0, 1) * (1 - sm(sh, .05, .5)), cyc = ((tt + k * 2.2) % 7) / 7; p.ring[0].visible = p.ring[1].visible = ra > .01; p.ring[0].scale.setScalar(ra); p.ring[1].scale.setScalar(ra); p.rm.uniforms.uFill.value = p.you ? 0 : sm(cyc, .05, .6) * (1 - sm(cyc, .9, 1)); p.rm.uniforms.uGlow.value = p.hover * .6 + Math.sin(Math.PI * p.beat) * .8;
        p.wh.visible = p.disc.visible = sh > .02; if (p.wh.visible) { var ws = .3 + .7 * (1 - Math.pow(1 - sh, 3)); p.wh.scale.set(ws, sm(sh, .1, .8), ws); p.disc.scale.setScalar(ws); p.disc.material.opacity = .5 * sh;
          var want = cam.az - p.act / 7 * TAU, dr = want - p.rot; dr -= Math.round(dr / TAU) * TAU; p.rot += dr * (1 - Math.exp(-dt * 5)); if (FREEZE) p.rot = want; p.wh.rotation.y = p.rot;
          p.glow += ((p.glowT || 0) - p.glow) * Math.min(1, dt * 3); p.U.uGlow.value = p.glow + .5 * (p.flash || 0); p.U.uAct.value = p.actOn === false ? -9 : ((Math.round(p.act) % 7) + 7) % 7; }
        /* light spills on the streets around a pin, as far as its wheel is lit */
        if (nSpot < 6) { var pw = (p.you ? lit / 7 : .35 + .65 * lit / 7) * cl((tt - p.t0 - .3) / .8, 0, 1) + .9 * (p.flash || 0); SPOT[nSpot++].set(p.x, p.z, pw * (1 + .5 * (p.foc || 0)) * (1 + .4 * LV), 2.3 + .9 * (p.flash || 0) + 2.1 * (p.foc || 0)); }
        /* the labels follow */
        var chip = p.it.chip; if (chip) { V.set(p.x, ((p.med ? MY + MR + .1 + (p.lift || 0) : PH + .22) + p.m.position.y) * (1 - .42 * p.dim), p.z).project(camera); var cxp = (V.x * .5 + .5) * W, cyp = (-V.y * .5 + .5) * H - 13;
          chip.classList.toggle('is-v', a > .6 && V.z < 1 && !p.hideChip && p.dim < .5); chip.classList.toggle('mini', sh > .3 && !p.you && !p.med); if (p.med && sh > .3) chip.classList.remove('is-v'); chip.classList.toggle('on', hov === k);
          if (chip.classList.contains('is-v')) { var chh = chip.offsetHeight || 44, chw = chip.offsetWidth || 170;
            /* two businesses a street apart (Han Mei and Jiu Hu Weng, 17 Dec 2026): a later chip never sits on an earlier one, it climbs above it */
            var hit = function (x, y) { if (y - chh < 64 || x - chw / 2 < 4 || x + chw / 2 > W - 4) return 1; for (var bj = 0; bj < BX.length; bj++) { var bb = BX[bj]; if (Math.abs(x - bb[0]) < (chw + bb[2]) / 2 + 4 && Math.abs(y - chh / 2 - bb[1]) < (chh + bb[3]) / 2 + 4) return bb; } return 0; }, hb = hit(cxp, cyp);
            if (hb && hb.length) { var cand = [[cxp, hb[1] - hb[3] / 2 - 6], [hb[0] - hb[2] / 2 - chw / 2 - 6, cyp], [hb[0] + hb[2] / 2 + chw / 2 + 6, cyp], [cxp, hb[1] + hb[3] / 2 + chh + 6]];
              for (var ci = 0; ci < cand.length; ci++) if (!hit(cand[ci][0], cand[ci][1])) { cxp = cand[ci][0]; cyp = cand[ci][1]; break; } }
            BX.push([cxp, cyp - chh / 2, chw, chh]); }
          chip.style.transform = 'translate3d(' + cxp.toFixed(1) + 'px,' + cyp.toFixed(1) + 'px,0) translate(-50%,-100%)'; }
        var ai = ((Math.round(p.act) % 7) + 7) % 7;
        for (n = 0; n < 7; n++) { var el = p.nums[n], an = n / 7 * TAU + p.rot, vis = sh > .7 && p.numsOn !== false; if (vis) { V.set(p.x + Math.sin(an) * (WR2 + .42), .2, p.z + Math.cos(an) * (WR2 + .42)).project(camera); el.style.transform = 'translate3d(' + ((V.x * .5 + .5) * W).toFixed(1) + 'px,' + ((-V.y * .5 + .5) * H).toFixed(1) + 'px,0) translate(-50%,-50%)'; el.classList.toggle('lit', p.seg[n] > .97); el.classList.toggle('act', n === ai && p.actOn !== false); }
          el.classList.toggle('is-v', vis && V.z < 1); }
        var cs = sh > .7 && p.actOn !== false && !!p.callHtml; if (cs) { var aa = ai / 7 * TAU + p.rot; V.set(p.x + Math.sin(aa) * WRM, .42, p.z + Math.cos(aa) * WRM).project(camera); var kx = (V.x * .5 + .5) * W, ky = (-V.y * .5 + .5) * H, khh = p.call.offsetHeight || 60; p.call.style.transform = 'translate3d(' + kx.toFixed(1) + 'px,' + ky.toFixed(1) + 'px,0) translate(-50%,-100%)'; BX.push([kx, ky - khh / 2, p.call.offsetWidth || 180, khh]); } p.call.classList.toggle('is-v', cs); }
      for (; nSpot < 6; nSpot++) SPOT[nSpot].z = 0; step2(t, dt);
      for (k = 0; k < marks.length; k++) { var mk = marks[k], busy = false; for (n = 0; n < pins.length; n++) if (pins[n].show > .3 && (pins[n].you || Math.hypot(pins[n].x - mk.x, pins[n].z - mk.z) < WR2)) busy = true;
        V.set(mk.x, .05, mk.z).project(camera); var mok = ready && !busy && V.z < 1; if (mok) mk.el.style.transform = 'translate3d(' + ((V.x * .5 + .5) * W - 16).toFixed(1) + 'px,' + ((-V.y * .5 + .5) * H + 8).toFixed(1) + 'px,0) translate(-100%,0)'; mk.el.classList.toggle('is-v', mok); if (mok) { var mw2 = mk.el.offsetWidth || 170, mh2 = mk.el.offsetHeight || 40; BX.push([(V.x * .5 + .5) * W - 16 - mw2 / 2, (-V.y * .5 + .5) * H + 8 + mh2 / 2, mw2, mh2]); } }
      /* names: the nearer the camera, the more of them; never two on top of each other */
      var placed = [], lim = d < 20 ? 3 : d < 30 ? 2 : 1;
      for (k = 0; k < names.length; k++) { var nm = names[k], pr = nm.a.k === 1 ? (nm.a.r < 9 ? 1 : 2) : nm.a.k === 0 ? 1 : (nm.a.r < 6 ? 2 : 3), ok = pr <= lim && ready && !O.noNames;
        if (ok) { V.set(nm.x, .05, nm.z).project(camera); var sx = (V.x * .5 + .5) * W, sy = (-V.y * .5 + .5) * H; ok = V.z < 1 && sx > 20 && sx < W - 20 && sy > 54 && sy < H - 16;
          if (ok) for (n = 0; n < placed.length; n++) if (Math.abs(placed[n][0] - sx) < (placed[n][2] + nm.w) / 2 + 8 && Math.abs(placed[n][1] - sy) < 20) { ok = false; break; }
          if (ok) for (n = 0; n < BX.length; n++) if (Math.abs(BX[n][0] - sx) < (BX[n][2] + nm.w) / 2 + 8 && Math.abs(BX[n][1] - sy) < BX[n][3] / 2 + 13) { ok = false; break; }
          if (ok) for (n = 0; n < pins.length; n++) if (pins[n].g.visible) { V.set(pins[n].x, .9, pins[n].z).project(camera); var qx = (V.x * .5 + .5) * W, qy = (-V.y * .5 + .5) * H, rr = pins[n].show > .5 ? H * .17 : 38; if (Math.abs(qx - sx) < rr + nm.w / 2 && Math.abs(qy - sy) < rr) { ok = false; break; } }
          if (ok) { placed.push([sx, sy, nm.w]); nm.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-50%)'; } }
        if (ok !== nm.on) { nm.on = ok; nm.el.classList.toggle('is-v', ok); } }
      BX.length = 0;
      if (SK > .001) { camera.position.x += Math.sin(t * 67) * SK * .07; camera.position.y += Math.sin(t * 83 + 1) * SK * .09; SK *= Math.exp(-dt * 6.5); } FLS *= Math.exp(-dt * 5);
      /* what is drawn by the page on top of the picture (the logo that opens) takes its place from this very frame, or one sees it twice (Vincent, 17 Dec 2026) */
      if (O.onFrame && !FREEZE) { camera.updateMatrixWorld(); O.onFrame(); }
      var dof = stage ? stage.frame(t, dt, W, H, sxm, sym) || 0 : 0, ff = FREEZE ? 1 : 1 - Math.exp(-dt * 5); SC.l += (SC.lT - SC.l) * ff; SC.b += (SC.bT - SC.b) * ff; SC.t += (SC.tT - SC.t) * ff;
      COV = !!(WO && WO.full); if (COV) { camera.layers.set(1); scene.background = WBG; } else { camera.layers.enable(0); camera.layers.enable(1); }
      if (!FREEZE) stepSparks(dt); ptM.uniforms.uT.value = t;
      var sh = renderer.shadowMap; isLow = LOWOK && !WO && dof > .4; FRM++;
      if (isLow) { if (FRM % 2 && !FREEZE) sh.autoUpdate = false; camera.layers.set(0); ptM.uniforms.uPx.value = PX0 * .5; renderer.setRenderTarget(rtL); renderer.render(scene, camera); ptM.uniforms.uPx.value = PX0; camera.layers.set(1); scene.background = BLK; sh.autoUpdate = false; } else if (COV) sh.autoUpdate = false;
      renderer.setRenderTarget(rtS); renderer.render(scene, camera); sh.autoUpdate = true;
      DOF = dof; if (dof > .01) { mDof.uniforms.t.value = (isLow ? rtL : rtS).texture; mDof.uniforms.r.value.set(.019 * dof * H / W, .019 * dof); pass(mDof, rtF); blur(rtF, rtB, rtF, .9); }
      if (WO) { mSh.uniforms.t.value = rtS.texture; mSh.uniforms.r.value.set(.05 * H / W, .05); pass(mSh, rtF); blur(rtF, rtB, rtF, 2.4); } mBright.uniforms.uOn.value = WO ? sm(WO.v, .55, 1) : 0;
      mBright.uniforms.t.value = rtS.texture; mBright.uniforms.t2.value = rtL.texture; mBright.uniforms.uLow.value = isLow ? 1 : 0; pass(mBright, rtA); blur(rtA, rtB, rtA, 1); blur(rtA, rtB, rtC, 2.2); blur(rtC, rtD, rtE, 2.4);
      var mc = mComp.uniforms; mc.uLow.value = isLow ? 1 : 0; mc.tS.value = rtS.texture; mc.tB1.value = rtA.texture; mc.tB2.value = rtC.texture; mc.tB3.value = rtE.texture; mc.uT.value = t; mc.tF.value = rtF.texture; mc.uDof.value = WO ? 0 : dof; mc.uSc.value.set(SC.l, SC.b, SC.t); mc.uFl.value = FLS; if (WO) { mc.uW.value.set(WO.x * DPR, (H - WO.y) * DPR, WO.r * DPR, 1); mc.uWa.value.copy(WO.a); mc.uWb.value.copy(WO.b); mc.uWc.value.copy(WO.c); mc.uWp.value.set(-sxm, sym); } else mc.uW.value.w = 0; pass(mComp, null);
    }
    function fit() { W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; renderer.setPixelRatio(DPR = Math.min(window.devicePixelRatio || 1, 2, DPRMAX)); renderer.setSize(W, H, false);
      var pw = Math.round(W * DPR), ph = Math.round(H * DPR); rtS.setSize(pw, ph); rtL.setSize(pw >> 1, ph >> 1); rtF.setSize(pw >> 1, ph >> 1); rtA.setSize(pw >> 1, ph >> 1); rtB.setSize(pw >> 1, ph >> 1); rtC.setSize(pw >> 2, ph >> 2); rtD.setSize(pw >> 3, ph >> 3); rtE.setSize(pw >> 3, ph >> 3); mComp.uniforms.uRes.value.set(pw, ph);
      camera.aspect = W / H; camera.updateProjectionMatrix(); PX0 = ptM.uniforms.uPx.value = ph / (2 * Math.tan(FOV / 2 * Math.PI / 180)); if (FREEZE) render(2, 0); }
    function loaded() { /* the two images are in: read them once on the CPU (where is a street, where is water), light the lamps */
      try { var c = document.createElement('canvas'); c.width = c.height = MS; var x = c.getContext('2d'), q, dta; x.drawImage(tSt.image, 0, 0, MS, MS); dta = x.getImageData(0, 0, MS, MS).data; stM = new Uint8Array(MS * MS); for (q = 0; q < MS * MS; q++) stM[q] = dta[q * 4];
        x.clearRect(0, 0, MS, MS); x.drawImage(tWa.image, 0, 0, MS, MS); dta = x.getImageData(0, 0, MS, MS).data; waM = new Uint8Array(MS * MS); for (q = 0; q < MS * MS; q++) waM[q] = dta[q * 4]; lamps(); } catch (e) {}
      ready = true; if (FREEZE) render(2, 0); if (O.onReady) O.onReady(); }

    /* ---------- pointer: the camera leans, a pin wakes up, a click opens a client or drops a pin ---------- */
    var picking = null, downX = 0, downY = 0, downT = 0;
    function ground2(cx, cy) { var r = box.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height * 2 - 1)); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, V) ? [V.x, V.z] : null; }
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mx = cl(e.clientX / window.innerWidth * 2 - 1, -1, 1); my = cl(e.clientY / window.innerHeight * 2 - 1, -1, 1);
      var r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom || (e.target !== cv && !box.contains(e.target))) { hov = -1; return; }
      ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(ndc, camera); var ms = pins.filter(function (p) { return p.g.visible; }).map(function (p) { return p.m; }), hit = ray.intersectObjects(ms); hov = hit.length ? pins.map(function (p) { return p.m; }).indexOf(hit[0].object) : -1;
      cv.style.cursor = hov >= 0 && !pins[hov].you ? 'pointer' : picking ? 'crosshair' : ''; }, { passive: true });
    cv.addEventListener('pointerdown', function (e) { downX = e.clientX; downY = e.clientY; downT = Date.now(); });
    cv.addEventListener('pointerup', function (e) { if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8 || Date.now() - downT > 600) return;
      if (hov >= 0 && !pins[hov].you && O.onPin) { O.onPin(hov); return; }
      if (picking) { var g = ground2(e.clientX, e.clientY); if (g && Math.abs(g[0]) < HALF - 1 && Math.abs(g[1]) < HALF - 1) picking(g[0], g[1], mask(waM, g[0], g[1]) > .5); } });
    window.addEventListener('resize', fit); if ('ResizeObserver' in window) new ResizeObserver(function () { if (box.clientWidth !== W || box.clientHeight !== H) fit(); }).observe(box);
    var raf = 0, last = 0, T = 0, vis = false, slow = 0, frames = 0;
    /* the browser can take the graphics card back (a Mac switching cards, sleep, a video in another tab): the picture is then empty.
       While it is away the page shows the still photo of the city (O.onLost), and the city comes back as soon as the card does */
    var LOST = false, ERR = 0;
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); LOST = true; if (O.onLost) O.onLost(true); }, false);
    cv.addEventListener('webglcontextrestored', function () { LOST = false; ERR = 0; if (O.onLost) O.onLost(false); wake(); }, false);
    function tick(now) { raf = 0; if (!vis) return; var raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; T += dt;
      if (ready && frames++ > 20 && frames < 260) { slow += raw > .034 ? 1 : -.5; if (slow > 30) { slow = -1e9; renderer.shadowMap.enabled = false; key.castShadow = false; ground.needsUpdate = true; blockM.needsUpdate = true; pins.forEach(function (p) { p.wh.material.needsUpdate = true; }); DPRMAX = Math.max(1, DPR * .7); fit(); } }
      if (DOF > .01 && raw < .25) { slow2 = Math.max(0, slow2 + (raw > .03 ? 1 : -.4)); if (slow2 > 24 && DPR > .8) { slow2 = 0; DPRMAX = Math.max(.75, DPR * .75); fit(); } }   /* the phone costs more than the city: a device that struggles gets a lighter picture, not a jerky one */
      /* a frame that fails must not stop the city (19 Dec 2026): the loop goes on, and a lost graphics card is waited for, not drawn on */
      if (!LOST) try { render(T, dt); ERR = 0; } catch (e) { if (++ERR < 4) try { console.warn('city frame', e && e.message); } catch (_) {} } raf = requestAnimationFrame(tick); }
    function wake() { if (!raf && vis && !FREEZE) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    if (O.mode !== 'site' && 'IntersectionObserver' in window) { new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; wake(); }).observe(box); } else { vis = true; wake(); }
    shot(O.shot || CITY, FREEZE); fit();

    return {
      fit: fit, city: CITY, pins: pins, active: function (v) { if (v === vis) return; vis = v; wake(); }, isReady: function () { return ready; }, redraw: function () { if (FREEZE) render(2, 0); },
      shot: function (s, now) { shot(s, now); if (FREEZE) render(2, 0); },
      /* the wheel of a pin: shown or folded, which links are lit, which one is in front, what its label says */
      wheel: function (k, w) { var p = pins[k]; if (!p) return; if (w.show != null) p.showT = w.show ? 1 : 0; if (w.segs) for (var n = 0; n < 7; n++) p.segT[n] = cl(+w.segs[n] || 0, 0, 1); if (w.nums != null) p.numsOn = w.nums; if (w.dim != null) p.dimT = w.dim ? 1 : 0; if (w.act != null) { p.act = w.act; p.actOn = true; } if (w.act === false) p.actOn = false; if (w.call !== undefined) { p.callHtml = w.call; p.call.innerHTML = w.call || ''; } if (w.callOff != null) p.call.classList.toggle('off', !!w.callOff); if (w.glow != null) p.glowT = w.glow; if (w.hideChip != null) p.hideChip = w.hideChip; if (FREEZE) render(2, 0); },
      /* the visitor's pin: falls on (x, z); null takes it away */
      you: function (o) { var p = pins.filter(function (q) { return q.you; })[0]; if (!p) return -1; if (!o) { p.t0 = 1e9; p.landed = false; p.showT = 0; clear('you'); return p.k; }
        p.x = o.x; p.z = o.z; p.g.position.set(o.x, 0, o.z); clear('you', o.x, o.z, .34, WR1 - .08, WR2 + .08); p.landed = false; p.segT = [0, 0, 0, 0, 0, 0, 0]; p.seg.fill(0); p.t0 = FREEZE ? 0 : TT + (o.delay != null ? o.delay : 1.1); if (FREEZE) render(2, 0); return p.k; },
      /* the score of the live check: a medallion with the number, above the visitor's pin */
      score: function (n) { var p = pins.filter(function (q) { return q.you; })[0]; if (!p) return; if (n == null) { p.medOff = true; if (p.med) p.med.visible = false; return; }
        var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#0B1A19'; x.fillRect(0, 0, 256, 256); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        x.fillStyle = '#F4EEE6'; x.font = '700 124px "Bricolage Grotesque", system-ui, sans-serif'; x.fillText(String(n), 128, 150); x.fillStyle = '#EE8A33'; x.font = '600 40px "Bricolage Grotesque", system-ui, sans-serif'; x.fillText('/ 100', 128, 200);
        var tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
        if (!p.med) { p.medFace = new THREE.MeshStandardMaterial({ map: tx, emissive: new THREE.Color(1, 1, 1), emissiveMap: tx, emissiveIntensity: .7, roughness: .5, metalness: 0, envMapIntensity: .35 }); p.med = p.mkMed(p.medFace); } else { p.medFace.map = p.medFace.emissiveMap = tx; p.medFace.needsUpdate = true; }
        p.medOff = false; p.medT0 = FREEZE ? -9 : TT; if (FREEZE) render(2, 0); },
      dark: function (v) { DK.dT = v; }, wave: function (v, k) { if (v > 0) { DK.cx = k != null ? pins[k].x : CITY.x; DK.cz = k != null ? pins[k].z : CITY.z; } DK.wT = v; }, torch: function (v) { DK.on = v; }, focus: function (k) { pins.forEach(function (p, i) { p.focT = i === k ? 1 : 0; }); },
      freeze: function (px, py) { DK.seen = true; DK.px = px; DK.py = py; render(2, 0); render(2, 0); },
      /* a ring of light runs over the whole city and comes back: the answer to the sound that has just been turned on */
      flare: function (x, z) { DK.cx = x; DK.cz = z; FLR = 1.9; },
      /* the pins melt with the ten cards: nothing stands behind the price */
      gone: function (v) { GONE = v; },
      pick: function (cb) { picking = cb || null; cv.style.cursor = cb ? 'crosshair' : ''; },
      water: function (x, z) { return mask(waM, x, z) > .5; },
      xy: function (k) { var p = pins[k]; V.set(p.x, 1.0, p.z).project(camera); return [(V.x * .5 + .5) * W, (-V.y * .5 + .5) * H]; },
      /* the logo above a pin: centre and radius on the screen, and a way to make it face the visitor before it opens */
      logo: function (k) { var p = pins[k]; if (!p.med || !p.med.visible) return null; var g = p.g.scale.x, r = MR * p.med.scale.x * g, y = p.med.position.y * g; V.set(p.x, y, p.z).project(camera); var x0 = (V.x * .5 + .5) * W, y0 = (-V.y * .5 + .5) * H; V.set(p.x + Math.cos(cam.az) * r, y, p.z - Math.sin(cam.az) * r).project(camera); return [x0, y0, Math.hypot((V.x * .5 + .5) * W - x0, (-V.y * .5 + .5) * H - y0)]; },
      face: function (k, v) { if (pins[k]) pins[k].facT = v ? 1 : 0; },
      /* while the page shows the logo itself, the one in the city steps aside */
      aside: function (k, v) { var p = pins[k]; if (!p || !p.med || p.asd === v) return; p.asd = v; p.med.traverse(function (o) { o.layers.set(v ? 31 : 0); }); },
      /* the phone, the cards, the price and the streams of light (js/ap-stage3d.js), in the same scene, the same light and the same render */
stage: function (text, onReady) { if (stage || !window.APStage3D) return stage; hemi.layers.enable(1); key.layers.enable(1);
        return stage = window.APStage3D.create({ THREE: THREE, renderer: renderer, scene: scene, camera: camera, mobile: mobile, freeze: FREEZE, text: text, pinG: pinG, gl2: isGL2, aniso: Math.min(8, renderer.capabilities.getMaxAnisotropy()), px: function (full) { return PX0 * (isLow && !full ? .5 : 1); },
          /* an object is drawn once, unseen, as soon as it is ready: the graphics card prepares it then, not in the middle of the scroll */
          warm: function (o) { var L = [], bg = scene.background, m = camera.layers.mask, sh = renderer.shadowMap; o.traverse(function (c) { L.push([c, c.visible, c.frustumCulled]); c.visible = true; c.frustumCulled = false; }); sh.autoUpdate = false; camera.layers.set(1); scene.background = BLK; rtS.scissorTest = true; rtS.scissor.set(0, 0, 2, 2); renderer.setRenderTarget(rtS); renderer.render(scene, camera); rtS.scissorTest = false; rtS.scissor.set(0, 0, rtS.width, rtS.height); sh.autoUpdate = true; camera.layers.mask = m; scene.background = bg; L.forEach(function (q) { q[0].visible = q[1]; q[0].frustumCulled = q[2]; }); }, onReady: function () { if (FREEZE) render(2, 0); if (onReady) onReady(); },
          logo: function (v, k) { var p = pins[k]; return v.set(p.x, (p.med ? p.med.position.y : MY) * p.g.scale.x, p.z); }, hit: function (k) { pins[k].wave = 0; pins[k].beat = 1; burst(pins[k].x, pins[k].z, 14); }, ping: function (k) { pins[k].wave = 0; pins[k].beat = Math.max(pins[k].beat, .5); }, shake: function (v) { SK = Math.max(SK, v); FLS = Math.max(FLS, .5 * v); } }); },
      /* the camera follows the scroll, without the hop of a new shot */
      glide: function (s) { for (var k in s) if (k in tg) { tg[k] = s[k]; if (FREEZE) cam[k] = s[k]; } },
      /* the shades behind the words: left, bottom, top, 0 to 1 */
      scrim: function (l, b, t) { SC.lT = l; SC.bT = b; SC.tT = t; },
      /* a client's colours: the circle that opens from the logo, in pixels of the page. full: the city is not drawn any more */
      world: function (o) { if (!o) { WO = null; return; } var a = o.c.k || (o.c.k = o.c.map(curve)); WO = { x: o.x, y: o.y, r: o.r, v: o.v, full: o.full, a: a[0].s, b: a[1].s, c: a[2].s }; WBG.copy(a[0].h); },
      dispose: function () { vis = false; try { window.removeEventListener('resize', fit); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {} }
    };
  }
  window.APCity3D = { create: create };
})();
