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
  const son = bolum.ad === 'Ayın Arkası';
  test(`${bolum.ad} parıltılarının hepsi alınabilir`, () => {
    const parilti = new Oyun(bolum).nes.filter((n) => n.t === 'parilti');
    assert.equal(parilti.length, son ? 8 : 3);
    if (son) { assert.equal(sonuc.c, '8/8'); return; }
    // Devin, söğüdün ve köklerin bölümünde zemin değişir; parıltıları bot yolda toplar.
    if (bolum.boss?.ahtapot || bolum.boss?.sogut || bolum.kaz) { assert.equal(sonuc.c, '3/3'); return; }
    for (const n of parilti) assert.ok(alinir(bolum, n.id), `parıltı ${n.id} alınamıyor`);
  });
});

// Zıpkın saplı, gemi zincire bağlı. oyna(o) her karede oyuncunun girdisini verir.
function zincir(oyna, tek) {
  const o = new Oyun(BOLUM.find((b) => b.boss?.ahtapot));
  const G = o.boss;
  const g = o.gemi;
  Object.assign(G, { can: 3, hal: 'cek', es: 0, nis: 1, hedef: 3.4 });
  Object.assign(g, { x: 39, z: 3 });
  o.demir = tek;
  o.kayit = { p: g, lx: 0, lz: 1 };
  for (const [k, lz] of [[o.tik, 1.9], [o.isil, -1]]) { Object.assign(k, { p: g, lx: 0, lz, y: g.y }); o.tasi(k); }
  o.isil.ic = o.nes.find((n) => n.t === 'dumen' && n.p === g).id;
  const c = o.B.boss.zincir[0];
  let carpti = 0;
  let kare = 0;
  for (; kare < 60 * 30 && G.hal === 'cek'; kare++) {
    const u = Math.hypot(g.x - c.x, g.z - c.z) || 1;
    const q = oyna(o, { x: (g.x - c.x) / u, z: (g.z - c.z) / u }, Math.floor(kare / 12));
    o.step({ tik: { x: 0, z: 0, a: 0, ...q.tik }, isil: { x: 0, z: 0, a: 0, ...q.isil } });
    carpti += o.ev.filter((e) => e.k === 'carpti').length;
    o.ev = [];
  }
  return { koptu: G.can === 2, carpti };
}

test('zincir: yalnız tuşa basan ya da kaçmayan oyuncu da sonunda koparır', () => {
  assert.ok(zincir((o, d, a) => ({ tik: { a } }), true).koptu);
  assert.ok(zincir((o, d) => ({ tik: d }), true).koptu);
  assert.ok(zincir((o, d) => ({ tik: d, isil: d }), false).koptu);
});

test('zincir: kol inerken gemi yana kayarsa kol boşa iner', () => {
  const kac = (o, d) => (o.boss.hedef < 0.9 ? o.kacYon() : d);
  assert.deepEqual(zincir((o, d) => ({ tik: kac(o, d) }), true), { koptu: true, carpti: 0 });
  assert.deepEqual(zincir((o, d) => ({ tik: d, isil: kac(o, d) }), false), { koptu: true, carpti: 0 });
});

test('zincir: iki kişilik oyunda tek kişi koparamaz', () => {
  assert.equal(zincir((o, d, a) => ({ tik: { ...d, a } }), false).koptu, false);
  assert.equal(zincir((o, d) => ({ isil: d }), false).koptu, false);
});

// Söğüdün çayırı: iki karakter de meydanda, söğüt istenen aşamada.
function sogut(can, hal, tik, isil) {
  const o = new Oyun(BOLUM.find((b) => b.boss?.sogut));
  const p = o.par.find((q) => q.b.meydan);
  for (const [k, [x, z]] of [[o.tik, tik], [o.isil, isil]]) { Object.assign(k, { x, z, y: p.y }); o.bagla(k, p); }
  o.boss.can = can;
  o.shal(hal, 0);
  return o;
}

test('söğüt: yanlış çiçek ezgiyi baştan başlatır, doğru sıra avutur', () => {
  const o = sogut(4, 'dinle', [53, 3], [53, -3]);
  const cal = (no) => {
    const n = o.nes.find((q) => q.t === 'nota' && q.no === no);
    const kisi = o[n.kim];
    Object.assign(kisi, o.yer(n));
    o.cal(n.kim, kisi);
  };
  const [ilk, ...kalan] = o.ezgi;
  cal(ilk);
  assert.equal(o.boss.tur, 1);
  cal(4);
  assert.deepEqual([o.boss.hal, o.boss.tur], ['yanlis', 0]);
  o.shal('dinle', 0);
  for (const no of [ilk, ...kalan]) cal(no);
  assert.equal(o.boss.can, 3);
});

