import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../../service-worker.js', import.meta.url), 'utf8');

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
};

const createHarness = ({ cache = {}, caches = {}, fetchImpl } = {}) => {
  const handlers = new Map();
  const cacheMock = {
    addAll: async () => {},
    add: async () => {},
    put: async () => {},
    match: async () => undefined,
    keys: async () => [],
    delete: async () => true,
    ...cache
  };
  const cachesMock = {
    open: async () => cacheMock,
    match: async () => null,
    keys: async () => [],
    delete: async () => true,
    ...caches
  };
  const self = {
    location: { origin: 'https://ersinbinal.github.io' },
    clients: { claim: async () => {} },
    registration: { showNotification: async () => {} },
    skipWaiting: async () => {},
    addEventListener(type, handler) {
      handlers.set(type, handler);
    }
  };
  const quietConsole = { log() {}, warn() {}, error() {} };

  vm.runInContext(source, vm.createContext({
    self,
    caches: cachesMock,
    fetch: (...args) => fetchImpl?.(...args),
    clients: self.clients,
    console: quietConsole,
    URL,
    Request,
    Response,
    setTimeout,
    clearTimeout
  }), { filename: 'service-worker.js' });

  return { handlers, cache: cacheMock, caches: cachesMock };
};

const createExtendableEvent = (request) => {
  const waitUntilPromises = [];
  let responsePromise = null;
  return {
    request,
    waitUntilPromises,
    get responsePromise() {
      return responsePromise;
    },
    waitUntil(promise) {
      waitUntilPromises.push(Promise.resolve(promise));
    },
    respondWith(promise) {
      responsePromise = Promise.resolve(promise);
    }
  };
};

test('service worker install fails when mandatory precache fails', async () => {
  const precacheError = new Error('precache unavailable');
  const { handlers } = createHarness({
    cache: { addAll: async () => { throw precacheError; } }
  });
  const event = createExtendableEvent();

  handlers.get('install')(event);

  assert.equal(event.waitUntilPromises.length, 1);
  await assert.rejects(event.waitUntilPromises[0], precacheError);
});

test('optional precache failures do not invalidate an installed critical shell', async () => {
  let optionalCalls = 0;
  const { handlers } = createHarness({
    cache: {
      addAll: async () => {},
      add: async () => {
        optionalCalls += 1;
        if (optionalCalls === 1) throw new Error('edge rollout miss');
      }
    }
  });
  const event = createExtendableEvent();

  handlers.get('install')(event);

  await assert.doesNotReject(event.waitUntilPromises[0]);
  assert.ok(optionalCalls > 1);
});

test('stale response revalidation stays alive until cache.put completes', async () => {
  const put = deferred();
  const cached = new Response('old', { status: 200 });
  const fresh = new Response('new', { status: 200 });
  const request = {
    method: 'GET',
    url: 'https://ersinbinal.github.io/assets/js/theme.js',
    mode: 'cors',
    destination: 'script'
  };
  const { handlers } = createHarness({
    cache: { put: () => put.promise },
    caches: { match: async () => cached },
    fetchImpl: async () => fresh
  });
  const event = createExtendableEvent(request);

  handlers.get('fetch')(event);

  assert.equal(event.waitUntilPromises.length, 1, 'revalidation must call waitUntil synchronously');
  assert.equal(await (await event.responsePromise).text(), 'old');

  let revalidationSettled = false;
  event.waitUntilPromises[0].then(() => { revalidationSettled = true; });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(revalidationSettled, false, 'waitUntil must include pending cache.put');

  put.resolve();
  await event.waitUntilPromises[0];
  assert.equal(revalidationSettled, true);
});

test('cache miss response waits for cache.put before completing', async () => {
  const put = deferred();
  const request = {
    method: 'GET',
    url: 'https://ersinbinal.github.io/assets/css/common.css',
    mode: 'cors',
    destination: 'style'
  };
  const { handlers } = createHarness({
    cache: { put: () => put.promise },
    caches: { match: async () => null },
    fetchImpl: async () => new Response('fresh', { status: 200 })
  });
  const event = createExtendableEvent(request);

  handlers.get('fetch')(event);

  let responseSettled = false;
  event.responsePromise.then(() => { responseSettled = true; });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(responseSettled, false, 'response must retain pending cache.put');

  put.resolve();
  assert.equal(await (await event.responsePromise).text(), 'fresh');
  assert.equal(responseSettled, true);
});

