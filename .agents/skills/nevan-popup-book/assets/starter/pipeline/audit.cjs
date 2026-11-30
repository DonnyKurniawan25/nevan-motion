/* ============================================================================
   NEVAN POP-UP BOOK 3D PIPELINE — audit.cjs
   Audit deterministik WebGL, bebas error JS, validasi halaman buku & subtitle,
   dan ekspor audio/cues.json untuk synth_audio.py.
   Pakai: node pipeline/audit.cjs
   ============================================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { openBrowser, readCanvasSize, startStaticServer } = require('./_chrome.cjs');

const ROOT = path.resolve(__dirname, '..');
const VP = readCanvasSize(ROOT);

(async () => {
  const srv = await startStaticServer(ROOT);
  const browser = await openBrowser(ROOT);
  const errors = [];
  const warnings = [];

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: VP.width, height: VP.height, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push('CONSOLE: ' + m.text());
    });

    await page.goto(`${srv.baseUrl}/index.html?clean`, { waitUntil: 'networkidle0' });
    await page.waitForFunction('document.body.dataset.ready === "1"', { timeout: 60000 });

    const meta = await page.evaluate(() => ({
      dur: window.FILM.DUR,
      fps: window.FILM.FPS,
      w: window.FILM.W,
      h: window.FILM.H,
      format: window.FILM.FORMAT || '16x9',
      gl: window.FILM.getWebGLInfo(),
      pages: window.FILM.getScenes(),
      cues: window.FILM.getCues(),
      bgmMood: window.EPISODE_CONFIG?.audio?.bgmMood || 'cinematic',
      bgmVolume: window.EPISODE_CONFIG?.audio?.bgmVolume ?? 0.22,
    }));

    if (!meta.gl.ok) errors.push('WebGL context gagal diinisialisasi.');
    if (!meta.pages.length) errors.push('Daftar pages kosong di src/episode.js.');

    for (const pg of meta.pages) {
      const midT = (pg.start + pg.end) / 2;
      const box = await page.evaluate((t) => {
        window.FILM.seek(t);
        const sub = document.getElementById('npb-subtitle')?.firstElementChild;
        return { subRect: sub ? sub.getBoundingClientRect().toJSON() : null };
      }, midT);
      if (box.subRect && (box.subRect.left < 20 || box.subRect.right > VP.width - 20)) {
        warnings.push(`Halaman "${pg.id}" subtitle mepet tepi horizontal.`);
      }
    }

    const cuesPath = path.join(ROOT, 'audio', 'cues.json');
    fs.mkdirSync(path.dirname(cuesPath), { recursive: true });
    fs.writeFileSync(cuesPath, JSON.stringify({
      duration: meta.dur,
      fps: meta.fps,
      bgmMood: meta.bgmMood,
      bgmVolume: meta.bgmVolume,
      cues: meta.cues,
    }, null, 2), 'utf8');

    console.log(`[Nevan Pop-Up Book Audit] Format ${meta.format} (${meta.w}x${meta.h}) | Durasi ${meta.dur.toFixed(2)}s | ${meta.pages.length} halaman | ${meta.cues.length} SFX cue`);
    console.log(`  Cues -> ${cuesPath}`);
    if (warnings.length) {
      console.log('  PERINGATAN:');
      warnings.forEach((w) => console.log('   -', w));
    }
    if (errors.length) {
      console.error('  GAGAL AUDIT:');
      errors.forEach((e) => console.error('   !', e));
      process.exitCode = 1;
    } else {
      console.log('[Nevan Pop-Up Book Audit] LULUS 100%!');
    }
  } finally {
    await browser.close();
    srv.server.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
