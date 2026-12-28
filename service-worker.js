/**
 * Convivium - Service Worker
 * Offline destek ve cache yonetimi
 */

const CACHE_NAME = 'convivium-v325';
const OFFLINE_URL = '/offline.html';

// Cache'lenecek dosyalar
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/games/ash-runner.html',
  '/games/ash-runner-2.html',
  '/games/crude-buster.html',
  // Crude Buster sprite sheet'leri (8 dosya / ~1,2 MB) BILEREK precache DISI.
  // Her ilk ziyaretci onlari indiriyordu; oysa yalniz oyunu oynayanin isine
  // yarar. Calisma ani cache'i (stale-while-revalidate) ilk oynayista zaten
  // saklar, yani cevrimdisi oynanabilirlik ilk oynayistan sonra korunur.
  // Hic oynamayan 1,2 MB indirmez.
  // Dort Saniye'nin three.js'i ve dokulari (~1 MB) da ayni nedenle precache disi.
  '/games/dort-saniye.html',
  '/games/tik-isil.html',
  '/games/kul-hatti-neo.html',
  '/games/cyberpunk-logic-game.html',
  '/games/neon-river.html',
  '/games/neon-serpent.html',
  '/games/three-body-signal.html',
  '/games/universe-2.html',
  '/games/yanki-protokolu.html',
  '/pages/makaleler.html',
  '/pages/ozgecmisim.html',
  '/pages/changelog.html',
  '/account/auth.html',
  '/account/dashboard.html',
  '/admin/',
  '/oracle/',
  '/holo/',
  '/arsiv/',
  '/tools/barista.html',
  '/tools/bartender.html',
  '/tools/bugy-studio.html',
  '/tools/dart-skorbord.html',
  '/tools/demir-at.html',
  '/tools/ekol-aynasi.html',
  '/tools/paradox-terminal.html',
  '/tools/the-realists-bar.html',
  '/offline.html',
  '/assets/css/common.css',
  '/assets/css/kenar.css',
  '/assets/css/animations.css',
  '/assets/css/components.css?v=39',
  '/assets/css/dart-dashboard.css?v=6',
  '/assets/css/dashboard.css?v=1',
  '/assets/css/articles.css?v=8',
  '/assets/css/dart-skorbord.css?v=6',
  '/assets/css/arcade-kit.css?v=36',
  '/assets/css/neon-sheep.css?v=31',
  '/assets/css/bugy-v4.css?v=7',
  '/assets/css/bugy-cinema.css?v=3',
  '/assets/css/bugy-pet.css?v=8',
  '/assets/css/deb-companion.css?v=2',
  '/assets/css/home.css?v=57',
  '/assets/css/bugy-studio.css?v=3',
  '/assets/css/demir-at.css?v=2',
  '/assets/js/lazy-load.js',
  '/assets/js/theme.js',
  '/assets/js/utils.js',
  '/assets/js/arcade-kit.js?v=32',
  '/assets/js/neon-sheep.js?v=30',
  '/assets/js/bugy-v2.js?v=3',
  '/assets/js/bugy-v3-loader.js?v=8',
  '/assets/js/bugy-v4.js?v=14',
  '/assets/js/bugy-v4-cinema.js?v=5',
  '/assets/js/bugy-pet.js?v=17',
  '/assets/js/deb-companion.js?v=5',
  '/assets/js/home/routes.js?v=8',
  '/assets/js/home/route-commands.js?v=5',
  '/assets/js/home/guide-commands.js?v=2',
  '/assets/js/home/lazy.js?v=1',
  '/assets/js/home/power.js?v=1',
  '/assets/js/home/ruins.js?v=4',
  '/assets/js/home/tortu.js?v=6',
  '/assets/js/home/sigil.js?v=1',
  '/assets/js/home/lambda.js?v=2',
  '/assets/js/home/lab-terminal.js?v=2',
  '/assets/js/home/not-defteri.js?v=1',
  '/assets/js/home/bugy-harf.js?v=1',
  '/assets/js/home/iz.js?v=2',
  '/assets/js/home/arsiv.js?v=2',
  '/assets/js/home/okkam.js?v=4',
  '/assets/js/home/glossary.js?v=2',
  '/assets/js/home/viz.js?v=4',
  '/assets/js/home/pulse.js?v=4',
  // ux.js precache'te OLMAK ZORUNDA: command-shell HTML'de `inert` basliyor
  // ve o niteligi kaldiran tek sey bu modul. Cevrimdisi yuklenemezse
  // terminal hic acilmaz — yazilamaz, komut kosmaz, gate dugmeleri de islemez.
  '/assets/js/home/ux.js?v=2',
  '/assets/js/home/filiz.js?v=3',
  '/assets/js/home/net.js?v=5',
  '/assets/js/home/ritual-pulse.js?v=2',
  '/assets/js/home/dreams.js?v=2',
  '/assets/js/home/world.js?v=4',
  '/assets/js/home/economy.js?v=2',
  '/assets/js/home/shop.js?v=2',
  '/assets/js/home/world-actions.js?v=2',
  '/assets/js/home/vfs.js?v=5',
  '/assets/js/home/navigator.js?v=15',
  '/assets/js/home/pipe-90.js?v=2',
  '/assets/js/home/outrun-86.js?v=2',
  '/assets/js/home/screen-saver.js?v=4',
  '/assets/js/canli-sayac.js?v=1',
  '/assets/js/home/presence.js?v=5',
  '/assets/js/home/coop-gate.js?v=2',
  '/assets/js/home/night-mode.js?v=1',
  '/assets/js/home/radio.js?v=2',
  '/assets/js/home/chat.js?v=6',
  '/assets/js/home/chat-symbols.js?v=2',
  '/assets/js/home/chat-deck.js?v=9',
  '/assets/js/sfx.js?v=22',
  '/assets/js/home-protocol.js?v=116',
  '/assets/js/bugy-studio.js?v=7',
  '/assets/js/service-worker-register.js?v=5',
  '/assets/js/origin-beacon.js?v=1',
  '/assets/vendor/kenney/roguelike-characters/roguelikeChar_transparent.png?v=1',
  '/assets/js/supabase-client.js?v=47',
  '/assets/js/articles.js?v=13',
  '/assets/js/guide-kilavuz.js?v=4',
  '/assets/img/guides/apps-guide.svg',
  '/assets/img/guides/games-guide.svg',
  '/assets/img/guides/score-guide.svg',
  '/assets/img/guides/terminal-games-guide.svg',
  '/assets/img/guides/terminal-guide.svg',
  '/assets/js/auth-gate.js?v=25',
  '/assets/css/crude-buster.css?v=2',
  '/assets/js/crude-buster-net.js?v=3',
  '/assets/js/crude-buster.js?v=13',
  '/assets/js/dart-board-svg.js?v=5',
  '/assets/js/dart-online.js?v=4',
  '/assets/js/dart-atc.js?v=8',
  '/assets/js/dart-cricket.js?v=7',
  '/assets/js/dart-skorbord.js?v=15',
  '/assets/js/moto-data.js?v=2',
  '/assets/js/moto-metrics.js?v=2',
  '/assets/js/demir-at.js?v=2',
  '/assets/js/auth.js?v=9',
  '/assets/js/admin.js?v=41',
  '/assets/js/dashboard.js?v=38',
  '/manifest.json'
];

