import { test, expect } from '@playwright/test';

test('ana sayfa: uyelik isteyen ogeler etiketli, ilk Oyna girissiz acilir', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[href="/account/dashboard.html"] .uyelik-notu')).toContainText('üyelik gerekir');
  await expect(page.locator('.project-row[href="/games/crude-buster.html"] .uyelik-notu')).toContainText('online: üyelik gerekir');
  const ilk = page.locator('.route-link', { hasText: 'Oyna' }).first();
  await expect(ilk).toContainText('üyelik gerekmez');
  await page.goto(await ilk.getAttribute('href'));
  await page.waitForLoadState('networkidle');
  expect(page.url()).not.toContain('/account/auth');
});

test('uyelik sayfasi: uc maddelik kutu formdan once gelir', async ({ page }) => {
  await page.goto('/account/auth.html');
  const kutu = page.locator('.auth-acilan');
  await expect(kutu.locator('li')).toHaveCount(3);
  const [k, f] = [await kutu.boundingBox(), await page.locator('#signInForm').boundingBox()];
  expect(k.y + k.height).toBeLessThanOrEqual(f.y);
});

test('bozuk yazi adresi dogru sayfaya gider', async ({ page }) => {
  const eski = 'fiyatin-o-tesinde-gelir-yo-netiminin-gizli-diliyle-stratejiyi-o-g-ren-hatirla';
  await page.goto(`/y/${eski}.html`);
  await expect(page).toHaveURL(/\/y\/fiyatin-otesinde-gelir-yonetiminin-gizli-dili-giris\.html$/);
  await expect(page.locator('h1')).toContainText('Giriş');
});
