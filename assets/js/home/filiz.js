(() => {
  'use strict';

  // FILIZ — sitenin atolyesi.
  //
  // TORTU gecmisi KAZAR. FILIZ yeni olani URETIR. Aradaki fark anayasadadir:
  // uretim, ancak DOGRULAYICISI olan yerde serbesttir (Madde 6). Burada
  // dogrulayici basittir — uretilen sey bir programdir, calistirilir, bakilir.
  // Bu yuzden FILIZ bulmaca uretebilir ama gecmis hakkinda hikaye uretemez:
  // hikayenin calistirilacak hali yoktur.
  //
  // Iki raf:
  //   COZULEN : OKKAM ziyaretci butcesiyle buluyor -> oynanabilir bulmaca
  //   ACIK    : FILIZ programi biliyor (kendisi uretti), OKKAM bulamiyor.
  //             Site kendi coazemedigi soruyu soruyor ve bunu ilan ediyor.
  //
  // Bu modul SAF okuyucudur: DOM yok, ag yok, zaman yok, rastgelelik yok.

  const root = window.ConviviumHome = window.ConviviumHome || {};

  const deepFreeze = (value) => {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  };

  const hashKey = (key) => Array.from(String(key)).reduce(
    (total, char) => (total * 31 + char.charCodeAt(0)) >>> 0,
    13
  );

  // FNV-1a 32 bit — build tarafi ve sigil.js ile ayni muhur.
  // Kriptografik degil ve oyle sunulmuyor: amaci cevabi DOGRULATMAK.
  const sealOf = (program) => {
    let hash = 0x811c9dc5;
    for (const op of program) {
      hash ^= op & 0xff;
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(36);
  };

  root.createFiliz = function createFiliz(deps = {}) {
    const { getData = () => null, getDayKey = () => '1970-01-01' } = deps;

    const data = () => getData() || null;
    const ready = () => {
      const d = data();
      return Boolean(d && (Array.isArray(d.cozulen) || Array.isArray(d.acik)));
    };

    const list = (name) => {
      const d = data();
      return (d && Array.isArray(d[name])) ? d[name] : [];
    };

    const seq = (target) => `[${target.join(', ')}]`;

    // Gunun acik meydan okumasi deterministik secilir.
    const dailyOpen = () => {
      const open = list('acik');
      if (!open.length) return null;
      return open[hashKey(getDayKey()) % open.length];
    };

    const overview = () => {
      const d = data();
      const uretim = d.uretim || {};
      const elek = d.elek || {};
      const cozulen = list('cozulen');
      const acik = list('acik');
      const red = list('elendi');
      const redOrani = elek.aday ? Math.round((elek.elenen / elek.aday) * 100) : 0;

      const lines = [
        '] FİLİZ: atölye',
        '  (yazılımcı diliyle: fuzzing + filter + CI gate. ayrıntısı: whatis fuzz)',
        '',
        '  TORTU sitenin geçmişini kazar, FİLİZ yeni bir şey üretir.',
        '  Ürettiği her dizinin arkasında o diziyi GERÇEKTEN üreten bir program var.',
        '  O programı istediğin an yeniden çalıştırabilirsin. Kontrol edilemeyen bir şey üretmez.',
        '',
        '  GENERATOR  (üreten)',
        `    denenen   ${Number(uretim.tarandi || 0).toLocaleString('tr-TR')} program (uzunluk <= ${uretim.uzunluk || '?'})`,
        `    bulunan   ${Number(uretim.dizi || 0).toLocaleString('tr-TR')} farklı dizi`,
        '',
        '  FILTER  (eleyen)',
        `    aday      ${elek.aday || 0}`,
        `    geçen     ${elek.gecen || 0}`,
        `    elenen    ${elek.elenen || 0}  (%${redOrani} elendi)`,
        ''
      ];

      // Red sebepleri YAYINLANIR. Ne attigini saklayan elek, elek degildir.
      // Sayim TAM dokumden gelir; `red` listesi kirpilmis ornektir ve onu
      // saymak "1624 elendi" deyip 40 gostermek olurdu.
      const sayim = (elek && elek.sayim) ? elek.sayim : null;
      if (sayim) {
        lines.push('    neden elendiler:');
        Object.entries(sayim)
          .sort((a, b) => b[1] - a[1])
          .forEach(([why, n]) => lines.push(`      ${String(n).padStart(5)}  ${why}`));
        lines.push('');
      }

      // Raf sayilari da TAM sayidan gelir; asagidaki listeler kirpiktir.
      const raf = d.raf || { cozulen: cozulen.length, acik: acik.length };
      lines.push(`  BUCKETS   solved ${raf.cozulen} · open ${raf.acik}`);
      if (elek.siniflandirilamayan) {
        lines.push(`            ${elek.siniflandirilamayan} adaya bakılamadı, gece ayrılan süre yetmedi.`);
        lines.push('            Bu bir eksik değil, AÇIKÇA SÖYLENEN bir sınır.');
      }
      lines.push('');

      if (cozulen.length) {
        lines.push('  SOLVED: OKKAM bunları buluyor');
        cozulen.slice(0, 5).forEach((p) => lines.push(
          `    ${seq(p.target).padEnd(26)} ${String(p.program).padEnd(28)} %${p.gain} kazanç`
        ));
        lines.push('');
      }

      const today = dailyOpen();
      if (today) {
        lines.push('  OPEN: site kendi çözemediği soruyu sana soruyor');
        lines.push('');
        lines.push(`    ${seq(today.target)}`);
        lines.push(`    FİLİZ bu diziyi üreten ${today.length} talimatlık bir program BİLİYOR,`);
        lines.push('    çünkü kendisi üretti. Ama OKKAM sana ayrılan sürede onu bulamıyor.');
        lines.push(`    checksum ${today.seal}   (cevabın doğru mu, buna bakılarak anlaşılır)`);
        lines.push('');
        lines.push('    Denemek için:  filiz coz INC OUT JNZ');
      }

      lines.push('');
      lines.push('  Çözülmeyi bekleyenler: filiz acik');
      lines.push('  Nasıl çalışıyor:       filiz nasil');
      return lines.join('\n');
    };

    const openList = () => {
      const acik = list('acik');
      if (!acik.length) return 'filiz: şu an çözülmeyi bekleyen bulmaca yok.';
      const lines = [
        '] FİLİZ: çözülmeyi bekleyenler',
        '  FİLİZ bu dizileri üreten programı biliyor, OKKAM bulamıyor.',
        '  Programın kaç talimat olduğunu yazıyor, kendisini yazmıyor.',
        ''
      ];
      acik.slice(0, 16).forEach((p) => lines.push(
        `    ${seq(p.target).padEnd(30)} ${p.length} talimat / ${p.bits} bit   checksum ${p.seal}`
      ));
      lines.push('');
      lines.push('  Çözmek için: filiz coz <program>   (örnek: filiz coz INC OUT JNZ)');
      return lines.join('\n');
    };

    const how = () => [
      '] FİLİZ nasıl çalışıyor?',
      '',
      '  ÜÇ PARÇASI VAR  (hepsinin anlamına whatis ile bakabilirsin)',
      '    GENERATOR  bütün kısa programları dener, ne ürettiklerine bakar',
      '    FILTER     adayları eler, HAYIR DİYEBİLİR ve neden elediğini de yazar',
      '    GATE       hiçbir şey siteye kendiliğinden girmez: önce diff, sonra onay',
      '',
      '  ÜÇ KURALI VAR (Anayasa Madde 6)',
      '    1. Doğruluğu kontrol edilemeyen bir şey üretilmez.',
      '       Bulmaca üretilebilir, çünkü çalıştırıp bakabiliriz.',
      '       Geçmişle ilgili bir hikâye üretilemez, çünkü onu çalıştıramayız.',
      '    2. Filter hayır diyebilmeli. Hiçbir şeyi elemiyorsa gate bozulmuştur.',
      '    3. Generator kendi filtresini, kurallarını ya da yayın adımlarını üretemez.',
      '',
      '  Generator da filter da AYNI motoru kullanıyor (okkam.js). Yani ölçülen zorluk,',
      '  senin karşılaştığın zorluk.',
      '',
      '  Havuz: filiz · Kaynak: /assets/data/filiz.json'
    ].join('\n');

    // Ziyaretcinin cevabini DOGRULA. Cevap saklidir, dogrulugu degil.
    const verify = (raw, ops, runner) => {
      const tokens = String(raw || '').toUpperCase().split(/[\s,]+/).filter(Boolean);
      if (!tokens.length) return 'filiz: bir program yaz. Örnek: filiz coz INC OUT JNZ';
      const program = tokens.map((token) => ops.indexOf(token));
      const bad = tokens.filter((token) => !ops.includes(token));
      if (bad.length) return `filiz: böyle bir talimat yok: ${bad.join(', ')}. Hangileri var, görmek için: okkam dil`;
      if (program.length > 24) return 'filiz: program en fazla 24 talimat olabilir.';

      const acik = list('acik');
      if (!acik.length) return 'filiz: şu an çözülmeyi bekleyen bulmaca yok.';

      const out = Array.from(runner(program, 4096, 8).out);
      // Hangi acik hedefi tutturdu?
      const hit = acik.find((p) => p.target.every((value, i) => out[i] === value));
      if (!hit) {
        return [
          '] FİLİZ coz',
          `  program ${tokens.join(' ')}`,
          `  çıktı   [${out.join(', ')}]`,
          '',
          '  Bu çıktı, çözülmeyi bekleyen dizilerin hiçbirine uymuyor.',
          '  Listeye bakmak için: filiz acik'
        ].join('\n');
      }

      const bits = Math.round(program.length * 3);
      const lines = [
        '] FİLİZ coz',
        `  hedef   ${seq(hit.target)}`,
        `  program ${tokens.join(' ')}`,
        `  uzunluk ${program.length} talimat = ${bits} bit`,
        ''
      ];
      if (sealOf(program) === hit.seal) {
        lines.push('  DOĞRU! FİLİZ\'in bildiği programın ta kendisi.');
        lines.push('  OKKAM bunu arayıp bulamamıştı, sen buldun.');
      } else if (program.length < hit.length) {
        lines.push(`  MAKİNE KAYBETTİ! FİLİZ ${hit.length} talimatlık bir program biliyordu, sen ${program.length} buldun.`);
        lines.push('  Bu hiç kolay değil, çünkü eklenen her talimat denenecek program sayısını katlıyor.');
      } else if (program.length === hit.length) {
        lines.push('  AYNI UZUNLUKTA başka bir program buldun. İkisi de doğru.');
      } else {
        lines.push(`  Doğru ama biraz uzun: FİLİZ ${hit.length} talimatlık bir program biliyor.`);
      }
      return lines.join('\n');
    };

    const navigation = () => deepFreeze(['filiz', 'filiz acik', 'okkam', 'cd /']);

    return deepFreeze({
      ready,
      overview,
      openList,
      how,
      verify,
      navigation,
      _dailyOpen: dailyOpen,
      _seal: sealOf
    });
  };
})();
