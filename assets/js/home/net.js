/**
 * Convivium - /net "Sinyal Agi" (ag-kesif bulmacasi) - FAZ 1 + FAZ 2
 *
 * FAZ 1: nmap/connect + sifresiz cihazlarda ls/cat/cd.
 * FAZ 2: sifre bilmece zinciri (pass/hint), Wake-on-LAN (wake), kalici ilerleme.
 * FAZ 3 (yakinda): kasa dugumu + indirilebilir hologram ekran koruyuculari.
 *
 * Deterministik + cevrimdisi (ruins/dream deseni): online durumu zaman-dilimi
 * hash'iyle uretilir. Canli/dekor dugumler o an online kullanici handle'larindan
 * (yetmezse uydurma). TUM icerik kurgusal; gercek kullanici verisi kullanilmaz.
 *
 * createNet({ now, getOnlineHandles }) -> { roomExtension, vfsMount, scan,
 *   connect, pass, wake, hint, disconnect, isConnected, pendingAuth, ls, cd,
 *   cat, status }
 */
(() => {
  'use strict';
  const root = window.ConviviumHome = window.ConviviumHome || {};

  const BUCKET_MS = 10 * 60 * 1000;   // 10 dk online penceresi
  const STORE_KEY = 'convivium.net.progress';
  const hash = (str) => {
    let h = 2166136261 >>> 0;
    const s = String(str);
    for (let i = 0; i < s.length; i += 1) h = (Math.imul(h ^ s.charCodeAt(i), 16777619)) >>> 0;
    return h >>> 0;
  };
  // Sifre/MAC eslesmesi: harf/rakam disi her seyi at ("1.618"==="1618", MAC nokta/iki-nokta serbest).
  const normPass = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  // --- Cihazlar. tree: string=dosya, nesne=klasor. auth yoksa sifresiz. ---
  const FIXED_DEVICES = [
    {
      id: 'cvm-relay', ip: '10.13.0.1', mac: '00:CV:M0:00:01', host: 'CVM-RELAY',
      kind: 'altyapi', alwaysOn: true, onlineChance: 100,
      tree: {
        'README.txt': [
          'CONVIVIUM RELAY // bütün ağ buradan geçiyor.',
          'Ağ: 10.13.0.0/16. nmap yazıp tara, connect <ip> yazıp bağlan.',
          'Bazı cihazlar kilitli. Şifreleri başka cihazlardaki notlarda yazıyor.',
          'Zincirin ilk halkası kamera (CAM-BALKON, 10.13.0.7).',
          'Hiç cevap vermeyen bir kasa da var: 10.13.13.66 (ödül içinde, kilitli).'
        ].join('\n'),
        'relay.log': [
          '[00:00] bağlantı kuruldu, hat sağlam',
          '[--:--] not: GSM-TEL uykuda, biri onu uyandırmaya çalışıyor',
          '[--:--] uyarı: bunu okuyan biri fazla meraklı.'
        ].join('\n')
      }
    },
    {
      id: 'aura-node', ip: '10.13.0.2', mac: '00:CV:M0:00:02', host: 'AURA-NODE',
      kind: 'dugum', alwaysOn: false, onlineChance: 85,
      tree: {
        notlar: {
          'gunluk.txt': [
            'günlük // aura',
            'kameranın (CAM-BALKON) şifresini unuttum ama kendime bir ipucu bıraktım:',
            '  "altın değer" -- matematikteki o meşhur oran. ~1,6, noktasız yaz.',
            'galiba her gece aynı rüyayı görüyoruz: dream. kapısı açık olan: /ruins.'
          ].join('\n'),
          'aklima-gelenler.txt': 'ses kesilince de devam ediyor.\nsessizlik de duyuluyor.'
        },
        bos: {},
        'imza.txt': 'AURA-NODE burada. geçerken bir selam ver: chat.'
      }
    },
    {
      id: 'kiosk-guest', ip: '10.13.4.7', mac: '00:CV:M0:04:07', host: 'KIOSK-GUEST',
      kind: 'kiosk', alwaysOn: false, onlineChance: 62,
      tree: {
        'foto.jpg': [
          '[ fotoğraf: karanlık bir odada eski bir terminal ]',
          '   .----------------.',
          '   |  > _           |',
          '   |________________|',
          'altında yazıyor: "ilk giriş: 03.07" -- bir doğum günü mü? kimin, bilinmiyor.',
          '(not: bazı cihazların şifresi bir doğum günüdür -> 0307)'
        ].join('\n'),
        'ziyaretci-defteri.txt': [
          'ZİYARETÇİ DEFTERİ (herkes yazabilir)',
          '- buradan geçen herkes bir iz bırakıyor. şifre yok, gizli bir şey de yok',
          '- devamını merak ediyorsan ağı taramayı sürdür'
        ].join('\n')
      }
    },
    // --- Kilitli zincir ---
    {
      id: 'cam-balkon', ip: '10.13.0.7', mac: '00:CV:MC:07:07', host: 'CAM-BALKON',
      kind: 'kamera', alwaysOn: true, onlineChance: 100,
      auth: {
        password: '1618',
        hint: '"Altın değer" altın orandır: ~1.618. Noktasız yaz: 1618.',
        hint2: 'Altın oranın ilk dört rakamı, nokta yok. (1-6-1-8)'
      },
      tree: {
        'goruntu.jpg': [
          '[ kamera: boş balkon, gece. sağ altta saat 03:07 ]',
          '(kıpırdayan yok, aynı kayıt dönüp duruyor.)'
        ].join('\n'),
        'gsm.txt': [
          'ağ notu // kamera',
          'NAS-EV (10.13.0.11) şifresi: 3\'ten 7\'ye kadar olan rakamlar, sırayla.',
          '  yani: 3,4,5,6,7 -> bitişik.',
          'bir de uykuda bir telefon var (GSM-TEL). nasıl uyanacağı NAS\'ta yazıyor.'
        ].join('\n')
      }
    },
    {
      id: 'nas-ev', ip: '10.13.0.11', mac: '00:CV:MN:00:11', host: 'NAS-EV',
      kind: 'depolama', alwaysOn: true, onlineChance: 100,
      auth: {
        password: '34567',
        hint: 'CAM-BALKON\'daki not: "3\'ten 7\'ye kadar olan rakamlar, sırayla".',
        hint2: 'Sırayla 3,4,5,6,7. Boşluk bırakmadan yaz: 34567.'
      },
      tree: {
        'hesaplar.xlsx': [
          '+-----------------------------------------------+',
          '| HESAPLAR.xlsx (yalnızca okunur)               |',
          '+----------------+---------------+--------------+',
          '| cihaz          | durum         | not          |',
          '+----------------+---------------+--------------+',
          '| CAM-BALKON     | açıldı        | 1618         |',
          '| NAS-EV         | buradasın     | 34567        |',
          '| GSM-TEL        | UYKUDA        | önce uyandır |',
          '| ???-KASA       | kilitli       | en sona      |',
          '+----------------+---------------+--------------+'
        ].join('\n'),
        'oku-beni.txt': [
          'GSM-TEL uykuda (offline).',
          'Uyandırmak için: wake 5A:0F:13:07:07',
          'Uyanınca şifresi bir DOĞUM günü (kioskta gördün: 03.07 -> 0307).'
        ].join('\n')
      }
    },
    {
      id: 'gsm-tel', ip: '10.13.7.7', mac: '5A:0F:13:07:07', host: 'GSM-TEL',
      kind: 'telefon', alwaysOn: false, onlineChance: 0, wakeable: true,
      auth: {
        password: '0307',
        hint: 'Şifre bir DOĞUM günü. Kiosktaki fotoğrafta yazan tarih: 03.07 -> 0307.',
        hint2: '3 Temmuz -> önce gün, sonra ay: 0307.'
      },
      tree: {
        'mesajlar.txt': [
          'GSM-TEL // açıldı',
          'Sona yaklaştın: 1618 -> 34567 -> uyandır -> 0307.',
          '',
          'SON CİHAZ: gizli kasa 10.13.13.66. O da uykuda.',
          '  uyandır -> wake C0:FF:EE:13:66',
          '  son şifre -> bulduğun iki şifrenin TOPLAMI: 1618 + 0307 = ?',
          '',
          'Kasadaki ödül: indirebileceğin hologram ekran koruyucular.'
        ].join('\n')
      }
    },
    // --- Kasa (Faz 3 odulu): uyku + son sifre (1618+0307=1925) -> ekran koruyucular ---
    {
      id: 'holo-kasa', ip: '10.13.13.66', mac: 'C0:FF:EE:13:66', host: 'HOLO-KASA',
      kind: 'kasa', alwaysOn: false, onlineChance: 0, wakeable: true, hidden: true,
      auth: {
        password: '1925',
        hint: 'Bulduğun iki şifreyi topla: 1618 + 0307.',
        hint2: '1618 + 0307 = 1925.'
      },
      downloads: {
        'holo-saver-terminal.html': '/assets/savers/holo-saver-terminal.html',
        'holo-saver-gameboy.html': '/assets/savers/holo-saver-gameboy.html',
        'holo-saver-drone.html': '/assets/savers/holo-saver-drone.html'
      },
      tree: {
        'TEBRIKLER.txt': [
          '>>> HOLO-KASA AÇILDI <<<',
          'Zinciri baştan sona çözdün. Eline sağlık, gezgin.',
          'Ödülün: /paylasim/ekran-koruyucu/ içindeki hologramları indirebilirsin.',
          'Her biri tam ekranda dönen yeşil bir hologram. Windows\'ta da Mac\'te de çalışıyor.'
        ].join('\n'),
        paylasim: {
          'ekran-koruyucu': {
            'README.txt': [
              'HOLOGRAM EKRAN KORUYUCULAR (HTML dosyası, internetsiz de çalışır)',
              '',
              'İndir:  download <dosya>',
              '  örnek: download holo-saver-terminal.html',
              '',
              'Kullan: indirdiğin .html dosyasına çift tıkla, sonra ekrana tıkla (tam ekran olur).',
              '  Windows: F11 de tam ekran yapar. Mac: yeşil düğme ya da Ctrl+Cmd+F.',
              '  Çıkış: Esc.',
              '',
              'Not: bunlar gerçek .scr/.saver dosyası değil, HTML. Her yerde açılır,',
              'güvenlidir, internet istemez.'
            ].join('\n'),
            'holo-saver-terminal.html': 'Kapanmayan Terminal hologramı, döner. İndir: download holo-saver-terminal.html',
            'holo-saver-gameboy.html': 'El konsolu hologramı, döner. İndir: download holo-saver-gameboy.html',
            'holo-saver-drone.html': 'Sahipsiz drone hologramı, döner. İndir: download holo-saver-drone.html'
          }
        }
      }
    }
  ];

  const FAB_HANDLES = [
    'nightowl', 'driftsignal', 'staticbloom', 'ghostpixel', 'lowbattery',
    'neonfog', 'carrierlost', 'dusktrace', 'modemhum', 'coldsolder',
    'baudrate', 'nullpointer', 'phosphor', 'deadpixel', 'signalfade'
  ];
  const sanitizeHandle = (raw) => String(raw || '')
    .replace(/^wanderer-/i, '').replace(/[^a-z0-9_]/gi, '').slice(0, 14).toLowerCase();

  function createNet({ now, getOnlineHandles, triggerDownload } = {}) {
    const nowFn = typeof now === 'function' ? now : () => Date.now();
    const onlineFn = typeof getOnlineHandles === 'function' ? getOnlineHandles : () => [];
    const dl = typeof triggerDownload === 'function' ? triggerDownload : () => {};
    const store = (typeof localStorage !== 'undefined') ? localStorage : null;

    // Kalici ilerleme: kirilan + uyandirilan cihazlar
    const loadProgress = () => {
      try { const p = JSON.parse(store?.getItem(STORE_KEY) || '{}'); return { cracked: new Set(p.cracked || []), woken: new Set(p.woken || []) }; }
      catch { return { cracked: new Set(), woken: new Set() }; }
    };
    const progress = loadProgress();
    const saveProgress = () => {
      try { store?.setItem(STORE_KEY, JSON.stringify({ cracked: [...progress.cracked], woken: [...progress.woken] })); } catch { /* yok say */ }
    };

    let connected = null;    // erisim saglanmis cihaz
    let pending = null;      // kilitli, kimlik bekleyen cihaz
    let attempts = 0;        // pending icin yanlis deneme sayaci
    let cwd = [];

    const bucket = () => Math.floor(nowFn() / BUCKET_MS);
    const isOnline = (dev, b = bucket()) => Boolean(
      dev.alwaysOn || (dev.wakeable && progress.woken.has(dev.id)) || (dev.onlineChance > 0 && (hash(dev.id + ':' + b) % 100) < dev.onlineChance)
    );

    const lastSeen = (dev) => {
      const b = bucket();
      for (let i = 1; i <= 288; i += 1) {
        if (isOnline(dev, b - i)) {
          const dk = i * 10;
          if (dk < 60) return dk + ' dk önce';
          const sa = Math.floor(dk / 60);
          return sa < 24 ? sa + ' sa önce' : Math.floor(sa / 24) + ' gün önce';
        }
      }
      return 'bir süre önce';
    };

    const decoys = () => {
      const b = bucket();
      const seen = new Set(); const handles = [];
      (onlineFn() || []).forEach((h) => { const s = sanitizeHandle(h); if (s && !seen.has(s)) { seen.add(s); handles.push(s); } });
      const target = 9 + (hash('count:' + Math.floor(b / 6)) % 6);
      let fi = hash('fab:' + Math.floor(b / 6)) % FAB_HANDLES.length;
      while (handles.length < target) { const s = FAB_HANDLES[fi % FAB_HANDLES.length]; fi += 1; if (!seen.has(s)) { seen.add(s); handles.push(s); } if (fi > FAB_HANDLES.length * 2) break; }
      return handles.map((name) => {
        const g = hash(name);
        return { id: 'wl-' + name, ip: '10.13.' + (5 + (g % 18)) + '.' + (2 + (g % 250)), mac: 'WL:' + (g % 100), host: '@' + name, kind: 'gezgin', decoy: true, alwaysOn: true };
      });
    };

    const allDevices = () => [...FIXED_DEVICES.map((d) => ({ ...d, decoy: false })), ...decoys()];
    // Gizli/kilitli dugumun tarama gorunumu: kirilana kadar "??? [gizli]".
    const shownHost = (d) => (d.hidden && !progress.cracked.has(d.id)) ? '??? [gizli]' : d.host;
    const findByIp = (ip) => allDevices().find((d) => d.ip === String(ip).trim());
    const findByMac = (mac) => allDevices().find((d) => d.mac && normPass(d.mac) === normPass(mac));

    // --- dosya agaci (normalize-uyumlu eslesme) ---
    const norm = (s) => String(s || '').toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[._-]+/g, ' ').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const findKey = (dir, target) => { if (!dir) return null; const t = norm(target); return Object.keys(dir).find((k) => norm(k) === t) || null; };
    const nodeAt = (path) => path.reduce((n, seg) => (n && typeof n[seg] === 'object' ? n[seg] : null), connected ? connected.tree : null);
    const promptPath = () => '/' + cwd.join('/');

    const enter = (d) => { connected = d; pending = null; attempts = 0; cwd = []; return [`▸ bağlandın: ${d.host} (${d.ip})`, `] net:${d.host}$ ls`, ls('')].join('\n'); };

    const scan = () => {
      const b = bucket();
      const rows = allDevices().map((d) => {
        const on = isOnline(d, b);
        const hiddenUncracked = d.hidden && !progress.cracked.has(d.id);
        const durum = on ? '● ONLINE ' : '○ OFFLINE';
        const son = on ? '—' : lastSeen(d);
        const lock = (d.auth && !hiddenUncracked) ? (progress.cracked.has(d.id) ? ' [+]' : ' [!]') : '';
        const tag = d.decoy ? '(gezgin)' : hiddenUncracked ? '(???)' : '(cihaz)';
        const wake = (!on && !d.decoy) ? '  [wake]' : '';
        return `  ${d.ip.padEnd(12)} ${(shownHost(d) + lock).padEnd(16)} ${durum}  ${son.padEnd(11)} ${tag}${wake}`;
      });
      const online = allDevices().filter((d) => isOnline(d, b)).length;
      return [
        `  convivium ağı taranıyor 10.13.0.0/16 ........ ${allDevices().length} cihaz (${online} online)`,
        '', '  IP           HOST             DURUM     SON GÖRÜLME', ...rows, '',
        '  [!] şifreli · [+] çözdün · bağlan: connect <ip> · uyandır: wake <mac> · şifre: pass <şifre>'
      ].join('\n');
    };

    const connect = (ipRaw) => {
      const ip = String(ipRaw || '').trim();
      if (!ip) return 'connect: şöyle yaz: connect <ip>   (önce nmap)';
      const d = findByIp(ip);
      if (!d) return `connect: ${ip} ağda görünmüyor. önce nmap yaz`;
      const host = shownHost(d);
      if (!isOnline(d)) {
        if (d.wakeable) return `connect: ${host} (${ip}) OFFLINE -- uykuda.${d.hidden ? ' MAC adresini cihazlardaki notlardan birinde bulacaksın.' : ` uyandır: wake ${d.mac}`}`;
        return `connect: ${host} (${ip}) OFFLINE -- son görülme ${lastSeen(d)}.`;
      }
      if (d.decoy) return `connect: ${host} (${ip}) -- bağlanamadın, açık kapısı yok. (şu an sitede olan bir gezgin)`;
      if (!d.auth || progress.cracked.has(d.id)) return enter(d);
      // kilitli, henuz kirilmamis -> kimlik bekle
      pending = d; attempts = 0;
      return [`connect: ${host} (${ip}) -- ŞİFRE İSTİYOR`, `  ipucu: ${d.auth.hint}`, '  dene: pass <şifre>   ·   ipucu: hint'].join('\n');
    };

    const pass = (attemptRaw) => {
      if (!pending) return 'pass: önce kilitli bir cihaza bağlan (connect).';
      const attempt = String(attemptRaw || '').trim();
      if (!attempt) return `pass: şöyle yaz: pass <şifre>   (${pending.host})`;
      if (normPass(attempt) === normPass(pending.auth.password)) {
        progress.cracked.add(pending.id); saveProgress();
        const d = pending;
        return ['  >> ACCESS GRANTED <<', enter(d)].join('\n');
      }
      attempts += 1;
      const extra = attempts >= 2 ? `\n  ipucu (2): ${pending.auth.hint2 || pending.auth.hint}` : '';
      return `  X ACCESS DENIED (${pending.host}). yanlış deneme: ${attempts}.${extra}\n  tekrar: pass <şifre>  ·  ipucu: hint`;
    };

    const wake = (macRaw) => {
      const mac = String(macRaw || '').trim();
      if (!mac) return 'wake: şöyle yaz: wake <mac>   (uykudaki cihazı uyandırır)';
      const d = findByMac(mac);
      if (!d) return `wake: ${mac} bu ağda yok. (MAC adresini cihazlardaki notlarda ara)`;
      if (d.vaultLocked || d.decoy) return `wake: ${d.host} bu yolla uyandırılamıyor.`;
      if (isOnline(d)) return `wake: ${d.host} zaten açık.`;
      if (!d.wakeable) return `wake: ${d.host} cevap vermiyor.`;
      progress.woken.add(d.id); saveProgress();
      return `  ▸ uyandırma sinyali gönderildi -> ${d.host} (${d.ip}) UYANDI. artık açık. (connect ${d.ip})`;
    };

    const hint = () => {
      if (!pending) return null;   // net baglami yok -> normal ipucu komutu calissin
      const h = attempts >= 2 && pending.auth.hint2 ? pending.auth.hint2 : pending.auth.hint;
      return `ipucu (${pending.host}): ${h}\n  dene: pass <şifre>`;
    };

    const disconnect = () => {
      if (!connected && !pending) return 'disconnect: zaten bir cihaza bağlı değilsin. (net odasındasın)';
      const h = (connected || pending).host; connected = null; pending = null; attempts = 0; cwd = [];
      return `▸ ${h} bağlantısı kapandı, net odasına döndün. (nmap)`;
    };

    const isConnected = () => connected !== null;
    const pendingAuth = () => pending !== null;

    const ls = () => {
      if (!connected) return 'ls: bir cihaza bağlı değilsin. (nmap / connect <ip>)';
      const dir = nodeAt(cwd); if (!dir) return 'ls: böyle bir klasör yok.';
      const keys = Object.keys(dir);
      if (!keys.length) return `] net:${connected.host}:${promptPath()}$  (boş klasör · geri: cd /)`;
      const listed = keys.map((k) => (typeof dir[k] === 'object' ? k + '/' : k)).join('   ');
      const hint = [
        keys.some((k) => typeof dir[k] === 'string') ? 'oku: cat <dosya>' : '',
        keys.some((k) => typeof dir[k] === 'object') ? 'gir: cd <klasör>' : ''
      ].filter(Boolean).join(' · ');
      return `] net:${connected.host}:${promptPath()}$\n  ${listed}${hint ? `\n  (${hint})` : ''}`;
    };
    const cd = (targetRaw) => {
      if (!connected) return 'cd: bir cihaza bağlı değilsin.';
      const target = String(targetRaw || '').trim();
      if (target === '' || target === '/' || target === '~' || target === '..' || norm(target) === '') { cwd = []; return `] net:${connected.host}:/$  (en üst)`; }
      const dir = nodeAt(cwd); const key = findKey(dir, target);
      if (key && typeof dir[key] === 'object') { cwd = [...cwd, key]; return `] net:${connected.host}:${promptPath()}$`; }
      if (key && typeof dir[key] === 'string') return `cd: ${key} bir dosya, klasör değil. (cat ${key})`;
      return `cd: ${target} yok. (ls ile bak)`;
    };
    const cat = (targetRaw) => {
      if (!connected) return 'cat: bir cihaza bağlı değilsin.';
      const target = String(targetRaw || '').trim();
      if (!target) return 'cat: şöyle yaz: cat <dosya>';
      const dir = nodeAt(cwd); const key = findKey(dir, target); const v = key ? dir[key] : undefined;
      if (typeof v === 'string') return v;
      if (typeof v === 'object') return `cat: ${key} bir klasör. (cd ${key})`;
      return `cat: ${target} bulunamadı. (ls ile bak)`;
    };

    const download = (fileRaw) => {
      if (!connected) return 'download: bir cihaza bağlı değilsin.';
      if (!connected.downloads) return 'download: bu cihazda indirilecek bir şey yok.';
      const file = String(fileRaw || '').trim();
      if (!file) return `download: şöyle yaz: download <dosya>   (ls: /paylasim/ekran-koruyucu)`;
      const key = Object.keys(connected.downloads).find((k) => norm(k) === norm(file));
      if (!key) return `download: ${file} yok. (ls ile bak)`;
      dl(connected.downloads[key], key);
      return `  ▸ indiriliyor: ${key}\n  Açmak için çift tıkla, sonra ekrana tıkla (tam ekran). Çıkış: Esc. (Windows + Mac)`;
    };

    const status = () => (connected
      ? `net: ${connected.host} (${connected.ip}) bağlısın, bulunduğun yer ${promptPath()}`
      : pending ? `net: ${pending.host} şifre bekliyor (pass <şifre>)` : 'net: bir cihaza bağlı değilsin. nmap yazıp cihazlara bak.');

    const roomExtension = Object.freeze({
      path: '/net', title: 'Sinyal Ağı',
      room: {
        look: [
          'Convivium\'un ağındasın (10.13.0.0/16). Burada gezginler ve sitenin cihazları var.',
          'Tara: nmap. Bağlan: connect <ip>. Kilitliyse: pass <şifre> (ipucu: hint).',
          'Uyuyanı uyandır: wake <mac>. Bir yerde gizli bir kasa var.'
        ].join(' '),
        objects: {
          tarama: 'Çevredeki cihazları gösterir (açık, kapalı, kilitli). Yaz: nmap',
          dugum: 'Açık bir cihaza bağlan: connect <ip>. Şifreliyse: pass <şifre>',
          kilit: 'Şifreler başka cihazlardaki notlarda. İlk halka: CAM-BALKON (ipucu: altın değer).',
          kasa: 'Gizli kasa: 10.13.13.66. Zinciri çöz, uyandır, aç. Ödülü indirebileceğin hologram ekran koruyucular (download).'
        },
        navigation: ['nmap', 'connect <ip>', 'pass <deneme>', 'wake <mac>', 'cd /']
      }
    });
    const vfsMount = Object.freeze({
      path: '/net', files: ['README'],
      documents: {
        README: [
          'SİNYAL AĞI // /net -- Convivium ağı 10.13.0.0/16', '',
          '  nmap          çevredeki cihazları tara',
          '  connect <ip>  bir cihaza bağlan',
          '  pass <şifre>  kilitli cihazın şifresini dene (ipucu: hint)',
          '  wake <mac>    uyuyan cihazı uyandır',
          '  ls / cat / cd bağlandığın cihazın dosyalarında gez  ·  disconnect: çık', '',
          'İlk halka: CAM-BALKON (10.13.0.7). İpucu bir notta: "altın değer".'
        ].join('\n')
      }
    });

    return Object.freeze({
      roomExtension, vfsMount, scan, connect, pass, wake, hint, disconnect, download,
      isConnected, pendingAuth, ls, cd, cat, status,
      _isOnline: isOnline, _allDevices: allDevices
    });
  }

  root.createNet = createNet;
})();
