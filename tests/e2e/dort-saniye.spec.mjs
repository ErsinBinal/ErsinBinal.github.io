import { test, expect } from '@playwright/test';

// GitHub kosucusu 3B sahneyi yazilimla cizer; varsayilan 45 sn orada yetmiyor.
test.setTimeout(150000);

for (const [ad, ekran] of [
  ['masaustu', { viewport: { width: 1280, height: 800 } }],
  ['mobil', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }]
]) {
  test.describe(`Dort Saniye — ${ad}`, () => {
    test.use(ekran);

    test('acilir, bolum secilir, Tik hareket eder, sure yenilemede kalir', async ({ page }) => {
      const hatalar = [];
      page.on('pageerror', (e) => hatalar.push(e.message));
      page.on('console', (m) => { if (/Content Security Policy|Failed to load/.test(m.text())) hatalar.push(m.text()); });
      await page.addInitScript(() => {
        if (!localStorage.getItem('dort-saniye.v1')) localStorage.setItem('dort-saniye.v1', '{"2":21.5}');
      });
      await page.goto('/games/dort-saniye.html');
      await expect(page.locator('#git')).toBeVisible({ timeout: 30000 });
      await expect(page.locator('#lv button')).toHaveCount(8);
      await expect(page.locator('#lv button').nth(2)).toContainText('21,5 sn');
      await expect(page.locator('#ev')).toHaveAttribute('href', '/#lab');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

      // Kargo: mayin dugmesi gorunur, ates dugmesi gizlidir.
      await page.locator('#lv button').nth(3).click();
      await expect(page.locator('#pan')).toBeHidden();
      await expect(page.locator('#sp')).toContainText('Mayın');
      await expect(page.locator('#fi')).toBeHidden();
      if (ad === 'mobil') await page.locator('#sp').tap();
      else await page.keyboard.press('KeyE');
      await expect.poll(() => page.evaluate(() => window.__dortSaniye.S.min.length)).toBe(1);

      const once = await page.evaluate(() => window.__dortSaniye.S.p.p.join());
      if (ad === 'masaustu') {
        await page.keyboard.down('ArrowUp');
        await expect.poll(() => page.evaluate(() => window.__dortSaniye.S.p.p.join())).not.toBe(once);
        await page.keyboard.up('ArrowUp');
      }
      await page.locator('#me').click();
      await expect(page.locator('#pan')).toBeVisible();
      expect(hatalar).toEqual([]);
    });
  });
}
