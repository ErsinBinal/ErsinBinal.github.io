// Her bölümün sonunda kıvılcım yakalanabiliyor mu? İki karakter çıkışın yanına konur, parıltılar toplanmış sayılır.
const { IKI, ikiAl } = require('../../../assets/js/tik-isil-tur2.js'); const { Oyun, uz, DT } = globalThis;
const mor = (i, o0, a = { tik: 0, isil: 0 }, b = { tik: 0, isil: 0 }) => {
  const o = o0 || new Oyun(ikiAl(i)), bas = o.t; if (!o0) { if (i === 13) o.yt = { tik: 1, isil: 1 };
  if (o.kz) o.kz.h = 'son'; if (o.iki.p) o.iki.p.kor = 0; const Y = o.morYerler(); if (Y.L.length < 4) return 'YER AZ ' + Y.L.length; const q = Y.L[0];
  for (const k of [o.tik, o.isil]) { Object.assign(k, { x: q.x, z: q.z, y: q.y, zemin: q.y }); o.bagla(k, q.p); } o.toplanan = o.toplam; o.kayit = { p: q.p, lx: o.tik.lx, lz: o.tik.lz }; } const Y = o.morYerler(), c = Y.c;
  const n = {}; let tb = 0, son = 0; const yur = (k, x, z, d = .15) => { const l = Math.hypot(x - o[k].x, z - o[k].z); return l < d ? {} : { x: (x - o[k].x) / l * Math.min(1, l * 2 + .2), z: (z - o[k].z) / l * Math.min(1, l * 2 + .2) }; };
  while (o.t < bas + 90 && !o.son) {
    const m = o.iki.m, t = B(o), G = { tik: {}, isil: {} }; const bk = o.B.iki.mor, T = o.tik, I = o.isil;
    if (m.hal === 'gel') {
      if (bk === 'urkek') { const u = Y.L.reduce((e, s) => (uz(s, m) > uz(e, m) ? s : e)); G.tik = yur('tik', u.x, u.z, .4); G.isil = yur('isil', m.x, m.z, 1); if (uz(I, m) < 2 && o.t - tb > .5) { tb = o.t; a.isil++; } }
      if (bk === 'sayi') { G.isil = yur('isil', m.x, m.z, 3); if (m.v === 1 && o.iki.say < [2, 4, 3][m.n3] && o.t - tb > .45) { tb = o.t; a.isil++; } }
      if (bk === 'cember') { G.isil = yur('isil', m.x, m.z, .8); G.tik = yur('tik', m.x, m.z, 1.2); if (uz(T, m) < 1.7 && o.t - tb > 1.2) { tb = o.t; b.tik++; G.tik = yur('tik', m.x, m.z, .1); } }
      if (bk === 'ayna') { const h = { x: c.x + 2, z: c.z }, r = [[-2.2, 0], [0, -2.2], [0, 2.2]][m.n3]; G.tik = yur('tik', h.x, h.z, .1); G.isil = yur('isil', c.x + r[0], c.z + r[1], .1); }
      if (bk === 'gizli') { G.isil = yur('isil', m.x, m.z, 1.5); G.tik = yur('tik', m.x, m.z, .1); if (m.gor <= 0 && uz(I, m) < 4 && o.t - tb > .5) { tb = o.t; a.isil++; } }
    } else if (m.hal === 'yak' || o0) { G.tik = yur('tik', c.x, c.z); G.isil = yur('isil', c.x, c.z); }
    G.tik = { x: 0, z: 0, ...G.tik, a: a.tik, b: b.tik }; G.isil = { x: 0, z: 0, ...G.isil, a: a.isil, b: b.isil }; o.step(G); for (const e of o.ev) { const k = e.k + (e.h || ''); n[k] = (n[k] || 0) + 1; if (e.k === 'morYak') son = o.t; } o.ev = [];
  }
  return [o.son, 'yakalandı', son.toFixed(1), 'yer', Y.L.length, JSON.stringify(n)].join(' ');
}; const B = () => 0;
module.exports = { mor }; if (require.main === module) for (const i of Object.keys(IKI)) if (IKI[i].mor) console.log(i, IKI[i].mor, mor(+i));
