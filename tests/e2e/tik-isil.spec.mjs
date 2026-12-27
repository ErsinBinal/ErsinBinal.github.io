import { test, expect } from '@playwright/test';

// GitHub kosucusu 3B sahneyi yazilimla cizer; varsayilan 45 sn orada yetmiyor.
test.setTimeout(150000);

const ac = async (page, hatalar, kanca = '') => {
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) hatalar.push(m.text()); });
  await page.goto('/games/tik-isil.html' + kanca);
  await expect(page.locator('#bek')).toBeHidden({ timeout: 30000 });
};

for (const [ad, ekran] of [
  ['masaustu', { viewport: { width: 1280, height: 800 } }],
  ['mobil', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }]
]) {
  test.describe(`Tik ile Isil — ${ad}`, () => {
    test.use(ekran);

    test('tek basina: bolum acilir, karakter degisir, mola calisir', async ({ page }) => {
      const hatalar = [];
      await ac(page, hatalar);
      await expect(page.locator('#ev')).toHaveAttribute('href', '/#lab');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      if (ad === 'mobil') await expect(page.locator('#m2')).toBeHidden();
      // Ilk giriste acilis sahnesi oynar: dokunma ilerletir, dugme gecer.
      await page.locator('#m1').click();
      const sahne = () => page.evaluate(() => window.__tikIsil.sahne);
      await expect.poll(sahne).toEqual({ n: 0, i: 0 });
      await expect(page.locator('#shm')).toContainText('fener');
      await page.locator('#c').click({ position: { x: 150, y: 300 } });
      await expect.poll(async () => (await sahne()).i).toBeGreaterThan(0);
      await page.locator('#shg').click();
      await expect(page.locator('#sahne')).toBeHidden();
      await expect(page.locator('#lv button')).toHaveCount(25);
      await expect(page.locator('#lv button').nth(1)).toBeDisabled();
      await page.locator('#lv button').first().click();
      await expect(page.locator('#pb')).toHaveText('Uyanış');
      await page.locator('#git').click();
      await expect(page.locator('#pan')).toBeHidden();
      if (ad === 'masaustu') {
        const x = () => page.evaluate(() => window.__tikIsil.S.tik.x);
        const once = await x();
        await page.keyboard.down('KeyD');
        await expect.poll(x).toBeGreaterThan(once + 0.3);
        await page.keyboard.up('KeyD');
        await page.keyboard.press('KeyQ');
      } else {
        await page.locator('#deg').tap();
      }
      await expect(page.locator('#kim')).toHaveText('Işıl');
      await expect(page.locator('#ey')).toHaveText('Parla');
      await page.locator('#me').click();
      await expect(page.locator('#pb')).toHaveText('Mola');
      expect(hatalar).toEqual([]);
    });
  });
}

test('gelgit, gizli bolum ve dolap: kayittaki ilerlemeye gore acilir', async ({ page }) => {
  const hatalar = [];
  await page.addInitScript(() => localStorage.setItem('tik-isil.v1', JSON.stringify({ b: { 5: { t: 30, c: 0 } }, a: { 0: 1, 2: 1, 4: 1 }, g: { pas: 1 }, y: 2, ses: 0, h: { 0: 1 } })));
  await ac(page, hatalar);
  await page.locator('#mdol').click();
  await page.locator('#sek [data-s=tik]').click();
  // Secili karakter ekranin ortasinda durur, menu onu ortmez (eskiden saga kayiyordu).
  await expect.poll(() => page.evaluate(() => { const v = mT.getWorldPosition(new THREE.Vector3()).project(cam); return Math.abs(v.x) < 0.2 && document.querySelector('#pan > div').getBoundingClientRect().right < innerWidth * (v.x + 1) / 2; }), { timeout: 20000 }).toBe(true);
  await page.locator('#dotik [data-id=pas]').click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('tik-isil.v1')).s.tik)).toBe('pas');
  await page.locator('#geri').click();
  await page.locator('#m1').click();
  await expect(page.locator('#lv button').nth(6)).toBeEnabled();
  await expect(page.locator('#lv button').nth(12)).toBeDisabled();
  // Yeni gezegenin ilk bolumunden once gecis sahnesi oynar.
  await page.locator('#lv button').nth(7).click();
  await expect.poll(() => page.evaluate(() => window.__tikIsil.sahne && window.__tikIsil.sahne.n)).toBe(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pb')).toHaveText('Kıyı');
  await page.locator('#git').click();
  await expect(page.locator('#yk')).toHaveText('2');
  expect(await page.evaluate(() => typeof window.__tikIsil.S.su)).toBe('number');
  expect(hatalar).toEqual([]);
});

