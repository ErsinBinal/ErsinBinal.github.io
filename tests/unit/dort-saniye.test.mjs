import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Bot, oyuncunun kullandığı girdilerle (yön, ateş, yetenek) gerçek oyun
// mantığını oynar. Bir bölüm çözülemez hâle gelirse bu test kırılır.
const require = createRequire(import.meta.url);
const { kos, PLAN, LEVELS } = require('./yardimci/dort-saniye-bot.cjs');
const { Sim } = require('../../assets/js/dort-saniye-mantik.js');

// Elektrikli zeminden bilerek geçen tek bölüm Kalkış; botun yol bulucusu
// normalde o hücrelerden kaçınır.
function zeminiGec(A, s) {
  A.fgo = (hedef) => {
    const zemin = s.tile.map((c, i) => (c === 'f' ? i : -1)).filter((i) => i >= 0);
    zemin.forEach((i) => { s.tile[i] = '.'; });
    try { A.go(hedef); } finally { zemin.forEach((i) => { s.tile[i] = 'f'; }); }
  };
}

test('her bölümün bir çözüm planı var', () => assert.equal(PLAN.length, LEVELS.length));

LEVELS.forEach((bolum, i) => {
  test(`${bolum.ad} baştan sona oynanıp kazanılır`, () => {
    const sonuc = kos(i, (A, s) => { zeminiGec(A, s); PLAN[i](A, s); });
    assert.equal(sonuc.over, 'won');
  });
});

test('Devre başta çözük değildir ve tek dönüşle çözülmez', () => {
  const devre = LEVELS.find((b) => b.ad === 'Devre');
  assert.equal(new Sim(devre).yanan, 0);
  for (const donus of devre.tw) {
    const s = new Sim(devre);
    s.twist(donus);
    s.twistEnd();
    assert.notEqual(s.yanan, s.lamba);
  }
});
