/**
 * Convivium - CVM-80
 * Lab'daki fosfor ekran: oyunlar, araclar ve terminal oyunlari tek yerde.
 *
 * - Baglantilar index.html'dedir; bu dosya yalniz secimi, goruntuyu ve
 *   yazilan komutu yonetir.
 * - Fare uzerine gelince ya da klavye odaginda secer, tiklayinca acar.
 *   Dokunmatikte ilk dokunus secer, ikincisi acar.
 * - Oyun goruntuleri gri tutulur (assets/img/lab), rengi CSS verir.
 */
(() => {
  'use strict';

  const cvm = document.getElementById('cvm');
  if (!cvm) return;
  const q = (s) => cvm.querySelector(s);
  const qa = (s, k = cvm) => [...k.querySelectorAll(s)];

  const CIZIM = {
    '/tools/bartender.html': `
      <path d="M57 58h6v30h-6z" fill="#ffd0e4" opacity=".55"/><ellipse cx="60" cy="92" rx="21" ry="4.5" fill="#ffd0e4" opacity=".35" stroke="#ffd0e4"/>
      <path d="M24 18h72L60 60z" fill="#ffffff14" stroke="#ffd0e4" stroke-width="2" stroke-linejoin="round"/>
      <g class="can a-calka"><path d="M33 27q13-4 27 0t27 0L60 58z" fill="#ff3d95"/><path d="M33 27q13-4 27 0t27 0l-4 5q-11 3-23 0t-23 0z" fill="#ff9cc9"/></g>
      <path d="M48 52 88 8" stroke="#f6e7b0" stroke-width="2.4" stroke-linecap="round"/><circle cx="66" cy="32" r="6.5" fill="#8fbf3a"/><circle cx="68" cy="30" r="2.2" fill="#e2432f"/>
      <path d="M31 21l22 25" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>`,
    '/tools/barista.html': `
      <g fill="none" stroke="#ffe3b8" stroke-width="3" stroke-linecap="round"><path class="can a-buhar" d="M46 36q-7-8 0-15t0-14"/><path class="can a-buhar iki" d="M60 34q-7-8 0-15t0-16"/><path class="can a-buhar uc" d="M74 36q-7-8 0-15t0-14"/></g>
      <path d="M88 52h7a11 11 0 0 1 0 24h-11" fill="none" stroke="#e9dcc3" stroke-width="5"/>
      <path d="M28 44h62l-5 36q-2 10-12 10H45q-10 0-12-10z" fill="#efe3cc"/><path d="M28 44h14l3 46q-10 0-12-10z" fill="#fff" opacity=".55"/><path d="M76 44h14l-5 36q-2 10-12 10z" fill="#8a6a42" opacity=".35"/>
      <ellipse cx="59" cy="44" rx="31" ry="7" fill="#fff6e4"/><ellipse cx="59" cy="45" rx="27" ry="5" fill="#5b2f12"/><path d="M59 48.500c-9-3-6-6-2-5 2 .5 2 1 2 1s0-.5 2-1c4-1 7 2-2 5z" fill="#f3d3a0"/>
      <ellipse cx="59" cy="93" rx="42" ry="5" fill="#cdbb99"/><path d="M50 62h18v10H50z" fill="#1b1208"/><path d="M53 67h3l2-3 3 6 2-3h3" stroke="#ffb347" fill="none" stroke-width="1.500"/>`,
    '/tools/the-realists-bar.html': `
      <path d="M38 22h44l-5 70H43z" fill="#ffffff12" stroke="#d6ffe4" stroke-width="2" stroke-linejoin="round"/><path d="M40 40h40l-3.500 50H43.500z" fill="#2fbf6a" opacity=".75"/><ellipse cx="60" cy="40" rx="20" ry="3.500" fill="#a8f5c4"/>
      <g fill="#ffffff66" stroke="#fff" stroke-width="1.200"><rect class="can a-yuz" x="45" y="43" width="14" height="14" rx="2"/><rect class="can a-yuz iki" x="62" y="50" width="13" height="13" rx="2"/></g>
      <circle cx="83" cy="24" r="14" fill="#f8e25a" stroke="#fff6b0" stroke-width="2.500"/><path d="M83 12v24M71 24h24M75 16l16 16M91 16 75 32" stroke="#fff9d0" stroke-width="1.300"/>
      <path d="M52 86 46 4" stroke="#ff6b6b" stroke-width="4" stroke-linecap="round"/><path d="M47 24l5 60" stroke="#fff" stroke-width="2" opacity=".45"/>
      <rect x="48" y="70" width="26" height="13" rx="2" fill="#06140b"/><text x="61" y="80" fill="#a8f5c4" font-size="10" text-anchor="middle" font-family="monospace">%0</text>`,
    '/oracle/': `
      <path d="M34 82h52l8 12H26z" fill="#6b5320"/><path d="M34 82h52l2 4H32z" fill="#f0c768"/><path d="M40 76h40l6 7H34z" fill="#b98d35"/>
      <circle cx="60" cy="43" r="36" fill="#1a0f33"/><circle cx="60" cy="43" r="36" fill="none" stroke="#d9c6ff" stroke-width="2"/>
      <path d="M30 56q14-14 30-4t29-8q-3 28-29 32-24-2-30-20z" fill="#7a46e8" opacity=".55"/>
      <path d="M32 43q28-25 56 0-28 25-56 0z" fill="#f2eaff"/><g class="can a-goz"><circle cx="60" cy="43" r="12" fill="#7a3df0"/><circle cx="60" cy="43" r="6" fill="#12051f"/><circle cx="64" cy="39" r="2.600" fill="#fff"/></g>
      <path d="M36 28q8-13 21-15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><g fill="#fff"><circle cx="42" cy="66" r="1.200"/><circle cx="78" cy="22" r="1.400"/><circle cx="82" cy="64" r="1"/></g>`,
    '/tools/paradox-terminal.html': `<g transform="translate(14.4 20) scale(.76)">
      <g stroke="#e6faff" stroke-width="1.500" stroke-linejoin="round"><path d="M-9.7 99.2L113.3 99.2L68.2 21.1L60.0 35.3L88.7 85.0L-1.5 85.0z" fill="#0f5c7c"/><path d="M129.7 99.2L68.2 -7.3L23.1 70.8L39.5 70.8L68.2 21.1L113.3 99.2z" fill="#2aa9d6"/><path d="M60.0 -21.5L-1.5 85.0L88.7 85.0L80.5 70.8L23.1 70.8L68.2 -7.3z" fill="#93ebff"/></g>
      <path class="can a-iz" pathLength="326" d="M60.0 6.9L105.1 85.0L14.9 85.0z" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>
      <text x="60" y="66" fill="#4fd8ff" font-size="16" text-anchor="middle" font-family="monospace">?</text></g>`,
    '/tools/dart-skorbord.html': `
      <circle cx="56" cy="51" r="44" fill="#15110f" stroke="#7c7468" stroke-width="2"/><circle cx="56" cy="51" r="35" fill="#efe3c6"/>
      <circle cx="56" cy="51" r="17.500" fill="none" stroke="#15110f" stroke-width="35" pathLength="20" stroke-dasharray="1 1"/>
      <g fill="none" stroke-width="4" ><circle cx="56" cy="51" r="33" stroke="#d6322c" pathLength="20"/><circle cx="56" cy="51" r="33" stroke="#1f9a55" pathLength="20" stroke-dasharray="1 1"/><circle cx="56" cy="51" r="20" stroke="#d6322c"/><circle cx="56" cy="51" r="20" stroke="#1f9a55" pathLength="20" stroke-dasharray="1 1"/></g>
      <circle cx="56" cy="51" r="6" fill="#1f9a55" stroke="#ddd" stroke-width=".8"/><circle cx="56" cy="51" r="2.800" fill="#d6322c"/>
      <g class="can a-ok"><path d="M56 51 72 39" stroke="#fff" stroke-width="2"/><path d="M70 40.500 88 27" stroke="#c9ced6" stroke-width="5.500" stroke-linecap="round"/><path d="M87 28 97 20" stroke="#ffce4a" stroke-width="3"/><path d="M94 23 99 8l12-3-3 11-11 8z" fill="#ff5a4a" stroke="#fff" stroke-width="1"/></g>`,
    '/tools/ekol-aynasi.html': `
      <defs><clipPath id="cvm-ayna"><ellipse cx="60" cy="42" rx="27" ry="34"/></clipPath><linearGradient id="cvm-cam" x2="1" y2="1"><stop stop-color="#e8f5ff"/><stop offset=".5" stop-color="#5d8fc2"/><stop offset="1" stop-color="#173152"/></linearGradient></defs>
      <path d="M56 78h8v12h-8z" fill="#a77f36"/><path d="M36 95q24-14 48 0z" fill="#d9b25c"/><ellipse cx="60" cy="42" rx="33" ry="40" fill="#8a662a"/><ellipse cx="60" cy="42" rx="33" ry="40" fill="none" stroke="#f3d58c" stroke-width="2.500" stroke-dasharray="3 3"/><ellipse cx="60" cy="42" rx="27" ry="34" fill="url(#cvm-cam)"/>
      <g clip-path="url(#cvm-ayna)"><circle cx="60" cy="36" r="11" fill="#0d1c30"/><path d="M36 80q2-28 24-28t24 28z" fill="#0d1c30"/><path d="M60 8v68M33 42h54" stroke="#fff" stroke-width="1" stroke-dasharray="2 3" opacity=".75"/><circle cx="70" cy="28" r="4" fill="#ffd34d" stroke="#fff" stroke-width="1.200"/><path class="can a-isilti" d="M52 0h12L48 90H36z" fill="#fff" opacity=".4"/></g>`,
    '/tools/demir-at.html': `
      <path d="M57 26h6v60h-6z" fill="#b9a25a"/><path d="M38 95q22-18 44 0z" fill="#e3c768"/><circle cx="60" cy="22" r="6" fill="#ffe9a0"/>
      <path class="can a-terazi" d="M14 24q46-9 92 0l0 4q-46-8-92 0z" fill="#e3c768"/>
      ${[['', 6], ['sag', 72]].map(([c, x]) => `<g class="can a-kefe ${c}"><g transform="translate(${x} 0)"><path d="M21 28 4 66M21 28l17 38" stroke="#fff3c4" stroke-width="1.200"/><path d="M0 66h42q-6 12-21 12T0 66z" fill="#c79f3a"/><path d="M0 66h42l-1 3H1z" fill="#fff0b0"/>
        <g fill="none" stroke="#eef4ff" stroke-width="2.200"><circle cx="10" cy="59" r="6"/><circle cx="32" cy="59" r="6"/></g><path d="M10 59 17 50h11l4 9M28 50l-2-7h-4" fill="none" stroke="#eef4ff" stroke-width="1.800"/><path d="M12 50q5-4 9-1l7-1-2 5-10 1z" fill="${c ? '#39b6ff' : '#ff4d3d'}"/><path d="M17 54h9l-2 5h-6z" fill="#8a94a3"/></g></g>`).join('')}`
  };
  const KARAKTER = {
    'pipe': ' ═══╗   ╔═══╗\n    ║   ║   ║\n    ╚═══╝   ╚══▶\n\n  BASINÇ ▓▓▓▓▓░░░',
    'outrun': '      /   |   \\\n     /    |    \\\n    /     |     \\\n   /    ┌─┴─┐    \\\n  /     │▓▓▓│     \\',
    'bugy': '   ┌──┐ ┌─────┐\n   │▪ ├─┤░░░░░├┐\n   └──┘ └┬─┬─┬┘\n         ╵ ╵ ╵',
    'deb': '    ╭───────╮\n    │ ◉   ◉ │\n    │  ───  │\n    ╰──┬─┬──╯\n     ╭─┴─┴─╮',
    'screen saver': '  ·    *      ·\n     ·    ✦\n  *     ·     *\n     ·      ·\n   ✦     *    ·'
  };

  const sekmeler = qa('.cvm-tus');
  const paneller = sekmeler.map((s) => document.getElementById(s.getAttribute('aria-controls')));
  const ogeler = paneller.map((p) => qa('a, button', p));
  const resim = q('.cvm-resim');
  const [ac, komutAc] = qa('.cvm-calistir');
  const yazi = q('.cvm-yazi p');
  const komut = q('.cvm-komut');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)');
  let bant = 0;
  let sira = 0;
  let yazan = 0;
  let fare = '';

  const kod = (adres) => adres.split('/').filter(Boolean).pop().replace('.html', '');

  const gorsel = (oge) => {
    const adres = oge.getAttribute('href');
    if (!adres) {
      const pre = document.createElement('pre');
      pre.textContent = KARAKTER[oge.dataset.command] || '';
      return pre;
    }
    if (CIZIM[adres]) {
      const kutu = document.createElement('template');
      kutu.innerHTML = `<svg viewBox="0 0 120 100">${CIZIM[adres]}</svg>`;
      return kutu.content.firstChild;
    }
    const img = new Image(720, 405);
    img.alt = '';
    img.src = `/assets/img/lab/${kod(adres)}.webp`;
    return img;
  };

  // Aciklama ve komut, daktilo gibi yazilir.
  const daktilo = (...isler) => {
    clearInterval(yazan);
    let n = sakin.matches ? 1e4 : 0;
    const adim = () => {
      n += 2;
      for (const [el, metin] of isler) el.textContent = metin.slice(0, n);
      if (isler.every(([, metin]) => n >= metin.length)) clearInterval(yazan);
    };
    yazan = setInterval(adim, 22);
    adim();
  };

  const sec = (i) => {
    const liste = ogeler[bant];
    sira = (i + liste.length) % liste.length;
    const oge = liste[sira];
    const adres = oge.getAttribute('href');
    liste.forEach((o) => o.classList.toggle('secili', o === oge));
    resim.replaceChildren(gorsel(oge));
    resim.classList.remove('gec');
    void resim.offsetWidth; // gecisi yeniden baslatir
    resim.classList.add('gec');
    q('.cvm-yazi strong').textContent = oge.textContent.trim();
    q('.cvm-yazi small').textContent = oge.dataset.tur;
    daktilo([yazi, oge.getAttribute('aria-description')], [komut, `> çalıştır ${adres ? kod(adres) : oge.dataset.command}`]);
    q('.cvm-sinyal').textContent = `CVM-80 · ${'▓'.repeat(sira + 1)}${'░'.repeat(liste.length - sira - 1)} ${sira + 1}/${liste.length}`;
    ac.hidden = !adres;
    komutAc.hidden = Boolean(adres);
    if (adres) { ac.href = adres; resim.href = adres; } else resim.removeAttribute('href');
    cvm.dispatchEvent(new CustomEvent('cvm:sec', { bubbles: true })); // Bugy bakar
  };

  const bantSec = (b, odak) => {
    bant = (b + sekmeler.length) % sekmeler.length;
    sekmeler.forEach((s, k) => {
      s.setAttribute('aria-selected', String(k === bant));
      s.tabIndex = k === bant ? 0 : -1;
      paneller[k].hidden = k !== bant;
    });
    q('.cvm-yol').textContent = `C:\\LAB\\${sekmeler[bant].lastChild.textContent.toLocaleUpperCase('tr')}  ${ogeler[bant].length} KAYIT`;
    if (odak) sekmeler[bant].focus();
    sec(0);
  };

  sekmeler.forEach((s, k) => {
    s.addEventListener('click', () => bantSec(k));
    s.addEventListener('keydown', (e) => {
      const yon = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (yon) { e.preventDefault(); bantSec(bant + yon, true); }
    });
  });

  ogeler.forEach((liste, b) => liste.forEach((oge, i) => {
    let yalnizSec = false;
    const git = () => { if (sira !== i) sec(i); };
    oge.addEventListener('pointerdown', (e) => { yalnizSec = e.pointerType !== 'mouse' && sira !== i; });
    // Sayfa kayarken duran farenin altina giren satir secilmesin: hareket ara.
    oge.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && fare !== `${e.screenX},${e.screenY}`) git(); });
    oge.addEventListener('focus', () => { if (!yalnizSec) git(); });
    // Yakalama asamasi: ilk dokunus terminal komutunu da baslatmamali.
    oge.parentElement.addEventListener('click', (e) => {
      if (!yalnizSec) return;
      yalnizSec = false;
      e.preventDefault();
      e.stopPropagation();
      git();
    }, true);
    oge.addEventListener('keydown', (e) => {
      const yon = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!yon) return;
      e.preventDefault();
      ogeler[b][(i + yon + liste.length) % liste.length].focus();
    });
  }));

  addEventListener('pointermove', (e) => { fare = `${e.screenX},${e.screenY}`; }, { passive: true });

  const komutBaslat = () => ogeler[bant][sira].click();
  komutAc.addEventListener('click', komutBaslat);
  resim.addEventListener('click', () => { if (!resim.hasAttribute('href')) komutBaslat(); });

  // Odak terminalin icindeyken 1, 2, 3 bant degistirir.
  cvm.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-3]$/.test(e.key)) return;
    e.preventDefault();
    bantSec(Number(e.key) - 1, true);
  });

  q('.cvm-renk').addEventListener('click', (e) => {
    const kehribar = cvm.classList.toggle('kehribar');
    e.currentTarget.setAttribute('aria-pressed', String(kehribar));
    qa('b', e.currentTarget).forEach((x, i) => x.classList.toggle('on', i === Number(kehribar)));
  });
})();
