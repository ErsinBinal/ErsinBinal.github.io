import { test, expect } from '@playwright/test';

// Panel acilista listedeki ilk yaziyi editore yukler. "Yeni"ye basmadan yazilan
// kitap notu 2026-09-21'de bir makalenin uzerine kaydedildi. Artik sorulur.
const SAHTE = `
  window.__kayit = [];
  window.ConviviumBackend = {
    isConfigured: () => true,
    getSession: async () => ({ user: { id: 'u1' } }),
    isAdmin: async () => true,
    slugify: (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    fetchManagedArticles: async () => [{
      id: 'a1', slug: 'uzun', title: 'Uzun makale', summary: 'ozet', kind: 'makale',
      tags: [], meta: {}, status: 'published', published_at: '2026-06-12T15:41:00Z',
      updated_at: '2026-06-12T15:41:00Z', content_html: '<p>' + 'metin '.repeat(500) + '</p>'
    }],
    saveArticle: async (a) => { window.__kayit.push(a); return { id: 'a1' }; }
  };`;

async function ac(page) {
  await page.route('**/assets/js/supabase-client.js*', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: SAHTE }));
  await page.goto('/admin/');
  await expect(page.locator('#adminWorkspace')).toBeVisible();
}
const kayitSayisi = (page) => page.evaluate(() => window.__kayit.length);

test('turu degisen kayit onaysiz uzerine yazmaz', async ({ page }) => {
  await ac(page);
  let soru = '';
  page.on('dialog', (d) => { soru = d.message(); d.dismiss(); });
  await page.locator('.kind-option', { hasText: 'Kitap' }).click();
  await page.locator('#saveDraft').click();
  await expect.poll(() => soru).toContain('Uzun makale');
  expect(await kayitSayisi(page)).toBe(0);
});

test('siradan duzenleme soru sormadan kaydedilir', async ({ page }) => {
  await ac(page);
  let soruldu = false;
  page.on('dialog', (d) => { soruldu = true; d.dismiss(); });
  await page.locator('#saveDraft').click();
  await expect.poll(() => kayitSayisi(page)).toBe(1);
  expect(soruldu).toBe(false);
});
