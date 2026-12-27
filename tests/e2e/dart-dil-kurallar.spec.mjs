import { test, expect } from '@playwright/test';

// Arayüz dili, kurallar penceresi, Around the Clock hedefi, Cricket rakibi ve Pub düğme sesi.
const SAYFA = '/tools/dart-skorbord.html';

async function ac(page, depo = {}) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) hatalar.push(m.text()); });
  await page.addInitScript((d) => {
    for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, d[k]);
    window.__efekt = [];
    const cal = HTMLMediaElement.prototype.play;
    // Aynı ses iki yoldan da çalabilir (HTML ses öğesi, Web Audio); kaynağıyla ya da uzunluğuyla tanınır.
    HTMLMediaElement.prototype.play = function () { if (!this.muted) window.__efekt.push(/ok-tok-\d\.wav$/.test(this.src) ? 'ok' : this.src.length); return cal.apply(this); };
    const basla = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { window.__efekt.push(Math.abs(this.buffer.duration - 0.3) < 0.001 ? 'ok' : this.buffer.length); window.__hizli = (window.__hizli || 0) + 1; return basla.apply(this, a); };
  }, { 'convivium.dart.spiker': 'off', 'convivium.dart.gorunum': 'pub', ...depo });
  await page.goto(SAYFA);
  await page.waitForFunction(() => window.ConviviumDartMatch);
  return hatalar;
}
const at = (page, ...oklar) => page.evaluate((o) => o.forEach((segment) => window.ConviviumDartMatch.input({ segment })), oklar);
// Görünür olsun olmasın, sayfada kalan Türkçe metinler ("Türkçe" düğmesi hariç).
const turkce = (page) => page.evaluate(() => {
  const bul = [];
  const bak = (s) => { if (/[çğıöşüÇĞİÖŞÜ]|\b(Oyun|Hedef|Sıra|puan|tek|Maç|Iska|Kapat|Misafir)\b/.test(s) && s.trim() !== 'Türkçe') bul.push(s.trim()); };
  const g = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (g.nextNode()) if (!g.currentNode.parentNode.closest('script, style, noscript')) bak(g.currentNode.nodeValue);
  document.querySelectorAll('[aria-label], [placeholder], [title]').forEach((e) => ['aria-label', 'placeholder', 'title'].forEach((a) => bak(e.getAttribute(a) || '')));
  bak(document.title);
  return bul;
});

test('dil secimi yazilari da cevirir, hatirlar ve geri doner', async ({ page }) => {
  const hatalar = await ac(page);
  const ilk = await page.evaluate(() => document.querySelector('main').innerText);
  await page.locator('[data-spiker="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#pubBasla')).toHaveText('Start match');
  expect(await turkce(page)).toEqual([]);
  await page.locator('[data-spiker="off"]').click(); // spiker kapanınca dil değişmez
  await page.reload();
  await page.waitForFunction(() => window.ConviviumDartMatch);
  expect(await turkce(page)).toEqual([]);
  for (const m of ['x01', 'atc', 'cricket']) {
    await page.locator(`[data-mode="${m}"]`).click();
    await page.locator('#pubBasla').click();
    await at(page, 'S1', 'MISS');
    expect(await turkce(page)).toEqual([]);
    await page.locator('.pub-bilgi').click();
    expect(await turkce(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await page.locator('.pub-ayar').click();
  }
  await page.locator('[data-mode="x01"]').click();
  await page.evaluate(() => localStorage.removeItem('convivium.dart.dil'));
  await page.locator('[data-spiker="tr"]').click();
  await page.locator('[data-spiker="off"]').click();
  expect((await page.evaluate(() => document.querySelector('main').innerText)).replace(/Yeni maça başla\s+Süren maça dön/, 'Maça başla')).toBe(ilk);
  expect(hatalar).toEqual([]);
});

for (const gorunum of ['klasik', 'pub']) {
  test(`saat oyununda siradaki hedef tahtada parlar (${gorunum})`, async ({ page }) => {
    await ac(page, { 'convivium.dart.gorunum': gorunum });
    await expect(page.locator('.db-hedef-alan')).toHaveCount(0);
    await page.locator('[data-mode="atc"]').click();
    if (gorunum === 'pub') await page.locator('#pubBasla').click();
    const hedef = page.locator('.db-num.is-hedef');
    await expect(hedef).toHaveText('1');
    await expect(page.locator('.db-hedef-alan')).toBeVisible();
    await at(page, 'S1', 'T2');
    await expect(hedef).toHaveText('3');
    await at(page, 'MISS');
    await expect(hedef).toHaveText('1'); // sıra mavide
    await at(page, 'S1', 'S2', 'S3');
    await page.waitForFunction(() => atcRED.classList.contains('is-active'));
    for (let n = 3; n <= 20; n += 1) {
      await page.waitForFunction(() => atcRED.classList.contains('is-active'));
      await at(page, `S${n}`);
      if ((n - 2) % 3 === 0) { await page.waitForFunction(() => atcBLUE.classList.contains('is-active')); await at(page, 'MISS', 'MISS', 'MISS'); }
    }
    await page.waitForFunction(() => atcRED.classList.contains('is-active'));
    await expect(page.locator('.db-hedef-alan')).toBeVisible(); // orta
    await expect(hedef).toHaveCount(0);
    await at(page, 'BULL');
    await expect(page.locator('#dartOverlay')).toBeVisible();
    await expect(page.locator('.db-hedef-alan')).toHaveCount(0);
  });
}

test('kurallar secili oyunu anlatir, okunurken rakip atmaz', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const hatalar = await ac(page);
  await page.locator('.dart-status-panel [data-kural-ac]').click();
  await expect(page.locator('.dart-kurallar h2')).toHaveText('501');
  await page.locator('.dart-kurallar button').click();
  await expect(page.locator('.dart-kurallar')).toBeHidden();
  await page.locator('[data-mode="cricket"]').click();
  await page.locator('.dart-auth-blue .pub-degistir').click();
  await page.locator('#blueCpuGrid [data-cpu-id="littler"]').click();
  await page.locator('#pubBasla').click();
  await at(page, 'MISS', 'MISS', 'MISS');
  await page.locator('.pub-bilgi').click();
  await expect(page.locator('.dart-kurallar h2')).toHaveText('Cricket');
  const pip = page.locator('#cricketBadges .is-hit, #cricketBadges .is-miss');
  await page.waitForTimeout(2200);
  await expect(pip).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(pip).not.toHaveCount(0);
  expect(hatalar).toEqual([]);
});

