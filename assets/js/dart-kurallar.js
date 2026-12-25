/**
 * Dart skorbordu "?" düğmesi: seçili oyunun kısa kuralları ve ipuçları.
 * [data-kural-ac] taşıyan her düğme pencereyi açar. Açıkken bilgisayar rakip atmaz.
 */
(function () {
  'use strict';

  var METIN = {
    tr: {
      x01: { ad: '501', kural: [
        '501’den başlarsın, her turda 3 ok atarsın. Vurduğun puan düşer.',
        'İnce dış halka 2 katı, ince iç halka 3 katı sayar. Orta 50, çevresi 25.',
        'Tam sıfıra ilk inen kazanır.',
        'Double-out açıksa son ok dış halkaya ya da 50’ye gelmeli.',
        'Sıfırın altına ya da 1’e düşersen tur yanar, puanın tur başına döner.'
      ], ipucu: [
        'Önce triple 20’yi hedefle. 170 ve altında bitiş yolu skorun yanında yazar.',
        'Sona 32 ya da 40 bırak. Double 16 ve double 20 en rahat bitişlerdir.'
      ] },
      atc: { ad: 'Around the Clock', kural: [
        '1’den 20’ye sırayla vur, en son ortayı vur.',
        'Her turda 3 ok atarsın. Doğru sayıyı vurunca sıradaki hedefe geçersin.',
        'Sayının her yeri geçerli: tek, double ve triple aynı sayılır.',
        'Ortayı ilk vuran kazanır. 25 de 50 de olur.'
      ], ipucu: [
        'Sıradaki hedef tahtada altın renkle parlar.',
        'Halkaları kovalama. Sayının en geniş yerine at.'
      ] },
      cricket: { ad: 'Cricket', kural: [
        'Yalnızca 15, 16, 17, 18, 19, 20 ve orta sayılır.',
        'Bir sayıyı 3 işaretle kapatırsın: tek 1, double 2, triple 3 işaret.',
        'Ortada 25 bir, 50 iki işarettir.',
        'Sen kapattın, rakip kapatmadıysa fazladan her işaret sana o sayı kadar puan yazar.',
        'İkiniz de kapattıysanız o sayı artık puan vermez.',
        'Hepsini kapatan ve puanı geride olmayan kazanır.'
      ], ipucu: [
        '/ bir, ✕ iki işarettir. ⊗ sayı kapandı demektir.',
        '20’den başla: en çok puanı o getirir.',
        'Gerideysen kapattığın sayıdan puan topla, öndeysen yeni sayı kapat.'
      ] }
    },
    en: {
      x01: { ad: '501', kural: [
        'Start on 501 and throw 3 darts a turn. What you hit comes off your score.',
        'The thin outer ring counts double, the thin inner ring treble. The centre is 50, the ring around it 25.',
        'First to exactly zero wins.',
        'With Double-out on, the last dart must land in the outer ring or the 50.',
        'Go below zero or leave 1 and you bust: your score goes back to the start of the turn.'
      ], ipucu: [
        'Aim for treble 20 first. From 170 down, a way to finish shows by your score.',
        'Leave 32 or 40 for the end. Double 16 and double 20 are the friendliest finishes.'
      ] },
      atc: { ad: 'Around the Clock', kural: [
        'Hit 1 to 20 in order, then the Bull.',
        'You throw 3 darts a turn. Hit your number and you move on to the next.',
        'Any part of the number counts: single, double and treble are the same.',
        'First to hit the Bull wins. Both 25 and 50 are good.'
      ], ipucu: [
        'Your next target glows gold on the board.',
        'Do not chase the rings. Aim for the widest part of the number.'
      ] },
      cricket: { ad: 'Cricket', kural: [
        'Only 15, 16, 17, 18, 19, 20 and the Bull count.',
        'Three marks close a number: single 1, double 2, treble 3.',
        'In the Bull, 25 is one mark and 50 is two.',
        'If you closed a number and your rival has not, every extra mark scores its value for you.',
        'Once you have both closed it, it scores nothing.',
        'Close everything without being behind on points and you win.'
      ], ipucu: [
        '/ is one mark, ✕ is two. ⊗ means closed.',
        'Start with 20: it scores the most.',
        'Behind? Score on a number you closed. Ahead? Close a new one.'
      ] }
    }
  };

  var dil = window.ConviviumDartDil;
  var kok = document.documentElement;
  var pencere = document.createElement('dialog');
  pencere.className = 'dart-kurallar';
  pencere.setAttribute('aria-labelledby', 'kuralBaslik');
  document.body.appendChild(pencere);

  function ekle(ust, etiket, metin) {
    var e = document.createElement(etiket);
    if (metin) e.textContent = metin;
    ust.appendChild(e);
    return e;
  }
  function liste(maddeler) {
    var ul = ekle(pencere, 'ul');
    maddeler.forEach(function (m) { ekle(ul, 'li', m); });
  }
  function ac() {
    var secili = document.querySelector('.dart-mode-btn.is-active[data-mode]');
    var m = METIN[dil.dil()][secili ? secili.dataset.mode : 'x01'];
    pencere.replaceChildren();
    ekle(pencere, 'h2', m.ad).id = 'kuralBaslik';
    liste(m.kural);
    ekle(pencere, 'h3', dil.t('İpuçları'));
    liste(m.ipucu);
    var kapat = ekle(pencere, 'button', dil.t('Anladım'));
    kapat.type = 'button';
    if (kok.dataset.ekran === 'kur') kapat.dataset.sfx = 'dart.hit';
    kapat.addEventListener('click', function () { pencere.close(); });
    kok.dataset.kural = 'acik';
    pencere.showModal();
    pencere.scrollTop = 0;
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-kural-ac]')) ac();
    else if (e.target === pencere) {
      var k = pencere.getBoundingClientRect(); // yalnızca pencerenin dışına dokununca kapanır
      if (e.clientX < k.left || e.clientX > k.right || e.clientY < k.top || e.clientY > k.bottom) pencere.close();
    }
  });
  pencere.addEventListener('close', function () {
    delete kok.dataset.kural;
    if (window.ConviviumDartMatch) window.ConviviumDartMatch.resume();
  });
})();
