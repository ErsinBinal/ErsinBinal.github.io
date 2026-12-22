import { test, expect } from '@playwright/test';

// Oyunun kendi cozucusunun buldugu en kisa yollar.
// 0 yukari, 1 sag, 2 asagi, 3 sol, 4 bekle.
const COZUM = ['11110111', '212110033122', '111112111222', '111202211211210'];
const TUS = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Space'];

for (const [ad, ekran] of [
  ['masaustu', { viewport: { width: 1280, height: 850 } }],
  ['mobil', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]
]) {
  test.describe(`Yanki Protokolu — ${ad}`, () => {
    test.use(ekran);

    test('dort bolum bastan sona biter, ilerleme yenilemede kalir', async ({ page }) => {
      const hatalar = [];
      page.on('pageerror', (e) => hatalar.push(e.message));
      page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) hatalar.push(m.text()); });
      await page.goto('/games/yanki-protokolu.html');
      await page.locator('#bootGo').click();
      for (const [i, yol] of COZUM.entries()) {
        await expect(page.locator('#gK')).toHaveText(`Sektör ${12 - i}`);
        for (const d of yol) {
          if (ad === 'mobil') await page.locator(`#pad [data-d="${d}"]`).tap();
          else await page.keyboard.press(TUS[d]);
        }
        await expect(page.locator('#log')).toHaveClass(/on/);
        await expect(page.locator('#logS')).toContainText('Optimal');
        if (i === 1) {
          // Yari yolda yenile: ilk iki bolum kayitli, ucuncu acik, dorduncu kilitli.
          await page.reload();
          await expect(page.locator('#acts .lv.done')).toHaveCount(2);
          await expect(page.locator('[data-l="4"]')).toBeDisabled();
          await page.locator('[data-l="3"]').click();
        } else {
          await page.locator(i === 3 ? '#lMenu' : '#lNext').click();
        }
      }
      await page.reload();
      await expect(page.locator('#acts .lv.done')).toHaveCount(4);
      const tasma = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(tasma).toBeLessThanOrEqual(0);
      expect(hatalar).toEqual([]);
      await page.locator('#menu a[href="/"]').click();
      await expect(page).toHaveURL(/\/$/);
    });
  });
}
