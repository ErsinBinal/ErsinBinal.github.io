import { test, expect } from '@playwright/test';

// Yerel/otomasyon kosulari canli site_events tablosuna yazmamali; 2026-12'de
// tek bir test gunu ziyaret nabzina 600'den fazla sahte kayit eklemisti.
test('otomasyon ziyareti olcume yazilmaz', async ({ page }) => {
  const yazimlar = [];
  await page.route('**/rest/v1/site_events*', (route) => {
    if (route.request().method() === 'POST') yazimlar.push(route.request().url());
    return route.fulfill({ status: 201, body: '' });
  });
  await page.goto('/');
  await page.waitForFunction(() => window.ConviviumBackend?.recordSiteEvent);
  expect(await page.evaluate(() => {
    sessionStorage.clear();
    return window.ConviviumBackend.recordSiteEvent('home.view');
  })).toBe(false);
  expect(yazimlar).toHaveLength(0);
});
