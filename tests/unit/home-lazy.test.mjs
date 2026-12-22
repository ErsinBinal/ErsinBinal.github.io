import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

// Tembel yukleyici (assets/js/home/lazy.js): ana sayfa ilk yukte yalniz
// kabugu indirir; oyun/koruyucu/radyo/deb ilk komutta <script> ile gelir.
// Bu testler sozlesmeyi kilitler: adres HTML manifestinden okunur, ayni modul
// iki kez istenmez, basarisiz yukleme terminali dusurmez ve tekrar denenir.

const lazySource = await readFile(new URL('../../assets/js/home/lazy.js', import.meta.url), 'utf8');
const indexHtml = await readFile(new URL('../../index.html', import.meta.url), 'utf8');

function fakeDoc(entries) {
  const appended = [];
  const nodes = Object.entries(entries).map(([name, src]) => ({
    getAttribute: (attr) => (attr === 'data-lazy' ? name : src)
  }));
  const doc = {
    appended,
    getElementById: (id) => (id === 'home-lazy-modules'
      ? { content: { querySelectorAll: () => nodes } }
      : null),
    createElement: () => {
      const listeners = {};
      return {
        src: '',
        removed: false,
        addEventListener: (type, fn) => { listeners[type] = fn; },
        fire: (type) => listeners[type]?.(),
        remove() { this.removed = true; }
      };
    },
    head: { appendChild: (node) => appended.push(node) }
  };
  return doc;
}

function loadFactory() {
  const context = vm.createContext({ window: {}, console: { error: () => {} }, Promise });
  vm.runInContext(lazySource, context, { filename: 'lazy.js' });
  return context.window.ConviviumHome.createLazyLoader;
}

test('manifestteki adresi yukler ve ayni modulu iki kez istemez', async () => {
  const doc = fakeDoc({ 'pipe-90': '/assets/js/home/pipe-90.js?v=1' });
  const loader = loadFactory()({ doc });
  assert.equal(loader.has('pipe-90'), true);
  const first = loader.load('pipe-90');
  const second = loader.load('pipe-90');
  assert.equal(first, second, 'ikinci cagri ayni Promise olmali');
  assert.equal(doc.appended.length, 1);
  assert.equal(doc.appended[0].src, '/assets/js/home/pipe-90.js?v=1');
  doc.appended[0].fire('load');
  assert.equal(await first, true);
});

test('bilinmeyen modul ve ag hatasi false doner; hata sonrasi yeniden denenir', async () => {
  const doc = fakeDoc({ radio: '/assets/js/home/radio.js?v=1' });
  const loader = loadFactory()({ doc });
  assert.equal(await loader.load('yok'), false);

  const failed = loader.load('radio');
  doc.appended[0].fire('error');
  assert.equal(await failed, false);
  assert.equal(doc.appended[0].removed, true, 'basarisiz <script> temizlenmeli');

  const retry = loader.load('radio');
  assert.equal(doc.appended.length, 2, 'hata sonrasi yeni istek atilmali');
  doc.appended[1].fire('load');
  assert.equal(await retry, true);
});

test('index.html tembel modulleri eager script olarak yuklemiyor', () => {
  const manifest = indexHtml.match(/<template id="home-lazy-modules">([\s\S]*?)<\/template>/);
  assert.ok(manifest, 'home-lazy-modules manifesti olmali');
  for (const name of ['pipe-90', 'outrun-86', 'screen-saver', 'radio', 'deb']) {
    assert.match(manifest[1], new RegExp(`data-lazy="${name}" data-src="/assets/js/[^"]+\\?v=\\d+"`), `${name} manifestte surumlu olmali`);
  }
  for (const file of ['home/pipe-90.js', 'home/outrun-86.js', 'home/screen-saver.js', 'home/radio.js', 'deb-companion.js']) {
    assert.doesNotMatch(indexHtml, new RegExp(`<script[^>]+src="/assets/js/${file}`), `${file} ilk yukte inmemeli`);
  }
  const lazyAt = indexHtml.indexOf('src="/assets/js/home/lazy.js');
  const protocolAt = indexHtml.indexOf('src="/assets/js/home-protocol.js');
  assert.ok(lazyAt > 0 && lazyAt < protocolAt, 'lazy.js home-protocol.js oncesinde yuklenmeli');
});
