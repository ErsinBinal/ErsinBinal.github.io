/**
 * Convivium - Lambda sakasi
 * Ana sayfadaki simge karesinde λ gorunurken tiklayan ziyaretciye, bir oyun
 * aciliyormus gibi yapan tam ekran bir yukleme oynar; tam oyun baslayacakken
 * "Şaka şaka" der ve ana sayfaya doner.
 *
 * - Yerel <dialog> kullanir: arka plan kendiliginden kilitlenir, Esc her an
 *   kapatir, odak eski yerine doner. Kapaninca DOM'dan silinir.
 * - Tiklanana kadar hicbir sey cizmez, sayac ya da zamanlayici calistirmaz.
 * - Butun cizimler kodla uretilir; hazir oyun gorseli ya da sesi yoktur.
 * (c) 2026 Ersin Binal - https://ersinbinal.github.io
 */
(() => {
  'use strict';

  const kare = document.querySelector('.signal-frame');
  const harf = kare && [...kare.querySelectorAll('.signal-glyph')].find((g) => g.textContent.trim() === 'λ');
  if (!harf || typeof HTMLDialogElement !== 'function' || !HTMLDialogElement.prototype.showModal) return;

  const gorunur = () => {
    const s = getComputedStyle(harf);
    return s.display !== 'none' && Number(s.opacity) > 0.2;
  };

  const ADIMLAR = [
    [0, 'Oyun başlatılıyor'],
    [12, 'Ses motoru hazırlanıyor'],
    [27, 'Dokular yükleniyor'],
    [46, 'Harita yükleniyor: c0a0'],
    [68, 'Yapay zekâ düğümleri kuruluyor'],
    [86, 'Vagon istasyondan çıkıyor'],
    [100, 'Hazır']
  ];
  const T = { logo: 2600, yukle: 7600, oyun: 10400, saka: 14200 };

  // Tunelden gecen vagon: tek noktaya kacan halkalar, borular ve lambalar.
  const tunel = (c, g, t, hiz) => {
    const w = c.width;
    const h = c.height;
    const x0 = w * (0.5 + Math.sin(t * 0.35) * 0.03);
    const y0 = h * 0.46;
    const yol = t * hiz;
    g.fillStyle = '#060504';
    g.fillRect(0, 0, w, h);
    const kose = (z) => {
      const o = 1 / z;
      return [x0 - w * 0.62 * o, y0 - h * 0.62 * o, x0 + w * 0.62 * o, y0 + h * 0.66 * o];
    };
    for (let i = 26; i >= 1; i -= 1) {
      const z = i - (yol % 1) + 0.12;
      if (z < 0.3) continue;
      const [a, b, d, e] = kose(z + 1);
      const [a2, b2, d2, e2] = kose(z);
      const no = i + Math.floor(yol);
      const isik = Math.max(0, 1 - z / 22) * (no % 5 === 0 ? 1.5 : 0.8);
      const ton = (r, k, m) => `rgb(${Math.round(r * isik)},${Math.round(k * isik)},${Math.round(m * isik)})`;
      const yuz = (renk, ...n) => {
        g.fillStyle = renk;
        g.beginPath();
        g.moveTo(n[0], n[1]);
        for (let k = 2; k < n.length; k += 2) g.lineTo(n[k], n[k + 1]);
        g.fill();
      };
      const cift = no % 2 ? 1 : 0.86;
      yuz(ton(92 * cift, 84 * cift, 70 * cift), a2, b2, a, b, a, e, a2, e2);
      yuz(ton(84 * cift, 77 * cift, 64 * cift), d2, b2, d, b, d, e, d2, e2);
      yuz(ton(54 * cift, 50 * cift, 43 * cift), a2, b2, a, b, d, b, d2, b2);
      yuz(ton(66 * cift, 60 * cift, 50 * cift), a2, e2, a, e, d, e, d2, e2);
      // sari guvenlik seridi, ray ve boru
      const ara = (p, q, k) => p + (q - p) * k;
      yuz(ton(190, 140, 40), a2, ara(b2, e2, 0.62), a, ara(b, e, 0.62), a, ara(b, e, 0.66), a2, ara(b2, e2, 0.66));
      yuz(ton(190, 140, 40), d2, ara(b2, e2, 0.62), d, ara(b, e, 0.62), d, ara(b, e, 0.66), d2, ara(b2, e2, 0.66));
      yuz(ton(120, 62, 40), d2, ara(b2, e2, 0.2), d, ara(b, e, 0.2), d, ara(b, e, 0.27), d2, ara(b2, e2, 0.27));
      for (const k of [0.36, 0.6]) yuz(ton(150, 146, 136), ara(a2, d2, k), e2, ara(a, d, k), e, ara(a, d, k + 0.03), e, ara(a2, d2, k + 0.03), e2);
      if (no % 5 === 0) {
        g.shadowColor = '#ffcf87';
        g.shadowBlur = 40 / z;
        yuz(`rgba(255,226,170,${Math.min(1, isik)})`, ara(a2, d2, 0.4), b2, ara(a, d, 0.4), b, ara(a, d, 0.6), b, ara(a2, d2, 0.6), b2);
        g.shadowBlur = 0;
      }
    }
    // vagonun on cercevesi
    const s = Math.sin(t * 9) * h * 0.0018;
    g.fillStyle = '#0d0c0a';
    g.fillRect(0, h * 0.86 + s, w, h * 0.2);
    g.fillRect(0, 0, w * 0.045, h);
    g.fillRect(w * 0.955, 0, w * 0.05, h);
    g.fillRect(w * 0.497, h * 0.02, w * 0.008, h * 0.86);
    g.fillStyle = '#b07a1c';
    g.fillRect(0, h * 0.86 + s, w, Math.max(2, h * 0.006));
  };

  const kur = () => {
    const el = (ad, sinif, metin) => {
      const e = document.createElement(ad);
      if (sinif) e.className = sinif;
      if (metin) e.textContent = metin;
      return e;
    };
    const d = el('dialog', 'lambda-saka');
    d.setAttribute('aria-label', 'Oyun yükleniyor');
    d.dataset.an = 'logo';

    const tuval = el('canvas', 'lambda-tuval');
    tuval.setAttribute('aria-hidden', 'true');

    const NS = 'http://www.w3.org/2000/svg';
    const logo = el('div', 'lambda-logo');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('aria-hidden', 'true');
    const halka = document.createElementNS(NS, 'circle');
    for (const [k, v] of [['cx', 100], ['cy', 100], ['r', 84], ['pathLength', 1]]) halka.setAttribute(k, v);
    const lam = document.createElementNS(NS, 'path');
    lam.setAttribute('d', 'M68 58h20l38 84h18M99 86 70 142');
    lam.setAttribute('pathLength', '1');
    svg.append(halka, lam);
    logo.append(svg, el('p', '', 'H λ L F – L I F E'));

    const kutu = el('div', 'lambda-kutu');
    const durum = el('p', 'lambda-durum', ADIMLAR[0][1]);
    const cubuk = el('div', 'lambda-cubuk');
    for (let i = 0; i < 24; i += 1) cubuk.append(el('i'));
    kutu.append(el('p', 'lambda-baslik', 'Yükleniyor…'), durum, cubuk);

    const hud = el('div', 'lambda-hud');
    hud.setAttribute('aria-hidden', 'true');
    hud.append(el('span', '', '✚ 100'), el('span', '', '⛨ 0'));
    const bolum = el('p', 'lambda-bolum', 'YER ALTI HATTI');
    bolum.setAttribute('aria-hidden', 'true');

    const saka = el('div', 'lambda-son');
    const mesaj = el('p', 'lambda-mesaj');
    mesaj.setAttribute('role', 'status');
    saka.append(mesaj);

    const cik = el('button', 'lambda-cik', '×');
    cik.type = 'button';
    cik.setAttribute('aria-label', 'Kapat ve ana sayfaya dön');
    d.append(tuval, logo, bolum, hud, kutu, saka, cik);
    return { d, tuval, durum, cubuk, mesaj, cik };
  };

  let acik = false;
  const oynat = () => {
    if (acik) return;
    acik = true;
    const p = kur();
    const g = p.tuval.getContext('2d');
    const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bas = performance.now();
    let kareNo = 0;
    let bitis = 0;

    const temizle = () => {
      if (!acik) return;
      acik = false;
      cancelAnimationFrame(kareNo);
      clearTimeout(bitis);
      document.documentElement.classList.remove('lambda-acik');
      p.d.remove();
    };
    const kapat = () => { if (p.d.open) p.d.close(); temizle(); };

    const an = (ad) => {
      if (p.d.dataset.an === ad) return;
      p.d.dataset.an = ad;
      if (ad === 'saka') {
        p.d.setAttribute('aria-label', 'Şaka');
        p.mesaj.textContent = 'Şaka şaka :)';
      }
    };

    const ciz = (simdi) => {
      try {
        const ms = simdi - bas;
        an(ms < T.logo ? 'logo' : ms < T.yukle ? 'yukle' : ms < T.oyun ? 'oyun' : 'saka');
        if (ms >= T.logo && ms < T.yukle) {
          // Gercek yuklemeler duz akmaz: arada takilir, sonra atlar.
          const u = (ms - T.logo) / (T.yukle - 400 - T.logo);
          const y = Math.min(100, 100 * Math.min(1, u + Math.sin(u * 19) * 0.035));
          const dolu = Math.round(y / 100 * p.cubuk.children.length);
          [...p.cubuk.children].forEach((i, k) => i.classList.toggle('dolu', k < dolu));
          const metin = ADIMLAR.filter(([e]) => y >= e).pop()?.[1] || ADIMLAR[0][1];
          if (p.durum.textContent !== metin) p.durum.textContent = metin;
        }
        // Saka aninda goruntu donar: tuval artik cizilmez.
        if (g && ms >= T.logo && ms < T.oyun && !(sakin && kareNo % 2)) {
          const oran = Math.min(1, 960 / innerWidth);
          const w = Math.round(innerWidth * oran);
          const h = Math.round(innerHeight * oran);
          if (p.tuval.width !== w || p.tuval.height !== h) { p.tuval.width = w; p.tuval.height = h; }
          tunel(p.tuval, g, sakin ? 1 : ms / 1000, ms < T.yukle ? 2.2 : 4.5);
        }
        kareNo = requestAnimationFrame(ciz);
      } catch { kapat(); }
    };

    p.d.addEventListener('close', temizle);
    p.cik.addEventListener('click', kapat);
    // Ana sayfanin klavye kisayollari arkada calismasin.
    for (const olay of ['keydown', 'keyup', 'keypress']) p.d.addEventListener(olay, (e) => e.stopPropagation());
    try {
      document.body.append(p.d);
      p.d.showModal();
      document.documentElement.classList.add('lambda-acik');
      // Cizim dursa bile (arka plan sekmesi) ekran ziyaretcinin ustunde kalmaz.
      bitis = setTimeout(kapat, T.saka);
      kareNo = requestAnimationFrame(ciz);
    } catch { kapat(); }
  };

  kare.addEventListener('pointermove', () => kare.classList.toggle('lambda-hazir', gorunur()));
  kare.addEventListener('pointerleave', () => kare.classList.remove('lambda-hazir'));
  kare.addEventListener('click', () => { if (gorunur()) oynat(); });
})();
