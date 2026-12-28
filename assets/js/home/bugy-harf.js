/**
 * Convivium - Harf yiyen Bugy
 * CVM-80'in ustunde oturan Bugy bazen ekranin icine atlar, listedeki adlarin
 * harflerini yer, sisip kalir. Tiklaninca (ya da kendiliginden) hepsini
 * puskurtur: harfler ekranin dibine dokulur, sonra yerlerine ucar.
 *
 * Baglantilar bu sirada da calisir; harfler DOM'da kalir, yalniz gorunmez olur.
 * Ziyaret basina kendiliginden bir kez olur; Bugy CVM-80'in ustundeyken ona
 * tiklayinca her zaman olur. Neon-sheep.js `bugy:acikti` olayiyla baslatir.
 */
(() => {
  'use strict';

  const ekran = document.querySelector('.cvm-ekran');
  if (!ekran) return;
  const rand = (a, b) => a + Math.random() * (b - a);
  let is = null;

  const baslat = () => {
    const kaynak = document.getElementById('neon-sheep');
    const liste = ekran.querySelector('.cvm-liste:not([hidden])');
    if (is || !kaynak || !liste) return;

    // Adlari harf harf sar; bitince eski metin dugumleri geri konur.
    const adlar = [...liste.querySelectorAll('a, button')].map((oge) => {
      const metin = oge.firstChild;
      const kutu = document.createElement('span');
      kutu.className = 'hrf-ad';
      kutu.append(...[...metin.data].map((h) => {
        if (h === ' ') return ' ';
        const s = document.createElement('span');
        s.textContent = h;
        return s;
      }));
      oge.setAttribute('aria-label', metin.data);
      metin.replaceWith(kutu);
      return { oge, metin, kutu };
    });

    const katman = document.createElement('div');
    katman.className = 'bugy-ici';
    katman.setAttribute('aria-hidden', 'true');
    katman.innerHTML = `<canvas></canvas><div class="bugy-ici-b">${kaynak.innerHTML}</div>`;
    ekran.append(katman);
    const tuval = katman.firstChild;
    const bugy = katman.lastChild;
    const g = tuval.getContext('2d');
    const kare = Math.min(devicePixelRatio || 1, 2);
    const [W, H] = [ekran.clientWidth, ekran.clientHeight];
    [tuval.width, tuval.height] = [W * kare, H * kare];
    g.scale(kare, kare);
    const yer = (el) => {
      const [r, e] = [el.getBoundingClientRect(), ekran.getBoundingClientRect()];
      return { x: r.left - e.left - 1, y: r.top - e.top - 1, w: r.width, h: r.height };
    };

    // Dort satir sec; her satirda sondan basa dogru yer, bas harfleri birakir.
    const sira = adlar.filter((a) => !a.oge.classList.contains('secili')).sort(() => Math.random() - 0.5).slice(0, 4)
      .flatMap(({ kutu }) => { const h = [...kutu.querySelectorAll('span')].reverse(); return h.slice(0, Math.ceil(h.length * 0.7)); });

    const b = { x: Math.min(W - 60, W * 0.6), y: -30, yuz: -1, buyu: 0.72 };
    const [EN, BOY] = [58, 42];
    const yenen = [];
    const ucan = [];
    const kirinti = [];
    let hal = 'git';
    let hedef = 0;
    let hop = null;
    let bas = performance.now();
    let son = bas;
    let raf = 0;
    const yazi = getComputedStyle(liste.querySelector('a, button'));
    const font = `${yazi.fontSize} ${yazi.fontFamily}`;
    const renk = () => getComputedStyle(ekran).color;

    const agiz = (r) => ({ x: r.x + r.w * 0.2, y: r.y + r.h - BOY * b.buyu + 3 });
    const zipla = (n, sure, yay) => { hop = { x0: b.x, y0: b.y, n, bas: performance.now(), sure, yay }; };

    const puskurt = () => {
      if (hal === 'sac' || hal === 'bitti') return;
      hal = 'sac';
      hop = null;
      bas = performance.now();
      const merkez = { x: b.x + EN * b.buyu / 2, y: b.y + BOY * b.buyu / 2 };
      yenen.forEach((el, i) => ucan.push({
        el, h: el.textContent, ...merkez, gecik: i * 22, vx: rand(-0.75, 0.95), vy: rand(-0.95, -0.3), a: 0, va: rand(-0.012, 0.012), evde: false, ev: null
      }));
      bugy.classList.add('sallan');
    };

    const bitir = () => {
      if (hal === 'bitti') return;
      hal = 'bitti';
      cancelAnimationFrame(raf);
      adlar.forEach(({ oge, metin, kutu }) => { kutu.replaceWith(metin); oge.removeAttribute('aria-label'); });
      katman.remove();
      removeEventListener('resize', bitir);
      is = null;
      const harf = yenen.length ? yenen[Math.floor(Math.random() * yenen.length)].textContent : '';
      window.Bugy?.cik?.(harf ? `“${harf}” biraz sertmiş.` : '');
    };

    const dongu = (simdi) => {
      const dt = Math.min(34, simdi - son);
      son = simdi;
      if (hop) {
        const u = Math.min(1, (simdi - hop.bas) / hop.sure);
        b.x = hop.x0 + (hop.n.x - hop.x0) * u;
        b.y = hop.y0 + (hop.n.y - hop.y0) * u - Math.sin(u * Math.PI) * hop.yay;
        if (u >= 1) hop = null;
      } else if (hal === 'git') {
        if (hedef >= sira.length) {
          hal = 'tok';
          bas = simdi;
          bugy.classList.add('tok');
          window.Bugy?.soyle?.('Of, fazla kaçırdım.', 3000);
        } else {
          const el = sira[hedef];
          const n = agiz(yer(el));
          const yeniSatir = hedef === 0 || el.parentNode !== sira[hedef - 1].parentNode;
          if (yeniSatir && Math.hypot(n.x - b.x, n.y - b.y) > 12) {
            b.yuz = n.x < b.x ? -1 : 1;
            zipla(n, hedef ? 420 : 640, hedef ? 26 : 10);
          } else {
            b.yuz = -1;
            const dx = n.x - b.x;
            b.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.1);
            b.y += (n.y - b.y) * 0.3;
            if (Math.abs(dx) < 2) {
              el.style.opacity = 0;
              yenen.push(el);
              hedef += 1;
              b.buyu = Math.min(2.1, b.buyu + 0.042);
              const r = yer(el);
              for (let i = 0; i < 6; i += 1) kirinti.push({ x: r.x + r.w / 2, y: r.y + r.h / 2, vx: rand(-0.08, 0.08), vy: rand(-0.16, 0), omur: rand(260, 620) });
            }
          }
        }
      } else if (hal === 'tok') {
        if (simdi - bas > 3600) puskurt();
      } else if (hal === 'sac') {
        b.buyu += (0.72 - b.buyu) * 0.08;
        if (simdi - bas > 700) bugy.classList.remove('tok', 'sallan');
      }

      g.clearRect(0, 0, W, H);
      const r0 = renk();
      g.fillStyle = r0;
      for (let i = kirinti.length - 1; i >= 0; i -= 1) {
        const k = kirinti[i];
        k.vy += dt * 0.0006; k.x += k.vx * dt; k.y += k.vy * dt; k.omur -= dt;
        if (k.omur < 0) kirinti.splice(i, 1); else g.fillRect(k.x, k.y, 2, 2);
      }
      if (ucan.length) {
        g.font = font;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.shadowColor = r0;
        g.shadowBlur = 7;
        const gecen = simdi - bas;
        for (const h of ucan) {
          if (h.evde || gecen < h.gecik) continue;
          const donus = 1900 + h.gecik * 1.6;
          if (gecen < donus) {
            h.vy += dt * 0.0013; h.x += h.vx * dt; h.y += h.vy * dt; h.a += h.va * dt;
            if (h.x < 8 || h.x > W - 8) { h.vx *= -0.7; h.x = Math.max(8, Math.min(W - 8, h.x)); }
            if (h.y > H - 12) { h.y = H - 12; h.vy *= -0.42; h.vx *= 0.78; h.va *= 0.5; }
          } else {
            const e = yer(h.el);
            h.ev ||= { x: h.x, y: h.y, a: h.a };
            const u = Math.min(1, (gecen - donus) / 520);
            const v = 1 - (1 - u) ** 3;
            h.x = h.ev.x + (e.x + e.w / 2 - h.ev.x) * v;
            h.y = h.ev.y + (e.y + e.h / 2 - h.ev.y) * v - Math.sin(v * Math.PI) * 24;
            h.a = h.ev.a * (1 - v);
            if (u >= 1) { h.evde = true; h.el.style.opacity = ''; continue; }
          }
          g.save();
          g.translate(h.x, h.y);
          g.rotate(h.a);
          g.fillText(h.h, 0, 0);
          g.restore();
        }
        g.shadowBlur = 0;
      }
      if (hal === 'sac' && ucan.every((h) => h.evde) && simdi - bas > 1200) { bitir(); return; }

      const titre = hal === 'tok' ? Math.sin(simdi / 90) * 0.02 : 0;
      bugy.style.transform = `translate(${b.x + EN * (b.buyu - 1) / 2}px, ${b.y + BOY * (b.buyu - 1)}px) scale(${b.buyu * b.yuz}, ${b.buyu + titre})`;
      const e = ekran.getBoundingClientRect();
      window.Bugy?.konum?.(e.left + b.x, e.top + b.y);
      // Ekran gorunmuyorsa oyun bitsin; harfler eksik kalmasin.
      if (e.bottom < 0 || e.top > innerHeight || liste.hidden) { bitir(); return; }
      raf = requestAnimationFrame(dongu);
    };

    bugy.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); puskurt(); });
    addEventListener('resize', bitir);
    is = true;
    raf = requestAnimationFrame(dongu);
  };

  addEventListener('bugy:acikti', baslat);
})();