test('cricket: iki oyuncunun puani dogru, bilgisayar puan icin atar', async ({ page }) => {
  await page.clock.install();
  await ac(page);
  const skor = () => page.evaluate(() => [cricketScoreRED.textContent, cricketScoreBLUE.textContent]);
  await page.locator('[data-mode="cricket"]').click();
  await page.locator('#pubBasla').click();
  await at(page, 'S1', 'S1', 'S1'); await page.clock.runFor(700);
  await at(page, 'T20', 'T20', 'S20'); await page.clock.runFor(700);
  expect(await skor()).toEqual(['0', '80']);
  await at(page, 'T20', 'T19', 'D19'); await page.clock.runFor(700);
  await at(page, 'T20', 'T19', 'S19'); // ikisi de kapattı: puan yok
  expect(await skor()).toEqual(['38', '80']);
  await page.clock.runFor(700);
  // Kırmızı 20'yi kapatır; bilgisayar 19'u kapatınca gerideyken yine 19'a atar.
  await page.locator('.pub-ayar').click();
  await page.locator('.dart-auth-blue .pub-degistir').click();
  await page.locator('#blueCpuGrid [data-cpu-id="littler"]').click();
  await page.evaluate(() => { Math.random = () => 0.2; }); // her atış triple
  await page.locator('#pubBasla').click();
  await at(page, 'T20', 'S20', 'MISS');
  await page.clock.runFor(4000);
  expect(await skor()).toEqual(['20', '57']); // T20 kapatır, T19 kapatır, T19 = 57
});

test('pub ayar dugmeleri ok sesi cikarir, klasikte eski ses kalir', async ({ page }) => {
  await ac(page, { 'convivium.audio.enabled': 'true' });
  const ses = () => page.evaluate(() => window.__efekt.splice(0));
  await page.locator('[data-mode="atc"]').click();
  const [ok, ...fazla] = await ses();
  expect(ok).toBe('ok');
  expect(fazla).toEqual([]); // üstüne başka efekt binmez
  for (const s of ['.dart-auth-red .pub-degistir', '#redCpuGrid [data-cpu-id="price"]', '[data-spiker="en"]', '.dart-rule-toggle', '#pubUzak', '.dart-status-panel [data-kural-ac]', '.dart-kurallar button', '#pubBasla']) {
    if (s === '.dart-rule-toggle') { await page.locator('[data-mode="x01"]').click(); await ses(); }
    await page.locator(s).click();
    const calan = await ses();
    // Maci baslatan dugmede ok sesinin ardindan spiker ve salon sesi de gelebilir.
    if (s === '#pubBasla') {
      expect(calan[0], s).toBe(ok);
      expect(calan.slice(1), s).not.toContain(ok);
    } else expect(calan, s).toEqual([ok]);
  }
  expect(await page.evaluate(() => window.__hizli)).toBeGreaterThan(5); // gecikmesiz yol kullanılıyor
  await page.locator('.pub-ayar').click();
  await page.locator('[data-gorunum-sec="klasik"]').click();
  await ses();
  await page.locator('[data-spiker="tr"]').click();
  const klasik = await ses();
  expect(klasik.length).toBe(1);
  expect(klasik[0]).not.toBe(ok);
});

test('"?" isareti yerlesimi kaydirmaz', async ({ page }) => {
  for (const ekran of [{ width: 360, height: 640 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(ekran);
    for (const gorunum of ['klasik', 'pub']) {
      await ac(page);
      await page.locator(`[data-gorunum-sec="${gorunum}"]`).click();
      const olc = () => page.evaluate(() => [...document.querySelectorAll('.dart-mode-btn, #pubIska, #pubTus, #dartBoardSvg')].filter((e) => e.getClientRects().length).map((e) => {
        const k = e.getBoundingClientRect();
        return [k.x, k.y + scrollY, k.width, k.height].map(Math.round).join();
      }));
      const karsilastir = async () => {
        const var_ = await olc();
        const stil = await page.addStyleTag({ content: '.dart-bilgi { display: none !important; }' });
        expect(await olc()).toEqual(var_);
        await stil.evaluate((e) => e.remove());
      };
      await karsilastir();
      if (gorunum === 'pub') { await page.locator('#pubBasla').click(); await karsilastir(); }
      if (ekran.width > 900 && gorunum === 'klasik') {
        const y = await page.evaluate(() => ['[data-mode="x01"]', '[data-spiker="tr"]'].map((q) => document.querySelector(q).getBoundingClientRect().y));
        expect(Math.abs(y[0] - y[1])).toBeLessThan(1);
      }
    }
  }
});
