import { env, exports } from 'cloudflare:workers';
import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/index.js';

const WORKER_URL = 'https://convivium-oracle.test';
const ALLOWED_ORIGIN = 'http://localhost:8000';

const workerFetch = (path = '/', init = {}) => exports.default.fetch(
  new Request(`${WORKER_URL}${path}`, init)
);

const apiHeaders = (extra = {}) => ({
  Origin: ALLOWED_ORIGIN,
  'CF-Connecting-IP': `198.51.100.${Math.floor(Math.random() * 200) + 1}`,
  'Content-Type': 'application/json',
  ...extra
});

describe('RequestRateLimiter', () => {
  it('persists a bucket limit and isolates different actors', async () => {
    const actorA = env.REQUEST_RATE_LIMITER.getByName(`actor-a-${crypto.randomUUID()}`);
    const actorB = env.REQUEST_RATE_LIMITER.getByName(`actor-b-${crypto.randomUUID()}`);

    expect(await actorA.check('oracle', 2, 60_000)).toMatchObject({ allowed: true, remaining: 1 });
    expect(await actorA.check('oracle', 2, 60_000)).toMatchObject({ allowed: true, remaining: 0 });
    expect(await actorA.check('oracle', 2, 60_000)).toMatchObject({ allowed: false, remaining: 0 });
    expect(await actorB.check('oracle', 2, 60_000)).toMatchObject({ allowed: true, remaining: 1 });
  });
});

