// Sozdizimi kapisi — elle dosya listesi YOKTUR.
//
// Kapsam dosya sisteminden turetilir: kok service-worker, assets/js, workers ve
// scripts altindaki tum .js dosyalari. Yeni bir modul eklendiginde package.json'a
// dokunmak gerekmez; dosya kapiya kendiliginden girer.
//
// HTML icindeki satir ici <script> bloklari da kapidadir (oyunlar, oracle:
// binlerce satir). src'siz, JSON/importmap olmayan her blok ayiklanir:
//   klasik  -> vm.Script ile ayristirilir (calistirilmaz)
//   module  -> gecici .mjs'e yazilip node --check'ten gecer
// Satir numaralari HTML dosyasindaki satira denk gelir.
//
// Kullanim: node scripts/check-syntax.js [--list]

const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFile, execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const ignoredDirs = new Set(['.git', 'node_modules', '.wrangler', 'playwright-report', 'test-results']);

// Ucuncu taraf paketler kendi sozdizimlerinden sorumlu; onlari kapiya sokma.
// macOS/exFAT ._ meta dosyalari JS degildir (gitignore'da da yoksayilir).
const skipFile = (file) => /\.min\.js$/.test(file) || file.includes(`${path.sep}vendor${path.sep}`)
  || path.basename(file).startsWith('._');

const roots = [
  path.join(root, 'service-worker.js'),
  path.join(root, 'assets', 'js'),
  path.join(root, 'workers'),
  path.join(root, 'scripts')
];

function listJs(target) {
  if (!fs.existsSync(target)) return [];
  const stat = fs.statSync(target);
  if (stat.isFile()) return target.endsWith('.js') && !skipFile(target) ? [target] : [];
  return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
    if (ignoredDirs.has(entry.name)) return [];
    return listJs(path.join(target, entry.name));
  });
}

const files = [...new Set(roots.flatMap(listJs))].sort();

// --- Satir ici <script> bloklari ------------------------------------------
// Takip edilen HTML'ler (git yoksa dosya sistemi). Uretim ciktisi ve rapor
// klasorleri ignoredDirs ile disarida kalir.
function listHtml() {
  try {
    const out = execFileSync('git', ['ls-files', '-z', '--', '*.html'], { cwd: root, encoding: 'utf8' });
    return out.split('\0').filter(Boolean)
      .filter((rel) => !rel.split('/').some((part) => ignoredDirs.has(part) || part.startsWith('._')))
      .map((rel) => path.join(root, rel))
      .filter((file) => fs.existsSync(file));
  } catch {
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      if (ignoredDirs.has(entry.name) || entry.name.startsWith('._')) return [];
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walk(full);
      return entry.name.endsWith('.html') ? [full] : [];
    });
    return walk(root);
  }
}

const JS_TYPES = new Set(['', 'text/javascript', 'application/javascript', 'module']);

function attr(attrs, name) {
  const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
}

