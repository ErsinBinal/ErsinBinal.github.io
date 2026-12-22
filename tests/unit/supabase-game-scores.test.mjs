import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

// Skor kapisi: submit_score / game_leaderboard RPC'leri once denenir; migration
// uygulanmamissa (PGRST202 / 404) eski dogrudan tablo yoluna dusulur.

const source = await readFile(
  new URL('../../assets/js/supabase-client.js', import.meta.url),
  'utf8'
);

const storage = () => ({
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  key: () => null,
  length: 0
});

const MISSING = { data: null, error: { code: 'PGRST202', message: 'Could not find the function' }, status: 404 };

function createBackend({ user = { id: 'user-1', email: 'ada@example.com' }, rpcResponses = [], tableResponses = [] } = {}) {
  const calls = [];
  const rpcQueue = [...rpcResponses];
  const tableQueue = [...tableResponses];
  const next = () => tableQueue.shift() || { data: null, error: null };
  const builder = {
    insert(payload) { calls.push({ type: 'insert', payload: JSON.parse(JSON.stringify(payload)) }); return this; },
    select(columns) { calls.push({ type: 'select', columns }); return this; },
    eq(column, value) { calls.push({ type: 'eq', column, value }); return this; },
    order(column) { calls.push({ type: 'order', column }); return this; },
    async limit(n) { calls.push({ type: 'limit', n }); return next(); },
    async single() { calls.push({ type: 'single' }); return next(); }
  };
  const client = {
    auth: { getUser: async () => ({ data: { user }, error: null }) },
    from(table) { calls.push({ type: 'from', table }); return builder; },
    async rpc(name, params) {
      calls.push({ type: 'rpc', name, params: JSON.parse(JSON.stringify(params)) });
      return rpcQueue.shift() || { data: null, error: null, status: 200 };
    }
  };
  const window = {
    CONVIVIUM_SUPABASE: { url: 'https://project.supabase.co', anonKey: 'public-anon-key' },
    sessionStorage: storage(),
    localStorage: storage(),
    supabase: { createClient: () => client },
    location: { origin: 'https://ersinbinal.github.io' }
  };
  const context = vm.createContext({
    window,
    document: { querySelector: () => null },
    fetch: async () => new Response('{}'),
    console: { log() {}, warn() {}, error() {} },
    URL,
    Date,
    Map
  });
  vm.runInContext(source, context, { filename: 'supabase-client.js' });
  return { backend: window.ConviviumBackend, calls };
}

const plain = (value) => JSON.parse(JSON.stringify(value));

test('saveGameScore goes through submit_score and never touches the table when the RPC exists', async () => {
  const row = { id: 's1', game_key: 'neon-river', score: 120 };
  const { backend, calls } = createBackend({ rpcResponses: [{ data: row, error: null, status: 200 }] });

  const saved = await backend.saveGameScore({ game_key: 'neon-river', score: 120.7, duration_seconds: 33, initials: 'ada' });

  assert.deepEqual(plain(saved), row);
  const rpc = calls.find((call) => call.type === 'rpc');
  assert.equal(rpc.name, 'submit_score');
  assert.deepEqual(rpc.params, {
    p_game_key: 'neon-river',
    p_score: 120,
    p_duration_seconds: 33,
    p_trace: 0,
    p_best_streak: 0,
    p_initials: 'ADA'
  });
  assert.equal(calls.some((call) => call.type === 'from'), false);
});

test('saveGameScore falls back to the direct insert while the migration is missing', async () => {
  const row = { id: 's2', game_key: 'ash-runner', score: 900 };
  const { backend, calls } = createBackend({
    rpcResponses: [MISSING],
    tableResponses: [{ data: row, error: null }]
  });

  const saved = await backend.saveGameScore({ game_key: 'ash-runner', score: 900, best_streak: 4 });

  assert.deepEqual(plain(saved), row);
  assert.deepEqual(calls.find((call) => call.type === 'from'), { type: 'from', table: 'game_scores' });
  const insert = calls.find((call) => call.type === 'insert');
  assert.equal(insert.payload.user_id, 'user-1');
  assert.equal(insert.payload.score, 900);
  assert.equal(insert.payload.best_streak, 4);
});

test('saveGameScore surfaces server-side refusals in Turkish and does not fall back', async () => {
  const { backend, calls } = createBackend({
    rpcResponses: [{ data: null, error: { code: 'P0001', message: 'rate_limit' }, status: 400 }]
  });

  await assert.rejects(backend.saveGameScore({ game_key: 'neon-river', score: 5 }), /bir dakika bekle/);
  assert.equal(calls.some((call) => call.type === 'insert'), false);
});

test('saveGameScore still requires a signed-in user', async () => {
  const { backend, calls } = createBackend({ user: null });
  await assert.rejects(backend.saveGameScore({ game_key: 'neon-river', score: 5 }), /giriş yapmalısınız/);
  assert.equal(calls.some((call) => call.type === 'rpc'), false);
});

