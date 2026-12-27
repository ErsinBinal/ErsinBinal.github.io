// Tik ile Işıl: Önceki Günler. Oyun başlamadan yıllar öncesini anlatan iki bonus bölüm.
// Son Vardiya: Tik ile Tak. İkisi de ağırdır, uçan yoktur. İlk Işık: Işıl ile mavi kayık, sonra fener.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./tik-isil-mantik.js'), require('./tik-isil-bolumler.js'));
const BASAMAK = 10;
BOLUM.push({
  ad: 'Son Vardiya', bonus: 1, tak: 1, evre: 0, gok: 'ikindi', once: 'vardiya', adlar: { tik: 'Tik', isil: 'Tak' }, menu: 'Tik neden uyuyordu?',
  ozet: 'İki plakaya aynı anda basın.', ipucu: '',
  asama: ['İki plakaya aynı anda basın. Biriniz bir yanda dursun, öteki öbür yanda.', 'Biriniz plakada dursun, asansör ötekini yukarı kaldırır. Yukarıdaki kolu çeken, aşağıdakine merdiven indirir.', 'Matkabın başına geçin, ikiniz de çubuğa asılın.', 'Yer güm güm atıyor. İkiniz de matkabı bırakın.', 'Yer çöküyor, koşun! Çıkrığa varana kadar durmayın.', 'Tik çıkrığı çevirsin, Tak basamakları çıksın. Çevirmeyi bırakırsan son basamak geri iner.', '', 'Rıhtıma yürü.'],
  giris: 'O zamanlar iki kişiydiler. Bir Tik vardı, bir de Tak. Zil çalınca aynı anda kalkar, aynı anda yürürlerdi. “Bugün de mi kazıyoruz?” dedi Tak. “Bugün de,” dedi Tik. Levhaları yeniydi daha, pırıl pırıldı.',
  son: 'Tik sırtını direğe yasladı. “Biraz oturayım,” dedi, “gemi gelince kalkarım.” Ekranı kısıldı. Göğün en tepesinde bir lamba yandı, ama Tik onu göremedi. Uyumuştu.', sonBas: 'Biraz oturayım',
  parca: [
    { x: 0, z: 21, m: ['..,.....,..', '.P.......R.', '....#.#....', '...T...Y...', '.,.......,.', ' ......... '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, P: { t: 'plaka', s: 'p1' }, R: { t: 'plaka', s: 'p2' } } },
    { x: 4, z: 19, y: -3, m: ['===', '==='], kay: { s: 'g1', y: 3, sure: 1, gizli: 1 } },
    { x: 1, z: 12, m: ['.......', '..,....', '.....Q.', '.......', '.,.....', '....C.,', '.......'], n: { Q: { t: 'plaka', s: 'p3' }, C: { t: 'kayit' } } },
    { id: 'lif', x: 2, z: 10, m: ['==', '=='], kay: { s: 'p3', y: 1.4, sure: 1.4 } },
    { x: 1, z: 6, y: 1.4, m: ['.....,.', '...K...', '.,.....', '.......'], n: { K: { t: 'kol', s: 'k1' } } },
    { x: 8, z: 7, y: -3, m: ['ee', 'dd', '11', 'cc', 'bb', 'aa'], kay: { s: 'g2', y: 3, sure: .9, gizli: 1 } },
    { id: 'tezgah', x: 0, z: -2, y: 1.4, m: ['.........', '.,.......', '...###...', '...###...', '...###...', '........,', '..,.C....', '.........'], n: { C: { t: 'kayit' } } },
    { x: 2, z: -3, y: 1.4, m: ['#####'], kay: { s: 'g3', y: -1.7, sure: .5, kapi: 1 } },
    ...[0, 1, 2, 3].map((k) => ({ id: 'plk' + k, x: 2, z: (k ? -3 : -2) - 3 * (k + 1) + (k ? 1 : 0), y: 1.4, m: k ? ['.....', '..,..', '.....'] : ['.,...', '.....'], kay: { s: 'c' + k, y: -20, sure: 1.7, dus: 1 } })),
    { id: 'cikrik', x: 0, z: -20, y: 1.4, m: ['.........', '..,......', '.......,.', '.C.......', '....C....', '.........'].map((r, i) => (i === 3 ? '.........' : r)), n: { C: { t: 'kayit' } } },
    ...[...Array(BASAMAK)].map((_, k) => ({ id: 'bs' + k, x: 3, z: -22 - 2 * k, y: 1.7 + .3 * k - 2, m: ['===', '==='], kay: { s: 'm' + k, y: 2, sure: .5, gizli: 1 } })),
    { id: 'tepe', x: 2, z: -22 - 2 * BASAMAK - 1, y: 1.7 + .3 * BASAMAK, m: ['.....', '.,...', '.....'] },
    { id: 'yol', x: 9, z: -18, y: -1.6, m: ['====================', '====================', '===================='], kay: { s: 'g4', y: 3, sure: 1.6, gizli: 1 } }
  ]
}, {
  ad: 'İlk Işık', bonus: 1, evre: 0, karanlik: 1, gok: 'gece', once: 'isik', adlar: { tik: 'Kayık', isil: 'Işıl' }, menu: 'Fener neden söndü?',
  ozet: 'Kayık ışığın peşinden gelir. Işıl kayalara yol göstersin, kayıktan uzaklaşmasın.', ipucu: '', su: { y: -.35, v: 1 },
  asama: ['Kayaların arasındaki geçitleri bulun, kayığı fenere götürün. Kayık çarpa çarpa gidemez. Işıl kayığa yakınken güçlenir.', 'Tekneler ışığın düştüğü yere gelir. Huzmeyi önlerine tutup kayaların arasından limana çekin. Mavi kayık da yakınındaki tekneyi peşine takar.', 'Mavi kayık fırtınada kaldı! Işığı üstünden ayırma, karanlıkta geri sürüklenir. Eylem tuşu ışığı kısa süre büyütür.', ''],
  giris: 'Ay’ın lambası ilk kez yandığında içinden bir kıvılcım fırladı. “Bakıp geleceğim!” dedi. Baktı, ama geri gelemedi. Çünkü düşmek kolaydı, çıkmak zordu. Aşağıda kapkara bir deniz, denizde küçük mavi bir kayık vardı.',
  son: 'Mavi kayık iskeleye değdiği anda ışık bitti. Pat. Işıl karanlığa düşerken aşağı baktı: bütün tekneler oradaydı, hiçbiri eksik değildi. “Tamam o zaman,” dedi.', sonBas: 'Hiçbiri eksik değil',
  parca: [
    { id: 'yok', x: -2, z: 30, y: -30, m: ['T.Y'], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
    { id: 'ada', x: -6, z: -56, m: ['  .,....,.   ', ' ..........  ', '...,......,..', '.............', '..,.......,..', '.............', ' ....===.... ', '     ===     ', '     ===     '] },
    { id: 'kule', x: -2, z: -54, y: 4.9, kalin: 7, m: ['.....', '.....', '.....', '.....', '.....'], govde: 1 }
  ]
});
const BONUS = [BOLUM.length - 2, BOLUM.length - 1];
// Denizdeki kayalar: sıra sıra dizilir, her sırada bir geçit vardır
const GECIT = [[-6, 0], [-12.5, 4.5], [-19, -3], [-25.5, 3], [-32, -4.5], [-38.5, .5]], KAYALAR = GECIT.flatMap(([z, g], k) => { const L = []; for (let i = -8; i < 9; i++) { const x = i * 2.1 + .5 * Math.sin(i * 7 + k), e = z + .8 * Math.sin(i * 3.3 + k * 2); if (Math.abs(x - g) > 2.9) L.push([x, e, 1 + .3 * Math.sin(i * 5 + k * 3)]); } return L; });
const LIMAN = { x: 0, z: -45.6 };
Object.assign(Oyun.prototype, {
  onceKur() {
    const v = this.B.once === 'vardiya'; this.onc = v ? { hal: 'plaka', t: 0, g: 0, d: 0, m: 0, tik: 0, isil: 0, hv: 1, pil: 5 } : { hal: 'dus', t: 0, bx: 0, bz: -30, par: 0, can: 5, kar: 0, su: 0, tek: [[-9, -13.5, 0], [7, -15, 0], [-1, -8.5, 0]].map(([x, z]) => ({ x, z, vx: 0, vz: 0, ev: 0 })) };
    if (!v) { this.den = 1; const p = this.par[0], T = this.tik, I = this.isil; Object.assign(T, { x: 0, z: 1, y: 0 }); Object.assign(I, { x: 1.4, z: 1.2, y: 14 }); this.kr = { x: 0, z: 1 }; this.bagla(T, p); this.bagla(I, p); }
  },
  onceHal(h) { const O = this.onc; O.hal = h; O.t = 0; O.tik = O.isil = 0; this.taze = this.t; this.emit('once', { h, x: this.tik.x, y: this.tik.y, z: this.tik.z }); },
  onceAsama() { const h = this.onc.hal; return this.den ? ({ dus: 0, yol: 0, cikis: 1, fener: 1, haber: 2, firtina: 2 }[h] ?? 3) : { plaka: 0, asansor: 1, matkap: 2, duydu: 3, birak: 3, deprem: 4, cikrik: 5, veda: 6, yuru: 7, otur: 6 }[h]; },
  onceSig(s) { const O = this.onc; if (this.den) return; for (let k = 1; k < 5; k++) s['g' + k] = O.g >= k; for (let k = 0; k < BASAMAK; k++) s['m' + k] = O.m >= k + 1; for (let k = 0; k < 4; k++) s['c' + k] = O.hal === 'deprem' ? O.t > 3.5 + 1.15 * k : ['cikrik', 'veda', 'yuru', 'otur'].includes(O.hal); },
  matkapta(o) { return o.z < 4.2 && o.z > -2.6 && o.x > .6 && o.x < 7.4 && Math.abs(o.y - 1.4) < .5; },
  cikrikta(o) { return Math.hypot(o.x - 7, o.z + 17.5) < 1.5; },
  onceAd(k) { const O = this.onc, o = this[k]; if (this.den) return k === 'isil' ? (O.hal === 'firtina' ? 'Parla' : '') : ''; if (['matkap', 'birak'].includes(O.hal) && this.matkapta(o)) return O.hal === 'birak' ? (O[k] ? '' : 'Bırak') : 'Asıl'; if (O.hal === 'cikrik' && k === 'tik' && this.cikrikta(o)) return 'Çevir'; return this.nes.some((n) => n.t === 'kol' && uz(this.yer(n), o) < 1.35 && Math.abs(n.p.y - o.y) < .6) ? 'Çek' : ''; },
  onceEylem(o) { // iki karakterin eylem tuşu
    const O = this.onc, k = o.ad, ev = !this.misafir; if (this.den) { if (k === 'isil' && O.hal === 'firtina' && O.par < -1.4) { if (ev) O.par = 1.5; this.emit('huzme', { x: O.bx, y: 0, z: O.bz }); } return true; }
    if (O.hal === 'matkap' && this.matkapta(o)) { if (this.t - (o.asT || -9) < .22) return true; o.asT = this.t; this.emit('asil', { x: 4, y: 1.4, z: 1, k }); if (ev) { O[k] = 1.2; O.d += O.tik > 0 && O.isil > 0 ? .05 : .015; if (O.d >= 1) this.onceHal('duydu'); } return true; }
    if (O.hal === 'birak' && this.matkapta(o)) { if (!O[k]) { this.emit('biraktim', { x: o.x, y: o.y, z: o.z, k }); if (ev) { O[k] = 1; if (O.tik && O.isil) { O.g = 3; this.onceHal('deprem'); } } } return true; }
    if (O.hal === 'cikrik' && k === 'tik' && this.cikrikta(o)) { if (this.t - (o.asT || -9) < .16) return true; o.asT = this.t; this.emit('cevirdi', { x: 7, y: 1.4, z: -17.5 }); if (ev && O.m < BASAMAK) { const n = Math.floor(O.m); O.m = Math.min(BASAMAK, O.m + (O.m < this.takBas() + 3 ? .3 : 0)); O.pil = Math.max(1, 5 - Math.floor(O.m / BASAMAK * 4.2)); if (Math.floor(O.m) > n) this.emit('basamak', { x: 4, y: 1.7 + .3 * n, z: -21.5 - 2 * n, n }); } return true; }
    if (k === 'isil') { const u = this.nes.find((n) => n.t === 'kol' && uz(this.yer(n), o) < 1.35 && Math.abs(n.p.y - o.y) < .6); if (u) { u.cek = true; this.emit('kol', this.yer(u)); } return true; } return false;
  },
  takBas() { const p = this.isil.p.id || ''; return p.startsWith('bs') ? +p.slice(2) + 1 : p === 'tepe' ? BASAMAK : 0; },
  onceAdim(gt, gi) {
    const O = this.onc, T = this.tik, I = this.isil, ev = !this.misafir; O.t += DT; if (this.den) { this.denizAdim(gt, gi); return; } const s = this.sig;
    I.en = 1; if (O.hal === 'matkap') { O.tik = Math.max(0, O.tik - DT); O.isil = Math.max(0, O.isil - DT); }
    if (!ev) return;
    if (O.hal === 'plaka') { if (s.p1 && s.p2) { O.g = 1; this.onceHal('asansor'); } }
    else if (O.hal === 'asansor') { if (s.k1 && O.g < 2) { O.g = 2; this.emit('once', { h: 'merdiven', x: 9, y: 0, z: 10 }); } const p = this.par.find((q) => q.id === 'tezgah'); if (T.p === p && I.p === p) { this.kayit = { p, lx: 0, lz: 1.5 }; this.onceHal('matkap'); } }
    else if (O.hal === 'duydu') { if (O.t > 6.5) this.onceHal('birak'); }
    else if (O.hal === 'deprem') { const D = this.par.find((q) => q.id === 'tezgah'), C = this.par.find((q) => q.id === 'cikrik'); if (O.t > 8 && T.p === C && I.p !== C && !I.uzak) this.donIsil(); if (T.p === C && I.p === C && T.z < -15.5) { this.kayit = { p: C, lx: 0, lz: 0 }; this.onceHal('cikrik'); } else if (O.t > 5 && T.p === D) { O.t = 0; if (I.p !== D && !I.uzak) this.donIsil(); this.emit('once', { h: 'yine', x: T.x, y: T.y, z: T.z }); } }
    else if (O.hal === 'cikrik') { const b = this.takBas(); if (O.m < BASAMAK) O.m = Math.max(b, O.m - .16 * DT); if (b === BASAMAK) { O.pil = 1; this.onceHal('veda'); } }
    else if (O.hal === 'veda') { if (O.t > 11) { O.g = 4; O.m = 0; this.onceHal('yuru'); } else if (O.t > 5) O.m = Math.min(O.m, BASAMAK - (O.t - 5) * 2); }
    else if (O.hal === 'yuru') { O.hv = Math.max(.24, 1 - .76 * Math.max(0, T.x - 9) / 17); if (T.x > 26.4 && T.p.id === 'yol') this.onceHal('otur'); }
    else if (O.hal === 'otur') { O.hv = 0; if (O.t > 4 && !this.son) { this.son = 'kazandi'; this.emit('kazandi', { x: T.x, y: T.y, z: T.z }); } }
  },
  // Denizde yürüme: kayaya çarpan geri seker
  yuz(o, ax, az, v, tut = .05) {
    o.vx += (ax * v - o.vx) * tut; o.vz += (az * v - o.vz) * tut; o.x += o.vx * DT; o.z += o.vz * DT; let c = 0; for (const [x, z, r] of KAYALAR) { const a = o.x - x, b = o.z - z, l = Math.hypot(a, b) || .01, m = r + .75; if (l < m) { o.x = x + a / l * m; o.z = z + b / l * m; const h = o.vx * a / l + o.vz * b / l; if (h < 0) { o.vx -= 1.5 * h * a / l; o.vz -= 1.5 * h * b / l; c = Math.max(c, -h); } } }
    o.x = Math.max(-17, Math.min(17, o.x)); o.z = Math.min(6, o.z); if (Math.abs(o.x) < 7.4 && o.z < -46.4) o.z = -46.4; else o.z = Math.max(-47, o.z); return c;
  },
  denizAdim(gt, gi) {
    const O = this.onc, T = this.tik, I = this.isil, ev = !this.misafir, p = this.par[0], h = O.hal, u = (g) => { const x = g.x || 0, z = g.z || 0, l = Math.max(1, Math.hypot(x, z)); return [x / l, z / l]; }; if (O.par > -9) O.par -= DT;
    const yurT = (ax, az, v) => { if (T.uzak) return; const c = this.yuz(T, ax, az, v); if (Math.hypot(T.vx, T.vz) > .3) T.f += aci(Math.atan2(T.vx, -T.vz) - T.f) * .06; T.y = 0; if (c > 1.3 && T.inv <= 0) { T.inv = 1; O.su++; this.emit('kayaya', { x: T.x, y: 0, z: T.z }); if (O.su > 2 && h === 'yol') { O.su = 0; Object.assign(T, { x: this.kr.x, z: this.kr.z, vx: 0, vz: 0 }); this.emit('geldi', T); if (!I.uzak) { I.x = T.x + 1; I.z = T.z; } } } };
    const yurI = (g) => { if (I.uzak) return; const [x, z] = u(g); I.vx += (x * 4.4 - I.vx) * .2; I.vz += (z * 4.4 - I.vz) * .2; I.x += I.vx * DT; I.z += I.vz * DT; if (Math.hypot(x, z) > .15) I.f += aci(Math.atan2(x, -z) - I.f) * .2; I.y += (.35 - I.y) * .06; };
    if (h === 'dus') { I.en = 1; I.y = .35 + 13.6 * Math.max(0, 1 - O.t / 3) ** 1.6; I.x = 1.4 + 5 * Math.max(0, 1 - O.t / 3); if (O.t > 3.4 && ev) this.onceHal('yol'); }
    else if (h === 'yol') { const [x, z] = u(gt); yurT(x, z, 3.3); yurI(gi); const d = uz(T, I); if (!I.uzak) { I.en = d < 2.8 ? Math.min(1, I.en + DT * 1.6) : I.en - DT / 4.5; if (I.en <= 0) { this.emit('dondu', I); I.x = T.x + .6; I.z = T.z; I.en = 1; this.emit('geldi', I); } } for (const z2 of [-15.7, -28.7]) if (T.z < z2 && this.kr.z > z2 + .1) { this.kr = { x: T.x, z: z2 }; O.su = 0; this.emit('kayit', { x: T.x, y: 0, z: T.z }); } if (ev && uz(T, LIMAN) < 2) this.onceHal('cikis'); }
    else if (h === 'cikis') { if (!I.uzak) { const k = Math.min(1, O.t / 4), e = k * k * (3 - 2 * k); I.x += (0 - I.x) * .03; I.z += (-52 - I.z) * .03; I.y = .35 + 6.2 * e; I.en = 1; } if (!T.uzak) yurT(0, 0, 0); if (O.t > 5.2 && ev) { O.bx = 0; O.bz = -36; this.onceHal('fener'); } }
    else if (['fener', 'haber', 'firtina', 'pat'].includes(h)) {
      if (!I.uzak) { I.x = 0; I.z = -52; I.y = h === 'pat' ? 6.55 - Math.max(0, O.t - 1.4) ** 2 * .6 : 6.55; I.vx = I.vz = 0; I.en = h === 'pat' ? Math.max(.12, 1 - O.t) : 1; } const [x, z] = u(gi);
      if (h === 'fener' || h === 'firtina') { const s = 9.5 * DT; if (!I.uzak || ev) { O.bx = Math.max(-17, Math.min(17, O.bx + x * s)); O.bz = Math.max(-44.5, Math.min(4, O.bz + z * s)); } }
      if (h === 'fener') {
        const [a, b] = u(gt); yurT(a, b, 3.6); if (ev) { let n = 0; for (const [i, q] of O.tek.entries()) { if (q.ev) { n++; q.x += ([-6.2, 5.4, -3.4][i] - q.x) * .01; q.z += (-46.2 - q.z) * .01; continue; } if (O.t < i * 5) continue; const d = Math.hypot(O.bx - q.x, O.bz - q.z), e = uz(T, q); let hx = 0, hz = 0; if (d < 6.5 && d > .3) { hx = (O.bx - q.x) / d; hz = (O.bz - q.z) / d; } else if (e < 4.2 && e > 1.4) { hx = (T.x - q.x) / e; hz = (T.z - q.z) / e; } const c = this.yuz(q, hx, hz, 2.9, .04); if (c > 1.2) this.emit('kayaya', { x: q.x, y: 0, z: q.z, tek: 1 }); if (q.z < -42.6) { q.ev = 1; q.vx = q.vz = 0; O.kar++; this.emit('evde', { x: q.x, y: 0, z: q.z, n: O.kar }); } } if (n === O.tek.length && O.t > 3) this.onceHal('haber'); }
      } else if (h === 'haber') { if (!T.uzak) { if (O.t > 2.6 && !O.gec) { O.gec = 1; Object.assign(T, { x: -2, z: 0, vx: 0, vz: 0 }); } T.y = 0; } if (ev && O.t > 6) { O.bx = -2; O.bz = -4; this.onceHal('firtina'); } }
      else if (h === 'firtina') { // ışık kayığa yol verir; yol kısaldıkça huzme daralır
        const y = Math.max(0, Math.min(1, -T.z / 44)), R = this.huzmeR(), lit = Math.hypot(O.bx - T.x, O.bz - T.z) < R; O.can = Math.max(1, 5 - Math.floor(y * 4.4)); O.kr = lit ? 0 : (O.kr || 0) + DT; const [a, b] = u(gt); const rz = Math.sin(this.t * .9) * .5 + Math.sin(this.t * 2.3) * .3; if (lit) yurT(a + rz * .35, b, 2.9); else yurT(rz * .5, O.kr > 1.2 ? .5 : 0, 1.8);
        if (ev && T.z < -43.6 && Math.abs(T.x) < 4) { O.can = 0; this.onceHal('pat'); }
      } else { if (!T.uzak) yurT(0, 0, 0); if (ev && O.t > 5 && !this.son) { this.son = 'kazandi'; this.emit('kazandi', { x: 0, y: 0, z: -46 }); } }
    }
    this.bagla(T, p); this.bagla(I, p);
  },
  huzmeR() { const O = this.onc; return O.hal === 'firtina' ? 3.3 - 1.3 * Math.max(0, Math.min(1, -this.tik.z / 44)) + (O.par > 0 ? 1.5 : 0) : 3.2; },
  // Tek kişilik oyunda yönetilmeyen karakterin kendi işi
  onceEs(kim) {
    const O = this.onc, o = this[kim], T = this.tik, I = this.isil, g = (x, z, d = .15) => { const a = x - o.x, b = z - o.z, l = Math.hypot(a, b); return l < d ? { x: 0, z: 0 } : { x: a / l * Math.min(1, l * 2 + .2), z: b / l * Math.min(1, l * 2 + .2) }; };
    if (this.den) {
      if (O.hal === 'yol') { if (kim === 'isil') return g(T.x, T.z - 1.6, .4); return uz(T, I) > 1.5 ? g(I.x, I.z) : { x: 0, z: 0 }; }
      if (kim === 'tik') { if (O.hal === 'firtina') return g(O.bx, O.bz, .4); return { x: 0, z: 0 }; }
      if (O.hal === 'firtina') { const a = T.x - O.bx, b = T.z - 1.2 - O.bz, l = Math.hypot(a, b); return l < .3 ? { x: 0, z: 0 } : { x: a / l * Math.min(1, l), z: b / l * Math.min(1, l) }; } return { x: 0, z: 0 };
    }
    const D = kim === 'tik' ? I : T; if (O.hal === 'matkap' || O.hal === 'birak') { if (!this.matkapta(o)) return g(kim === 'tik' ? 2 : 6, 3.4); return { x: 0, z: 0, a: (O.hal === 'birak' ? D === T ? O.tik : O.isil : this.t - (D.asT || -9) < .8) ? 1 : 0 }; }
    if (O.hal === 'cikrik') { if (kim === 'tik') { if (!this.cikrikta(o)) return g(6.2, -17.5); return { x: 0, z: 0, a: 1, hizli: 1 }; } const b = this.takBas(), n = b >= BASAMAK ? null : this.par.find((q) => q.id === (b + 1 > BASAMAK - 1 && b >= BASAMAK - 0 ? 'tepe' : 'bs' + b)); if (b === BASAMAK) return { x: 0, z: 0 }; if (n && n.k > .9) return g(4, n.z); const son = this.par.find((q) => q.id === 'bs' + (BASAMAK - 1)); if (o.p === son) return g(4, this.par.find((q) => q.id === 'tepe').z); return b ? { x: 0, z: 0 } : g(4, -20); }
    if (['veda', 'yuru', 'otur', 'plaka', 'duydu'].includes(O.hal) && !(O.hal === 'plaka' && kim === 'isil')) return { x: 0, z: 0 };
    if (O.hal === 'plaka' || (O.hal === 'asansor' && (kim === 'tik' || O.g > 1 || Math.abs(o.y - D.y) < .4)) || O.hal === 'deprem') { if ((kim === 'tik' && O.hal !== 'deprem') || o.p.id === 'lif') return { x: 0, z: 0 }; const d = uz(o, D); if (this.bekle2 || (O.hal === 'plaka' && this.nes.some((n) => n.t === 'plaka' && uz(this.yer(n), o) < .6))) return { x: 0, z: 0 }; return d > 1.4 ? g(D.x, D.z) : { x: 0, z: 0 }; }
    return { x: 0, z: 0 };
  },
  onceYaz() { const r = (a) => (typeof a === 'number' ? Math.round(a * 1000) / 1000 : a), O = this.onc; return Object.fromEntries(Object.entries(O).map(([k, v]) => [k, k === 'tek' ? v.map((q) => [r(q.x), r(q.z), r(q.vx), r(q.vz), q.ev]) : r(v)])); },
  onceOku(a) {
    const O = this.onc, yeni = a.hal !== O.hal; for (const k in a) { if (k === 'tek') { a.tek.forEach((q, i) => { const w = O.tek[i]; w.x += (q[0] - w.x) * .3; w.z += (q[1] - w.z) * .3; [, , w.vx, w.vz] = q; if (q[4] && !w.ev) this.emit('evde', { x: w.x, y: 0, z: w.z, n: a.kar }); w.ev = q[4]; }); } else if ((k === 'bx' || k === 'bz') && !this.isil.uzak && Math.abs(a[k] - O[k]) < 4) O[k] += (a[k] - O[k]) * .1; else if (k === 'm' && Math.floor(a.m) > Math.floor(O.m)) { const q = Math.max(0, Math.floor(O.m)); if (a.m >= 1) this.emit('basamak', { x: 4, y: 1.7 + .3 * q, z: -21.5 - 2 * q, n: q }); O.m = a.m; } else if (k !== 'hal' && k !== 'gec' && !(k === 't' && !yeni && Math.abs(a.t - O.t) < .3)) O[k] = a[k]; }
    if (yeni) this.onceHal(a.hal); if (yeni) O.t = a.t;
  }
});
if (typeof module !== 'undefined') module.exports = { BONUS, KAYALAR, GECIT, LIMAN, BASAMAK };
