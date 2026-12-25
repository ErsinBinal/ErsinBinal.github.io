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
    'İçeriğe atla': 'Skip to content', 'Dart Skorbord': 'Dart Scoreboard', 'Site navigasyonu': 'Site navigation',
    'Ana Sayfa': 'Home', 'Üyelik': 'Account', 'Maç ayarları': 'Match settings', 'Oyun': 'Game', 'Yeni Maç': 'New match',
    'Bitiş için son ok double olmalı': 'The last dart must be a double', 'Yeni Maç Başlat': 'Start a new match',
    'Tahtadan segmente dokun: tek / triple / double otomatik hesaplanır. Klasik tuş takımı ve manuel giriş aşağıda korunur.':
      'Tap a segment on the board: single, treble and double are counted for you. The keypad and manual entry are below.',
    'Dart tahtası, segmente tıklayarak skor girin': 'Dartboard, click a segment to score',
    'Görsel dart tahtası': 'Dartboard', 'Skor girişi': 'Score entry', 'Manuel skor girişi': 'Manual score entry',
    'Ok skoru (0-60)': 'Dart score (0-60)', 'Onayla': 'Enter', 'Maç': 'Match',
    // Oyuncular ve çevrimiçi
    'Online oyun': 'Online game', 'Online Oyun': 'Online game', 'Oyuncu girişleri': 'Player sign-in',
    'Oda kurun ya da bir kod ile katılın. Misafir olarak da oynanabilir.': 'Create a room or join with a code. You can play as a guest.',
    'Görüntü adın (opsiyonel)': 'Display name (optional)', 'Oda Kur': 'Create room', 'ODA KODU': 'ROOM CODE', 'Oda kodu': 'Room code',
    'Oda kodu:': 'Room code:', 'Katıl': 'Join', 'Ayrıl': 'Leave', 'Oda kodu girin.': 'Enter a room code.',
    'Kırmızı oyuncu girişi': 'Red player sign-in', 'Mavi oyuncu girişi': 'Blue player sign-in', 'E-posta': 'Email', 'Şifre': 'Password',
    'Kırmızı oyuncu e-posta': 'Red player email', 'Kırmızı oyuncu şifre': 'Red player password',
    'Mavi oyuncu e-posta': 'Blue player email', 'Mavi oyuncu şifre': 'Blue player password',
    'Giriş': 'Sign in', 'Çıkış': 'Sign out', 'Misafir.': 'Guest.', '— ya da CPU rakip —': '— or a CPU rival —',
    'Aktif: {0}': 'Signed in: {0}', 'Oturum okunamadı.': 'Could not read the session.', 'E-posta ve şifre gerekli.': 'Email and password are required.',
    'Giriş yapılıyor...': 'Signing in...', 'Giriş yapılamadı.': 'Could not sign in.', 'Çıkış yapılıyor...': 'Signing out...',
    'Çıkış yapılamadı.': 'Could not sign out.', 'Supabase SDK yüklenemedi.': 'The Supabase SDK did not load.',
    'Bağlanıyor...': 'Connecting...', 'Oda kodu: {0} — rakip bekleniyor.': 'Room code: {0} — waiting for a rival.',
    'Odaya katıldınız. Rakip senkronu bekleniyor...': 'You joined the room. Waiting to sync with your rival...',
    'Rakip bağlandı. İyi oyunlar!': 'Your rival is here. Good darts!', 'Rakip ayrıldı. Yeniden bağlanmasını bekleyin.': 'Your rival left. Wait for them to reconnect.',
    'Online oturum kapatıldı.': 'Online session closed.', 'Online bağlantı hatası.': 'Online connection error.',
    'Online için Supabase yapılandırması gerekli.': 'Online play needs a Supabase setup.',
    'Supabase Realtime kullanılamıyor.': 'Supabase Realtime is not available.', 'Kanal bağlantısı kurulamadı ({0}).': 'Could not connect to the channel ({0}).',
    // Kayıt durumu
    'Misafir modu aktif. İki oyuncu giriş yaparsa maç istatistikleri kaydedilir.': 'Guest mode. Match stats are saved when both players sign in.',
    'Supabase bağlantısı yok. Skorbord misafir modunda çalışır.': 'No Supabase connection. The scoreboard runs in guest mode.',
    'İki farklı hesap gerekli. Aynı hesapla oynanan maç kaydedilmez.': 'Two different accounts are needed. A match played on one account is not saved.',
    'Veritabanı modu aktif. Maç bitince detaylı atışlar iki panele yazılır.': 'Saving is on. Every throw goes to both dashboards when the match ends.',
    'Bust kaydedildi. Maç bitince senkron durumu tekrar kontrol edilir.': 'Bust recorded. Sync is checked again when the match ends.',
    'Online maç tamamlandı. (Online maçlar şu an kaydedilmiyor.)': 'Online match finished. (Online matches are not saved yet.)',
    'Maç misafir modunda bitti. Supabase bağlantısı olmadığı için kayıt yapılmadı.': 'Match finished in guest mode. It was not saved: no Supabase connection.',
    'Maç misafir modunda bitti. Kayıt için en az bir hesapla giriş gerekli.': 'Match finished in guest mode. Sign in with at least one account to save.',
    'Maç bitti. Kayıt için en az bir hesapla giriş gerekli.': 'Match finished. Sign in with at least one account to save.',
    'Dart maçı kaydediliyor...': 'Saving the match...', 'Maç kaydediliyor...': 'Saving the match...', 'Maç kaydedildi.': 'Match saved.',
    'Dart kaydı tamamlanamadı: {0}': 'Could not save the match: {0}',
    // Maç
    'Skor paneli': 'Scores', 'Ortalama': 'Average', 'Sıra': 'Turns', 'En Yüksek': 'Highest', 'Mevcut sıra': 'Current turn',
    'Around the Clock skor paneli': 'Around the Clock scores', 'Cricket skor paneli': 'Cricket scores', 'Hedef': 'Target', 'Bu tur': 'This turn',
    'Mevcut atışlar': 'Darts thrown', 'Set Toplamı': 'Turn total', 'Geri Al': 'Undo', 'Setup shot düşünün': 'Set up a finish',
    'Sıradaki: {0}': 'Next: {0}', '{0} düşünüyor...': '{0} is thinking...', 'Sıra sende': 'Your turn', 'Rakip oynuyor: {0}': 'Rival throwing: {0}',
    '{0} kazandı': '{0} wins', 'Berabere': 'Draw', 'Berabere.': 'It is a draw.', 'Bitti': 'Done', 'Tamamlandı': 'Finished',
    'Sıradaki: {0} — Hedef {1}': 'Next: {0} — Target {1}', '{0} düşünüyor... (Hedef {1})': '{0} is thinking... (Target {1})',
    'Sıra sende — Hedef {0}': 'Your turn — Target {0}', 'Rakip oynuyor — Hedef {0}': 'Rival throwing — Target {0}',
    '{0} tüm hedefleri bitirdi.': '{0} cleared every target.', 'Cricket bitti': 'Cricket over', '{0} kazandı ({1} puan).': '{0} wins ({1} points).',
    'Double-out: bitiş için double gerekli (çift sayı ya da Bull). Sıra rakibe geçiyor.': 'Double-out: you must finish on a double or the Bull. Your rival is up.',
    'Skor geçersiz oldu. Sıra rakibe geçiyor.': 'No score this turn. Your rival is up.',
    'Leg kazanıldı': 'Game shot', '{0} maçı bitirdi.': '{0} wins the match.', 'Harika set': 'Great turn', 'Düşük set': 'Low turn', 'Set': 'Turn',
    'Set toplamı: {0}': 'Turn total: {0}', '{0} puan': '{0} points', 'Geçersiz skor': 'Invalid score',
    'Tek ok için 0 ile 60 arasında bir değer girin.': 'Enter a value from 0 to 60 for one dart.',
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
