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
        <p>Convivium'un ana yuzeyi bir menu degil, bir <strong>komut satiri</strong>. Bu kilavuz onu
        sifirdan anlatir. Hicbir sey ezberlemen gerekmiyor; ilk bes komut yeterli.</p>

        <h2>Terminali acmak</h2>
        <p>Ana sayfadaki yesil <code>TERMINALI AC</code> dugmesi. Alternatifler: sag alttaki
        <code>CMD</code> dugmesi, ya da klavyeden <code>?</code> veya <code>Ctrl+K</code>.</p>
        <p><strong>Sik dusulen tuzak:</strong> acilinca once bir acilis dizisi akar. Komutlar
        <code>OK: terminal ready</code> satiri gorunene kadar islenmez. Kapatmak icin
        <code>Esc</code> ya da <code>exit</code>.</p>

        <h2>Kayboldugunda: bu bes komut yeter</h2>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>help</code></td><td>Kisa pusula: niyet gruplari, nerede oldugun, siradaki hedef</td></tr>
            <tr><td><code>help all</code></td><td>Butun komutlarin tam listesi, canli kayittan uretilir</td></tr>
            <tr><td><code>man &lt;komut&gt;</code></td><td>Tek bir komutun kilavuzu</td></tr>
            <tr><td><code>look</code></td><td>Bulundugun odayi tasvir eder</td></tr>
            <tr><td><code>journal</code></td><td>Gorev kutugu: ilerleme ve siradaki hedef</td></tr>
          </tbody>
        </table>
        <p><code>find &lt;kelime&gt;</code> komut ve rota arasinda arar.</p>
        ${shot('terminal-help', 'Terminalde help komutunun ciktisi', '<code>help</code> alti niyet grubunu, bulundugun odayi ve siradaki hedefi tek ekranda verir.')}

        <h2>Terminal nasil dusunur</h2>
        <p>Bunu bilmek yuzlerce komutu ezberlemekten daha cok ise yarar.</p>
        <h3>Kanonik komut ve alias</h3>
        <p>Her komutun bir asil adi, bazen de duzinelerce takma adi var. <code>harita</code>
        yazarsan calisir, ama oneride sana <code>map</code> gosterilir — kanonik olan odur.
        Boylece zamanla asil adlari ogrenirsin.</p>
        <h3>Oneriler</h3>
        <p>Yazarken en fazla uc oneri cikar ve su kurallara uyar:</p>
        <ul>
          <li>Yazarken yazdigin sey <strong>kendiliginden degismez</strong>.</li>
          <li><code>Tab</code> aktif oneriyi satira alir.</li>
          <li>Fare veya dokunmatik secim yalnizca doldurur; calistirmaz.</li>
          <li>Ok tuslariyla <strong>acikca</strong> sectigin oneri <code>Enter</code> ile calisir.</li>
          <li>Yazim hatasinda ilk <code>Enter</code> yalnizca duzeltir, ikinci <code>Enter</code> calistirir.</li>
        </ul>
        <p>Bu kurallar kazayla yanlis komut calistirmani engellemek icin var.</p>

        <h2>Sonraki adim</h2>
        <p>Kilavuzun ikinci bolumu sitenin kendi gecmisini kazmayi ve arsivde aramayi anlatir.
        Terminalde <code>open dossier</code> yazip <em>Kullanim Kilavuzu</em> klasorune bakabilirsin.</p>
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
        <p>Convivium eskiden uydurma kalintilar tasiyordu. Artik gercek bir katman var:
        deponun kendi gecmisi. Bu bolum onu kazan komutlari anlatir.</p>

        <h2><code>kaz</code> — bir tabaka cikar</h2>
        <p>Sitenin git gecmisinden gercek bir parca cikarir: tarih, commit, dosya ve o gun
        degisen kod. Uydurma degildir; her karotun altinda hangi commit'ten geldigi yazar.</p>
        <table class="command-table">
          <thead><tr><th>Kullanim</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>kaz</code></td><td>Gunun karotu — herkes ayni gun ayni tabakayi kazar</td></tr>
            <tr><td><code>kaz 42</code></td><td>42. derinlik (1 = en eski)</td></tr>
            <tr><td><code>kaz cdbbc3f</code></td><td>Belirli bir commit</td></tr>
          </tbody>
        </table>
        ${shot('terminal-kaz', 'kaz komutunun ciktisi', 'Kazilan her tabaka kaynagini soyler: <em>bu tabaka uydurulmadi</em>.')}

        <h2><code>tabaka</code> — eralar</h2>
        <p>Deponun gecmisi sekiz eraya ayrilir. Ayrim tarihe gore degil, <strong>neyle
        ugrasildigina</strong> gore yapilir: her commit'in dosyalari sekiz kategoriye dagilir ve
        bu dagilimin degistigi noktalar isaretlenir.</p>
        <p>Eralarin Turkce adlari var — Atolye Katmani, Oyun Katmani, Zemin Katmani gibi.
        Ad, o donemin ortalamadan en cok sapan kategorisinden uretilir.</p>
        ${shot('terminal-tabaka', 'tabaka komutunun ciktisi', 'Eralar zaman ekseninde degil, ugras ekseninde bulunur.')}

        <h2><code>damar</code> — birlikte degisen dosyalar</h2>
        <p>Iki dosya ayni commit'te sik degisiyorsa aralarinda bir damar vardir. Bu komut o
        kumeleri gosterir. Ortaya cikanlar bazen sitenin unuttugu seylerdir: <code>/tools/</code>
        klasorune tasinmadan onceki kok seviye donem, terk edilmis prototipler, silinmis
        denemeler.</p>

        <h2><code>taban</code> — zemin</h2>
        <p>Neredeyse her commit'te degisen dosyalar bir damar degildir; sitenin uzerinde durdugu
        zemindir. <code>taban</code> onlari ayri gosterir — cunku damar listesine karisirlarsa
        her seyi birbirine baglar ve yapiyi gorunmez kilarlar.</p>

        <h2><code>ara</code> — arsivi tara</h2>
        <p>Arsiv aramasi tamamen tarayicinda calisir: sunucu yok, ag istegi yok, ucak modunda
        bile calisir. Ama asil onemli olan bulunan sonuc degil, <strong>neden</strong> bulundugu.
        Her sonucun altinda hangi kelimenin ne kadar katki verdigi yazar.</p>
        ${shot('terminal-ara', 'ara komutunun ciktisi', 'Her sonucun altindaki <code>neden:</code> satiri skorun nereden geldigini soyler.')}
        <p><code>arsiv indeks</code> ile indeksin neyi kapsadigina bakabilirsin.</p>
        <p class="article-note"><strong>Not:</strong> <code>/net</code> bulmacasi arama
        indeksine bilerek dahil edilmemistir. Bir bulmacanin cevabi arama sonucunda cikmamali.</p>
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
        <p>Bu sitenin imzasi tek cumle: <strong>hicbir cikti, kendisini nasil urettigini
        gosteremiyorsa yayinlanmaz.</strong> Bu bolumdeki uc komut o cumlenin karsiligi.</p>

        <h2><code>neden</code> — oneri motorunun gerekcesi</h2>
        <p>Terminal sana bir komut onerdiginde, <strong>neden</strong> onerdigini sorabilirsin.
        Cevap suslenmis bir aciklama degil; motorun skoru hangi etkenlerden topladiginin
        dokumudur.</p>
        <pre><code>neden hepl</code></pre>
        ${shot('terminal-neden', 'neden komutunun ciktisi', 'Alttaki katkilarin toplami ustteki skora esittir; esit degilse bu bir hatadir.')}
        <p>Buradaki kural onemli: alt satirlardaki katkilarin toplami, ustteki toplam skora
        <strong>esit olmak zorunda</strong>. Yani gosterilen gerekce, gercekten uygulanan karardir.</p>

        <h2><code>step</code> — komutu calistirmadan incele</h2>
        <p><code>step</code> bir komutu <strong>calistirmaz</strong>; kararin nasil verildigini
        gosterir. Ornegin yazim hatasi duzeltmesinin arkasindaki dinamik programlama matrisini
        cizer ve hangi yolun izlendigini isaretler.</p>
        <pre><code>step cd hepl
