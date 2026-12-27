// ICERIK OMURGASI — tek depo, iki cikti.
//
// NEDEN
//   Bugun bir yazinin adresi yok. articles.js paylas baglantisini
//   `pathname#slug` diye kuruyor; yani her yazi TEK bir sayfanin icindeki bir
//   capa. Bedeli: yaziyi tek basina paylasamiyorsun, arama motoru ayri ayri
//   dizine alamiyor, yaziya ozel OG gorseli olamiyor, arsivdeki 274 kayit hep
//   ayni yere isaret ediyor.
//
//   Cozum tasarim degil ADRES. Bu betik yayimlanmis her icerige statik bir
//   sayfa uretir: /y/<slug>.html
//
// IKI CIKTI, TEK KAYNAK
//   assets/data/icerik.json  — omurga. Retro okuma odasi da, ileride gelecek
//                              modern yuzey de BUNU okur. Iki yuzey, tek veri.
//   y/<slug>.html            — kalici adres. Sifir JS, kati CSP, surumsuz CSS.
//
// NEDEN NOTUN GOVDESI JSON'DA, MAKALENIN DEGIL
//   Not zaten kisa; akista satir ici gorunmeli, ikinci bir istek sacma olur.
//   Makale govdesi JSON'a konursa akis yuku patlar (arsiv dizini tek basina
//   184 KB). Not satir ici, makale referansla.
//
// NEDEN URETILEN SAYFALAR SURUMLU ASSET KULLANMIYOR
//   validate-site-integrity ayni asset'in iki farkli ?v= ile gecmesini HATA
//   sayar. Uretilen 100 sayfa surum tasirsa her bump'ta hepsini yeniden
//   uretmek zorunda kalirdik; unutulan tek sayfa yayini durdururdu. Bu yuzden
//   permalink sayfalari YALNIZ surumsuz CSS'e dokunur: kapi hic calamaz.
//
// NEDEN SIFIR JS
//   Sayfanin JS'e ihtiyaci yok. Olmayinca script-src 'none' yazabiliyoruz —
//   govde admin tarafindan yazilmis HTML oldugu icin bu ucuz ve gercek bir
//   savunma. Ayrica offline ve yavas baglantida aninda aciliyor.
//
// --check NEYI DOGRULAR
//   Uzaktaki veritabaniyla senkronu DEGIL — o hareketli bir hedef ve `npm run
//   check` ucakta da kosabilmeli. Kapi REPO ICI tutarliligi olcer: json'daki
//   her kaydin sayfasi var mi, ortada sahipsiz sayfa kalmis mi, sayfalar
//   mevcut json'dan uretilenle ayni mi. Suruklenme burada yakalanir.
//
// Kullanim:
//   npm run build:icerik              # Supabase'ten cek, json + sayfalar yaz
//   npm run build:icerik -- --check   # yazma, repo ici suruklenmeyi bildir
//   npm run build:icerik -- --offline # agi hic deneme, mevcut json'dan uret
//                                     # (makale govdesi mevcut /y/ sayfasindan
//                                     #  okunur; sablon degisikligi agsiz da
//                                     #  uygulanabilir)
//
// UC EK CIKTI (hepsi ayni kayitlardan, hepsi --check ile denetlenir)
//   y/feed.xml                 — yazi akisi (RSS 2.0). signals.xml degisiklik
//                                gunlugu olarak kalir; okur yaziya abone olur.
//   sitemap.xml ICERIK bolgesi — kalici adresler.
//   pages/makaleler.html ICERIK-LISTE bolgesi — JS'siz ziyaretci ve tarayici
//                                icin duz <ul> baglanti listesi.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const OUT_JSON = path.join(root, 'assets', 'data', 'icerik.json');
const OUT_DIR = path.join(root, 'y');
const SITE = 'https://ersinbinal.github.io';
const OUT_FEED = path.join(OUT_DIR, 'feed.xml');
const FEED_YOL = '/y/feed.xml';
const FEED_BASLIK = 'Convivium — Okuma Odası';
const OKUMA_ODASI = path.join(root, 'pages', 'makaleler.html');

// Govde sinirlari: agsiz modda govde mevcut sayfadan BU isaretlerle okunur.
const GOVDE_BAS = '<!-- GOVDE:BASLANGIC -->';
const GOVDE_BIT = '<!-- GOVDE:BITIS -->';

const kontrol = process.argv.includes('--check');
const agsiz = process.argv.includes('--offline');

// --- Surumlu asset: SITENIN KENDI HTML'inden turetilir ----------------------
//
// .btn kenar dilini tasiyor ve components.css'te tanimli; permalink sayfasi
// onu cekmezse butonlar tarayici varsayilani olarak kaliyor (bir sure oyle
// kaldi). Ama components.css SURUMLU (?v=N) ve validate-site-integrity ayni
// asset'in iki farkli surumle gecmesini hata sayar.
//
// Cozum surumu buraya yazmak DEGIL — o an dogru olur, ilk bump'ta yalan olur.
// Surum her uretimde okuma odasinin HTML'inden okunur: tek kaynak sitenin
// kendisi, suruklenme imkansiz.
function surumOku(dosya, asset) {
  try {
    const html = fs.readFileSync(path.join(root, dosya), 'utf8');
    const kalip = new RegExp(`${asset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=([^"'&#]+)`);
    const m = html.match(kalip);
    return m ? `?v=${m[1]}` : '';
  } catch { return ''; }
}

// --- Supabase ayarlari: TEK kaynaktan, elle kopyalanmaz ---------------------
function supabaseAyar() {
  const src = fs.readFileSync(path.join(root, 'assets', 'js', 'supabase-config.js'), 'utf8');
  const url = src.match(/url:\s*'([^']+)'/);
  const key = src.match(/anonKey:\s*'([^']+)'/);
  if (!url || !key) throw new Error('supabase-config.js icinde url/anonKey bulunamadi');
  return { url: url[1].replace(/\/+$/, ''), key: key[1] };
}

// --- Yardimcilar ------------------------------------------------------------

// Slug dosya yoluna giriyor. Buraya guvenmiyoruz: disari cikabilecek her sey
// atilir. `../` veya `/` tasiyan bir slug sessizce temizlenir, kayit atlanir.
//
// Turkce harfler ONCE cevrilir, sonra suzulur. Sira onemli: veritabanindaki
// slug'lar ayrisik Unicode tasiyabiliyor ("o" + birlesen umlaut). Once suzup
// sonra cevirirsen "Otesinde" -> "o-tesinde" olur; umlaut tireye doner ve
// kelime ortadan ikiye boluner. NFD + birlesen isaretleri at, bu bitiyor.
const TR_HARF = { 'ı': 'i', 'İ': 'i', 'ş': 's', 'Ş': 's', 'ğ': 'g', 'Ğ': 'g' };

