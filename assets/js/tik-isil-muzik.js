// Tik ile Işıl: müzik ve ortam sesi. Bütün sesler tarayıcıda üretilir, kayıt ya da örnek kullanılmaz.
// Her bölümün kendi parçası var. Katmanlar "gerilim" değerine göre açılır: ortam ve ped hep, bas, davul, zil, asit synth sırayla.
window.TikIsilMuzik = (function () {
  'use strict';
  const F = (m) => 440 * Math.pow(2, (m - 69) / 12), kis = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const zar = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const MIN = [0, 2, 3, 5, 7, 8, 10], FRI = [0, 1, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], LID = [0, 2, 4, 6, 7, 9, 11], MAJ = [0, 2, 4, 5, 7, 9, 11];
  // vuruşlar 16'lık, iki ölçü: x sert, o hafif. bas/asit: dizi derecesi, '.' sus, '-' uzat
  const AGIR = { k: 'x.....x...x.....x..o..x.....x...', s: '....x.......x..o....x..o....x...', h: 'x.x.x.xox.x.x.x.x.xox.x.x.x.xox.' }, KALP = { k: 'x..o............x..o............', s: '............o...............x...', h: '..o...o...o...o...o...o...o...oo' };
  const KIRIK = { k: 'x..x......x.x...x..x...x..x.....', s: '....x..o.o..x..o....x..o.o..x.oo', h: 'x.xxx.x.x.xxx.x.x.xxx.x.x.xxx.xx' }, DUZ = { k: 'x...x...x...x...x...x...x...x.o.', s: '....x.......x..o....x..o....x.xo', h: '..x...x...x...x...x...x...x.xox.' }, SAAT = { k: 'x.......x.o.....x.......x..o....', s: '....x.......x.......x.......x.o.', h: 'xoxoxoxoxoxoxoxoxoxoxoxoxoxoxoxo' };
  const PARCA = [
    { bpm: 72, kok: 38, mod: DOR, akor: [0, 0, 5, 3], v: AGIR, bas: '0-----..0-.4-...3-----..5-.4-...', nota: '7...9...4.......7...11..9.......', asit: 0, kes: 900, ortam: 'ruzgar', ton: .5 },
    { bpm: 84, kok: 40, mod: MIN, akor: [0, 0, 3, 5], v: AGIR, bas: '0--.0-..3-..2-0.0--.0-..5-..4-..', nota: '....7.......9.......7.....4.....', asit: 0, kes: 1000, ortam: 'ruzgar', ton: .5 },
    { bpm: 96, kok: 33, mod: DOR, akor: [0, 3, 0, 4], v: SAAT, bas: '0-..0-..4-..0-..3-..3-..4-..2-..', nota: '7.9.11.9.7.4.7.9.7.9.11.14.11.9.7.', asit: '0...0...3...0...0...0...4...2...', kes: 1300, ortam: 'ruzgar', ton: .7 },
    { bpm: 66, kok: 36, mod: FRI, akor: [0, 0, 1, 0], v: KALP, bas: '0-------....1---0-------........', nota: '..........8.............7.......', asit: 0, kes: 480, ortam: 'ruzgar', ton: .25 },
    { bpm: 104, kok: 38, mod: MIN, akor: [0, 5, 3, 4], v: KIRIK, bas: '0-.0..0-..5-....0-.0..0-..4-.3-.', nota: '7...4...9...7...11..9...7...9...', asit: '0.0.7.0.3.0.5.0.0.0.7.0.9.7.5.3.', kes: 1500, ortam: 'ruzgar', ton: .7 },
    { bpm: 124, kok: 40, mod: FRI, akor: [0, 0, 1, 0], v: KIRIK, bas: '0-0.0-..0-0.1-..0-0.0-..3-1.0-..', nota: '7...............8.......7.......', asit: '0.07.01.0.07.310.07.01.03.8.7.1.', kes: 1100, ortam: 'ruzgar', ton: .5 },
    { bpm: 78, kok: 41, mod: LID, akor: [0, 1, 5, 4], v: AGIR, bas: '0-----..0-.4-...1-----..4-.2-...', nota: '9...11..7...4...9...13..11......', asit: 0, kes: 1500, ortam: 'dalga', ton: .8 },
    { bpm: 90, kok: 43, mod: DOR, akor: [0, 0, 3, 0], v: AGIR, bas: '0..0-.3.0..0-.4.0..0-.6.5-4.3.2.', nota: '..7...9...7...4...7...10..9...7.', asit: '0..0..3.0..0..4.0..0..6.5.4.3.2.', kes: 1100, ortam: 'dalga', ton: .6 },
    { bpm: 112, kok: 38, mod: MIN, akor: [0, 5, 6, 4], v: KIRIK, bas: '0-.0-.0.5-.5-.5.6-.6-.6.4-.4-.4.', nota: '7...9...11......9...7...4.......', asit: '0.7.0.5.0.7.9.7.0.7.0.5.4.5.7.9.', kes: 1400, ortam: 'dalga', ton: .7 },
    { bpm: 118, kok: 33, mod: DOR, akor: [0, 3, 5, 6], v: DUZ, bas: '0-.0-.0-..0-.0..0-.0-.0-..4-.6..', nota: '7.9.11.14.11.9.7.9.7.9.11.14.16.14.11.9.', asit: '0.0.7.0.0.5.0.7.0.0.9.0.7.5.3.5.', kes: 1300, ortam: 'dalga', ton: .8 },
    { bpm: 70, kok: 34, mod: LID, akor: [0, 5, 1, 4], v: KALP, bas: '0-------....4---1-------........', nota: '9.11.14...11.9...7.9.11...14.16...', asit: 0, kes: 700, ortam: 'atolye', ton: .6 },
    { bpm: 88, kok: 40, mod: LID, akor: [0, 1, 0, 5], v: SAAT, bas: '0-------0---4---1-------5---4---', nota: '7.11.14.11.16.14.11.9.7.11.14.18.16.14.11.9.', asit: 0, kes: 1700, ortam: 'uzay', ton: .9 },
    { bpm: 98, kok: 31, mod: FRI, akor: [0, 0, 3, 1], v: { k: 'x.....x.x...x...x.....x.x..x..o.', s: '........x..o............x..o..xo', h: 'x..xx..xx..xx.x.x..xx..xx..xx.xx' }, bas: '0---..0-1-..0-..0---..0-3-..1-..', nota: '7.....8.....7.......10......8...', asit: '0..0..1..0..3.0.0..0..1..0..7.5.', kes: 850, ortam: 'dalga', ton: .4 },
    { bpm: 80, kok: 41, mod: MAJ, akor: [0, 3, 5, 4], v: AGIR, bas: '0-----..0-.4-...3-----..4-.2-...', nota: '7...9...11..9...7...4...7..9....', asit: 0, kes: 1600, ortam: 'orman', ton: .7 },
    { bpm: 102, kok: 38, mod: LID, akor: [0, 1, 4, 1], v: KIRIK, bas: '0-.0..0-..4-....1-.1..1-..4-.2-.', nota: '7.9.11..14..11..9.11.9..7...4...', asit: '0...4...7...4...1...5...8...5...', kes: 1700, ortam: 'orman', ton: .8 },
    { bpm: 92, kok: 36, mod: DOR, akor: [0, 0, 3, 4], v: { k: 'x...o.x...x.....x...o.x...x..o..', s: '....x..o....x.......x..o....x.o.', h: 'x.xox.xox.xox.xox.xox.xox.xox.xo' }, bas: '0.0-..3.4-..0...0.0-..3.6-5-4-3-', nota: '4...7...9.7.....4...7...11..9...', asit: '0..0..4.0..0..7.0..0..4.3..2..1.', kes: 1300, ortam: 'orman', ton: .6 },
    { bpm: 76, kok: 41, mod: MAJ, akor: [0, 5, 3, 4], v: KALP, bas: '0-------..4-0---5-------..3-4---', nota: '7.....9.....11......9.......7...', asit: '0..0..4.0..0..5.0..0..4.7..5..4.', kes: 1100, ortam: 'orman', ton: .5 },
    { bpm: 94, kok: 40, mod: LID, akor: [0, 4, 1, 5], v: { k: 'x..o..x...x.....x..o..x...x..o..', s: '....x.......x.o.....x.......x..o', h: '..xo..x...xo..x...xo..x...xo..xx' }, bas: '0-..0-4-..0-....1-..1-5-..4-2-..', nota: '11..9.7..4..7...11..14..9..7....', asit: 0, kes: 1900, ortam: 'ruzgar', ton: .95 },
    { bpm: 82, kok: 38, mod: DOR, akor: [0, 3, 0, 5], v: AGIR, bas: '0-----..0-3-....4-----..3-..1-..', nota: '7.....11....9.......7...4...9...', asit: '0......4....3...0......7....5...', kes: 1200, ortam: 'dalga', ton: .75 },
    { bpm: 128, kok: 38, mod: MIN, akor: [0, 5, 3, 6], v: KIRIK, bas: '0-0.0-..0-.00-..5-5.5-..6-.66-..', nota: '7.9.11..14..11..9.11.7..9...4...', asit: '0.7.0.9.0.7.11.7.0.7.0.9.14.11.9.7.', kes: 1800, ortam: 'ruzgar', ton: .8 },
    // Buz Kıran: ağır makine vuruşu, donuk metal
    { bpm: 100, kok: 36, mod: MIN, akor: [0, 0, 5, 3], v: { k: 'x...x...x..xx...x...x...x..x..x.', s: '....x..x....x.......x..x....x.x.', h: 'x.xxx.x.x.xxx.xxx.xxx.x.x.xxx.xx' }, bas: '0-0-..0-0-1.0-..0-0-..3-1-..0-..', nota: '7.....9...11....7.....14..11..9.', asit: '0..0.7..0..3.0..0..0.9..0..7.11.', kes: 1500, ortam: 'atolye', ton: .85 }
  ];
  // "7.9.11.9." gibi iki haneli dereceleri de tek adım sayar
  const coz = (s) => { const r = []; if (!s) return r; const iki = /\d\d/.test(s) && s.length > 32; for (const m of iki ? s.matchAll(/\d+|\.\.?/g) : s.matchAll(/./g)) r.push(m[0]); while (r.length % 16) r.push('.'); return r; };
  function kur(ac, cikis) {
    const G = (v, h) => { const g = ac.createGain(); g.gain.value = v; if (h) g.connect(h); return g; }, S = (t, f, q, h) => { const b = ac.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; if (h) b.connect(h); return b; };
    const son = G(0, cikis), sik = ac.createDynamicsCompressor(); sik.threshold.value = -11; sik.ratio.value = 3; sik.attack.value = .008; sik.release.value = .2; sik.connect(son); const perde = S('lowpass', 18000, .5, sik), ana = G(.8, perde);
    const kiv = (k) => { const w = ac.createWaveShaper(), c = new Float32Array(513); for (let i = 0; i < 513; i++) { const x = i / 256 - 1; c[i] = Math.tanh(x * k) / Math.tanh(k); } w.curve = c; w.oversample = '2x'; return w; };
    const gur = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); { const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    // yankı: noktalı sekizlik, her tekrarda koyulaşır; oda: üretilmiş dürtü yanıtı
    const yan = ac.createDelay(1.5), yf = S('lowpass', 1700, .4), yg = G(.46), yo = G(.55, ana); yan.connect(yf); yf.connect(yg); yg.connect(yan); yf.connect(yo);
    const oda = ac.createConvolver(); { const n = ac.sampleRate * 2.8 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * (.5 - .4 * i / n); d[i] = y * Math.pow(1 - i / n, 2.6); } } oda.buffer = b; } oda.connect(G(.5, ana));
    const dv = kiv(2.4); dv.connect(G(.62, ana)); const bv = kiv(1.8); bv.connect(G(.7, ana)); const dg = G(1); dg.connect(ana); dg.connect(oda);
    const K = { ortam: G(0, ana), ped: G(0, dg), bas: G(0, bv), davul: G(0, dv), zil: G(0, ana), nota: G(0, ana), asit: G(0, ana), citir: G(0, ana) }; const nY = G(.5, yan), nO = G(.5, oda); K.nota.connect(nY); K.nota.connect(nO); const aY = G(.3, yan); K.asit.connect(aY); const dO = G(.1, oda); K.davul.connect(dO);
    // sürekli sesler: rüzgâr, iki dalga, plak çıtırtısı
    const dongu = (buf, h, r = 1) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = r; s.connect(h); s.start(); return s; }, lfo = (f, d, p) => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(G(d, p)); o.start(); };
    const ru = G(0, K.ortam), rf = S('bandpass', 340, .8, ru); dongu(gur, rf); lfo(.07, 150, rf.frequency); lfo(.11, .1, ru.gain); const rt = G(0, K.ortam), rtf = S('bandpass', 620, 14, rt); dongu(gur, rtf, .8); lfo(.05, 170, rtf.frequency);
    const da = [[.085, 520, .9], [.061, 1500, 1.13]].map(([f, k, r]) => { const g = G(0, K.ortam), q = S('lowpass', k, .3, g); dongu(gur, q, r); lfo(f, k * .55, q.frequency); return { g, f }; }), dl = da.map(({ g, f }) => { const m = G(.5, g.gain); lfo(f, .5, m.gain); const c = ac.createConstantSource ? ac.createConstantSource() : null; if (c) { c.offset.value = 0; c.connect(m); c.start(); return c.offset; } return g.gain; });
    { const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let k = 0; k < 95; k++) { const i = Math.random() * (n - 60) | 0, v = (.15 + .85 * Math.pow(Math.random(), 4)) * (Math.random() > .5 ? 1 : -1); for (let j = 0; j < 40; j++) d[i + j] += v * Math.exp(-j / 6); } dongu(b, S('highpass', 1200, .3, K.citir)); }
    // çalgılar
    const zarf = (g, t, a, v, s) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + s); }, osc = (ty, f, t, s, h) => { const o = ac.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f, t); o.connect(h); o.start(t); o.stop(t + s); return o; }, hisir = (t, s, h) => { const b = ac.createBufferSource(); b.buffer = gur; b.connect(h); b.start(t, Math.random() * 1.5, s); };
    const C = {
      kick(t, v) { const g = G(0, K.davul); zarf(g, t, .004, .95 * v, .34); const o = osc('sine', 150, t, .4, g); o.frequency.exponentialRampToValueAtTime(44, t + .11); const c = G(0, K.davul); zarf(c, t, .001, .25 * v, .02); hisir(t, .03, c); if (gg > .55) { dg.gain.cancelScheduledValues(t); dg.gain.setTargetAtTime(1 - .55 * v, t, .012); dg.gain.setTargetAtTime(1, t + .09, .11); } },
      snare(t, v, sert) { const g = G(0, K.davul), q = S('bandpass', sert ? 2100 : 1250, .55, g); zarf(g, t, .002, (sert ? 1.5 : 1.15) * v, sert ? .17 : .24); hisir(t, .3, q); const b = G(0, K.davul); zarf(b, t, .002, .4 * v, .11); osc('triangle', 205, t, .14, b).frequency.exponentialRampToValueAtTime(150, t + .1); if (!sert && v > .5) { const y = G(.16, yan); g.connect(y); } },
      hat(t, v, ac2) { const g = G(0, K.zil), q = S('highpass', 7200, .6, g); zarf(g, t, .001, (.34 + .3 * gg) * v, ac2 ? .2 : .055); hisir(t, .2, q); },
      bas(t, m, s, kay) { const g = G(0), q = S('lowpass', 190 + 520 * gg, 2.5, g); g.connect(K.bas); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.8, t + .014); g.gain.setTargetAtTime(.0001, t + s * .82, .05); for (const [ty, k, v] of [['sine', 1, .8], ['triangle', 1.003, .4], ['sawtooth', 1.997, .2 + .22 * gg]]) { const w = G(v, q), o = osc(ty, F(m) * k, t, s + .35, w); if (kay) { o.frequency.setValueAtTime(F(kay) * k, t); o.frequency.exponentialRampToValueAtTime(F(m) * k, t + .07); } } },
      asit(t, m, s, vu) { const g = G(0, K.asit), q = S('lowpass', 300, 13, g), f = 260 + 2300 * gg * (vu ? 1 : .5) * (.6 + .4 * Math.sin(n * .043)); zarf(g, t, .004, vu ? .46 : .3, s * 1.5); q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(210, t + s * 1.4); osc('sawtooth', F(m), t, s * 1.7, q); },
      nota(t, m, v) { const g = G(0, K.nota); zarf(g, t, .006, (.2 + .1 * gg) * v, 1.1); const o = osc('sine', F(m), t, 1.2, g), d = G(0); zarf(d, t, .002, F(m) * 1.3 * P.ton, .3); osc('sine', F(m) * 2.001, t, 1.2, d); d.connect(o.frequency); },
      ped(t, ms, s) { const g = G(0, K.ped), q = S('lowpass', P.kes * .5, .9, g); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.12, t + s * .35); g.gain.linearRampToValueAtTime(.0001, t + s * 1.2); q.frequency.linearRampToValueAtTime(P.kes * (.7 + gg * 1.3), t + s * .6); q.frequency.linearRampToValueAtTime(P.kes * .45, t + s * 1.2); for (const m of ms) for (const c of [-7, 6]) { const o = osc('sawtooth', F(m), t, s * 1.25, q); o.detune.value = c + (m % 3); } },
      yuksel(t, s, h = K.ped) { const g = G(0, h), q = S('bandpass', 300, 1.4, g); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34, t + s); g.gain.linearRampToValueAtTime(.0001, t + s + .06); q.frequency.setValueAtTime(260, t); q.frequency.exponentialRampToValueAtTime(5200, t + s); const b = ac.createBufferSource(); b.buffer = gur; b.loop = true; b.connect(q); b.start(t); b.stop(t + s + .1); }
    };
    let P = PARCA[0], pi = -1, n = 0, nt = 0, gg = .2, hed = .2, kapali = 1, bitti = 0, acik = 1, dizi = {}, onceki = 0, deniz = 0, sonG = 0, sus = 0, yalin = 0;
    const der = (d, o = 0) => { const L = P.mod.length, k = d + (bitti ? 0 : 0); return P.kok + o * 12 + P.mod[((k % L) + L) % L] + 12 * Math.floor(k / L); };
    function cal(k, t) { // tek adım
      const a = k % 32, olcu = Math.floor(k / 16), blok = Math.floor(olcu / 8), son8 = olcu % 8 === 7, v = P.v, d = 60 / P.bpm / 4, B = blok % 2, sert = P.bpm > 95;
      if (k % 16 === 0) { const c = P.akor[olcu % 4] + (B && olcu % 4 === 3 ? 1 : 0), ms = [der(c, 2), der(c + 2, 2), der(c + 4, 2), der(c + 6, 1)]; C.ped(t, bitti ? [P.kok + 24, P.kok + 28, P.kok + 31, P.kok + 35] : ms, d * 16); }
      if (bitti) { if (a % 4 === 0) C.nota(t, P.kok + 36 + [0, 4, 7, 11, 14, 11, 7, 4][(a / 4) % 8], .8); if (a % 16 === 0) C.bas(t, P.kok, d * 12); return; }
      const dol = son8 && a % 16 > 11 && gg > .5; if (son8 && a % 16 === 0 && gg > .55) C.yuksel(t, d * 16);
      const vur = (s) => (s[a] === 'x' ? 1 : s[a] === 'o' ? .38 : 0); if (gg > .22 || sus === 0) { const q = vur(v.k); if (q && !dol) C.kick(t, q); const w = vur(v.s); if (w && gg > .3) C.snare(t, w, sert); if (dol) C.snare(t, .3 + .18 * (a % 4), sert); const h = vur(v.h); if (h) C.hat(t, h * (.7 + .5 * zar(k, 2)), a % 8 === 6 && B); if (gg > .7 && !h && zar(k, 5) > .72) C.hat(t, .35); }
      const b = dizi.bas[a % dizi.bas.length]; if (/\d/.test(b)) { let u = 1; while (dizi.bas[(a + u) % dizi.bas.length] === '-') u++; const m = der(+b + (P.akor[olcu % 4] && !/[1-9]/.test(b) ? 0 : 0)); C.bas(t, m < 31 ? m + 12 : m, d * u * .95, onceki && zar(k, 7) > .6 ? onceki : 0); onceki = m < 31 ? m + 12 : m; }
      const e = dizi.nota.length ? dizi.nota[k % dizi.nota.length] : '.'; if (/\d/.test(e) && zar(k, blok) > .18 + (B ? .1 : 0)) C.nota(t, der(+e, 2) + (B && zar(k, 3) > .85 ? 12 : 0), .6 + .4 * zar(k, 4));
      const s = dizi.asit.length ? dizi.asit[a % dizi.asit.length] : '.'; if (/\d/.test(s) && gg > .5) C.asit(t, der(+s, 1) + (zar(a, blok + 9) > .8 ? 12 : 0), d, zar(a, blok) > .6);
    }
    function karis(t, h = .35) { // katmanların yüksekliği
      const x = gg, o = { ortam: kapali ? .8 : 1, ped: .6 + .5 * kis(x, .1, .5), bas: bitti ? .28 : (.4 - .06 * x) * kis(x, .12, .34), davul: bitti ? 0 : .62 * kis(x, .24, .5) + .26 * kis(x, .55, .9), zil: bitti ? 0 : 1.35 * kis(x, .36, .65), nota: .75 - .3 * kis(x, .6, 1), asit: bitti ? 0 : 1.7 * kis(x, .52, .85), citir: P.bpm < 95 ? .09 : .03 }; for (const k in o) K[k].gain.setTargetAtTime(yalin && k !== 'ortam' ? 0 : o[k], t, h);
      perde.frequency.setTargetAtTime(kapali ? 620 : 2600 + 15000 * kis(x, .1, .55), t, .4); const z = P.ortam; ru.gain.setTargetAtTime({ orman: .2, ruzgar: .34, dalga: .12, atolye: .05, uzay: .02 }[z], t, 1); rt.gain.setTargetAtTime({ orman: .16, ruzgar: .5, dalga: .1, atolye: .3, uzay: .5 }[z] * (.4 + x), t, 1); dl.forEach((p, i) => p.setTargetAtTime(z === 'dalga' ? [.75, .22][i] * (1 + deniz * 1.4) : 0, t, .8));
    }
    return {
      PARCA, get g() { return gg; }, get i() { return pi; },
      sec(i) { if (i === pi) return; const t = ac.currentTime; pi = i; P = PARCA[i] || PARCA[0]; dizi = { bas: coz(P.bas), nota: coz(P.nota), asit: coz(P.asit) }; bitti = 0; n = 0; onceki = 0; ana.gain.cancelScheduledValues(t); ana.gain.setTargetAtTime(.02, t, .12); ana.gain.setTargetAtTime(.8, t + .6, .5); nt = t + .6; yan.delayTime.setTargetAtTime(60 / P.bpm * .75, t + .4, .02); },
      // g: 0 sakin, 1 doruk. kapali: menüdeyken boğuk. bitti: bölüm kazanıldı. su: deniz hareket ediyor
      durum(o) { hed = o.g; kapali = o.kapali; deniz = o.su || 0; if (o.bitti && !bitti) { bitti = 1; n = 0; nt = Math.max(nt, ac.currentTime + .05); } else if (!o.bitti) bitti = 0; },
      ses(v, m = 1) { acik = v; yalin = !m; son.gain.setTargetAtTime(v ? .5 : 0, ac.currentTime, .15); },
      ilerle(simdi = ac.currentTime, dt = .1) { gg += (hed - gg) * Math.min(1, dt * (hed > gg ? 1.1 : .35)); if (simdi - sonG > .09) { sonG = simdi; karis(simdi); } if (nt < simdi - .4) nt = simdi + .05; if (!acik || yalin || pi < 0) { nt = Math.max(nt, simdi); return; } const d = 60 / P.bpm / 4; while (nt < simdi + .2) { cal(n, nt + (n % 2 ? d * (P.bpm < 95 ? .16 : .05) : 0)); n++; nt += d; } }
    };
  }
  return { kur, PARCA };
})();
