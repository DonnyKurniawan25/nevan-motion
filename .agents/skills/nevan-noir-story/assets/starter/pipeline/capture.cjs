/* ============================================================================
   NEVAN MOTION 3D PIPELINE — capture.cjs
   Potret frame uji di titik penting setiap adegan (atau timestamp kustom).
   Pakai: node pipeline/capture.cjs [tag] [t1,t2,...]
   ============================================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { openBrowser, readCanvasSize, startStaticServer } = require('./_chrome.cjs');

const ROOT = path.resolve(__dirname, '..');
const VP = readCanvasSize(ROOT);

(async () => {
  const tag = process.argv[2] || 'qa';
  const customTimes = process.argv[3]
    ? process.argv[3].split(',').map(Number).filter(n => Number.isFinite(n))
    : null;

  const outDir = path.join(ROOT, 'out', `_shots_${tag}`);
  fs.mkdirSync(outDir, { recursive: true });

  const srv = await startStaticServer(ROOT);
  const browser = await openBrowser(ROOT);

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: VP.width, height: VP.height, deviceScaleFactor: 1 });
    await page.goto(`${srv.baseUrl}/index.html?clean`, { waitUntil: 'networkidle0' });
    await page.waitForFunction('document.body.dataset.ready === "1"', { timeout: 60000 });

    let times = customTimes;
    if (!times || !times.length) {
      times = await page.evaluate(() => {
        const scenes = window.FILM.getScenes();
        const pts = [];
        scenes.forEach(s => {
          const d = Math.max(0.5, s.end - s.start);
          pts.push(+(s.start + d * 0.62).toFixed(2));
        });
        return pts.length ? pts : [0.5, 2.0, 4.0];
      });
    }

    const manifest = [];
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      const info = await page.evaluate(ts => new Promise(r => {
        const res = window.FILM.seek(ts);
        requestAnimationFrame(() => requestAnimationFrame(() => r(res)));
      }), t);
      const fname = `shot_${String(i).padStart(2, '0')}_${t.toFixed(2)}s.png`;
      await page.screenshot({ path: path.join(outDir, fname), type: 'png' });
      manifest.push({ file: fname, t, sceneId: info.sceneId, env: info.env });
    }

    fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
    console.log(`[Nevan Motion 3D Capture] LULUS ${manifest.length} frame -> ${outDir}`);
  } finally {
    await browser.close();
    srv.server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
