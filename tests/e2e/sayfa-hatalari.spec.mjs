import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Sitemap'teki HER sayfa acilir; yakalanmamis bir JS hatasi (pageerror)
// testi dusurur. Satir ici binlerce satirlik oyun/oracle betikleri baska
// hicbir kapidan gecmiyor: sozdizimi check-syntax'ta, calisma hatasi burada.
//
// Liste diskteki sitemap.xml'den okunur ve SITE_BASE'e gore gezilir;
// yerel sunucuda da canlida da ayni sayfalar.
// Disarida tutulanlar: ucuncu taraf ag kesintileri (CDN, Supabase, Worker)
// — bunlar sayfanin kendi hatasi degil.
//
// Uyelik kapili sayfalar (oyunlar, araclar) oturumsuz ziyaretciyi satir ici
// betikleri CALISMADAN giris sayfasina yollar; o zaman test hicbir sey
// gormez. Bu yuzden sessionStorage'a SAHTE bir oturum konur: imzasi gecersiz,
// Supabase her istegi reddeder. Uretime yazma olmasin diye Supabase'e giden
// GET disi her istek ve olcum sayaci tarayicida karsilanir.

const ORIGIN = 'https://ersinbinal.github.io';
const sitemap = readFileSync(new URL('../../sitemap.xml', import.meta.url), 'utf8');
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1])
  .filter((loc) => loc.startsWith(ORIGIN))
  .map((loc) => loc.slice(ORIGIN.length) || '/');

// Ag kaynakli, sayfanin kodundan bagimsiz hatalar.
const NETWORK_NOISE = [
  /Failed to fetch/i,
  /NetworkError/i,
  /Load failed/i,
  /net::ERR_/i,
  /The user aborted a request/i,
  /AbortError/i,
  /supabase.*(is not defined|undefined)/i
];

const FAKE_SESSION = {
  access_token: 'e2e.sahte.jwt',
  refresh_token: 'e2e-sahte',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: 4102444800, // 2100-01-01: SDK yenilemeye kalkmasin
  user: {
    id: '00000000-0000-4000-8000-000000000000',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'e2e@example.invalid',
    app_metadata: {},
    user_metadata: {}
  }
};

test.describe('Sitemap: sayfalar hatasiz acilir', () => {
  test('sitemap bos degil', () => {
    expect(paths.length).toBeGreaterThan(5);
  });

  for (const path of paths) {
    test(`${path} yakalanmamis JS hatasi yok`, async ({ page }) => {
      await page.addInitScript((session) => {
        try { sessionStorage.setItem('convivium-auth-session', JSON.stringify(session)); } catch {}
      }, FAKE_SESSION);
      // Yazma yok: Supabase'e GET disi her istek burada biter.
      await page.route(/\.supabase\.co\//, (route) => {
        const method = route.request().method();
        if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return route.continue();
        return route.fulfill({ status: 401, contentType: 'application/json', body: '{"message":"e2e: yazma kapali"}' });
      });
      const errors = [];
      page.on('pageerror', (error) => {
        const text = `${error.name || 'Error'}: ${error.message}`;
        if (NETWORK_NOISE.some((re) => re.test(text))) return;
        errors.push(text);
      });

      const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `${path} HTTP durumu`).toBeLessThan(400);
      // Ertelenmis betikler, load ve ilk zamanlayicilar calissin.
      await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1200);

      expect(errors, `${path} sayfa hatalari`).toEqual([]);
    });
  }
});