test('offline navigation falls back to the precached offline document', async () => {
  const offline = new Response('<h1>cached offline</h1>', {
    status: 200,
    headers: { 'Content-Type': 'text/html' }
  });
  const request = {
    method: 'GET',
    url: 'https://ersinbinal.github.io/games/neon-river.html',
    mode: 'navigate',
    destination: 'document'
  };
  const { handlers } = createHarness({
    caches: {
      match: async (target) => target === '/offline.html' ? offline : null
    },
    fetchImpl: async () => { throw new Error('offline'); }
  });
  const event = createExtendableEvent(request);

  handlers.get('fetch')(event);

  const response = await event.responsePromise;
  await Promise.all(event.waitUntilPromises);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /cached offline/);
});

// Basit, gercekci bir CacheStorage: ad -> (url -> Response).
const createCacheStorage = () => {
  const stores = new Map();
  const keyOf = (target) => (typeof target === 'string' ? new URL(target, 'https://ersinbinal.github.io').href : target.url);
  const openSync = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    return {
      store,
      match: async (target) => store.get(keyOf(target))?.clone(),
      put: async (target, response) => { store.set(keyOf(target), response); },
      add: async (target) => { store.set(keyOf(target), new Response(`net:${keyOf(target)}`, { status: 200 })); },
      addAll: async (targets) => { for (const t of targets) store.set(keyOf(t), new Response('net', { status: 200 })); },
      keys: async () => [...store.keys()].map((url) => ({ url })),
      delete: async (target) => store.delete(keyOf(target))
    };
  };
  return {
    stores,
    open: async (name) => openSync(name),
    match: async (target) => {
      for (const store of stores.values()) {
        const hit = store.get(keyOf(target));
        if (hit) return hit.clone();
      }
      return undefined;
    },
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name)
  };
};

const cacheNameFromSource = () => source.match(/const\s+CACHE_NAME\s*=\s*'([^']+)'/)[1];
const assetsCacheFromSource = () => source.match(/const\s+ASSETS_CACHE\s*=\s*'([^']+)'/)[1];

test('versioned assets are served cache-first without background revalidation', async () => {
  const storage = createCacheStorage();
  const url = 'https://ersinbinal.github.io/assets/js/home/ux.js?v=1';
  (await storage.open(assetsCacheFromSource())).store.set(url, new Response('cached', { status: 200 }));
  let fetches = 0;
  const { handlers } = createHarness({ caches: storage, fetchImpl: async () => { fetches += 1; return new Response('net'); } });
  const event = createExtendableEvent({ method: 'GET', url, mode: 'cors', destination: 'script' });

  handlers.get('fetch')(event);

  assert.equal(await (await event.responsePromise).text(), 'cached');
  await Promise.all(event.waitUntilPromises);
  assert.equal(fetches, 0);
});

test('new asset version replaces the older entry in the long-lived cache', async () => {
  const storage = createCacheStorage();
  const assetsName = assetsCacheFromSource();
  (await storage.open(assetsName)).store.set('https://ersinbinal.github.io/assets/img/crude/punk-sheet.webp?v=1', new Response('old'));
  const url = 'https://ersinbinal.github.io/assets/img/crude/punk-sheet.webp?v=2';
  const { handlers } = createHarness({ caches: storage, fetchImpl: async () => new Response('new', { status: 200 }) });
  const event = createExtendableEvent({ method: 'GET', url, mode: 'no-cors', destination: 'image' });

  handlers.get('fetch')(event);

  assert.equal(await (await event.responsePromise).text(), 'new');
  assert.deepEqual([...storage.stores.get(assetsName).keys()], [url]);
});

