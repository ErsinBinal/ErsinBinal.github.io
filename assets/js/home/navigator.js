(() => {
  'use strict';

  const root = window.ConviviumHome = window.ConviviumHome || {};

  const deepFreeze = (value) => {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  };

  const navigationIntentRegistry = deepFreeze([
    {
      id: 'kesfet',
      label: 'KEŞFET',
      aliases: ['kesif', 'explore'],
      brief: 'look · cd · kaz',
      description: 'Odaları gez, bulduklarına bak, sitenin geçmişini kaz.',
      commands: [
        ['look', 'nerede olduğunu gör'],
        ['cd <oda>', 'başka bir odaya geç'],
        ['examine <nesne>', 'bir şeye yakından bak'],
        ['kaz', 'sitenin geçmişinden bir değişikliği çıkar'],
        ['tabaka', 'sitenin dönemlerini gör'],
        ['damar', 'hep birlikte değişen dosyalar'],
        ['iz', 'bu sonucu paylaşacağın bağlantı'],
        ['map', 'haritaya bak']
      ]
    },
    {
      id: 'oku',
      label: 'OKU',
      aliases: ['read'],
      brief: 'open dossier · notes',
      description: 'Yazılar, notlar ve siteye yeni eklenenler.',
      commands: [
        ['open dossier', 'yazılar ve uzun notlar'],
        ['notes', 'kısa notlar'],
        ['archive', 'arşiv odası'],
        ['ara <sorgu>', 'yazılarda ara'],
        ['okkam', 'en kısa programı bulma yarışı'],
        ['filiz', 'sitenin kendi ürettiği bulmacalar'],
        ['changelog', 'siteye son eklenenler']
      ]
    },
    {
      id: 'oyna',
      label: 'OYNA',
      aliases: ['oyun', 'play'],
      brief: 'game guide · run logic',
      description: 'Oyunlar.',
      commands: [
        ['game guide', 'hangi oyunu açsan'],
        ['run logic', 'kafa yoran bir bulmaca'],
        ['run ash', 'hızlı parmak isteyen bir oyun'],
        ['pipe · outrun', 'terminalde oynanan oyunlar']
      ]
    },
    {
      id: 'rituel',
      label: 'GÜNLÜK',
      aliases: ['ritual'],
      brief: 'open oracle · daily · card',
      description: 'Oracle, günün sözü ve günün kartı.',
      commands: [
        ['open oracle', 'aklındaki soruyu sor'],
        ['daily', 'bugün herkese gelen söz'],
        ['card · collect', 'günün kartı ve koleksiyonun'],
        ['shop', 'shard\'larınla alabileceklerin']
      ]
    },
    {
      id: 'baglan',
      label: 'BAĞLAN',
      aliases: ['sosyal', 'connect'],
      brief: 'who · chat · wall',
      description: 'Sitedeki diğer insanlarla konuş, onlara iz bırak.',
      commands: [
        ['who', 'şu an kimler burada'],
        ['chat', 'canlı sohbet'],
        ['wall · mark', 'duvardaki izleri oku ya da iz bırak'],
        ['bottle', 'şişeyle mesaj yolla']
      ]
    },
    {
      id: 'sistem',
      label: 'SİSTEM',
      aliases: ['system', 'shell'],
      brief: 'pwd · ls · neden',
      description: 'Dosyalar, kısayollar ve terminalin nasıl çalıştığı.',
      commands: [
        ['pwd · ls · cat', 'neredesin, ne var, dosyayı oku'],
        ['man <komut>', 'bir komutu öğren'],
        ['neden <girdi>', 'bu komutu neden önerdiğini sor'],
        ['step <komut>', 'komutu çalıştırmaz, nasıl karar verdiğini gösterir'],
        ['keys', 'klavye kısayolları'],
        ['shell', 'meraklısına terminal kılavuzu']
      ]
    }
  ]);

  const CONTEXT_COMMANDS = Object.freeze({
    '/': Object.freeze(['look', 'help', 'map', 'open dossier', 'cd routes', 'cd notes', 'cd lab', 'cd ruins']),
    '/routes': Object.freeze(['look', 'open dossier', 'map', 'home']),
    '/lab': Object.freeze(['look', 'game guide', 'run logic', 'run signal', 'run ash', 'pipe', 'outrun']),
    '/notes': Object.freeze(['look', 'examine clues', 'take shard', 'open dossier']),
    '/system': Object.freeze(['look', 'whoami', 'memory', 'ps', 'help system']),
    '/vault': Object.freeze(['look', 'examine satir', 'wall', 'cd /']),
    '/core': Object.freeze(['look', 'examine gunluk', 'use shard on coolant', 'cd /']),
    '/atlas': Object.freeze(['look', 'examine harita', 'wall', 'cd /']),
    '/home': Object.freeze(['ls', 'cat about', 'pwd', 'cd /'])
  });

  const CORE_PRIORITY = Object.freeze([
    'help', 'look', 'map', 'home', 'open dossier', 'game guide', 'open oracle',
    'how to play', 'history', 'pwd', 'ls', 'man'
  ]);

  const editDistance = (left, right) => {
    if (Math.abs(left.length - right.length) > 2) return 99;
    const row = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let i = 1; i <= left.length; i += 1) {
      let diagonal = row[0];
      row[0] = i;
      for (let j = 1; j <= right.length; j += 1) {
        const previous = row[j];
        row[j] = Math.min(
          row[j] + 1,
          row[j - 1] + 1,
          diagonal + (left[i - 1] === right[j - 1] ? 0 : 1)
        );
        diagonal = previous;
      }
    }
    return row[right.length];
  };

  function createNavigator({
    normalizeCommand,
    getCwd,
    listRooms,
    getRoom,
    getObjective,
    getCommandDefinitions
  } = {}) {
    const dependencies = {
      normalizeCommand,
      getCwd,
      listRooms,
      getRoom,
      getObjective,
      getCommandDefinitions
    };
    const missing = Object.entries(dependencies)
      .filter(([, value]) => typeof value !== 'function')
      .map(([name]) => name);
    if (missing.length) {
      throw new TypeError(`createNavigator: zorunlu fonksiyonlar eksik: ${missing.join(', ')}`);
    }

    const normalized = (value) => normalizeCommand(String(value || ''));
    const commandDefinitions = () => {
      const value = getCommandDefinitions();
      return Array.isArray(value) ? value : [];
    };
    const currentPath = () => {
      const value = String(getCwd() || '/');
      return value.startsWith('/') ? value : `/${value}`;
    };
    const prodosPath = () => {
      const path = currentPath();
      return path === '/' ? '/CONVIVIUM' : `/CONVIVIUM${path.toUpperCase()}`;
    };

    const help = (topic = '') => {
      const key = normalized(topic);
      if (!key) {
        const objective = String(getObjective() || 'nerede olduğunu görmek için look yaz').trim();
        return [
          '] YARDIM',
          '',
          ...navigationIntentRegistry.map((intent) => `  ${`${intent.label}        `.slice(0, 9)}${intent.brief}`),
          `  BURADASIN ${prodosPath()}`,
          `  SIRADA ${objective}`,
          '  DAHASI help kesfet · HEPSİ help all',
          '  BİLMEDİĞİN KELİME whatis <terim> · apropos <kelime>',
          '  EKRANDA ÇİZEN kaz · tabaka · damar · okkam · step · iz',
          ']'
        ].join('\n');
      }

      const intent = navigationIntentRegistry.find((entry) =>
        entry.id === key || entry.aliases.some((alias) => normalized(alias) === key)
      );
      if (!intent) {
        return `help: "${topic}" diye bir başlık yok. şunlardan birini yaz: kesfet, oku, oyna, rituel, baglan, sistem, all`;
      }

      return [
        `] YARDIM / ${intent.label}`,
        '',
        `  ${intent.description}`,
        ...intent.commands.map(([command, description]) => `  ${`${command}                `.slice(0, 16)}${description}`),
        '',
        '  GERİ help',
        ']'
      ].join('\n');
    };

    const helpAll = () => {
      const definitions = commandDefinitions();
      const commands = [...new Map(definitions.map((entry) => [
        normalized(entry.command),
        String(entry.command || '').trim()
      ])).values()].filter(Boolean);
      const labelCount = definitions.reduce(
        (total, entry) => total + 1 + (Array.isArray(entry.aliases) ? entry.aliases.length : 0),
        0
      );
      const rows = [];
      let row = '  ';
      commands.forEach((command) => {
        const separator = row.trim() ? ' · ' : '';
        if (row.trim() && row.length + separator.length + command.length > 76) {
          rows.push(row);
          row = `  ${command}`;
        } else {
          row += `${separator}${command}`;
        }
      });
      if (row.trim()) rows.push(row);

      return [
        '] BÜTÜN KOMUTLAR',
        `  ${commands.length} KOMUT · ${labelCount} YAZILIŞ`,
        '',
        ...rows,
        '',
        '  BİR KOMUTU ÖĞREN man <komut> · YARDIM help',
        ']'
      ].join('\n');
    };

    const liveContextCommands = () => {
      const path = currentPath();
      const room = getRoom(path);
      const roomNavigation = Array.isArray(room?.navigation) ? room.navigation : [];
      const objects = room?.objects && typeof room.objects === 'object'
        ? Object.keys(room.objects)
        : [];
      const orderedObjects = objects.includes('buluntu')
        ? ['buluntu', ...objects.filter((name) => name !== 'buluntu')]
        : objects;
      const objectCommands = orderedObjects.slice(0, 3).map((name) => `examine ${name}`);
      return [...new Set([
        ...roomNavigation,
        ...(CONTEXT_COMMANDS[path] || ['look', 'help', 'map']),
        ...objectCommands,
        'help'
      ].map(String))];
    };

    const addCandidate = (candidates, item) => {
      if (!item?.value || item.score < 0) return;
      const key = normalized(item.value);
      if (!key) return;
      const existing = candidates.get(key);
      if (!existing || item.score > existing.score) candidates.set(key, item);
    };

    const parameterCandidates = (query, candidates) => {
      const rooms = listRooms();
      const roomList = Array.isArray(rooms) ? rooms : [];
      if (query === 'cd' || query.startsWith('cd ')) {
        roomList.forEach((path, index) => {
          const clean = String(path || '').replace(/^\//, '');
          const value = path === '/' ? 'cd /' : `cd ${clean}`;
          if (normalized(value).startsWith(query)) {
            addCandidate(candidates, { value, description: 'başka bir oda', reason: 'tamamla', score: 1200 - index });
          }
        });
      }

      const room = getRoom(currentPath());
      const objects = room?.objects && typeof room.objects === 'object' ? Object.keys(room.objects) : [];
      if (query === 'examine' || query.startsWith('examine ')) {
        objects.forEach((name, index) => {
          const value = `examine ${name}`;
          if (normalized(value).startsWith(query)) {
            addCandidate(candidates, { value, description: 'buradaki bir iz', reason: 'baglam', score: 1200 - index });
          }
        });
      }

      if (query === 'help' || query.startsWith('help ')) {
        navigationIntentRegistry.forEach((intent, index) => {
          const value = `help ${intent.id}`;
          if (normalized(value).startsWith(query)) {
            addCandidate(candidates, { value, description: `${intent.label.toLocaleLowerCase('tr-TR')} yardımı`, reason: 'tamamla', score: 1200 - index });
          }
        });
        if (normalized('help all').startsWith(query)) {
          addCandidate(candidates, { value: 'help all', description: 'bütün komutlar', reason: 'tamamla', score: 1100 });
        }
      }

      if (query === 'man' || query.startsWith('man ')) {
        commandDefinitions().forEach((entry, index) => {
          const value = `man ${entry.command}`;
          if (normalized(value).startsWith(query)) {
            addCandidate(candidates, { value, description: 'komut kılavuzu', reason: 'tamamla', score: 1200 - index });
          }
        });
      }
    };

    // Saf karar sozlesmesi: karar {value, why} dondurur.
    // `why` her etkenin skora katkisini tasir; `neden` komutu bunu oldugu gibi basar.
    // Gerekce sonradan uretilen bir aciklama degil, kararin kendi kaydidir.
    const matchCommand = (entry, query, contextRank) => {
      const command = normalized(entry.command);
      const aliases = Array.isArray(entry.aliases) ? entry.aliases.map(normalized) : [];
      let score = -1;
      let reason = '';
      const why = [];
      const note = (etken, deger, katki) => why.push({ etken, deger, katki });

      if (command === query) {
        score = 1600;
        reason = 'hazir';
        note('tam eslesme', command, 1600);
      } else if (command.startsWith(query)) {
        score = 800;
        reason = 'tamamla';
        note('komut oneki', `${query}...`, 800);
      } else if (query.length >= 2 && command.split(' ').some((word) => word.startsWith(query))) {
        score = 690;
        reason = 'tamamla';
        note('kelime oneki', query, 690);
      } else if (aliases.some((alias) => alias === query)) {
        score = 1400;
        reason = 'esanlamli';
        note('alias tam eslesme', query, 1400);
      } else if (aliases.some((alias) => alias.startsWith(query))) {
        score = 700;
        reason = 'esanlamli';
        note('alias oneki', query, 700);
      } else if (query.length >= 2 && aliases.some((alias) => alias.includes(query))) {
        score = 560;
        reason = 'esanlamli';
        note('alias icerir', query, 560);
      } else if (query.length >= 3 && !query.includes(' ')) {
        const correctionTerms = [command, ...aliases]
          .map((label) => label.split(' ')[0])
          .filter(Boolean);
        const distance = Math.min(...correctionTerms.map((term) => editDistance(term, query)));
        if (distance <= 2) {
          score = 430 - (distance * 10);
          reason = 'duzelt';
          note('yazim mesafesi', `${distance} harf`, score);
        }
      }

      if (score < 0) return null;
      if (contextRank.has(command)) {
        const bonus = 220 - Math.min(contextRank.get(command), 20);
        score += bonus;
        note('bulundugun baglam', `sira ${contextRank.get(command) + 1}`, bonus);
      }
      const coreIndex = CORE_PRIORITY.indexOf(command);
      if (coreIndex >= 0) {
        const bonus = 100 - coreIndex;
        score += bonus;
        note('cekirdek komut', `sira ${coreIndex + 1}`, bonus);
      }
      return {
        value: entry.command,
        description: entry.description || 'terminal komutu',
        reason,
        score,
        why: Object.freeze(why)
      };
    };

    const suggest = (raw, { limit = 3 } = {}) => {
      const query = normalized(raw);
      if (!query) return Object.freeze([]);
      const safeLimit = Math.max(1, Math.min(3, Number(limit) || 3));
      const candidates = new Map();
      const contextCommands = liveContextCommands();
      const contextRank = new Map(contextCommands.map((command, index) => [normalized(command), index]));

      contextCommands.forEach((value, index) => {
        const command = normalized(value);
        if (command.startsWith(query)) {
          addCandidate(candidates, {
            value,
            description: 'buraya uygun',
            reason: 'baglam',
            score: 1300 - index,
            why: Object.freeze([{ etken: 'bulundugun oda', deger: `sira ${index + 1}`, katki: 1300 - index }])
          });
        }
      });
      parameterCandidates(query, candidates);
      commandDefinitions().forEach((entry) => addCandidate(candidates, matchCommand(entry, query, contextRank)));

      const ranked = [...candidates.values()];
      const hasDirectMatch = ranked.some((item) => item.reason !== 'duzelt');
      const result = ranked
        .filter((item) => !hasDirectMatch || item.reason !== 'duzelt')
        .sort((left, right) => right.score - left.score || left.value.length - right.value.length || left.value.localeCompare(right.value))
        .slice(0, safeLimit)
        .map((item) => Object.freeze({
          ...item,
          why: Object.freeze(item.why || [])
        }));
      return Object.freeze(result);
    };

    const correct = (raw) => {
      const words = normalized(raw).split(' ').filter(Boolean);
      const first = words[0] || '';
      if (first.length < 3 || words.length > 3) return null;
      const correction = suggest(first, { limit: 3 })
        .find((item) => item.reason === 'duzelt');
      if (!correction) return null;
      if (words.length === 1) return correction.value;
      const canonicalFirst = normalized(correction.value).split(' ')[0];
      return [canonicalFirst, ...words.slice(1)].join(' ');
    };

    return Object.freeze({ help, helpAll, suggest, correct });
  }

  root.navigationIntentRegistry = navigationIntentRegistry;
  root.createNavigator = createNavigator;
})();