test('fetchGameLeaderboard reads game_leaderboard without user_id', async () => {
  const rows = [{ id: 'a', rank: 1, initials: 'ADA', score: 50 }];
  const { backend, calls } = createBackend({ rpcResponses: [{ data: rows, error: null, status: 200 }] });

  assert.deepEqual(plain(await backend.fetchGameLeaderboard('crude-buster', 8)), rows);
  const rpc = calls.find((call) => call.type === 'rpc');
  assert.equal(rpc.name, 'game_leaderboard');
  assert.deepEqual(rpc.params, { p_game_key: 'crude-buster', p_limit: 8 });
  assert.equal(calls.some((call) => call.type === 'from'), false);
});

test('fetchGameLeaderboard falls back to the old select while the migration is missing', async () => {
  const rows = [{ id: 'b', initials: 'BOB', score: 10 }];
  const { backend, calls } = createBackend({
    rpcResponses: [{ data: null, error: { code: '', message: 'Not Found' }, status: 404 }],
    tableResponses: [{ data: rows, error: null }]
  });

  assert.deepEqual(plain(await backend.fetchGameLeaderboard('neon-serpent', 8)), rows);
  assert.deepEqual(calls.find((call) => call.type === 'eq'), { type: 'eq', column: 'game_key', value: 'neon-serpent' });
  assert.deepEqual(calls.find((call) => call.type === 'limit'), { type: 'limit', n: 8 });
});

test('fetchGameLeaderboard does not hide real RPC errors behind the fallback', async () => {
  const { backend, calls } = createBackend({
    rpcResponses: [{ data: null, error: { code: '42501', message: 'permission denied' }, status: 401 }]
  });

  await assert.rejects(backend.fetchGameLeaderboard('neon-river'), /permission denied/);
  assert.equal(calls.some((call) => call.type === 'from'), false);
});

test('a missing RPC is remembered so later calls skip the 404 round trip', async () => {
  const { backend, calls } = createBackend({
    rpcResponses: [MISSING],
    tableResponses: [{ data: [], error: null }, { data: [], error: null }]
  });

  await backend.fetchGameLeaderboard('neon-river', 8);
  await backend.fetchGameLeaderboard('neon-river', 8);

  assert.equal(calls.filter((call) => call.type === 'rpc').length, 1);
  assert.equal(calls.filter((call) => call.type === 'from').length, 2);
});

// --- Migration sozlesmesi -------------------------------------------------
// Oyunlarin yolladigi her game_key submit_score() beyaz listesinde olmali;
// yoksa skor sunucuda 'unknown_game' ile reddedilir.

const root = new URL('../../', import.meta.url);
const migration = await readFile(
  new URL('docs/database/2026-12-20-yorum-takma-ad-ve-skor-kapisi.sql', root),
  'utf8'
);

async function gameKeysInCode() {
  const keys = new Set();
  const sources = [];
  for (const name of await readdir(new URL('games/', root))) {
    if (name.endsWith('.html') && !name.startsWith('._')) {
      sources.push(await readFile(new URL(`games/${name}`, root), 'utf8'));
    }
  }
  sources.push(await readFile(new URL('assets/js/crude-buster.js', root), 'utf8'));
  for (const text of sources) {
    for (const match of text.matchAll(/game_key\s*:\s*['"]([a-z0-9-]+)['"]/g)) keys.add(match[1]);
    for (const match of text.matchAll(/GAME_KEY\s*=\s*['"]([a-z0-9-]+)['"]/g)) keys.add(match[1]);
  }
  return keys;
}

test('submit_score allow-list covers every game_key the games send', async () => {
  const body = migration.slice(migration.indexOf('function public.submit_score'));
  const allowList = new Set([...body.matchAll(/\('([a-z0-9-]+)',\s*-?\d+,\s*\d+\)/g)].map((m) => m[1]));
  const used = await gameKeysInCode();

  assert.ok(used.size >= 5, `expected several game keys, found ${[...used]}`);
  for (const key of used) assert.ok(allowList.has(key), `submit_score listesinde yok: ${key}`);
});

test('migration keeps real names out of comments and score writes away from anon', () => {
  const listComments = migration.slice(
    migration.indexOf('function public.list_comments'),
    migration.indexOf('revoke execute on function public.list_comments')
  );
  assert.doesNotMatch(listComments, /p\.display_name/);
  assert.match(listComments, /p\.handle/);

  assert.match(migration, /revoke execute on function public\.submit_score\([^)]*\) from public, anon;/);
  assert.match(migration, /grant execute on function public\.submit_score\([^)]*\) to authenticated;/);
  assert.match(migration, /grant execute on function public\.game_leaderboard\([^)]*\) to anon, authenticated;/);
  assert.match(migration, /drop policy if exists "Game scores are readable"/);
  assert.match(migration, /revoke all on public\.game_scores from anon;/);

  const leaderboard = migration.slice(
    migration.indexOf('function public.game_leaderboard'),
    migration.indexOf('revoke execute on function public.game_leaderboard')
  );
  assert.doesNotMatch(leaderboard, /user_id/);
});