test('söğüt: Işıl rüzgârda yalnız Tik\'in arkasındayken korunur', () => {
  const o = sogut(2, 'esinti', [53, -9], [53, -7.8]);
  assert.equal(o.siperde(), true);
  o.isil.z = -10.5;
  assert.equal(o.siperde(), false);
});

test('çevrim içi: çiçek dünyasında konuk Tik kendi dönüş noktasını korur', () => {
  const bolum = BOLUM.find((b) => b.bahce);
  const ev = new Oyun(bolum);
  const konuk = new Oyun(bolum);
  konuk.isil.uzak = 1;
  konuk.kayit = { p: konuk.par[1], lx: 0.5, lz: 0.5 };
  konuk.oku(JSON.parse(JSON.stringify(ev.yaz())));
  assert.deepEqual([konuk.kayit.p.i, konuk.kayit.lx], [1, 0.5]);
});

test('göğüs çekirdeği modülleri oyunda etki eder', () => {
  const kur = (i, cek) => { const S = new Oyun(BOLUM[i]); S.cek = cek; return S; };
  const yol = (cek) => { const S = kur(0, cek), x = S.tik.x, z = S.tik.z; for (let i = 0; i < 30; i++) S.step({ tik: { x: 1, z: 0 }, isil: {} }); return Math.hypot(S.tik.x - x, S.tik.z - z); };
  assert.ok(yol('kalp') > yol('yok') * 1.04, 'Devir hızlandırır');
  const koru = (cek) => { const S = kur(0, cek); S.yurek = 1; S.kurtul(S.tik); return S.tik.inv; };
  assert.equal(koru('cicek'), koru('yok') * 2);
  const bekle = (cek) => { const S = kur(13, cek); S.itki(S.tik); return S.tik.sog; };
  assert.ok(bekle('simsek') < bekle('yok'));
  const topla = (cek) => { const S = kur(0, cek), o = S.nes.find((n) => n.t === 'parilti'), w = S.yer(o); Object.assign(S.tik, { x: w.x, z: w.z + 1.3, y: w.y }); S.isil.x = w.x + 9; const l = S.yerel(S.tik.p, S.tik.x, S.tik.z); Object.assign(S.tik, { lx: l.lx, lz: l.lz }); S.step({ tik: {}, isil: {} }); return S.toplanan; };
  assert.equal(topla('yok'), 0); assert.equal(topla('ay'), 1);
});

const kiranKur = (f) => { const o = new Oyun(BOLUM[20]); const G = o.boss; f(o, G); return { o, G }; };
const dur = (t = 0, i = 0) => ({ tik: { x: 0, z: 0, a: t }, isil: { x: 0, z: 0, a: i } });

test('buz kıran: palet yalnız suya battıktan sonra donar, yanında durmak yeter', () => {
  const { o, G } = kiranKur((b, g) => { g.y = 0; b.kiranHal('gez'); });
  const yanas = () => { const w = o.kiranNokta(0, 4.6); Object.assign(o.tik, { x: w.x, z: w.z, ates: 0 }); o.bagla(o.tik, o.par.find((p) => p.id === 'gol')); };
  const su = o.kiranNokta(6, 2.4);
  Object.assign(G, { hx: su.x, hz: su.z, ok: 8 }); yanas(); o.kiranTik(o.tik);
  assert.equal(G.es, 0, 'erken üfleme paleti dondurmaz');
  const alt = o.kiranNokta(3, 2.4);
  Object.assign(G, { hx: alt.x, hz: alt.z, ok: 8 }); o.step(dur()); assert.equal(G.hal, 'bat');
  yanas(); o.kiranTik(o.tik);
  assert.equal(G.es, 2); assert.equal(G.hal, 'zorla');
});

test('buz kıran: güvertede yalnız biri çalışırsa buzul tutulmaz', () => {
  const { o, G } = kiranKur((b, g) => { g.can = 3; b.kiranGuverte(); });
  let a = 0;
  for (let k = 0; k < 60 * 60; k++) { const q = o.kiranEs('tik'); if (q.a && k % 30 === 0) a++; o.step({ tik: { x: q.x, z: 0, a }, isil: { x: 0, z: 0, a: 0 } }); }
  assert.equal(G.can, 3);
});

