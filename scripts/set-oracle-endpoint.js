const fs = require('fs');
const path = require('path');

const endpoint = String(process.argv[2] || '').trim();

if (!endpoint) {
  console.error('Usage: npm run set:oracle-endpoint -- https://your-worker.workers.dev');
  process.exit(1);
}

let url;
try {
  url = new URL(endpoint);
} catch {
  console.error(`Invalid Oracle endpoint URL: ${endpoint}`);
  process.exit(1);
}

if (url.protocol !== 'https:') {
  console.error('Oracle endpoint must use https.');
  process.exit(1);
}

if (!url.hostname.endsWith('.workers.dev')) {
  console.error('Oracle endpoint must be a workers.dev URL for the current CSP.');
  process.exit(1);
}

url.pathname = url.pathname.replace(/\/+$/, '') || '/';
url.search = '';
url.hash = '';

const normalized = url.toString().replace(/\/$/, '');
// Adres iki yerde yasiyor: meta etiketi ve CSP connect-src. CSP artik tam host
// yaziyor (*.workers.dev degil); biri unutulursa istek sessizce engellenir.
const root = path.resolve(__dirname, '..');
const metaRe = /(<meta\s+name="convivium-oracle-endpoint"\s+content=")([^"]*)("\s*\/?>)/;
const eski = (fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(metaRe) || [])[2];
if (!eski) {
  console.error('Could not find convivium-oracle-endpoint meta tag in index.html.');
  process.exit(1);
}

const atla = new Set(['node_modules', '.git', '.claude', '.wrangler']);
const uzantilar = /\.(html|js)$/;
let degisen = 0;
(function gez(klasor) {
  for (const oge of fs.readdirSync(klasor, { withFileTypes: true })) {
    if (atla.has(oge.name) || oge.name.startsWith('._')) continue;
    const tam = path.join(klasor, oge.name);
    if (oge.isDirectory()) { gez(tam); continue; }
    if (!uzantilar.test(oge.name)) continue;
    const kaynak = fs.readFileSync(tam, 'utf8');
    const yeni = kaynak.split(new URL(eski).origin).join(url.origin)
      .replace(metaRe, `$1${normalized}$3`);
    if (yeni !== kaynak) { fs.writeFileSync(tam, yeni); degisen += 1; }
  }
})(root);
console.log(`Oracle endpoint set: ${normalized} (${degisen} dosya)`);
