import { test, expect } from '@playwright/test';

const ac = async (page, ekran = { width: 1280, height: 800 }) => {
  await page.setViewportSize(ekran);
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) hatalar.push(m.text()); });
  await page.goto('/');
  await page.locator('#cvm').scrollIntoViewIfNeeded();
  return hatalar;
};
const secili = (page) => page.locator('.cvm-yazi strong');

test('CVM-80: bantlar, klavye ve calistir dugmesi', async ({ page }) => {
  const hatalar = await ac(page);
  await expect(page.locator('#cvm-oyun a')).toHaveCount(11);
  await page.locator('#cvm-oyun a', { hasText: 'Yankı Protokolü' }).hover();
  await expect(secili(page)).toHaveText('Yankı Protokolü');
  await expect(page.locator('.cvm-komut')).toHaveText('> çalıştır yanki-protokolu');
  await expect(page.locator('a.cvm-calistir')).toHaveAttribute('href', '/games/yanki-protokolu.html');

  await page.locator('#cvm-t-arac').click();
  await expect(page.locator('#cvm-arac a')).toHaveCount(8);
  await expect(page.locator('#cvm-oyun')).toBeHidden();
  await expect(page.locator('.cvm-resim svg')).toBeVisible();
  await page.locator('#cvm-arac a').first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(secili(page)).toHaveText('Cyber Barista');
  await page.keyboard.press('3');
  await expect(page.locator('#cvm-t-komut')).toBeFocused();
  await expect(secili(page)).toHaveText('pipe');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#cvm-t-oyun')).toHaveAttribute('aria-selected', 'true');

  await page.locator('.cvm-renk').click();
  await expect(page.locator('#cvm')).toHaveClass(/kehribar/);

  await page.locator('#cvm-t-komut').click();
  await page.locator('button.cvm-calistir').click();
  await expect(page.locator('#command-shell')).toHaveAttribute('aria-hidden', 'false');
  await expect(page.locator('#command-output')).toContainText('pipe');
  expect(hatalar).toEqual([]);
});

test('CVM-80: sayfa kayarken duran fare secimi degistirmez', async ({ page }) => {
  await ac(page);
  await page.waitForTimeout(800);
  await page.locator('#cvm-oyun a').nth(5).hover();
  const ad = await page.locator('#cvm-oyun a').nth(5).textContent();
  await expect(secili(page)).toHaveText(ad);
  await page.evaluate(() => scrollBy({ top: 70, behavior: 'instant' }));
  await page.waitForTimeout(500);
  await expect(secili(page)).toHaveText(ad);
});

test('CVM-80: butun baglantilar ve goruntuler var', async ({ page, request }) => {
  await ac(page);
  const adresler = await page.locator('.cvm-liste a').evaluateAll((l) => l.map((a) => a.getAttribute('href')));
  const resimler = adresler.filter((a) => a.startsWith('/games/')).map((a) => a.replace('/games/', '/assets/img/lab/').replace('.html', '.webp'));
  expect(adresler).toHaveLength(19);
  for (const adres of [...adresler, ...resimler]) expect((await request.get(adres)).status(), adres).toBe(200);
});

test.describe('dokunmatik', () => {
  test.use({ hasTouch: true });
  test('CVM-80: ilk dokunus secer, ikincisi acar; sayfa yana tasmaz', async ({ page }) => {
    const hatalar = await ac(page, { width: 390, height: 844 });
    const oyun = page.locator('#cvm-oyun a', { hasText: 'Neon River' });
    await oyun.tap();
    await expect(secili(page)).toHaveText('Neon River');
    expect(new URL(page.url()).pathname).toBe('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator('#cvm-t-komut').tap();
    await page.locator('#cvm-komut button').nth(1).tap();
    await expect(secili(page)).toHaveText('outrun');
    await expect(page.locator('#command-shell')).toHaveAttribute('aria-hidden', 'true');
    await page.locator('#cvm-t-oyun').tap();
    await oyun.tap();
    await oyun.tap();
    await page.waitForURL(/neon-river/);
    expect(hatalar).toEqual([]);
  });
});

test('ana sayfa: bilgi seridi yazinin ustune binmez', async ({ page }) => {
  for (const width of [1024, 1280, 1536]) {
    await ac(page, { width, height: 800 });
    const [serit, giris] = await Promise.all(['.system-hud', '#origin'].map((s) => page.locator(s).boundingBox()));
    expect(serit.y + serit.height, `${width}px`).toBeLessThanOrEqual(giris.y + 1);
  }
});

test('ana sayfa: harita soldaki menude, map komutu yaziyla cevap verir', async ({ page }) => {
  const hatalar = await ac(page);
  await expect(page.locator('#map')).toHaveCount(0);
  await expect(page.locator('.rail-link[href="#lab"]')).toHaveClass(/is-visited/);
  await expect(page.locator('.rail-link[href="#hidden"]')).toHaveClass(/is-locked/);
  await page.locator('#command-launch').click();
  await page.locator('#command-input').fill('map');
  await page.locator('#command-input').press('Enter');
  await expect(page.locator('#command-output')).toContainText('● 02 Lab');
  await expect(page.locator('#command-output')).toContainText('05 ???');
  await page.locator('#command-input').press('Escape');
  await page.locator('#hidden').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('.rail-link[href="#hidden"]')).toHaveClass(/is-active/);
  expect(await page.locator('.rail-progress').evaluate((e) => e.style.getPropertyValue('--rail-progress'))).toBe('100%');
  expect(hatalar).toEqual([]);
});

test('ana sayfa: uc nokta menusu acilir, Esc kapatir', async ({ page }) => {
  await ac(page);
  const dugme = page.locator('#lab .gate-toggle');
  await expect(page.locator('#lab-drawer')).toBeHidden();
  await dugme.click();
  await expect(page.locator('#lab-drawer')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#lab-drawer')).toBeHidden();
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
});
