import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Bot iki karakteri de oyuncunun kullandığı girdilerle oynatır. Bir bölüm
// çözülemez hâle gelirse bu test kırılır.
const require = createRequire(import.meta.url);
const { kos, PLAN, BOLUM } = require('./yardimci/tik-isil-bot.cjs');
const { Oyun } = require('../../assets/js/tik-isil-mantik.js');

test('her bölümün bir çözüm planı var', () => assert.equal(PLAN.length, BOLUM.length));

// Işıl en yakın zeminlerden birinden kalkıp enerjisi bitmeden parıltıya varabiliyor mu?
function alinir(bolum, id) {
  const ilk = new Oyun(bolum);
  const n = ilk.nes[id];
  const hedef = ilk.yer(n);
  const uzaklik = (a) => Math.hypot(a.x - hedef.x, a.z - hedef.z);
  const zemin = [];
  for (const p of ilk.par) {
    if (p.i === n.p.i || (p.b.kay && p.b.kay.gizli)) continue;
    p.m.forEach((satir, j) => [...satir].forEach((c, k) => {
      if (c !== ' ' && c !== '#') zemin.push({ p: p.i, y: p.y, x: p.x + k - p.ox, z: p.z + j - p.oz });
    }));
  }
  zemin.sort((a, b) => uzaklik(a) - uzaklik(b));
  return zemin.slice(0, 24).some((bas) => {
    const o = new Oyun(bolum);
    Object.assign(o.isil, { x: bas.x, z: bas.z, y: bas.y, en: 1 });
    o.bagla(o.isil, o.par[bas.p]);
    for (let k = 0; k < 400; k++) {
      const u = uzaklik(o.isil) || 1;
      o.step({ tik: { x: 0, z: 0, a: 0 }, isil: { x: (hedef.x - o.isil.x) / u, z: (hedef.z - o.isil.z) / u, a: 0 } });
      if (o.nes[id].al) return true;
      if (o.ev.some((e) => e.k === 'dondu')) return false;
      o.ev = [];
    }
    return false;
  });
}

BOLUM.forEach((bolum, i) => {
  let sonuc;
  test(`${bolum.ad} iki kişiyle kazanılır`, () => { sonuc = kos(i, PLAN[i]); assert.equal(sonuc.son, 'kazandi'); });
  // Son gizli bölümde sekiz parıltı var; biri kalkanın ardında, onu bot kalkanı açıp alır.
  const son = i === BOLUM.length - 1;
  test(`${bolum.ad} parıltılarının hepsi alınabilir`, () => {
    const parilti = new Oyun(bolum).nes.filter((n) => n.t === 'parilti');
    assert.equal(parilti.length, son ? 8 : 3);
    if (son) { assert.equal(sonuc.c, '8/8'); return; }
    for (const n of parilti) assert.ok(alinir(bolum, n.id), `parıltı ${n.id} alınamıyor`);
  });
});