// GitHub Pages edge'leri yeni deploy'u ayni anda gormeyebilir. Bu nedenle
// yalniz surumsuz ve offline deneyimi tek basina ayakta tutan kucuk shell seti
// install icin zorunludur; diger deneyimler best-effort cache'lenir.
const CRITICAL_PRECACHE_ASSETS = [
  '/',
  '/offline.html',
  '/assets/css/common.css'
];
const OPTIONAL_PRECACHE_ASSETS = PRECACHE_ASSETS.filter(
  (asset) => !CRITICAL_PRECACHE_ASSETS.includes(asset)
);

// Iki cache:
// - CACHE_NAME (shell): surumsuz HTML/CSS/JS. Her yayinda (CACHE_NAME bump)
//   bastan kurulur; boylece surumsuz dosyalar yayinla birlikte tazelenir.
// - ASSETS_CACHE: `?v=` tasiyan asset'ler, gorseller/GLB'ler ve surumu sabit
//   CDN dosyalari. Yayinlar arasinda YASAR; activate yalniz eskimis surumleri
//   budar. Tamamen sifirlamak gerekirse (nadir) sonekteki numarayi ilerlet.
// DIKKAT: `?v=` URL'leri cache-first sunulur ve bir daha sorulmaz. Icerik
// degisince `?v=` ilerlemeli — JS icinden istenen (crude sheet, kenney kare,
// holo GLB) URL'ler publish:slice'in kapsami disinda, elle ilerletilir.
const ASSETS_CACHE = 'convivium-assets-v1';
const NAVIGATION_TIMEOUT_MS = 3500;
const LONG_LIVED_MEDIA = /\.(?:png|jpe?g|webp|gif|svg|ico|glb|woff2?|mp3|ogg|wav)$/i;
// Yalniz tam surum pinli jsDelivr paketleri (paket@1.2.3/...). Aralik/etiket
// (paket@2, @latest) degisebilir; onlar cache'lenmez.
const PINNED_CDN_PATH = /^\/npm\/(?:@[^/]+\/)?[^/@]+@\d+\.\d+\.\d+(?:[-+][^/]*)?\//;