// Tarayici gibi SIRAYLA tara. Regex tek basina yetmiyor: bir HTML yorumunun
// icinde gecen `<script>` kelimesi (index.html'de tembel modul notu boyle
// anlatiliyor) sahte blok acip arkasindaki turkce metni JS sanıyordu.
// Bu yuzden once hangisi geliyorsa onu tuket: yorum mu, betik mi.
function inlineScripts(file) {
  const html = fs.readFileSync(file, 'utf8');
  const blocks = [];
  let i = 0;
  while (i < html.length) {
    const comment = html.indexOf('<!--', i);
    const open = html.slice(i).search(/<script\b/i);
    const script = open === -1 ? -1 : i + open;
    if (script === -1 && comment === -1) break;
    // Once gelen kazanir; yorum betikten onceyse betik tagi yorumun icindedir.
    if (comment !== -1 && (script === -1 || comment < script)) {
      const end = html.indexOf('-->', comment + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    const gt = html.indexOf('>', script);
    if (gt === -1) break;
    const attrs = html.slice(script + 7, gt);
    // Tarayici da satir ici betigi ilk </script>'te bitirir; ayni kural.
    const closeRe = /<\/script\s*>/gi;
    closeRe.lastIndex = gt + 1;
    const close = closeRe.exec(html);
    const bodyEnd = close ? close.index : html.length;
    i = close ? close.index + close[0].length : html.length;
    if (attr(attrs, 'src') !== null) continue;
    const type = (attr(attrs, 'type') || '').trim().toLowerCase();
    if (!JS_TYPES.has(type)) continue; // ld+json, importmap, sablonlar
    const code = html.slice(gt + 1, bodyEnd);
    if (!code.trim()) continue;
    blocks.push({ file, line: html.slice(0, gt + 1).split('\n').length, code, module: type === 'module' });
  }
  return blocks;
}

const inline = listHtml().flatMap(inlineScripts);

if (process.argv.includes('--list')) {
  files.forEach((file) => console.log(path.relative(root, file)));
  inline.forEach((b) => console.log(`${path.relative(root, b.file)}:${b.line} <script${b.module ? ' type=module' : ''}>`));
  process.exit(0);
}

if (!files.length) {
  console.error('check-syntax: hicbir dosya bulunamadi — kapsam kokleri yanlis olabilir.');
  process.exit(1);
}

// node --check'i sinirli eszamanlilikla kos; 65 dosya icin surec patlamasini onler.
const CONCURRENCY = 8;
const failures = [];
let cursor = 0;

function runOne(file) {
  return new Promise((resolve) => {
    execFile(process.execPath, ['--check', file], (error, _stdout, stderr) => {
      if (error) failures.push({ file: path.relative(root, file), stderr: (stderr || '').trim() });
      resolve();
    });
  });
}

async function worker() {
  while (cursor < files.length) {
    const file = files[cursor];
    cursor += 1;
    await runOne(file);
  }
}

// Klasik bloklar ayni surecte ayristirilir (calistirilmaz). Modul bloklari
// import/export ve top-level await icerebilir; vm.Script bunlari reddeder,
// bu yuzden gecici .mjs + node --check. Basa bos satir eklenir ki hata
// satiri HTML'deki satira denk gelsin.
// realpath: macOS'ta /var -> /private/var; node hata metninde gercek yolu basar.
const tmpDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'check-syntax-')));
const moduleJobs = [];
inline.forEach((block, i) => {
  const label = `${path.relative(root, block.file)}:${block.line}`;
  if (block.module) {
    const tmp = path.join(tmpDir, `inline-${i}.mjs`);
    fs.writeFileSync(tmp, '\n'.repeat(block.line - 1) + block.code);
    moduleJobs.push({ tmp, label, rel: path.relative(root, block.file) });
    return;
  }
  try {
    new vm.Script(block.code, { filename: path.relative(root, block.file), lineOffset: block.line - 1 });
  } catch (error) {
    const where = error.stack ? error.stack.split('\n')[0] : '';
    failures.push({ file: `${label} (satir ici <script>)`, stderr: `${where} ${error.message}`.trim() });
  }
});

function runModule({ tmp, label, rel }) {
  return new Promise((resolve) => {
    execFile(process.execPath, ['--check', tmp], (error, _stdout, stderr) => {
      if (error) {
        const text = (stderr || '').split(tmp).join(rel).trim();
        failures.push({ file: `${label} (satir ici <script type=module>)`, stderr: text });
      }
      resolve();
    });
  });
}

Promise.all([
  ...Array.from({ length: Math.min(CONCURRENCY, files.length) }, worker),
  ...moduleJobs.map(runModule)
]).then(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  if (failures.length) {
    console.error('Sozdizimi kontrolu basarisiz:');
    for (const failure of failures) {
      console.error(`- ${failure.file}`);
      if (failure.stderr) {
        const lines = failure.stderr.split('\n');
        console.error(`  ${lines[0]}`);
        const reason = lines.slice(1).find((l) => /^\w*Error:/.test(l));
        if (reason) console.error(`  ${reason}`);
      }
    }
    process.exit(1);
  }
  console.log(`Syntax check passed (${files.length} JS files, ${inline.length} inline HTML scripts).`);
});
