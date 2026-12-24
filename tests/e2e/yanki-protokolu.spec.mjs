import { test, expect } from '@playwright/test';

// Oyunun kendi cozucusunun buldugu en kisa yollar.
// 0 yukari, 1 sag, 2 asagi, 3 sol, 4 bekle.
const COZUM = [
  '11110111',
  '212110033122',
  '111112111222',
  '111202211211210',
  '1221132300333222',
  '111211011100',
  '11233121111100',
  '0333331111133',
  '111210333330112',
  '11121111221000100',
  '11111100333211112333',
  '000221100111221121111100'
];
const TUS = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Space'];

for (const [ad, ekran] of [
  ['masaustu', { viewport: { width: 1280, height: 850 } }],
  ['mobil', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]
]) {
  test.describe(`Yanki Protokolu — ${ad}`, () => {
    test.use(ekran);

    test('on iki bolum ve iki son oynanir, ilerleme yenilemede kalir', async ({ page }) => {
      const hatalar = [];
      page.on('pageerror', (e) => hatalar.push(e.message));
      page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) hatalar.push(m.text()); });
      const tasmaYok = async () => expect(await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

      await page.goto('/games/yanki-protokolu.html');
      await page.locator('#bootGo').click();
      for (const [i, yol] of COZUM.entries()) {
        // Perde II ve III bir tanitim kartiyla acilir.
        if (i === 4 || i === 8) await page.locator('#aGo').click();
        await expect(page.locator('#gK')).toHaveText(`Sektör ${12 - i}`);
        for (const d of yol) {
          if (ad === 'mobil') await page.locator(`#pad [data-d="${d}"]`).tap();
          else await page.keyboard.press(TUS[d]);
        }
        await expect(page.locator('#log')).toHaveClass(/on/);
        await expect(page.locator('#logS')).toContainText('Optimal');
        await tasmaYok();
        if (i === 3) {
          // Perde I'i bitirmis oyuncu: kayit durur, Perde II acilir.
          await page.reload();
          await expect(page.locator('#acts .lv.done')).toHaveCount(4);
          await expect(page.locator('[data-l="6"]')).toBeDisabled();
          await page.locator('[data-l="5"]').click();
        } else if (i < COZUM.length - 1) {
          await page.locator('#lNext').click();
        }
      }

      await page.locator('#eSil').click();
      await expect(page.locator('#logT')).toHaveText('Unutmak');
      await page.locator('#eOther').click();
      await expect(page.locator('#logT')).toHaveText('Hatırlamak');
      await page.locator('#lMenu').click();

      await page.reload();
      await expect(page.locator('#acts .lv.done')).toHaveCount(12);
      await expect(page.locator('#acts')).toContainText('YANKI saklandı.');
      await tasmaYok();
      expect(hatalar).toEqual([]);
      await page.locator('#menu a[href="/"]').click();
      await expect(page).toHaveURL(/\/$/);
    });
  });
}
