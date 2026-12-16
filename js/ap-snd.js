/* Atelier Penh · the sound of the home (17 Dec 2026). Vincent: "fais tous les sons du site avec Eleven Labs", "je veux que ça soit grandiose".
   Nothing is fetched and nothing is heard before the visitor turns the sound on (the button: js/ap-site.js).
     /snd/fx.mp3     every effect end to end (MAP: start and length in seconds), a mark at 0.1 s to find them whatever the browser adds in front of an MP3
     /snd/*.mp3      six loops, 90 beats a minute, all around D, on one clock: one melts into the next without losing the beat. -m: one channel, for phones
   The voice of the site is the roneat, the Khmer xylophone: "Get found. Get booked." is twice two notes, and it plays every step of the page, always in the key of the music.
   apS('name', {v: volume, r: speed, n: note, p: -1 left to 1 right, d: delay}) plays an effect; it does nothing while the sound is off. */
(function () {
  'use strict';
  var MAP = /*MAP*/{ r1: [0.5, 2.4299], r2: [3.0199, 2.4391], gl: [5.549, 1.9797], gong: [7.6187, 4.0279], on: [11.7366, 4.4], whoosh: [16.2266, 1.5], whoosh2: [17.8166, 1.38], spin: [19.2866, 0.97], swipe: [20.3466, 0.52], open: [20.9566, 2.5], pop: [23.5466, 0.2], bubble: [23.8366, 0.2], key1: [24.1266, 0.085], key2: [24.3015, 0.085], snap: [24.4766, 0.54], crystal: [25.1066, 2.23], click: [27.4265, 0.11], scan: [27.6265, 1.28], coin: [28.9965, 0.9], flap1: [29.9865, 0.28], flap2: [30.3565, 0.26], deal: [30.7065, 0.32], shutter: [31.1165, 0.22], notif: [31.4265, 1.7116], pin: [33.2282, 1.2], radar: [34.5182, 1.9366], booked: [36.5447, 2.2], party: [38.8347, 1.9], grand: [40.8247, 3.8], burst: [44.7147, 4.6], lock: [49.4047, 1.6], tense: [51.0947, 8.23], air: [59.4147, 9.24] }/*END*/, LOOP = { night: 128 / 3, snaps: 64 / 3, climb: 64 / 3, offer: 128 / 3, hanmei: 64 / 3, moana: 64 / 3 }, PRE = .35, BEAT = 2 / 3;
  var ctx, out, mus, duck, lpf, fx, ana, bins, big = true, buf = {}, wait = {}, shift = 0, on = false, t0 = 0, TR = {}, want = {}, cut = 2e4, flag = {}, last = {}, live = 0, sc = { id: '', q: 0 }, ten = null, lv = 0, top = .2, rainT = 0, onReady = null, ready = false;
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function G(v, to) { var g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }

  /* ---------- the desk: music and effects, one soft ceiling at the end ---------- */
  function build() { var c = ctx.createDynamicsCompressor(); c.threshold.value = -9; c.knee.value = 8; c.ratio.value = 10; c.attack.value = .003; c.release.value = .22; var v = G(/[?&]mute\b/.test(location.search) ? 0 : 1, ctx.destination); c.connect(v);   /* ?mute: everything runs, nothing is heard (tests) */
    out = G(0, c); fx = G(big ? .9 : 1.05, out); duck = G(1, out); lpf = ctx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 2e4; lpf.Q.value = .5; lpf.connect(duck); mus = G(big ? .8 : 1, lpf); ana = ctx.createAnalyser(); ana.fftSize = 512; ana.smoothingTimeConstant = .55; bins = new Uint8Array(ana.frequencyBinCount); out.connect(ana); }
  function get(n) { return wait[n] || (wait[n] = fetch('/snd/' + n + (big ? '' : '-m') + '.mp3?v=2', { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(function (a) { return new Promise(function (ok, no) { var p = ctx.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); }); }).then(function (b) { buf[n] = b; if (n === 'fx') mark(b); return b; }, function (e) { wait[n] = null; throw e; })); }
  /* where the mark really is: what the browser added in front */
  function mark(b) { var d = b.getChannelData(0), n = Math.floor(b.sampleRate * .3), m = 0, k = 0; for (var i = 0; i < n; i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); k = i; } shift = m > .1 ? k / b.sampleRate - .1005 : 0;
    /* a world that closes is a world that opens, played backwards */
    var q = MAP.open, a = Math.floor((q[0] + shift) * b.sampleRate), l = Math.floor(q[1] * .8 * b.sampleRate), r = ctx.createBuffer(b.numberOfChannels, l, b.sampleRate); for (var c = 0; c < b.numberOfChannels; c++) { var s = b.getChannelData(c), o = r.getChannelData(c); for (i = 0; i < l; i++) o[i] = s[a + l - 1 - i] * Math.min(1, (l - i) / 400); } buf.close = r; }

  /* ---------- the effects ---------- */
  function hit(n, o) { var b = n === 'close' ? buf.close : buf.fx, m = n === 'close' ? [0, buf.close ? buf.close.duration : 0] : MAP[n]; if (!b || !m || (live > 30 && !(o.v > .6))) return; var s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + .004 + (o.d || 0), r = o.r || 1; s.buffer = b; s.playbackRate.value = r; g.gain.value = o.v == null ? .6 : o.v; s.connect(g);
    if (o.p && ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = cl(o.p, -1, 1); g.connect(p); p.connect(fx); } else g.connect(fx);
    live++; s.onended = function () { live--; try { g.disconnect(); } catch (e) {} }; s.start(t, n === 'close' ? 0 : m[0] + shift, m[1]); return s; }
  function rate(n) { return Math.pow(2, n / 12); }
  /* a note of the roneat (two bars were recorded: D4 and C5), or of the glass bell (D7) */
  function note(n, o) { var k = n < 68 ? 'r1' : 'r2'; o.r = rate(n - (k === 'r1' ? 62 : 72)); return hit(k, o); }
  function bell(n, o) { o.r = rate(n - 98); return hit('gl', o); }
  var P5 = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98];   /* D major, five notes to the octave */
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function w(o, v, p, d, r) { return { v: (o.v == null ? 1 : o.v) * v, p: (o.p || 0) + (p || 0), d: (o.d || 0) + (d || 0), r: (o.r || 1) * (r || 1) }; }
  var GAP = { key: .038, n: .02, glass: .05, rain: .3, deal: .045, flap: .2, whoosh: .18, hover: .07 };
  var BIG = {
    n: function (o) { note(o.n, w(o, .5)); },
    glass: function (o) { bell(o.n, w(o, .4)); },
    step: function (o) { note(P5[cl(o.i, 0, 15)], w(o, .55)); },
    star: function (o) { var n = [81, 83, 86, 88, 90][o.i] || 90; note(n, w(o, .34)); bell(n + 12, w(o, .2, 0, .012)); },
    key: function (o) { hit(Math.random() < .5 ? 'key1' : 'key2', w(o, .3, 0, 0, .9 + Math.random() * .25)); },
    flap: function (o) { hit(Math.random() < .5 ? 'flap1' : 'flap2', w(o, .55, 0, 0, .95 + Math.random() * .12)); },
    card: function (o) { hit('whoosh2', w(o, .24, 0, 0, 1.25)); hit('deal', w(o, .42, 0, .13)); },
    deal: function (o) { hit('deal', w(o, .5)); hit('whoosh2', w(o, .1, 0, 0, 1.7)); },
    rain: function (o) { bell(rnd([86, 90, 93, 95, 98]), w(o, .07 + Math.random() * .05)); if (Math.random() < .35) note(rnd([74, 78, 81, 83]), w(o, .07, 0, .02)); },
    /* what jumps out of the phone with each word */
    tok: function (o) { var k = o.k; if (k === 'star') [88, 93, 98].forEach(function (n, i) { bell(n, w(o, .24, 0, i * .055)); }); else if (k === 'heart') { hit('pop', w(o, .45, -.1, 0, .9)); hit('pop', w(o, .5, .1, .12, 1.12)); } else if (k === 'talk') { hit('bubble', w(o, .6, -.15)); hit('bubble', w(o, .6, .15, .11, 1.2)); } else if (k === 'pin') hit('pin', w(o, .42)); else if (k === 'coin') { hit('coin', w(o, .42)); hit('coin', w(o, .3, .2, .09, 1.12)); } },
    hover: function (o) { bell(93, w(o, .05)); },
    booked: function (o) { hit('booked', w(o, .76)); hit('party', w(o, .32, 0, .05)); if (o.drop) drop(o.drop, .9); else dip(.5, .5); },
    full: function (o) { hit('grand', w(o, .85)); hit('party', w(o, .4, 0, .03)); dip(.35, 1.5); },
    burst: function (o) { tension(0, true); hit('burst', w(o, 1.3)); if (o.drop) drop(o.drop, 1); },
    on: function (o) { hit('on', w(o, .8)); }
  };
  function play(n, o) { if (!on || !ready) return; o = o || {}; var t = ctx.currentTime, g = GAP[n] || .03; if (last[n] && t - last[n] < g) return; last[n] = t; if (BIG[n]) BIG[n](o); else hit(n, o); }
  /* the music bows to a great moment, then comes back */
  function dip(v, hold) { var g = duck.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .03); g.setTargetAtTime(1, t + hold, .5); }

  /* ---------- the tension of the ten cards: one held chord that swells, climbs and opens with the scroll ---------- */
  function tension(v, now) { if (!on || !ready) return; var t = ctx.currentTime; if (v > .01 && !ten) { var m = MAP.tense, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf.fx; s.loop = true; s.loopStart = m[0] + shift + .06; s.loopEnd = s.loopStart + 7.99; f.type = 'lowpass'; f.Q.value = 1.1; f.frequency.value = 300; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(t, s.loopStart + Math.random() * 2); ten = { s: s, f: f, g: g, v: 0 }; }
    if (!ten) return; if (now || v <= .01) { var k = ten; ten = null; k.g.gain.cancelScheduledValues(t); k.g.gain.setTargetAtTime(0, t, now ? .012 : .25); k.s.stop(t + (now ? .1 : 1.5)); return; }
    ten.g.gain.setTargetAtTime(.5 * Math.pow(v, 1.5) * (1 - .8 * cl((v - .93) / .07, 0, 1)), t, .05);   /* it holds its breath just before the price */
    ten.f.frequency.setTargetAtTime(260 * Math.pow(45, v), t, .05); ten.s.playbackRate.setTargetAtTime(1 + .335 * v * v, t, .06); }

  /* ---------- the music ---------- */
  function phase(n) { var p = LOOP[n]; return (((ctx.currentTime - t0) % p) + p) % p; }
  function begin(n, at, ph) { var b = buf[n], s = ctx.createBufferSource(), g = ctx.createGain(), p = LOOP[n], a = shift + .06, x = shift + PRE + ph; s.buffer = b; s.loop = true; s.loopStart = a; s.loopEnd = a + p; if (x >= a + p) x -= p; g.gain.value = 0; s.connect(g); g.connect(mus); s.start(at, x); return (TR[n] = { s: s, g: g, v: 0 }); }
  function end(n, q) { var k = TR[n], t = ctx.currentTime; if (!k) return; delete TR[n]; k.g.gain.cancelScheduledValues(t); k.g.gain.setTargetAtTime(0, t, q); try { k.s.stop(t + q * 7); } catch (e) {} setTimeout(function () { try { k.g.disconnect(); } catch (e) {} }, q * 7000 + 300); }
  /* from one bar to the next: the same clock for all */
  function mix(m, q) { want = m; q = q || .55; for (var n in TR) if (!m[n]) end(n, q); for (n in m) (function (n) { if (!buf[n]) { get(n).then(function () { if (on && want[n] && !TR[n]) mix(want, .8); }, function () {}); return; } if (!TR[n]) begin(n, ctx.currentTime + .02, phase(n) + .02); if (TR[n].v !== m[n]) { TR[n].v = m[n]; TR[n].g.gain.setTargetAtTime(m[n], ctx.currentTime, q); } })(n); }
  /* a great moment does not wait for the bar: the music starts again from its first beat, at full strength */
  function drop(n, v) { if (!buf[n]) { get(n); return; } var t = ctx.currentTime + .012; t0 = t; for (var k in TR) end(k, .05); var m = {}; m[n] = v; want = m; var q = begin(n, t, 0); q.v = v; q.g.gain.setValueAtTime(v, t); filter(2e4, .02); }
  function filter(f, q) { if (Math.abs(f - cut) < cut * .02) return; cut = f; lpf.frequency.setTargetAtTime(f, ctx.currentTime, q || .12); }
  /* which music for which place of the page. q: where one is in it, 0 to 1 */
  function place(id, q) { if (id != null) { sc.id = id; sc.q = q || 0; } if (!on || !ready) return; id = sc.id; q = sc.q; var m, f = 2e4, k;
    if (id === 'hero' || id === 'you') m = { night: .95 };
    else if (id === 'who') m = { night: .7 };
    else if (id === 't0') m = { night: .85, snaps: .4 };
    else if (id === 't1') m = { night: .7, snaps: .66 };
    else if (id === 't2') m = flag.booked ? { climb: .85 } : { night: .55, snaps: .95 };
    else if (id === 't3') m = { climb: .85 };
    else if (id === 'c0') m = { hanmei: .95 };
    else if (id === 'c1') m = { moana: .95 };
    else if (id === 'offer0') m = { offer: .7 };   /* the page without 3D */
    else if (id === 'offer') { if (flag.price) m = { offer: q > .93 ? .62 : .95 }; else { k = cl((q - .715) / .07, 0, 1); m = { offer: .5 * (1 - k) + .001 }; f = k > 0 ? 2400 * Math.pow(.1, k) : 380 * Math.pow(6.3, cl(q / .62, 0, 1)); } }
    else return; mix(m, id === 'offer' && !flag.price && sc.q > .7 ? .08 : .6); filter(f, .1); }
  /* what comes next is fetched while one listens to what is there */
  var NEXT = ['snaps', 'climb', 'hanmei', 'moana', 'offer']; function ahead() { var n = NEXT.shift(); if (!n) return; if (!on) { NEXT.unshift(n); return; } get(n).then(function () { setTimeout(ahead, 250); }, function () { setTimeout(ahead, 4000); }); }

  /* ---------- on, off ---------- */
  function start(c, o) { if (ctx) { wake(); return; } ctx = c; big = !(o && o.small); onReady = o && o.ready; build(); on = true; t0 = ctx.currentTime;
    Promise.all([get('fx'), get('night')]).then(function () { ready = true; if (on) hello(); }, function () { if (o && o.fail) o.fail(); }); }
  function hello() { var t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(1, t); play('on', {}); t0 = t + .83; if (onReady) onReady(); setTimeout(function () { if (on) { place(); ahead(); } }, 850); }
  function wake() { on = true; if (ctx.state !== 'running') ctx.resume(); if (ready) hello(); }
  function off() { if (!ctx) return; on = false; var t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, .12); tension(0); setTimeout(function () { if (!on) { for (var n in TR) end(n, .01); if (ctx.state === 'running') ctx.suspend(); } }, 700); }
  document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) { if (ctx.state === 'running') ctx.suspend(); } else if (on) ctx.resume(); });
  /* the low notes, 0 to 1: the lamps of the city breathe with them (js/ap-city3d.js), the bars of the button too */
  function level() { if (!on || !ready || ctx.state !== 'running') return lv *= .9; ana.getByteFrequencyData(bins); var a = 0, i; for (i = 1; i < 5; i++) a += bins[i]; a /= 1020; top = Math.max(.35, top * .999, a); a = Math.pow(cl(a / top, 0, 1), 3); return lv += (a - lv) * (a > lv ? .5 : .14); }
  function band(k) { if (!on || !ready) return 0; var a = [2, 8, 22, 52][k], b = [5, 14, 34, 80][k], s = 0; for (var i = a; i < b; i++) s += bins[i]; return cl(s / (b - a) / 210 * [1, 1.15, 1.35, 1.7][k], 0, 1); }

  window.apS = play;
  window.APSnd = { start: start, off: off, isOn: function () { return on; }, place: place, tension: tension, level: level, band: band,
    flag: function (k, v) { if (flag[k] === v) return; flag[k] = v; if (!v || k === 'price') place(); }, test: function () { return { on: on, ready: ready, state: ctx && ctx.state, shift: shift, tracks: Object.keys(TR).map(function (n) { return n + ':' + TR[n].v; }), cut: cut, live: live, loaded: Object.keys(buf), flag: flag, sc: sc }; } };
})();