test('boss bolumu acilir: can gostergesi ve ilk asama gorunur', async ({ page }) => {
  const hatalar = [];
  await page.addInitScript(() => localStorage.setItem('tik-isil.v1', JSON.stringify({ b: { 4: { t: 30, c: 0 } }, ses: 0, h: { 0: 1 } })));
  await ac(page, hatalar);
  await page.locator('#m1').click();
  await page.locator('#lv button').nth(5).click();
  await expect(page.locator('#pb')).toHaveText('Gece Güvesi');
  await page.locator('#git').click();
  await expect(page.locator('#boss')).toBeVisible();
  await expect(page.locator('#boss i:not(.y)')).toHaveCount(5);
  await page.evaluate(() => window.__tikIsil.S.yarala());
  await expect(page.locator('#boss i:not(.y)')).toHaveCount(4);
  await expect(page.locator('#say')).toContainText('çanın altındaki');
  expect(hatalar).toEqual([]);
});

test('ikinci boss: dev denizden cikar, eylem tusu sekansi gecer, sesler yuklenir', async ({ page }) => {
  const hatalar = [];
  const sesler = [];
  page.on('response', (r) => { if (/audio\/tik-isil/.test(r.url())) sesler.push(r.status()); });
  await page.addInitScript(() => localStorage.setItem('tik-isil.v1', JSON.stringify({ b: { 5: { t: 30, c: 0 }, 9: { t: 30, c: 0 } }, h: { 0: 1, 1: 1 } })));
  await ac(page, hatalar);
  await page.locator('#m1').click();
  await page.locator('#lv button', { hasText: 'Dipteki Dev' }).click();
  await expect(page.locator('#pb')).toHaveText('Dipteki Dev');
  await page.locator('#git').click();
  const hal = () => page.evaluate(() => window.__tikIsil.S.boss.hal);
  await expect.poll(hal, { timeout: 60000 }).toBe('dogus');
  await expect(page.locator('#ey')).toHaveText('Geç', { timeout: 30000 });
  await page.keyboard.press('Space');
  await expect.poll(hal, { timeout: 30000 }).not.toBe('dogus');
  await expect(page.locator('#boss i:not(.y)')).toHaveCount(5);
  await expect.poll(() => sesler.length).toBe(8);
  expect(sesler.every((k) => k === 200)).toBe(true);
  expect(hatalar).toEqual([]);
});

