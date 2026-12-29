import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), { Oyun } = req('../../assets/js/tik-isil-mantik.js'), { BOLUM } = req('./yardimci/tik-isil-bot.cjs');

// Güve uçarken, ilk diken sökülmüş: kim i sütunundan öne doğru yürür, ikinci dikenin duvarını geçer mi?
const gecer = (kim, i) => {
  const o = new Oyun(BOLUM[5]), s = o.sirt, G = o.boss, koy = (k, a, b) => { const w = o.dunya(s, a - s.ox, b - s.oz); Object.assign(o[k], { x: w.x, z: w.z, y: s.y }); o.bagla(o[k], s); };
  o.nes.find((n) => n.diken && n.ch === '1').vur = 1; Object.assign(G, { can: 2, hal: 'uc', sure: 1e9, tur: 0, y: 6 }); o.sirtla(); koy('tik', 3, 9); koy('isil', 3, 9); koy(kim, i, 5.2);
  for (let n = 0; n < 180; n++) { const a = o.dunya(s, 0, 0), b = o.dunya(s, 0, -1), G2 = { tik: {}, isil: {} }; G2[kim] = { x: b.x - a.x, z: b.z - a.z }; o.step(G2); if (o.yerel(s, o[kim].x, o[kim].z).lz + s.oz < 3.3) return true; }
  return false;
};
test('guvenin sirtinda Isil ikinci dikenin iki yanindan one gecer', () => { for (const i of [0, .5, 1, 5, 5.5, 6]) assert.ok(gecer('isil', i), 'sütun ' + i); });
test('guvenin sirtinda Tik cubuklardan gecemez, once diken sokulmeli', () => { for (const i of [0, 1, 2, 3, 4, 5, 6]) assert.equal(gecer('tik', i), false, 'sütun ' + i); });