step suggest hepl</code></pre>
        <p>Makinenin <em>yapmadigi</em> sey de gorunur: uzunluk farki cok buyukse hic hesaplamaz
        ve bunu <code>BUDANDI</code> diye soyler. Kisayolu gizlemek yerine gostermek daha
        ogretici.</p>
        <p><code>step</code> hicbir sey degistirmez: calistirdiktan sonra sitede tek bir durum
        bile degismemis olur.</p>

        <h2><code>iz</code> — ciktiyi paylas</h2>
        <p>Kazdigin bir tabakayi ya da bir arama sonucunu baskasina gonderebilirsin. Adres
        cubugunda <code>#iz=</code> ile baslayan kisa bir adres olusur.</p>
        ${shot('terminal-iz', 'iz komutunun ciktisi', 'Adres, alti haneli muhur ve gorsel parmak izi.')}
        <p>Bu adresin ilginc yani: <strong>icerik tasimaz.</strong> Yalnizca "hangi tur, hangi
        girdi" bilgisini tasir ve cikti karsi tarafin cihazinda yeniden hesaplanir. Sunucuda
        hicbir sey saklanmaz, link 10-20 karakterdir.</p>
        <p>Her adres bir <strong>muhur</strong> tasir. Link eksik kopyalanmis ya da bozulmussa
        sessizce yanlis bir sey acmak yerine acikca reddedilir.</p>
        <p>Ayrica tarayicinin <strong>geri tusu</strong> artik terminalde de calisir.</p>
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
        <p>Convivium'da <strong>dusunmeyi gosteren hicbir sey giris istemez.</strong> Kazi,
        arsiv aramasi, gerekce dokumu, sergiler — hepsi girissiz calisir.</p>
        <p>Giris yalnizca iki sey acar: <strong>kaliciligi</strong> (ilerlemen cihazlar arasinda
        tasinsin) ve <strong>sosyal katmani</strong> (baska gezginlerle etkilesim).</p>

        <h2>Sise mesaji</h2>
        <p>Gelecege ya da bilinmeyen bir gezgine mesaj birakma yolu.</p>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>bottle throw &lt;mesaj&gt;</code></td><td>Sise atar (24 saatte en fazla 3)</td></tr>
            <tr><td><code>bottle catch</code></td><td>Baskasinin attigi rastgele bir siseyi yakalar</td></tr>
            <tr><td><code>bottle list</code></td><td>Kendi sattigin ve yakaladigin siseler</td></tr>
          </tbody>
        </table>
        <p>Yalnizca kendi gonderdigin ve yakaladigin siseleri okuyabilirsin.</p>

        <h2>Kolektif ritual ve ortak ruya</h2>
        <p><code>card</code> gunun sinyal kartini gosterir, <code>collect</code> onu koleksiyona
        ekler (gunde bir). <code>frekans</code> o gun site genelinde kac kisinin kart topladigini
        soyler — esik asilirsa herkese ortak bir bonus duser.</p>
        <p><code>dream</code> sitenin "dun gece gordugu" ortak ruyayi okur. Ruya, onceki gunun
        kimliksiz toplam sayilarindan deterministik olarak dokulur: kimin ne yaptigi degil,
        yalnizca kac kez oldugu.</p>

        <h2>Gezgin karti ve hediye</h2>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>finger on</code></td><td>Kendi kartini gorunur yapar (varsayilan KAPALI)</td></tr>
            <tr><td><code>finger @handle</code></td><td>Baska bir gezginin kamusal karti</td></tr>
            <tr><td><code>gift card:YYYY-MM-DD @handle</code></td><td>Arkadasina kart hediye eder</td></tr>
          </tbody>
        </table>
        <p>Gorunurluk <strong>opt-in</strong>: acmayan kimse listede cikmaz. Kart hediyesi
        yalnizca karsilikli arkadaslar arasinda calisir ve kart gonderenden silinir.</p>

        <h2>Sohbet ve arkadaslik</h2>
        <p><code>chat</code> guverteyi acar: canli ortak akis, kalici ozel mesaj, arkadaslik ve
        gruplar. <code>say &lt;mesaj&gt;</code> acik kanala yazar. <code>who</code> o an sitede
        gezen anonim sinyalleri listeler.</p>
        <p>Ozel mesaj yalnizca engellenmemis arkadaslar arasinda acilir; engelleme arkadasligi
        ve ortak konusmayi birlikte kaldirir.</p>

        <h2>Ilerleme ve rapor</h2>
        <p><code>shards</code> bakiyeni gosterir; giris yapinca bakiye cihazlar arasinda tasinir.
        <code>shop</code> kozmetikleri, <code>cards</code> koleksiyonu, <code>wrapped</code> ise
        kisisel iz raporunu verir.</p>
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
        <h2>Sanal dunya</h2>
        <p><code>cd</code> ile gezdigin sey sayfa degil, terminalin kendi dunyasi. Kokte
        <code>ls</code> yapinca gorunenler:</p>
        <pre><code>/routes    home · map · archive · notes · open dossier