test('buz kıran: çevrim içi konuk ev sahibini sonuna kadar izler', () => {
  const ev = new Oyun(BOLUM[20]); const konuk = new Oyun(BOLUM[20]);
  ev.isil.uzak = 1; konuk.tik.uzak = 1; let a = 0; let k = 0;
  ev.boss.can = 3; ev.kiranGuverte();
  for (; k < 60 * 120 && !ev.son; k++) {
    const t = ev.kiranEs('tik'); const i = konuk.kiranEs('isil');
    if (k % 30 === 0) a++;
    const g = { tik: { x: t.x, z: 0, a }, isil: { x: i.x, z: 0, a } };
    ev.step(g); konuk.step(g);
    if (k % 4 === 0) { ev.kisiOku(ev.isil, konuk.kisiYaz(konuk.isil)); konuk.kisiOku(konuk.tik, ev.kisiYaz(ev.tik)); }
    if (k % 6 === 0) konuk.oku(JSON.parse(JSON.stringify(ev.yaz())));
    if (konuk.boss.hal === 'guv' && k % 30 === 0) { const s = konuk.serit(konuk.isil); if (ev.boss.l[s] < 0) ev.kiranKapat(s); }
  }
  konuk.oku(JSON.parse(JSON.stringify(ev.yaz())));
  assert.equal(ev.son, 'kazandi'); assert.equal(konuk.son, 'kazandi'); assert.equal(konuk.isil.p.id, 'gv');
});

const kalpKur = (can, hal) => { const o = new Oyun(BOLUM[23]); Object.assign(o.boss, { can, hal, nis: 5 - Math.max(3, can) }); return o; };
const kalpOyna = (o, sn, secim) => {
  const c = { tik: 0, isil: 0 };
  for (let i = 0; i < sn * 60 && !o.son; i++) {
    const g = {};
    for (const k of ['tik', 'isil']) { const q = secim(o, k, i); if (q.a) c[k]++; g[k] = { x: q.x || 0, z: q.z || 0, a: c[k] }; }
    o.step(g); o.ev = [];
  }
  return o;
};

test('kökler: Işıl sorunca kökler görünür, köke vuran kazı toprağı kapatır', () => {
  const o = new Oyun(BOLUM[21]);
  const kok = [...o.tp.values()].find((q) => q.kok);
  const w = o.topYer(kok);
  o.koksor({ x: w.x, y: w.y, z: w.z });
  assert.ok(kok.gor > 0);
  const acik = [...o.tp.values()].filter((q) => !q.kok && q.p === kok.p).slice(0, 5);
  for (const q of acik) q.ac = 1;
  Object.assign(o.tik, { x: w.x, z: w.z + 1, f: 0 }); o.kaziHedef = () => kok; o.kazi(o.tik);
  assert.ok(!kok.ac, 'kök kesilip geçilmez');
});

test('dünyanın kalbi: matkap Işıl olmadan sökülmez', () => {
  const o = kalpOyna(kalpKur(5, 'sok'), 60, (b, k, i) => {
    if (k === 'isil') return {};
    if (!b.boss.ok) { const q = b.kalpEs('tik'); return { ...q, a: q.a && i % 40 === 0 }; }
    return { x: Math.floor(i / 8) % 2 ? 1 : -1 };
  });
  assert.equal(o.boss.can, 5);
});

test('dünyanın kalbi: gelişigüzel basmak ritmi kurmaz', () => {
  const o = kalpOyna(kalpKur(2, 'ritim'), 60, (b, k, i) => ({ ...b.kalpEs(k), a: i % 25 === (k === 'tik' ? 0 : 9) }));
  assert.equal(o.boss.can, 2);
});

