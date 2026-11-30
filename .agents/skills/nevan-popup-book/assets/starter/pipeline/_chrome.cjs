/* ============================================================================
   NEVAN MOTION 3D PIPELINE — _chrome.cjs
   Server HTTP lokal (tanpa CORS untuk Three.js ESM) + peluncur Chrome WebGL GPU.
   ============================================================================ */
'use strict';

const fs = require('fs');
const http = require('http');
const path = require('path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
};

function readCanvasSize(rootDir) {
  try {
    const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    if (/<body[^>]*\bdata-format=["']16x9["']/i.test(html)) {
      return { width: 1920, height: 1080, format: '16x9' };
    }
  } catch (_) {}
  return { width: 1080, height: 1920, format: '9x16' };
}

function findNodeModule(rootDir, pkgName) {
  let cur = path.resolve(rootDir);
  for (let i = 0; i < 6; i++) {
    const cand = path.join(cur, 'node_modules', pkgName);
    if (fs.existsSync(cand)) return cand;
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return null;
}

function findChromeExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function loadPuppeteer(rootDir) {
  for (const pkg of ['puppeteer-core', 'puppeteer']) {
    const dir = findNodeModule(rootDir, pkg);
    if (dir) return require(dir);
  }
  for (const pkg of ['puppeteer-core', 'puppeteer']) {
    try { return require(pkg); } catch (_) {}
  }
  throw new Error('puppeteer-core belum terpasang. Jalankan `npm install` di folder workspace atau episode.');
}

function startStaticServer(rootDir, port = 0) {
  const threeDir = findNodeModule(rootDir, 'three');
  if (!threeDir) {
    throw new Error('Paket `three` tidak ditemukan di node_modules. Jalankan `npm install three puppeteer-core`.');
  }

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
        if (cleanUrl === '/favicon.ico') { res.writeHead(204); res.end(); return; }
        let filePath;
        if (cleanUrl.startsWith('/vendor/three/')) {
          const rel = cleanUrl.slice('/vendor/three/'.length);
          filePath = path.resolve(threeDir, rel);
          if (!filePath.startsWith(threeDir)) { res.writeHead(403); res.end('Forbidden'); return; }
        } else {
          const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
          filePath = path.resolve(rootDir, rel);
          if (!filePath.startsWith(path.resolve(rootDir))) { res.writeHead(403); res.end('Forbidden'); return; }
        }

        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          res.writeHead(404);
          res.end('Not found: ' + cleanUrl);
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        fs.createReadStream(filePath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function openBrowser(rootDir) {
  const pptr = loadPuppeteer(rootDir);
  const exe = findChromeExecutable();
  // Mode OpenGL ANGLE (`--use-angle=gl`) menghindari stall DXGI/D3D11 readback di Windows (~15x lebih cepat!)
  const candidates = process.platform === 'win32'
    ? [
        ['--no-sandbox', '--use-gl=angle', '--use-angle=gl', '--enable-webgl', '--ignore-gpu-blocklist', '--font-render-hinting=none'],
        ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--font-render-hinting=none'],
      ]
    : [
        ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--font-render-hinting=none'],
        ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl'],
      ];

  for (const args of candidates) {
    const opts = { headless: 'new', args };
    if (exe) opts.executablePath = exe;
    try {
      const browser = await pptr.launch(opts);
      const testPage = await browser.newPage();
      const glOk = await testPage.evaluate(() => {
        const c = document.createElement('canvas');
        return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
      });
      await testPage.close();
      if (glOk) return browser;
      await browser.close();
    } catch (_) {}
  }
  throw new Error('Gagal membuka Chrome dengan dukungan WebGL.');
}

module.exports = { openBrowser, readCanvasSize, startStaticServer };
