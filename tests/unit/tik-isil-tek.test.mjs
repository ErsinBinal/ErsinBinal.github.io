import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Tek kişilik çözümler ayrı dosyada: node --test dosyaları paralel çalıştırır.
const require = createRequire(import.meta.url);
const { kos, PLAN, BOLUM } = require('./yardimci/tik-isil-bot.cjs');

BOLUM.forEach((bolum, i) => {
  test(`${bolum.ad} tek başına da kazanılır`, () => assert.equal(kos(i, PLAN[i], null, true).son, 'kazandi'));
});