/lab       run logic · run signal · run ash · pipe · outrun
/notes     quote · note · ritual · manifest · clues
/system    whoami · uptime · version · memory · ps
/vault     muhurlu — acman gerekiyor
/home      SENIN dosyalarin</code></pre>
        <p>Kok listede gorunmeyen odalar da var: <code>/core</code> ve <code>/atlas</code>
        muhurlu, <code>/ruins</code> ve <code>/net</code> ise calisma aninda baglanir.
        <code>cd ruins</code> ve <code>cd net</code> calisir.</p>
        <p>Odalarda su dongu isler: <code>look</code> &rarr; <code>examine &lt;nesne&gt;</code>
        &rarr; <code>take &lt;nesne&gt;</code> &rarr; <code>inventory</code> &rarr;
        <code>use &lt;nesne&gt; on &lt;hedef&gt;</code> &rarr; <code>unlock &lt;esik&gt;</code>.</p>

        <h2><code>/home</code> — gercek bir dosya sistemi</h2>
        <p>En fazla 24 dosya, dosya adi 32 karakter, icerik 4000 karakter. Hepsi tarayicinda
        saklanir.</p>
        <pre><code>touch notlar.txt
echo "bir sey" &gt; notlar.txt
echo "ekleme" &gt;&gt; notlar.txt
cat notlar.txt
rm notlar.txt</code></pre>

        <h2><code>/net</code> — ag kesif bulmacasi</h2>
        <p><code>cd net</code> ile girilir. Cevredeki cihazlari tarar, sifreli olanlari
        ipuclariyla acar, uykudakileri uyandirirsin.</p>
        <table class="command-table">
          <thead><tr><th>Komut</th><th>Ne yapar</th></tr></thead>
          <tbody>
            <tr><td><code>nmap</code></td><td>Cevredeki cihazlari tarar</td></tr>
            <tr><td><code>connect &lt;ip&gt;</code></td><td>Cihaza baglanir</td></tr>
            <tr><td><code>pass &lt;deneme&gt;</code></td><td>Sifre dener</td></tr>
            <tr><td><code>hint</code></td><td>O dugumun ipucu</td></tr>
            <tr><td><code>wake &lt;mac&gt;</code></td><td>Kapali cihazi uyandirir</td></tr>
            <tr><td><code>download &lt;dosya&gt;</code></td><td>Kasadaki odulu indirir</td></tr>
            <tr><td><code>disconnect</code></td><td>Cihazdan cikar</td></tr>
          </tbody>
        </table>
        <p>Bagliyken <code>ls</code>, <code>cd</code> ve <code>cat</code> <strong>cihazin</strong>
        dosyalarini gosterir, senin <code>/home</code>'unu degil.</p>
        <p>Cihazlarin acik olmasi rastgele degil: zaman penceresine gore hesaplanir. Yani her
        tarama farkli gorunur ama adildir; kasa her zaman kapali baslar ve yalniz
        <code>wake</code> ile acilir.</p>

        <h2>Kabuk ozellikleri</h2>
        <p>Bu gercek bir kabuk. <code>shell</code> kilavuzu verir.</p>
        <pre><code>help | grep oyun          boru hatti