test('dünyanın kalbi: çevrim içi konuk sonuna kadar izler', () => {
  const ev = kalpKur(3, 'sok'); const konuk = kalpKur(3, 'sok');
  ev.isil.uzak = 1; konuk.tik.uzak = 1; const c = { tik: 0, isil: 0 };
  for (let k = 0; k < 60 * 120 && !ev.son; k++) {
    const g = {};
    for (const [ad, o] of [['tik', ev], ['isil', konuk]]) { const q = o.kalpEs(ad); if (q.a || (ad === 'tik' && ev.boss.hal === 'sus' && k % 100 === 0)) c[ad]++; g[ad] = { x: q.x, z: q.z, a: c[ad] }; }
    ev.step(g); konuk.step(g); ev.ev = []; konuk.ev = [];
    if (k % 4 === 0) { ev.kisiOku(ev.isil, konuk.kisiYaz(konuk.isil)); konuk.kisiOku(konuk.tik, ev.kisiYaz(ev.tik)); }
    if (k % 6 === 0) konuk.oku(JSON.parse(JSON.stringify(ev.yaz())));
  }
  konuk.oku(JSON.parse(JSON.stringify(ev.yaz())));
  assert.equal(ev.son, 'kazandi'); assert.equal(konuk.son, 'kazandi');
});

const bekciKur = (hal, ek = {}) => { const o = new Oyun(BOLUM[24]); o.bekciHal(hal, 1); Object.assign(o.boss, ek); return o; };
const bekciOyna = (o, sn, secim) => {
  const c = { tik: 0, isil: 0 };
  for (let i = 0; i < sn * 60 && !o.son; i++) {
    const g = {};
    for (const k of ['tik', 'isil']) { const q = secim(o, k, i); if (q.a) c[k]++; g[k] = { x: q.x || 0, z: q.z || 0, a: c[k] }; }
    o.step(g); o.ev = [];
  }
  return o;
};

test('bekçi: hiçbir şey yapmadan ya da gelişigüzel basarak ilerlenmez', () => {
  for (const secim of [() => ({}), (b, k, i) => ({ a: i % 20 === 0 })]) {
    const o = bekciOyna(bekciKur('at'), 60, secim);
    assert.equal(o.boss.can, 3); assert.ok(!o.son);
  }
});

test('bekçi: Işıl kaynatmazsa konan taş dağılır', () => {
  const o = bekciKur('at');
  let en = 0;
  bekciOyna(o, 60, (b, k, i) => { en = Math.max(en, b.boss.tur); return k === 'isil' ? { x: -1 } : { ...b.bekciEs('tik'), a: b.bekciEs('tik').a && i % 30 === 0 }; });
  assert.ok(en >= 1, 'taş hiç konmadı'); assert.ok(en < 5, 'Işıl olmadan merdiven tamamlandı');
});

test('bekçi: göz açıkken yürüyen geri savrulur', () => {
  const o = bekciKur('bak', { can: 1 });
  bekciOyna(o, 20, (b, k) => (k === 'tik' ? { z: -1 } : {}));
  assert.equal(o.boss.hal, 'bak');
});

test('bekçi: gecikmeli çevrim içi oyunda konuk Tik taşı yakalar, oyun iki tarafta da biter', () => {
  const ev = new Oyun(BOLUM[24]); const konuk = new Oyun(BOLUM[24]);
  ev.tik.uzak = 1; konuk.isil.uzak = 1;
  const c = { tik: 0, isil: 0 }; const z = { tik: -9, isil: -9 }; const kisi = []; const durum = []; const basis = [];
  const GEC = 18;
  for (let i = 0; i < 60 * 200 && !(ev.son && konuk.son); i++) {
    const g = {};
    for (const [ad, o] of [['isil', ev], ['tik', konuk]]) { const q = o.bekciEs(ad); if (q.a && o.t - z[ad] > .45) { z[ad] = o.t; c[ad]++; } g[ad] = { x: q.x, z: q.z, a: c[ad] }; }
    basis.push(g); const eski = basis[Math.max(0, i - 8)];
    if (!ev.son) ev.step({ isil: g.isil, tik: eski.tik });
    konuk.step({ isil: eski.isil, tik: g.tik }); ev.ev = []; konuk.ev = [];
    if (i % 4 === 0) kisi.push([i, JSON.stringify([ev.kisiYaz(ev.isil), konuk.kisiYaz(konuk.tik)])]);
    if (i % 6 === 0) durum.push([i, JSON.stringify(ev.yaz())]);
    while (kisi.length && kisi[0][0] <= i - GEC) { const [a, b] = JSON.parse(kisi.shift()[1]); konuk.kisiOku(konuk.isil, a); ev.kisiOku(ev.tik, b); }
    while (durum.length && durum[0][0] <= i - GEC) konuk.oku(JSON.parse(durum.shift()[1]));
  }
  assert.equal(ev.son, 'kazandi'); assert.equal(konuk.son, 'kazandi');
});
