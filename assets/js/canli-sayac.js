/**
 * Convivium - Canli ziyaretci sayaci
 * Acik olan her tarayici Supabase Realtime'da adsiz bir iz birakir; yonetici
 * ana sayfanin sag ustundeki durum listesinde toplami gorur.
 *
 * - Kimlik, sayfa adresi ya da kalici numara gonderilmez, hicbir sey saklanmaz.
 *   Iz, baglanti kapaninca silinir.
 * - Ayni tarayicidaki sekmeler tek kisi sayilir (Web Locks: yalniz biri baglanir).
 * - Bir dakikadan uzun arka planda kalan sekme sayilmaz.
 * - SDK gerekmez: uyelik dosyalarini yuklemeyen sayfalarda da calisir.
 * (c) 2026 Ersin Binal - https://ersinbinal.github.io
 */
(() => {
  'use strict';

  const KANAL = 'realtime:sayac:site';
  const NABIZ_MS = 25000;
  const ARKA_PLAN_MS = 60000;

  // Yerel sunucu ve otomasyon tarayicilari canli sayiyi sisirmesin.
  const deneme = window.CONVIVIUM_SAYAC_DENEME === true;
  const yerel = ['localhost', '127.0.0.1', ''].includes(location.hostname);
  if (!deneme && (yerel || navigator.webdriver)) return;
  if (typeof WebSocket !== 'function') return;

  let soket = null;
  let sayiliyor = false;   // bu sekme tarayici adina sayiliyor mu
  let izleyen = null;      // yonetici satiri: (sayi | null) => void
  let deneyis = 0;
  let tekrar = 0;
  let nabiz = 0;
  let sira = 0;
  let kisiler = null;      // Set | null (bagli degil)

  const ayar = () => window.CONVIVIUM_SUPABASE;
  const bildir = () => { if (izleyen) izleyen(kisiler ? kisiler.size : null); };
  const gerekli = () => sayiliyor || Boolean(izleyen);

  const yolla = (event, payload, topic = KANAL) => {
    if (!soket || soket.readyState !== 1) return;
    sira += 1;
    soket.send(JSON.stringify({ topic, event, payload, ref: String(sira), join_ref: '1' }));
  };

  const izle = (tur) => yolla('presence', { type: 'presence', event: tur, payload: {} });

  const oku = (ileti) => {
    let m;
    try { m = JSON.parse(ileti.data); } catch { return; }
    if (m.topic !== KANAL) return;
    const veri = m.payload || {};
    if (m.event === 'phx_reply' && m.ref === '1') {
      if (veri.status !== 'ok') { soket.close(); return; }
      deneyis = 0;
      kisiler = kisiler || new Set();
      if (sayiliyor) izle('track');
    } else if (m.event === 'presence_state') {
      kisiler = new Set(Object.keys(veri));
    } else if (m.event === 'presence_diff') {
      kisiler = kisiler || new Set();
      Object.keys(veri.leaves || {}).forEach((k) => kisiler.delete(k));
      Object.keys(veri.joins || {}).forEach((k) => kisiler.add(k));
    } else if (m.event === 'phx_error' || m.event === 'phx_close') {
      soket.close();
      return;
    } else return;
    bildir();
  };

  const kapat = () => {
    clearTimeout(tekrar);
    clearInterval(nabiz);
    const eski = soket;
    soket = null;
    kisiler = null;
    if (eski) { eski.onclose = null; eski.onmessage = null; eski.close(); }
    bildir();
  };

  const baglan = () => {
    const c = ayar();
    if (soket || !gerekli() || !c || !c.url || !c.anonKey) return;
    clearTimeout(tekrar);
    sira = 0;
    try {
      soket = new WebSocket(`${c.url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(c.anonKey)}&vsn=1.0.0`);
    } catch { return; }
    soket.onopen = () => {
      const key = Math.random().toString(36).slice(2, 12);
      yolla('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key, enabled: true }, postgres_changes: [], private: false } });
      nabiz = setInterval(() => yolla('heartbeat', {}, 'phoenix'), NABIZ_MS);
    };
    soket.onmessage = oku;
    soket.onclose = () => {
      kapat();
      deneyis += 1;
      // Sunucuya ulasilamiyorsa sayfa bosuna ugrasmasin: 5 denemeden sonra birak.
      if (gerekli() && deneyis <= 5) tekrar = setTimeout(baglan, 2000 * 2 ** deneyis);
    };
  };

  // --- Sayilma: tarayici basina tek sekme -----------------------------------
  let birak = null;        // kilidi birakan fonksiyon
  let istek = null;        // bekleyen kilit istegi

  const sayil = () => {
    sayiliyor = true;
    if (soket && kisiler) izle('track'); else baglan();
  };
  const sayilma = () => {
    if (istek) { istek.abort(); istek = null; }
    if (sayiliyor) {
      sayiliyor = false;
      if (gerekli()) izle('untrack'); else kapat();
    }
    if (birak) { birak(); birak = null; }
  };
  const siraya = () => {
    if (sayiliyor || istek) return;
    if (!navigator.locks) { sayil(); return; }
    const bu = new AbortController();
    istek = bu;
    navigator.locks.request('convivium-sayac', { signal: bu.signal }, () => {
      if (istek === bu) istek = null;
      if (bu.signal.aborted) return undefined;
      sayil();
      return new Promise((coz) => { birak = coz; });
    }).catch(() => { if (istek === bu) istek = null; });
  };

  let arka = 0;
  const gorunum = () => {
    clearTimeout(arka);
    if (document.hidden) arka = setTimeout(() => { sayilma(); kapat(); }, ARKA_PLAN_MS);
    else { deneyis = 0; siraya(); baglan(); }
  };

  // --- Yonetici satiri -------------------------------------------------------
  const yonetici = () => {
    const hud = document.querySelector('.system-hud');
    const arkaUc = window.ConviviumBackend;
    if (!hud || !arkaUc || !arkaUc.isAdmin) return;
    let satir = null;
    let gecikme = 0;

    const yaz = (sayi) => {
      const deger = satir && satir.lastElementChild;
      if (!deger) return;
      clearTimeout(gecikme);
      const metin = sayi === null ? 'bağlanıyor' : sayi <= 1 ? 'yalnız sen' : `${sayi} kişi`;
      // Sayfa degistiren ziyaretci bir an cikip geri girer; dususu biraz beklet.
      const onceki = Number(deger.dataset.sayi || 0);
      const isle = () => { deger.textContent = metin; deger.dataset.sayi = String(sayi || 0); };
      if (sayi !== null && sayi < onceki) gecikme = setTimeout(isle, 5000); else isle();
    };

    const kaldir = () => {
      clearTimeout(gecikme);
      izleyen = null;
      if (satir) { satir.remove(); satir = null; }
      if (!gerekli()) kapat();
    };

    const denetle = async () => {
      let evet = false;
      try { evet = Boolean(await arkaUc.getSession()) && await arkaUc.isAdmin(); } catch { evet = false; }
      if (!evet) { kaldir(); return; }
      if (satir) return;
      satir = document.createElement('div');
      satir.className = 'hud-line';
      satir.title = 'Şu an sitede olanlar, sen dahil. Bunu yalnız yönetici görür.';
      const ad = document.createElement('span');
      ad.textContent = 'Sitede';
      const deger = document.createElement('strong');
      deger.className = 'hud-value';
      deger.id = 'hud-sitede';
      satir.append(ad, deger);
      hud.append(satir);
      izleyen = yaz;
      bildir();
      baglan();
    };

    denetle();
    // Auth geri cagrisinin icinden Supabase cagirmak kilitlenir; disari al.
    if (arkaUc.onAuthChange) arkaUc.onAuthChange((olay) => { if (olay !== 'TOKEN_REFRESHED') setTimeout(denetle, 0); });
  };

  // --- Baslangic -------------------------------------------------------------
  const basla = () => {
    document.addEventListener('visibilitychange', gorunum);
    // Geri/ileri onbellegine giren sayfa sayilmaz, donunce yeniden sayilir.
    window.addEventListener('pagehide', () => { sayilma(); kapat(); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) gorunum(); });
    gorunum();
    yonetici();
  };

  const hazirla = () => {
    if (ayar()) { basla(); return; }
    const s = document.createElement('script');
    s.src = '/assets/js/supabase-config.js';
    s.onload = basla;
    document.head.append(s);
  };

  // Sayfa acilisini yavaslatmasin; hemen cikan da sayilmasin.
  const sonra = () => setTimeout(hazirla, deneme ? 0 : 1500);
  if (document.readyState === 'complete') sonra();
  else window.addEventListener('load', sonra, { once: true });
})();