function guvenliSlug(ham) {
  const cevrili = String(ham || '')
    .replace(/[ıİşŞğĞ]/g, (c) => TR_HARF[c])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')   // birlesen isaretler (umlaut, cedilla)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (cevrili.length <= 80) return cevrili;
  // Kelime ortasindan kesme: yarim kelimeyle biten URL cirkin ve okunmaz.
  const kesik = cevrili.slice(0, 80);
  const son = kesik.lastIndexOf('-');
  return (son > 40 ? kesik.slice(0, son) : kesik).replace(/-+$/, '');
}

function kacis(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Govde admin yazisi, yani yari-guvenilir. Yine de script/iframe/on* atilir:
// script-src 'none' zaten calistirmaz, bu ikinci kilit. Ucuz, geri donusu yok.
//
// Ardindan YAPISTIRMA IZLERI duzeltilir (Pages/Notes'tan kopyalanan metin):
//   - src'siz <img>     : bos kutu olarak gorunuyordu. Atilir, uyarilir.
//   - <p><b>X</b></p>   : bolum basligi olarak yazilmis ama baslik degil.
//                         Ekran okuyucu H ile atlayamiyordu. <h2> olur.
//   - <p><br></p>, <b></b> : bos satir/bos kalin. Atilir.
//   - ("")("")("")      : yapistirma artigi. Atilir.
// Hepsi IDEMPOTENT: temiz govdeye tekrar uygulanirsa hicbir sey degismez.
// Bu sayede agsiz modda mevcut sayfadan okunan govde de guvenle yeniden
// islenebilir.
function govdeTemizle(html, uyarilar) {
  const guvenli = String(html || '')
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe\s*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '');
  return yapistirmaIzleriniTemizle(guvenli, uyarilar);
}

