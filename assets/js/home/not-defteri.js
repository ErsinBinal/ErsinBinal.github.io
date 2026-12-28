/**
 * Convivium - Not defteri (#notes)
 * Notlarin hepsi index.html'deki #not-havuz listesindedir; terminaldeki `note`
 * ve `signal` komutlari da oradan okur. Bu dosya gunun notunu secer, delikli
 * karti notun kendi harflerinden deler ve okutarak yazar.
 * "Karalama" turunde yayimlanan yazilar da (icerik.json) buraya katilir.
 */
(() => {
  'use strict';

  const kok = document.getElementById('defter');
  const havuz = document.getElementById('not-havuz');
  if (!kok || !havuz) return;
  const q = (s) => kok.querySelector(s);
  const sakin = matchMedia('(prefers-reduced-motion: reduce)');
  const notlar = [...havuz.children].map((li) => ({ konu: li.dataset.konu, metin: li.textContent.trim() }));
  const simdi = new Date();
  const gun = Math.floor((Date.now() - simdi.getTimezoneOffset() * 6e4) / 864e5);
  const bugun = gun % notlar.length;
  let sira = bugun;
  let zaman = 0;

  // Kart: her sutun bir harf, her satir harf kodunun bir biti.
  const del = (metin) => {
    let yol = '';
    [...metin].forEach((h, x) => {
      const kod = h.codePointAt(0);
      for (let b = 0; b < 9; b += 1) if (kod >> b & 1) yol += `M${x * 6 + 1.6} ${b * 8 + 2}h2.8v4.6h-2.8z`;
    });
    const svg = q('.not-kart');
    svg.setAttribute('viewBox', `0 0 ${metin.length * 6} 74`);
    svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', yol));
  };

  const yaz = (canli) => {
    clearInterval(zaman);
    const { konu, metin, yol } = notlar[sira];
    del(metin);
    q('.not-konu').textContent = konu;
    q('.not-no').textContent = `kart ${String(sira + 1).padStart(2, '0')}/${notlar.length}`;
    q('.not-tarih').textContent = sira === bugun
      ? `bugünün notu · ${simdi.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}` : 'defterden';
    const git = q('.not-git');
    git.hidden = !yol;
    if (yol) git.href = yol;
    // Yazilmamis harfler de yerini tutar; satirlar yazarken kaymaz.
    const [yazilan, kalan] = [q('.not-yazilan'), q('.not-kalan')];
    let n = canli && !sakin.matches ? 0 : metin.length;
    const adim = () => {
      n = Math.min(metin.length, n + 1);
      yazilan.textContent = metin.slice(0, n);
      kalan.textContent = metin.slice(n);
      kok.style.setProperty('--okunan', n / metin.length);
      if (n >= metin.length) clearInterval(zaman);
    };
    kok.classList.toggle('okunuyor', n < metin.length);
    zaman = setInterval(() => { adim(); if (n >= metin.length) kok.classList.remove('okunuyor'); }, 24);
    adim();
  };

  const git = (yon) => { sira = (sira + yon + notlar.length) % notlar.length; yaz(true); };
  q('.not-once').addEventListener('click', () => git(-1));
  q('.not-sonra').addEventListener('click', () => git(1));

  yaz(false);
  new IntersectionObserver((g, io) => {
    if (!g.some((x) => x.isIntersecting)) return;
    io.disconnect();
    yaz(true);
    fetch('/assets/data/icerik.json').then((r) => r.json()).then(({ kayitlar }) => {
      kayitlar.filter((k) => k.tur === 'not').forEach((k) => notlar.push({ konu: 'karalama', metin: k.ozet || k.baslik, yol: k.yol }));
      q('.not-no').textContent = `kart ${String(sira + 1).padStart(2, '0')}/${notlar.length}`;
    }).catch(() => { /* karalamalar gelmese de defter calisir */ });
  }, { threshold: 0.4 }).observe(kok);
})();
