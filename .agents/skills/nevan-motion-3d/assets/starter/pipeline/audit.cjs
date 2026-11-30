/* ============================================================================
   NEVAN MOTION 3D PIPELINE — audit.cjs
   Audit deterministik WebGL, bebas error JS, cek zona aman UI & caption,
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
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
    page.on('console', m => {
      if (m.type() === 'error') errors.push('CONSOLE: ' + m.text());
    });

    await page.goto(`${srv.baseUrl}/index.html?clean`, { waitUntil: 'networkidle0' });
    await page.waitForFunction('document.body.dataset.ready === "1"', { timeout: 60000 });

    const meta = await page.evaluate(() => ({
      dur: window.FILM.DUR,
      fps: window.FILM.FPS,
      w: window.FILM.W,
      h: window.FILM.H,
      mode: window.FILM.MODE || 'character',
      gl: window.FILM.getWebGLInfo(),
      scenes: window.FILM.getScenes(),
      cues: window.FILM.getCues(),
      bgmMood: window.EPISODE_CONFIG?.audio?.bgmMood || 'upbeat',
      bgmVolume: window.EPISODE_CONFIG?.audio?.bgmVolume ?? 0.20,
    }));

    if (!meta.gl.ok) errors.push('WebGL context gagal diinisialisasi.');
    if (!meta.scenes.length) errors.push('Daftar SCENES kosong.');

    // Periksa layout UI & caption di titik tengah setiap adegan (batas zona menyesuaikan mode!)
    const maxUiBottom = meta.mode === 'motion-only' ? 1375 : 960;
    for (const sc of meta.scenes) {
      const midT = (sc.start + sc.end) / 2;
      const box = await page.evaluate((t) => {
        window.FILM.seek(t);
        const uiEl = document.getElementById('nm-ui-stage');
        const capEl = document.getElementById('nm-caption-wrap');
        const uiChild = uiEl?.firstElementChild;
        const capChild = capEl?.firstElementChild;
        return {
          uiRect: uiChild ? uiChild.getBoundingClientRect().toJSON() : null,
          capRect: capChild ? capChild.getBoundingClientRect().toJSON() : null,
        };
      }, midT);

      if (VP.format === '9x16' && box.uiRect) {
        if (box.uiRect.bottom > maxUiBottom) {
          warnings.push(`Scene "${sc.id}" UI bawah di y=${Math.round(box.uiRect.bottom)}px (melewati batas ${maxUiBottom}px untuk mode ${meta.mode})`);
        }
        if (box.uiRect.left < 20 || box.uiRect.right > VP.width - 20) {
          warnings.push(`Scene "${sc.id}" UI mepet tepi horizontal (${Math.round(box.uiRect.left)}..${Math.round(box.uiRect.right)})`);
        }
      }
      if (box.capRect && (box.capRect.left < 24 || box.capRect.right > VP.width - 24)) {
        warnings.push(`Scene "${sc.id}" caption terlalu lebar (${Math.round(box.capRect.width)}px)`);
      }
    }

    // Ekspor audio/cues.json
    const cuesPath = path.join(ROOT, 'audio', 'cues.json');
    fs.mkdirSync(path.dirname(cuesPath), { recursive: true });
    fs.writeFileSync(cuesPath, JSON.stringify({
      duration: meta.dur,
      fps: meta.fps,
      mode: meta.mode,
      bgmMood: meta.bgmMood,
      bgmVolume: meta.bgmVolume,
      cues: meta.cues,
    }, null, 2), 'utf8');

    console.log(`[Nevan Motion 3D Audit] Mode ${meta.mode} | Resolusi ${meta.w}x${meta.h} | Durasi ${meta.dur.toFixed(2)}s | ${meta.scenes.length} adegan | ${meta.cues.length} SFX cue`);
    console.log(`  Cues -> ${cuesPath}`);
    if (warnings.length) {
      console.log('  PERINGATAN:');
      warnings.forEach(w => console.log('   -', w));
    }
    if (errors.length) {
      console.error('  GAGAL AUDIT:');
      errors.forEach(e => console.error('   !', e));
      process.exitCode = 1;
    } else {
      console.log('[Nevan Motion 3D Audit] LULUS 100%!');
    }
  } finally {
    await browser.close();
    srv.server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
