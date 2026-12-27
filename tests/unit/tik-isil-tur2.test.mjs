import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Mor Gece (ikinci tur) ve Önceki Günler (bonus bölümler).
const require = createRequire(import.meta.url);
const { IKI, IKISIRA, ikiAl, ayna } = require('../../assets/js/tik-isil-tur2.js');
const { BONUS } = require('../../assets/js/tik-isil-once.js');
const { mor } = require('./yardimci/tik-isil-mor-bot.cjs');
const { oyna } = require('./yardimci/tik-isil-once-bot.cjs');
const { BOLUM, Oyun } = globalThis;

test('mor gece: her bölümün kuralı ve mektup satırı var, ilk tur değişmez', () => {
  assert.equal(IKISIRA.length, 23);
  for (const i of IKISIRA) {
    assert.ok(IKI[i].kural && IKI[i].mek, BOLUM[i].ad);
    assert.ok(ikiAl(i).iki);
    assert.equal(BOLUM[i].iki, undefined);
  }
});

for (const i of IKISIRA.filter((n) => IKI[n].mor)) {
  test(`mor gece: ${BOLUM[i].ad} bölümünde kıvılcım yakalanır`, () => assert.match(mor(i), /^kazandi/));
}

test('mor gece: ters haritada yön sözleri de yer değiştirir', () => {
  assert.equal(ayna('Sağa git, soldaki kola bas.'), 'Sola git, sağdaki kola bas.');
  assert.equal(ayna('sağa sola'), 'sağa sola');
});

for (const i of BONUS) {
  for (const [tek, ad] of [[0, 'iki kişiyle'], [1, 'tek başına'], [2, 'tek başına öteki karakterle']]) {
    test(`önceki günler: ${BOLUM[i].ad} ${ad} biter`, () => assert.equal(oyna(i, tek).son, 'kazandi'));
  }
}

test('önceki günler: konuk, çıkılmamış basamağı bildirmez', () => {
  const ev = new Oyun(BOLUM[BONUS[0]]);
  const konuk = new Oyun(BOLUM[BONUS[0]]);
  ev.onceHal('cikrik');
  konuk.onceHal('cikrik');
  konuk.onc.m = -0.003;
  konuk.ev = [];
  konuk.onceOku(JSON.parse(JSON.stringify(ev.onceYaz())));
  assert.equal(konuk.ev.filter((e) => e.k === 'basamak').length, 0);
});
