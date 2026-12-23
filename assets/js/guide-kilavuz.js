(() => {
  'use strict';

  // SITE KULLANIM KILAVUZU
  //
  // Iki tuketici: okuma odasi (articles.js) ve scripts/build-icerik.js (her
  // kilavuza /y/<slug>.html uretir). Metin degisince: npm run build:icerik -- --offline
  //
  // Okuma odasina (makaleler) ayri bir "Kullanim Kilavuzu" klasoru olarak
  // duser. articles.js bu diziyi fallback arsivle birlikte birlestirir;
  // dosya yuklenmezse okuma odasi eskisi gibi calisir (fail-soft).
  //
  // Gorseller GERCEK terminalden uretilir: npm run build:guide-shots
  // Komut degisirse gorsel de degisir; elle cizilmis ekran yok.

  const shot = (name, alt, caption) => `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/kilavuz/${name}.webp"
               alt="${alt}" width="1280" height="900" loading="lazy" decoding="async">
          <figcaption>${caption}</figcaption>
        </figure>`;

  const articles = [
    // ------------------------------------------------------------------
    {
      id: 'kilavuz-baslangic',
      slug: 'kullanim-kilavuzu-baslangic',
      title: 'Kullanım Kılavuzu 1 — Terminale başlangıç',
      date: '2026-08-29',
      summary: 'Terminal nasıl açılır, ilk dakikada hangi beş komut yeter ve öneri motoru nasıl düşünür.',
      content: `
        <p>Convivium'un ana yüzeyi bir menü değil, bir <strong>komut satırı</strong>. Bu kılavuz onu
        sıfırdan anlatır. Hiçbir şey ezberlemen gerekmiyor; ilk beş komut yeterli.</p>

        <h2>Terminali açmak</h2>
        <p>Ana sayfadaki yeşil <code>TERMINALI AC</code> düğmesi. Alternatifler: sağ alttaki
        <code>CMD</code> düğmesi, ya da klavyeden <code>?</code> veya <code>Ctrl+K</code>.</p>
        <p><strong>Sık düşülen tuzak:</strong> açılınca önce bir açılış dizisi akar. Komutlar
        <code>OK: terminal ready</code> satırı görünene kadar işlenmez. Kapatmak için
        <code>Esc</code> ya da <code>exit</code>.</p>

        <h2>Kaybolduğunda: bu beş komut yeter</h2>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>help</code></td><td>Kısa pusula: niyet grupları, nerede olduğun, sıradaki hedef</td></tr>
            <tr><td><code>help all</code></td><td>Bütün komutların tam listesi, canlı kayıttan üretilir</td></tr>
            <tr><td><code>man &lt;komut&gt;</code></td><td>Tek bir komutun kılavuzu</td></tr>
            <tr><td><code>look</code></td><td>Bulunduğun odayı tasvir eder</td></tr>
            <tr><td><code>journal</code></td><td>Görev kütüğü: ilerleme ve sıradaki hedef</td></tr>
          </tbody>
        </table>
        <p><code>find &lt;kelime&gt;</code> komut ve rota arasında arar.</p>
        ${shot('terminal-help', 'Terminalde help komutunun çıktısı', '<code>help</code> altı niyet grubunu, bulunduğun odayı ve sıradaki hedefi tek ekranda verir.')}

        <h2>Terminal nasıl düşünür</h2>
        <p>Bunu bilmek yüzlerce komutu ezberlemekten daha çok işe yarar.</p>
        <h3>Kanonik komut ve alias</h3>
        <p>Her komutun bir asıl adı, bazen de düzinelerce takma adı var. <code>harita</code>
        yazarsan çalışır, ama öneride sana <code>map</code> gösterilir — kanonik olan odur.
        Böylece zamanla asıl adları öğrenirsin.</p>
        <h3>Öneriler</h3>
        <p>Yazarken en fazla üç öneri çıkar ve şu kurallara uyar:</p>
        <ul>
          <li>Yazarken yazdığın şey <strong>kendiliğinden değişmez</strong>.</li>
          <li><code>Tab</code> aktif öneriyi satıra alır.</li>
          <li>Fare veya dokunmatik seçim yalnızca doldurur; çalıştırmaz.</li>
          <li>Ok tuşlarıyla <strong>açıkça</strong> seçtiğin öneri <code>Enter</code> ile çalışır.</li>
          <li>Yazım hatasında ilk <code>Enter</code> yalnızca düzeltir, ikinci <code>Enter</code> çalıştırır.</li>
        </ul>
        <p>Bu kurallar kazayla yanlış komut çalıştırmanı engellemek için var.</p>

        <h2>Sonraki adım</h2>
        <p>Kılavuzun ikinci bölümü sitenin kendi geçmişini kazmayı ve arşivde aramayı anlatır.
        Terminalde <code>open dossier</code> yazıp <em>Kullanım Kılavuzu</em> klasörüne bakabilirsin.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-kazi',
      slug: 'kullanim-kilavuzu-kazi-ve-arsiv',
      title: 'Kullanım Kılavuzu 2 — Kazı ve arşiv',
      date: '2026-08-29',
      summary: 'kaz, tabaka, damar, taban ve ara: sitenin kendi geçmişini kazmak ve arşivi çevrimdışı taramak.',
      content: `
        <p>Convivium eskiden uydurma kalıntılar taşıyordu. Artık gerçek bir katman var:
        deponun kendi geçmişi. Bu bölüm onu kazan komutları anlatır.</p>

        <h2><code>kaz</code> — bir tabaka çıkar</h2>
        <p>Sitenin git geçmişinden gerçek bir parça çıkarır: tarih, commit, dosya ve o gün
        değişen kod. Uydurma değildir; her karotun altında hangi commit'ten geldiği yazar.</p>
        <table class="command-table">
          <thead><tr><th>Kullanım</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>kaz</code></td><td>Günün karotu — herkes aynı gün aynı tabakayı kazar</td></tr>
            <tr><td><code>kaz 42</code></td><td>42. derinlik (1 = en eski)</td></tr>
            <tr><td><code>kaz cdbbc3f</code></td><td>Belirli bir commit</td></tr>
          </tbody>
        </table>
        ${shot('terminal-kaz', 'kaz komutunun çıktısı', 'Kazılan her tabaka kaynağını söyler: <em>bu tabaka uydurulmadı</em>.')}

        <h2><code>tabaka</code> — eralar</h2>
        <p>Deponun geçmişi sekiz eraya ayrılır. Ayrım tarihe göre değil, <strong>neyle
        uğraşıldığına</strong> göre yapılır: her commit'in dosyaları sekiz kategoriye dağılır ve
        bu dağılımın değiştiği noktalar işaretlenir.</p>
        <p>Eraların Türkçe adları var — Atölye Katmanı, Oyun Katmanı, Zemin Katmanı gibi.
        Ad, o dönemin ortalamadan en çok sapan kategorisinden üretilir.</p>
        ${shot('terminal-tabaka', 'tabaka komutunun çıktısı', 'Eralar zaman ekseninde değil, uğraş ekseninde bulunur.')}

        <h2><code>damar</code> — birlikte değişen dosyalar</h2>
        <p>İki dosya aynı commit'te sık değişiyorsa aralarında bir damar vardır. Bu komut o
        kümeleri gösterir. Ortaya çıkanlar bazen sitenin unuttuğu şeylerdir: <code>/tools/</code>
        klasörüne taşınmadan önceki kök seviye dönem, terk edilmiş prototipler, silinmiş
        denemeler.</p>

        <h2><code>taban</code> — zemin</h2>
        <p>Neredeyse her commit'te değişen dosyalar bir damar değildir; sitenin üzerinde durduğu
        zemindir. <code>taban</code> onları ayrı gösterir — çünkü damar listesine karışırlarsa
        her şeyi birbirine bağlar ve yapıyı görünmez kılarlar.</p>

        <h2><code>ara</code> — arşivi tara</h2>
        <p>Arşiv araması tamamen tarayıcında çalışır: sunucu yok, ağ isteği yok, uçak modunda
        bile çalışır. Ama asıl önemli olan bulunan sonuç değil, <strong>neden</strong> bulunduğu.
        Her sonucun altında hangi kelimenin ne kadar katkı verdiği yazar.</p>
        ${shot('terminal-ara', 'ara komutunun çıktısı', 'Her sonucun altındaki <code>neden:</code> satırı skorun nereden geldiğini söyler.')}
        <p><code>arsiv indeks</code> ile indeksin neyi kapsadığına bakabilirsin.</p>
        <p class="article-note"><strong>Not:</strong> <code>/net</code> bulmacası arama
        indeksine bilerek dahil edilmemiştir. Bir bulmacanın cevabı arama sonucunda çıkmamalı.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-mekanizma',
      slug: 'kullanim-kilavuzu-mekanizma',
      title: 'Kullanım Kılavuzu 3 — Mekanizmayı görmek',
      date: '2026-08-29',
      summary: 'neden, step ve iz: kararın gerekçesini görmek, komutu çalıştırmadan incelemek ve çıktıyı paylaşmak.',
      content: `
        <p>Bu sitenin imzası tek cümle: <strong>hiçbir çıktı, kendisini nasıl ürettiğini
        gösteremiyorsa yayınlanmaz.</strong> Bu bölümdeki üç komut o cümlenin karşılığı.</p>

        <h2><code>neden</code> — öneri motorunun gerekçesi</h2>
        <p>Terminal sana bir komut önerdiğinde, <strong>neden</strong> önerdiğini sorabilirsin.
        Cevap süslenmiş bir açıklama değil; motorun skoru hangi etkenlerden topladığının
        dökümüdür.</p>
        <pre><code>neden hepl</code></pre>
        ${shot('terminal-neden', 'neden komutunun çıktısı', 'Alttaki katkıların toplamı üstteki skora eşittir; eşit değilse bu bir hatadır.')}
        <p>Buradaki kural önemli: alt satırlardaki katkıların toplamı, üstteki toplam skora
        <strong>eşit olmak zorunda</strong>. Yani gösterilen gerekçe, gerçekten uygulanan karardır.</p>

        <h2><code>step</code> — komutu çalıştırmadan incele</h2>
        <p><code>step</code> bir komutu <strong>çalıştırmaz</strong>; kararın nasıl verildiğini
        gösterir. Örneğin yazım hatası düzeltmesinin arkasındaki dinamik programlama matrisini
        çizer ve hangi yolun izlendiğini işaretler.</p>
        <pre><code>step cd hepl
step suggest hepl</code></pre>
        <p>Makinenin <em>yapmadığı</em> şey de görünür: uzunluk farkı çok büyükse hiç hesaplamaz
        ve bunu <code>BUDANDI</code> diye söyler. Kısayolu gizlemek yerine göstermek daha
        öğretici.</p>
        <p><code>step</code> hiçbir şey değiştirmez: çalıştırdıktan sonra sitede tek bir durum
        bile değişmemiş olur.</p>

        <h2><code>iz</code> — çıktıyı paylaş</h2>
        <p>Kazdığın bir tabakayı ya da bir arama sonucunu başkasına gönderebilirsin. Adres
        çubuğunda <code>#iz=</code> ile başlayan kısa bir adres oluşur.</p>
        ${shot('terminal-iz', 'iz komutunun çıktısı', 'Adres, altı haneli mühür ve görsel parmak izi.')}
        <p>Bu adresin ilginç yanı: <strong>içerik taşımaz.</strong> Yalnızca "hangi tür, hangi
        girdi" bilgisini taşır ve çıktı karşı tarafın cihazında yeniden hesaplanır. Sunucuda
        hiçbir şey saklanmaz, link 10-20 karakterdir.</p>
        <p>Her adres bir <strong>mühür</strong> taşır. Link eksik kopyalanmış ya da bozulmuşsa
        sessizce yanlış bir şey açmak yerine açıkça reddedilir.</p>
        <p>Ayrıca tarayıcının <strong>geri tuşu</strong> artık terminalde de çalışır.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-uyelik',
      slug: 'kullanim-kilavuzu-uyelik',
      title: 'Kullanım Kılavuzu 4 — Üyelikle açılanlar',
      date: '2026-08-29',
      summary: 'Giriş yapınca ne değişir: şişe mesajı, kolektif ritüel, ortak rüya, gezgin kartı, kart hediyesi ve kalıcı sohbet.',
      content: `
        <p>Convivium'da <strong>düşünmeyi gösteren hiçbir şey giriş istemez.</strong> Kazı,
        arşiv araması, gerekçe dökümü, sergiler — hepsi girişsiz çalışır.</p>
        <p>Giriş yalnızca iki şey açar: <strong>kalıcılığı</strong> (ilerlemen cihazlar arasında
        taşınsın) ve <strong>sosyal katmanı</strong> (başka gezginlerle etkileşim).</p>

        <h2>Şişe mesajı</h2>
        <p>Geleceğe ya da bilinmeyen bir gezgine mesaj bırakma yolu.</p>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>bottle throw &lt;mesaj&gt;</code></td><td>Şişe atar (24 saatte en fazla 3)</td></tr>
            <tr><td><code>bottle catch</code></td><td>Başkasının attığı rastgele bir şişeyi yakalar</td></tr>
            <tr><td><code>bottle list</code></td><td>Kendi sattığın ve yakaladığın şişeler</td></tr>
          </tbody>
        </table>
        <p>Yalnızca kendi gönderdiğin ve yakaladığın şişeleri okuyabilirsin.</p>

        <h2>Kolektif ritüel ve ortak rüya</h2>
        <p><code>card</code> günün sinyal kartını gösterir, <code>collect</code> onu koleksiyona
        ekler (günde bir). <code>frekans</code> o gün site genelinde kaç kişinin kart topladığını
        söyler — eşik aşılırsa herkese ortak bir bonus düşer.</p>
        <p><code>dream</code> sitenin "dün gece gördüğü" ortak rüyayı okur. Rüya, önceki günün
        kimliksiz toplam sayılarından deterministik olarak dökülür: kimin ne yaptığı değil,
        yalnızca kaç kez olduğu.</p>

        <h2>Gezgin kartı ve hediye</h2>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>finger on</code></td><td>Kendi kartını görünür yapar (varsayılan KAPALI)</td></tr>
            <tr><td><code>finger @handle</code></td><td>Başka bir gezginin kamusal kartı</td></tr>
            <tr><td><code>gift card:YYYY-MM-DD @handle</code></td><td>Arkadaşına kart hediye eder</td></tr>
          </tbody>
        </table>
        <p>Görünürlük <strong>opt-in</strong>: açmayan kimse listede çıkmaz. Kart hediyesi
        yalnızca karşılıklı arkadaşlar arasında çalışır ve kart gönderenden silinir.</p>

        <h2>Sohbet ve arkadaşlık</h2>
        <p><code>chat</code> güverteyi açar: canlı ortak akış, kalıcı özel mesaj, arkadaşlık ve
        gruplar. <code>say &lt;mesaj&gt;</code> açık kanala yazar. <code>who</code> o an sitede
        gezen anonim sinyalleri listeler.</p>
        <p>Özel mesaj yalnızca engellenmemiş arkadaşlar arasında açılır; engelleme arkadaşlığı
        ve ortak konuşmayı birlikte kaldırır.</p>

        <h2>İlerleme ve rapor</h2>
        <p><code>shards</code> bakiyeni gösterir; giriş yapınca bakiye cihazlar arasında taşınır.
        <code>shop</code> kozmetikleri, <code>cards</code> koleksiyonu, <code>wrapped</code> ise
        kişisel iz raporunu verir.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-ileri',
      slug: 'kullanim-kilavuzu-ileri',
      title: 'Kullanım Kılavuzu 5 — Odalar, ağ bulmacası ve kabuk',
      date: '2026-08-29',
      summary: 'Sanal odalar, /home dosya sistemi, /net ağ keşif bulmacası ve gerçek kabuk özellikleri.',
      content: `
        <h2>Sanal dünya</h2>
        <p><code>cd</code> ile gezdiğin şey sayfa değil, terminalin kendi dünyası. Kökte
        <code>ls</code> yapınca görünenler:</p>
        <pre><code>/routes    home · map · archive · notes · open dossier
/lab       run logic · run signal · run ash · pipe · outrun
/notes     quote · note · ritual · manifest · clues
/system    whoami · uptime · version · memory · ps
/vault     mühürlü — açman gerekiyor
/home      SENİN dosyaların</code></pre>
        <p>Kök listede görünmeyen odalar da var: <code>/core</code> ve <code>/atlas</code>
        mühürlü, <code>/ruins</code> ve <code>/net</code> ise çalışma anında bağlanır.
        <code>cd ruins</code> ve <code>cd net</code> çalışır.</p>
        <p>Odalarda şu döngü işler: <code>look</code> &rarr; <code>examine &lt;nesne&gt;</code>
        &rarr; <code>take &lt;nesne&gt;</code> &rarr; <code>inventory</code> &rarr;
        <code>use &lt;nesne&gt; on &lt;hedef&gt;</code> &rarr; <code>unlock &lt;esik&gt;</code>.</p>

        <h2><code>/home</code> — gerçek bir dosya sistemi</h2>
        <p>En fazla 24 dosya, dosya adı 32 karakter, içerik 4000 karakter. Hepsi tarayıcında
        saklanır.</p>
        <pre><code>touch notlar.txt
echo "bir şey" &gt; notlar.txt
echo "ekleme" &gt;&gt; notlar.txt
cat notlar.txt
rm notlar.txt</code></pre>

        <h2><code>/net</code> — ağ keşif bulmacası</h2>
        <p><code>cd net</code> ile girilir. Çevredeki cihazları tarar, şifreli olanları
        ipuçlarıyla açar, uykudakileri uyandırırsın.</p>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>nmap</code></td><td>Çevredeki cihazları tarar</td></tr>
            <tr><td><code>connect &lt;ip&gt;</code></td><td>Cihaza bağlanır</td></tr>
            <tr><td><code>pass &lt;deneme&gt;</code></td><td>Şifre dener</td></tr>
            <tr><td><code>hint</code></td><td>O düğümün ipucu</td></tr>
            <tr><td><code>wake &lt;mac&gt;</code></td><td>Kapalı cihazı uyandırır</td></tr>
            <tr><td><code>download &lt;dosya&gt;</code></td><td>Kasadaki ödülü indirir</td></tr>
            <tr><td><code>disconnect</code></td><td>Cihazdan çıkar</td></tr>
          </tbody>
        </table>
        <p>Bağlıyken <code>ls</code>, <code>cd</code> ve <code>cat</code> <strong>cihazın</strong>
        dosyalarını gösterir, senin <code>/home</code>'unu değil.</p>
        <p>Cihazların açık olması rastgele değil: zaman penceresine göre hesaplanır. Yani her
        tarama farklı görünür ama adildir; kasa her zaman kapalı başlar ve yalnız
        <code>wake</code> ile açılır.</p>

        <h2>Kabuk özellikleri</h2>
        <p>Bu gerçek bir kabuk. <code>shell</code> kılavuzu verir.</p>
        <pre><code>help | grep oyun          boru hattı
fortune | cowsay

echo "not" &gt; dosya.txt    yönlendirme
echo "ek" &gt;&gt; dosya.txt

export AD=deger           değişken
echo $AD
env
unset AD

history                   numaralı geçmiş
!42                       42 numaralı komutu tekrar çalıştır

alias ll look             kişisel kısayol
unalias ll</code></pre>
        <p>Tanımladığın kişisel alias, sitenin kendi takma adlarıyla çakışsa bile
        <code>Enter</code>'da <strong>seninki</strong> önce çalışır.</p>

        <h2>Klavye kısayolları</h2>
        <pre><code>?  veya Ctrl+K   komut kabuğunu aç
Esc              kapat
Tab              aktif öneriyi tamamla
↑ / ↓            komut geçmişi (öneri açıkken: öneri seç)

Terminal kapalıyken sayfa kısayolları:
D dossier · L logic · T signal · B ash · F flow · M map · N notes · A access</code></pre>

        <h2>Terminal içi oyunlar</h2>
        <p><code>pipe</code> reaktör soğutma, <code>outrun</code> sürüş oyunu,
        <code>screen saver</code> ortak ekran koruyucu. Bu üçü açıkken öneri listesi devre
        dışı kalır ki oyun kontrolleriyle karışmasın.</p>
      `
    },

    // --- Terminal, oyun, uygulama ve skor rehberleri (iki dilli) ---------
    {
      id: 'guide-terminal',
      slug: 'convivium-terminal-rehberi-terminal-guide',
      title: 'Convivium Terminal Rehberi / Terminal Guide',
      date: '2026-07-09',
      summary: 'Terminalden ulaşılan oyunlar, uygulamalar ve rehber komutları için iki dilli başlangıç haritası.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/terminal-guide.svg" alt="Convivium terminal rehberi" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Terminal, Convivium içinde menüden daha hızlı bir rota katmanı gibi çalışır.</figcaption>
        </figure>
        <h2>Türkçe: Terminali nasıl okumalı?</h2>
        <p>Convivium ana sayfasındaki komut satırı yalnızca arama kutusu değildir. Oyunları açar, uygulamalara geçiş verir, gizli terminal oyuncaklarını başlatır ve okuma odasındaki rehberleri doğrudan çağırır. Kısa komutlar, sayfanın genel haritasını ezberlemeden ilerlemek içindir.</p>
        <p>Başlamak için <code>help</code> tüm komutları listeler, <code>guide</code> terminal içinde kısa rehber verir, <code>how to play</code> oyunlar için hızlı oynanış özetini açar. Uzun okuma için <code>read guide</code> veya <code>read game guide</code> kullanılır. Daha doğrudan gitmek istersen <code>run logic</code>, <code>open oracle</code>, <code>dart</code>, <code>barista</code> gibi rota komutları sayfayı değiştirir.</p>
        <div class="guide-grid">
          <section class="guide-card">
            <h3>Okuma ve keşif</h3>
            <p><code>open dossier</code>, <code>notes</code>, <code>archive</code>, <code>map</code></p>
          </section>
          <section class="guide-card">
            <h3>Oyunlar</h3>
            <p><code>run logic</code>, <code>run signal</code>, <code>run ash</code>, <code>run serpent</code>, <code>pipe</code>, <code>outrun</code></p>
          </section>
          <section class="guide-card">
            <h3>Uygulamalar</h3>
            <p><code>open oracle</code>, <code>bartender</code>, <code>barista</code>, <code>realists bar</code>, <code>ekol</code>, <code>paradox</code></p>
          </section>
        </div>
        <h2>English: How to use the terminal</h2>
        <p>The Convivium command line is a navigation layer. It opens games, tools, guide articles, hidden mini-games and public reading rooms without exposing any local developer shell. Everything stays inside the public site surface.</p>
        <p>Use <code>help</code> for the full command list, <code>guide</code> for a short terminal note, and <code>how to play</code> for a quick game summary. Use <code>read guide</code> or <code>read game guide</code> when you want the full article view. Route commands such as <code>run logic</code>, <code>open oracle</code>, <code>dart</code> and <code>barista</code> jump directly into the matching experience.</p>
        <table class="command-table">
          <thead><tr><th>Command</th><th>Opens</th><th>Use when</th></tr></thead>
          <tbody>
            <tr><td><code>game guide</code></td><td>Games guide</td><td>You want controls, goals and scoring tips.</td></tr>
            <tr><td><code>app guide</code></td><td>Tools guide</td><td>You want Oracle, Barista, Bartender or Ekol Aynası explained.</td></tr>
            <tr><td><code>terminal games</code></td><td>Hidden terminal games</td><td>You want Pipe-90i or Out Run 86 inside the shell.</td></tr>
            <tr><td><code>score guide</code></td><td>Score and session guide</td><td>You want to understand accounts, dashboard and scoreboards.</td></tr>
          </tbody>
        </table>
        <blockquote>Short version: type <code>guide</code> to stay in the terminal, then <code>read guide</code> when you want the full reading room.</blockquote>
      `
    },
    {
      id: 'guide-games',
      slug: 'oyunlar-how-to-play-games-guide',
      title: 'Oyunlar: How to Play / Games Guide',
      date: '2026-07-09',
      summary: 'Convivium oyunlarının amacı, kontrolleri, terminal komutları ve ilk deneme taktiği.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/games-guide.svg" alt="Convivium oyun rehberi görseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Oyun rehberi; mantık, aksiyon, yılan ritmi ve terminal operasyonlarını aynı haritada toplar.</figcaption>
        </figure>
        <h2>Türkçe: Oyun rotaları</h2>
        <p>Convivium oyunları kısa oturumlar için tasarlandı: önce mekaniği anla, sonra ritmi hızlandır, sonra skorunu kaydet. Terminalden <code>how to play</code>, <code>game guide</code> veya doğrudan oyun adını yazarak başlayabilirsin.</p>
        <table class="command-table">
          <thead><tr><th>Oyun</th><th>Komut</th><th>Amaç</th><th>Kontrol</th></tr></thead>
          <tbody>
            <tr><td>Cyberpunk Logic</td><td><code>run logic</code></td><td>Kısa mantık sorularında doğru seçimi bul.</td><td>Seçeneklere tıkla; hız ve doğruluk puanı belirler.</td></tr>
            <tr><td>Üç Güneş Sinyali</td><td><code>run signal</code></td><td>Terminal temalı süreli operasyonu yönet.</td><td>Ekrandaki komut ve seçenekleri takip et.</td></tr>
            <tr><td>Kül Hattı</td><td><code>run ash</code></td><td>Yandan akan aksiyonda hayatta kal, hurda topla, düşmanları temizle.</td><td>WASD/Ok hareket, J saldırı, K/E kaldır-fırlat, L şarj.</td></tr>
            <tr><td>Kül Hattı II</td><td><code>ash2</code> veya <code>run ash</code> sonrasında rota</td><td>Yaya aksiyon ve gemi düellosunu aynı koşuda yönet.</td><td>WASD/Ok hareket, J ateş/yumruk, K bomba/etkileşim, Boşluk dash.</td></tr>
            <tr><td>Neon River</td><td><code>run flow</code></td><td>Neon akıntıda yakıt, ritim ve kaçış hattını dengede tut.</td><td>Klavye veya dokunmatik kontrol; yakıt ve engelleri izle.</td></tr>
            <tr><td>Neon Serpent</td><td><code>run serpent</code></td><td>Yılan ritmini büyüt, çarpışmadan skor al.</td><td>Ok/WASD yön değiştirme; acele dönüşlerden kaçın.</td></tr>
            <tr><td>Universe-2</td><td><code>universe</code></td><td>Kurgu/deneyim hattında sahne sahne ilerle.</td><td>Sayfa içindeki seçimleri ve geçişleri takip et.</td></tr>
          </tbody>
        </table>
        <h3>İlk deneme planı</h3>
        <ol>
          <li><code>game guide</code> ile hangi oyunu seçeceğine karar ver.</li>
          <li>Refleks oyunu istiyorsan <code>run ash</code> veya <code>run serpent</code> yaz.</li>
          <li>Düşünme oyunu istiyorsan <code>run logic</code> veya <code>run signal</code> yaz.</li>
          <li>Skor kaydı gerekiyorsa oyun sonunda dashboard veya skor paneli yönlendirmesini kullan.</li>
        </ol>
        <h2>English: Game routes</h2>
        <p>Convivium games are built for short, readable sessions. Learn the core rule first, then chase a cleaner run. From the terminal, use <code>how to play</code>, <code>game guide</code>, or a direct route command.</p>
        <ul>
          <li><strong>Cyberpunk Logic:</strong> a compact logic quiz. Pick the best answer, protect your score, finish clean.</li>
          <li><strong>Three Body Signal:</strong> a terminal-style timed operation. Read the prompts before acting.</li>
          <li><strong>Ash Runner:</strong> retro brawler movement, throws and charged attacks. Keep space before chasing score.</li>
          <li><strong>Neon River:</strong> arcade survival on a neon current. Fuel and positioning matter more than panic movement.</li>
          <li><strong>Neon Serpent:</strong> snake-like rhythm play. Plan turns one beat early.</li>
          <li><strong>Universe-2:</strong> an atmospheric fiction route; move through scenes rather than chasing a timer.</li>
        </ul>
        <blockquote>Best first command: <code>run logic</code> if you want a quick puzzle, <code>run ash</code> if you want movement, <code>run serpent</code> if you want pure arcade focus.</blockquote>
      `
    },
    {
      id: 'guide-apps',
      slug: 'uygulamalar-apps-guide',
      title: 'Uygulamalar: Apps Guide / Kullanım Rehberi',
      date: '2026-07-09',
      summary: 'Oracle, Barista, Bartender, Realists Bar, Paradox Terminal ve Ekol Aynası için iki dilli kullanım notları.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/apps-guide.svg" alt="Convivium uygulama rehberi görseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Oracle, kahve, kokteyl ve düşünce aynası aynı ritüel araç ailesinde durur.</figcaption>
        </figure>
        <h2>Türkçe: Uygulamalar ne işe yarar?</h2>
        <p>Bu bölümdeki uygulamalar klasik fayda aracı ile ritüel arayüz arasında durur. Kimi karar dilini sadeleştirir, kimi içecek seçimini ruh haline bağlar, kimi düşünce tarzını aynalar. Terminalden isimlerini yazarak açabilirsin.</p>
        <table class="command-table">
          <thead><tr><th>Uygulama</th><th>Komut</th><th>Kullanım</th></tr></thead>
          <tbody>
            <tr><td>The Oracle</td><td><code>open oracle</code></td><td>Konu seç, kısa sorulara cevap ver, çıkan yorumu karar notu gibi oku.</td></tr>
            <tr><td>Cyber Barista</td><td><code>barista</code></td><td>Ruh hali ve ihtiyaca göre kahve önerisi al.</td></tr>
            <tr><td>Bartender</td><td><code>bartender</code></td><td>Kokteyl veya ritüel içecek fikri seç.</td></tr>
            <tr><td>The Realists Bar</td><td><code>realists bar</code></td><td>Daha pragmatik, filtrelenebilir içecek önerileri gör.</td></tr>
            <tr><td>Paradox Terminal</td><td><code>paradox</code></td><td>Kısa paradokslar arasında gezin, düşünce egzersizi yap.</td></tr>
            <tr><td>Ekol Aynası</td><td><code>ekol</code></td><td>Senaryolara verdiğin cevaplardan düşünce ekolü yakınlığını oku.</td></tr>
            <tr><td>Bugy Studio</td><td><code>bugy studio</code></td><td>Bugy katmanı ve görsel oyuncaklarla deney yap.</td></tr>
          </tbody>
        </table>
        <h3>Daha iyi sonuç için</h3>
        <p>Oracle ve Ekol Aynası gibi araçlarda uzun cevap aramak yerine net bir karar bağlamı düşün. Barista ve Bartender tarafında ise seçimi bir tariften çok bir ruh hali protokolü gibi kullan.</p>
        <h2>English: What the apps are for</h2>
        <p>The apps are small ritual tools. Some help you frame a decision, some recommend a drink, and some turn reflection into a structured interaction. Use direct terminal commands when you already know where you want to go.</p>
        <ul>
          <li><strong>Oracle:</strong> choose a theme, answer the prompts, read the output as a decision mirror.</li>
          <li><strong>Barista and Bartender:</strong> use them when you want a mood-based coffee or drink ritual.</li>
          <li><strong>The Realists Bar:</strong> use filters when you want a sharper, more practical drink shortlist.</li>
          <li><strong>Paradox Terminal:</strong> read one paradox at a time; it works best as a short thinking break.</li>
          <li><strong>Ekol Aynası:</strong> answer scenario questions and compare the ranked schools as a map, not as a fixed label.</li>
        </ul>
        <blockquote>Command shortcut: <code>app guide</code> gives the terminal summary; <code>read app guide</code> returns here; <code>open oracle</code> is the best first app route.</blockquote>
      `
    },
    {
      id: 'guide-terminal-games',
      slug: 'terminal-oyunlari-pipe-outrun-guide',
      title: 'Terminal Oyunları: Pipe-90i ve Out Run 86 / Shell Games',
      date: '2026-07-09',
      summary: 'Ana terminalin içinde çalışan gizli mini oyunlar için komut, amaç ve hızlı taktik rehberi.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/terminal-games-guide.svg" alt="Pipe ve Out Run terminal oyunları görseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Terminal oyunları yeni sayfa açmadan komut çıktısını oyun alanına çevirir.</figcaption>
        </figure>
        <h2>Türkçe: Terminal içindeki oyunlar</h2>
        <p>Bazı oyunlar yeni sayfa açmaz; terminal çıktı alanını oyun ekranına çevirir. Bu oyunlar public kabuk içinde kalır, yerel dosya sistemine veya geliştirici araçlarına erişim vermez.</p>
        <div class="guide-grid">
          <section class="guide-card">
            <h3>Pipe-90i</h3>
            <p><code>pipe</code> veya <code>pipe new</code> ile başlar. Amaç, soğutma hattını reaktör çekirdeğine ulaşacak şekilde boru parçası yerleştirmektir.</p>
            <p><code>pipe rotate</code>, <code>pipe place</code>, <code>pipe flow</code>, <code>pipe quit</code> komutlarını kullan.</p>
          </section>
          <section class="guide-card">
            <h3>Out Run 86</h3>
            <p><code>outrun</code> ile başlar. Terminalde sahte-3B yol ritmini takip eder, şeridi korur ve hızını kontrol edersin.</p>
            <p><code>outrun help</code> oyun aktifken kontrol özetini verir; <code>outrun quit</code> çıkar.</p>
          </section>
        </div>
        <h3>Oynama taktiği</h3>
        <p>Pipe-90i'de önce çıkış ve hedef yönünü oku; parçayı rastgele yerleştirme. Out Run 86'da metin ekranını skor tablosu gibi değil, ritim çizgisi gibi oku: hız iyi ama geç tepki pahalı.</p>
        <h2>English: Games inside the shell</h2>
        <p>Some games do not open a new page. They take over the command output area and run inside the public terminal UI. They are playful shell simulations, not access to a real developer environment.</p>
        <ul>
          <li><strong>Pipe-90i:</strong> start with <code>pipe</code>. Rotate and place pipe pieces, then trigger flow when the route looks complete.</li>
          <li><strong>Out Run 86:</strong> start with <code>outrun</code>. Read the ASCII road, manage speed and react early.</li>
        </ul>
        <blockquote>Best discovery commands: <code>terminal games</code>, <code>pipe help</code>, <code>outrun help</code>. Full read: <code>read terminal games</code>.</blockquote>
      `
    },
    {
      id: 'guide-score',
      slug: 'skor-oturum-dashboard-guide',
      title: 'Skor, Oturum ve Dashboard / Score and Session Guide',
      date: '2026-07-09',
      summary: 'Dart Skorbord, oyun skor kaydı, hesap girişi ve dashboard akışının iki dilli özeti.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/score-guide.svg" alt="Skor ve dashboard rehberi görseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Skor katmanı oyun, dart ve dashboard izlerini aynı oturum hafızasında okur.</figcaption>
        </figure>
        <h2>Türkçe: Skorlar nerede yaşar?</h2>
        <p>Convivium'da skor ve oturum katmanı iki amaca hizmet eder: oyunlardan kalan ilerlemeyi görünür yapmak ve Dart Skorbord gibi araçlarda maç akışını düzenlemek. Giriş yapmadan da gezebilirsin; ancak bazı kayıt ve cihazlar arası taşıma davranışları hesap gerektirebilir.</p>
        <table class="command-table">
          <thead><tr><th>Bölüm</th><th>Komut</th><th>Not</th></tr></thead>
          <tbody>
            <tr><td>Dart Skorbord</td><td><code>dart</code></td><td>501, ATC ve Cricket modları; manuel giriş, butonlar, CPU ve oda akışı.</td></tr>
            <tr><td>Dashboard</td><td><code>dashboard</code></td><td>Kayıtlı skorlar, oturum izleri ve kullanıcı yüzeyi.</td></tr>
            <tr><td>Giriş</td><td><code>access</code></td><td>Hesap gerektiren kayıtlar için auth ekranını açar.</td></tr>
            <tr><td>Komut geçmişi</td><td><code>history</code></td><td>Terminalde son komutlarını listeler; site hesabı değildir.</td></tr>
          </tbody>
        </table>
        <h3>Dart Skorbord hızlı kullanım</h3>
        <ol>
          <li>Modu seç: 501, Around the Clock veya Cricket.</li>
          <li>Oyuncu/karşılaşma ayarlarını yap; istersen CPU seç.</li>
          <li>Ok skorunu sayısal alandan veya segment butonlarından gir.</li>
          <li>Yanlış girişte <strong>Geri Al</strong> ile son hamleyi düzelt.</li>
        </ol>
        <h2>English: Scores and sessions</h2>
        <p>The score layer keeps runs, matches and session traces visible. You can browse without signing in, while some persistence and cross-device behavior may require an account.</p>
        <ul>
          <li><code>dart</code> opens the scoreboard with 501, Around the Clock and Cricket modes.</li>
          <li><code>dashboard</code> opens the place where saved activity and scores can be reviewed.</li>
          <li><code>access</code> opens authentication when a feature needs an account.</li>
          <li><code>history</code> is only terminal command history; it is separate from your account data.</li>
        </ul>
        <blockquote>Use <code>score guide</code> for the terminal summary and <code>read score guide</code> when you need this map again.</blockquote>
      `
    }
  ];

  // articles.js bu global'i okur; yoksa okuma odasi eskisi gibi calisir.
  window.ConviviumGuideArticles = Object.freeze(articles.map(Object.freeze));
})();
