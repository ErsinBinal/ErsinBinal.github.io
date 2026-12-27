/**
 * Dart skorbordunun arayüz dili (Türkçe / English). Seçim spiker düğmelerinden gelir.
 *
 * Anahtar, Türkçe metnin kendisidir; İngilizcesi yoksa Türkçesi görünür.
 *   yaz(öğe, 'Sıradaki: {0}', ad)      metni yazar, dil değişince kendisi yeniler
 *   yaz(öğe, ['Sıradaki: {0}', ad])    aynısı, tek değer olarak taşınabilir biçim
 *   tara(kök)                          sayfada hazır duran metinleri kaydeder
 */
(function () {
  'use strict';

  var ANAHTAR = 'convivium.dart.dil';
  // Oyuncunun kendi yazdığı adlar çevrilmez; yalnızca bu hazır adlar çevrilir.
  var ADLAR = { 'Kırmızı Oyuncu': 'Red Player', 'Mavi Oyuncu': 'Blue Player', 'Ev sahibi': 'Host', 'Misafir': 'Guest' };
  var EN = {
    // Sayfa
    'Dart Skorbord | Convivium': 'Dart Scoreboard | Convivium',
    'İçeriğe geç': 'Skip to content', 'Dart Skorbord': 'Dart Scoreboard', 'Sayfalar': 'Site navigation',
    'Ana Sayfa': 'Home', 'Üyelik': 'Account', 'Maç ayarları': 'Match settings', 'Oyun': 'Game', 'Yeni Maç': 'New match',
    'Oyunu bitiren son ok double olmalı': 'The last dart must be a double', 'Yeni Maç Başlat': 'Start a new match',
    'Tahtada vurduğun yere dokun. Tek, double ve triple kendiliğinden hesaplanır. İstersen aşağıdaki tuşlarla ya da sayı yazarak da girebilirsin.':
      'Tap a segment on the board: single, treble and double are counted for you. The keypad and manual entry are below.',
    'Dart tahtası, vurduğun yere dokun': 'Dartboard, click a segment to score',
    'Dart tahtası': 'Dartboard', 'Skor gir': 'Score entry', 'Skoru elle gir': 'Manual score entry',
    'Okun skoru (0-60)': 'Dart score (0-60)', 'Onayla': 'Enter', 'Maç': 'Match',
    // Oyuncular ve çevrimiçi
    'Online oyun': 'Online game', 'Online Oyun': 'Online game', 'Oyuncuların girişi': 'Player sign-in',
    'Oda kur ya da arkadaşının koduyla katıl. Üyelik gerekmez.': 'Create a room or join with a code. You can play as a guest.',
    'Görünecek adın (istersen)': 'Display name (optional)', 'Oda Kur': 'Create room', 'ODA KODU': 'ROOM CODE', 'Oda kodu': 'Room code',
    'Oda kodu:': 'Room code:', 'Katıl': 'Join', 'Ayrıl': 'Leave', 'Oda kodunu yaz.': 'Enter a room code.',
    'Kırmızı oyuncu girişi': 'Red player sign-in', 'Mavi oyuncu girişi': 'Blue player sign-in', 'E-posta': 'Email', 'Şifre': 'Password',
    'Kırmızı oyuncunun e-postası': 'Red player email', 'Kırmızı oyuncunun şifresi': 'Red player password',
    'Mavi oyuncunun e-postası': 'Blue player email', 'Mavi oyuncunun şifresi': 'Blue player password',
    'Giriş': 'Sign in', 'Çıkış': 'Sign out', 'Misafir.': 'Guest.', '— ya da bilgisayara karşı —': '— or a CPU rival —',
    'Aktif: {0}': 'Signed in: {0}', 'Oturumun açılmadı.': 'Could not read the session.', 'E-postanı ve şifreni yaz.': 'Email and password are required.',
    'Giriş yapılıyor...': 'Signing in...', 'Giriş yapılamadı.': 'Could not sign in.', 'Çıkış yapılıyor...': 'Signing out...',
    'Çıkış yapılamadı.': 'Could not sign out.', 'Hesap bağlantısı yüklenemedi.': 'The Supabase SDK did not load.',
    'Bağlanıyor...': 'Connecting...', 'Oda kodu: {0}. Rakibini bekliyoruz.': 'Room code: {0} — waiting for a rival.',
    'Odaya girdin. Rakibin bağlanmasını bekliyoruz...': 'You joined the room. Waiting to sync with your rival...',
    'Rakibin geldi. İyi oyunlar!': 'Your rival is here. Good darts!', 'Rakibin ayrıldı. Yeniden bağlanmasını bekle.': 'Your rival left. Wait for them to reconnect.',
    'Online oyundan çıktın.': 'Online session closed.', 'Online bağlantı kurulamadı.': 'Online connection error.',
    'Online oyun şu an açılamıyor.': 'Online play needs a Supabase setup.',
    'Online bağlantı şu an kullanılamıyor.': 'Supabase Realtime is not available.', 'Odaya bağlanılamadı ({0}).': 'Could not connect to the channel ({0}).',
    // Kayıt durumu
    'Misafir olarak oynuyorsunuz. İki oyuncu da giriş yaparsa maç kaydedilir.': 'Guest mode. Match stats are saved when both players sign in.',
    'Hesap bağlantısı kurulamadı. Misafir olarak oynayabilirsin.': 'No Supabase connection. The scoreboard runs in guest mode.',
    'Kayıt için iki ayrı hesap gerekiyor. Aynı hesapla oynanan maç kaydedilmez.': 'Two different accounts are needed. A match played on one account is not saved.',
    'Hesaplar bağlı. Maç bitince bütün atışlar iki oyuncunun da paneline kaydedilir.': 'Saving is on. Every throw goes to both dashboards when the match ends.',
    'Tur sayılmadı. Kayıt durumuna maç bitince yeniden bakılacak.': 'Bust recorded. Sync is checked again when the match ends.',
    'Online maç bitti. (Online maçlar şimdilik kaydedilmiyor.)': 'Online match finished. (Online matches are not saved yet.)',
    'Maç bitti. Hesap bağlantısı olmadığı için kaydedilmedi.': 'Match finished in guest mode. It was not saved: no Supabase connection.',
    'Maç bitti. Kaydedilmesi için en az bir oyuncunun giriş yapması gerekiyordu.': 'Match finished. Sign in with at least one account to save.',
    'Maç kaydediliyor...': 'Saving the match...', 'Maç kaydedildi.': 'Match saved.',
    'Maç kaydedilemedi: {0}': 'Could not save the match: {0}',
    // Maç
    'Skorlar': 'Scores', 'Ortalama': 'Average', 'Sıra': 'Turns', 'En Yüksek': 'Highest', 'Sıradaki oyuncu': 'Current turn',
    'Around the Clock skorları': 'Around the Clock scores', 'Cricket skorları': 'Cricket scores', 'Hedef': 'Target', 'Bu tur': 'This turn',
    'Bu turdaki atışlar': 'Darts thrown', 'Tur toplamı': 'Turn total', 'Geri Al': 'Undo', 'Bitişe hazırlık atışı yap': 'Set up a finish',
    'Sıradaki: {0}': 'Next: {0}', '{0} düşünüyor...': '{0} is thinking...', 'Sıra sende': 'Your turn', 'Rakip atıyor: {0}': 'Rival throwing: {0}',
    '{0} kazandı': '{0} wins', 'Berabere': 'Draw', 'Berabere.': 'It is a draw.', 'Bitti': 'Done',
    'Sıradaki: {0} — Hedef {1}': 'Next: {0} — Target {1}', '{0} düşünüyor... (Hedef {1})': '{0} is thinking... (Target {1})',
    'Sıra sende: {0}': 'Your turn — Target {0}',
    '{0} bütün sayıları vurdu.': '{0} cleared every target.', 'Cricket bitti': 'Cricket over', '{0} kazandı ({1} puan).': '{0} wins ({1} points).',
    'Bitirmek için son okun double ya da Bull olması gerekiyor. Sıra rakibe geçti.': 'Double-out: you must finish on a double or the Bull. Your rival is up.',
    'Fazla attın, bu tur sayılmadı. Sıra rakibe geçti.': 'No score this turn. Your rival is up.',
    'Leg senin': 'Game shot', '{0} maçı bitirdi.': '{0} wins the match.', 'Harika tur': 'Great turn', 'Düşük tur': 'Low turn', 'Tur': 'Turn',
    'Bu tur toplam: {0}': 'Turn total: {0}', '{0} puan': '{0} points', 'Böyle bir skor yok': 'Invalid score',
    'Tek ok için 0 ile 60 arasında bir sayı yaz.': 'Enter a value from 0 to 60 for one dart.',
    // Görünüm ve spiker
    'Görünüm': 'Look', 'Klasik': 'Classic', 'Değiştir': 'Change', 'Kapat': 'Close', 'Maça başla': 'Start match', 'Yeni maça başla': 'Start a new match',
    'Süren maça dön': 'Back to the match', 'Uzaktaki biriyle oyna': 'Play someone online', 'Ayarlar': 'Settings', 'Iska': 'Miss',
    'Tuşlarla gir': 'Use keypad', 'Tahtaya dön': 'Back to board', 'Dil ve spiker': 'Language and caller', 'Spiker kapalı': 'Caller off',
    'Spikerin ve salonun sesi yapay zekâ ile üretildi.': 'The caller and crowd voices are AI-generated.',
    'Oyunun kuralları': 'Game rules', 'İpuçları': 'Tips', 'Anladım': 'Got it'
  };

  var kayit = new Map(); // öğe ya da metin düğümü -> [anahtar, ...değerler]
  var ozellikler = [];   // { el, ad, asil }
  var dil = oku();
  document.documentElement.lang = dil;

  function oku() {
    try {
      var v = localStorage.getItem(ANAHTAR) || localStorage.getItem('convivium.dart.spiker');
      return v === 'en' ? 'en' : 'tr';
    } catch (e) { return 'tr'; }
  }
  function var_mi(k) { return Object.prototype.hasOwnProperty.call(EN, k); }

  function t(anahtar) {
    var deger = Array.prototype.slice.call(arguments, 1);
    var metin = dil === 'en' && var_mi(anahtar) ? EN[anahtar] : String(anahtar);
    return metin.replace(/\{(\d)\}/g, function (_, i) {
      var d = deger[i];
      return dil === 'en' && Object.prototype.hasOwnProperty.call(ADLAR, d) ? ADLAR[d] : String(d);
    });
  }
  function yaz(el, anahtar) {
    if (!el) return;
    var parca = Array.isArray(anahtar) ? anahtar : Array.prototype.slice.call(arguments, 1);
    kayit.set(el, parca);
    el.textContent = t.apply(null, parca);
  }
  function ozellikYaz(o) {
    var s = o.asil;
    // Tahta bölgeleri: "20 (tek) (20 puan)"
    if (dil === 'en') s = var_mi(s) ? EN[s] : s.replace('(tek)', '(single)').replace(/(\d+) puan/, '$1 points');
    o.el.setAttribute(o.ad, s);
  }

  function tara(kok) {
    var gez = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT), n;
    while ((n = gez.nextNode())) {
      var s = n.nodeValue.trim();
      if (kayit.has(n) || kayit.has(n.parentNode)) continue;
      if (var_mi(s)) kayit.set(n, [s]);
      else if (Object.prototype.hasOwnProperty.call(ADLAR, s)) kayit.set(n, ['{0}', s]);
      else continue;
      metinYaz(n);
    }
    kok.querySelectorAll('[aria-label], [placeholder], [title]').forEach(function (el) {
      ['aria-label', 'placeholder', 'title'].forEach(function (ad) {
        var s = el.getAttribute(ad);
        if (!s || ozellikler.some(function (o) { return o.el === el && o.ad === ad; })) return;
        if (!var_mi(s) && !/\d puan/.test(s)) return;
        var o = { el: el, ad: ad, asil: s };
        ozellikler.push(o);
        ozellikYaz(o);
      });
    });
  }
  function metinYaz(n) {
    // Düğümün çevresindeki boşluk korunur ("Ortalama <strong>").
    var bos = /^(\s*)[\s\S]*?(\s*)$/.exec(n.nodeValue);
    n.nodeValue = bos[1] + t.apply(null, kayit.get(n)) + bos[2];
  }

  function sec(yeni) {
    if (yeni !== 'tr' && yeni !== 'en') return;
    try { localStorage.setItem(ANAHTAR, yeni); } catch (e) { /* özel sekme */ }
    if (yeni === dil) return;
    dil = yeni;
    document.documentElement.lang = dil;
    document.title = t(baslik);
    kayit.forEach(function (parca, n) {
      if (!n.isConnected) kayit.delete(n);
      else if (n.nodeType === 3) metinYaz(n);
      else n.textContent = t.apply(null, parca);
    });
    ozellikler.forEach(ozellikYaz);
  }

  var baslik = document.title;
  document.addEventListener('DOMContentLoaded', function () {
    document.title = t(baslik);
    tara(document.body);
  });

  window.ConviviumDartDil = { t: t, yaz: yaz, tara: tara, sec: sec, dil: function () { return dil; } };
})();
