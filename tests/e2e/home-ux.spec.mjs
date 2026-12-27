import { test, expect } from '@playwright/test';

test.describe('Ana sayfa UX sozlesmesi', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('kapalı terminal odak almaz; TEMIZ acilis uzun rehberi basmaz', async ({ page }) => {
    const shell = page.locator('#command-shell');
    await expect(shell).toHaveAttribute('aria-hidden', 'true');
    expect(await shell.evaluate((node) => node.inert)).toBe(true);
    expect(await page.evaluate(() => performance.getEntriesByType('resource')
      .every(({ name }) => !/smoke-particles|explosion-sheet|character-sheet/i.test(name)))).toBe(true);

    await page.locator('#command-launch').click();
    await expect(shell).toHaveAttribute('aria-hidden', 'false');
    expect(await shell.evaluate((node) => node.inert)).toBe(false);
    // Buton artik "rehberli" demiyor (CMD / Terminal), o yuzden 20+ satirlik
    // rehberi de zorla basmiyor: panelin ust satirlari yukari kacmasin.
    // NOT: "BASLANGIC / TERMINAL READY" acilis animasyonunun degil, `basla`
    // REHBERININ basligiydi — rehber kosmayinca dogal olarak yok.
    await page.waitForTimeout(1200);
    await expect(page.locator('#command-output')).toContainText('yardım: help');
    await expect(page.locator('#command-output')).not.toContainText('Burası komut yazarak gezdiğin bir site.');
    await expect(page.locator('#command-output')).not.toContainText('] basla');

    await page.locator('#command-input').press('Escape');
    await expect(shell).toHaveAttribute('aria-hidden', 'true');
    expect(await shell.evaluate((node) => node.inert)).toBe(true);
  });

  test('kamusal yan rotalar giris istemeden klavye erisimine acilir', async ({ page }) => {
    const gate = page.locator('#index');
    const toggle = gate.locator('.gate-toggle');
    const drawer = page.locator('#index-drawer');
    await toggle.click();
    await expect(gate).toHaveClass(/is-open/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(drawer).toHaveAttribute('aria-hidden', 'false');
    expect(await drawer.evaluate((node) => node.inert)).toBe(false);
    expect(page.url()).not.toContain('/account/auth.html');
  });

  test('serbest metin onaysiz Oracle agina gonderilmez', async ({ page }) => {
    let oracleRequests = 0;
    page.on('request', (request) => {
      // Yalniz soru kanali sayilir. `origin-beacon.js` ayni Worker'a bos
      // zamanda bir pixel (GET /beacon) yolluyor; onu da saymak testi
      // zamanlamaya bagli kiliyordu (precache hafifleyince idle erken gelir).
      const url = new URL(request.url());
      if (!url.hostname.startsWith('convivium-oracle.')) return;
      if (url.pathname === '/beacon') return;
      oracleRequests += 1;
    });
    await page.locator('#command-launch').click();
    await page.locator('#command-input').fill('Bugün hangi varsayımı test etmeliyim?');
    await page.locator('#command-input').press('Enter');
    await expect(page.locator('#command-output')).toContainText('Oracle\'a sorayım mı?');
    expect(oracleRequests).toBe(0);
    await page.locator('#command-input').fill('oracle no');
    await page.locator('#command-input').press('Enter');
    await expect(page.locator('#command-output')).toContainText('sorundan vazgeçildi');
  });

  test('gizli oda hesapla degil rituel sirasi ile acilir', async ({ page }) => {
    await page.locator('#command-launch').click();
    const input = page.locator('#command-input');
    for (const command of ['signal', 'oracle', 'manifest', 'unlock hidden']) {
      await input.fill(command);
      await input.press('Enter');
    }
    await expect(page.locator('#hidden')).toHaveClass(/is-unlocked/);
    await expect(page.locator('#hidden .sealed-content')).toBeVisible();
    await expect(page.locator('#hidden .sealed-feedback')).toContainText('oda açık');
  });

  test('320px mobilde ray sabit, giris okunur ve yatay tasma yoktur', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.reload();
    const railPosition = await page.locator('.journey-rail').evaluate((node) => getComputedStyle(node).position);
    expect(railPosition).toBe('sticky');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.locator('#mobile-command-button').click();
    const inputSize = await page.locator('#command-input').evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
    // Olcek animasyonu bitmeden olcum 43.9999 verebiliyor; yarim piksel tolerans.
    const closeBox = await page.locator('#command-close').boundingBox();
    expect(inputSize).toBeGreaterThanOrEqual(16);
    expect(Math.round(closeBox?.width)).toBeGreaterThanOrEqual(44);
    expect(Math.round(closeBox?.height)).toBeGreaterThanOrEqual(44);
  });

  test('acilis perdesi tiklamayi yutmaz ve ayni sekmede bir kez oynar', async ({ page }) => {
    // Perde DOM'dan cabuk kalkiyor; kural kendi eklenen bir ogede olculur ki
    // iddia zamanlamaya bagli olarak sessizce atlanmasin.
    const pointerEvents = await page.evaluate(() => {
      document.getElementById('page-loader')?.remove();
      const node = document.createElement('div');
      node.className = 'page-loader';
      document.body.append(node);
      const value = getComputedStyle(node).pointerEvents;
      node.remove();
      return value;
    });
    expect(pointerEvents).toBe('none');
    await page.reload();
    await expect(page.locator('#page-loader')).toHaveCount(0);
  });

  test('terminal oyunlari ilk yukte inmez; ilk komutta yuklenip calisir', async ({ page }) => {
    const loaded = (name) => page.evaluate((needle) => performance.getEntriesByType('resource')
      .some(({ name: url }) => url.includes(needle)), name);
    await page.waitForLoadState('load');
    for (const name of ['pipe-90.js', 'outrun-86.js', 'screen-saver.js', 'home/radio.js', 'deb-companion.js']) {
      expect(await loaded(name), `${name} eager yuklenmemeli`).toBe(false);
    }
    await page.locator('#command-launch').click();
    await page.locator('#command-input').fill('pipe');
    await page.locator('#command-input').press('Enter');
    await expect(page.locator('#command-output')).toContainText('PIPE-90');
    expect(await loaded('pipe-90.js')).toBe(true);
    await page.locator('#command-input').fill('radio next');
    await page.locator('#command-input').press('Enter');
    await expect(page.locator('#command-output')).toContainText('radio: istasyon');
  });

  test('Lab ve Arsiv yalniz komutla bulunan rotalari da listeler', async ({ page }) => {
    for (const href of ['/games/neon-serpent.html', '/games/ash-runner-2.html', '/holo/', '/arsiv/']) {
      await expect(page.locator(`main a[href="${href}"]`).first()).toBeAttached();
    }
  });
});
