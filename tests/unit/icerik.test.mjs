import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

// ICERIK OMURGASI — kalici adres ve govde temizligi.
//
// Uc sozlesme:
//   1. Okuma odasi (articles.js kaliciSlug) ile derleme (build-icerik
//      guvenliSlug) AYNI slug'i uretmeli; ayrisirsa "Kalici adres" 404 verir.
//   2. Yapistirma izleri temizlenir ama paragraf icindeki kalin giris kalir.
//   3. Akis gecerli RSS 2.0; lastBuildDate en yeni kaydin tarihi.

const require = createRequire(import.meta.url);
const { guvenliSlug, govdeTemizle, feedUret, aciklama, kilavuzlariOku, yonlendirmeSayfasi, YONLENDIRME } = require('../../scripts/build-icerik.js');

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

test('src\'siz gorsel atilir ve uyarilir; ALTYAZI KALIR, yeri isaretlenir', () => {
  const uyarilar = [];
  const cikti = govdeTemizle(
    '<p>Metin</p><figure><img alt="pastedGraphic_3.png" class="responsive"><figcaption>Bu cizim</figcaption></figure>'
    + '<img alt="Lale" loading="lazy"><img src="/a.png" alt="var">', uyarilar);
  // Gorsel etiketi gider...
  assert.doesNotMatch(cikti, /<img(?![^>]*\bsrc=)/);
  // ...ama yazarin cumlesi KALIR: bu dosya makalenin tek tam kopyasi olabilir.
  assert.match(cikti, /<p class="yazi-gorsel-notu">Bu cizim<\/p>/);
  // Gorselin yeri de kaybolmasin: geri yuklenince nereye gidecegi belli olsun.
  assert.match(cikti, /<!-- gorsel yok: pastedGraphic_3\.png -->/);
  assert.match(cikti, /<!-- gorsel yok: Lale -->/);
  assert.match(cikti, /<img src="\/a.png" alt="var">/);
  assert.equal(uyarilar.length, 1);
  assert.match(uyarilar[0], /\(2\): pastedGraphic_3\.png, Lale/);
});

test('altyazisiz yalniz figur tamamen gider', () => {
  const cikti = govdeTemizle('<p>A</p><figure><img alt="x.png"></figure>', []);
  assert.doesNotMatch(cikti, /<figure|<figcaption|yazi-gorsel-notu/);
  assert.match(cikti, /<!-- gorsel yok: x\.png -->/);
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

// 2026-09-21'de 2. Kisim makalesinin govdesi veritabaninda kisa bir kitap
// notuyla ezildi. Agli build o gunku veriyle kosarsa HICBIR SEY yazmamali.
test('kaynak govde eridiyse ya da kayit kaybolduysa build hicbir sey yazmaz', async () => {
  const kok = await mkdtemp(join(tmpdir(), 'icerik-'));
  try {
    const repo = fileURLToPath(new URL('../../', import.meta.url));
    for (const yol of ['scripts/build-icerik.js', 'y', 'assets/data/icerik.json', 'assets/css',
      'assets/js/supabase-config.js', 'assets/js/guide-kilavuz.js', 'pages/makaleler.html', 'index.html', 'sitemap.xml']) {
      await cp(join(repo, yol), join(kok, yol), { recursive: true });
    }
    const { kayitlar } = JSON.parse(await readFile(join(kok, 'assets/data/icerik.json'), 'utf8'));
    const uzun = kayitlar[0];
    const sahte = join(kok, 'sahte-ag.cjs');
    const kos = async (satirlar) => {
      await writeFile(sahte, `globalThis.fetch = async () => ({ ok: true, json: async () => (${JSON.stringify(satirlar)}) });`);
      return spawnSync(process.execPath, ['-r', sahte, join(kok, 'scripts/build-icerik.js')], { cwd: kok, encoding: 'utf8' });
    };
    const oku = async () => Promise.all((await readdir(join(kok, 'y'))).sort()
      .filter((d) => !d.startsWith('._')).map((d) => readFile(join(kok, 'y', d), 'utf8')));
    const once = await oku();
    const satir = (k, govde) => ({ id: k.id, slug: k.slug, title: 'Neksus', summary: '', content_html: govde,
      published_at: k.tarih, created_at: k.tarih, updated_at: k.tarih, kind: 'kitap', tags: [], meta: {} });

    const eriyen = await kos(kayitlar.map((k) => satir(k, '<p>Kisa kitap notu.</p>')));
    assert.equal(eriyen.status, 1, eriyen.stdout + eriyen.stderr);
    assert.match(eriyen.stderr, /govde yarisindan kisa: \/y\//);
    assert.deepEqual(await oku(), once);

    const kayip = await kos([]);
    assert.equal(kayip.status, 1, kayip.stdout + kayip.stderr);
    assert.ok(kayip.stderr.includes(`sahipsiz sayfa silinecekti: /y/${uzun.slug}.html`));
    assert.deepEqual(await oku(), once);
  } finally {
    await rm(kok, { recursive: true, force: true });
  }
});

test('aciklama: baslik tekrari atilir, kesik ozet kelime sinirinda biter, tam ozet korunur', () => {
  assert.equal(aciklama({ baslik: 'Neksus', ozet: 'Bilgi aglarinin kisa tarihi' }), 'Bilgi aglarinin kisa tarihi');
  assert.equal(aciklama({ baslik: 'Yazi', ozet: 'Yazi Govdenin ozeti.' }), 'Govdenin ozeti.');
  assert.equal(aciklama({ baslik: 'Yazi', ozet: '' }), 'Yazi');
  const uzun = aciklama({ baslik: 'Yazi', ozet: 'kelime '.repeat(60) });
  assert.ok(uzun.length <= 200);
  assert.match(uzun, /kelime…$/);
});

test('her kilavuzun statik sayfasi, aciklamasi ve og etiketi var; sitemap hepsini listeler', async () => {
  const kok = new URL('../../', import.meta.url);
  const sitemap = await readFile(new URL('sitemap.xml', kok), 'utf8');
  const kilavuzlar = kilavuzlariOku();
  assert.equal(kilavuzlar.length, 10);
  for (const k of kilavuzlar) {
    const html = await readFile(new URL(`y/${k.slug}.html`, kok), 'utf8');
    assert.match(html, /<meta name="description" content="[^"]{20,}">/);
    assert.match(html, /<meta property="og:title" content="[^"]+">/);
    assert.ok(!html.includes('class="yorumlar"'), 'kilavuzun yorum kaydi yok');
    assert.ok(sitemap.includes(`/y/${k.slug}.html</loc>`), k.slug);
  }
});

test('bozuk adres dogrusuna yonlenir ve sitemap icinde yer almaz', async () => {
  const kok = new URL('../../', import.meta.url);
  const sitemap = await readFile(new URL('sitemap.xml', kok), 'utf8');
  const { kayitlar } = JSON.parse(await readFile(new URL('assets/data/icerik.json', kok), 'utf8'));
  for (const [eski, yeni] of Object.entries(YONLENDIRME)) {
    const html = await readFile(new URL(`y/${eski}.html`, kok), 'utf8');
    assert.equal(html, yonlendirmeSayfasi(kayitlar.find((k) => k.slug === yeni)));
    assert.ok(html.includes(`content="0; url=/y/${yeni}.html"`));
    assert.ok(!sitemap.includes(`/y/${eski}.html`));
    assert.ok(sitemap.includes(`/y/${yeni}.html`));
  }
});
