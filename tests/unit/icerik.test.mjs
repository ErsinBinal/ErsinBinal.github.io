import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test from 'node:test';

// ICERIK OMURGASI — kalici adres ve govde temizligi.
//
// Uc sozlesme:
//   1. Okuma odasi (articles.js kaliciSlug) ile derleme (build-icerik
//      guvenliSlug) AYNI slug'i uretmeli; ayrisirsa "Kalici adres" 404 verir.
//   2. Yapistirma izleri temizlenir ama paragraf icindeki kalin giris kalir.
//   3. Akis gecerli RSS 2.0; lastBuildDate en yeni kaydin tarihi.

const require = createRequire(import.meta.url);
const { guvenliSlug, govdeTemizle, feedUret } = require('../../scripts/build-icerik.js');

const articlesSource = await readFile(
  new URL('../../assets/js/articles.js', import.meta.url), 'utf8');

function istemciSlug() {
  const harf = articlesSource.match(/const TR_HARF = \{[^}]+\};/);
  const govde = articlesSource.match(/function kaliciSlug\(ham\) \{[\s\S]*?\n  \}/);
  assert.ok(harf && govde, 'articles.js kaliciSlug bulunamadi');
  return new Function(`${harf[0]}\n${govde[0]}\nreturn kaliciSlug;`)();
}

test('okuma odasi ve derleme ayni slug kuralini kullanir', () => {
  const kaliciSlug = istemciSlug();
  const ornekler = [
    'fiyatin-o-tesinde-gelir-yo-netiminin-gizli-diliyle-stratejiyi-o-g-ren-hatirla-ve-uygula-giris',
    'fiyatin-otesinde-gelir-yonetiminin-gizli-diliyle-stratejiyi-ogren-hatirla-ve-uygula-2-kisim',
    'Fiyatın Ötesinde: Gelir Yönetiminin Gizli Diliyle Stratejiyi Öğren, Hatırla ve Uygula (Giriş)',
    'Fiyatı\u0308n O\u0308tesinde ayrisik unicode', // birlesen isaretli yazim
    'kisa-slug',
    'İstanbul Şehri ve Ğ'
  ];
  for (const ornek of ornekler) {
    assert.equal(kaliciSlug(ornek), guvenliSlug(ornek), ornek);
    assert.ok(guvenliSlug(ornek).length <= 80);
  }
  // Uzun DB slug'i derlemenin yazdigi dosya adina iner (canli 404'un nedeni).
  assert.equal(
    guvenliSlug(ornekler[1]),
    'fiyatin-otesinde-gelir-yonetiminin-gizli-diliyle-stratejiyi-ogren-hatirla-ve');
});

test('src\'siz gorsel atilir ve uyarilir; yalniz kalan figur de gider', () => {
  const uyarilar = [];
  const cikti = govdeTemizle(
    '<p>Metin</p><figure><img alt="pastedGraphic_3.png" class="responsive"><figcaption>Bu cizim</figcaption></figure>'
    + '<img alt="Lale" loading="lazy"><img src="/a.png" alt="var">', uyarilar);
  assert.doesNotMatch(cikti, /pastedGraphic|Lale|Bu cizim/);
  assert.match(cikti, /<img src="\/a.png" alt="var">/);
  assert.equal(uyarilar.length, 1);
  assert.match(uyarilar[0], /\(2\): pastedGraphic_3\.png, Lale/);
});

test('tek kalin parcali kisa paragraf h2 olur, kalin giris kalir', () => {
  const cikti = govdeTemizle([
    '<p><b>Sabit Fiyatlandırmanın Avantajları</b><b></b></p>',
    '<p><b>Rekabetçi Fiyatlandırma:</b><br></p>',
    '<p><b>Apple</b>, ürünlerinde <b>premium</b> fiyat uygular.</p>',
    '<p><b>Bu bir cümle. Bu da ikincisi</b></p>',
    '<blockquote><p><b>Alıntı içindeki kalın</b></p></blockquote>',
    '<p><br></p><p>&nbsp;</p><p></p>'
  ].join(''), []);
  assert.match(cikti, /<h2>Sabit Fiyatlandırmanın Avantajları<\/h2>/);
  assert.match(cikti, /<h2>Rekabetçi Fiyatlandırma<\/h2>/);
  assert.match(cikti, /<p><b>Apple<\/b>, ürünlerinde <b>premium<\/b> fiyat uygular\.<\/p>/);
  assert.match(cikti, /<p><b>Bu bir cümle\. Bu da ikincisi<\/b><\/p>/);
  assert.match(cikti, /<blockquote><p><b>Alıntı içindeki kalın<\/b><\/p><\/blockquote>/);
  assert.doesNotMatch(cikti, /<p>(?:<br>|&nbsp;)?<\/p>|<b><\/b>/);
});

test('yapistirma artigi ("")("")("") atilir; temizlik idempotent', () => {
  const ham = '<p>Oranlar gözlenir. ("")("")("")</p><p><b>Başlık</b></p><p><br></p>';
  const bir = govdeTemizle(ham, []);
  assert.equal(bir, '<p>Oranlar gözlenir.</p><h2>Başlık</h2>');
  assert.equal(govdeTemizle(bir, []), bir);
});

test('akis gecerli RSS 2.0 ve deterministik', () => {
  const kayitlar = [
    { tur: 'makale', slug: 'b', baslik: 'B & C', ozet: 'Özet <b>', tarih: '2026-06-11T10:00:00Z', yol: '/y/b.html' },
    { tur: 'not', slug: 'a', baslik: '', ozet: 'not', tarih: '2026-06-12T10:00:00Z', yol: '/y/a.html' }
  ];
  const xml = feedUret(kayitlar);
  assert.equal(xml, feedUret(kayitlar));
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<rss version="2.0"/);
  assert.match(xml, /<language>tr<\/language>/);
  assert.match(xml, /<lastBuildDate>Fri, 12 Jun 2026 10:00:00 GMT<\/lastBuildDate>/);
  assert.match(xml, /<title>B &amp; C<\/title>/);
  assert.match(xml, /<description>Özet &lt;b&gt;<\/description>/);
  assert.match(xml, /<link>https:\/\/ersinbinal\.github\.io\/y\/a\.html<\/link>/);
  assert.equal((xml.match(/<item>/g) || []).length, 2);
});