describe('Oracle Worker HTTP boundary', () => {
  it('exposes a no-store health response with version metadata', async () => {
    const response = await workerFetch('/health');
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(body).toMatchObject({ status: 'ok', service: 'convivium-oracle' });
    expect(typeof body.version.id).toBe('string');
  });

  it('answers allowed CORS preflight and permits Authorization', async () => {
    const response = await workerFetch('/', {
      method: 'OPTIONS',
      headers: { Origin: ALLOWED_ORIGIN }
    });

    expect(response.status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(ALLOWED_ORIGIN);
    expect(response.headers.get('Access-Control-Allow-Headers')).toContain('Authorization');
  });

  it('rejects an untrusted origin before processing the request', async () => {
    const response = await workerFetch('/', {
      method: 'POST',
      headers: apiHeaders({ Origin: 'https://attacker.example' }),
      body: JSON.stringify({ question: 'test' })
    });

    expect(response.status).toBe(403);
  });

  it('requires application/json', async () => {
    const response = await workerFetch('/', {
      method: 'POST',
      headers: apiHeaders({ 'Content-Type': 'text/plain' }),
      body: 'test'
    });

    expect(response.status).toBe(415);
  });

  it('rejects a streamed body above the byte limit', async () => {
    const response = await workerFetch('/', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ question: 'x'.repeat(5000) })
    });

    expect(response.status).toBe(413);
  });

  it('rejects malformed JSON', async () => {
    const response = await workerFetch('/', {
      method: 'POST',
      headers: apiHeaders(),
      body: '{'
    });

    expect(response.status).toBe(400);
  });

  it('returns 429 and Retry-After when the persistent quota is exhausted', async () => {
    const headers = apiHeaders({
      'CF-Connecting-IP': '198.51.100.250',
      'Content-Type': 'text/plain'
    });
    let response;
    for (let index = 0; index < 13; index += 1) {
      response = await workerFetch('/', { method: 'POST', headers, body: 'test' });
    }

    expect(response.status).toBe(429);
    expect(Number(response.headers.get('Retry-After'))).toBeGreaterThan(0);
  });

  it('rejects profile enrichment without a Supabase access token', async () => {
    const response = await workerFetch('/enrich-profile', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ first_name: 'Ada', last_name: 'Lovelace' })
    });

    expect(response.status).toBe(401);
    expect(response.headers.get('WWW-Authenticate')).toBe('Bearer');
  });

  it('restricts beacon to safe methods', async () => {
    const response = await workerFetch('/beacon', {
      method: 'POST',
      headers: { 'CF-Connecting-IP': '203.0.113.10' }
    });

    expect(response.status).toBe(405);
  });

  it('returns the pixel for malformed and unknown beacon contexts without provider work', async () => {
    const malformed = await workerFetch('/beacon?h=bad%2Fhost&p=javascript%3A', {
      headers: { 'CF-Connecting-IP': '203.0.113.11' }
    });
    const unknown = await workerFetch('/beacon?h=clone.example&p=https%3A&u=https%3A%2F%2Fclone.example%2Fcopy%3Ftoken%3Dsecret', {
      headers: { 'CF-Connecting-IP': '203.0.113.12' }
    });

    expect(malformed.status).toBe(200);
    expect(malformed.headers.get('Content-Type')).toBe('image/gif');
    expect(unknown.status).toBe(200);
    expect(unknown.headers.get('Content-Type')).toBe('image/gif');
  });

  // --- Sizmis sifre kontrolu (k-anonimlik) ---------------------------------
  // Bu uc nokta bir PROXY. Beyaz liste olmazsa acik proxy'ye doner; testler
  // once onu zorluyor, sonra davranisi dogruluyor.

  it('sizmis sifre ucu yalniz 5 hex karakterlik onek kabul eder', async () => {
    const kotu = [
      '/pwned',                       // onek yok
      '/pwned?prefix=ABC',            // kisa
      '/pwned?prefix=ABCDEF',         // uzun
      '/pwned?prefix=GGGGG',          // hex degil
      '/pwned?prefix=../../etc',      // yol kacisi
      '/pwned?prefix=ABCD%20'         // bosluk
    ];
    for (const yol of kotu) {
      const cevap = await workerFetch(yol, { headers: apiHeaders() });
      expect(cevap.status, yol).toBe(400);
    }
  });

  it('sizmis sifre ucu yalniz guvenli metotlara izin verir', async () => {
    const cevap = await workerFetch('/pwned?prefix=ABCDE', {
      method: 'POST',
      headers: apiHeaders()
    });
    expect(cevap.status).toBe(405);
    expect(cevap.headers.get('Allow')).toBe('GET, HEAD');
  });

  it('gecerli onekte HIBP kovasini metin olarak doner', async () => {
    const cevap = await workerFetch('/pwned?prefix=5BAA6', { headers: apiHeaders() });
    // Ag yoksa 503 doner; o da kabul — istemci arizada ACIK kaliyor.
    expect([200, 503]).toContain(cevap.status);
    if (cevap.status === 200) {
      const metin = await cevap.text();
      expect(cevap.headers.get('Content-Type')).toMatch(/text\/plain/);
      // Kova "SUFFIX:SAYI" satirlarindan olusur.
      expect(metin).toMatch(/^[0-9A-F]{35}:\d+/m);
    }
  });

  it('sizmis sifre ucu her kokene acik (CORS) — sir tasimiyor', async () => {
    const cevap = await workerFetch('/pwned?prefix=ZZZZZ', { headers: apiHeaders() });
    expect(cevap.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('returns 404 for unknown routes', async () => {
    const response = await workerFetch('/unknown');
    expect(response.status).toBe(404);
  });
});

// --- Disariya giden istekler sahte: Worker'i dogrudan, kontrollu env ile cagir.
const requestUrl = (input) => (typeof input === 'string'
  ? input
  : (input instanceof Request ? input.url : String(input)));

const testEnv = (extra = {}) => ({
  ALLOWED_ORIGINS: env.ALLOWED_ORIGINS,
  SUPABASE_URL: env.SUPABASE_URL,
  SUPABASE_ANON_KEY: env.SUPABASE_ANON_KEY,
  REQUEST_RATE_LIMITER: env.REQUEST_RATE_LIMITER,
  ...extra
});

const testCtx = () => ({ waitUntil() {}, passThroughOnException() {} });

const directFetch = (path, init, extraEnv) => worker.fetch(
  new Request(`${WORKER_URL}${path}`, init),
  testEnv(extraEnv),
  testCtx()
);

const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json' }
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Profil arastirmasi: riza ve ad sunucuda', () => {
  const kur = ({ profile, userId = crypto.randomUUID() }) => {
    const calls = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init = {}) => {
      const url = requestUrl(input);
      calls.push({ url, init });
      if (url.endsWith('/auth/v1/user')) return jsonResponse({ id: userId });
      if (url.includes('/rest/v1/profiles')) return jsonResponse(profile ? [profile] : []);
      if (url === 'https://api.tavily.com/search') {
        return jsonResponse({
          results: [{ title: 'Ada Lovelace', content: 'Matematikci.', url: 'https://example.org/ada' }]
        });
      }
      throw new Error(`beklenmeyen istek: ${url}`);
    });
    return { calls, userId };
  };

  const aiStub = {
    run: async () => ({
      response: '{"profession":"Matematikci","education":"","department":"","note":"test"}'
    })
  };

  const enrich = (body) => directFetch('/enrich-profile', {
    method: 'POST',
    headers: apiHeaders({ Authorization: 'Bearer test-token' }),
    body: JSON.stringify(body)
  }, { TAVILY_API_KEY: 'test-key', AI: aiStub });

  it('riza yoksa 403 doner ve arama yapmaz', async () => {
    const { calls } = kur({ profile: { first_name: 'Ada', last_name: 'Lovelace', ai_consent: false } });
    const response = await enrich({ first_name: 'Ada', last_name: 'Lovelace' });

    expect(response.status).toBe(403);
    expect((await response.json()).error).toMatch(/rıza/);
    expect(calls.some(c => c.url.includes('tavily'))).toBe(false);
  });

  it('profil satiri yoksa 403 doner', async () => {
    const { calls } = kur({ profile: null });
    const response = await enrich({ first_name: 'Ada', last_name: 'Lovelace' });

    expect(response.status).toBe(403);
    expect(calls.some(c => c.url.includes('tavily'))).toBe(false);
  });

  it('govdedeki adi yok sayar, yalniz kayitli adi arar', async () => {
    const { calls, userId } = kur({ profile: { first_name: 'Ada', last_name: 'Lovelace', ai_consent: true } });
    const response = await enrich({ first_name: 'Grace', last_name: 'Hopper' });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ profession: 'Matematikci', provider: 'tavily' });

    const profileCall = calls.find(c => c.url.includes('/rest/v1/profiles'));
    expect(profileCall.url).toContain(`user_id=eq.${userId}`);
    expect(profileCall.url).toContain('ai_consent');
    expect(new Headers(profileCall.init.headers).get('Authorization')).toBe('Bearer test-token');

    const search = calls.find(c => c.url === 'https://api.tavily.com/search');
    const query = JSON.parse(search.init.body).query;
    expect(query).toContain('Ada Lovelace');
    expect(query).not.toContain('Grace');
    expect(query).not.toContain('Hopper');
  });

  it('kayitli ad yoksa govdedeki adla arama yapmaz', async () => {
    const { calls } = kur({ profile: { first_name: null, last_name: '', ai_consent: true } });
    const response = await enrich({ first_name: 'Grace', last_name: 'Hopper' });

    expect(response.status).toBe(400);
    expect(calls.some(c => c.url.includes('tavily'))).toBe(false);
  });

  it('profil okunamazsa 503 doner', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = requestUrl(input);
      if (url.endsWith('/auth/v1/user')) return jsonResponse({ id: crypto.randomUUID() });
      return jsonResponse({ message: 'down' }, 500);
    });
    const response = await enrich({});
    expect(response.status).toBe(503);
  });
});

describe('Oracle yedek saglayici (Pollinations)', () => {
  const sor = (question) => directFetch('/', {
    method: 'POST',
    headers: apiHeaders(),
    body: JSON.stringify({ question })
  });

  it('soruyu URL yerine POST govdesinde, private ile gonderir', async () => {
    const calls = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init = {}) => {
      calls.push({ url: requestUrl(input), init });
      return new Response('oracle: yedek kanal acik.', { status: 200 });
    });
    const question = `gizli soru ${crypto.randomUUID()}`;
    const response = await sor(question);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ provider: 'pollinations', degraded: false });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://text.pollinations.ai/');
    expect(calls[0].url).not.toContain('gizli');
    expect(calls[0].init.method).toBe('POST');
    const sent = JSON.parse(calls[0].init.body);
    expect(sent.private).toBe(true);
    expect(sent.messages.at(-1).content).toContain(question);
  });

  it('Pollinations da duserse yerel cevaba iner', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('limit', { status: 402 }));
    const response = await sor(`dusen soru ${crypto.randomUUID()}`);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ provider: 'local', degraded: true });
    expect(body.answer).toMatch(/^oracle:/);
  });
});