test('cicek dunyasi: gecis sahnesi, karakter secimi ve yetenek alma', async ({ page }) => {
  const hatalar = [];
  await page.addInitScript(() => {
    if (localStorage.getItem('tik-isil.v1')) return;
    localStorage.setItem('tik-isil.v1', JSON.stringify({ b: { 4: { t: 30, c: 3 }, 5: { t: 30, c: 3 }, 12: { t: 30, c: 3 } }, g: { gul: 1 }, e: { tik: 2, isil: 2 }, ses: 0, h: { 0: 1, 1: 1 } }));
  });
  await ac(page, hatalar);
  const kayit = () => page.evaluate(() => JSON.parse(localStorage.getItem('tik-isil.v1')));
  await page.locator('#mdol').click();
  await page.locator('#sek [data-s=isil]').click();
  await page.locator('#doisil [data-id=gul]').click();
  await page.locator('#dokanat [data-v=buz]').click();
  await page.locator('#dosac [data-v=gece]').click();
  await expect.poll(async () => { const k = await kayit(); return [k.s.isil, k.o.kanat, k.o.sac]; }).toEqual(['gul', 'buz', 'gece']);
  await page.locator('#sek [data-s=yet]').click();
  await page.locator('#doyet [data-u]').first().click();
  await expect.poll(async () => Object.values((await kayit()).u)).toEqual([1]);
  await page.locator('#geri').click();
  await page.locator('#m1').click();
  await page.locator('#lv button', { hasText: 'Pembe Işık' }).click();
  await expect.poll(() => page.evaluate(() => window.__tikIsil.sahne && window.__tikIsil.sahne.n)).toBe(2);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pb')).toHaveText('Pembe Işık');
  await page.locator('#git').click();
  await expect(page.locator('#pan')).toBeHidden();
  expect(hatalar).toEqual([]);
});

test('ucuncu boss: sogut uyanir, kovalar ve sonunda guler', async ({ page }) => {
  const hatalar = [];
  await page.addInitScript(() => localStorage.setItem('tik-isil.v1', JSON.stringify({ b: { 5: { t: 30, c: 3 }, 12: { t: 30, c: 3 }, 15: { t: 30, c: 3 } }, ses: 0, h: { 0: 1, 1: 1, 2: 1 } })));
  await ac(page, hatalar);
  await page.locator('#m1').click();
  await page.locator('#lv button', { hasText: 'Ağlayan Söğüt' }).click();
  await expect.poll(() => page.evaluate(() => window.__tikIsil.sahne && window.__tikIsil.sahne.n)).toBe(3);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pb')).toHaveText('Ağlayan Söğüt');
  await page.locator('#git').click();
  await expect(page.locator('#boss i:not(.y)')).toHaveCount(5);
  await expect.poll(() => page.evaluate(() => window.__tikIsil.S.boss.hal), { timeout: 60000 }).toBe('kovala');
  await page.evaluate(() => { const { S } = window.__tikIsil; S.boss.can = 0; S.shal('acil', 0); });
  await expect(page.locator('#pb')).toHaveText('Söğüt güldü', { timeout: 60000 });
  await page.locator('#git').click();
  await expect.poll(() => page.evaluate(() => window.__tikIsil.sahne && window.__tikIsil.sahne.n)).toBe(4);
  await page.keyboard.press('Escape');
  await expect(page.locator('#lv button', { hasText: 'Ağlayan Söğüt' })).toBeVisible();
  expect(hatalar).toEqual([]);
});

// Supabase kanalinin yerine ayni tarayicidaki iki sayfayi baglayan sahte kanal:
// test gercek servise baglanmaz.
const sahteKanal = () => {
  const getClient = () => ({
    channel(ad, { config }) {
      const bc = new BroadcastChannel(ad);
      const ben = config.presence.key;
      const kisi = {};
      const dinle = {};
      const haber = () => dinle.sync && dinle.sync();
      bc.onmessage = ({ data: m }) => {
        if (m.t === 'v') { dinle.v(m); return; }
        if (m.t === 'git') { delete kisi[m.k]; haber(); return; }
        const yeni = !kisi[m.k];
        kisi[m.k] = [{}];
        if (yeni) { bc.postMessage({ t: 'var', k: ben }); haber(); }
      };
      return {
        on(tur, f, cb) { dinle[f.event] = cb; return this; },
        subscribe(cb) { setTimeout(() => cb('SUBSCRIBED')); return this; },
        track() { kisi[ben] = [{}]; bc.postMessage({ t: 'var', k: ben }); haber(); },
        presenceState: () => kisi,
        send(m) { bc.postMessage({ t: 'v', payload: m.payload }); },
        unsubscribe() { bc.postMessage({ t: 'git', k: ben }); bc.close(); }
      };
    },
    removeChannel() {}
  });
  Object.defineProperty(window, 'ConviviumBackend', { get: () => ({ getClient }), set() {} });
};