fortune | cowsay

echo "not" &gt; dosya.txt    yonlendirme
echo "ek" &gt;&gt; dosya.txt

export AD=deger           degisken
echo $AD
env
unset AD

history                   numarali gecmis
!42                       42 numarali komutu tekrar calistir

alias ll look             kisisel kisayol
unalias ll</code></pre>
        <p>Tanimladigin kisisel alias, sitenin kendi takma adlariyla cakissa bile
        <code>Enter</code>'da <strong>seninki</strong> once calisir.</p>

        <h2>Klavye kisayollari</h2>
        <pre><code>?  veya Ctrl+K   komut kabugunu ac
Esc              kapat
Tab              aktif oneriyi tamamla
↑ / ↓            komut gecmisi (oneri acikken: oneri sec)

Terminal kapaliyken sayfa kisayollari:
D dossier · L logic · T signal · B ash · F flow · M map · N notes · A access</code></pre>

        <h2>Terminal ici oyunlar</h2>
        <p><code>pipe</code> reaktor sogutma, <code>outrun</code> surus oyunu,
        <code>screen saver</code> ortak ekran koruyucu. Bu ucu acikken oneri listesi devre
        disi kalir ki oyun kontrolleriyle karismasin.</p>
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
          <figcaption>Terminal, Convivium icinde menuden daha hizli bir rota katmani gibi calisir.</figcaption>
        </figure>
        <h2>Turkce: Terminali nasil okumali?</h2>
        <p>Convivium ana sayfasindaki komut satiri yalnizca arama kutusu degildir. Oyunlari acar, uygulamalara gecis verir, gizli terminal oyuncaklarini baslatir ve okuma odasindaki rehberleri dogrudan cagirir. Kisa komutlar, sayfanin genel haritasini ezberlemeden ilerlemek icindir.</p>
        <p>Baslamak icin <code>help</code> tum komutlari listeler, <code>guide</code> terminal icinde kisa rehber verir, <code>how to play</code> oyunlar icin hizli oynanis ozetini acar. Uzun okuma icin <code>read guide</code> veya <code>read game guide</code> kullanilir. Daha dogrudan gitmek istersen <code>run logic</code>, <code>open oracle</code>, <code>dart</code>, <code>barista</code> gibi rota komutlari sayfayi degistirir.</p>
        <div class="guide-grid">
          <section class="guide-card">
            <h3>Okuma ve kesif</h3>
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
            <tr><td><code>app guide</code></td><td>Tools guide</td><td>You want Oracle, Barista, Bartender or Ekol Aynasi explained.</td></tr>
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
          <img class="responsive" src="/assets/img/guides/games-guide.svg" alt="Convivium oyun rehberi gorseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Oyun rehberi; mantik, aksiyon, yilan ritmi ve terminal operasyonlarini ayni haritada toplar.</figcaption>
        </figure>
        <h2>Turkce: Oyun rotalari</h2>
        <p>Convivium oyunlari kisa oturumlar icin tasarlandi: once mekanigi anla, sonra ritmi hizlandir, sonra skorunu kaydet. Terminalden <code>how to play</code>, <code>game guide</code> veya dogrudan oyun adini yazarak baslayabilirsin.</p>
        <table class="command-table">
          <thead><tr><th>Oyun</th><th>Komut</th><th>Amaç</th><th>Kontrol</th></tr></thead>
          <tbody>
            <tr><td>Cyberpunk Logic</td><td><code>run logic</code></td><td>Kisa mantik sorularinda dogru secimi bul.</td><td>Seceneklere tikla; hiz ve dogruluk puani belirler.</td></tr>
            <tr><td>Uc Gunes Sinyali</td><td><code>run signal</code></td><td>Terminal temali sureli operasyonu yonet.</td><td>Ekrandaki komut ve secenekleri takip et.</td></tr>
            <tr><td>Kul Hatti</td><td><code>run ash</code></td><td>Yandan akan aksiyonda hayatta kal, hurda topla, dusmanlari temizle.</td><td>WASD/Ok hareket, J saldiri, K/E kaldir-firlat, L sarj.</td></tr>
            <tr><td>Kul Hatti II</td><td><code>ash2</code> veya <code>run ash</code> sonrasinda rota</td><td>Yaya aksiyon ve gemi duellosunu ayni kosuda yonet.</td><td>WASD/Ok hareket, J ates/yumruk, K bomba/etkilesim, Bosluk dash.</td></tr>
            <tr><td>Neon River</td><td><code>run flow</code></td><td>Neon akintida yakit, ritim ve kacis hattini dengede tut.</td><td>Klavye veya dokunmatik kontrol; yakit ve engelleri izle.</td></tr>
            <tr><td>Neon Serpent</td><td><code>run serpent</code></td><td>Yilan ritmini buyut, carpismadan skor al.</td><td>Ok/WASD yon degistirme; acele donuslerden kacin.</td></tr>
            <tr><td>Universe-2</td><td><code>universe</code></td><td>Kurgu/deneyim hattinda sahne sahne ilerle.</td><td>Sayfa icindeki secimleri ve gecisleri takip et.</td></tr>
          </tbody>
        </table>
        <h3>Ilk deneme plani</h3>
        <ol>
          <li><code>game guide</code> ile hangi oyunu sececegine karar ver.</li>
          <li>Refleks oyunu istiyorsan <code>run ash</code> veya <code>run serpent</code> yaz.</li>
          <li>Dusunme oyunu istiyorsan <code>run logic</code> veya <code>run signal</code> yaz.</li>
          <li>Skor kaydi gerekiyorsa oyun sonunda dashboard veya skor paneli yonlendirmesini kullan.</li>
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
          <img class="responsive" src="/assets/img/guides/apps-guide.svg" alt="Convivium uygulama rehberi gorseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Oracle, kahve, kokteyl ve dusunce aynasi ayni ritual arac ailesinde durur.</figcaption>
        </figure>
        <h2>Turkce: Uygulamalar ne ise yarar?</h2>
        <p>Bu bolumdeki uygulamalar klasik fayda araci ile rituel arayuz arasinda durur. Kimi karar dilini sadeleştirir, kimi icecek secimini ruh haline baglar, kimi dusunce tarzini aynalar. Terminalden isimlerini yazarak acabilirsin.</p>
        <table class="command-table">
          <thead><tr><th>Uygulama</th><th>Komut</th><th>Kullanim</th></tr></thead>
          <tbody>
            <tr><td>The Oracle</td><td><code>open oracle</code></td><td>Konu sec, kisa sorulara cevap ver, cikan yorumu karar notu gibi oku.</td></tr>
            <tr><td>Cyber Barista</td><td><code>barista</code></td><td>Ruh hali ve ihtiyaca gore kahve onerisi al.</td></tr>
            <tr><td>Bartender</td><td><code>bartender</code></td><td>Kokteyl veya rituel icecek fikri sec.</td></tr>
            <tr><td>The Realists Bar</td><td><code>realists bar</code></td><td>Daha pragmatik, filtrelenebilir icecek onerileri gor.</td></tr>
            <tr><td>Paradox Terminal</td><td><code>paradox</code></td><td>Kisa paradokslar arasinda gezin, dusunce egzersizi yap.</td></tr>
            <tr><td>Ekol Aynasi</td><td><code>ekol</code></td><td>Senaryolara verdigin cevaplardan dusunce ekolu yakinligini oku.</td></tr>
            <tr><td>Bugy Studio</td><td><code>bugy studio</code></td><td>Bugy katmani ve gorsel oyuncaklarla deney yap.</td></tr>
          </tbody>
        </table>
        <h3>Daha iyi sonuc icin</h3>
        <p>Oracle ve Ekol Aynasi gibi araclarda uzun cevap aramak yerine net bir karar baglami dusun. Barista ve Bartender tarafinda ise secimi bir tariften cok bir ruh hali protokolu gibi kullan.</p>
        <h2>English: What the apps are for</h2>
        <p>The apps are small ritual tools. Some help you frame a decision, some recommend a drink, and some turn reflection into a structured interaction. Use direct terminal commands when you already know where you want to go.</p>
        <ul>
          <li><strong>Oracle:</strong> choose a theme, answer the prompts, read the output as a decision mirror.</li>
          <li><strong>Barista and Bartender:</strong> use them when you want a mood-based coffee or drink ritual.</li>
          <li><strong>The Realists Bar:</strong> use filters when you want a sharper, more practical drink shortlist.</li>
          <li><strong>Paradox Terminal:</strong> read one paradox at a time; it works best as a short thinking break.</li>
          <li><strong>Ekol Aynasi:</strong> answer scenario questions and compare the ranked schools as a map, not as a fixed label.</li>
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
          <img class="responsive" src="/assets/img/guides/terminal-games-guide.svg" alt="Pipe ve Out Run terminal oyunlari gorseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Terminal oyunlari yeni sayfa acmadan komut ciktisini oyun alanina cevirir.</figcaption>
        </figure>
        <h2>Turkce: Terminal icindeki oyunlar</h2>
        <p>Bazi oyunlar yeni sayfa acmaz; terminal cikti alanini oyun ekranina cevirir. Bu oyunlar public kabuk icinde kalir, yerel dosya sistemine veya gelistirici araclarina erisim vermez.</p>
        <div class="guide-grid">
          <section class="guide-card">
            <h3>Pipe-90i</h3>
            <p><code>pipe</code> veya <code>pipe new</code> ile baslar. Amaç, sogutma hattini reaktor cekirdegine ulasacak sekilde boru parcasi yerlestirmektir.</p>
            <p><code>pipe rotate</code>, <code>pipe place</code>, <code>pipe flow</code>, <code>pipe quit</code> komutlarini kullan.</p>
          </section>
          <section class="guide-card">
            <h3>Out Run 86</h3>
            <p><code>outrun</code> ile baslar. Terminalde sahte-3B yol ritmini takip eder, seridi korur ve hizini kontrol edersin.</p>
            <p><code>outrun help</code> oyun aktifken kontrol ozetini verir; <code>outrun quit</code> cikar.</p>
          </section>
        </div>
        <h3>Oynama taktigi</h3>
        <p>Pipe-90i'de once cikis ve hedef yonunu oku; parcayi rastgele yerlestirme. Out Run 86'da metin ekranini skor tablosu gibi degil, ritim cizgisi gibi oku: hiz iyi ama gec tepki pahali.</p>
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
          <img class="responsive" src="/assets/img/guides/score-guide.svg" alt="Skor ve dashboard rehberi gorseli" width="1200" height="630" loading="lazy" decoding="async">
          <figcaption>Skor katmani oyun, dart ve dashboard izlerini ayni oturum hafizasinda okur.</figcaption>
        </figure>
        <h2>Turkce: Skorlar nerede yasar?</h2>
        <p>Convivium'da skor ve oturum katmani iki amaca hizmet eder: oyunlardan kalan ilerlemeyi gorunur yapmak ve Dart Skorbord gibi araclarda mac akisini duzenlemek. Giris yapmadan da gezebilirsin; ancak bazi kayit ve cihazlar arasi tasima davranislari hesap gerektirebilir.</p>
        <table class="command-table">
          <thead><tr><th>Bolum</th><th>Komut</th><th>Not</th></tr></thead>
          <tbody>
            <tr><td>Dart Skorbord</td><td><code>dart</code></td><td>501, ATC ve Cricket modlari; manuel giris, butonlar, CPU ve oda akisi.</td></tr>
            <tr><td>Dashboard</td><td><code>dashboard</code></td><td>Kayitli skorlar, oturum izleri ve kullanici yuzeyi.</td></tr>
            <tr><td>Giris</td><td><code>access</code></td><td>Hesap gerektiren kayitlar icin auth ekranini acar.</td></tr>
            <tr><td>Komut gecmisi</td><td><code>history</code></td><td>Terminalde son komutlarini listeler; site hesabi degildir.</td></tr>
          </tbody>
        </table>
        <h3>Dart Skorbord hizli kullanim</h3>
        <ol>
          <li>Modu sec: 501, Around the Clock veya Cricket.</li>
          <li>Oyuncu/karsilasma ayarlarini yap; istersen CPU sec.</li>
          <li>Ok skorunu sayisal alandan veya segment butonlarindan gir.</li>
          <li>Yanlis giriste <strong>Geri Al</strong> ile son hamleyi duzelt.</li>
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