test('pinned CDN scripts are cached only when the response is CORS-readable', async () => {
  const pinned = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.110.7/dist/umd/supabase.min.js';
  const range = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
  const respond = (type) => {
    const response = new Response('lib', { status: 200 });
    Object.defineProperty(response, 'type', { value: type });
    Object.defineProperty(response, 'clone', { value: () => response });
    return response;
  };
  for (const [url, type, expected] of [[pinned, 'cors', true], [pinned, 'opaque', false], [range, 'cors', false]]) {
    const storage = createCacheStorage();
    const { handlers } = createHarness({ caches: storage, fetchImpl: async () => respond(type) });
    const event = createExtendableEvent({ method: 'GET', url, mode: 'cors', destination: 'script' });
    handlers.get('fetch')(event);
    await event.responsePromise;
    await Promise.all(event.waitUntilPromises);
    const cached = Boolean(await storage.match(url));
    assert.equal(cached, expected, `${url} ${type}`);
  }
});

test('supabase-config.js falls back to the cached copy when offline', async () => {
  const storage = createCacheStorage();
  const url = 'https://ersinbinal.github.io/assets/js/supabase-config.js';
  let online = true;
  const { handlers } = createHarness({
    caches: storage,
    fetchImpl: async (request, init) => {
      assert.equal(init?.cache, 'no-store');
      if (!online) throw new Error('offline');
      return new Response('window.CONVIVIUM_SUPABASE={}', { status: 200 });
    }
  });
  const first = createExtendableEvent({ method: 'GET', url, mode: 'no-cors', destination: 'script' });
  handlers.get('fetch')(first);
  assert.match(await (await first.responsePromise).text(), /CONVIVIUM_SUPABASE/);

  online = false;
  const second = createExtendableEvent({ method: 'GET', url, mode: 'no-cors', destination: 'script' });
  handlers.get('fetch')(second);
  assert.match(await (await second.responsePromise).text(), /CONVIVIUM_SUPABASE/);
});

test('activate keeps the long-lived asset cache and prunes only superseded versions', async () => {
  const storage = createCacheStorage();
  const assetsName = assetsCacheFromSource();
  await storage.open('convivium-v1');
  await storage.open(cacheNameFromSource());
  const assets = (await storage.open(assetsName)).store;
  const current = source.match(/'(\/assets\/js\/home-protocol\.js\?v=[^']+)'/)[1];
  const base = 'https://ersinbinal.github.io';
  assets.set(`${base}${current}`, new Response('current'));
  assets.set(`${base}/assets/js/home-protocol.js?v=0`, new Response('old'));
  assets.set(`${base}/assets/img/crude/punk-sheet.webp?v=1`, new Response('runtime'));
  const { handlers } = createHarness({ caches: storage });
  const event = createExtendableEvent();

  handlers.get('activate')(event);
  await Promise.all(event.waitUntilPromises);

  assert.deepEqual([...storage.stores.keys()].sort(), [assetsName, cacheNameFromSource()].sort());
  assert.deepEqual([...assets.keys()].sort(), [`${base}${current}`, `${base}/assets/img/crude/punk-sheet.webp?v=1`].sort());
});

test('install does not re-download versioned assets that are already cached', async () => {
  const storage = createCacheStorage();
  const current = source.match(/'(\/assets\/js\/home-protocol\.js\?v=[^']+)'/)[1];
  const href = `https://ersinbinal.github.io${current}`;
  const assets = await storage.open(assetsCacheFromSource());
  assets.store.set(href, new Response('kept'));
  const added = [];
  const originalOpen = storage.open;
  storage.open = async (name) => {
    const cache = await originalOpen(name);
    const add = cache.add;
    cache.add = async (request) => { added.push(request.url); assert.equal(request.cache, 'no-cache'); return add(request); };
    return cache;
  };
  const { handlers } = createHarness({ caches: storage });
  const event = createExtendableEvent();

  handlers.get('install')(event);
  await Promise.all(event.waitUntilPromises);

  assert.equal(added.includes(href), false);
  assert.equal(await (await assets.match(href)).text(), 'kept');
  assert.ok(added.length > 10);
});

test('slow navigation falls back to the cached page after the timeout', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const storage = createCacheStorage();
  const url = 'https://ersinbinal.github.io/oracle/';
  (await storage.open(cacheNameFromSource())).store.set(url, new Response('cached page'));
  const { handlers } = createHarness({ caches: storage, fetchImpl: () => new Promise(() => {}) });
  const event = createExtendableEvent({ method: 'GET', url, mode: 'navigate', destination: 'document' });

  handlers.get('fetch')(event);
  t.mock.timers.tick(4000);

  assert.equal(await (await event.responsePromise).text(), 'cached page');
});
