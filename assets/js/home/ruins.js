(() => {
  'use strict';

  const root = window.ConviviumHome = window.ConviviumHome || {};

  const deepFreeze = (value) => {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  };

  // KURULUS MITI ROZETI (Z1.4)
  //
  // Bu uc kalinti UYDURMADIR: 1997 tarihli BBS oturumu da, 2004 TODO'su da,
  // kurtarilmis arcade ekrani da hic olmadi. Site "eski" diyorsa ya gercekten
  // eski olmali ya da bunu ACIKCA soylemeli (Kazi Evi, Madde 3: site ICERIK
  // hakkinda sir tutabilir, MEKANIZMA hakkinda asla).
  //
  // Silinmiyorlar — sitenin kurulus anlatisinin parcasilar. Ama artik rozetli
  // duruyorlar ve GUNUN BULUNTUSU onlardan gelmiyor: o artik TORTU'dan,
  // deponun gercek git tarihinden kaziliyor.
  const MYTH_BADGE = '[UYDURMA HİKÂYE: bu kayıt gerçek değil, sitenin efsanesi]';

  const ruinsArtifactRegistry = deepFreeze([
    {
      id: 'bbs-1997.log',
      object: 'terminal',
      title: 'Kapanmayan BBS',
      summary: '1997\'den kalma, hiç kapatılmamış bir BBS oturumu. Kaydın sonunda modemin sesi hâlâ geliyor.',
      body: [
        'CONVIVIUM RELAY // NODE 04',
        '1997-11-03 02:14',
        '> bağlantı sayısı: 1',
        '> son kullanıcı çıktı ama hat hâlâ açık.',
        '> mesaj: "ileride biri bu satırı bulursa sistemi kapatmasın."',
        'NO CARRIER_'
      ].join('\n')
    },
    {
      id: 'todo-fragment.txt',
      object: 'todo',
      title: 'Yarım Kalan Liste',
      summary: '2004\'ten kalma bir yapılacaklar listesi. Bazı maddeler yirmi iki yıl sonra kendi kendine tamamlanmış.',
      body: [
        'TODO // kurtarılan parça // 2004',
        '[x] haritayı çiz',
        '[x] terminale ses ver',
        '[ ] ziyaretçiler birbirini fark etsin',
        '[ ] arşivi tamamla',
        'not: bitmiş bir sistem, terk edilmiş bir sistemdir.'
      ].join('\n')
    },
    {
      id: 'arcade-recovery.scr',
      object: 'ekran',
      title: 'Kayıp Açılış Ekranı',
      summary: 'Tarihi belli olmayan bir oyun ekranı. Oyun başlamadan oyuncunun adını unutmuş.',
      body: [
        'RECOVERED SCREEN 03',
        '+------------------------------+',
        '| PLAYER 1: ???                |',
        '| SECTOR  : CONVIVIUM/ORIGIN   |',
        '| CREDIT  : 00                 |',
        '+------------------------------+',
        'INSERT MEMORY'
      ].join('\n')
    }
  ]);

  const hashDay = (dayKey) => Array.from(dayKey).reduce(
    (hash, character) => ((hash * 31) + character.charCodeAt(0)) >>> 0,
    0
  );

  function createRuins({ getDayKey } = {}) {
    if (typeof getDayKey !== 'function') {
      throw new TypeError('createRuins: zorunlu fonksiyon eksik: getDayKey');
    }

    const dayKey = String(getDayKey() || 'unknown');
    const dailyArtifact = ruinsArtifactRegistry[hashDay(dayKey) % ruinsArtifactRegistry.length];
    const objects = Object.fromEntries(ruinsArtifactRegistry.map((artifact) => [
      artifact.object,
      `${MYTH_BADGE} ${artifact.summary} Oku: cat ${artifact.id}`
    ]));

    // Gunun buluntusu artik uydurma registry'den DEGIL, TORTU'dan gelir.
    //
    // Oda hangi karotun cikacagini BILMEK ZORUNDA DEGIL: tortu verisi tembel
    // yuklenir (85 KB, precache disi) ve odayi boot'ta beklemek D6'yi ihlal
    // ederdi. Oda yalnizca buluntunun uydurulmadigini soyler ve `kaz`a
    // yonlendirir; hangi tabakanin cikacagini `kaz` kendi belirler.
    objects.buluntu = [
      'Bugünün buluntusu uydurma değil, KAZILDI.',
      'Sitenin gerçek değişiklik geçmişinden çıkıyor, bugün herkes aynısını görüyor.',
      'Çıkarmak için: kaz'
    ].join(' ');

    const roomExtension = deepFreeze({
      path: '/ruins',
      title: 'Kalıntılar',
      room: {
        look: [
          'Kalıntılar odası. Burada üç UYDURMA kayıt var: terminal, todo, ekran.',
          'Üçünün üstünde de uydurma olduğu yazıyor.',
          'Bugünün buluntusu ise gerçek, sitenin değişiklik geçmişinden kazılıyor.'
        ].join(' '),
        objects,
        navigation: [
          'examine buluntu',
          'kaz',
          'cd /'
        ]
      }
    });
    const vfsMount = deepFreeze({
      path: '/ruins',
      files: ruinsArtifactRegistry.map((artifact) => artifact.id),
      documents: Object.fromEntries(
        ruinsArtifactRegistry.map((artifact) => [artifact.id, `${MYTH_BADGE}\n\n${artifact.body}`])
      )
    });

    return Object.freeze({ dayKey, dailyArtifact, roomExtension, vfsMount });
  }

  root.ruinsArtifactRegistry = ruinsArtifactRegistry;
  root.createRuins = createRuins;
})();
