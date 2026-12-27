import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

// Z1.4 kurulus miti rozeti — ruins.js icindeki MYTH_BADGE ile ayni olmali.
const MYTH_BADGE = '[UYDURMA HİKÂYE: bu kayıt gerçek değil, sitenin efsanesi]';

const ruinsSource = await readFile(
  new URL('../../assets/js/home/ruins.js', import.meta.url),
  'utf8'
);
const worldSource = await readFile(
  new URL('../../assets/js/home/world.js', import.meta.url),
  'utf8'
);
const vfsSource = await readFile(
  new URL('../../assets/js/home/vfs.js', import.meta.url),
  'utf8'
);
const protocolSource = await readFile(
  new URL('../../assets/js/home-protocol.js', import.meta.url),
  'utf8'
);

function normalizeCommand(value) {
  return String(value || '')
    .toLocaleLowerCase('tr-TR')
    .trim()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/^[>/\\]+/, '')
    .replace(/[._-]+/g, ' ')
    .replace(/[^\w\s?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadModules(...sources) {
  const context = vm.createContext({ window: {}, console });
  sources.forEach(([source, filename]) => vm.runInContext(source, context, { filename }));
  return context.window.ConviviumHome;
}

function createRuinsFixture(dayKey = '2026-07-18') {
  const home = loadModules([ruinsSource, 'ruins.js']);
  const ruins = home.createRuins({ getDayKey: () => dayKey });
  return { home, ruins };
}

const expectedArtifacts = [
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
];

test('Ruins preserves the exact immutable artifact registry', () => {
  const { home } = createRuinsFixture();
  const artifacts = JSON.parse(JSON.stringify(home.ruinsArtifactRegistry));

  assert.deepEqual(artifacts, expectedArtifacts);
  assert.equal(Object.isFrozen(home.ruinsArtifactRegistry), true);
  assert.equal(Array.from(home.ruinsArtifactRegistry).every(Object.isFrozen), true);
});

test('Ruins selects one deterministic shared artifact per UTC day', () => {
  const current = createRuinsFixture('2026-07-18').ruins;
  const next = createRuinsFixture('2026-07-19').ruins;
  const following = createRuinsFixture('2026-07-20').ruins;

  assert.equal(current.dayKey, '2026-07-18');
  assert.equal(current.dailyArtifact.id, 'arcade-recovery.scr');
  assert.equal(next.dailyArtifact.id, 'bbs-1997.log');
  assert.equal(following.dailyArtifact.id, 'todo-fragment.txt');
  assert.equal(createRuinsFixture('2026-07-18').ruins.dailyArtifact.id, current.dailyArtifact.id);
});

test('Ruins creates the exact world room and VFS mount without side effects', () => {
  const { ruins } = createRuinsFixture();

  assert.equal(ruins.roomExtension.path, '/ruins');
  assert.equal(ruins.roomExtension.title, 'Kalıntılar');
  assert.deepEqual(JSON.parse(JSON.stringify(ruins.roomExtension.room)), {
    look: 'Kalıntılar odası. Burada üç UYDURMA kayıt var: terminal, todo, ekran. Üçünün üstünde de uydurma olduğu yazıyor. Bugünün buluntusu ise gerçek, sitenin değişiklik geçmişinden kazılıyor.',
    objects: {
      terminal: '[UYDURMA HİKÂYE: bu kayıt gerçek değil, sitenin efsanesi] 1997\'den kalma, hiç kapatılmamış bir BBS oturumu. Kaydın sonunda modemin sesi hâlâ geliyor. Oku: cat bbs-1997.log',
      todo: '[UYDURMA HİKÂYE: bu kayıt gerçek değil, sitenin efsanesi] 2004\'ten kalma bir yapılacaklar listesi. Bazı maddeler yirmi iki yıl sonra kendi kendine tamamlanmış. Oku: cat todo-fragment.txt',
      ekran: '[UYDURMA HİKÂYE: bu kayıt gerçek değil, sitenin efsanesi] Tarihi belli olmayan bir oyun ekranı. Oyun başlamadan oyuncunun adını unutmuş. Oku: cat arcade-recovery.scr',
      buluntu: 'Bugünün buluntusu uydurma değil, KAZILDI. Sitenin gerçek değişiklik geçmişinden çıkıyor, bugün herkes aynısını görüyor. Çıkarmak için: kaz'
    },
    navigation: ['examine buluntu', 'kaz', 'cd /']
  });
  assert.deepEqual(Array.from(ruins.vfsMount.files), [
    'bbs-1997.log',
    'todo-fragment.txt',
    'arcade-recovery.scr'
  ]);
  // Z1.4: belge govdeleri kurulus miti rozetiyle sunuluyor; ham metin degismedi.
  assert.deepEqual(
    JSON.parse(JSON.stringify(ruins.vfsMount.documents)),
    Object.fromEntries(expectedArtifacts.map(
      (artifact) => [artifact.id, `${MYTH_BADGE}\n\n${artifact.body}`]
    ))
  );
  assert.equal(Object.isFrozen(ruins.roomExtension), true);
  assert.equal(Object.isFrozen(ruins.roomExtension.room.objects), true);
  assert.equal(Object.isFrozen(ruins.vfsMount), true);
  assert.equal(Object.isFrozen(ruins.vfsMount.documents), true);
});

test('World accepts Ruins as an optional ninth room while preserving core progression', () => {
  const home = loadModules([ruinsSource, 'ruins.js'], [worldSource, 'world.js']);
  const ruins = home.createRuins({ getDayKey: () => '2026-07-18' });
  const state = { cwd: '/ruins', inventory: [], unlocked: [], discovered: [] };
  const world = home.createWorld({
    normalizeCommand,
    getCwd: () => state.cwd,
    getInventory: () => state.inventory,
    getUnlocked: () => state.unlocked,
    getDiscovered: () => state.discovered,
    onDiscoverRoom: (path) => { state.discovered = [...new Set([...state.discovered, path])]; },
    roomExtensions: [ruins.roomExtension]
  });

  assert.deepEqual(Array.from(world.listRooms()), [
    '/', '/routes', '/lab', '/notes', '/system', '/vault', '/core', '/atlas', '/ruins'
  ]);
  assert.equal(world.getRoom('/ruins').objects.buluntu, ruins.roomExtension.room.objects.buluntu);
  assert.equal(world.roomExits('/'), 'ROUTES  LAB  NOTES  SYSTEM  VAULT*  RUINS');
  assert.equal(world.roomPanel('/ruins'), [
    '] /CONVIVIUM/RUINS',
    '',
    '  KALINTILAR  ::  GEZGİN',
    '  Kalıntılar odası. Burada üç UYDURMA kayıt var: terminal, todo, ekran. Üçünün üstünde de uydurma olduğu yazıyor. Bugünün buluntusu ise gerçek, sitenin değişiklik geçmişinden kazılıyor.',
    '',
    "  SIRADA   notes odasına gir (cd notes), 'clue'ya bak ve shard'ı al",
    '  GİT      home (giriş)  ·  routes (sayfalar)  ·  lab (oyunlar)  ·  notes (kısa notlar)  ·  system (sistem araçları)',
    '           kilitli: vault   ·   hepsi: map',
    '  BAK      terminal · todo · ekran · buluntu   (yakından bakmak için: examine <sey>)',
    '  ÇANTA    (boş)',
    '',
    '  yolunu kaybedersen: basla · yardım: help',
    ']'
  ].join('\n'));
});

test('VFS mounts Ruins files and documents without changing personal storage semantics', () => {
  const home = loadModules([ruinsSource, 'ruins.js'], [vfsSource, 'vfs.js']);
  const ruins = home.createRuins({ getDayKey: () => '2026-07-18' });
  const storage = new Map();
  const cwdChanges = [];
  const vfs = home.createVfs({
    normalizeCommand,
    storage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value))
    },
    getAudioEnabled: () => false,
    getRoom: (path) => path === '/ruins' ? ruins.roomExtension.room : path === '/' ? {} : null,
    isRoomUnlocked: () => true,
    onCwdChange: (path) => cwdChanges.push(path),
    onDiscoverRoom: () => {},
    renderRoom: (path) => `ROOM:${path}`,
    mounts: [ruins.vfsMount]
  });

  assert.equal(vfs.ls('/'), [
    '/:',
    '  routes',
    '  lab',
    '  notes',
    '  system',
    '  vault',
    '  home',
    '  ruins',
    '  (oku: cat <dosya>)'
  ].join('\n'));
  assert.equal(vfs.ls('ruins'), [
    '/ruins:',
    '  bbs-1997.log',
    '  todo-fragment.txt',
    '  arcade-recovery.scr',
    '  (oku: cat <dosya>)'
  ].join('\n'));
  assert.equal(vfs.cd('ruins'), 'ROOM:/ruins');
  assert.deepEqual(cwdChanges, ['/ruins']);
  // Z1.4: `cat` de rozeti gosterir — uydurma oldugu okundugu anda bellidir.
  assert.equal(
    vfs.cat('arcade-recovery.scr'),
    `${MYTH_BADGE}\n\n${expectedArtifacts[2].body}`
  );
  assert.equal(vfs.writeFile('kaz-notu.txt', 'bulunan'), 'yazıldı: /home/kaz-notu.txt (7 karakter)');
  assert.equal(vfs.readFile('kaz-notu.txt'), 'bulunan');
});

