import { test, expect } from '@playwright/test';

// λ 22 saniyelik dongude iki saniye gorunur: dongu istenen simgede durdurulur.
const goster = (page, sira) => page.evaluate((n) => {
  document.querySelectorAll('.signal-glyph').forEach((g, i) => g.getAnimations().forEach((a) => {
    a.pause();
    a.currentTime = i === n ? a.effect.getTiming().delay + 900 : 0;
  }));
}, sira);
const saka = (page) => page.locator('dialog.lambda-saka');

async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) hatalar.push(m.text()); });
  await page.goto('/');
  await goster(page, 2);
  return hatalar;
}

for (const [ad, ekran] of [['masaustu', { width: 1280, height: 800 }], ['mobil', { width: 390, height: 780 }]]) {
  test(`lambda sakasi bastan sona oynar, ana sayfa oldugu gibi kalir — ${ad}`, async ({ page }) => {
    await page.setViewportSize(ekran);
    const hatalar = await ac(page);
    const once = await page.evaluate(() => [location.href, scrollY, document.body.children.length]);
    await page.locator('.signal-frame').click();
    await expect(saka(page)).toBeVisible();
    await expect(saka(page)).toHaveAttribute('data-an', 'yukle');
    await expect(page.locator('.lambda-durum')).toHaveText('Dokular yükleniyor');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect(page.locator('.lambda-mesaj')).toHaveText('Şaka şaka :)', { timeout: 15000 });
    await expect(saka(page)).toHaveCount(0);
    expect(await page.evaluate(() => [location.href, scrollY, document.body.children.length])).toEqual(once);
    expect(await page.evaluate(() => document.documentElement.classList.contains('lambda-acik'))).toBe(false);
    // Sayfa calismaya devam eder: terminal acilir.
    await page.keyboard.press('Control+k');
    await expect(page.locator('#command-shell')).toHaveAttribute('aria-hidden', 'false');
    await page.keyboard.press('Escape');
    await expect(page.locator('#command-shell')).toHaveAttribute('aria-hidden', 'true');
    await page.locator('.rail-link[href="#lab"]').click();
    await expect(page.locator('.rail-link[href="#lab"]')).toHaveClass(/is-active/);
    await expect(page.locator('#lab')).toBeInViewport();
    expect(hatalar).toEqual([]);
  });
}

test('lambda sakasi: baska simgede calismaz, Esc ve dugme hemen kapatir, yeniden acilir', async ({ page }) => {
  const hatalar = await ac(page);
  await goster(page, 1);
  await page.locator('.signal-frame').click();
  await page.waitForTimeout(300);
  await expect(saka(page)).toHaveCount(0);
  await goster(page, 2);
  await page.locator('.signal-frame').click();
  await page.keyboard.press('Escape');
  await expect(saka(page)).toHaveCount(0);
  await page.locator('.signal-frame').click();
  await page.locator('.lambda-cik').click();
  await expect(saka(page)).toHaveCount(0);
  expect(hatalar).toEqual([]);
});
