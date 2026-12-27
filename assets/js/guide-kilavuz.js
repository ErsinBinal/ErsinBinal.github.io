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
      summary: 'Terminal nasıl açılır, başlarken hangi beş komut yeter, öneriler nasıl çıkar.',
      content: `
        <p>Convivium'da menülere hiç dokunmadan, <strong>terminale komut yazarak</strong> da gezebilirsin. Bu kılavuz
        baştan başlıyor. Ezberlemen gereken bir şey yok, ilk beş komut yeter.</p>

        <h2>Terminali aç</h2>
        <p>Ana sayfadaki yeşil <code>CMD Terminal</code> düğmesine bas. Sağ alttaki <code>CMD</code>
        düğmesi de olur. Klavyeden <code>?</code> ya da <code>Ctrl+K</code> ile de açılır.</p>
        <p><strong>Dikkat:</strong> Terminal açılırken ekrandan birkaç satır geçer.
        <code>OK: terminal ready</code> yazısını görmeden yazdığın komutlar çalışmaz. Kapatmak için
        <code>Esc</code>'e bas ya da <code>exit</code> yaz.</p>

        <h2>Kaybolursan bu beş komut yeter</h2>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>help</code></td><td>Neler yapabileceğini, nerede olduğunu ve sıradaki hedefini kısaca gösterir</td></tr>
            <tr><td><code>help all</code></td><td>Bütün komutları listeler</td></tr>
            <tr><td><code>man &lt;komut&gt;</code></td><td>Tek bir komutun nasıl kullanıldığını anlatır</td></tr>
            <tr><td><code>look</code></td><td>Bulunduğun odayı anlatır</td></tr>
            <tr><td><code>journal</code></td><td>Ne yaptığını ve sırada ne olduğunu gösterir</td></tr>
          </tbody>
        </table>
        <p><code>find &lt;kelime&gt;</code> komutlarda ve sayfalarda arar.</p>
        ${shot('terminal-help', 'Terminalde help komutunun çıktısı', '<code>help</code> yazınca yapabileceklerin, bulunduğun oda ve sıradaki hedefin tek ekranda çıkar.')}

        <h2>Terminal ne yazdığını nasıl anlıyor?</h2>
        <p>Bunu bilmek, yüzlerce komutu ezberlemekten daha çok işine yarar.</p>
        <h3>Bir komutun birden çok adı olabilir</h3>
        <p>Her komutun bir asıl adı var, bazılarının yanında bir sürü takma adı da olur. <code>harita</code>
        yazarsan çalışır ama öneride <code>map</code> çıkar, çünkü asıl adı o.
        Böylece asıl adları zamanla öğrenirsin.</p>
        <h3>Öneriler</h3>
        <p>Yazarken en fazla üç öneri çıkar. Kuralları şunlar:</p>
        <ul>
          <li>Sen yazarken yazdığın şey <strong>kendiliğinden değişmez</strong>.</li>
          <li><code>Tab</code>'a basınca seçili öneri satıra geçer.</li>
          <li>Öneriye tıklarsan ya da dokunursan yalnızca satıra yazılır, çalışmaz.</li>
          <li>Ok tuşlarıyla <strong>kendin seçtiğin</strong> öneri <code>Enter</code>'a basınca çalışır.</li>
          <li>Yanlış yazdıysan ilk <code>Enter</code> düzeltir, ikincisi çalıştırır.</li>
        </ul>
        <p>Bunların hepsi, yanlışlıkla başka bir komut çalıştırmayasın diye.</p>

        <h2>Sırada ne var?</h2>
        <p>Kılavuzun ikinci bölümünde sitenin geçmişini kazmayı ve yazılarda aramayı anlatıyorum.
        Terminalde <code>open dossier</code> yazıp <em>Kullanım Kılavuzu</em> klasörüne bakabilirsin.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-kazi',
      slug: 'kullanim-kilavuzu-kazi-ve-arsiv',
      title: 'Kullanım Kılavuzu 2 — Kazı ve arşiv',
      date: '2026-08-29',
      summary: 'Sitenin geçmişini kazmak için kaz, tabaka, damar ve taban. Yazılarda internetsiz aramak için ara.',
      content: `
        <p>Convivium'da eskiden uydurma kalıntılar vardı. Artık gerçek bir şey kazıyorsun:
        sitenin kendi geçmişini. Bu bölümde o komutlar var.</p>

        <h2><code>kaz</code>: geçmişten bir parça çıkar</h2>
        <p>Sitenin git geçmişinden gerçek bir parça getirir: tarihi, commit'i, dosyası ve o gün
        değişen kod. Uydurma değil, altında hangi commit'ten geldiği yazıyor.</p>
        <table class="command-table">
          <thead><tr><th>Nasıl yazılır</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>kaz</code></td><td>Günün parçası. O gün herkes aynı parçayı görür</td></tr>
            <tr><td><code>kaz 42</code></td><td>42. derinlikteki parça (1 en eskisi)</td></tr>
            <tr><td><code>kaz cdbbc3f</code></td><td>Belli bir commit</td></tr>
          </tbody>
        </table>
        ${shot('terminal-kaz', 'kaz komutunun çıktısı', 'Çıkan her parçanın nereden geldiği altında yazıyor: <em>bu uydurma değil</em>.')}

        <h2><code>tabaka</code>: sitenin dönemleri</h2>
        <p>Sitenin geçmişi sekiz döneme ayrılıyor. Dönemleri tarihler değil, <strong>o sırada neyle
        uğraşıldığı</strong> belirliyor. Her commit'in dosyaları sekiz türe ayrılıyor, bu türlerin
        ağırlığı değişince yeni bir dönem başlıyor.</p>
        <p>Dönemlerin adı da var: Atölye Katmanı, Oyun Katmanı, Zemin Katmanı gibi.
        Ad, o dönemde her zamankinden en çok ne yapıldıysa oradan geliyor.</p>
        ${shot('terminal-tabaka', 'tabaka komutunun çıktısı', 'Dönemlerin sınırını tarih değil, uğraşılan iş belirliyor.')}

        <h2><code>damar</code>: birlikte değişen dosyalar</h2>
        <p>İki dosya sık sık aynı commit'te değişiyorsa aralarında bir bağ var demektir. Bu komut
        böyle dosya gruplarını gösterir. Bazen sitenin unuttuğu şeyler de çıkar: <code>/tools/</code>
        klasörüne taşınmadan önceki sayfalar, yarım kalmış prototipler, silinmiş
        denemeler.</p>

        <h2><code>taban</code>: sitenin zemini</h2>
        <p>Neredeyse her commit'te değişen dosyalar bir damar sayılmaz, site zaten onların üstünde
        duruyor. <code>taban</code> bu dosyaları ayrı gösterir. Damarlara karışsalardı her şey
        birbirine bağlanır, ortada grup kalmazdı.</p>

        <h2><code>ara</code>: yazılarda ara</h2>
        <p>Arama senin tarayıcında yapılıyor, internet gerekmiyor, uçak modunda bile çalışıyor.
        Asıl güzel yanı, bir sonucun <strong>neden</strong> çıktığını da söylemesi.
        Her sonucun altında hangi kelimenin ne kadar etkili olduğu yazıyor.</p>
        ${shot('terminal-ara', 'ara komutunun çıktısı', 'Her sonucun altında, o sonucun neden çıktığını görebilirsin.')}
        <p>Hangi yazıların arandığına <code>arsiv indeks</code> yazıp bakabilirsin.</p>
        <p class="article-note"><strong>Not:</strong> <code>/net</code> bulmacasını aramaya bilerek katmadım.
        Bir bulmacanın cevabı arama sonucunda çıkmasın.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-mekanizma',
      slug: 'kullanim-kilavuzu-mekanizma',
      title: 'Kullanım Kılavuzu 3 — Terminal neye göre karar veriyor?',
      date: '2026-08-29',
      summary: 'Bir önerinin neden çıktığını gör, komutu çalıştırmadan incele, bulduğunu paylaş: neden, step ve iz.',
      content: `
        <p>Bu sitenin tek bir kuralı var: <strong>Bir sonuç nasıl çıktığını gösteremiyorsa
        burada yeri yok.</strong> Bu bölümdeki üç komut bunun için.</p>

        <h2><code>neden</code>: bu öneri niye çıktı?</h2>
        <p>Terminal sana bir komut önerdiğinde <strong>neden</strong> önerdiğini sorabilirsin.
        Süslü bir açıklama gelmez, puanı nereden topladığını kalem kalem
        gösterir.</p>
        <pre><code>neden hepl</code></pre>
        ${shot('terminal-neden', 'neden komutunun çıktısı', 'Alttaki puanları toplayınca üstteki puan çıkar. Çıkmıyorsa bir hata var demektir.')}
        <p>Alttaki puanların toplamı üstteki puana <strong>eşit olmak zorunda</strong>.
        Yani gördüğün gerekçe sonradan uydurulmuş değil, karar gerçekten böyle verildi.</p>

        <h2><code>step</code>: komutu çalıştırmadan incele</h2>
        <p><code>step</code> komutu <strong>çalıştırmaz</strong>, kararın nasıl verildiğini
        gösterir. Örneğin bir yazım hatasını düzeltirken hangi harfleri karşılaştırdığını bir
        tabloda gösterir, seçtiği yolu da işaretler.</p>
        <pre><code>step cd hepl
step suggest hepl</code></pre>
        <p>Terminalin <em>yapmadığı</em> şeyi de görürsün. İki kelimenin uzunluğu çok farklıysa hiç
        karşılaştırmaz ve <code>ATLANDI</code> yazar. Bu kısayolu gizlemek yerine göstermek
        daha öğretici.</p>
        <p><code>step</code> hiçbir şeyi değiştirmez. Çalıştırdıktan sonra site
        nasılsa öyle kalır.</p>

        <h2><code>iz</code>: bulduğunu paylaş</h2>
        <p>Kazdığın bir parçayı ya da bir arama sonucunu başkasına gönderebilirsin. Adres
        çubuğunda <code>#iz=</code> ile başlayan kısa bir bağlantı oluşur.</p>
        ${shot('terminal-iz', 'iz komutunun çıktısı', 'Bağlantı, altı haneli kontrol kodu ve küçük resmi.')}
        <p>Bu bağlantının güzel yanı, <strong>içinde sonucun kendisi yok.</strong> Yalnızca neye
        bakıldığını taşıyor, sonuç karşı tarafın cihazında yeniden hesaplanıyor. Sunucuda
        hiçbir şey saklanmıyor, bağlantı da 10-20 karakter.</p>
        <p>Her bağlantıda bir <strong>kontrol kodu</strong> var. Bağlantı eksik kopyalandıysa ya da
        bozulduysa sana yanlış bir şey göstermez, bozuk olduğunu söyler.</p>
        <p>Tarayıcının <strong>geri tuşu</strong> da artık terminalde çalışıyor.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-uyelik',
      slug: 'kullanim-kilavuzu-uyelik',
      title: 'Kullanım Kılavuzu 4 — Üye olunca neler açılır?',
      date: '2026-08-29',
      summary: 'Giriş yapınca neler değişir: şişe mesajı, günün kartı, ortak rüya, gezgin kartı, kart hediyesi ve silinmeyen sohbet.',
      content: `
        <p>Convivium'da <strong>nasıl çalıştığını gösteren hiçbir şey için giriş yapman gerekmez.</strong>
        Kazı, yazılarda arama, önerilerin nedeni, sergiler, hepsi üye olmadan da açık.</p>
        <p>Giriş yapınca iki şey değişir: <strong>yaptıkların kaydedilir</strong> (telefonda bıraktığın
        yerden bilgisayarda devam edersin) ve <strong>başka gezginlerle konuşabilirsin</strong>.</p>

        <h2>Şişe mesajı</h2>
        <p>Gelecekteki birine ya da hiç tanımadığın bir gezgine mesaj bırakmanın yolu.</p>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>bottle throw &lt;mesaj&gt;</code></td><td>Denize bir şişe bırakır (24 saatte en fazla 3)</td></tr>
            <tr><td><code>bottle catch</code></td><td>Başkasının bıraktığı rastgele bir şişeyi alır</td></tr>
            <tr><td><code>bottle list</code></td><td>Bıraktığın ve bulduğun şişeleri gösterir</td></tr>
          </tbody>
        </table>
        <p>Yalnızca kendi bıraktığın ve bulduğun şişeleri okuyabilirsin.</p>

        <h2>Günün kartı ve ortak rüya</h2>
        <p><code>card</code> günün kartını gösterir, <code>collect</code> onu koleksiyonuna
        ekler (günde bir kez). <code>frekans</code> o gün kaç kişinin kart topladığını
        söyler. Sayı yeterince artarsa herkes ek bir ödül kazanır.</p>
        <p><code>dream</code> sitenin "dün gece gördüğü" rüyayı okur. Rüya, bir önceki gün sitede
        nelerin kaç kez yapıldığından çıkar. Kimin yaptığı yazmaz,
        yalnızca sayılara bakılır.</p>

        <h2>Gezgin kartı ve kart hediyesi</h2>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>finger on</code></td><td>Kartını herkese gösterir (sen açana kadar KAPALI)</td></tr>
            <tr><td><code>finger @handle</code></td><td>Başka bir gezginin kartını gösterir</td></tr>
            <tr><td><code>gift card:YYYY-MM-DD @handle</code></td><td>Arkadaşına bir kartını hediye eder</td></tr>
          </tbody>
        </table>
        <p>Kartını sen açmadıkça <strong>kimse göremez</strong>, listede de çıkmazsın. Kart hediyesi
        yalnızca birbirini ekleyen arkadaşlar arasında yapılır. Verdiğin kart sende kalmaz.</p>

        <h2>Sohbet ve arkadaşlık</h2>
        <p><code>chat</code> sohbeti açar: herkesin yazdığı canlı sohbet, silinmeyen özel mesajlar, arkadaşların ve
        gruplar. <code>say &lt;mesaj&gt;</code> herkese açık sohbete yazar. <code>who</code> o an sitede
        kaç gezgin olduğunu gösterir, kim oldukları yazmaz.</p>
        <p>Özel mesaj yalnızca birbirini engellememiş arkadaşlar arasında açılır. Birini engellersen
        arkadaşlığınız da konuşmanız da biter.</p>

        <h2>Biriktirdiklerin</h2>
        <p><code>shards</code> kaç shard'ın olduğunu gösterir, giriş yaptıysan her cihazda aynı kalır.
        <code>shop</code> görünüm satın alabildiğin yer, <code>cards</code> kart koleksiyonun,
        <code>wrapped</code> da sitede neler yaptığının özeti.</p>
      `
    },

    // ------------------------------------------------------------------
    {
      id: 'kilavuz-ileri',
      slug: 'kullanim-kilavuzu-ileri',
      title: 'Kullanım Kılavuzu 5 — Odalar, ağ bulmacası ve terminal',
      date: '2026-08-29',
      summary: 'Terminaldeki odalar, /home\'daki dosyaların, /net ağ bulmacası ve terminalin diğer özellikleri.',
      content: `
        <h2>Terminalin odaları</h2>
        <p><code>cd</code> yazınca sayfalar arasında değil, terminalin kendi odaları arasında gezersin. En başta
        <code>ls</code> yazınca şunları görürsün:</p>
        <pre><code>/routes    home · map · archive · notes · open dossier
