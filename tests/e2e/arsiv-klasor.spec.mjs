import { test, expect } from '@playwright/test';

for (const [ad, ekran] of [['masaustu', { width: 1280, height: 800 }], ['mobil', { width: 390, height: 780 }]]) {
  test(`arsiv klasorleri: kapali baslar, acilir, tiklanan klasor yerinden oynamaz — ${ad}`, async ({ page }) => {
    await page.setViewportSize(ekran);
    const hatalar = [];
    page.on('pageerror', (e) => hatalar.push(e.message));
    await page.goto('/');
    const klasor = page.locator('.klasor');
    await expect(klasor).toHaveCount(6);
    await expect(page.locator('.klasor[open]')).toHaveCount(0);
    await klasor.nth(0).locator('summary').click();
    await expect(klasor.nth(0).locator('a').first()).toBeVisible();
    await page.waitForTimeout(700); // acilma gecisi bitsin
    const ikinci = klasor.nth(1).locator('summary');
    await ikinci.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(300);
    const yer = () => ikinci.evaluate((e) => Math.round(e.getBoundingClientRect().y));
    const once = await yer();
    await ikinci.click();
    await expect(page.locator('.klasor[open]')).toHaveCount(2);
    await expect(klasor.nth(1).locator('a').last()).toBeVisible();
    await page.waitForTimeout(700);
    expect(Math.abs(await yer() - once)).toBeLessThanOrEqual(2);
    // Klavye: Enter kapatir.
    await ikinci.press('Enter');
    await expect(page.locator('.klasor[open]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(hatalar).toEqual([]);
  });
}

test('arsiv klasorleri: Lab\'daki her sayfa arsivde de var, sayilar dogru', async ({ page }) => {
  await page.goto('/');
  const { eksik, yanlis } = await page.evaluate(() => {
    const arsiv = [...document.querySelectorAll('.klasor a')].map((a) => a.getAttribute('href'));
    return {
      eksik: [...document.querySelectorAll('.cvm-liste a')].map((a) => a.getAttribute('href')).filter((h) => !arsiv.includes(h)),
      yanlis: [...document.querySelectorAll('.klasor')].filter((k) => parseInt(k.querySelector('.klasor-sayi').textContent, 10) !== k.querySelectorAll('li').length).length
    };
  });
  expect(eksik).toEqual([]);
  expect(yanlis).toBe(0);
});