const toAbsoluteUrl = (asset) => new URL(asset, self.location.origin).href;
// HTTP cache'teki deploy oncesi kopya yerine sunucuya dogrulatarak al
// (ETag ile degismeyen dosya 304 doner, govde yeniden inmez).
const freshRequest = (asset) => new Request(toAbsoluteUrl(asset), { cache: 'no-cache' });

const isSameOriginUrl = (url) => url.origin === self.location.origin;
const isPinnedCdnUrl = (url) =>
  url.protocol === 'https:' && url.hostname === 'cdn.jsdelivr.net' && PINNED_CDN_PATH.test(url.pathname);
const isVersionedUrl = (url) => isSameOriginUrl(url) && url.searchParams.has('v');

// Ayni dosyanin farkli surumlerini tanimak icin anahtar: yol (surumsuz).
const assetKey = (href) => {
  const url = new URL(href);
  if (isSameOriginUrl(url)) return url.pathname;
  if (isPinnedCdnUrl(url)) return url.origin + url.pathname.replace(/@\d+\.\d+\.\d+(?:[-+][^/]*)?\//, '@/');
  return url.href;
};

const cacheNameFor = (url) => {
  if (isVersionedUrl(url) || isPinnedCdnUrl(url)) return ASSETS_CACHE;
  if (isSameOriginUrl(url) && LONG_LIVED_MEDIA.test(url.pathname)) return ASSETS_CACHE;
  return CACHE_NAME;
};

// Install event - precache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([caches.open(CACHE_NAME), caches.open(ASSETS_CACHE)])
      .then(async ([shellCache, assetsCache]) => {
        console.log('[SW] Precaching critical shell');
        await shellCache.addAll(CRITICAL_PRECACHE_ASSETS.map(freshRequest));
        const optionalResults = await Promise.allSettled(
          OPTIONAL_PRECACHE_ASSETS.map(async (asset) => {
            const url = new URL(toAbsoluteUrl(asset));
            if (cacheNameFor(url) !== ASSETS_CACHE) return shellCache.add(freshRequest(asset));
            // Surumlu dosya zaten varsa yeniden indirme: yayinin asil kazanci bu.
            if (isVersionedUrl(url) && await assetsCache.match(url.href)) return undefined;
            return assetsCache.add(freshRequest(asset));
          })
        );
        const failedOptional = optionalResults.filter((result) => result.status === 'rejected').length;
        if (failedOptional) {
          console.warn(`[SW] Optional precache skipped: ${failedOptional}/${OPTIONAL_PRECACHE_ASSETS.length}`);
        }
      })
      .catch((err) => {
        console.error('[SW] Precache failed:', err);
        throw err;
      })
  );
});

// Yeni surum "waiting" durumunda bekler; sayfa "yenile" onayi verince
// SKIP_WAITING mesajiyla aktive olur (bayat sekme + karisik asset riskine son).
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
  }
});

// Asset cache'inden, precache listesinde artik baska surumle gecen kayitlari sil.
const pruneAssetsCache = async () => {
  const current = new Map();
  for (const asset of PRECACHE_ASSETS) {
    const href = toAbsoluteUrl(asset);
    if (cacheNameFor(new URL(href)) === ASSETS_CACHE) current.set(assetKey(href), href);
  }
  const cache = await caches.open(ASSETS_CACHE);
  const requests = await cache.keys();
  await Promise.all(requests.map((request) => {
    const wanted = current.get(assetKey(request.url));
    if (!wanted || wanted === request.url) return undefined;
    return cache.delete(request);
  }));
};

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  const keep = new Set([CACHE_NAME, ASSETS_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => !keep.has(name))
            .map((name) => {
              console.log('[SW] Deleting old cache:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => pruneAssetsCache())
      .catch((error) => {
        console.warn('[SW] Asset cache prune failed:', error);
      })
      .then(() => {
        // Tum client'lari kontrol et
        return self.clients.claim();
      })
  );
});

const isCacheableResponse = (url, response) => {
  if (!response) return false;
  if (isSameOriginUrl(url)) return response.status === 200;
  // CDN: yalniz okunabilir (CORS) ve basarili cevap. Opak (no-cors) cevap
  // durumu bilinmedigi ve cors isteklerine sunulamadigi icin saklanmaz.
  if (isPinnedCdnUrl(url)) return response.ok && response.type === 'cors';
  return false;
};

const cacheResponse = async (request, response) => {
  const url = new URL(request.url);
  if (!isCacheableResponse(url, response)) return;
  const responseClone = response.clone();
  const cacheName = cacheNameFor(url);
  const cache = await caches.open(cacheName);
  await cache.put(request, responseClone);
  if (cacheName !== ASSETS_CACHE) return;
  // Yeni surum geldiyse ayni dosyanin eski surumlerini birak.
  const key = assetKey(request.url);
  const siblings = await cache.keys();
  await Promise.all(siblings
    .filter((entry) => entry.url !== request.url && assetKey(entry.url) === key)
    .map((entry) => cache.delete(entry)));
};

const offlineDocument = async () => {
  const offlineResponse = await caches.match(OFFLINE_URL);
  return offlineResponse || new Response(
    '<h1>Bağlantı yok</h1><p>İnternet bağlantın kesilmiş.</p>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
};

// Network-first, ama zayif baglantida sonsuza dek bekleme: NAVIGATION_TIMEOUT_MS
// icinde cevap yoksa ve sayfanin cache'li kopyasi varsa onu goster. Kopya yoksa
// ag cevabini beklemeye devam et (yavas da olsa gercek sayfa offline'dan iyidir).
const networkFirstDocument = (event) => {
  const networkPromise = fetch(event.request);
  const cacheUpdate = networkPromise.then((response) => cacheResponse(event.request, response));
  event.waitUntil(cacheUpdate.catch((error) => {
    console.warn('[SW] Document cache update failed:', error);
  }));

  const cachedDocument = () => caches.match(event.request).catch(() => null);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (response) => {
      if (settled || !response) return;
      settled = true;
      clearTimeout(timer);
      resolve(response);
    };
    const timer = setTimeout(() => {
      cachedDocument().then(finish);
    }, NAVIGATION_TIMEOUT_MS);
    networkPromise.then(finish, async () => {
      finish((await cachedDocument()) || (await offlineDocument()));
    });
  });
};