/lab       run logic · run signal · run ash · pipe · outrun
/notes     quote · note · ritual · manifest · clues
/system    whoami · uptime · version · memory · ps
/vault     kilitli, açman gerekiyor
/home      SENİN dosyaların</code></pre>
        <p>Bu listede görünmeyen odalar da var. <code>/core</code> ve <code>/atlas</code>
        kilitli. <code>/ruins</code> ve <code>/net</code> listede yazmaz ama
        <code>cd ruins</code> ve <code>cd net</code> yazınca açılır.</p>
        <p>Odalarda sırayla şunları yaparsın: <code>look</code> &rarr; <code>examine &lt;nesne&gt;</code>
        &rarr; <code>take &lt;nesne&gt;</code> &rarr; <code>inventory</code> &rarr;
        <code>use &lt;nesne&gt; on &lt;hedef&gt;</code> &rarr; <code>unlock &lt;oda&gt;</code>.</p>

        <h2><code>/home</code>: kendi dosyaların</h2>
        <p>En fazla 24 dosya açabilirsin. Dosya adı 32, içindeki yazı 4000 karakteri geçemez. Hepsi
        tarayıcında saklanır.</p>
        <pre><code>touch notlar.txt
echo "bir şey" &gt; notlar.txt
echo "ekleme" &gt;&gt; notlar.txt
cat notlar.txt
rm notlar.txt</code></pre>

        <h2><code>/net</code>: ağ bulmacası</h2>
        <p><code>cd net</code> yazıp girersin. Çevredeki cihazları tarar, şifreli olanların şifresini
        ipuçlarından bulur, uykudakileri uyandırırsın.</p>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>nmap</code></td><td>Çevredeki cihazları gösterir</td></tr>
            <tr><td><code>connect &lt;ip&gt;</code></td><td>Cihaza bağlanır</td></tr>
            <tr><td><code>pass &lt;şifre&gt;</code></td><td>Bulduğun şifreyi dener</td></tr>
            <tr><td><code>hint</code></td><td>Cihazın ipucunu verir</td></tr>
            <tr><td><code>wake &lt;mac&gt;</code></td><td>Uykudaki cihazı uyandırır</td></tr>
            <tr><td><code>download &lt;dosya&gt;</code></td><td>Kasadaki ödülü indirir</td></tr>
            <tr><td><code>disconnect</code></td><td>Cihazdan çıkarır</td></tr>
          </tbody>
        </table>
        <p>Bir cihaza bağlıyken <code>ls</code>, <code>cd</code> ve <code>cat</code> <strong>o cihazın</strong>
        dosyalarını gösterir, senin <code>/home</code>'undakileri değil.</p>
        <p>Hangi cihazların açık olduğu rastgele değil, saate göre hesaplanıyor. O yüzden her
        taramada farklı bir liste görebilirsin. Kasa ise hep kapalı başlar, yalnızca
        <code>wake</code> ile açılır.</p>

        <h2>Terminalin diğer özellikleri</h2>
        <p>Komutları birbirine bağlayabilir, çıktıyı dosyaya yazabilirsin. Hepsini görmek için <code>shell</code> yaz.</p>
        <pre><code>help | grep oyun          bir komutun çıktısını diğerine ver
