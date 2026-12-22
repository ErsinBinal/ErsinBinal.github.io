#!/usr/bin/env node
// Yerel statik sunucu — GitHub Pages'i taklit eder, bagimliligi yoktur.
//
// CI'da smoke ve e2e, push edilen commit'i (canliyi degil) bununla test eder.
// python -m http.server'in dinleme kuyrugu 5'tir; paralel Playwright
// isci'leri altinda baglantilari sifirliyordu. Node'un kuyrugu 511.
//
// Pages ile ayni davranislar:
//   /dizin       -> 301 /dizin/        /dizin/ -> dizin/index.html
//   /sayfa       -> sayfa.html (varsa)
//   _ veya . ile baslayan yol parcalari ve _config.yml exclude listesi -> 404
//     (yayinda olmayan bir dosyaya bagimli sayfa yerelde de kirilsin)
//   bulunamayan -> 404.html, durum 404
//
// Kullanim: node tests/smoke/serve-static.mjs [port]   (varsayilan 8080)

import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const port = Number(process.argv[2] || process.env.PORT || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf'
};

// _config.yml'deki "exclude:" listesini oku (yalnizca "  - ad" satirlari).
function readExcludes() {
  const file = join(root, '_config.yml');
  if (!existsSync(file)) return [];
  const out = [];
  let inList = false;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^exclude:\s*$/.test(line)) { inList = true; continue; }
    if (inList) {
      const item = line.match(/^\s+-\s+["']?([^"'#\s]+)["']?/);
      if (item) out.push(item[1].replace(/\/$/, ''));
      else if (/^\S/.test(line)) inList = false;
    }
  }
  return out;
}
const excludes = readExcludes();

function isHidden(rel) {
  const parts = rel.split('/').filter(Boolean);
  if (parts.some((p) => p.startsWith('_') || p.startsWith('.'))) return true;
  return excludes.some((ex) => rel === ex || rel.startsWith(`${ex}/`));
}

function fileFor(rel) {
  const abs = normalize(join(root, rel));
  if (abs !== root && !abs.startsWith(root + sep)) return null;
  if (isHidden(rel)) return null;
  if (existsSync(abs) && statSync(abs).isFile()) return abs;
  if (existsSync(`${abs}.html`) && !rel.endsWith('/')) return `${abs}.html`;
  return null;
}

function send(res, status, file, method) {
  res.writeHead(status, {
    'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  if (method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}

const server = createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const rel = pathname.replace(/^\/+/, '');

  // Dizin: Pages gibi once sondaki / icin yonlendir, sonra index.html.
  const abs = normalize(join(root, rel));
  if (rel && !rel.endsWith('/') && !isHidden(rel) && existsSync(abs) && statSync(abs).isDirectory()) {
    res.writeHead(301, { Location: `${pathname}/` }).end();
    return;
  }
  const target = fileFor(rel.endsWith('/') || rel === '' ? `${rel}index.html` : rel);
  if (target) return send(res, 200, target, req.method);
  return send(res, 404, join(root, '404.html'), req.method);
});

server.listen(port, '127.0.0.1', 511, () => {
  console.log(`serve-static: http://127.0.0.1:${port} (kok ${root}; ${excludes.length} exclude)`);
});
