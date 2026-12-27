import { test, expect } from '@playwright/test';

// Politika: oyunlar ve rituel araclari girissiz acilir; giris yalniz kayit icin.
const SAYFALAR = [
  '/games/ash-runner.html', '/games/ash-runner-2.html', '/games/crude-buster.html',
  '/games/cyberpunk-logic-game.html', '/games/neon-river.html', '/games/neon-serpent.html',
  '/games/three-body-signal.html', '/games/universe-2.html',
  '/games/yanki-protokolu.html', '/games/dort-saniye.html', '/games/tik-isil.html', '/games/kul-hatti-neo.html',
  '/tools/barista.html', '/tools/bartender.html', '/tools/dart-skorbord.html',
  '/tools/demir-at.html', '/tools/ekol-aynasi.html', '/tools/paradox-terminal.html',
  '/tools/the-realists-bar.html'
];

for (const yol of SAYFALAR) {
  test(`${yol} girissiz acilir`, async ({ page }) => {
    await page.goto(yol);
    // auth-gate.js kullanmayan sayfalar da var; varsa karari beklenir.
    await page.waitForLoadState('load');
    await page.evaluate(() => Promise.race([
      window.ConviviumActivity?.ready, new Promise((r) => setTimeout(r, 5000))
    ]));
    expect(new URL(page.url()).pathname).toBe(yol);
    await expect(page.locator('html')).not.toHaveClass(/auth-locking/);
    await expect(page.locator('body')).toBeVisible();
  });
}

test('girissiz skor kaydi sunucuya gitmez, hata loglamaz', async ({ page }) => {
  const uyari = [];
  page.on('console', (m) => { if (/score could not be saved/.test(m.text())) uyari.push(m.text()); });
  await page.goto('/games/universe-2.html');
  await page.waitForFunction(() => window.ConviviumActivity?.ready);
  await page.evaluate(async () => {
    await window.ConviviumActivity.ready;
    await window.ConviviumActivity.recordGameScore({ game_key: 'universe-2', score: 1 });
  });
  expect(uyari).toHaveLength(0);
});
