/* Atelier Penh · full-screen intro, real-time 3D (three.js r128).
   Night Phnom Penh: the pin dives from the sky, lights the city, the business gets found (rating climbs),
   booked (bookings arrive, money comes in), FULLY BOOKED; then the pin flies into the logo and the screen opens.
   Everything is a function of time t (seconds), so ?introt=4.2 freezes a frame for checks. */
(function () {
  'use strict';
  var D = window.AP_D, THREE = window.THREE;
  var root = document.getElementById('apIntro'), cv = document.getElementById('apIntroC'), ov = document.getElementById('apIntroO');
  var LANG = (document.documentElement.lang || 'en').slice(0, 2);
  /* ---------- time ---------- */
  var T = { word: .15, morph: .65, lift: 1.2, hit: 2.3, star0: 2.95, star4: 4.3, star5: 5.3, arr0: 3.75, arrStep: .33, N: 8, full: 6.45, rise: 7.1, logo: 7.8, slo: 8.2, end: 8.85, DUR: 8.9 };
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function sg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
  function lp(a, b, t) { return a + (b - a) * t; }
  function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function ei(x) { return x * x * x; }
  function back(x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var arrT = []; for (var a0 = 0; a0 < T.N; a0++) arrT.push(T.arr0 + a0 * T.arrStep + (a0 > 4 ? .08 * (a0 - 4) : 0));

  /* ---------- renderer ---------- */
  var mobile = Math.min(window.innerWidth, window.innerHeight) < 700;
  var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false });
  var isGL2 = renderer.capabilities.isWebGL2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.LinearEncoding; renderer.toneMapping = THREE.NoToneMapping;
  var scene = new THREE.Scene();
  var BG = lin('#06181a');
  scene.background = BG; scene.fog = new THREE.FogExp2(lin('#06181a'), mobile ? .00062 : .0005);
  var camera = new THREE.PerspectiveCamera(40, 16 / 9, 2, 6000);

  function lin(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
  /* image-based light: a small studio rendered once, so the pin, the coins, the stars and the water catch reflections (same as the circle) */
  (function () { var es = new THREE.Scene(), sgE = new THREE.SphereGeometry(60, 32, 16), col = [], p = sgE.attributes.position, q, y, k;
    for (q = 0; q < p.count; q++) { y = p.getY(q) / 60; k = cl((y + .3) / 1.2, 0, 1); k = k * k * (3 - 2 * k); col.push(lp(.003, .016, k), lp(.007, .038, k), lp(.0065, .035, k)); }
    sgE.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); es.add(new THREE.Mesh(sgE, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    function panel(w, h, x, y2, z, r, g, b) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y2, z); m.lookAt(0, 0, 0); es.add(m); }
    panel(30, 18, -22, 34, 26, 4.2, 3.1, 2.0); panel(20, 30, 40, 12, -22, 1.2, 2.6, 2.8); panel(60, 4, 0, 5, 50, 1.6, .85, .35); panel(26, 12, -40, 4, -18, .5, 1.0, 1.0);
    var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .035).texture; pm.dispose(); })();

  /* ---------- the city: a rotated grid of blocks, three rivers, the pin at the origin ---------- */
  var S = 46, STW = 9, ROT = -.085, CR = Math.cos(ROT), SR = Math.sin(ROT), RAD = mobile ? 1050 : 1350;
  function toW(gx, gz) { return [gx * CR - gz * SR, gx * SR + gz * CR]; }       // grid -> world
  function toG(x, z) { return [x * CR + z * SR, -x * SR + z * CR]; }           // world -> grid
  function spline(p, n) { var o = [], i, j; for (i = 0; i < p.length - 1; i++) { var p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)]; for (j = 0; j < n; j++) { var t = j / n, t2 = t * t, t3 = t2 * t; o.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } o.push(p[p.length - 1]); return o; }
  function mp(p) { return [(p[0] - 150) * .41, (p[1] - 40) * .41]; }
  var CONF = mp([700, 60]);
  var RIV = [
    { w: 70, p: spline([[520, -2600], [470, -1700], [520, -1000], [600, -460], [700, 60]].map(mp), 12) },
    { w: 104, p: spline([[2700, -2300], [1750, -1400], [1250, -760], [930, -330], [700, 60]].map(mp), 12) },
    { w: 112, p: spline([[700, 60], [960, 430], [1400, 900], [1900, 1500], [2800, 2500]].map(mp), 12) },
    { w: 58, p: spline([[700, 60], [690, 430], [760, 950], [800, 1600], [880, 2700]].map(mp), 12) }
  ];
  function dseg(x, y, a, b) { var vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy, t = l ? cl(((x - a[0]) * vx + (y - a[1]) * vy) / l, 0, 1) : 0; return Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t); }
  function inRiver(x, z, m) { for (var r = 0; r < RIV.length; r++) { var p = RIV[r].p, h = RIV[r].w / 2 + m; for (var i = 0; i < p.length - 1; i++) if (dseg(x, z, p[i], p[i + 1]) < h) return true; } return Math.hypot(x - CONF[0], z - CONF[1]) < 72 + m; }

  /* lights: the moon (shadows), the sky, and the pin's own warm light */
  var hemi = new THREE.HemisphereLight(lin('#3f7a86'), lin('#03090a'), .42); scene.add(hemi);
  var moon = new THREE.DirectionalLight(lin('#9fd0e6'), .55); moon.position.set(-260, 420, 180); moon.castShadow = true;
  var SM = mobile ? 1024 : 2048; moon.shadow.mapSize.set(SM, SM); var sc0 = moon.shadow.camera; sc0.left = -420; sc0.right = 420; sc0.top = 420; sc0.bottom = -420; sc0.near = 10; sc0.far = 1400; moon.shadow.bias = -.0006; moon.shadow.normalBias = .6;
  scene.add(moon); scene.add(moon.target);
  var pinLight = new THREE.PointLight(lin('#ff9a48'), 0, 520, 2); pinLight.position.set(0, 40, 0); scene.add(pinLight);

  var U = { uWave: { value: -10 }, uTime: { value: 0 }, uLit: { value: 0 }, uBook: { value: 0 }, uFull: { value: 0 } };
  var GLSL_HASH = 'float apH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n';

  /* buildings: one instanced box, windows drawn in the shader, lit by the wave */
  var bGeo = new THREE.BoxGeometry(1, 1, 1); bGeo.translate(0, .5, 0);
  var bMat = new THREE.MeshStandardMaterial({ color: lin('#223b3b'), roughness: .66, metalness: .1, envMapIntensity: .14 });
  bMat.onBeforeCompile = function (sh) {
    sh.uniforms.uWave = U.uWave; sh.uniforms.uTime = U.uTime; sh.uniforms.uLit = U.uLit;
    sh.vertexShader = 'varying vec3 vW; varying vec3 vWN; varying float vSeed;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 apW=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n apW=instanceMatrix*apW;\n#endif\n apW=modelMatrix*apW; vW=apW.xyz; vec3 apN=objectNormal;\n#ifdef USE_INSTANCING\n apN=mat3(instanceMatrix)*apN; vSeed=fract(instanceMatrix[3].x*0.0137+instanceMatrix[3].z*0.0291);\n#else\n vSeed=0.0;\n#endif\n vWN=normalize(mat3(modelMatrix)*apN);');
    sh.fragmentShader = 'uniform float uWave; uniform float uTime; uniform float uLit; varying vec3 vW; varying vec3 vWN; varying float vSeed;\n' + GLSL_HASH + sh.fragmentShader.replace('#include <emissivemap_fragment>', [
      '#include <emissivemap_fragment>',
      'float dP=length(vW.xz); float lit=smoothstep(uWave, uWave-90.0, dP); float front=exp(-abs(dP-uWave)/14.0)*step(dP,uWave+40.0); float foc=mix(0.07,1.0,smoothstep(700.0,140.0,dP));',
      'float cd=length(cameraPosition-vW); float near=smoothstep(1000.0,240.0,cd);',
      'if(abs(vWN.y)<0.5){',
      '  vec2 tn=normalize(vec2(-vWN.z,vWN.x)); float u=dot(vW.xz,tn); float v=vW.y;',
      '  vec2 q=vec2(u/4.4,(v-1.5)/4.8); vec2 cell=floor(q); vec2 f=fract(q);',
      '  float win=smoothstep(0.2,0.27,f.x)*smoothstep(0.8,0.73,f.x)*smoothstep(0.26,0.33,f.y)*smoothstep(0.8,0.73,f.y)*step(5.5,v);',
      '  float r=apH(cell+vSeed*91.7); float on=step(0.7,r)*(0.55+0.45*apH(cell+3.3));',
      '  vec3 warm=mix(vec3(1.0,0.45,0.14),vec3(1.0,0.72,0.4),apH(cell+7.1));',
      '  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.015,0.04,0.05),win*0.9*near);',
      '  vec3 wl=mix(vec3(1.0,0.55,0.22)*0.04, warm*win*on, near);',
      '  totalEmissiveRadiance+=wl*(0.07+lit*0.5*foc)*uLit;',
      '  float gb=exp(-clamp(v,0.0,400.0)/11.0);',
      '  totalEmissiveRadiance+=vec3(1.0,0.36,0.08)*gb*(0.005+lit*0.055*foc)*uLit;',
      '  float shop=(1.0-smoothstep(4.2,4.8,v))*step(0.9,v)*smoothstep(0.12,0.2,fract(u/8.0))*near;',
      '  totalEmissiveRadiance+=vec3(1.0,0.58,0.24)*shop*(0.015+lit*0.7*foc)*uLit*(0.5+0.5*apH(floor(vec2(u/8.0,vSeed*13.0))));',
      '} else if(vWN.y>0.5){ totalEmissiveRadiance+=vec3(1.0,0.5,0.18)*front*0.3*uLit; }',
      'totalEmissiveRadiance+=vec3(1.0,0.6,0.25)*front*0.8*uLit*step(abs(vWN.y),0.5);'
    ].join('\n'));
  };
  var PLAZA = 64, SHOPX = 38, SHOPZ = 22, SHOPR = .5, R = rng(20261214), blocks = [];
  var NG = Math.ceil(RAD / S);
  for (var gi = -NG; gi <= NG; gi++) for (var gj = -NG; gj <= NG; gj++) {
    var gx = (gi + .5) * S, gz = (gj + .5) * S, w = toW(gx, gz), d = Math.hypot(w[0], w[1]);
    if (d > RAD || inRiver(w[0], w[1], 26)) continue;
    blocks.push({ gx: gx, gz: gz, x: w[0], z: w[1], d: d });
  }
  var bl = []; // building list
  blocks.forEach(function (b) {
    var inner = S - STW, n = R() < .55 ? 2 : (R() < .5 ? 1 : 4), k;
    var tall = b.d < 380 ? 0 : .075 * Math.exp(-(b.d - 380) / 600) + .02, mid = b.d < 150 ? 0 : .3;
    var subs = n === 1 ? [[0, 0, inner, inner]] : n === 2 ? (R() < .5 ? [[-inner / 4, 0, inner / 2 - 2, inner], [inner / 4, 0, inner / 2 - 2, inner]] : [[0, -inner / 4, inner, inner / 2 - 2], [0, inner / 4, inner, inner / 2 - 2]]) : [[-inner / 4, -inner / 4, inner / 2 - 2, inner / 2 - 2], [inner / 4, -inner / 4, inner / 2 - 2, inner / 2 - 2], [-inner / 4, inner / 4, inner / 2 - 2, inner / 2 - 2], [inner / 4, inner / 4, inner / 2 - 2, inner / 2 - 2]];
    for (k = 0; k < subs.length; k++) {
      var s = subs[k], r0 = R(), h = b.d < 150 ? 7 + R() * 12 : (r0 < tall ? 85 + Math.pow(R(), 1.5) * 130 : (r0 < tall + mid ? 34 + R() * 40 : 10 + R() * 20));
      var sw = s[2] * (.82 + R() * .16), sd = s[3] * (.82 + R() * .16), p = toW(b.gx + s[0], b.gz + s[1]);
      var pd = Math.hypot(p[0], p[1]); if (pd < PLAZA + 14 || Math.hypot(p[0] - SHOPX, p[1] - SHOPZ) < 40) continue; if (pd < PLAZA + 70) h = Math.min(h, 6 + (pd - PLAZA) * .16); else if (pd < 380) h = Math.min(h, 13 + pd * .04);
      bl.push({ x: p[0], z: p[1], w: sw, d: sd, h: h, dist: pd });
    }
  });
  var bMesh = new THREE.InstancedMesh(bGeo, bMat, bl.length); bMesh.castShadow = true; bMesh.receiveShadow = true;
  var M4 = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -ROT), V3 = new THREE.Vector3(), SC = new THREE.Vector3();
  function setB(i, b, k) { V3.set(b.x, 0, b.z); SC.set(b.w, Math.max(.01, b.h * k), b.d); M4.compose(V3, Q, SC); bMesh.setMatrixAt(i, M4); }
  bl.forEach(function (b, i) { setB(i, b, 1); }); scene.add(bMesh);
  // roof details (tanks, AC units)
  var rGeo = new THREE.BoxGeometry(1, 1, 1); rGeo.translate(0, .5, 0); var rl = [];
  bl.forEach(function (b) { if (R() < .45) rl.push({ b: b, ox: (R() - .5) * b.w * .5, oz: (R() - .5) * b.d * .5, s: 2 + R() * 3.5, h: 1.5 + R() * 3 }); });
  var rMesh = new THREE.InstancedMesh(rGeo, new THREE.MeshStandardMaterial({ color: lin('#243836'), roughness: .85, envMapIntensity: .08 }), rl.length); rMesh.castShadow = true;
  function setR(i, r, k) { var p = [r.b.x + r.ox * CR - r.oz * SR, r.b.z + r.ox * SR + r.oz * CR]; V3.set(p[0], r.b.h * k, p[1]); SC.set(r.s, r.h * k + .01, r.s); M4.compose(V3, Q, SC); rMesh.setMatrixAt(i, M4); }
  rl.forEach(function (r, i) { setR(i, r, 1); }); scene.add(rMesh);

  var shop = new THREE.Group(); shop.position.set(SHOPX, 0, SHOPZ); shop.rotation.y = SHOPR; scene.add(shop);
  var shopBody = new THREE.Mesh(new THREE.BoxGeometry(30, 20, 46), new THREE.MeshStandardMaterial({ color: lin('#27403f'), roughness: .6, metalness: .1, envMapIntensity: .3 })); shopBody.position.y = 10; shopBody.castShadow = true; shopBody.receiveShadow = true; shop.add(shopBody);
  var frontMat = new THREE.MeshBasicMaterial({ color: 0x000000 }), signMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  [-13, 0, 13].forEach(function (z) { var f = new THREE.Mesh(new THREE.PlaneGeometry(11, 9), frontMat); f.rotation.y = -Math.PI / 2; f.position.set(-15.15, 6, z); shop.add(f); });
  var awnMat = new THREE.MeshStandardMaterial({ color: lin('#7a3f12'), emissive: lin('#EE8A33'), emissiveIntensity: 0, roughness: .5, envMapIntensity: .5 }), awn = new THREE.Mesh(new THREE.BoxGeometry(7, 1.4, 42), awnMat); awn.position.set(-17.6, 12.4, 0); awn.rotation.z = -.12; awn.castShadow = true; shop.add(awn);
  var sign = new THREE.Mesh(new THREE.BoxGeometry(1, 3.6, 20), signMat); sign.position.set(-15.4, 16.6, 0); shop.add(sign);

  /* ground with streets: lit lines and moving traffic, drawn in the shader */
  var gMat = new THREE.MeshStandardMaterial({ color: lin('#12262a'), roughness: .9, envMapIntensity: .04 });
  gMat.onBeforeCompile = function (sh) {
    sh.uniforms.uWave = U.uWave; sh.uniforms.uTime = U.uTime; sh.uniforms.uLit = U.uLit; sh.uniforms.uBook = U.uBook; sh.uniforms.uFull = U.uFull;
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = 'uniform float uWave; uniform float uTime; uniform float uLit; uniform float uBook; uniform float uFull; varying vec3 vW;\n' + GLSL_HASH + sh.fragmentShader.replace('#include <emissivemap_fragment>', [
      '#include <emissivemap_fragment>',
      'vec2 g=vec2(vW.x*' + CR.toFixed(5) + '+vW.z*' + SR.toFixed(5) + ', -vW.x*' + SR.toFixed(5) + '+vW.z*' + CR.toFixed(5) + ');',
      'vec2 f=abs(fract(g/' + S.toFixed(1) + ')-0.5)*' + S.toFixed(1) + '; float hw=' + (STW / 2).toFixed(1) + ';',
      'float stX=1.0-smoothstep(hw-0.6,hw+0.4,f.x); float stZ=1.0-smoothstep(hw-0.6,hw+0.4,f.y); float street=max(stX,stZ);',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.035,0.05,0.05),street);',
      'float lineX=1.0-smoothstep(0.35,1.3,f.x); float lineZ=1.0-smoothstep(0.35,1.3,f.y); float line=max(lineX,lineZ);',
      'float dP=length(vW.xz); float lit=smoothstep(uWave, uWave-70.0, dP); float front=exp(-abs(dP-uWave)/10.0)*step(dP,uWave+30.0);',
      'float trafX=pow(max(0.0,sin(g.y*0.22-uTime*9.0+floor(g.x/' + S.toFixed(1) + ')*1.7)),18.0)*lineX;',
      'float trafZ=pow(max(0.0,sin(g.x*0.22+uTime*8.0+floor(g.y/' + S.toFixed(1) + ')*2.3)),18.0)*lineZ;',
      'vec3 orange=vec3(1.0,0.36,0.07);',
      'totalEmissiveRadiance+=vec3(0.12,0.42,0.42)*line*0.45*(1.0-lit)*uLit;',
      'float gf=mix(0.16,1.0,smoothstep(820.0,120.0,dP));',
      'totalEmissiveRadiance+=orange*line*lit*gf*(0.5+0.14*sin(dP*0.05-uTime*3.0))*uLit; totalEmissiveRadiance+=orange*street*lit*0.018*gf*uLit;',
      'totalEmissiveRadiance+=vec3(1.0,0.85,0.6)*(trafX+trafZ)*lit*0.8*gf*uLit;',
      'totalEmissiveRadiance+=vec3(1.0,0.7,0.4)*front*street*2.2*uLit;',
      'float pz=smoothstep(66.0,60.0,dP); float rb=(dP-62.0)/1.8; float band=exp(-rb*rb); float ang=atan(vW.z,vW.x)/6.2831853+0.5; float sgi=floor(ang*8.0); float sgf=fract(ang*8.0);',
      'float gap=smoothstep(0.0,0.05,sgf)*smoothstep(1.0,0.95,sgf); float filled=clamp(uBook-sgi,0.0,1.0); float ph=fract(uTime*0.42); float pr=(dP-ph*62.0)/2.4; float ping=exp(-pr*pr)*(1.0-ph)*pz;',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.03,0.05,0.05),pz*0.8);',
      'totalEmissiveRadiance+=vec3(1.0,0.46,0.12)*(pz*(0.07+0.10*uFull)+ping*0.6+band*gap*(0.10+1.7*filled)+band*uFull*1.6)*lit*uLit;',
      'totalEmissiveRadiance*=exp(-dP*0.0006);'
    ].join('\n'));
  };
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(RAD * 3, RAD * 3), gMat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* water: ribbons along the rivers, ripples and reflected city light */
  var wMat = new THREE.MeshStandardMaterial({ color: lin('#0a2c36'), roughness: .22, metalness: .35, envMapIntensity: .16, side: THREE.DoubleSide });
  wMat.onBeforeCompile = function (sh) {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uWave = U.uWave; sh.uniforms.uLit = U.uLit;
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = 'uniform float uTime; uniform float uWave; uniform float uLit; varying vec3 vW;\n' + GLSL_HASH + sh.fragmentShader.replace('#include <emissivemap_fragment>', [
      '#include <emissivemap_fragment>',
      'float w1=sin(vW.z*0.06+sin(vW.x*0.03+uTime*0.5)*2.0+uTime*0.8); float w2=sin(vW.x*0.37+vW.z*0.11+uTime*1.7); float w3=sin(vW.x*0.9-vW.z*0.7+uTime*2.3);',
      'float streak=smoothstep(0.6,1.0,w1)*smoothstep(0.1,1.0,w2)*(0.6+0.4*w3); float dP=length(vW.xz); float lit=smoothstep(uWave+200.0,uWave-200.0,dP);',
      'totalEmissiveRadiance+=vec3(1.0,0.45,0.14)*streak*(0.01+0.1*lit)*exp(-dP*0.0012)*uLit;',
      'totalEmissiveRadiance+=vec3(0.06,0.26,0.32)*(0.10+0.03*w1)*uLit;'
    ].join('\n'));
  };
  RIV.forEach(function (rv) {
    var p = rv.p, pos = [], idx = [];
    for (var i = 0; i < p.length; i++) { var a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * rv.w / 2, nz = dx / l * rv.w / 2; pos.push(p[i][0] + nx, .3, p[i][1] + nz, p[i][0] - nx, .3, p[i][1] - nz); if (i) idx.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i - 1, 2 * i, 2 * i + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    var m = new THREE.Mesh(g, wMat); m.receiveShadow = true; scene.add(m);
  });
  var cf = new THREE.Mesh(new THREE.CircleGeometry(62, 40), wMat); cf.rotation.x = -Math.PI / 2; cf.position.set(CONF[0], .32, CONF[1]); scene.add(cf);

  /* soft round sprite for points */
  function dotTex() { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); var t = new THREE.CanvasTexture(c); return t; }
  var DOT = dotTex();
  function pointsMat(color, size, waveAware) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTex: { value: DOT }, uColor: { value: lin(color) }, uSize: { value: size }, uWave: U.uWave, uTime: U.uTime, uLit: { value: 1 }, uK: { value: waveAware ? 1 : 0 }, uScale: { value: 1 } },
      vertexShader: 'attribute float aS; attribute float aA; uniform float uSize; uniform float uWave; uniform float uK; uniform float uScale; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); float d=length(position.xz); float lit=mix(1.0,smoothstep(uWave,uWave-60.0,d),uK); vA=aA*mix(0.42,1.0,lit)*exp(-max(0.0,-mv.z)*0.0007); gl_PointSize=uSize*aS*uScale/max(1.0,-mv.z); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'uniform sampler2D uTex; uniform vec3 uColor; uniform float uLit; varying float vA; void main(){ vec4 t=texture2D(uTex,gl_PointCoord); gl_FragColor=vec4(uColor*t.a*vA*uLit*2.0,1.0); }' });
  }
  function pointsGeo(arr, sizes, alphas) { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(sizes, 1)); g.setAttribute('aA', new THREE.Float32BufferAttribute(alphas, 1)); return g; }
  // street lamps along the streets
  (function () { var p = [], s = [], a = [], r = rng(5);
    for (var i = -NG; i <= NG; i++) for (var j = -NG; j <= NG; j++) for (var k = 0; k < 1; k++) { var gx = i * S + (k === 0 ? 0 : (r() - .5) * S), gz = j * S + (k === 1 ? 0 : (k === 2 ? 0 : (r() - .5) * S)); if (k === 0) gz += (r() - .5) * S; var w = toW(gx + (k ? STW * .42 : 0), gz + (k ? 0 : STW * .42)); var d = Math.hypot(w[0], w[1]); if (d > RAD || inRiver(w[0], w[1], 4)) continue; p.push(w[0], 5, w[1]); s.push(.7 + r() * .6); a.push(.28 + r() * .3); }
    var m = pointsMat('#ffb36b', mobile ? 380 : 460, true); var pts = new THREE.Points(pointsGeo(p, s, a), m); pts.frustumCulled = false; scene.add(pts); window.__lampMat = m; })();
  // red aircraft lights on the towers
  var redPts = (function () { var p = [], s = [], a = []; bl.forEach(function (b) { if (b.h > 80) { p.push(b.x, b.h + 3, b.z); s.push(1); a.push(1); } }); var m = pointsMat('#ff2a2a', mobile ? 900 : 1100, false); var o = new THREE.Points(pointsGeo(p, s, a), m); o.frustumCulled = false; scene.add(o); return m; })();

  /* the pin, extruded from the logo outline: tip at the origin, about 70 units tall */
  var PIN_SC = .82;
  var pinShape = new THREE.Shape(), TIPX = D.pin.tip[0], TIPY = D.pin.tip[1];
  D.PIN.forEach(function (q, i) { var x = (q[0] - TIPX), y = -(q[1] - TIPY); if (i) pinShape.lineTo(x, y); else pinShape.moveTo(x, y); });
  var hole = new THREE.Path(); D.PINh.forEach(function (q, i) { var x = (q[0] - TIPX), y = -(q[1] - TIPY); if (i) hole.lineTo(x, y); else hole.moveTo(x, y); }); pinShape.holes.push(hole);
  var pinGeo = new THREE.ExtrudeGeometry(pinShape, { depth: 8, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 1.9, bevelSegments: 6, curveSegments: 8 });
  pinGeo.computeBoundingBox(); var bb = pinGeo.boundingBox; pinGeo.translate(-(bb.max.x + bb.min.x) / 2 + 0, 0, -(bb.max.z + bb.min.z) / 2);
  var PIN_CX = (TIPX - TIPX); // tip x at 0 after centring? keep tip: undo x centring
  pinGeo.translate((bb.max.x + bb.min.x) / 2, 0, 0); // tip stays at x=0
  var PIN_MIDX = (bb.max.x + bb.min.x) / 2, PIN_H = bb.max.y;
  var pinMat = new THREE.MeshStandardMaterial({ color: lin('#EE8A33'), emissive: lin('#EE8A33'), emissiveIntensity: .55, roughness: .28, metalness: .1, envMapIntensity: 1.15 });
  var pinMesh = new THREE.Mesh(pinGeo, pinMat); pinMesh.castShadow = true;
  var pinPivot = new THREE.Group(); pinPivot.add(pinMesh); pinMesh.position.x = -PIN_MIDX; // spin around the pin's own axis
  var pinG = new THREE.Group(); pinG.add(pinPivot); scene.add(pinG);
  // shock rings on the ground and the light column
  var ringMat = new THREE.MeshBasicMaterial({ color: lin('#ff9a4a'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  var rings = []; for (var ri = 0; ri < 3; ri++) { var rm = new THREE.Mesh(new THREE.RingGeometry(.972, 1, 128), ringMat.clone()); rm.rotation.x = -Math.PI / 2; rm.position.y = 1.2; rm.visible = false; scene.add(rm); rings.push(rm); }
  var beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform float uA; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float e=pow(abs(dot(vN,vV)),2.0); float f=pow(clamp(1.0-vUv.y,0.0,1.0),1.6); gl_FragColor=vec4(vec3(1.0,0.56,0.24)*e*f*uA*2.2,1.0); }' });
  var beamGeo = new THREE.CylinderGeometry(3, 5, 900, 32, 1, true); beamGeo.translate(0, 450, 0); var beam = new THREE.Mesh(beamGeo, beamMat); scene.add(beam);
  // embers rising from the pin
  var EMB = 160, embP = new Float32Array(EMB * 3), embS = [], embA = [], embD = []; (function () { var r = rng(3); for (var i = 0; i < EMB; i++) { embS.push(.4 + r() * .9); embA.push(.5 + r() * .5); embD.push([r() * 6.283, 8 + r() * 70, 10 + r() * 40, r()]); } })();
  var embG = pointsGeo(Array.from(embP), embS, embA), embM = pointsMat('#ffc890', mobile ? 700 : 820, false), emb = new THREE.Points(embG, embM); emb.frustumCulled = false; emb.visible = false; scene.add(emb);
  // customers: lights running along the streets to the pin, with a trail
  var CUST = (function () { var r = rng(11), o = [], angs = [2.6, -2.1, 1.75, -1.45, 3.0, -2.7, 2.1, 1.42];
    for (var c = 0; c < T.N; c++) { var a = angs[c], R0 = 300 + r() * 160, ex = Math.cos(a) * R0, ez = Math.sin(a) * R0, g = toG(ex, ez); var gx = Math.round(g[0] / S) * S, gz = Math.round(g[1] / S) * S; var pth = r() < .5 ? [[gx, gz], [gx, 0], [0, 0]] : [[gx, gz], [0, gz], [0, 0]]; var w = pth.map(function (q) { return toW(q[0], q[1]); }); var Ls = [0]; for (var i = 1; i < w.length; i++) Ls.push(Ls[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); o.push({ p: w, L: Ls, len: Ls[Ls.length - 1], t1: arrT[c], t0: arrT[c] - 1.05 }); }
    return o; })();
  function along(c, s) { var i = 1; while (i < c.L.length - 1 && c.L[i] < s) i++; var u = cl((s - c.L[i - 1]) / (c.L[i] - c.L[i - 1] || 1), 0, 1); return [lp(c.p[i - 1][0], c.p[i][0], u), lp(c.p[i - 1][1], c.p[i][1], u)]; }
  var TR = 12, cuN = T.N * TR, cuP = new Float32Array(cuN * 3), cuS = [], cuA = []; for (var ci = 0; ci < cuN; ci++) { var k2 = ci % TR; cuS.push(k2 ? 1.1 * (1 - k2 / TR) : 2.2); cuA.push(k2 ? .9 * (1 - k2 / TR) : 1); }
  var cuG = pointsGeo(Array.from(cuP), cuS, cuA), cuM = pointsMat('#fff4e6', mobile ? 1300 : 1500, false), cuPts = new THREE.Points(cuG, cuM); cuPts.frustumCulled = false; scene.add(cuPts);

  /* people. Before the pin they walk past the place without seeing it; once it is on the map, they come to it */
  function dyn(n, color, size) { var z = [], o = [], a = [], i; for (i = 0; i < n; i++) { z.push(0, -999, 0); o.push(1); a.push(0); } var g = pointsGeo(z, o, a), m = pointsMat(color, size, false), p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return { g: g, m: m }; }
  var NPASS = 34, PASS = dyn(NPASS, '#cfe9ea', mobile ? 2600 : 3000), PASSD = (function () { var r = rng(51), o = [], ln = [0, 1, -1, 2, -2, 3, -3, 4, -4]; for (var i = 0; i < NPASS; i++) o.push({ ax: i % 2 === 0, c: ln[(i >> 1) % ln.length] * S, sp: (24 + r() * 24) * (r() < .5 ? -1 : 1), ph: r() * 640 }); return o; })();
  var NFLOW = 54, TRF = 5, FLOW = dyn(NFLOW * TRF, '#fff0d8', mobile ? 3600 : 4200), FLOWD = (function () { var r = rng(77), o = [], tries = 0; while (o.length < NFLOW && tries++ < 6000) { var gx = Math.round((r() * 1040 - 520) / S) * S, gz = Math.round((r() * 1040 - 520) / S) * S, w = toW(gx, gz), d = Math.hypot(w[0], w[1]); if (d < 210 || d > 540 || w[0] > 110 || inRiver(w[0], w[1], 12)) continue; var pth = (r() < .5 ? [[gx, gz], [gx, 0], [0, 0]] : [[gx, gz], [0, gz], [0, 0]]).map(function (q) { return toW(q[0], q[1]); }), Ls = [0]; for (var i = 1; i < pth.length; i++) Ls.push(Ls[i - 1] + Math.hypot(pth[i][0] - pth[i - 1][0], pth[i][1] - pth[i - 1][1])); o.push({ p: pth, L: Ls, len: Ls[2], act: T.hit + .35 + d / 900 + r() * 2.6, dur: Ls[2] / (150 + r() * 60) }); } return o; })();

  (function () { var a = FLOW.g.attributes.aS.array; for (var i = 0; i < a.length; i++) a[i] = [1, .8, .62, .46, .32][i % TRF]; FLOW.g.attributes.aS.needsUpdate = true; })();

  /* ---------- the rating in real 3D: five stars in a row above the pin, three lit, then four, then five ---------- */
  function starShp(R0, k) { var s = new THREE.Shape(); for (var i = 0; i < 10; i++) { var a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R0 * k : R0, x = q * Math.cos(a), y = q * Math.sin(a); if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; }
  var SGAP = 18.6, starGeo = new THREE.ExtrudeGeometry(starShp(6.4, .5), { depth: 1.4, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.4, bevelSegments: 5 }); starGeo.translate(0, 0, -.7);
  var starsG = new THREE.Group(), stars3 = [], stOff = lin('#4d615c'), stOn = lin('#EE8A33'), seOff = new THREE.Color(.05, .075, .07), seOn = lin('#EE8A33'); scene.add(starsG);
  for (var s3 = 0; s3 < 5; s3++) { var sm3 = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: stOff.clone(), emissive: seOff.clone(), emissiveIntensity: 1, roughness: .28, metalness: .2, envMapIntensity: 1.15 })); starsG.add(sm3); stars3.push(sm3); }
  var SPK = dyn(56, '#ffd2a0', mobile ? 2300 : 2700), SPD = (function () { var r = rng(909), o = []; for (var i = 0; i < 56; i++) { var a = r() * 6.2832, b = Math.acos(2 * r() - 1); o.push([Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a), .5 + r() * .8, .6 + r() * .5]); } return o; })();
  /* ---------- the money in real 3D: a gold coin flies from the pin into the shop for each customer ---------- */
  var CT = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), g = x.createRadialGradient(100, 90, 10, 128, 128, 128); g.addColorStop(0, '#FFE39A'); g.addColorStop(.55, '#FFC64F'); g.addColorStop(1, '#E7A52A'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 127, 0, 6.2832); x.fill();
    x.strokeStyle = '#C9831A'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 96, 0, 6.2832); x.stroke(); x.fillStyle = '#8A5206'; x.font = '800 150px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 128, 138); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; })();
  var CRAD = 7.6, coinSide = new THREE.MeshStandardMaterial({ color: lin('#FFC24A'), metalness: 1, roughness: .24, envMapIntensity: 1.5, emissive: lin('#C47E00'), emissiveIntensity: .55 }), coinFace = new THREE.MeshStandardMaterial({ map: CT, emissive: new THREE.Color(1, 1, 1), emissiveMap: CT, emissiveIntensity: .6, metalness: .45, roughness: .35, envMapIntensity: 1.0 });
  var coinBody = new THREE.CylinderGeometry(CRAD, CRAD, 1.3, 44); coinBody.rotateX(Math.PI / 2); var coinDisc = new THREE.CircleGeometry(CRAD * .96, 44), coins3 = [];
  for (var c3 = 0; c3 < T.N; c3++) { var cg = new THREE.Group(); cg.add(new THREE.Mesh(coinBody, coinSide)); var cf1 = new THREE.Mesh(coinDisc, coinFace); cf1.position.z = .68; cg.add(cf1); var cf2 = new THREE.Mesh(coinDisc, coinFace); cf2.position.z = -.68; cf2.rotation.y = Math.PI; cg.add(cf2); cg.visible = false; scene.add(cg); coins3.push(cg); }

  /* ---------- post-processing: HDR scene, bloom, grade, grain ---------- */
  var HF = isGL2 || renderer.extensions.get('OES_texture_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  var rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: HF };
  var rtS = isGL2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(4, 4, rtOpt) : new THREE.WebGLRenderTarget(4, 4, rtOpt);
  if (rtS.samples !== undefined) rtS.samples = mobile ? 2 : 4;
  var rtA = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtB = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtC = new THREE.WebGLRenderTarget(4, 4, rtOpt), rtD = new THREE.WebGLRenderTarget(4, 4, rtOpt);
  var qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qScene.add(quad);
  var VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
  var mBright = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, th: { value: .55 } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform float th; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); float k=max(0.0,l-th)/max(l,1e-4); gl_FragColor=vec4(c*k,1.0); }' });
  var mBlur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb*0.2270; c+=texture2D(t,vUv+dir*1.3846).rgb*0.3162; c+=texture2D(t,vUv-dir*1.3846).rgb*0.3162; c+=texture2D(t,vUv+dir*3.2308).rgb*0.0703; c+=texture2D(t,vUv-dir*3.2308).rgb*0.0703; gl_FragColor=vec4(c,1.0); }' });
  var mComp = new THREE.ShaderMaterial({ uniforms: { tS: { value: null }, tB1: { value: null }, tB2: { value: null }, uT: { value: 0 }, uFade: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uExp: { value: 1 }, uDim: { value: 0 }, uDimC: { value: new THREE.Vector2(.5, .5) } }, vertexShader: VS,
    fragmentShader: [
      'uniform sampler2D tS,tB1,tB2; uniform float uT,uFade,uExp,uDim; uniform vec2 uRes,uDimC; varying vec2 vUv;',
      'vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }',
      'float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'void main(){ vec2 d=vUv-0.5; float ca=0.0022*dot(d,d)*4.0; vec3 c;',
      ' c.r=texture2D(tS,vUv+d*ca).r; c.g=texture2D(tS,vUv).g; c.b=texture2D(tS,vUv-d*ca).b;',
      ' c+=texture2D(tB1,vUv).rgb*0.4+texture2D(tB2,vUv).rgb*0.7;',
      ' c=max(c*uExp*1.3,0.0); float m=max(c.r,max(c.g,c.b)); float tm=1.0-exp(-m*1.08); c=m>1e-5?c*(tm/m):vec3(0.0); c=mix(c,tm*vec3(1.0,0.88,0.66),smoothstep(3.2,14.0,m)*0.55);',  // hue-preserving: the brand orange stays the brand orange
      ' c=pow(c,vec3(1.0/2.2)); c=mix(c,c*c*(3.0-2.0*c),0.42);',
      ' float lm=max(c.r,max(c.g,c.b)); c=mix(c,c*vec3(0.92,1.0,1.04),0.35*(1.0-smoothstep(0.12,0.5,lm)));',  // cool shadows only
      ' float v=smoothstep(0.95,0.25,length(d*vec2(uRes.x/uRes.y,1.0)*0.9)); c*=mix(0.55,1.0,v);',
      ' vec2 dc=(vUv-uDimC)*vec2(uRes.x/uRes.y,1.0); c*=1.0-uDim*(0.35+0.6*smoothstep(0.75,0.0,length(dc*vec2(0.7,1.8))));',
      ' c+=(h(vUv*uRes+fract(uT)*91.0)-0.5)*0.045;',
      ' c*=1.0-uFade; gl_FragColor=vec4(c,1.0); }'].join('\n') });
  function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qScene, qCam); }

  /* ---------- 2D overlay: card, stamp, toasts, labels, logo ---------- */
  var ox = ov.getContext('2d');
  try { if (document.fonts && document.fonts.load) { document.fonts.load('800 20px "Bricolage Grotesque"'); document.fonts.load('500 14px "Bricolage Grotesque"'); } } catch (e) {}
  var P_AT = new Path2D(D.atelier), P_ENH = new Path2D(D.enh);
  ['slo1', 'slo2'].forEach(function (k) { D[k].path = new Path2D(D[k].d); });
  var PIN2 = (function () { var p = new Path2D(), i; p.moveTo(D.PIN[0][0], D.PIN[0][1]); for (i = 1; i < D.PIN.length; i++) p.lineTo(D.PIN[i][0], D.PIN[i][1]); p.closePath(); p.moveTo(D.PINh[0][0], D.PINh[0][1]); for (i = 1; i < D.PINh.length; i++) p.lineTo(D.PINh[i][0], D.PINh[i][1]); p.closePath(); return p; })();
  var W = 1, H = 1, DPR = 1, UU = 1, ASP = 1, LW, LK, LX, LY;
  var FONT = '"Bricolage Grotesque",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  function layout() { ASP = W / H; UU = (ASP >= 1.2 ? H / 900 : Math.min(W / 430, H / 800)) * DPR; if (ASP >= 1.2) UU = Math.min(UU, W / 1440 * DPR * 1.15); LW = W * DPR * (ASP >= 1.5 ? .42 : ASP >= .8 ? .62 : .80); LK = LW / D.W_logo; LX = (W * DPR - LW) / 2; LY = H * DPR * (ASP >= .8 ? .44 : .42) + 33 * LK; }
  function rr(x, y, w, h, r) { ox.beginPath(); ox.moveTo(x + r, y); ox.arcTo(x + w, y, x + w, y + h, r); ox.arcTo(x + w, y + h, x, y + h, r); ox.arcTo(x, y + h, x, y, r); ox.arcTo(x, y, x + w, y, r); ox.closePath(); }
  function star(x, y, r, fill) { ox.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; ox.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } ox.closePath(); ox.fillStyle = 'rgba(11,26,25,.14)'; ox.fill(); if (fill > 0) { ox.save(); ox.clip(); ox.fillStyle = '#EE8A33'; ox.fillRect(x - r, y - r, 2 * r * fill, 2 * r); ox.restore(); } }
  function font(w, px) { ox.font = w + ' ' + px + 'px ' + FONT; }
  function txt(o, x, y, size, col) { ox.save(); ox.translate(x, y); ox.scale(size / 100, size / 100); ox.fillStyle = col; ox.fill(o.path); ox.restore(); }
  var PV = new THREE.Vector3();
  function proj(x, y, z) { PV.set(x, y, z).project(camera); return [(PV.x * .5 + .5) * W * DPR, (-PV.y * .5 + .5) * H * DPR, PV.z < 1]; }
  function mixc(h1, h2, k) { var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16); return 'rgb(' + Math.round(lp(a >> 16, b >> 16, k)) + ',' + Math.round(lp(a >> 8 & 255, b >> 8 & 255, k)) + ',' + Math.round(lp(a & 255, b & 255, k)) + ')'; }
  function pinMorph(m) { var p = new Path2D(), i, a = D.P, b = D.PIN; p.moveTo(lp(a[0][0], b[0][0], m), lp(a[0][1], b[0][1], m)); for (i = 1; i < a.length; i++) p.lineTo(lp(a[i][0], b[i][0], m), lp(a[i][1], b[i][1], m)); p.closePath(); a = D.Ph; b = D.PINh; p.moveTo(lp(a[0][0], b[0][0], m), lp(a[0][1], b[0][1], m)); for (i = 1; i < a.length; i++) p.lineTo(lp(a[i][0], b[i][0], m), lp(a[i][1], b[i][1], m)); p.closePath(); return p; }
  function opening(t) {
    if (t > T.lift + .5) return;
    var wIn = eo(sg(t, T.word, T.word + .42)), eIn = eo(sg(t, T.word + .1, T.word + .52)), out = eio(sg(t, T.lift, T.lift + .42)), m = eio(sg(t, T.morph, T.morph + .46));
    var apart = out * 80 * LK;
    ox.save(); ox.globalAlpha = wIn * (1 - out); ox.translate(LX - apart, LY + (1 - wIn) * 20 * LK); ox.scale(LK, LK); ox.fillStyle = '#F4EEE6'; ox.fill(P_AT); ox.restore();
    ox.save(); ox.globalAlpha = eIn * (1 - out); ox.translate(LX + lp(D.xE_text, D.xE_logo, m) * LK + apart, LY + (1 - eIn) * 20 * LK); ox.scale(LK, LK); ox.fillStyle = '#F4EEE6'; ox.fill(P_ENH); ox.restore();
    if (t < T.lift) { var pIn = eo(sg(t, T.word + .05, T.word + .47)), col = mixc('#F4EEE6', '#EE8A33', eio(sg(t, T.morph - .1, T.morph + .14)));
      var pulse = 1 + .16 * Math.sin(Math.PI * sg(t, T.morph - .08, T.morph + .14)) + .08 * Math.sin(Math.PI * sg(t, T.morph + .4, T.morph + .56));
      ox.save(); ox.globalAlpha = pIn; ox.translate(LX, LY + (1 - pIn) * 20 * LK); ox.scale(LK, LK); ox.translate(D.pin.cx, -33); ox.scale(pulse, pulse); ox.translate(-D.pin.cx, 33); ox.fillStyle = col; ox.fill(pinMorph(m), 'evenodd'); ox.restore(); }
  }

  function starShape(x, y, r, rot) { ox.beginPath(); for (var i = 0; i < 10; i++) { var a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .47 : r; ox.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } ox.closePath(); }
  function hud(t) { // five stars above the pin, then a coin into the shop for each person who comes
    if (t < T.star0 - .05 || t > T.rise + .35) return;
    var gone = 1 - sg(t, T.rise - .1, T.rise + .25), base = proj(0, 0, 0), top = proj(0, PIN_H * PIN_SC, 0), hp = Math.max(40 * DPR, base[1] - top[1]);
    var r = cl(hp * .15, 9 * DPR, 40 * DPR), gapx = r * 2.25, cx = cl(top[0], 2 * gapx + r * 1.6, W * DPR - 2 * gapx - r * 1.6), cy = Math.max(r * 2.2, top[1] - r * 2.4), i, j, u;
    /* the rating: five places, three stars at first; the fourth and the fifth come with the customers */
    var fillT = [T.star0, T.star0, T.star0, T.star4, T.star5];
    ox.save(); ox.lineJoin = 'round';
    for (i = 0; i < 5; i++) { u = sg(t, T.star0 + i * .07, T.star0 + i * .07 + .4); if (u <= 0) continue;
      var dx = (i - 2) * gapx, dy = 0, wob = 0, sx0 = cx + dx, sy0 = cy + dy;
      for (j = 0; j < T.N; j++) { var uu = sg(t, arrT[j] + i * .03, arrT[j] + i * .03 + .3); if (uu > 0 && uu < 1) wob += Math.sin(uu * Math.PI); }
      sy0 -= wob * r * .14;
      var fu = i < 3 ? 1 : sg(t, fillT[i], fillT[i] + .34), fpop = i < 3 ? 0 : Math.sin(Math.PI * sg(t, fillT[i], fillT[i] + .5));
      var fl = sg(t, T.full, T.full + .6), shine = fl > 0 && fl < 1 ? Math.sin(Math.PI * cl(fl * 2 - i * .2, 0, 1)) : 0, a = gone * cl(u * 3, 0, 1), rot = (1 - eo(u)) * -.9, rs = r * back(u);
      if (fu < 1) { ox.globalAlpha = a * (1 - fu); ox.shadowBlur = 0; ox.shadowColor = 'transparent'; starShape(sx0, sy0, rs * .92, rot); ox.fillStyle = 'rgba(244,238,230,.26)'; ox.fill(); }
      if (fu > 0) { ox.globalAlpha = a * cl(fu * 2.5, 0, 1); ox.shadowColor = 'rgba(238,138,51,.9)'; ox.shadowBlur = r * (1 + 1.4 * shine + 1.6 * fpop);
        ox.fillStyle = shine > .01 || fpop > .01 ? mixc('#EE8A33', '#FFE2B8', Math.max(shine, fpop * .8)) : '#EE8A33';
        starShape(sx0, sy0, rs * (i < 3 ? 1 : back(fu)) * (1 + .16 * shine + .22 * fpop), rot); ox.fill(); }
      if (i >= 3) { var bu = sg(t, fillT[i] + .04, fillT[i] + .6); if (bu > 0 && bu < 1) { ox.globalAlpha = a * (1 - bu) * (1 - bu); ox.shadowBlur = 0; ox.shadowColor = 'transparent'; ox.strokeStyle = '#FFD7A6'; ox.lineWidth = Math.max(1, r * .16 * (1 - bu)); ox.beginPath(); ox.arc(sx0, sy0, r * (1 + 2.1 * eo(bu)), 0, 6.2832); ox.stroke(); } } }
    ox.restore();
    var c0 = [0, PIN_H * PIN_SC * .74, 0], c1 = [SHOPX - 15 * Math.cos(SHOPR), 12, SHOPZ + 15 * Math.sin(SHOPR)], cr0 = cl(hp * .11, 8 * DPR, 26 * DPR);
    for (i = 0; i < T.N; i++) { u = sg(t, arrT[i] + .1, arrT[i] + .72); if (u <= 0 || u >= 1) continue;
      var e = eio(u), p = proj(lp(c0[0], c1[0], e), lp(c0[1], c1[1], e) + 36 * Math.sin(Math.PI * e), lp(c0[2], c1[2], e) + (i % 2 ? 12 : -12) * Math.sin(Math.PI * e));
      var cr = cr0 * (1 - .3 * e), flip = Math.abs(Math.cos(u * 9 + i));
      ox.save(); ox.globalAlpha = gone * cl(u * 8, 0, 1) * cl((1 - u) * 7, 0, 1); ox.translate(p[0], p[1]); ox.scale(.22 + .78 * flip, 1);
      ox.shadowColor = 'rgba(255,196,84,.95)'; ox.shadowBlur = cr * 1.3; ox.fillStyle = '#FFC64F'; ox.beginPath(); ox.arc(0, 0, cr, 0, 6.2832); ox.fill(); ox.shadowColor = 'transparent'; ox.shadowBlur = 0;
      ox.strokeStyle = '#C9831A'; ox.lineWidth = Math.max(1, cr * .14); ox.beginPath(); ox.arc(0, 0, cr * .72, 0, 6.2832); ox.stroke();
      if (flip > .45) { ox.fillStyle = '#8A5206'; ox.textAlign = 'center'; ox.textBaseline = 'middle'; font(800, cr * 1.15); ox.fillText('$', 0, cr * .06); }
      ox.restore(); }
  }

  function overlay(t) {
    ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, ov.width, ov.height);
    opening(t); logo(t);
  }
  function logo(t) {
    var wa = eo(sg(t, T.logo, T.logo + .5)); if (wa <= 0) return;
    var i, u, slide = (1 - wa) * 26 * LK;
    ox.save(); ox.globalAlpha = wa; ox.translate(LX - slide, LY); ox.scale(LK, LK); ox.fillStyle = '#F4EEE6'; ox.fill(P_AT); ox.restore();
    ox.save(); ox.globalAlpha = wa; ox.translate(LX + D.xE_logo * LK + slide, LY); ox.scale(LK, LK); ox.fillStyle = '#F4EEE6'; ox.fill(P_ENH); ox.restore();
    var pa = sg(t, T.logo - .02, T.logo + .02); if (pa > 0) { var pl = 1 + .14 * Math.sin(Math.PI * sg(t, T.logo, T.logo + .3)); ox.save(); ox.translate(LX + D.pin.cx * LK, LY - 33 * LK); ox.scale(pl, pl); ox.translate(-(LX + D.pin.cx * LK), -(LY - 33 * LK)); ox.translate(LX, LY); ox.scale(LK, LK); ox.fillStyle = '#EE8A33'; ox.fill(PIN2, 'evenodd'); ox.restore(); }
    for (i = 0; i < 2; i++) { u = sg(t, T.logo + i * .15, T.logo + .9 + i * .15); if (u > 0 && u < 1) { ox.strokeStyle = 'rgba(238,138,51,' + (.75 * (1 - u) * (1 - u)) + ')'; ox.lineWidth = Math.max(1.5, 5 * LK * (1 - u)); ox.beginPath(); ox.arc(LX + D.pin.cx * LK, LY + D.pin.cy * LK, (26 + 160 * eo(u)) * LK, 0, 6.2832); ox.stroke(); } }
    var sw2 = sg(t, T.logo + .45, T.logo + 1.15); if (sw2 > 0 && sw2 < 1) { var bx = lp(-120, D.W_logo + 120, eio(sw2)); [P_AT, P_ENH].forEach(function (pth, n) { ox.save(); ox.translate(LX + (n ? D.xE_logo * LK : 0), LY); ox.scale(LK, LK); ox.clip(pth); var gx = bx - (n ? D.xE_logo : 0), lg = ox.createLinearGradient(gx - 60, -80, gx + 60, 10); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,246,230,.9)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); ox.fillStyle = lg; ox.fillRect(-20, -90, D.W_logo + 40, 110); ox.restore(); }); }
    var s1 = eo(sg(t, T.slo, T.slo + .4)), s2 = eo(sg(t, T.slo + .22, T.slo + .62));
    var gap = 26, s2k = 1.1, tot = D.slo1.w + gap + D.slo2.w * s2k, size = LW * (ASP >= 1.5 ? .86 : .94) / tot * 100, x0 = W * DPR / 2 - tot * size / 200, by = LY + TIPY * LK + size * 1.4;
    if (s1 > 0) { ox.save(); ox.globalAlpha = s1; txt(D.slo1, x0, by + (1 - s1) * size * .25, size, '#F4EEE6'); ox.restore(); }
    if (s2 > 0) { ox.save(); ox.globalAlpha = s2; txt(D.slo2, x0 + (D.slo1.w + gap) * size / 100, by + (1 - s2) * size * .25, size * s2k, '#EE8A33'); ox.restore(); }
  }

  /* ---------- camera ---------- */
  var CAMK = [ // t, position, target
    [0.0, [0, 1250, 64], [0, 0, 0]],
    [T.lift, [0, 1180, 60], [0, 0, 0]],
    [T.hit, [-55, 150, 325], [20, 26, 8]],
    [3.9, [-125, 116, 268], [24, 34, 10]],
    [5.3, [-255, 128, 160], [24, 35, 10]],
    [6.7, [-325, 150, 10], [22, 34, 8]],
    [T.rise + .2, [-250, 420, -60], [0, 20, 0]],
    [T.logo, [0, 1180, 60], [0, 0, 0]],
    [T.DUR, [0, 1260, 64], [0, 0, 0]]
  ];
  var cP = new THREE.CatmullRomCurve3(CAMK.map(function (k) { return new THREE.Vector3(k[1][0], k[1][1], k[1][2]); }), false, 'centripetal');
  var cT = new THREE.CatmullRomCurve3(CAMK.map(function (k) { return new THREE.Vector3(k[2][0], k[2][1], k[2][2]); }), false, 'centripetal');
  function camAt(t) { // map time to curve parameter, piecewise with easing inside each segment
    var n = CAMK.length - 1, i = 0; while (i < n - 1 && t > CAMK[i + 1][0]) i++;
    var a = CAMK[i][0], b = CAMK[i + 1][0], u = cl((t - a) / (b - a), 0, 1);
    var e = (i === 0 || i === n - 1) ? u : (i === 1 ? eio(u) : (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) * .35 + u * .65);
    var s = (i + e) / n; cP.getPoint(s, camera.position); cT.getPoint(s, V3); var tof = lp(.25, 1, sg(ASP, .6, 1.3)); V3.x *= tof; V3.z *= tof;
    // shake on impact and on the stamp
    var sh = sg(t, T.hit, T.hit + .45), amp = 0; if (sh > 0 && sh < 1) amp += 3.2 * (1 - sh) * (1 - sh);
    camera.position.x += amp * Math.sin(t * 93); camera.position.y += amp * Math.cos(t * 71);
    if (t > T.lift && t < T.hit) { var ud = sg(t, T.lift, T.hit), fd = 1 - Math.pow(ud, 2.6); V3.lerp(pinFrom.copy(ANC).multiplyScalar(fd), .55 * Math.sin(Math.PI * ud)); }
    camera.lookAt(V3); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  }

  /* ---------- frame ---------- */
  var ANC = new THREE.Vector3(), ANQ = new THREE.Quaternion();
  function anchor() { // where the logo's pin is in the world, seen from the camera of the logo shots
    var tipX = LX + (TIPX + PIN_MIDX) * LK, tipY = LY + TIPY * LK, nx = tipX / (W * DPR) * 2 - 1, ny = -(tipY / (H * DPR) * 2 - 1);
    dir.set(nx, ny, .5).unproject(camera).sub(camera.position).normalize();
    var hPx = 75 * LK, dist = PIN_H * (H * DPR) / (2 * Math.tan(camera.fov * Math.PI / 360) * hPx);
    ANC.copy(camera.position).add(dir.multiplyScalar(dist)); ANQ.copy(camera.quaternion);
  }
  var pinFrom = new THREE.Vector3(), camQ = new THREE.Quaternion(), tmpQ = new THREE.Quaternion(), dir = new THREE.Vector3();
  function frame(t) {
    t = cl(t, 0, T.DUR);
    U.uTime.value = t; U.uLit.value = 1 - .55 * sg(t, T.rise + .1, T.logo);
    var wv = sg(t, T.hit, T.hit + 2.4); U.uWave.value = t < T.hit ? -20 : 1400 * (1 - Math.pow(1 - wv, 2.2));
    camAt(T.lift); anchor(); camAt(t);
    // buildings grow from the ground as the light reaches them
    var grow = t > T.hit, k, b;
    for (k = 0; k < bl.length; k++) { b = bl[k]; var g = grow ? back(sg(t, T.hit + b.dist / 600, T.hit + b.dist / 600 + .5)) : 0; g = .14 + .86 * g; if (b._g !== g) { b._g = g; setB(k, b, g); } }
    bMesh.instanceMatrix.needsUpdate = true;
    for (k = 0; k < rl.length; k++) setR(k, rl[k], rl[k].b._g || .14); rMesh.instanceMatrix.needsUpdate = true;
    // the pin: falls, bounces, spins, then flies to the logo
    var bt = t - T.hit, y = 0; if (bt > 0 && bt < .6) y = 16 * Math.abs(Math.sin(bt * 11)) * Math.exp(-bt * 8);
    var sq = 1, sx = 1; if (bt > 0 && bt < .5) { var w2 = Math.exp(-bt * 8) * Math.cos(bt * 24); sq = 1 - .25 * w2; sx = 1 + .18 * w2; }
    for (k = 0; k < T.N; k++) { var uu = sg(t, arrT[k], arrT[k] + .26); if (uu > 0 && uu < 1) { sq *= 1 + .08 * Math.sin(uu * Math.PI); } }
    var yaw = Math.atan2(camera.position.x, camera.position.z) + (bt > 0 ? .22 * Math.sin(bt * 2.2) : 0);
    var fly = t < T.hit ? 1 - Math.pow(sg(t, T.lift, T.hit), 2.6) : eio(sg(t, T.rise + .15, T.logo)); // 1 = in the logo, 0 = on the ground
    pinG.position.set(0, y, 0); pinG.quaternion.identity(); pinPivot.scale.set(PIN_SC * sx, PIN_SC * sq, PIN_SC * sx); pinPivot.rotation.set(0, yaw, 0);
    if (fly > 0) {
      pinFrom.set(0, y, 0); pinG.position.lerpVectors(pinFrom, ANC, fly); pinG.quaternion.slerp(ANQ, fly);
      pinPivot.rotation.set(0, yaw * (1 - fly), 0);
      var ps = lp(PIN_SC, 1, fly), ant = t < T.hit ? 1 + .12 * Math.sin(Math.PI * sg(t, T.lift, T.lift + .3)) : 1; pinPivot.scale.set(ps * ant, ps * ant, ps * ant);
    }
    pinG.visible = t >= T.lift && t < T.logo + .02;
    pinMat.emissiveIntensity = .55 + .9 * Math.exp(-Math.max(0, t - T.hit) * 3) * (t > T.hit ? 1 : 0) + .5 * fly;
    // light from the pin
    pinLight.intensity = t < T.hit ? 0 : (1.6 + 6 * Math.exp(-(t - T.hit) * 4)) * (1 - sg(t, T.rise, T.logo)); pinLight.position.set(0, 7, 0);
    moon.position.set(camera.position.x * .0 - 260, 420, 180); moon.target.position.set(0, 0, 0);
    // rings, beam, embers
    for (k = 0; k < 3; k++) { var ru = sg(t, T.hit + k * .12, T.hit + 1.3 + k * .12); rings[k].visible = ru > 0 && ru < 1; var rs = 10 + 520 * (1 - Math.pow(1 - ru, 2.4)); rings[k].scale.set(rs, rs, rs); rings[k].material.opacity = Math.pow(1 - ru, 2) * (1 - k * .25); }
    var b0 = sg(t, T.hit - .02, T.hit + .25), b1 = 1 - sg(t, T.rise - .3, T.rise + .2), fl = Math.exp(-Math.max(0, t - T.hit) * 3.5); beamMat.uniforms.uA.value = (t < T.hit ? 0 : (.1 + .9 * fl) * eo(b0) * b1 * (1 - sg(t, T.star0 - .45, T.star0 + .1))); beam.scale.set(1 + 1.5 * fl, 1, 1 + 1.5 * fl); beam.position.y = y + PIN_H * PIN_SC + 4; beam.visible = beamMat.uniforms.uA.value > .001;
    var ep = embG.attributes.position.array, ek = t > T.hit ? 1 - sg(t, T.rise, T.rise + .4) : 0; for (k = 0; k < EMB; k++) { var e = embD[k], age = ((t - T.hit) * .45 + e[3]) % 1, rad = e[2] * (.4 + age); ep[k * 3] = Math.cos(e[0] + age * 2) * rad; ep[k * 3 + 1] = 4 + age * e[1] * 2.2; ep[k * 3 + 2] = Math.sin(e[0] + age * 2) * rad; } embG.attributes.position.needsUpdate = true; embM.uniforms.uLit.value = ek;
    // the place: dark, then it turns on like a neon when the pin lands; it glows a little more with each coin
    var nb = t - T.hit, neon = nb < .05 ? 0 : nb < .11 ? 1 : nb < .19 ? .12 : nb < .27 ? .9 : nb < .33 ? .4 : 1, coinP = 0, booked = 0;
    for (k = 0; k < T.N; k++) { var cu = sg(t, arrT[k] + .62, arrT[k] + 1.0); if (cu > 0 && cu < 1) coinP += Math.sin(cu * Math.PI); booked += eo(sg(t, arrT[k], arrT[k] + .3)); }
    var SI = (t < T.hit ? 0 : neon * (1.25 + .12 * Math.sin(t * 3.1)) + .9 * coinP) * (1 - .6 * sg(t, T.rise, T.logo));
    frontMat.color.setRGB(1.0 * SI, .62 * SI, .3 * SI); signMat.color.setRGB(1.6 * SI, .7 * SI, .2 * SI); awnMat.emissiveIntensity = .55 * SI;
    U.uBook.value = booked; U.uFull.value = t > T.full ? .3 + 1.1 * Math.exp(-(t - T.full) * 3.2) : 0;
    // people: passers-by before (the wave of light takes them), then the flow towards the pin
    var pa = PASS.g.attributes.position.array, paA = PASS.g.attributes.aA.array, wr = U.uWave.value;
    for (k = 0; k < NPASS; k++) { var pd0 = PASSD[k], s0 = ((pd0.ph + pd0.sp * t) % 640 + 640) % 640 - 320, wp = pd0.ax ? toW(s0, pd0.c) : toW(pd0.c, s0), dd = Math.hypot(wp[0], wp[1]);
      pa[k * 3] = wp[0]; pa[k * 3 + 1] = 2.5; pa[k * 3 + 2] = wp[1]; paA[k] = (wp[0] > 130 ? 0 : .8) * cl(1.25 - Math.abs(s0) / 290, 0, 1) * (t < T.hit ? 1 : cl((dd - wr) / 60, 0, 1)); }
    PASS.g.attributes.position.needsUpdate = true; PASS.g.attributes.aA.needsUpdate = true;
    var fa = FLOW.g.attributes.position.array, faA = FLOW.g.attributes.aA.array, fo = 1 - sg(t, T.rise - .2, T.rise + .3);
    for (k = 0; k < FLOWD.length; k++) { var f0 = FLOWD[k], q0 = t < f0.act ? -1 : ((t - f0.act) / f0.dur) % 1;
      for (var jt = 0; jt < TRF; jt++) { var o3 = (k * TRF + jt) * 3, s1 = q0 * f0.len - jt * 7; if (q0 < 0 || fo <= 0 || s1 < 0) { faA[k * TRF + jt] = 0; fa[o3 + 1] = -999; continue; } var fw = along(f0, s1);
        fa[o3] = fw[0]; fa[o3 + 1] = 2.5; fa[o3 + 2] = fw[1]; faA[k * TRF + jt] = [1, .6, .4, .25, .12][jt] * fo * Math.min(1, q0 * 8) * Math.min(1, (1 - q0) * 10); } }
    FLOW.g.attributes.position.needsUpdate = true; FLOW.g.attributes.aA.needsUpdate = true;
    // customers
    var cp = cuG.attributes.position.array; for (k = 0; k < T.N; k++) { var c = CUST[k], q = sg(t, c.t0, c.t1), vis = q > 0 && q < 1; for (var j = 0; j < TR; j++) { var o = (k * TR + j) * 3; if (!vis) { cp[o + 1] = -999; continue; } var s = eio(q) * c.len - j * 7, w = along(c, Math.max(0, s)); cp[o] = w[0]; cp[o + 1] = 3; cp[o + 2] = w[1]; } } cuG.attributes.position.needsUpdate = true;
    redPts.uniforms.uLit.value = (.5 + .5 * Math.sin(t * 6)) * (1 - sg(t, T.rise, T.logo)); window.__lampMat.uniforms.uLit.value = 1 - .8 * sg(t, T.rise, T.logo);
    // the rating: five stars, three lit; the fourth and the fifth light up as customers come; the row always fits the screen
    var sOn = t > T.star0 - .05 && t < T.rise + .35, gone = 1 - sg(t, T.rise - .1, T.rise + .25), fillT = [T.star0, T.star0, T.star0, T.star4, T.star5], fls = sg(t, T.full, T.full + .6), fitK = 1; starsG.visible = sOn;
    if (sOn) { starsG.position.set(0, PIN_H * PIN_SC + 22, 0); starsG.quaternion.copy(camera.quaternion);
      var sdist = camera.position.distanceTo(starsG.position), ppu = (H * DPR / 2) / Math.tan(camera.fov * Math.PI / 360) / sdist; fitK = Math.min(1, .86 * W * DPR / ((4 * SGAP + 16) * ppu)); starsG.scale.setScalar(fitK);
      for (k = 0; k < 5; k++) { var su = sg(t, T.star0 + k * .07, T.star0 + k * .07 + .4), st3 = stars3[k]; st3.visible = su > 0; if (!(su > 0)) continue;
        var wob = 0; for (var j2 = 0; j2 < T.N; j2++) { var uw = sg(t, arrT[j2] + k * .03, arrT[j2] + k * .03 + .3); if (uw > 0 && uw < 1) wob += Math.sin(uw * Math.PI); }
        var fu = k < 3 ? 1 : sg(t, fillT[k], fillT[k] + .34), fpop = k < 3 ? 0 : Math.sin(Math.PI * sg(t, fillT[k], fillT[k] + .5)), shine = fls > 0 && fls < 1 ? Math.sin(Math.PI * cl(fls * 2 - k * .2, 0, 1)) : 0;
        st3.position.set((k - 2) * SGAP, wob * 1.3, 0); st3.scale.setScalar(Math.max(.001, back(su) * (1 + .14 * shine + .32 * fpop) * gone));
        st3.rotation.set(0, (k < 3 ? 0 : (1 - back(fu)) * -6.2832) + .14 * Math.sin(t * 1.4 + k), (1 - eo(su)) * -.9);
        st3.material.color.copy(stOff).lerp(stOn, fu); st3.material.emissive.copy(seOff).lerp(seOn, fu); st3.material.emissiveIntensity = lp(1, .62 + 1.5 * shine + 2.0 * fpop, fu); } }
    var spP = SPK.g.attributes.position.array, spA = SPK.g.attributes.aA.array, spS = SPK.g.attributes.aS.array;
    for (k = 0; k < 56; k++) { var bi = k < 28 ? 3 : 4, age = (t - fillT[bi] - .04) / (.95 * SPD[k][4]); if (!sOn || age <= 0 || age >= 1) { spA[k] = 0; spP[k * 3 + 1] = -999; continue; }
      V3.set((bi - 2) * SGAP * fitK, 0, 0).applyQuaternion(camera.quaternion).add(starsG.position); var rr2 = 36 * SPD[k][3] * (1 - Math.pow(1 - age, 2.2));
      spP[k * 3] = V3.x + SPD[k][0] * rr2; spP[k * 3 + 1] = V3.y + SPD[k][1] * rr2 - 14 * age * age; spP[k * 3 + 2] = V3.z + SPD[k][2] * rr2; spA[k] = (1 - age) * (1 - age) * gone; spS[k] = .45 + .5 * SPD[k][3]; }
    SPK.g.attributes.position.needsUpdate = SPK.g.attributes.aA.needsUpdate = SPK.g.attributes.aS.needsUpdate = true;
    // the money: one gold coin per customer, from the pin into the shop
    var c0y = PIN_H * PIN_SC * .74, c1x = SHOPX - 15 * Math.cos(SHOPR), c1z = SHOPZ + 15 * Math.sin(SHOPR);
    for (k = 0; k < T.N; k++) { var cu2 = sg(t, arrT[k] + .1, arrT[k] + .72), cg2 = coins3[k]; cg2.visible = cu2 > 0 && cu2 < 1; if (!cg2.visible) continue; var ce = eio(cu2);
      cg2.position.set(lp(0, c1x, ce), lp(c0y, 12, ce) + 36 * Math.sin(Math.PI * ce), lp(0, c1z, ce) + (k % 2 ? 12 : -12) * Math.sin(Math.PI * ce));
      cg2.quaternion.copy(camera.quaternion); cg2.rotateY(cu2 * 9 + k); cg2.scale.setScalar(Math.max(.001, (1 - .3 * ce) * cl(cu2 * 8, 0, 1) * cl((1 - cu2) * 7, 0, 1) * gone)); }
    // render: scene -> bloom -> composite
    renderer.setRenderTarget(rtS); renderer.render(scene, camera);
    mBright.uniforms.t.value = rtS.texture; pass(mBright, rtA);
    var w = rtA.width, h = rtA.height; mBlur.uniforms.t.value = rtA.texture; mBlur.uniforms.dir.value.set(1 / w, 0); pass(mBlur, rtB); mBlur.uniforms.t.value = rtB.texture; mBlur.uniforms.dir.value.set(0, 1 / h); pass(mBlur, rtA);
    mBlur.uniforms.t.value = rtA.texture; mBlur.uniforms.dir.value.set(2 / w, 0); pass(mBlur, rtB); mBlur.uniforms.t.value = rtB.texture; mBlur.uniforms.dir.value.set(0, 2 / h); pass(mBlur, rtC);
    mBlur.uniforms.t.value = rtC.texture; mBlur.uniforms.dir.value.set(4 / w, 0); pass(mBlur, rtB); mBlur.uniforms.t.value = rtB.texture; mBlur.uniforms.dir.value.set(0, 4 / h); pass(mBlur, rtD);
    var mc = mComp.uniforms; mc.tS.value = rtS.texture; mc.tB1.value = rtA.texture; mc.tB2.value = rtD.texture; mc.uT.value = t; mc.uFade.value = 1 - eo(sg(t, 0, .45)); mc.uExp.value = lp(1.25, .92, sg(t, T.hit, T.hit + .6)) + .4 * Math.exp(-Math.max(0, t - T.hit) * 5) * (t > T.hit ? 1 : 0);
    mc.uDim.value = Math.max(.85 * eio(sg(t, T.logo - .2, T.logo + .3)), .55 * (1 - sg(t, T.lift - .2, T.lift + .08))); mc.uExp.value *= 1 - .28 * sg(t, T.rise + .1, T.logo); mc.uDimC.value.set(.5, 1 - (LY - 20 * LK) / (H * DPR));
    pass(mComp, null);
    overlay(t);
  }

  /* ---------- size ---------- */
  function fit() {
    W = window.innerWidth; H = window.innerHeight; DPR = renderer.getPixelRatio(); renderer.setSize(W, H, false); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var pw = Math.round(W * DPR), ph = Math.round(H * DPR); rtS.setSize(pw, ph); rtA.setSize(pw >> 1, ph >> 1); rtB.setSize(pw >> 1, ph >> 1); rtC.setSize(pw >> 1, ph >> 1); rtD.setSize(pw >> 1, ph >> 1);
    ov.width = pw; ov.height = ph; ov.style.width = W + 'px'; ov.style.height = H + 'px';
    camera.aspect = W / H; camera.fov = lp(62, 40, sg(W / H, .6, 1.25)); camera.updateProjectionMatrix(); mComp.uniforms.uRes.value.set(pw, ph); layout();
    var ps = ph / 900; [window.__lampMat, redPts, embM, cuM, PASS.m, FLOW.m].forEach(function (m) { if (m) m.uniforms.uScale.value = ps; });
  }
  window.APIntro3D = { setLang: function () {}, frame: frame, fit: fit, DUR: T.DUR, END: T.end, pinXY: function () { return [(LX + D.pin.cx * LK) / DPR, (LY + D.pin.cy * LK) / DPR]; },
    /* where the eye of the 3D pin is on screen right now (CSS px): the short intro opens the page through it */
    pin3dXY: function () { camera.updateMatrixWorld(); var p = proj(0, PIN_H * PIN_SC * .74, 0); return [p[0] / DPR, p[1] / DPR]; } };
})();
