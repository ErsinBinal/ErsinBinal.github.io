import { test, expect } from '@playwright/test';

// Gercek Supabase kanalina baglanilmaz: soket tarayicida karsilanir.
const kanal = 'realtime:sayac:site';
async function sahteKanal(context, baslangic) {
  const durum = { kisi: { ...baslangic }, soketler: [], izler: 0 };
  const herkese = (ileti) => durum.soketler.forEach((s) => s.send(JSON.stringify({ topic: kanal, ref: null, ...ileti })));
  await context.routeWebSocket(/realtime\/v1\/websocket/, (ws) => {
    let ad = '';
    ws.onMessage((ham) => {
      const m = JSON.parse(ham);
      if (m.topic !== kanal) return;
      const yanit = (event, payload, ref = null) => ws.send(JSON.stringify({ topic: kanal, event, payload, ref }));
      if (m.event === 'phx_join') {
        ad = m.payload.config.presence.key;
        durum.soketler.push(ws);
        yanit('phx_reply', { status: 'ok', response: {} }, m.ref);
        yanit('presence_state', durum.kisi);
      } else if (m.payload.event === 'track') {
        durum.izler += 1;
        durum.yuk = m.payload.payload;
        durum.kisi[ad] = { metas: [{}] };
        herkese({ event: 'presence_diff', payload: { joins: { [ad]: { metas: [{}] } }, leaves: {} } });
      }
    });
    ws.onClose(() => {
      durum.soketler = durum.soketler.filter((s) => s !== ws);
      if (durum.kisi[ad]) { delete durum.kisi[ad]; herkese({ event: 'presence_diff', payload: { joins: {}, leaves: { [ad]: {} } } }); }
    });
  });
  durum.gelen = (k) => { durum.kisi[k] = {}; herkese({ event: 'presence_diff', payload: { joins: { [k]: {} }, leaves: {} } }); };
  await context.addInitScript(() => { window.CONVIVIUM_SAYAC_DENEME = true; });
  return durum;
}
const uye = (context, yonetici) => context.addInitScript((y) => {
  // supabase-client.js yuklenince uyelik cevaplarini degistirir.
  let gercek;
  Object.defineProperty(window, 'ConviviumBackend', {
    configurable: true,
    get: () => gercek,
    set: (v) => { gercek = { ...v, getSession: async () => ({ user: { id: 'u' } }), isAdmin: async () => y }; }
  });
}, yonetici);

test('yonetici sitedeki kisi sayisini gorur, sayi canli degisir', async ({ context, page }) => {
  const durum = await sahteKanal(context, { a: {}, b: {} });
  await uye(context, true);
  await page.goto('/');
  await expect(page.locator('#hud-sitede')).toHaveText('3 kişi');
  durum.gelen('c');
  await expect(page.locator('#hud-sitede')).toHaveText('4 kişi');
  // Iz adsizdir: kimlik ya da sayfa bilgisi gonderilmez.
  expect(durum.yuk).toEqual({});
  // Ayni tarayicinin ikinci sekmesi ikinci kisi sayilmaz.
  const ikinci = await context.newPage();
  await ikinci.goto('/pages/changelog.html');
  await ikinci.waitForTimeout(1500);
  expect(durum.izler).toBe(1);
  // Sayilan sekme kapaninca oteki devralir.
  await page.close();
  await expect.poll(() => durum.izler).toBe(2);
});

test('yonetici olmayan satiri gormez ama sayilir', async ({ context, page }) => {
  const durum = await sahteKanal(context, {});
  await uye(context, false);
  await page.goto('/');
  await expect.poll(() => durum.izler).toBe(1);
  await expect(page.locator('#hud-presence')).toBeAttached();
  await expect(page.locator('#hud-sitede')).toHaveCount(0);
});

for (const yol of ['/y/neksus.html', '/games/yanki-protokolu.html', '/legal/kvkk-aydinlatma.html']) {
  test(`${yol} ziyaretcisi sayilir, guvenlik kurali engellemez`, async ({ context, page }) => {
    const durum = await sahteKanal(context, {});
    const engel = [];
    page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) engel.push(m.text()); });
    await page.goto(yol);
    await expect.poll(() => durum.izler).toBe(1);
    expect(engel).toEqual([]);
  });
}

test('otomasyon tarayicisi canli sayiyi sisirmez', async ({ context, page }) => {
  let baglanti = 0;
  await context.routeWebSocket(/realtime\/v1\/websocket/, (ws) => { ws.onMessage((m) => { if (String(m).includes('sayac:site')) baglanti += 1; }); });
  await page.goto('/pages/changelog.html');
  await page.waitForTimeout(2500);
  expect(baglanti).toBe(0);
});
