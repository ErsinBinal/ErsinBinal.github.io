import { test, expect } from '@playwright/test';

const ac = async (page, adres = '/', ekran = { width: 1280, height: 860 }) => {
  await page.setViewportSize(ekran);
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) hatalar.push(m.text()); });
  await page.goto(adres);
  return hatalar;
};
const git = (page, s) => page.locator(s).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));

test('neden var: bolum ana sayfada yok, giristeki dugme makaleyi acar', async ({ page }) => {
  const hatalar = await ac(page);
  await expect(page.locator('#trace')).toHaveCount(0);
  await expect(page.locator('.rail-link > span')).toHaveText(['00', '01', '02', '03', '04', '05']);
  await expect(page.locator('.gate-index')).toHaveText(['01', '02', '03', '04', '05']);
  await page.locator('.action-link', { hasText: 'Neden var?' }).click();
  await expect(page.locator('h1')).toHaveText('Bu site neden var?');
  const resimler = page.locator('.yazi-govde img');
  await expect(resimler).toHaveCount(5);
  for (const r of await resimler.all()) {
    await r.scrollIntoViewIfNeeded();
    await expect.poll(() => r.evaluate((x) => x.naturalWidth)).toBe(1350);
  }
  expect(hatalar).toEqual([]);
});

test('not defteri: gunun karti yazilir, dugme baska not getirir, terminal ayni defterden okur', async ({ page }) => {
  await page.route('**/assets/data/icerik.json*', (r) => r.fulfill({ json: { kayitlar: [{ tur: 'not', baslik: 'Deneme', ozet: 'Karalamadan gelen not.', yol: '/y/neksus.html' }] } }));
  const hatalar = await ac(page);
  await expect(page.locator('#not-havuz')).toBeHidden();
  await git(page, '#defter');
  await expect(page.locator('.not-no')).toContainText('/17');
  const once = await page.locator('.not-metin').textContent();
  await page.locator('.not-sonra').click();
  await expect(page.locator('.not-metin')).not.toHaveText(once);
  for (let i = 0; i < 17 && await page.locator('.not-git').isHidden(); i += 1) await page.locator('.not-sonra').click();
  await expect(page.locator('.not-metin')).toHaveText('Karalamadan gelen not.');
  await expect(page.locator('.not-git')).toHaveAttribute('href', '/y/neksus.html');
  const notlar = await page.locator('#not-havuz [data-not="note"]').allTextContents();
  await page.locator('#command-launch').click();
  await page.locator('#command-input').fill('note');
  await page.locator('#command-input').press('Enter');
  await expect.poll(async () => { const c = await page.locator('#command-output').textContent(); return notlar.some((n) => c.includes(n)); }).toBe(true);
  expect(hatalar).toEqual([]);
});

for (const [ad, ekran] of [['masaustu', { width: 1280, height: 860 }], ['mobil', { width: 390, height: 844 }]]) {
  test(`harf yiyen Bugy: yer, tiklaninca puskurtur, adlar eksiksiz geri gelir — ${ad}`, async ({ page }) => {
    const hatalar = await ac(page, '/?dene=harf', ekran);
    const adlar = page.locator('#cvm-oyun a');
    const once = await adlar.allTextContents();
    const ici = page.locator('.bugy-ici-b');
    await expect(ici).toBeVisible({ timeout: 15_000 });
    await expect.poll(() => page.locator('.hrf-ad > span').evaluateAll((l) => l.filter((x) => x.style.opacity === '0').length), { timeout: 15_000 }).toBeGreaterThan(4);
    await ici.dispatchEvent('pointerdown');
    await expect(page.locator('.bugy-ici')).toHaveCount(0, { timeout: 12_000 });
    expect(await adlar.allTextContents()).toEqual(once);
    await expect(page.locator('.hrf-ad')).toHaveCount(0);
    await expect(page.locator('#bugy-soz')).toContainText('sertmiş');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(hatalar).toEqual([]);
  });
}

test('harf yiyen Bugy: bant degisince liste hemen duzelir', async ({ page }) => {
  const hatalar = await ac(page, '/?dene=harf');
  await expect(page.locator('.bugy-ici-b')).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  await page.locator('#cvm-t-arac').click();
  await expect(page.locator('.bugy-ici')).toHaveCount(0);
  await page.locator('#cvm-t-oyun').click();
  await expect(page.locator('.hrf-ad')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('Bugy: CVM-80 kenarina tuner, secimi yorumlar', async ({ page }) => {
  // Bugy kare basina sinirli yurur; ekran karti olmayan CI'da varmasi uzun surer.
  test.setTimeout(90_000);
  await page.addInitScript(() => { Math.random = () => 0.5; });
  const hatalar = await ac(page);
  await git(page, '#cvm');
  const bugy = page.locator('#neon-sheep');
  await expect(bugy).toHaveClass(/oturuyor/, { timeout: 60_000 });
  const [b, c] = await Promise.all([bugy.boundingBox(), page.locator('.cvm-ekran').boundingBox()]);
  expect(Math.abs(b.y + b.height - c.y)).toBeLessThan(16);
  await page.waitForTimeout(3700);
  await page.locator('#cvm-oyun a', { hasText: 'Neon River' }).hover();
  await expect(page.locator('#bugy-soz')).toHaveText('Yüzme bilmem ben.');
  expect(hatalar).toEqual([]);
});

test('Bugy: acilan klasorden kagitla cikar', async ({ page }) => {
  const hatalar = await ac(page);
  const bugy = page.locator('#neon-sheep');
  test.setTimeout(90_000);
  // Sayfa gec yuklenen parcalarla kayarsa klasor ekrandan cikabilir: yeniden ac.
  await expect(async () => {
    await page.locator('.klasor').first().evaluate((k) => { k.open = false; });
    await git(page, '#archive');
    await page.locator('.klasor summary').first().click();
    await expect(bugy).toHaveClass(/kagitli/, { timeout: 20_000 });
  }).toPass({ timeout: 70_000 });
  await expect(page.locator('#bugy-soz')).toContainText('İçeriden bu çıktı:');
  expect(hatalar).toEqual([]);
});