fortune | cowsay

echo "not" &gt; dosya.txt    çıktıyı dosyaya yaz
echo "ek" &gt;&gt; dosya.txt    dosyanın sonuna ekle

export AD=değer           bir değeri adıyla sakla
echo $AD
env
unset AD

history                   yazdığın komutlar, numaralı
!42                       42 numaralı komutu yeniden çalıştır

alias ll look             kendi kısayolun
unalias ll</code></pre>
        <p>Kendi kısayolun sitenin takma adlarından biriyle aynı olursa <code>Enter</code>'a
        basınca <strong>seninki</strong> çalışır.</p>

        <h2>Klavye kısayolları</h2>
        <pre><code>?  ya da Ctrl+K  terminali aç
Esc              kapat
Tab              seçili öneriyi yaz
↑ / ↓            önceki komutların (öneri açıkken: öneri seç)

Terminal kapalıyken sayfa kısayolları:
D dossier · L logic · T signal · B ash · F flow · M map · N notes · A access</code></pre>

        <h2>Terminaldeki oyunlar</h2>
        <p><code>pipe</code> reaktörü soğuttuğun bir boru oyunu, <code>outrun</code> bir araba oyunu,
        <code>screen saver</code> da herkesin aynı anda gördüğü ekran koruyucu. Üçü de açıkken öneriler
        çıkmaz ki oyun tuşlarıyla karışmasın.</p>
      `
    },

    // --- Terminal, oyun, uygulama ve skor rehberleri (iki dilli) ---------
    {
      id: 'guide-terminal',
      slug: 'convivium-terminal-rehberi-terminal-guide',
      title: 'Convivium Terminal Rehberi / Terminal Guide',
      date: '2026-07-09',
      summary: 'Terminalden açabileceğin oyunlar, araçlar ve kılavuzlar. Türkçe ve İngilizce.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/terminal-guide.svg" alt="Convivium terminal kılavuzu" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Terminale komut yazarak sitede menüden daha hızlı gezersin.</figcaption>
        </figure>
        <h2>Türkçe: Terminal ne işe yarar?</h2>
        <p>Ana sayfadaki terminal yalnızca bir arama kutusu değil. Oyunları ve araçları açar, içinde gizli oyunlar var, kılavuzları da oradan okuyabilirsin. Kısa komutlar sayesinde sitede neyin nerede olduğunu ezberlemen gerekmez.</p>
        <p><code>help</code> yazınca neler yapabileceğini görürsün, <code>guide</code> kısa bir kılavuz verir, <code>how to play</code> oyunların nasıl oynandığını özetler. Uzun hâllerini okumak için <code>read guide</code> ya da <code>read game guide</code> yaz. Nereye gideceğini biliyorsan <code>run logic</code>, <code>open oracle</code>, <code>dart</code>, <code>barista</code> gibi komutlar seni doğrudan o sayfaya götürür.</p>
        <div class="guide-grid">
          <section class="guide-card">
            <h3>Oku ve gez</h3>
            <p><code>open dossier</code>, <code>notes</code>, <code>archive</code>, <code>map</code></p>
          </section>
          <section class="guide-card">
            <h3>Oyunlar</h3>
            <p><code>run logic</code>, <code>run signal</code>, <code>run ash</code>, <code>run serpent</code>, <code>pipe</code>, <code>outrun</code></p>
          </section>
          <section class="guide-card">
            <h3>Araçlar</h3>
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
      summary: 'Convivium\'daki oyunlarda ne yapıyorsun, hangi tuşlara basıyorsun, nereden başlamalı?',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/games-guide.svg" alt="Convivium oyunları" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Mantık soruları, aksiyon, yılan ve terminal görevleri tek sayfada.</figcaption>
        </figure>
        <h2>Türkçe: Oyunlar</h2>
        <p>Convivium'daki oyunlar kısa. Önce nasıl oynandığına bak, sonra hızlan, sonra puanını kaydet. Terminalde <code>how to play</code>, <code>game guide</code> ya da doğrudan oyunun komutunu yazarak başlayabilirsin.</p>
        <table class="command-table">
          <thead><tr><th>Oyun</th><th>Komut</th><th>Ne yapıyorsun?</th><th>Tuşlar</th></tr></thead>
          <tbody>
            <tr><td>Cyberpunk Logic</td><td><code>run logic</code></td><td>Kısa mantık sorularını süre dolmadan çözüyorsun.</td><td>Cevabın üstüne tıkla. Hızlı ve doğru cevap daha çok puan getirir.</td></tr>
            <tr><td>Üç Güneş Sinyali</td><td><code>run signal</code></td><td>Uzaydan gelen bir sinyali terminal komutlarıyla çözüyorsun.</td><td>Ekranda yazan komutları izle.</td></tr>
            <tr><td>Kül Hattı</td><td><code>run ash</code></td><td>Yıkık bir yolda ilerliyor, hurda topluyor, düşmanları indiriyorsun.</td><td>WASD/Ok hareket, J saldır, K/E kaldır ve fırlat, L silahı şarj et.</td></tr>
            <tr><td>Kül Hattı II</td><td><code>ash2</code></td><td>Önce uzay istasyonunda yürüyorsun, sonra gemine binip savaşıyorsun.</td><td>WASD/Ok hareket, J ateş ya da yumruk, K bomba ya da kaldırıp fırlat, Boşluk atıl.</td></tr>
            <tr><td>Neon River</td><td><code>run flow</code></td><td>Neon bir nehirde uçuyor, yakıtını bitirmeden engellerden kaçıyorsun.</td><td>Klavye ya da dokunmatik. Yakıtına ve önüne çıkanlara dikkat et.</td></tr>
            <tr><td>Neon Serpent</td><td><code>run serpent</code></td><td>Yılanı büyütüyor, duvara ve kuyruğuna çarpmamaya çalışıyorsun.</td><td>Ok/WASD ile yön değiştir. Acele dönme.</td></tr>
            <tr><td>Universe-2</td><td><code>universe</code></td><td>Neon River'dan sonra gelen filoyu vuruyorsun.</td><td>WASD/Ok hareket, Boşluk ateş, X bomba, F fırlatma.</td></tr>
          </tbody>
        </table>
        <h3>Nereden başlasam?</h3>
        <ol>
          <li>Hangi oyunu seçeceğine karar vermek için <code>game guide</code> yaz.</li>
          <li>Elin hızlıysa <code>run ash</code> ya da <code>run serpent</code>.</li>
          <li>Kafanı çalıştırmak istiyorsan <code>run logic</code> ya da <code>run signal</code>.</li>
          <li>Puanını kaydetmek istersen oyun bitince çıkan giriş bağlantısına dokun.</li>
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
      title: 'Araçlar: Apps Guide / Kullanım Kılavuzu',
      date: '2026-07-09',
      summary: 'Oracle, Barista, Bartender, Realists Bar, Paradox Terminal ve Ekol Aynası ne işe yarar? Türkçe ve İngilizce.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/apps-guide.svg" alt="Convivium araçları" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Oracle, kahve, kokteyl ve Ekol Aynası bir arada.</figcaption>
        </figure>
        <h2>Türkçe: Bu araçlar ne işe yarar?</h2>
        <p>Biri kararsız kaldığında ne istediğini görmene yardım eder, biri ruh haline göre içecek seçer, biri hangi düşünceye yakın olduğunu gösterir. Terminale adını yazman yeter.</p>
        <table class="command-table">
          <thead><tr><th>Araç</th><th>Komut</th><th>Ne yapıyor?</th></tr></thead>
          <tbody>
            <tr><td>The Oracle</td><td><code>open oracle</code></td><td>Konu seçip kısa sorulara cevap veriyorsun, o da kararınla ilgili ne düşündüğünü söylüyor.</td></tr>
            <tr><td>Cyber Barista</td><td><code>barista</code></td><td>Ruh haline ve ihtiyacına göre kahve öneriyor.</td></tr>
            <tr><td>Bartender</td><td><code>bartender</code></td><td>Canının çektiğine göre kokteyl öneriyor.</td></tr>
            <tr><td>The Realists Bar</td><td><code>realists bar</code></td><td>Senin seçtiğin özelliklere göre içki öneriyor, lafı uzatmıyor.</td></tr>
            <tr><td>Paradox Terminal</td><td><code>paradox</code></td><td>Kısa paradokslar okuyorsun, biraz kafa yoruyorsun.</td></tr>
            <tr><td>Ekol Aynası</td><td><code>ekol</code></td><td>Gündelik sahnelere verdiğin cevaplara bakıp hangi düşünce ekolüne yakın olduğunu söylüyor.</td></tr>
            <tr><td>Bugy Studio</td><td><code>bugy studio</code></td><td>Sitede dolaşan Bugy'leri deneyip değiştirebildiğin atölye.</td></tr>
          </tbody>
        </table>
        <h3>Daha iyi sonuç almak için</h3>
        <p>Oracle'a ya da Ekol Aynası'na girmeden önce aklında belli bir karar ya da soru olsun, cevaplar daha çok işine yarar. Barista ile Bartender'da ise tarif arama, o an nasıl hissettiğini söyle.</p>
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
      summary: 'Terminalin içinde gizli iki oyun var. Nasıl açılır, nasıl oynanır?',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/terminal-games-guide.svg" alt="Pipe ve Out Run terminal oyunları" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Bu oyunlar yeni sayfa açmaz, terminalin içinde oynanır.</figcaption>
        </figure>
        <h2>Türkçe: Terminal içindeki oyunlar</h2>
        <p>Bazı oyunlar yeni sayfa açmaz, terminalin içinde oynanır. Bilgisayarındaki dosyalara ulaşamazlar.</p>
        <div class="guide-grid">
          <section class="guide-card">
            <h3>Pipe-90i</h3>
            <p><code>pipe</code> ya da <code>pipe new</code> ile başlar. Boruları yerleştirip soğutma suyunu reaktörün çekirdeğine ulaştırman gerekiyor.</p>
            <p>Komutları: <code>pipe rotate</code>, <code>pipe place</code>, <code>pipe flow</code>, <code>pipe quit</code>.</p>
          </section>
          <section class="guide-card">
            <h3>Out Run 86</h3>
            <p><code>outrun</code> ile başlar. Harflerle çizilmiş bir yolda araba sürüyorsun, yoldan çıkmadan hızını ayarlaman gerekiyor.</p>
            <p>Tuşları görmek için <code>outrun help</code>, çıkmak için <code>outrun quit</code> yaz.</p>
          </section>
        </div>
        <h3>Nasıl oynasam?</h3>
        <p>Pipe-90i'de önce suyun nereden çıkıp nereye varacağına bak, boruyu rastgele koyma. Out Run 86'da gözün yolda olsun. Hız iyidir ama geç kalırsan pahalıya patlar.</p>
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
      title: 'Puanlar, Giriş ve Panelin / Score and Session Guide',
      date: '2026-07-09',
      summary: 'Dart skor tablosu, oyun puanları, giriş ve panelin. Türkçe ve İngilizce.',
      content: `
        <figure class="article-image">
          <img class="responsive" src="/assets/img/guides/score-guide.svg" alt="Puanlar ve panel" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Oyun puanların, dart maçların ve ziyaretlerin panelinde bir arada durur.</figcaption>
        </figure>
        <h2>Türkçe: Puanların nerede duruyor?</h2>
        <p>Giriş yaparsan oyun puanların ve dart maçların hesabına kaydedilir, başka cihazda da görürsün. Giriş yapmadan da siteyi gezebilir, oyun oynayabilirsin ama bazı şeyler kaydedilmez.</p>
        <table class="command-table">
          <thead><tr><th>Bölüm</th><th>Komut</th><th>Ne var?</th></tr></thead>
          <tbody>
            <tr><td>Dart Skorbord</td><td><code>dart</code></td><td>501, Around the Clock ve Cricket. Skoru elle, tuşlarla ya da tahtadan girersin. Bilgisayara karşı ya da internetten biriyle de oynarsın.</td></tr>
            <tr><td>Panelin</td><td><code>dashboard</code></td><td>Kaydedilen puanların, ziyaretlerin ve kullanıcı bilgilerin.</td></tr>
            <tr><td>Giriş</td><td><code>access</code></td><td>Kaydetmek için gereken giriş sayfasını açar.</td></tr>
            <tr><td>Komut geçmişi</td><td><code>history</code></td><td>Terminale son yazdığın komutları gösterir. Hesabınla ilgisi yok.</td></tr>
          </tbody>
        </table>
        <h3>Dart skor tablosu nasıl kullanılır?</h3>
        <ol>
          <li>Modunu seç: 501, Around the Clock ya da Cricket.</li>
          <li>Kiminle oynayacağını seç. İstersen bilgisayara karşı oyna.</li>
          <li>Vurduğun yeri tahtadan seç ya da skoru tuşlarla gir.</li>
          <li>Yanlış girdiysen <strong>Geri Al</strong>'a bas.</li>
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