test('cevrim ici oda: iki sayfa ayni dunyayi gorur', async ({ context }) => {
  const hatalar = [];
  await context.addInitScript(sahteKanal);
  const ev = await context.newPage();
  await ac(ev, hatalar);
  await ev.locator('#m3').click();
  await ev.locator('#okurb').click();
  await expect(ev.locator('#okod')).toHaveText(/^[A-Z2-9]{5}$/);
  const konuk = await context.newPage();
  await ac(konuk, hatalar, '#oda-' + await ev.locator('#okod').textContent());
  await expect(ev.locator('#obas')).toBeVisible();
  await expect(konuk.locator('#obas')).toBeHidden();
  await ev.locator('#obas').click();
  await ev.locator('#lv button').first().click();
  // Acilis sahnesi iki ekranda oynar; biri gecince ikisi de gecer.
  await expect.poll(() => konuk.evaluate(() => window.__tikIsil.acik)).toBe('sahne');
  await ev.locator('#shg').click();
  await expect(konuk.locator('#pb')).toHaveText('Uyanış');
  await konuk.locator('#git').click();
  await expect(ev.locator('#pan')).toBeHidden();
  expect(await konuk.evaluate(() => window.__tikIsil.ben)).toBe('isil');

  // Konuk Isil'i yurutur, oda sahibi onun yeni yerini gorur.
  const x = () => window.__tikIsil.S.isil.x;
  await konuk.bringToFront();
  const once = await konuk.evaluate(x);
  await konuk.keyboard.down('KeyD');
  await expect.poll(() => konuk.evaluate(x)).toBeGreaterThan(once + 1);
  await konuk.keyboard.up('KeyD');
  await ev.bringToFront();
  await expect.poll(() => ev.evaluate(x)).toBeGreaterThan(once + 0.8);
  expect(hatalar).toEqual([]);
});

const bitmis = (n) => localStorage.setItem('tik-isil.v1', JSON.stringify({ b: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { t: 30, c: 3 }])), ses: 0, h: { 0: 1 } }));

test('mor gece ve onceki gunler: oyunu bitirmeyen goremez', async ({ page }) => {
  const hatalar = [];
  await page.addInitScript(bitmis, 23);
  await ac(page, hatalar);
  await expect(page.locator('#mtur, #mbon')).toHaveCount(0);
  await page.locator('#m1').click();
  await expect(page.locator('#lv button')).toHaveCount(25);
  expect(await page.locator('body').innerText()).not.toMatch(/Mor Gece|Önceki Günler|Son Vardiya|İlk Işık/);
  expect(hatalar).toEqual([]);
});

test('mor gece ve onceki gunler: oyunu bitiren menuden acar', async ({ page }) => {
  const hatalar = [];
  await page.addInitScript(bitmis, 25);
  await ac(page, hatalar);
  await page.locator('#mtur').click();
  await expect(page.locator('#pb')).toHaveText('Mor Gece');
  // Onceki Gunler, Mor Gece acikken de menuden bulunur.
  await page.locator('#mbon').click();
  await expect(page.locator('#lv .bon')).toHaveCount(2);
  for (const [ad, n] of [['Son Vardiya', 11], ['İlk Işık', 13]]) {
    await page.locator('#lv .bon', { hasText: ad }).click();
    await expect.poll(() => page.evaluate(() => window.__tikIsil.sahne && window.__tikIsil.sahne.n)).toBe(n);
    await page.keyboard.press('Escape');
    await expect(page.locator('#pb')).toHaveText(ad);
    await page.locator('#git').click();
    await page.locator('#me').click();
    await page.locator('#geri').click();
  }
  expect(hatalar).toEqual([]);
});
