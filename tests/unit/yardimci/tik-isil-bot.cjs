// Bot iki karakteri de gerçek girdilerle oynatır.
const { Oyun, DT, uz } = require('../../../assets/js/tik-isil-mantik.js'); const { BOLUM } = require('../../../assets/js/tik-isil-bolumler.js');
// tek: tek kişilik oyundaki gibi, yönetilmeyen Işıl Tik'in peşinden gelir.
function kos(i, plan, log, tek) {
  const o = new Oyun(BOLUM[i]), rec = []; const a = { tik: 0, isil: 0 };
  const adim = (g = {}) => { if (tek && !g.isil && o.isil.ic === null) { const I = o.isil, t = o.tik, d = Math.hypot(t.x - I.x, t.z - I.z); if (d > 1.5) g = { ...g, isil: { x: (t.x - I.x) / d * Math.min(1, d - 1.2), z: (t.z - I.z) / d * Math.min(1, d - 1.2) } }; } const G = { tik: { x: 0, z: 0, ...g.tik, a: a.tik }, isil: { x: 0, z: 0, ...g.isil, a: a.isil } }; o.step(G); rec.push([G.tik.x, G.tik.z, G.tik.a, G.isil.x, G.isil.z, G.isil.a].map((v) => +v.toFixed(2))); if (log) for (const e of o.ev) if (!['ates', 'it'].includes(e.k)) log(o.t.toFixed(1), e.k, e.t || ''); o.ev = []; };
  const A = {
    o, adim,
    yol(kim, X, Z) { // yarım karelik ızgarada en kısa yol; Tik için basamak yüksekliği izlenir
      const k = o[kim], q = [{ x: Math.round(X * 2) / 2, z: Math.round(Z * 2) / 2 }], g = new Map(), K = (x, z) => x + ',' + z, S = { x: Math.round(k.x * 2) / 2, z: Math.round(k.z * 2) / 2 };
      const A2 = [{ ...S, y: k.y }]; g.set(K(S.x, S.z), null);
      for (let n = 0; n < A2.length && n < 6000; n++) { const c = A2[n]; if (Math.abs(c.x - q[0].x) < .1 && Math.abs(c.z - q[0].z) < .1) { const y = []; let e = c; while (e) { y.unshift(e); e = e.geri; } return y; }
        for (const [dx, dz] of [[.5, 0], [-.5, 0], [0, .5], [0, -.5]]) { const x = c.x + dx, z = c.z + dz; if (g.has(K(x, z))) continue; const m = o.sigar({ ad: kim, x: c.x, z: c.z, y: c.y }, x, z); if (!m || m.kutu) continue; g.set(K(x, z), 1); A2.push({ x, z, y: m.p ? m.h : c.y, geri: c }); } }
      return null; },
    git(kim, X, Z, sure = 15) { const T = o.t + sure; while (!o.son) { const k = o[kim]; if (Math.hypot(k.x - X, k.z - Z) < .16) return; const y = A.yol(kim, X, Z); if (o.t > T) throw Error(kim + ' gidemedi ' + X + ',' + Z + ' yer ' + k.x.toFixed(1) + ',' + k.z.toFixed(1) + ' y' + k.y.toFixed(2)); if (!y) { adim(); continue; } let n = y[Math.min(1, y.length - 1)]; if (y.length < 3) n = { x: X, z: Z }; const l = Math.hypot(n.x - k.x, n.z - k.z) || 1, v = Math.min(1, l * 3 + .25); adim({ [kim]: { x: (n.x - k.x) / l * v, z: (n.z - k.z) / l * v } }); } },
    yon(kim, x, z, s) { const T = o.t + s; while (o.t < T && !o.son) adim({ [kim]: { x, z } }); },
    bas(kim) { a[kim]++; adim(); }, bekle(s) { A.yon('tik', 0, 0, s); }, kadar(f, s = 8) { const T = o.t + s; while (!f(o) && !o.son) { if (o.t > T) throw Error('beklenen olmadı ' + f); adim(); } },
    gir(x, z) { A.git('isil', x, z); A.bas('isil'); if (o.isil.ic === null) throw Error('giremedi ' + x + ',' + z); }, cik() { if (o.isil.ic !== null) A.bas('isil'); },
    sur(p, X, Z, s = 15) { const T = o.t + s, q = () => [X + p.ox - p.x, Z + p.oz - p.z]; while (Math.hypot(...q()) > .04) { if (o.t > T) throw Error('sal gidemedi ' + p.x + ',' + p.z); const [x, z] = q(), l = Math.hypot(x, z); adim({ isil: l < .45 ? {} : { x: Math.abs(x) < .1 ? 0 : x / l, z: Math.abs(z) < .1 ? 0 : z / l } }); } },
    cevir(n, y = 1) { for (let i = 0; i < n; i++) { adim(); adim({ isil: { x: y, z: 0 } }); adim(); A.kadar((o) => o.par.every((p) => p.rot === p.hedef)); } }
  };
  plan(A, o); return { son: o.son, t: +o.t.toFixed(1), c: o.toplanan + '/' + o.toplam, rec };
}
const PLAN = [
  (A) => { A.gir(11, 10); A.bekle(1.2); A.git('tik', 3.5, 6); A.cik(); A.git('tik', 7, 5); A.git('isil', 1, 6); A.gir(1, 4); A.kadar((o) => o.par[4].k === 1); A.git('tik', 4, 0.6); A.cik(); A.git('isil', 6, 3.5); A.git('isil', 5, 1); },
  (A, o) => { const s = o.par[1]; A.git('tik', 8, 8); A.gir(7, 9); A.sur(s, 7, -2); A.yon('tik', .3, -1, .1); A.bas('tik'); A.kadar((o) => o.sig.k1 && o.par[3].k === 1); A.git('tik', 5, 0); A.git('tik', 2, 0); A.git('tik', 2, -1); while (o.yer(o.kutu[0]).x < 7.9) A.yon('tik', 1, 0, .1); A.sur(s, 9, -3); A.sur(s, 15.5, -3); A.sur(s, 16, 4); A.sur(s, 20, 4); while (o.yer(o.kutu[0]).x < 23.9) A.yon('tik', 1, 0, .1); A.kadar((o) => o.par[8].k === 1); A.git('tik', 28, 5); A.cik(); A.git('isil', 25, 3); A.git('isil', 28.6, 5); },
  (A, o) => { const ac = (kim, X, Z) => { for (let k = 0; k < 4 && !A.yol(kim, X, Z); k++) A.cevir(1, 1); };
    A.gir(3, 3); ac('tik', 3, 3); A.git('tik', 3, 3); A.cik(); A.gir(10, 3); ac('tik', 9.5, 3); if (!A.yol('tik', 10, 3)) { A.cik(); A.gir(3, 3); ac('tik', 9.5, 3); } A.git('tik', 9.5, 3.5); A.cik(); A.gir(10, 3); ac('tik', 15, 3); A.git('tik', 15, 3); A.bas('tik'); A.git('tik', 10.5, 3.5); A.cik();
    for (const [mil, X, Z, dur] of [[[10, 3], 10, 0, 1], [[10, -4], 10, -3], [[10, -4], 7, -4, 1], [[3, -4], 4, -3.5], [[3, -4], 3, -9]]) { if (!A.yol('tik', X, Z)) { A.gir(...mil); ac('tik', X, Z); A.cik(); } if (!dur) A.git('tik', X, Z); }
    A.git('tik', 3, -10.6); A.git('isil', 3, -9); A.git('isil', 3, -10.5); },
  (A, o) => { A.git('tik', 11, 9.1); A.bas('tik'); A.bas('tik'); A.bas('tik'); A.gir(3, 8); A.kadar((o) => o.par[1].k === 1); A.cik(); A.git('isil', 7, 7); A.git('tik', 7, 7); A.git('isil', 7, 5); A.git('tik', 6, 5); A.git('isil', 5, 3.5); A.bekle(1); A.git('tik', 3, 5); A.bas('tik'); A.bas('tik'); A.bas('tik'); A.git('isil', 4, 2.5); A.git('tik', 3, 2); A.bas('tik'); A.gir(13, 4); A.kadar((o) => o.par[2].k === 1); A.cik(); A.git('isil', 9, 2); A.git('tik', 12.4, 1); A.git('isil', 12, 1.5); },
  (A, o) => { A.git('tik', 5, 1); A.git('tik', 5, -2.6); A.gir(9, -3); A.kadar((o) => o.par[2].k === 1); A.git('tik', 5, -5.5); A.cik(); A.git('tik', 4, -5.5); A.yon('tik', -.3, -1, .12); A.bas('tik'); A.kadar((o) => o.par[5].k === 1); A.git('tik', -1, -5.5); A.git('isil', 0, -5); A.git('tik', -5, -4.4); A.git('tik', -4, -2.4); A.gir(-5, -2); A.sur(o.par[8], -6, 1); A.git('tik', -5, 5); A.git('tik', -1, 5); A.cik(); A.git('tik', 1, 5); A.git('isil', -1, 5); A.gir(2, 9); A.kadar((o) => o.par[10].k === 1); A.git('tik', 1, 0); A.cik(); A.git('isil', 1, 5); A.git('isil', 0, .8); }
];
module.exports = { kos, PLAN, BOLUM };
