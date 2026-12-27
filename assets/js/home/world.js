(() => {
  'use strict';

  const root = window.ConviviumHome = window.ConviviumHome || {};

  const deepFreeze = (value) => {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  };

  const ROOMS = deepFreeze({
    '/': {
      look: 'Convivium\'un girişindesin. Önünde dört oda var, kapılarından soluk bir ışık sızıyor: routes, lab, notes, system. Yerde çizilmiş bir işaret var.',
      objects: {
        'isaret': 'Yere kazınmış bir işaret. Dikkatli bakınca dört odanın da aynı ortaya baktığını görüyorsun. Ortadaki oda kilitli: /vault.',
        'glyph': 'Aynı işaret. /vault adlı kilitli odayı gösteriyor. Onu açacak şey notların arasında saklı.'
      }
    },
    '/routes': {
      look: 'Sayfalar odası. Sitenin sayfalarına buradan geçiliyor: home, map, archive, dossier.',
      objects: {
        'dossier': 'Yarısı açık bir dosya. Sitede gezdikçe daha fazla satırı okunuyor.'
      }
    },
    '/lab': {
      look: 'Lab. Oyunlar ve araçlar burada. Bir köşede pipe reaktörü, yanında tozlanmış bir oyun makinesi duruyor.',
      objects: {
        'reactor': 'Reaktör beklemede. "pipe" yazıp soğutma suyunu çekirdeğe ulaştıran, /core odasının kilidini açar.',
        'pipe': 'Reaktörün kontrol paneli. Bulmacayı başlatmak için pipe yaz. Çözersen çekirdeğe (/core) girebilirsin.',
        'cabinet': "1986\'dan kalma bir OUT RUN makinesi. Anahtarı üstünde. \"outrun\" yaz, kontağı çevir, sahil yoluna çık.",
        'arcade': "Tozlanmış oyun makinesi: OUT RUN \'86. Motoru çalıştırmak için \"outrun\" yaz."
      }
    },
    '/notes': {
      look: 'Notlar odası. Alıntılar, küçük alışkanlıklar, yarım kalmış yazılar. Bir köşede ışıldayan bir clue var.',
      objects: {
        'clues': 'Notların arasında küçük, sıcacık bir parça: bir shard. Almak için: take shard.',
        'ritual': 'Her gün tekrarlanan küçük bir hareket. Tekrarladıkça alışkanlık oluyor.'
      },
      grants: { item: 'shard' }
    },
    '/system': {
      look: 'Sistem odası. whoami, uptime, memory, power. Serin ve düzenli.',
      objects: {
        'memory': 'Bellek haritası. 0400 numaralı satır yeni açılmış gibi titriyor.'
      }
    },
    '/vault': {
      look: 'Kasa. Kilidi açtın. İçeride tek bir satır var: "Bir ekran, düşünme biçimimizi değiştirebilir." Convivium bu cümleyle başladı.',
      locked: true,
      key: 'shard',
      objects: {
        'satir': 'Sitenin çıkış cümlesi. İlk izi tamamladın, terminal bunu unutmayacak.'
      }
    },
    '/core': {
      look: 'Çekirdek. Soğutma hattı oturdu, sıcaklık düştü. Sitenin kalbi burada atıyor. Duvarda bir günlük asılı.',
      locked: true,
      key: 'coolant',
      objects: {
        'cekirdek': 'Çekirdek soğuyor. Reaktörü sen soğuttun, ikinci izi de tamamladın.',
        'gunluk': 'Günlükte şöyle yazıyor: "Bir sistemi anlıyorsan onu serin tutmayı da bilirsin." Altına bir not düşülmüş: "shard ile coolant bir araya gelince yol açılır."'
      }
    },
    '/atlas': {
      look: 'Atlas. Convivium\'un gizli haritası. Bütün odalar ve bütün izler tek bir desende birleşiyor. Burayı yalnızca iki izi de tamamlayıp prizmayı döken görür.',
      locked: true,
      key: 'prism',
      objects: {
        'harita': 'Bütün yolları birleştiren desen. Artık sen de okuyabiliyorsun.',
        'imza': 'Köşede tek bir satır: "Burayı gördüysen artık bir ARCHITECT\'sin. Convivium senin de evin."'
      }
    }
  });

  const ROOM_TITLES = Object.freeze({
    '/': 'Giriş',
    '/routes': 'Sayfalar',
    '/lab': 'Laboratuvar',
    '/notes': 'Kısa Notlar',
    '/system': 'Sistem',
    '/vault': 'Kasa',
    '/core': 'Çekirdek',
    '/atlas': 'Atlas'
  });

  const ROOM_ORDER = Object.freeze(['/', '/routes', '/lab', '/notes', '/system', '/vault', '/core', '/atlas']);

  function createWorld({
    normalizeCommand,
    getCwd,
    getInventory,
    getUnlocked,
    getDiscovered,
    onDiscoverRoom,
    roomExtensions = []
  } = {}) {
    const functions = {
      normalizeCommand,
      getCwd,
      getInventory,
      getUnlocked,
      getDiscovered,
      onDiscoverRoom
    };
    const missing = Object.entries(functions)
      .filter(([, value]) => typeof value !== 'function')
      .map(([name]) => name);
    if (missing.length) {
      throw new TypeError(`createWorld: zorunlu fonksiyonlar eksik: ${missing.join(', ')}`);
    }

    const rooms = { ...ROOMS };
    const roomTitles = { ...ROOM_TITLES };
    const roomOrder = [...ROOM_ORDER];
    if (Array.isArray(roomExtensions)) {
      roomExtensions.forEach((extension) => {
        const path = typeof extension?.path === 'string' ? extension.path : '';
        const title = typeof extension?.title === 'string' ? extension.title.trim() : '';
        const room = extension?.room;
        if (!/^\/[a-z0-9-]+$/.test(path) || rooms[path] || !title || !room || typeof room !== 'object') {
          return;
        }
        rooms[path] = room;
        roomTitles[path] = title;
        roomOrder.push(path);
      });
    }
    deepFreeze(rooms);
    Object.freeze(roomTitles);
    Object.freeze(roomOrder);

    const inventory = () => {
      const value = getInventory();
      return Array.isArray(value) ? value : [];
    };
    const unlockedRooms = () => {
      const value = getUnlocked();
      return Array.isArray(value) ? value : [];
    };
    const discoveredRooms = () => {
      const value = getDiscovered();
      return Array.isArray(value) ? value : [];
    };

    const listRooms = () => [...roomOrder];
    const getRoom = (path) => rooms[path] || null;
    const getCurrentRoom = () => getRoom(getCwd());

    const roomExits = (path) => {
      const unlocked = new Set(unlockedRooms());
      const bothThreads = unlocked.has('/vault') && unlocked.has('/core');
      const parts = [];
      roomOrder.forEach((roomPath) => {
        if (roomPath === path) return;
        if (roomPath === '/core' && !unlocked.has('/core')) return;
        if (roomPath === '/atlas' && !bothThreads && !unlocked.has('/atlas')) return;
        const name = (roomPath === '/' ? '/' : roomPath.replace(/^\//, '')).toUpperCase();
        const locked = rooms[roomPath]?.locked && !unlocked.has(roomPath);
        parts.push(locked ? `${name}*` : name);
      });
      return parts.join('  ');
    };

    const currentObjective = () => {
      const inv = new Set(inventory());
      const unlocked = new Set(unlockedRooms());
      if (!unlocked.has('/vault')) {
        if (!inv.has('shard')) return "notes odasına gir (cd notes), 'clue'ya bak ve shard'ı al";
        return "shard'ın var -> 'unlock vault' ile kasayı aç, sonra cd vault";
      }
      if (!unlocked.has('/core')) return 'lab odasına gir (cd lab), pipe bulmacasını çöz -> çekirdek açılır';
      if (!unlocked.has('/atlas')) {
        if (!inv.has('prism')) return "çekirdekteki coolant'ı shard ile birleştir: use shard on coolant -> prizma";
        return "prizman var -> 'unlock atlas' ile son odayı aç, sonra cd atlas";
      }
      return 'hepsini bitirdin, ARCHITECT. wall\'a izini bırak, daily ile günün sözüne bak.';
    };

    const rankTitle = () => {
      const unlocked = new Set(unlockedRooms());
      if (unlocked.has('/atlas')) return 'ARCHITECT';
      const done = (unlocked.has('/vault') ? 1 : 0) + (unlocked.has('/core') ? 1 : 0);
      return done >= 2 ? 'KEEPER' : done === 1 ? 'INITIATE' : 'GEZGİN';
    };

    const prodosPath = (path) => path === '/' ? '/CONVIVIUM' : `/CONVIVIUM${path.toUpperCase()}`;
    const padField = (label) => (`${label}         `).slice(0, 9);

    // Oda isimlerine duz-dil aciklama (onramp: kullanici tahmin etmesin).
    const ROOM_GLOSS = {
      '/': 'giriş', '/routes': 'sayfalar', '/lab': 'oyunlar', '/notes': 'kısa notlar',
      '/system': 'sistem araçları', '/net': 'ağ bulmacası', '/ruins': 'kalıntılar',
      '/core': 'çekirdek', '/vault': 'kasa', '/atlas': 'gizli harita'
    };

    const roomPanel = (path) => {
      const room = getRoom(path);
      if (!room) return `?NO SUCH VOLUME: ${path}`;
      const title = (roomTitles[path] || path).toLocaleUpperCase('tr-TR');
      const objects = Object.keys(room.objects || {});
      const inv = inventory();
      const unlocked = new Set(unlockedRooms());
      const bothThreads = unlocked.has('/vault') && unlocked.has('/core');

      // Cikislar: acik odalar duz-dil glosla; kilitliler ayri satirda.
      const open = []; const locked = [];
      roomOrder.forEach((rp) => {
        if (rp === path) return;
        if (rp === '/core' && !unlocked.has('/core')) return;
        if (rp === '/atlas' && !bothThreads && !unlocked.has('/atlas')) return;
        const nm = rp === '/' ? 'home' : rp.replace(/^\//, '');
        if (rooms[rp]?.locked && !unlocked.has(rp)) { locked.push(nm); return; }
        const g = ROOM_GLOSS[rp];
        open.push(g ? `${nm} (${g})` : nm);
      });

      const lines = [];
      lines.push(`] ${prodosPath(path)}`);
      lines.push('');
      lines.push(`  ${title}  ::  ${rankTitle()}`);
      lines.push(`  ${room.look}`);
      lines.push('');
      lines.push(`  ${padField('SIRADA')}${currentObjective()}`);
      lines.push(`  ${padField('GİT')}${open.join('  ·  ')}`);
      const tail = [];
      if (locked.length) tail.push(`kilitli: ${locked.join(' · ')}`);
      tail.push('hepsi: map');
      lines.push(`  ${padField('')}${tail.join('   ·   ')}`);
      if (objects.length) lines.push(`  ${padField('BAK')}${objects.join(' · ')}   (yakından bakmak için: examine <sey>)`);
      lines.push(`  ${padField('ÇANTA')}${inv.length ? inv.join(' · ') : '(boş)'}`);
      lines.push('');
      lines.push('  yolunu kaybedersen: basla · yardım: help');
      lines.push(']');
      return lines.join('\n');
    };

    const roomObjectKey = (room, target) => {
      const query = normalizeCommand(target);
      if (!room || !room.objects || !query) return null;
      return Object.keys(room.objects).find((key) => {
        const normalized = normalizeCommand(key);
        return normalized === query || normalized.includes(query) || query.includes(normalized);
      }) || null;
    };

    const examine = (target = '') => {
      const room = getCurrentRoom();
      if (!room) return 'examine: burada bakılacak bir şey yok.';
      if (!target.trim()) return 'examine: usage examine <nesne> (önce look yaz).';
      const key = roomObjectKey(room, target);
      if (!key) return `examine: "${target}" burada yok. ne olduğunu görmek için look yaz.`;
      return room.objects[key];
    };

    const look = (target = '') => {
      const cwd = getCwd();
      const room = getRoom(cwd);
      if (!room) return `look: ${cwd}: bu odada görülecek bir şey yok.`;
      if (target.trim()) return examine(target);
      if (!discoveredRooms().includes(cwd)) onDiscoverRoom(cwd);
      return roomPanel(cwd);
    };

    return Object.freeze({
      listRooms,
      getRoom,
      getCurrentRoom,
      roomExits,
      currentObjective,
      rankTitle,
      prodosPath,
      roomPanel,
      look,
      examine
    });
  }

  root.createWorld = createWorld;
})();