test('Ruins factory rejects a missing day provider and keeps orchestration ownership outside', () => {
  const { home } = createRuinsFixture();
  assert.throws(() => home.createRuins(), /getDayKey/);
  assert.doesNotMatch(ruinsSource, /localStorage|ConviviumBackend|document\.|fetch\(/);
  assert.doesNotMatch(worldSource, /CONVIVIUM RELAY|RECOVERED SCREEN|kurtarilan parca/);
  assert.doesNotMatch(vfsSource, /CONVIVIUM RELAY|RECOVERED SCREEN|kurtarilan parca/);
  assert.match(protocolSource, /createRuins/);
  assert.match(protocolSource, /roomExtensions:/);
  assert.match(protocolSource, /mounts:/);
});

test('Optional VFS mounts cannot override core public documents', () => {
  const home = loadModules([vfsSource, 'vfs.js']);
  const vfs = home.createVfs({
    normalizeCommand,
    storage: { getItem: () => null, setItem: () => {} },
    getAudioEnabled: () => false,
    getRoom: () => null,
    isRoomUnlocked: () => true,
    onCwdChange: () => {},
    onDiscoverRoom: () => {},
    renderRoom: () => '',
    mounts: [{ path: '/extension', files: ['about'], documents: { about: 'override' } }]
  });

  assert.equal(
    vfs.cat('about'),
    'Convivium: Ersin Binal\'in kişisel sitesi. Yazılar, oyunlar, oracle ve notlar tarayıcının içinde çalışıyor.'
  );
});
