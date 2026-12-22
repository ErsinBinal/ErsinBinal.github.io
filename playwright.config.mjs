import { defineConfig, devices } from '@playwright/test';

/**
 * E2E akis testleri. Varsayilan hedef canli site; SITE_BASE ile degistirilebilir.
 * CI (flow-check) push edilen commit'i yerel sunucuyla test eder:
 *   node tests/smoke/serve-static.mjs 8080 & SITE_BASE=http://127.0.0.1:8080 npm run test:e2e
 * Calistir:  npm run test:e2e
 * Tam kayit akisini da denemek icin (PROD'da gercek kullanici olusturur!):
 *   RUN_SIGNUP=1 TEST_EMAIL=... TEST_PASSWORD=... npm run test:e2e
 */
export default defineConfig({
  testDir: './tests/e2e',
  // exFAT/macOS diskleri her dosyanin yanina ._ meta dosyasi birakir.
  testIgnore: '**/._*',
  timeout: 45000,
  expect: { timeout: 10000 },
  fullyParallel: true,
  // CI'da her push'ta kosar; zamanlamaya bagli tek bir takilma isi
  // kirmizi yapmasin. Yeniden denemede iz (trace) kaydedilir.
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: (process.env.SITE_BASE || 'https://ersinbinal.github.io').replace(/\/$/, ''),
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ]
});
