import { test, expect } from '@playwright/test';

// Dart spikeri: anonslar doğru kayıtla gelir, site sesi kapatılınca susar,
// tur sonunda efekt spikerle üst üste binmez, salon uğultusu maçtan sonra kesilir.
const SAYFA = '/tools/dart-skorbord.html';

async function ac(page, depo = {}) {
  const kayit = [];
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) hatalar.push(m.text()); });
  page.on('request', (r) => {
    const m = /\/assets\/audio\/dart\/(.+)\.mp3$/.exec(r.url());
    if (m) kayit.push(m[1]);
  });
  await page.addInitScript((d) => {
    for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, d[k]);
    window.__dongu = { acilan: 0, biten: 0 };
    const basla = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) {
      if (this.loop) {
        window.__dongu.acilan += 1;
        this.addEventListener('ended', () => { window.__dongu.biten += 1; });
      }
      return basla.apply(this, a);
    };
    window.__efekt = [];
    document.addEventListener('DOMContentLoaded', () => {
      const ses = window.ConviviumAudio;
      const cal = ses.play;
      ses.play = (ad) => { window.__efekt.push(ad); return cal(ad); };
    });
  }, { 'convivium.dart.gorunum': 'klasik', ...depo });
  await page.goto(SAYFA);
  await page.waitForFunction(() => window.ConviviumDartSpiker);
  return { kayit, hatalar };
}
const at = async (page, ...oklar) => {
  for (const o of oklar) await page.locator(`.dart-controls [data-segment="${o}"]`).click();
};
const efektler = (page) => page.evaluate(() => window.__efekt.splice(0));

test('tur toplami okunur, tur sonunda efekt susar', async ({ page }) => {
  const { kayit, hatalar } = await ac(page, { 'convivium.audio.enabled': 'true' });
  await at(page, 'S20', 'S20', 'S20');
  await expect.poll(() => kayit).toContain('tr/s60');
  expect(await efektler(page)).toEqual(['app.score', 'app.score']);
  await page.locator('[data-spiker="off"]').click();
  await at(page, 'S20', 'S20', 'S20');
  expect(await efektler(page)).toEqual(['app.score', 'app.score', 'app.score']);
  expect(hatalar).toEqual([]);
});

test('audio off spikeri susturur, yeniden acilinca doner', async ({ page }) => {
  const { kayit } = await ac(page);
  await at(page, 'S20', 'S20', 'S20');
  await expect.poll(() => kayit).toContain('tr/s60');
  const dugme = page.locator('[data-sfx-toggle]');
  await dugme.click(); // ilk basış açar
  await expect(dugme).toHaveText('audio on');
  await page.waitForTimeout(800); // düğmenin çift dokunma koruması
  await dugme.click();
  await expect(dugme).toHaveText('audio off');
  await expect(page.locator('.dart-spiker-note')).toContainText('Site sesi kapalı');
  await expect.poll(() => page.evaluate(() => window.__dongu.biten)).toBe(1);
  kayit.length = 0;
  await at(page, 'T20', 'S20', 'S20');
  await page.waitForTimeout(600);
  expect(kayit).toEqual([]);
  await page.reload();
  await page.waitForFunction(() => window.ConviviumDartSpiker);
  expect(await page.evaluate(() => window.ConviviumDartSpiker.isOn())).toBe(false);
  await page.locator('[data-sfx-toggle]').click();
  expect(await page.evaluate(() => window.ConviviumDartSpiker.isOn())).toBe(true);
});

test('mac sonu okunur, salon ugultusu kesilir', async ({ page }) => {
  const { kayit, hatalar } = await ac(page, { 'convivium.audio.enabled': 'true' });
  const gir = async (n) => {
    await page.locator('#keyboardInput').fill(String(n));
    await page.locator('#keyboardInput').press('Enter');
  };
  const tur = async (...n) => { for (const x of n) await gir(x); await page.waitForTimeout(1500); };
  for (const [k, m] of [[60, 20], [60, 20]]) { await tur(k, k, k); await tur(m, m, m); }
  await tur(25, 20, 20); await tur(20, 20, 20); // kırmızı 76
  await tur(20, 20, 0); await tur(20, 20, 20); // kırmızı 36
  await expect.poll(() => kayit).toContain('tr/n36');
  await efektler(page);
  expect(await page.evaluate(() => window.__dongu)).toEqual({ acilan: 1, biten: 0 });
  await gir(36);
  await expect.poll(() => kayit).toContain('tr/win-red');
  expect(await efektler(page)).toEqual([]);
  await expect.poll(() => page.evaluate(() => window.__dongu.biten), { timeout: 20000 }).toBe(1);
  expect(hatalar).toEqual([]);
});
