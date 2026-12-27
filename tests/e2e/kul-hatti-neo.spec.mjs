import { test, expect } from '@playwright/test';

// GitHub kosucusu 3B sahneyi yazilimla cizer; varsayilan 45 sn orada yetmiyor.
test.setTimeout(150000);

for (const [ad, ekran] of [
  ['masaustu', { viewport: { width: 1280, height: 720 } }],
  ['mobil', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }]
]) {
  test.describe(`Kul Hatti Neo — ${ad}`, () => {
    test.use(ekran);

    test('acilir, yas uyarisi gorunur, bolum baslar, Vur vurur, mola calisir', async ({ page }) => {
      const hatalar = [];
      page.on('pageerror', (e) => hatalar.push(e.message));
      page.on('console', (m) => { if (/Content Security Policy|Failed to load/.test(m.text())) hatalar.push(m.text()); });
      await page.goto('/games/kul-hatti-neo.html');
      await expect(page.locator('#pd button')).toHaveCount(4, { timeout: 60000 });
      await expect(page.locator('#tus')).toContainText('18 yaş');
      await expect(page.locator('#ev')).toHaveAttribute('href', '/#lab');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

      await page.locator('#pd button', { hasText: 'Çatılar' }).click();
      await expect(page.locator('#pan')).toBeHidden({ timeout: 60000 });
      await expect(page.locator('#hud')).toBeVisible();

      // Hamle kisa surer; cagrilari sayariz.
      await page.evaluate(() => { window.__vurus = []; const eski = hamBasla; hamBasla = (...a) => { eski(...a); window.__vurus.push(a[0].ham.k); }; });
      await expect(async () => {
        if (ad === 'mobil') await page.locator('#dok [data-t=vur]').tap();
        else await page.keyboard.press('KeyJ', { delay: 60 });
        expect(await page.evaluate(() => window.__vurus[0])).toBe('y1');
      }).toPass({ timeout: 60000 });

      if (ad === 'mobil') {
        const binen = await page.evaluate(() => {
          const k = [...document.querySelectorAll('#dok button, #cub')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
          return k.some((a, i) => k.slice(i + 1).some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
        });
        expect(binen).toBe(false);
      }

      await page.locator('#molb').click();
      await expect(page.locator('#pb')).toContainText('Mola');
      await expect(page.locator('#ev')).toBeHidden();
      await page.locator('#pd button', { hasText: 'Ana ekran' }).click();
      await expect(page.locator('#ev')).toBeVisible();
      expect(hatalar).toEqual([]);
    });
  });
}
