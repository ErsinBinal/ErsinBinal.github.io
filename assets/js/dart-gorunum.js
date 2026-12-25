/**
 * Dart skorbordu görünümleri: "klasik" (tek sayfa) ve "pub" (önce kur, sonra oyna).
 *
 * Puanlama, giriş, çevrimiçi maç ve kayıt dart-skorbord.js'te kalır; burası yalnızca
 * aynı öğeleri farklı yerleştirir ve pub tahtasını süsler. <head> içinde, ertelemeden
 * yüklenir ki sayfa ilk boyamada doğru görünümle gelsin.
 *
 *   <html data-gorunum="klasik|pub" data-ekran="kur|mac">   (ekran yalnızca pub'da)
 */
(function () {
  'use strict';

  var ANAHTAR = 'convivium.dart.gorunum';
  var VARSAYILAN = 'pub';
  var kok = document.documentElement;
  var yaz = window.ConviviumDartDil.yaz;
  var SVG = 'http://www.w3.org/2000/svg';
  var SIRA = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

  function oku() {
    try {
      var v = localStorage.getItem(ANAHTAR);
      return v === 'klasik' || v === 'pub' ? v : VARSAYILAN;
    } catch (e) { return VARSAYILAN; }
  }
  function uygula(v) {
    kok.dataset.gorunum = v;
    if (v === 'pub') kok.dataset.ekran = 'kur';
    else delete kok.dataset.ekran;
  }
  uygula(oku());

  function yap(etiket, ozellik, html) {
    var e = document.createElement(etiket);
    Object.keys(ozellik || {}).forEach(function (k) { e.setAttribute(k, ozellik[k]); });
    if (html) e.innerHTML = html;
    return e;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var mac = window.ConviviumDartMatch;
    var uygulama = document.getElementById('dartApp');
    if (!mac || !uygulama) { uygula('klasik'); return; }
    var basladi = false;

    // --- Görünüm seçici ---
    var kutu = yap('div', { 'class': 'dart-setting dart-gorunum' },
      '<span class="dart-setting-label" id="gorunumLabel">Görünüm</span>' +
      '<div class="dart-mode-select" role="group" aria-labelledby="gorunumLabel">' +
      '<button type="button" class="dart-mode-btn" data-gorunum-sec="klasik">Klasik</button>' +
      '<button type="button" class="dart-mode-btn" data-gorunum-sec="pub">Pub</button></div>');
    document.querySelector('.dart-settings').appendChild(kutu);
    function boya() {
      kutu.querySelectorAll('button').forEach(function (b) {
        var on = b.dataset.gorunumSec === kok.dataset.gorunum;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      // Pub ayar ekranındaki her düğme, tahtaya saplanan ok gibi ses çıkarır.
      document.querySelectorAll('.dart-topbar a, .dart-status-panel button, .dart-auth-grid button, .dart-online button, .pub-basla button').forEach(function (b) {
        if (kok.dataset.gorunum === 'pub') b.dataset.sfx = 'dart.hit';
        else delete b.dataset.sfx;
      });
    }
    kutu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gorunum-sec]');
      if (!b || b.dataset.gorunumSec === kok.dataset.gorunum) return;
      try { localStorage.setItem(ANAHTAR, b.dataset.gorunumSec); } catch (err) { /* özel sekme */ }
      uygula(b.dataset.gorunumSec);
      tahtayiKur();
      boya();
      macDugmeleri();
      mac.resume();
      b.scrollIntoView({ block: 'nearest' });
    });

    // --- Oyuncu kartları: giriş ve rakip seçimi "Değiştir" ile açılır ---
    document.querySelectorAll('.dart-auth-card').forEach(function (kart) {
      var b = yap('button', { type: 'button', 'class': 'pub-degistir', 'aria-expanded': 'false' }, 'Değiştir');
      kart.querySelector('.dart-card-head').appendChild(b);
      b.addEventListener('click', function () {
        var acik = kart.classList.toggle('is-acik');
        b.setAttribute('aria-expanded', String(acik));
        yaz(b, acik ? 'Kapat' : 'Değiştir');
      });
    });

    // --- Kurulum altı ve maç çubuğu ---
    var alt = yap('div', { 'class': 'pub-basla' },
      '<button type="button" class="pub-ana" id="pubBasla">Maça başla</button>' +
      '<button type="button" id="pubDon" hidden>Süren maça dön</button>' +
      '<button type="button" id="pubUzak" aria-expanded="false">Uzaktaki biriyle oyna</button>');
    document.querySelector('.dart-auth-grid').after(alt);
    var ayar = yap('button', { type: 'button', 'class': 'pub-ayar' }, 'Ayarlar');
    uygulama.prepend(ayar);
    var tezgah = yap('div', { 'class': 'pub-tezgah' },
      '<button type="button" id="pubIska">Iska</button>' +
      '<button type="button" id="pubTus" aria-expanded="false">Tuşlarla gir</button>');
    // Maçta kurallar tahtanın boş köşesinden açılır; düğmelerin yerini değiştirmez.
    document.querySelector('.dart-board-wrap').appendChild(
      yap('button', { type: 'button', 'class': 'dart-bilgi pub-bilgi', 'data-kural-ac': '', 'aria-label': 'Oyunun kuralları' }, '?'));
    uygulama.appendChild(tezgah);
    var $ = function (i) { return document.getElementById(i); };

    function macDugmeleri() {
      yaz($('pubBasla'), basladi && !mac.isOnline() ? 'Yeni maça başla' : 'Maça başla');
      $('pubDon').hidden = !basladi || mac.isOnline();
    }
    function ekran(ad) {
      kok.dataset.ekran = ad;
      window.scrollTo(0, 0);
      macDugmeleri();
      (ad === 'mac' ? ayar : $('pubBasla')).focus({ preventScroll: true });
    }
    $('pubBasla').addEventListener('click', function () {
      ekran('mac');
      if (!mac.isOnline()) { basladi = true; mac.newMatch({ keepRivals: true, quiet: true }); }
      ayar.focus({ preventScroll: true });
    });
    $('pubDon').addEventListener('click', function () { ekran('mac'); mac.resume(); });
    ayar.addEventListener('click', function () { ekran('kur'); });
    $('pubUzak').addEventListener('click', function () {
      var acik = uygulama.classList.toggle('pub-uzak-acik');
      this.setAttribute('aria-expanded', String(acik));
    });
    $('pubIska').addEventListener('click', function () {
      mac.input({ value: 0, isDouble: false, segment: 'MISS', label: 'Iska' });
    });
    $('pubTus').addEventListener('click', function () {
      var acik = uygulama.classList.toggle('pub-tus-acik');
      this.setAttribute('aria-expanded', String(acik));
      yaz(this, acik ? 'Tahtaya dön' : 'Tuşlarla gir');
    });

    // --- Pub tahtası ---
    var svg = $('dartBoardSvg');
    var altKat = null, ustKat = null, okKat = null;
    var oklar = [];
    var sonDokunus = null;

    function s(etiket, o) {
      var e = document.createElementNS(SVG, etiket);
      Object.keys(o).forEach(function (k) { e.setAttribute(k, o[k]); });
      return e;
    }
    function nokta(r, derece) {
      var t = derece * Math.PI / 180;
      return [r * Math.sin(t), -r * Math.cos(t)];
    }

    function tahtayiKur() {
      if (altKat) { altKat.remove(); ustKat.remove(); okKat.remove(); altKat = ustKat = okKat = null; }
      if (kok.dataset.gorunum !== 'pub') { svg.setAttribute('viewBox', '-200 -200 400 400'); return; }
      svg.setAttribute('viewBox', '-236 -232 472 480');

      altKat = s('g', { 'class': 'pub-alt', 'aria-hidden': 'true' });
      altKat.innerHTML =
        '<defs>' +
        '<radialGradient id="pLastik" cx=".5" cy=".5" r=".5"><stop offset=".84" stop-color="#050505"/><stop offset=".875" stop-color="#3b3936"/><stop offset=".915" stop-color="#1c1b1a"/><stop offset=".97" stop-color="#2b2928"/><stop offset="1" stop-color="#060606"/></radialGradient>' +
        '<linearGradient id="pCember" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#fff"/><stop offset=".3" stop-color="#a9adb1"/><stop offset=".6" stop-color="#54585c"/><stop offset="1" stop-color="#c9cdd0"/></linearGradient>' +
        '<radialGradient id="pIsik" cx=".42" cy=".2" r=".95"><stop stop-color="#fff2c8" stop-opacity=".36"/><stop offset=".45" stop-color="#ffdf9a" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>' +
        '<radialGradient id="pBullD" cx=".4" cy=".32" r=".7"><stop stop-color="#2f9a64"/><stop offset="1" stop-color="#0b4a2c"/></radialGradient>' +
        '<radialGradient id="pBullI" cx=".4" cy=".32" r=".7"><stop stop-color="#f0564e"/><stop offset="1" stop-color="#8c1414"/></radialGradient>' +
        '<linearGradient id="pPirinc" x1="0" x2="1"><stop stop-color="#6b4710"/><stop offset=".35" stop-color="#ffe6a0"/><stop offset=".6" stop-color="#c08a2c"/><stop offset="1" stop-color="#5b3a0b"/></linearGradient>' +
        '<pattern id="pSisal" width="128" height="128" patternUnits="userSpaceOnUse"><image href="/assets/images/dart-pub/sisal.webp" width="128" height="128"/></pattern>' +
        '<filter id="pGolge" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="7"/></filter>' +
        '</defs>' +
        '<ellipse cx="9" cy="22" rx="222" ry="220" fill="#000" opacity=".7" filter="url(#pGolge)"/>' +
        '<circle cy="9" r="224" fill="#0a0908"/><circle cy="5" r="224" fill="#191716"/>' +
        '<circle r="224" fill="url(#pLastik)"/>' +
        '<circle r="223" fill="none" stroke="#6a6560" stroke-width="1" opacity=".7"/>' +
        '<path d="M-150 -156A216 216 0 0 1 90 -196" fill="none" stroke="#fff3d6" stroke-width="5" stroke-linecap="round" opacity=".13"/>' +
        '<circle r="197" fill="#0b0b0b"/>';
      svg.prepend(altKat);

      // Tel örgü: her telin gölgesi, gövdesi ve parıltısı.
      var tel = '';
      [27, 99, 107, 162, 170].forEach(function (r) {
        tel += '<circle r="' + r + '" cx="1" cy="1.7" class="t-g"/><circle r="' + r + '" class="t-m"/><circle r="' + r + '" class="t-p"/>';
      });
      for (var i = 0; i < 20; i += 1) {
        var a = nokta(27, i * 18 + 9), b = nokta(174, i * 18 + 9);
        var d = 'M' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'L' + b[0].toFixed(2) + ' ' + b[1].toFixed(2);
        tel += '<path d="' + d + '" transform="translate(1 1.7)" class="t-g"/><path d="' + d + '" class="t-m"/><path d="' + d + '" class="t-p"/>';
      }
      ustKat = s('g', { 'class': 'pub-ust', 'aria-hidden': 'true' });
      ustKat.innerHTML =
        '<circle r="170" fill="url(#pSisal)"/>' + tel +
        '<circle r="11" cx=".8" cy="1.4" class="t-g"/><circle r="11" class="t-m"/><circle r="11" class="t-p"/>' +
        '<circle r="197" fill="none" stroke="url(#pCember)" stroke-width="2.6"/>' +
        '<circle r="198" fill="url(#pIsik)"/>';
      svg.appendChild(ustKat);
      svg.appendChild(svg.querySelector('.db-hedef')); // hedef vurgusu dokunun üstünde, okların altında
      okKat = s('g', { 'class': 'pub-oklar', 'aria-hidden': 'true' });
      svg.appendChild(okKat);
      oklar.forEach(function (o) { okKat.appendChild(okCiz(o)); });
    }

    // Okun saplandığı yer: dokunulan nokta; yoksa bölgenin ortası civarı.
    function yer(segment, deger) {
      if (!segment && deger != null) {
        segment = deger === 0 ? 'MISS' : deger === 50 ? 'BULL' : deger === 25 ? 'OUTER_BULL' : deger <= 20 ? 'S' + deger
          : deger % 3 === 0 && deger / 3 <= 20 ? 'T' + deger / 3 : deger % 2 === 0 && deger <= 40 ? 'D' + deger / 2 : 'MISS';
      }
      var ras = function (m) { return (Math.random() - .5) * m; };
      if (segment === 'BULL') return [ras(8), ras(8)];
      if (segment === 'OUTER_BULL') return nokta(19, Math.random() * 360);
      var m = /^([SDT])(\d+)$/.exec(segment || '');
      if (!m) return nokta(211 + ras(8), Math.random() * 360);
      var r = m[1] === 'T' ? 103 : m[1] === 'D' ? 166 : 134 + ras(30);
      return nokta(r, SIRA.indexOf(Number(m[2])) * 18 + ras(8));
    }

    // Atıcının gözünden ok: uç tahtada, gövde ve kanat bize doğru.
    function okCiz(o) {
      var g = s('g', { transform: 'translate(' + o.x.toFixed(1) + ' ' + o.y.toFixed(1) + ')' });
      var renk = o.slot === 'BLUE' ? ['#3f9fe0', '#1b5f99', '#0f3e69'] : ['#ea4b46', '#a81d1d', '#6d0f0f'];
      g.innerHTML =
        '<g transform="rotate(' + (o.aci - 26) + ')"><path d="M0 0L5 40L16 56L6 53L0 62L-6 53L-16 56L-4 40Z" fill="#000" opacity=".42" transform="translate(5 5)"/></g>' +
        '<g class="pub-ok" transform="rotate(' + o.aci + ')"><path d="M-.7 0L-1.1 12H1.1L.7 0Z" fill="#e8ebee"/>' +
        '<path d="M-2 11L-3.6 15V30L-2.6 33H2.6L3.6 30V15L2 11Z" fill="url(#pPirinc)"/>' +
        '<path d="M-3.6 17H3.6M-3.6 20H3.6M-3.6 23H3.6M-3.6 26H3.6" stroke="#4c3107" stroke-width=".9"/>' +
        '<path d="M-1.8 33H1.8L2.2 42H-2.2Z" fill="#15171a"/>' +
        '<path d="M0 39L-17 47L-15 60L0 52Z" fill="' + renk[0] + '"/><path d="M0 39L17 47L15 60L0 52Z" fill="' + renk[1] + '"/>' +
        '<path d="M0 39L-5 55L0 66L5 55Z" fill="' + renk[2] + '"/><path d="M0 39V66M0 39L-17 47M0 39L17 47" stroke="#fff" stroke-opacity=".45" stroke-width=".7" fill="none"/></g>';
      return g;
    }

    function temizle() { oklar = []; if (okKat) okKat.replaceChildren(); }

    svg.addEventListener('click', function (e) {
      var m = svg.getScreenCTM();
      sonDokunus = null;
      if (!m || e.detail === 0) return; // klavye
      var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      sonDokunus = [p.x, p.y];
    }, true);
    window.addEventListener('convivium:dart', function (e) {
      var d = e.detail;
      if (d.index === 1) temizle();
      var p = sonDokunus || yer(d.segment, d.value);
      sonDokunus = null;
      var o = { x: p[0], y: p[1], aci: -14 + Math.random() * 30 - p[0] / 12, slot: d.slot };
      oklar.push(o);
      if (okKat) okKat.appendChild(okCiz(o));
    });
    // Geri al, yeni maç ve mod değişimi: tahtadaki ok sayısı turla eşitlenir.
    $('undoButton').addEventListener('click', function () {
      var v = mac.turnValues();
      if (oklar.length > v.length && v.length) { oklar.length = v.length; }
      else { oklar = v.map(function (x) { var p = yer(null, x); return { x: p[0], y: p[1], aci: Math.random() * 20 - 10, slot: document.getElementById('cardBLUE').classList.contains('is-active') ? 'BLUE' : 'RED' }; }); }
      if (okKat) { okKat.replaceChildren(); oklar.forEach(function (o) { okKat.appendChild(okCiz(o)); }); }
    });
    ['newMatchButton', 'overlayResetButton', 'pubBasla'].forEach(function (i) { $(i).addEventListener('click', temizle, true); });
    document.querySelector('.dart-mode-select').addEventListener('click', temizle);

    // Double-out bir düğme değil; aynı sesi burada alır.
    $('doubleOutToggle').addEventListener('change', function () {
      if (kok.dataset.ekran === 'kur' && window.ConviviumAudio) window.ConviviumAudio.play('dart.hit');
    });

    tahtayiKur();
    boya();
    macDugmeleri();
    window.ConviviumDartDil.tara(document.body);
  });
})();
