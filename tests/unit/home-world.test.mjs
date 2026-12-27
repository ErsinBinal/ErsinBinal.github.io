import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const worldSource = await readFile(
  new URL('../../assets/js/home/world.js', import.meta.url),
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

function loadWorldFactory() {
  const context = vm.createContext({ window: {}, console });
  vm.runInContext(worldSource, context, { filename: 'world.js' });
  return context.window.ConviviumHome.createWorld;
}

function createFixture() {
  const state = {
    cwd: '/',
    inventory: [],
    unlocked: [],
    discovered: []
  };
  const discoveries = [];
  const createWorld = loadWorldFactory();
  const world = createWorld({
    normalizeCommand,
    getCwd: () => state.cwd,
    getInventory: () => state.inventory,
    getUnlocked: () => state.unlocked,
    getDiscovered: () => state.discovered,
    onDiscoverRoom: (path) => {
      discoveries.push(path);
      state.discovered = [...new Set([...state.discovered, path])];
    }
  });
  return { createWorld, world, state, discoveries };
}

test('World registry preserves every room, lock, grant and object description', () => {
  const { world } = createFixture();
  const paths = Array.from(world.listRooms());
  assert.deepEqual(paths, ['/', '/routes', '/lab', '/notes', '/system', '/vault', '/core', '/atlas']);
  assert.equal(Object.isFrozen(world.getRoom('/notes')), true);
  assert.equal(Object.isFrozen(world.getRoom('/notes').objects), true);
  assert.equal(world.getRoom('/missing'), null);

  const snapshot = Object.fromEntries(paths.map((path) => [path, world.getRoom(path)]));
  assert.deepEqual(JSON.parse(JSON.stringify(snapshot)), {
    '/': {
      look: 'Convivium\'un girişindesin. Önünde dört oda var, kapılarından soluk bir ışık sızıyor: routes, lab, notes, system. Yerde çizilmiş bir işaret var.',
      objects: {
        isaret: 'Yere kazınmış bir işaret. Dikkatli bakınca dört odanın da aynı ortaya baktığını görüyorsun. Ortadaki oda kilitli: /vault.',
        glyph: 'Aynı işaret. /vault adlı kilitli odayı gösteriyor. Onu açacak şey notların arasında saklı.'
      }
    },
    '/routes': {
      look: 'Sayfalar odası. Sitenin sayfalarına buradan geçiliyor: home, map, archive, dossier.',
      objects: {
        dossier: 'Yarısı açık bir dosya. Sitede gezdikçe daha fazla satırı okunuyor.'
      }
    },
    '/lab': {
      look: 'Lab. Oyunlar ve araçlar burada. Bir köşede pipe reaktörü, yanında tozlanmış bir oyun makinesi duruyor.',
      objects: {
        reactor: 'Reaktör beklemede. "pipe" yazıp soğutma suyunu çekirdeğe ulaştıran, /core odasının kilidini açar.',
        pipe: 'Reaktörün kontrol paneli. Bulmacayı başlatmak için pipe yaz. Çözersen çekirdeğe (/core) girebilirsin.',
        cabinet: '1986\'dan kalma bir OUT RUN makinesi. Anahtarı üstünde. "outrun" yaz, kontağı çevir, sahil yoluna çık.',
        arcade: 'Tozlanmış oyun makinesi: OUT RUN \'86. Motoru çalıştırmak için "outrun" yaz.'
      }
    },
    '/notes': {
      look: 'Notlar odası. Alıntılar, küçük alışkanlıklar, yarım kalmış yazılar. Bir köşede ışıldayan bir clue var.',
      objects: {
        clues: 'Notların arasında küçük, sıcacık bir parça: bir shard. Almak için: take shard.',
        ritual: 'Her gün tekrarlanan küçük bir hareket. Tekrarladıkça alışkanlık oluyor.'
      },
      grants: { item: 'shard' }
    },
    '/system': {
      look: 'Sistem odası. whoami, uptime, memory, power. Serin ve düzenli.',
      objects: {
        memory: 'Bellek haritası. 0400 numaralı satır yeni açılmış gibi titriyor.'
      }
    },
    '/vault': {
      look: 'Kasa. Kilidi açtın. İçeride tek bir satır var: "Bir ekran, düşünme biçimimizi değiştirebilir." Convivium bu cümleyle başladı.',
      locked: true,
      key: 'shard',
      objects: {
        satir: 'Sitenin çıkış cümlesi. İlk izi tamamladın, terminal bunu unutmayacak.'
      }
    },
    '/core': {
      look: 'Çekirdek. Soğutma hattı oturdu, sıcaklık düştü. Sitenin kalbi burada atıyor. Duvarda bir günlük asılı.',
      locked: true,
      key: 'coolant',
      objects: {
        cekirdek: 'Çekirdek soğuyor. Reaktörü sen soğuttun, ikinci izi de tamamladın.',
        gunluk: 'Günlükte şöyle yazıyor: "Bir sistemi anlıyorsan onu serin tutmayı da bilirsin." Altına bir not düşülmüş: "shard ile coolant bir araya gelince yol açılır."'
      }
    },
    '/atlas': {
      look: 'Atlas. Convivium\'un gizli haritası. Bütün odalar ve bütün izler tek bir desende birleşiyor. Burayı yalnızca iki izi de tamamlayıp prizmayı döken görür.',
      locked: true,
      key: 'prism',
      objects: {
        harita: 'Bütün yolları birleştiren desen. Artık sen de okuyabiliyorsun.',
        imza: 'Köşede tek bir satır: "Burayı gördüysen artık bir ARCHITECT\'sin. Convivium senin de evin."'
      }
    }
  });
});

test('World look and examine preserve panel output, discovery and fuzzy matching', () => {
  const { world, state, discoveries } = createFixture();
  const expected = [
    '] /CONVIVIUM',
    '',
    '  GİRİŞ  ::  GEZGİN',
    '  Convivium\'un girişindesin. Önünde dört oda var, kapılarından soluk bir ışık sızıyor: routes, lab, notes, system. Yerde çizilmiş bir işaret var.',
    '',
    "  SIRADA   notes odasına gir (cd notes), 'clue'ya bak ve shard'ı al",
    '  GİT      routes (sayfalar)  ·  lab (oyunlar)  ·  notes (kısa notlar)  ·  system (sistem araçları)',
    '           kilitli: vault   ·   hepsi: map',
    '  BAK      isaret · glyph   (yakından bakmak için: examine <sey>)',
    '  ÇANTA    (boş)',
    '',
    '  yolunu kaybedersen: basla · yardım: help',
    ']'
  ].join('\n');

  assert.equal(world.look(), expected);
  assert.deepEqual(discoveries, ['/']);
  assert.equal(world.look(), expected);
  assert.deepEqual(discoveries, ['/']);
  assert.equal(
    world.look('glyph'),
    'Aynı işaret. /vault adlı kilitli odayı gösteriyor. Onu açacak şey notların arasında saklı.'
  );
  assert.equal(world.examine(), 'examine: usage examine <nesne> (önce look yaz).');
  assert.equal(world.examine('olmayan'), 'examine: "olmayan" burada yok. ne olduğunu görmek için look yaz.');

  state.cwd = '/home';
  assert.equal(world.look(), 'look: /home: bu odada görülecek bir şey yok.');
  assert.equal(world.examine('not'), 'examine: burada bakılacak bir şey yok.');
});

test('World read model preserves room exits, rank and objective transitions', () => {
  const { world, state } = createFixture();
  assert.equal(world.rankTitle(), 'GEZGİN');
  assert.equal(world.roomExits('/'), 'ROUTES  LAB  NOTES  SYSTEM  VAULT*');
  assert.equal(world.currentObjective(), "notes odasına gir (cd notes), 'clue'ya bak ve shard'ı al");

  state.inventory = ['shard'];
  assert.equal(world.currentObjective(), "shard'ın var -> 'unlock vault' ile kasayı aç, sonra cd vault");
  state.unlocked = ['/vault'];
  assert.equal(world.rankTitle(), 'INITIATE');
  assert.equal(world.currentObjective(), 'lab odasına gir (cd lab), pipe bulmacasını çöz -> çekirdek açılır');
  assert.equal(world.roomExits('/vault'), '/  ROUTES  LAB  NOTES  SYSTEM');

  state.unlocked = ['/vault', '/core'];
  state.inventory = ['shard', 'coolant'];
  assert.equal(world.rankTitle(), 'KEEPER');
  assert.equal(world.currentObjective(), "çekirdekteki coolant'ı shard ile birleştir: use shard on coolant -> prizma");
  assert.equal(world.roomExits('/core'), '/  ROUTES  LAB  NOTES  SYSTEM  VAULT  ATLAS*');

  state.inventory.push('prism');
  assert.equal(world.currentObjective(), "prizman var -> 'unlock atlas' ile son odayı aç, sonra cd atlas");
  state.unlocked.push('/atlas');
  assert.equal(world.rankTitle(), 'ARCHITECT');
  assert.equal(world.currentObjective(), 'hepsini bitirdin, ARCHITECT. wall\'a izini bırak, daily ile günün sözüne bak.');
  assert.equal(world.prodosPath('/notes'), '/CONVIVIUM/NOTES');
});

test('World factory rejects every incomplete orchestration dependency', () => {
  const { createWorld } = createFixture();
  assert.throws(
    () => createWorld({ normalizeCommand }),
    /getCwd, getInventory, getUnlocked, getDiscovered, onDiscoverRoom/
  );
});

test('Home protocol delegates world read ownership while retaining mutation wrappers', () => {
  assert.doesNotMatch(protocolSource, /const\s+worldRooms\s*=/);
  assert.doesNotMatch(protocolSource, /Convivium ana hattindasin/);
  assert.match(protocolSource, /createWorld/);
  assert.match(protocolSource, /worldMod\?\.look/);
  assert.match(protocolSource, /worldMod\?\.examine/);
  assert.match(protocolSource, /worldMod\?\.getRoom/);
  assert.match(protocolSource, /const\s+takeCommand\s*=/);
  assert.match(protocolSource, /const\s+unlockRoomCommand\s*=/);
  assert.match(protocolSource, /const\s+useCommand\s*=/);
});