const fetchAndCache = async (request) => {
  const networkResponse = await fetch(request);
  await cacheResponse(request, networkResponse);
  return networkResponse;
};

const unavailable = () => new Response('', { status: 503, statusText: 'Service Unavailable' });

// Surumlu (?v=) ve pinli CDN dosyalari degismez: cache'te varsa agi hic sorma.
const cacheFirst = async (request) => {
  const cachedResponse = await caches.match(request).catch(() => null);
  if (cachedResponse) return cachedResponse;
  try {
    return await fetchAndCache(request);
  } catch {
    return unavailable();
  }
};

// supabase-config.js: her zaman agdan taze (HTTP cache'i atla), ama ag yoksa
// son kopyayi kullan; yoksa cevrimdisi tum uyelik sayfalari kilitlenir.
const networkFirstConfig = async (request) => {
  try {
    const response = await fetch(request, { cache: 'no-store' });
    if (response.status === 200) {
      const cache = await caches.open(ASSETS_CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cachedResponse = await caches.match(request).catch(() => null);
    if (cachedResponse) return cachedResponse;
    throw error;
  }
};

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Sadece GET isteklerini isle
  if (event.request.method !== 'GET') {
    return;
  }

  // Chrome extension isteklerini atla
  if (event.request.url.startsWith('chrome-extension://')) {
    return;
  }

  const requestUrl = new URL(event.request.url);
  if (isSameOriginUrl(requestUrl) && requestUrl.pathname === '/assets/js/supabase-config.js') {
    event.respondWith(networkFirstConfig(event.request));
    return;
  }

  // Sayfa gezinmelerinde once network'e git; oyun HTML'leri eski cache'de kalmasin.
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(networkFirstDocument(event));
    return;
  }

  if (isVersionedUrl(requestUrl) || isPinnedCdnUrl(requestUrl)) {
    event.respondWith(cacheFirst(event.request));
    return;
  }

  // Surumsuz dosyalar: stale-while-revalidate.
  const cachedPromise = caches.match(event.request).catch(() => null);
  const revalidatePromise = cachedPromise.then(async (cachedResponse) => {
    if (!cachedResponse) return;
    try {
      await fetchAndCache(event.request);
    } catch {
      // Stale cevap zaten hazir; arka plan ag hatasi kullanici akisini bozmaz.
    }
  });
  event.waitUntil(revalidatePromise);

  event.respondWith(cachedPromise.then(async (cachedResponse) => {
    if (cachedResponse) return cachedResponse;
    try {
      return await fetchAndCache(event.request);
    } catch {
      return unavailable();
    }
  }));
});

// Push notification (opsiyonel, gelecek icin)
self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body || 'Yeni bir bildirimin var!',
    icon: '/assets/icons/icon-192.png',
    badge: '/assets/icons/icon-72.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Convivium', options)
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const url = event.notification.data.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then((clientList) => {
        // Acik pencere varsa ona odaklan
        for (const client of clientList) {
          if (client.url === url && 'focus' in client) {
            return client.focus();
          }
        }
        // Yoksa yeni pencere ac
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});
