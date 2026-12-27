(() => {
  'use strict';

  // GLOSSARY — terminalin sozlugu ve TEK kelime kaynagi.
  //
  // Bu dosya bir karar kaydidir: terminal kendi kelimelerini UYDURMAYI birakti.
  // Onceden "karot", "taban kaya", "elek", "zar", "muhur" gibi bize ozgu
  // terimler vardi; hicbiri disarida bir sey ifade etmiyordu. Yerlerine
  // git/unix/bilgisayar biliminin ZATEN kullandigi terimler kondu.
  //
  // Kural: bir kavramin gercek dunyada adi varsa, yeni ad uydurulmaz.
  // Yeni ad ancak gercekten yeni bir sey icin konur (OKKAM'in OKK-8 dili gibi).
  //
  // `whatis <terim>` ve `apropos <kelime>` bu tablodan beslenir; iki komut da
  // gercek unix komutlaridir ve burada ayni isi yaparlar.

  const root = window.ConviviumHome = window.ConviviumHome || {};

  const deepFreeze = (value) => {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  };

  // kaynak: terimin geldigi yer. Ziyaretci "bu bize mi ozgu?" diye sorabilmeli.
  const TERMS = {
    // --- git / surum kontrolu ---
    commit: {
      tr: 'projeye kaydedilmiş tek bir değişiklik',
      kaynak: 'git',
      uzun: 'Bir anın fotoğrafı gibi: kim, ne zaman, hangi dosyada neyi değiştirmiş.',
      bkz: ['log', 'diff', 'root commit']
    },
    'root commit': {
      tr: 'bir projenin ilk commit\'i, her şeyin başladığı yer',
      kaynak: 'git',
      uzun: 'Geçmişte gidebileceğin en eski nokta. Eskiden buna "taban kaya" diyorduk.',
      bkz: ['commit', 'log']
    },
    diff: {
      tr: 'iki hâl arasındaki fark',
      kaynak: 'git / unix',
      uzun: 'Ne eklendi, ne silindi? Sitede üretilen hiçbir şey diff\'ine bakılmadan yayına girmez.',
      bkz: ['commit', 'gate']
    },
    blame: {
      tr: 'bir satırın hangi commit\'ten geldiğini gösterir',
      kaynak: 'git',
      uzun: 'Kimseyi suçlamak için değil, bir satırın nereden geldiğini bulmak için.',
      bkz: ['log', 'commit']
    },

    // --- veri / arama ---
    index: {
      tr: 'içinde arama yapılabilen içerik listesi',
      kaynak: 'bilgi erişimi (information retrieval)',
      uzun: 'Sitenin bütün yazıları önceden taranıp buraya konuyor, arama bu yüzden internetsiz de çalışıyor.',
      bkz: ['search', 'BM25']
    },
    BM25: {
      tr: 'arama sonuçlarını sıralayan, çok kullanılan bir formül',
      kaynak: 'bilgi erişimi, 1994',
      uzun: 'Az geçen kelimelere daha çok, uzun metinlere daha az puan verir. Sitedeki arama gerçekten bunu kullanıyor.',
      bkz: ['index', 'search']
    },
    cluster: {
      tr: 'hep birlikte değişen dosyalar',
      kaynak: 'graf teorisi (community detection)',
      uzun: 'Louvain algoritmasıyla bulunuyor. Eskiden buna "damar" diyorduk.',
      bkz: ['log', 'commit']
    },
    epoch: {
      tr: 'projenin uğraştığı işin değiştiği dönem',
      kaynak: 'değişim noktası analizi (changepoint detection)',
      uzun: 'PELT algoritmasıyla BULUNUYOR, kimse elle yazmıyor. Eskiden buna "devir" diyorduk.',
      bkz: ['log', 'commit']
    },

    // --- hash / dogrulama ---
    checksum: {
      tr: 'bir şey bozulmuş mu, onu söyleyen kısa bir sayı',
      kaynak: 'bilgisayar bilimi',
      uzun: 'Sitede FNV-1a kullanılıyor. Şifreleme değil, amacı bir şeyi gizlemek değil doğrulamak. Eskiden buna "mühür" diyorduk.',
      bkz: ['digest', 'trace']
    },
    digest: {
      tr: 'bir içeriği temsil eden, hep aynı uzunlukta kısa bir özet',
      kaynak: 'hashing',
      uzun: 'Paylaşabileceğin bağlantıların (#iz=...) içinde bundan var.',
      bkz: ['checksum', 'trace']
    },
    trace: {
      tr: 'bir kararın baştan oynatılabilen kaydı',
      kaynak: 'yazılım / hata ayıklama',
      uzun: 'Yalnızca sonucu değil, o sonuca NASIL varıldığını da saklar.',
      bkz: ['digest', 'step']
    },

    // --- uretim / CI ---
    generator: {
      tr: 'aday üreten parça',
      kaynak: 'yazılım',
      uzun: 'Sitenin atölyesinde bütün kısa programları deneyen kısım. Eskiden buna "üreteç" diyorduk.',
      bkz: ['filter', 'gate', 'fuzz']
    },
    filter: {
      tr: 'adayları eleyen parça',
      kaynak: 'yazılım',
      uzun: 'Gerektiğinde hayır diyebilmeli. Hiçbir şeyi elemeyen bir filtre bozuktur. Eskiden buna "elek" diyorduk.',
      bkz: ['generator', 'gate']
    },
    gate: {
      tr: 'geçsin mi geçmesin mi, buna karar veren kontrol noktası',
      kaynak: 'CI/CD (sürekli entegrasyon)',
      uzun: 'Üretilen her şey siteye ancak buradan geçerek girer. Eskiden buna "zar" diyorduk.',
      bkz: ['filter', 'diff', 'CI']
    },
    CI: {
      tr: 'her değişiklikte kendiliğinden çalışan kontroller',
      kaynak: 'continuous integration',
      uzun: 'Sitede GitHub Actions kullanılıyor. Gece üretimi de orada çalışıyor.',
      bkz: ['gate', 'diff']
    },
    fuzz: {
      tr: 'bir sürü aday üretip eleyerek yeni bir şey bulma',
      kaynak: 'yazılım güvenliği / test',
      uzun: 'Normalde hata aramak için kullanılır, burada bulmaca üretmek için kullanılıyor.',
      bkz: ['generator', 'filter', 'gate']
    },
    artifact: {
      tr: 'bir üretimden çıkan dosya',
      kaynak: 'build sistemleri',
      uzun: 'Eskiden buna "kalıntı" diyorduk ama o kelime arkeoloji hikâyesinden geliyordu, teknik karşılığı bu.',
      bkz: ['gate', 'CI']
    },

    // --- algoritma ---
    MDL: {
      tr: 'en kısa açıklama kuralı: bir kuralı yazmak veriyi yazmaktan kısaysa o kural gerçektir',
      kaynak: 'Rissanen, 1978 (minimum description length)',
      uzun: 'Bit ile ölçülür. OKKAM bunu kullanıyor.',
      bkz: ['Levin', 'Kolmogorov']
    },
    Levin: {
      tr: 'bütün programları kısadan uzuna, hepsine adil süre vererek deneyen arama',
      kaynak: 'Leonid Levin, 1973',
      uzun: 'Kısa programlara daha çok adım tanır. Sitede gerçekten çalışıyor.',
      bkz: ['MDL', 'Kolmogorov']
    },
    Kolmogorov: {
      tr: 'bir şey ne kadar karmaşık? onu üreten en kısa program kadar',
      kaynak: 'Kolmogorov, 1963',
      uzun: 'Hesaplanamaz. Makine bu yüzden bir yerde durur ve durduğunu söyler.',
      bkz: ['MDL', 'Levin']
    },
    PELT: {
      tr: 'bir dizinin nerede değiştiğini bulan algoritma',
      kaynak: 'Killick ve ark., 2012',
      uzun: 'Projenin dönemlerini (epoch) BULUYOR, kimse elle yazmıyor.',
      bkz: ['epoch', 'log']
    },
    Louvain: {
      tr: 'bir ağın içinde birlikte duran kümeleri bulan algoritma',
      kaynak: 'Blondel ve ark., 2008',
      uzun: 'Birlikte değişen dosyaları (cluster) bulmak için kullanılıyor.',
      bkz: ['cluster', 'log']
    },

    // --- sergiler (ozel ad — ama ne oldugu burada yazili) ---
    TORTU: {
      tr: 'sitenin kendi geçmişini kazdığı bölüm',
      kaynak: 'bu siteye özel bir ad',
      uzun: 'İngilizcesi: repository archaeology. Komut: kaz / dig / blame.',
      bkz: ['log', 'commit', 'epoch', 'cluster']
    },
    OKKAM: {
      tr: 'bir diziyi üreten en kısa programı arayan bölüm',
      kaynak: 'bu siteye özel bir ad (Ockham\'ın usturasından)',
      uzun: 'İngilizcesi: program synthesis by universal search.',
      bkz: ['MDL', 'Levin', 'Kolmogorov']
    },
    FILIZ: {
      tr: 'sitenin kendi bulmacalarını ürettiği atölye',
      kaynak: 'bu siteye özel bir ad',
      uzun: 'İngilizcesi: fuzzing + filter + CI gate. Komut: filiz / fuzz.',
      bkz: ['generator', 'filter', 'gate', 'fuzz']
    },
    SIGIL: {
      tr: 'bir sonucu 40 bayta sığdıran, paylaşabileceğin bağlantı',
      kaynak: 'bu siteye özel bir ad',
      uzun: 'İngilizcesi: permalink + digest.',
      bkz: ['digest', 'checksum', 'trace']
    },
    ARSIV: {
      tr: 'sitenin internetsiz çalışan arama motoru',
      kaynak: 'bu siteye özel bir ad',
      uzun: 'İngilizcesi: offline full-text search. Komut: ara / bul / search.',
      bkz: ['index', 'BM25']
    }
  };

  const norm = (value) => String(value || '').trim().toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c');

  root.createGlossary = function createGlossary() {
    const keys = Object.keys(TERMS);

    const find = (term) => {
      const q = norm(term);
      const exact = keys.find((k) => norm(k) === q);
      if (exact) return exact;
      return keys.find((k) => norm(k).startsWith(q)) || null;
    };

    // whatis <terim> — gercek unix komutu: tek satirlik tanim.
    const whatis = (raw) => {
      const q = norm(raw);
      if (!q) {
        return [
          '] whatis: terim sözlüğü',
          '  Nasıl kullanılır: whatis <terim>      örnek: whatis checksum',
          '  Kelimeyle ara:    apropos <kelime>',
          '',
          `  ${keys.length} terim var:`,
          ...chunk(keys, 6).map((row) => `    ${row.join(' · ')}`)
        ].join('\n');
      }
      const key = find(q);
      if (!key) {
        return `whatis: "${raw}" sözlükte yok. Açıklamalarda aramak için: apropos ${raw}`;
      }
      const entry = TERMS[key];
      const lines = [
        `] ${key}`,
        `  ${entry.tr}`,
        '',
        `  kaynak  ${entry.kaynak}`
      ];
      if (entry.uzun) lines.push(`  ${entry.uzun}`);
      if (entry.bkz && entry.bkz.length) lines.push('', `  bak: ${entry.bkz.join(' · ')}`);
      return lines.join('\n');
    };

    // apropos <kelime> — gercek unix komutu: aciklamalarda arar.
    const apropos = (raw) => {
      const q = norm(raw);
      if (!q) return 'apropos: bir kelime yaz. Örnek: apropos hash';
      const hits = keys.filter((k) => {
        const e = TERMS[k];
        return norm(k).includes(q)
          || norm(e.tr).includes(q)
          || norm(e.uzun || '').includes(q)
          || norm(e.kaynak).includes(q);
      });
      if (!hits.length) return `apropos: "${raw}" geçen bir terim yok.`;
      return [`] apropos ${raw} — ${hits.length} sonuç`, '']
        .concat(hits.map((k) => `  ${k.padEnd(14)} ${TERMS[k].tr}`))
        .join('\n');
    };

    function chunk(list, size) {
      const out = [];
      for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
      return out;
    }

    return deepFreeze({
      whatis,
      apropos,
      has: (term) => Boolean(find(term)),
      size: () => keys.length,
      _terms: TERMS
    });
  };
})();