function srcVarMi(etiket) {
  const m = etiket.match(/\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return Boolean(m && String(m[1] || m[2] || m[3] || '').trim());
}

function altOku(etiket) {
  const m = etiket.match(/\salt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  return m ? (m[1] || m[2] || '') : '';
}

// Baslik adayi: paragrafin TEK icerigi tek bir kalin parca. Kisa, cumle degil.
// Paragraf icindeki kalin giris ("<b>Apple</b>, urunlerinde ...") DOKUNULMAZ:
// kalin parcanin disinda metin varsa desen zaten eslesmez.
function baslikMetni(ham) {
  const metin = ham.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  if (!metin || metin.length > 120) return null;
  if (/[.,;]$/.test(metin)) return null;              // cumle gibi biten
  if (/[.!?\u2026]\s+\S/.test(metin)) return null;   // birden cok cumle
  return metin.replace(/\s*:$/, '');
}

function yapistirmaIzleriniTemizle(html, uyarilar) {
  let cikti = html;

  // 1) src'siz gorsel. Gorsel gider, YAZI KALIR: altyazi yazarin kendi cumlesi
  //    ve bu dosya makalenin tek tam kopyasi. Gorselin yeri de kaybolmasin diye
  //    yerine isaret birakiyoruz; gorseller geri yuklenince nereye gidecegi belli.
  const srcsiz = [];
  const isaret = (alt) => `<!-- gorsel yok: ${(alt || 'alt yok').replace(/--+/g, '-')} -->`;
  cikti = cikti.replace(/<figure\b[^>]*>[\s\S]*?<\/figure\s*>/gi, (figur) => {
    const gorseller = figur.match(/<img\b[^>]*>/gi) || [];
    if (!gorseller.length || gorseller.some(srcVarMi)) return figur;
    if (/<(?:video|iframe|picture|source)\b/i.test(figur)) return figur;
    gorseller.forEach((g) => srcsiz.push(altOku(g)));
    const altyazi = (figur.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption\s*>/i) || [, ''])[1].trim();
    const notlar = gorseller.map((g) => isaret(altOku(g))).join('\n');
    return altyazi ? `${notlar}\n<p class="yazi-gorsel-notu">${altyazi}</p>` : notlar;
  });
  cikti = cikti.replace(/<img\b[^>]*>/gi, (etiket) => {
    if (srcVarMi(etiket)) return etiket;
    srcsiz.push(altOku(etiket));
    return isaret(altOku(etiket));
  });
  if (uyarilar && srcsiz.length) {
    uyarilar.push(`src'siz gorsel atildi (${srcsiz.length}): `
      + srcsiz.map((a) => a || '(alt yok)').join(', '));
  }

  // 2) Yapistirma artigi: ("")("")("") — duz ya da kivrik tirnakla.
  cikti = cikti.replace(/\s*(?:\((?:""|\u201c\u201d)\)){2,}/g, '');

  // 3) Bos kalin parca.
  cikti = cikti.replace(/<(b|strong)(?:\s[^>]*)?><\/\1>/gi, '');

  // 4) Sahte baslik -> <h2>. Alinti icindeki kalin paragraf baslik degildir.
  cikti = cikti.replace(
    /(<blockquote\b[^>]*>\s*)?<p(?:\s[^>]*)?>\s*<(b|strong)(?:\s[^>]*)?>([^<]*)<\/\2>\s*(?:<br\s*\/?>\s*)*<\/p>/gi,
    (tum, alinti, _etiket, ic) => {
      if (alinti) return tum;
      const metin = baslikMetni(ic);
      return metin ? `<h2>${metin}</h2>` : tum;
    });

  // 5) Bos paragraf: <p></p>, <p><br></p>, <p>&nbsp;</p>.
  cikti = cikti.replace(/<p(?:\s[^>]*)?>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>\s*/gi, '');

  return cikti;
}

function duzMetin(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function okumaSuresi(html) {
  const kelime = duzMetin(html).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(kelime / 200));
}

// --- Turler -----------------------------------------------------------------
// Her tur bir BOLUM degil, ayni omurganin bir mercegi. Kategori menusu bu
// listeden uretilir; yeni tur eklemek tek satir.
const TURLER = {
  makale: { ad: 'Makale',    coklu: 'Makaleler',    basliksiz: false },
  kitap:  { ad: 'Kitap',     coklu: 'Kitaplar',     basliksiz: false },
  film:   { ad: 'Film',      coklu: 'Filmler',      basliksiz: false },
  not:    { ad: 'Karalama',  coklu: 'Karalamalar',  basliksiz: true },
  // Veritabaninda YOK: metni assets/js/guide-kilavuz.js'te (kilavuzlariOku).
  kilavuz: { ad: 'Kılavuz',  coklu: 'Kılavuzlar',   basliksiz: false }
};

// Bozuk slug -> dogrusu. Eski adres yonlendirme sayfasi olarak YASAR: paylasilmis
// baglanti kirilmaz, tarayici yeni adrese tasinir. Veritabanindaki slug eski
// kalsa da sayfa dogru adla uretilir. Satir silinirse eski adres 404 olur.
const YONLENDIRME = {
  'fiyatin-o-tesinde-gelir-yo-netiminin-gizli-diliyle-stratejiyi-o-g-ren-hatirla':
    'fiyatin-otesinde-gelir-yonetiminin-gizli-dili-giris'
};

// Kilavuzlar tarayici modulunde yazili; ayni dosyayi burada calistirip okuruz.
function kilavuzlariOku() {
  const pencere = {};
  const kaynak = fs.readFileSync(path.join(root, 'assets', 'js', 'guide-kilavuz.js'), 'utf8');
  require('vm').runInNewContext(kaynak, { window: pencere });
  return Array.from(pencere.ConviviumGuideArticles || [], (k) => {
    const govde = govdeTemizle(k.content.trim());
    return {
      tur: 'kilavuz',
      slug: k.slug,
      id: k.id,
      baslik: k.title,
      ozet: k.summary,
      tarih: k.date,
      etiketler: [],
      yol: `/y/${k.slug}.html`,
      sure: okumaSuresi(govde),
      _govde: govde
    };
  });
}

// Arama sonucunda gorunen aciklama. Yapistirilan ozetler basligi tekrar edip
// kelime ortasinda kesiliyor: baslik atilir, kelime sinirinda kisaltilir.
function aciklama(kayit) {
  let metin = String(kayit.ozet || '').replace(/\s+/g, ' ').trim();
  if (kayit.baslik && metin.startsWith(kayit.baslik)) metin = metin.slice(kayit.baslik.length).trim();
  if (!metin) return kayit.baslik || '';
  // Kisa ve noktasiz ozet tamdir; uzun ve noktasiz olan yapistirirken kesilmistir.
  const yarim = metin.length >= 150 && !/[.!?…]$/.test(metin);
  if (metin.length <= 200 && !yarim) return metin;
  const kesik = metin.slice(0, 199);
  return `${kesik.slice(0, kesik.lastIndexOf(' ')).replace(/[\s,;:–—-]+$/, '')}…`;
}

// Onizleme etiketleri yazinin kendisinden: eski baglantiyi paylasan da dogru kart gorur.
function yonlendirmeSayfasi(kayit) {
  const yol = `/y/${kayit.slug}.html`;
  const baslik = kacis(kayit.baslik);
  const ozet = kacis(aciklama(kayit));
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
  <meta http-equiv="refresh" content="0; url=${yol}">
  <title>${baslik} | Convivium</title>
  <meta name="description" content="${ozet}">
  <link rel="canonical" href="${SITE}${yol}">
  <meta property="og:title" content="${baslik}">
  <meta property="og:description" content="${ozet}">
  <meta property="og:url" content="${SITE}${yol}">
  <meta property="og:image" content="${SITE}/assets/icons/og-image.png">
</head>
<body>
  <main><h1>Bu yazı taşındı</h1><p><a href="${yol}">Yeni adrese git</a></p></main>
</body>
</html>
`;
}

// Ture ozgu meta alanlari. Beyaz liste: veritabani ne tasirsa tasisin,
// sayfaya yalniz bunlar cikar. Tanimsiz alan sessizce dusurulur.
const META_ALANLARI = {
  kitap: ['yazar', 'yil', 'puan', 'kapak', 'sayfa', 'cevirmen'],
  film:  ['yonetmen', 'yil', 'puan', 'afis', 'sure', 'ulke'],
  makale: [],
  not: []
};

function metaTemizle(tur, ham) {
  const izinli = META_ALANLARI[tur] || [];
  const cikti = {};
  if (!ham || typeof ham !== 'object' || Array.isArray(ham)) return cikti;
  for (const alan of izinli) {
    const deger = ham[alan];
    if (deger == null || deger === '') continue;
    if (typeof deger === 'number') {
      if (Number.isFinite(deger)) cikti[alan] = deger;
    } else {
      const metin = String(deger).trim().slice(0, 120);
      if (metin) cikti[alan] = metin;
    }
  }
  return cikti;
}

const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function tarihYaz(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getUTCDate()} ${AY[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// --- Kaynak: once ag, olmazsa mevcut anlik goruntu --------------------------
async function kayitlariGetir() {
  if (agsiz || kontrol) return { kaynak: 'yerel', satirlar: null };
  let ayar;
  try { ayar = supabaseAyar(); } catch (e) {
    console.warn(`  ag atlandi: ${e.message}`);
    return { kaynak: 'yerel', satirlar: null };
  }
  const TEMEL = 'id,slug,title,summary,content_html,published_at,created_at,updated_at';
  const TURLU = `${TEMEL},kind,tags`;
  const TAM = `${TURLU},meta`;

  const cek = async (alanlar) => {
    const url = `${ayar.url}/rest/v1/articles`
      + `?select=${alanlar}&status=eq.published&order=published_at.desc.nullslast`;
    const cevap = await fetch(url, {
      headers: { apikey: ayar.key, Authorization: `Bearer ${ayar.key}` }
    });
    if (!cevap.ok) throw new Error(`HTTP ${cevap.status} ${(await cevap.text()).slice(0, 120)}`);
    return cevap.json();
  };

  // Sema UC durumda olabilir, cunku migration'lar sirayla kosuyor:
  //   tam    : kind + tags + meta   (kitap/film degerlendirmeleri calisir)
  //   turlu  : kind + tags          (not calisir, meta yok)
  //   temel  : hicbiri              (hepsi makale)
  // Kademeli dusus: eksik kolon yayini DURDURMAZ, yalniz o ozelligi kapatir.
  const kademeler = [
    ['supabase', TAM],
    ['supabase-meta-yok', TURLU],
    ['supabase-eski-sema', TEMEL]
  ];
  let sonHata = null;
  for (const [ad, alanlar] of kademeler) {
    try {
      const satirlar = await cek(alanlar);
      if (ad === 'supabase-meta-yok') {
        console.warn('  meta kolonu yok — kitap/film alanlari bos gecilecek.');
        console.warn('  Kosmak icin: docs/database/PENDING.sql');
      } else if (ad === 'supabase-eski-sema') {
        console.warn('  kind/tags/meta kolonlari yok — migration henuz kosmamis.');
        console.warn('  Hepsi makale sayildi. Kosmak icin: docs/database/PENDING.sql');
      }
      return { kaynak: ad, satirlar };
    } catch (e) { sonHata = e; }
  }
  // Ag yoksa yayini durdurmuyoruz: elde anlik goruntu varsa onunla devam.
  console.warn(`  Supabase okunamadi (${sonHata && sonHata.message}) — mevcut icerik.json kullanilacak.`);
  return { kaynak: 'yerel', satirlar: null };
}

function mevcutJson() {
  try { return JSON.parse(fs.readFileSync(OUT_JSON, 'utf8')); }
  catch { return null; }
}

// --- Normalizasyon ----------------------------------------------------------
function normalize(satirlar, uyarilar) {
  const gorulen = new Set();
  const kayitlar = [];
  const atlanan = [];

  for (const ham of satirlar) {
    // macOS'tan yapistirilan metin AYRISIK gelir (s + cengel). Ekranda ayni gorunur
    // ama aramada "Giriş" ile eslesmez; tek bicime (NFC) indir.
    const satir = { ...ham };
    for (const alan of ['title', 'summary', 'content_html']) {
      if (typeof satir[alan] === 'string') satir[alan] = satir[alan].normalize('NFC');
    }
    const hamSlug = guvenliSlug(satir.slug);
    const slug = YONLENDIRME[hamSlug] || hamSlug;
    if (!slug) { atlanan.push(`slug gecersiz: ${JSON.stringify(satir.slug)}`); continue; }
    if (gorulen.has(slug)) { atlanan.push(`slug tekrar: ${slug}`); continue; }
    gorulen.add(slug);

    const tur = TURLER[satir.kind] && satir.kind !== 'kilavuz' ? satir.kind : 'makale';
    const govdeUyari = [];
    const govde = govdeTemizle(satir.content_html, govdeUyari);
    govdeUyari.forEach((u) => uyarilar.push(`${slug}: ${u}`));
    const baslik = String(satir.title || '').trim();
    if (!TURLER[tur].basliksiz && !baslik) {
      atlanan.push(`${tur} bassiz: ${slug}`); continue;
    }
    const meta = metaTemizle(tur, satir.meta);

    const tarih = satir.published_at || satir.created_at || null;
    const etiketler = Array.isArray(satir.tags)
      ? satir.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 6)
      : [];

    const kayit = {
      tur,
      slug,
      id: satir.id || null,
      baslik,
      ozet: String(satir.summary || '').trim() || duzMetin(govde).slice(0, 180),
      tarih,
      etiketler,
      yol: `/y/${slug}.html`,
      sure: okumaSuresi(govde)
    };
    if (Object.keys(meta).length) kayit.meta = meta;
    // Not kisa: govdesi omurgada tasinir, akis satir ici gosterir.
    // Uzun turlerin govdesi yalniz kendi sayfasinda durur.
    if (tur === 'not') kayit.govde = govde;
    kayitlar.push({ ...kayit, _govde: govde });
  }

  kayitlar.sort((a, b) => new Date(b.tarih || 0) - new Date(a.tarih || 0));
  return { kayitlar, atlanan };
}

// --- Permalink sayfasi ------------------------------------------------------
// Kitap/film kunyesi: degerlendirmenin KONUSU. Makalede boyle bir sey yok —
// makalenin konusu kendisidir. Bu yuzden kunye yalniz meta tasiyan turde cikar.
const META_ETIKET = {
  yazar: 'Yazar', cevirmen: 'Çeviri', yil: 'Yıl', sayfa: 'Sayfa',
  yonetmen: 'Yönetmen', sure: 'Süre', ulke: 'Ülke'
};

function kunyeUret(kayit) {
  const meta = kayit.meta || {};
  const satirlar = Object.entries(META_ETIKET)
    .filter(([alan]) => meta[alan] != null)
    .map(([alan, etiket]) =>
      `<div class="yazi-kunye-satir"><dt>${kacis(etiket)}</dt><dd>${kacis(meta[alan])}</dd></div>`);

  // Puan ayri: sayi degil OLCU. 10 uzerinden, gorsel olarak da okunur.
  const puan = Number(meta.puan);
  const puanBlok = Number.isFinite(puan) && puan > 0 && puan <= 10
    ? `<p class="yazi-puan" aria-label="Puan: ${puan} / 10">`
      + `<span class="yazi-puan-sayi">${puan}</span>`
      + `<span class="yazi-puan-bar"><span style="width:${Math.round(puan * 10)}%"></span></span>`
      + `<span class="yazi-puan-max">/ 10</span></p>`
    : '';

  if (!satirlar.length && !puanBlok) return '';
  const gorsel = meta.kapak || meta.afis;
  return '<aside class="yazi-kunye">'
    + (gorsel ? `<img class="yazi-kunye-gorsel" src="${kacis(gorsel)}" alt="" loading="lazy">` : '')
    + '<div class="yazi-kunye-govde">'
    + (satirlar.length ? `<dl class="yazi-kunye-liste">${satirlar.join('')}</dl>` : '')
    + puanBlok
    + '</div></aside>';
}

function sayfaUret(kayit) {
  const turBilgi = TURLER[kayit.tur] || TURLER.makale;
  const baslik = kayit.baslik || `Karalama — ${tarihYaz(kayit.tarih)}`;
  const kanonik = `${SITE}${kayit.yol}`;
  const etiket = kayit.etiketler.length
    ? `<ul class="yazi-etiketler">${kayit.etiketler.map((t) => `<li>${kacis(t)}</li>`).join('')}</ul>`
    : '';
  const ustBilgi = [
    turBilgi.ad.toUpperCase(),
    tarihYaz(kayit.tarih),
    kayit.tur === 'not' ? null : `${kayit.sure} dk okuma`
  ].filter(Boolean).join(' &middot; ');
  const kunye = kunyeUret(kayit);
  const ozet = aciklama(kayit);
  // Yorum veritabani kaydina baglanir; kilavuzun kaydi yok.
  const yorumlu = Boolean(kayit.id) && kayit.tur !== 'kilavuz';

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta name="referrer" content="strict-origin-when-cross-origin">
<!--
  Convivium Origin Marker
  (c) 2026 Ersin Binal - https://ersinbinal.github.io
  Bu kaynak kod, tasarim ve icerik teliflidir. Kopyalama veya yeniden yayim,
  LICENSE ve NOTICE.md uyarinca yazili izin olmadan yasaktir.
  origin-id: CVM-28386996
-->
<meta name="author" content="Ersin Binal">
<meta name="x-convivium-origin" content="ersinbinal.github.io#CVM-28386996">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${kacis(baslik)} | Convivium</title>
  <meta name="description" content="${kacis(ozet)}">
  <link rel="canonical" href="${kacis(kanonik)}">
  <link rel="alternate" type="application/rss+xml" title="${kacis(FEED_BASLIK)}" href="${FEED_YOL}">
  <meta name="robots" content="index, follow">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src https://*.supabase.co wss://*.supabase.co; form-action 'none'">

  <meta property="og:site_name" content="Convivium">
  <meta property="og:title" content="${kacis(baslik)}">
  <meta property="og:description" content="${kacis(ozet)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${kacis(kanonik)}">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:image" content="${SITE}/assets/icons/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${kacis(baslik)}">
  <meta name="twitter:description" content="${kacis(ozet)}">
  <meta name="twitter:image" content="${SITE}/assets/icons/og-image.png">

  <meta name="theme-color" content="#00ff00">
  <link rel="icon" type="image/svg+xml" href="/assets/icons/icon.svg">
  <link rel="stylesheet" href="/assets/css/common.css">
  <link rel="stylesheet" href="/assets/css/components.css${surumOku('pages/makaleler.html', '/assets/css/components.css')}">
  <link rel="stylesheet" href="/assets/css/yazi.css">
  <link rel="stylesheet" href="/assets/css/kenar.css">
</head>
<body class="yazi-page">
  <a class="skip-link" href="#content">İçeriğe geç</a>

  <div class="site yazi-site">
    <nav class="yazi-nav" aria-label="Sayfalar">
      <a href="/" class="btn">&#8592; Ana Sayfa</a>
      <a href="/pages/makaleler.html" class="btn">Okuma Odası</a>
    </nav>

    <main id="content" role="main">
      <article class="yazi" data-tur="${kacis(kayit.tur)}">
        <header class="yazi-baslik">
          <p class="yazi-ust">${ustBilgi}</p>
          <h1>${kacis(baslik)}</h1>
        </header>
        ${kunye}
        <div class="yazi-govde">
${GOVDE_BAS}
${kayit._govde}
${GOVDE_BIT}
        </div>
        ${etiket}
      </article>
    </main>

    ${yorumlu ? `<section class="yorumlar" id="yorumlar" data-makale="${kacis(kayit.id)}" aria-label="Yorumlar">
      <h2 class="yorumlar-baslik">Yorumlar</h2>
      <p class="yorumlar-durum">Yorumun takma adınla görünür.</p>
      <p class="yorumlar-durum" id="yorumlarDurum" aria-live="polite">Yorumlar yükleniyor…</p>
      <noscript><p class="yorumlar-durum">Yorumlar için JavaScript gerekiyor. Yazıyı onsuz da okuyabilirsin.</p></noscript>
    </section>` : ''}

    <footer class="yazi-alt">
      <a href="/pages/makaleler.html" class="btn">Tüm yazılar</a>
      <a href="${FEED_YOL}" class="btn">RSS</a>
    </footer>
  </div>

  <script type="application/ld+json">
${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': { makale: 'Article', kitap: 'Review', film: 'Review', not: 'SocialMediaPosting' }[kayit.tur] || 'Article',
  headline: baslik,
  description: ozet,
  url: kanonik,
  datePublished: kayit.tarih || undefined,
  keywords: kayit.etiketler.length ? kayit.etiketler.join(', ') : undefined,
  author: { '@type': 'Person', name: 'Ersin Binal' }
}, null, 2)}
  </script>
${yorumlu ? `  <script src="/assets/js/supabase-config.js"></script>
  <script src="/assets/js/yorum.js" defer></script>` : ''}
  <script src="/assets/js/canli-sayac.js?v=1" defer></script>
</body>
</html>
`;
}

// --- Sitemap ----------------------------------------------------------------
// sitemap.xml elle tutuluyor ve oyle kalmali: oradaki 26 girdinin lastmod ve
// priority degerleri dusunulmus kararlar. Bu yuzden dosyayi yeniden URETMIYOR,
// yalniz isaretli bir BOLGEYI yonetiyoruz. Elle yazilanlara dokunulmaz,
// uretilenler tek blokta durur — kimin neyi sahiplendigi belli.
const SITEMAP = path.join(root, 'sitemap.xml');
const BAS = '  <!-- ICERIK:BASLANGIC (uretilir — scripts/build-icerik.js) -->';
const BIT = '  <!-- ICERIK:BITIS -->';

function sitemapBolgesi(kayitlar) {
  const girdiler = kayitlar.map((k) => {
    const lastmod = (k.tarih || '').slice(0, 10);
    return [
      '  <url>',
      `    <loc>${SITE}${k.yol}</loc>`,
      lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
      '    <changefreq>monthly</changefreq>',
      `    <priority>${k.tur === 'makale' ? '0.7' : '0.5'}</priority>`,
      '  </url>'
    ].filter(Boolean).join('\n');
  });
  return [BAS, ...girdiler, BIT].join('\n');
}

function sitemapYaz(kayitlar, yalnizDogrula) {
  let xml;
  try { xml = fs.readFileSync(SITEMAP, 'utf8'); }
  catch { return { durum: 'yok' }; }

  const bolge = sitemapBolgesi(kayitlar);
  const basIdx = xml.indexOf(BAS);
  const bitIdx = xml.indexOf(BIT);

  let yeni;
  if (basIdx !== -1 && bitIdx !== -1) {
    yeni = xml.slice(0, basIdx) + bolge + xml.slice(bitIdx + BIT.length);
  } else {
    // Ilk kurulum: bolgeyi </urlset> oncesine ac.
    const kapanis = xml.lastIndexOf('</urlset>');
    if (kapanis === -1) return { durum: 'bicim-bozuk' };
    yeni = xml.slice(0, kapanis) + bolge + '\n' + xml.slice(kapanis);
  }

  if (yeni === xml) return { durum: 'guncel' };
  if (yalnizDogrula) return { durum: 'suruklendi' };
  fs.writeFileSync(SITEMAP, yeni);
  return { durum: 'yazildi', adet: kayitlar.length };
}

// --- Okuma odasi: tarayicinin ve JS'siz ziyaretcinin gordugu liste -----------
// Okuma odasi JS ile kuruluyor; JS'siz bakan (tarayici, okuyucu modu, yavas
// baglanti) eskiden "Kayit 0" goruyordu ve tek bir yaziya baglanti yoktu.
// Sitemap'teki gibi: dosyanin yalniz isaretli BOLGESI bizim, gerisi elle.
const LISTE_BAS = '<!-- ICERIK-LISTE:BASLANGIC (uretilir — scripts/build-icerik.js) -->';
const LISTE_BIT = '<!-- ICERIK-LISTE:BITIS -->';
const LISTE_GIRINTI = '        ';

function kayitBasligi(k) {
  return k.baslik || `Karalama — ${tarihYaz(k.tarih)}`;
}

function okumaOdasiBolgesi(kayitlar) {
  const satirlar = kayitlar.length
    ? kayitlar.map((k) => {
      const tur = (TURLER[k.tur] || TURLER.makale).ad;
      const tarih = tarihYaz(k.tarih);
      return `  <li><a href="${kacis(k.yol)}">${kacis(kayitBasligi(k))}</a>`
        + ` <span>· ${kacis(tur)}${tarih ? ` · ${kacis(tarih)}` : ''}</span></li>`;
    })
    : ['  <li>Henüz yayımlanmış yazı yok.</li>'];
  return [LISTE_BAS, '<ul class="icerik-dizin-liste">', ...satirlar, '</ul>', LISTE_BIT]
    .join(`\n${LISTE_GIRINTI}`);
}

function okumaOdasiYaz(kayitlar, yalnizDogrula) {
  let html;
  try { html = fs.readFileSync(OKUMA_ODASI, 'utf8'); }
  catch { return { durum: 'yok' }; }
  const basIdx = html.indexOf(LISTE_BAS);
  const bitIdx = html.indexOf(LISTE_BIT);
  if (basIdx === -1 || bitIdx === -1 || bitIdx < basIdx) return { durum: 'bolge-yok' };
  const yeni = (html.slice(0, basIdx) + okumaOdasiBolgesi(kayitlar)
    + html.slice(bitIdx + LISTE_BIT.length))
    .replace(/(<!-- ICERIK-SAYI -->)\d*(<!-- \/ICERIK-SAYI -->)/g, `$1${kayitlar.length}$2`);
  if (yeni === html) return { durum: 'guncel' };
  if (yalnizDogrula) return { durum: 'suruklendi' };
  fs.writeFileSync(OKUMA_ODASI, yeni);
  return { durum: 'yazildi', adet: kayitlar.length };
}

// --- Yazi akisi: y/feed.xml --------------------------------------------------
// lastBuildDate EN YENI kaydin tarihi, "simdi" degil: ayni veri ayni dosyayi
// uretmeli, yoksa --check her kosuda suruklenme gorurdu.
function rfc822(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toUTCString();
}

function feedUret(hepsi) {
  // Abone yaziya abone: kilavuz akisa girmez.
  const kayitlar = hepsi.filter((k) => k.tur !== 'kilavuz');
  const tarihli = kayitlar.filter((k) => rfc822(k.tarih));
  const enYeni = tarihli
    .map((k) => new Date(k.tarih))
    .sort((a, b) => b - a)[0];
  const ogeler = kayitlar.map((k) => {
    const adres = `${SITE}${k.yol}`;
    const tarih = rfc822(k.tarih);
    return [
      '    <item>',
      `      <title>${kacis(kayitBasligi(k))}</title>`,
      `      <link>${kacis(adres)}</link>`,
      `      <guid isPermaLink="true">${kacis(adres)}</guid>`,
      tarih ? `      <pubDate>${tarih}</pubDate>` : null,
      `      <category>${kacis((TURLER[k.tur] || TURLER.makale).ad)}</category>`,
      `      <description>${kacis(String(k.ozet || '').slice(0, 300))}</description>`,
      '    </item>'
    ].filter(Boolean).join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!-- Uretilir: scripts/build-icerik.js — elle duzenleme. (c) 2026 Ersin Binal -->',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${kacis(FEED_BASLIK)}</title>`,
    `    <link>${SITE}/pages/makaleler.html</link>`,
    '    <description>Ersin Binal\'in yazıları, kitap ve film notları, karalamaları.</description>',
    '    <language>tr</language>',
    '    <copyright>Copyright (c) 2026 Ersin Binal. All rights reserved.</copyright>',
    enYeni ? `    <lastBuildDate>${enYeni.toUTCString()}</lastBuildDate>` : null,
    `    <atom:link href="${SITE}${FEED_YOL}" rel="self" type="application/rss+xml"/>`,
    ...ogeler,
    '  </channel>',
    '</rss>',
    ''
  ].filter((satir) => satir !== null).join('\n');
}

// --- Agsiz mod: makale govdesini mevcut sayfadan oku -------------------------
// Makale govdesi json'da yok (bilincli; yuk). Agsiz modda sablon degisikligini
// uygulayabilmek icin govde, daha once uretilmis sayfanin isaretli bolgesinden
// okunur. Isaretsiz (eski sablon) sayfada govde, </article> oncesindeki son
// govde kapanisina kadardir.
function govdeSayfadanOku(slug) {
  let html;
  try { html = fs.readFileSync(path.join(OUT_DIR, `${slug}.html`), 'utf8'); }
  catch { return null; }
  const bas = html.indexOf(GOVDE_BAS);
  const bit = html.indexOf(GOVDE_BIT);
  if (bas !== -1 && bit > bas) {
    return html.slice(bas + GOVDE_BAS.length, bit).replace(/^\n/, '').replace(/\n$/, '');
  }
  const ac = '<div class="yazi-govde">\n';
  const acIdx = html.indexOf(ac);
  const makaleSonu = html.lastIndexOf('</article>');
  if (acIdx === -1 || makaleSonu === -1) return null;
  const kapanis = html.lastIndexOf('\n        </div>', makaleSonu);
  if (kapanis <= acIdx) return null;
  return html.slice(acIdx + ac.length, kapanis);
}

// /y/ altindaki uretilmis sayfa mi? Nokta ile baslayan dosyalar (macOS'un
// exFAT/ag diskinde biraktigi ._ meta dosyalari) bizim degil: sayilmaz,
// silinmez.
function sayfaDosyasiMi(dosya) {
  return dosya.endsWith('.html') && !dosya.startsWith('.');
}

// --- Cikti paketi -----------------------------------------------------------
function paketle(kayitlar, kaynak) {
  const etiketler = [...new Set(kayitlar.flatMap((k) => k.etiketler))].sort();
  return {
    v: 1,
    kaynak,
    sayim: Object.keys(TURLER).reduce(
      (acc, tur) => ({ ...acc, [tur]: kayitlar.filter((k) => k.tur === tur).length }),
      { toplam: kayitlar.length }
    ),
    turler: Object.entries(TURLER).map(([anahtar, t]) => ({
      anahtar, ad: t.ad, coklu: t.coklu
    })),
    etiketler,
    yonlendirme: YONLENDIRME,
    kayitlar: kayitlar.map(({ _govde, ...genel }) => genel)
  };
}

// Birim testleri saf yardimcilari dogrudan cagirir (tests/unit/icerik.test.mjs);
// betik yalniz komut satirindan calistirildiginda yazar/denetler.
// Yeni govde eskisinin yarisindan kisaysa kaynak bozulmus olabilir.
function govdeEriyor(eski, yeni) {
  return Boolean(eski) && String(yeni || '').length < eski.length / 2;
}

module.exports = { YONLENDIRME, aciklama, kilavuzlariOku, yonlendirmeSayfasi, guvenliSlug, govdeTemizle, govdeEriyor, feedUret, okumaOdasiBolgesi };
if (require.main === module) (async () => {
  const { kaynak, satirlar } = await kayitlariGetir();

  let kayitlar, atlanan = [], kaynakAdi = kaynak;
  const uyarilar = [];
  if (satirlar) {
    ({ kayitlar, atlanan } = normalize(satirlar, uyarilar));
  } else {
    // Ag yok: mevcut omurgadan uret. Govde notlarda json'da, makalelerde
    // sayfada. Sayfa okunamazsa o sayfa yeniden uretilemez, korunur.
    const eski = mevcutJson();
    if (!eski) {
      console.error('icerik.json yok ve Supabase okunamadi. Once agli calistir:');
      console.error('  npm run build:icerik');
      process.exit(kontrol ? 0 : 1);
    }
    // Kilavuz govdesi repoda: json'dakini degil, asagida kaynagindan okunani kullan.
    kayitlar = eski.kayitlar.filter((k) => k.tur !== 'kilavuz').map((k) => {
      if (kontrol) return { ...k, _govde: null };
      const ham = k.tur === 'not' ? (k.govde || null) : govdeSayfadanOku(k.slug);
      if (ham == null) return { ...k, _govde: null };
      const govdeUyari = [];
      const govde = govdeTemizle(ham, govdeUyari);
      govdeUyari.forEach((u) => uyarilar.push(`${k.slug}: ${u}`));
      return k.tur === 'not' ? { ...k, govde, _govde: govde } : { ...k, _govde: govde };
    });
    kaynakAdi = eski.kaynak || 'yerel';
  }

  // Once yazilar, sonra kilavuzlar: dizinde kilavuz yaziyi asagi itmesin.
  kayitlar = [...kayitlar, ...kilavuzlariOku()];
  const paket = paketle(kayitlar, kaynakAdi);
  const metin = `${JSON.stringify(paket, null, 2)}\n`;

  // --- Kapi: repo ici tutarlilik -------------------------------------------
  if (kontrol) {
    const eski = mevcutJson();
    if (!eski) {
      console.log('icerik.json yok — omurga henuz kurulmamis, kapi atlandi.');
      process.exit(0);
    }
    const hatalar = [];
    const diskte = fs.existsSync(OUT_DIR)
      ? new Set(fs.readdirSync(OUT_DIR).filter(sayfaDosyasiMi))
      : new Set();
    const beklenen = new Set([
      ...eski.kayitlar.map((k) => k.slug), ...Object.keys(YONLENDIRME)
    ].map((s) => `${s}.html`));

    for (const d of beklenen) if (!diskte.has(d)) hatalar.push(`sayfa eksik: /y/${d}`);
    for (const d of diskte) if (!beklenen.has(d)) hatalar.push(`sahipsiz sayfa: /y/${d}`);

    if (metin !== `${JSON.stringify(eski, null, 2)}\n`) {
      hatalar.push('icerik.json guncel degil (kilavuz ya da yonlendirme degismis)');
    }
    for (const k of kayitlar.filter((x) => x.tur === 'kilavuz')) {
      if (govdeSayfadanOku(k.slug) !== k._govde) hatalar.push(`kilavuz sayfasi bayat: /y/${k.slug}.html`);
    }
    const slugs = new Set(eski.kayitlar.map((k) => k.slug));
    for (const [e, y] of Object.entries(YONLENDIRME)) {
      if (!slugs.has(y)) hatalar.push(`yonlendirme hedefi yok: ${e} -> ${y}`);
    }

    const sayim = eski.kayitlar.length;
    if (eski.sayim && eski.sayim.toplam !== sayim) {
      hatalar.push(`sayim tutmuyor: ${eski.sayim.toplam} yazili, ${sayim} kayit var`);
    }

    // Her kalici adres GERCEK bir dosyaya cozulmeli: okuma odasi "Kalici
    // adres" dugmesini yalniz json'daki yol icin gosteriyor.
    for (const k of eski.kayitlar) {
      if (k.yol !== `/y/${k.slug}.html`) {
        hatalar.push(`yol slug ile tutmuyor: ${k.yol} (slug: ${k.slug})`);
      } else if (!fs.existsSync(path.join(root, k.yol))) {
        hatalar.push(`yol dosyaya cozulmuyor: ${k.yol}`);
      }
    }

    const sm = sitemapYaz(eski.kayitlar, true);
    if (sm.durum === 'suruklendi') hatalar.push('sitemap.xml icerik bolgesi guncel degil');

    const oda = okumaOdasiYaz(eski.kayitlar, true);
    if (oda.durum === 'suruklendi') hatalar.push('pages/makaleler.html ICERIK-LISTE bolgesi guncel degil');
    if (oda.durum === 'bolge-yok') hatalar.push('pages/makaleler.html ICERIK-LISTE isaretleri yok');

    let feed = null;
    try { feed = fs.readFileSync(OUT_FEED, 'utf8'); } catch { /* asagida */ }
    if (feed === null) hatalar.push(`akis eksik: ${FEED_YOL}`);
    else if (feed !== feedUret(eski.kayitlar)) hatalar.push(`akis guncel degil: ${FEED_YOL}`);

    if (hatalar.length) {
      console.error('icerik omurgasi surukleniyor:');
      hatalar.slice(0, 15).forEach((h) => console.error(`  ${h}`));
      if (hatalar.length > 15) console.error(`  ... +${hatalar.length - 15}`);
      // Agli build veritabanini kaynak alir; govde orada bozuksa sayfayi ezer.
      // Once sablon/liste suruklenmesini agsiz kapat, agli build bilincli olsun.
      console.error('Duzeltmek icin: npm run build:icerik -- --offline');
      console.error('(veritabanindan tazelemek icin: npm run build:icerik)');
      process.exit(1);
    }
    const ozet = Object.keys(TURLER)
      .filter((t) => eski.sayim[t]).map((t) => `${eski.sayim[t]} ${TURLER[t].ad.toLowerCase()}`);
    console.log(`icerik omurgasi tutarli (${sayim} kayit`
      + `${ozet.length ? ': ' + ozet.join(', ') : ''}).`);
    process.exit(0);
  }

  // --- Yaz ------------------------------------------------------------------
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Silinen/arsivlenen yazinin sayfasi kalmamali: once sahipsizleri temizle.
  //
  // AMA /y/ bazen bir yazinin TEK tam kopyasidir. 2026-09-21'de veritabaninda
  // 2. Kisim makalesinin govdesi 225 karakterlik bir kitap notuyla degistirildi;
  // o gun agli bir build kosulsa makale tamamen giderdi. Bu yuzden yikici iki
  // hareket --force olmadan DURUR: sahipsiz sayfayi silmek ve bir sayfanin
  // govdesini yarisindan kisasiyla ezmek. Kapi acikca adini ve iki boyutu basar.
  const zorla = process.argv.includes('--force');
  const beklenen = new Set([
    ...kayitlar.map((k) => k.slug), ...Object.keys(YONLENDIRME)
  ].map((s) => `${s}.html`));
  const sahipsiz = fs.readdirSync(OUT_DIR).filter(sayfaDosyasiMi)
    .filter((d) => !beklenen.has(d));

  // Once DENETLE, sonra yaz: yarim is birakmamak icin tek bir satir bile
  // yazmadan itirazlari topluyoruz.
  const itirazlar = sahipsiz.map((d) => `sahipsiz sayfa silinecekti: /y/${d}`);
  const yazilacak = kayitlar.filter((k) => k._govde != null); // null: agsiz mod, sayfaya dokunma
  const korunan = kayitlar.length - yazilacak.length;
  for (const kayit of yazilacak) {
    const eskiGovde = govdeSayfadanOku(kayit.slug);
    if (govdeEriyor(eskiGovde, kayit._govde)) {
      itirazlar.push(`govde yarisindan kisa: /y/${kayit.slug}.html`
        + ` (${eskiGovde.length} -> ${kayit._govde.length} karakter, "${kayitBasligi(kayit)}")`);
    }
  }

  if (itirazlar.length && !zorla) {
    console.error('icerik kapisi DURDU — veri kaybi riski, hicbir sey yazilmadi:');
    itirazlar.forEach((i) => console.error(`  ${i}`));
    console.error('Once kaynak veritabanini duzeltin.'
      + ' Gercekten isteniyorsa: npm run build:icerik -- --force');
    process.exit(1);
  }

  for (const d of sahipsiz) fs.unlinkSync(path.join(OUT_DIR, d));
  const silinen = sahipsiz.length;
  for (const kayit of yazilacak) {
    fs.writeFileSync(path.join(OUT_DIR, `${kayit.slug}.html`), sayfaUret(kayit));
  }
  const yazilan = yazilacak.length;
  for (const [e, y] of Object.entries(YONLENDIRME)) {
    const hedef = kayitlar.find((k) => k.slug === y);
    if (hedef) fs.writeFileSync(path.join(OUT_DIR, `${e}.html`), yonlendirmeSayfasi(hedef));
    else console.warn(`  yonlendirme hedefi yok: ${e} -> ${y}`);
  }

  fs.writeFileSync(OUT_JSON, metin);
  const sm = sitemapYaz(paket.kayitlar, false);
  const oda = okumaOdasiYaz(paket.kayitlar, false);
  const feedMetni = feedUret(paket.kayitlar);
  let eskiFeed = null;
  try { eskiFeed = fs.readFileSync(OUT_FEED, 'utf8'); } catch { /* ilk kurulum */ }
  if (eskiFeed !== feedMetni) fs.writeFileSync(OUT_FEED, feedMetni);

  console.log(`icerik omurgasi yazildi (kaynak: ${kaynakAdi})`);
  const dokum = Object.keys(TURLER)
    .map((t) => `${paket.sayim[t]} ${TURLER[t].ad.toLowerCase()}`).join(', ');
  console.log(`  ${paket.sayim.toplam} kayit: ${dokum}`);
  console.log(`  /y/ : ${yazilan} sayfa yazildi`
    + (korunan ? `, ${korunan} korundu (agsiz)` : '')
    + (silinen ? `, ${silinen} sahipsiz silindi` : ''));
  console.log(`  etiket: ${paket.etiketler.length ? paket.etiketler.join(', ') : '-'}`);
  console.log(`  sitemap: ${sm.durum}${sm.adet ? ` (${sm.adet} url)` : ''}`);
  console.log(`  okuma odasi listesi: ${oda.durum}`);
  console.log(`  akis  : ${FEED_YOL} ${eskiFeed === feedMetni ? 'guncel' : 'yazildi'}`);
  console.log(`  boyut : ${(fs.statSync(OUT_JSON).size / 1024).toFixed(1)} KB`);
  if (atlanan.length) {
    console.log(`  atlanan (${atlanan.length}):`);
    atlanan.slice(0, 10).forEach((a) => console.log(`    ${a}`));
  }
  if (uyarilar.length) {
    console.warn(`  UYARI (${uyarilar.length}) — kaynak metni duzeltmek gerekir:`);
    uyarilar.forEach((u) => console.warn(`    ${u}`));
  }
  if (oda.durum === 'bolge-yok') {
    console.warn('  UYARI: pages/makaleler.html icinde ICERIK-LISTE isaretleri yok; liste yazilmadi.');
  }
})();
