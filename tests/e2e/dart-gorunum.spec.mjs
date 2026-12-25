import { test, expect } from '@playwright/test';

// Skorbordun iki görünümü aynı puanlama kodunu kullanır: Klasik (tek sayfa), Pub (kur, sonra oyna).
const SAYFA = '/tools/dart-skorbord.html';

async function ac(page, gorunum) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) hatalar.push(m.text()); });
  await page.addInitScript((g) => {
    localStorage.setItem('convivium.dart.spiker', 'off');
    if (g && !localStorage.getItem('convivium.dart.gorunum')) localStorage.setItem('convivium.dart.gorunum', g);
  }, gorunum);
  await page.goto(SAYFA);
  await page.waitForFunction(() => window.ConviviumDartMatch);
  return hatalar;
}
// Tahtadaki gerçek noktaya dokunur: üst üste binen süs katmanı girişi engellememeli.
async function vur(page, yaricap, derece) {
  const [x, y] = await page.evaluate(([r, d]) => {
    const t = (d * Math.PI) / 180;
    const p = new DOMPoint(r * Math.sin(t), -r * Math.cos(t))
      .matrixTransform(document.getElementById('dartBoardSvg').getScreenCTM());
    return [p.x, p.y];
  }, [yaricap, derece]);
  await page.mouse.click(x, y);
}
const skor = (page) => page.evaluate(() => [scoreRED.textContent, scoreBLUE.textContent]);

for (const ekran of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
  test(`pub: mac tek ekrana sigar ve tahta dogru sayar (${ekran.width})`, async ({ page }) => {
    await page.setViewportSize(ekran);
    const hatalar = await ac(page, 'pub');
    await expect(page.locator('#dartBoardSvg')).toBeHidden();
    await page.locator('#pubBasla').click();
    await expect(page.locator('#dartBoardSvg')).toBeVisible();
    await vur(page, 103, 0); // T20
    await vur(page, 166, 90); // D6
    await vur(page, 134, 180); // S3
    expect(await skor(page)).toEqual(['426', '501']);
    await expect(page.locator('.pub-oklar > g')).toHaveCount(3);
    await page.waitForFunction(() => cardBLUE.classList.contains('is-active'));
    await vur(page, 19, 0); // 25
    await page.locator('#pubIska').click();
    expect(await skor(page)).toEqual(['426', '476']);
    await expect(page.locator('.pub-oklar > g')).toHaveCount(2);
    await page.locator('#undoButton').click();
    await expect(page.locator('.pub-oklar > g')).toHaveCount(1);
    for (const m of ['x01', 'atc', 'cricket']) {
      if (m !== 'x01') {
        await page.locator('.pub-ayar').click();
        await page.locator(`[data-mode="${m}"]`).click();
        await page.locator('#pubBasla').click();
        await vur(page, 134, 18); // S1
      }
      expect(await page.evaluate(() => [
        document.documentElement.scrollHeight - innerHeight,
        document.documentElement.scrollWidth - innerWidth
      ])).toEqual([0, 0]);
    }
    expect(hatalar).toEqual([]);
  });
}

test('gorunum degisince mac surer ve secim hatirlanir', async ({ page }) => {
  const hatalar = await ac(page, 'klasik');
  await page.locator('.dart-controls [data-segment="T20"]').click();
  await page.locator('[data-gorunum-sec="pub"]').click();
  expect((await skor(page))[0]).toBe('441');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-gorunum', 'pub');
  await page.locator('[data-gorunum-sec="klasik"]').click();
  await expect(page.locator('#dartBoardSvg')).toBeVisible();
  await expect(page.locator('.pub-basla')).toBeHidden();
  await expect(page.locator('.pub-alt')).toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('pub: bilgisayar rakip baslamadan atmaz, ayarlara donunce durur', async ({ page }) => {
  await ac(page, 'pub');
  await page.locator('.dart-auth-red .pub-degistir').click();
  await page.locator('#redCpuGrid [data-cpu-id="littler"]').click();
  await page.waitForTimeout(1300);
  expect(await page.evaluate(() => window.ConviviumDartMatch.turnValues())).toEqual([]);
  await page.locator('#pubBasla').click();
  await expect(page.locator('#labelRED')).toHaveText('Luke Littler');
  await expect(page.locator('.pub-oklar > g')).not.toHaveCount(0);
  await page.locator('.pub-ayar').click();
  const n = await page.evaluate(() => window.ConviviumDartMatch.turnValues().length);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => window.ConviviumDartMatch.turnValues().length)).toBe(n);
  await page.locator('#pubDon').click();
  await page.waitForFunction(() => cardBLUE.classList.contains('is-active'));
});

test('pub: tuslarla giris ve mac sonu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ac(page, 'pub');
  await page.locator('#pubBasla').click();
  await page.locator('#pubTus').click();
  const tur = async (...n) => {
    for (const x of n) { await page.locator('#keyboardInput').fill(String(x)); await page.locator('#keyboardInput').press('Enter'); }
  };
  const bekle = (k) => page.waitForFunction((i) => document.getElementById(i).classList.contains('is-active'), k);
  for (let i = 0; i < 2; i += 1) { await tur(60, 60, 60); await bekle('cardBLUE'); await tur(20, 20, 20); await bekle('cardRED'); }
  await tur(60, 57, 24);
  await expect(page.locator('#dartOverlay')).toBeVisible();
  await page.locator('#overlayResetButton').click();
  expect(await skor(page)).toEqual(['501', '501']);
});

test('pub: spiker ve efektler calar', async ({ page }) => {
  const kayit = [];
  page.on('request', (r) => {
    const m = /\/assets\/audio\/dart\/(.+)\.mp3$/.exec(r.url());
    if (m) kayit.push(m[1]);
  });
  await page.addInitScript(() => {
    localStorage.setItem('convivium.dart.gorunum', 'pub');
    localStorage.setItem('convivium.audio.enabled', 'true');
    window.__efekt = 0;
    const cal = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.__efekt += 1; return cal.apply(this); };
    const basla = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer.sampleRate === 22050) window.__efekt += 1; return basla.apply(this, a); };
  });
  await page.goto(SAYFA);
  await page.waitForFunction(() => window.ConviviumDartMatch);
  await page.locator('#pubBasla').click();
  await expect.poll(() => kayit).toContain('tr/start-red');
  const once = await page.evaluate(() => window.__efekt);
  await vur(page, 134, 0);
  expect(await page.evaluate(() => window.__efekt)).toBeGreaterThan(once);
  await vur(page, 134, 0);
  await vur(page, 134, 0);
  await expect.poll(() => kayit).toContain('tr/s60');
});
