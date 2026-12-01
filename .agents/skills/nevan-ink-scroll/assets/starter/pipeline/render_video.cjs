/* ============================================================================
   NEVAN MOTION 3D PIPELINE — render_video.cjs
   Render deterministik WebGL 3D + UI 2D pada 30 atau 60 fps (BT.709 H.264 CRF 16).
   Mendukung render paralel banyak segmen!
   Pakai: node pipeline/render_video.cjs <ver> <segIdx> <segCount> [fps]
   ============================================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { openBrowser, readCanvasSize, startStaticServer } = require('./_chrome.cjs');

const ROOT = path.resolve(__dirname, '..');
const VP = readCanvasSize(ROOT);

(async () => {
  const ver = process.argv[2] || 'v1';
  const idx = +(process.argv[3] || 0);
  const cnt = +(process.argv[4] || 1);
  const fpsArg = +(process.argv[5] || 0);

  const outMp4 = path.join(ROOT, 'out', `seg-${ver}-${idx}.mp4`);
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });

  const srv = await startStaticServer(ROOT);
  const browser = await openBrowser(ROOT);

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: VP.width, height: VP.height, deviceScaleFactor: 1 });
    await page.goto(`${srv.baseUrl}/index.html?clean`, { waitUntil: 'networkidle0' });
    await page.waitForFunction('document.body.dataset.ready === "1"', { timeout: 60000 });

    const info = await page.evaluate(() => ({ dur: window.FILM.DUR, fps: window.FILM.FPS }));
    const FPS = fpsArg || info.fps || 30;
    const totalFrames = Math.round(info.dur * FPS);
    const fStart = Math.round((totalFrames * idx) / cnt);
    const fEnd = Math.round((totalFrames * (idx + 1)) / cnt);
    const tmpMp4 = outMp4 + '.part.mp4';

    // Gunakan CDP langsung + JPEG quality 96 agar 2.5x lebih cepat dari PNG dengan ketajaman visual tinggi
    const client = await page.createCDPSession();

    const ff = spawn('ffmpeg', [
      '-v', 'error', '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(FPS), '-i', '-',
      '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-bf', '0', '-g', String(FPS * 2),
      '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      tmpMp4,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });

    const t0 = Date.now();
    for (let f = fStart; f < fEnd; f++) {
      await page.evaluate(ts => window.FILM.seek(ts), f / FPS);

      const { data } = await client.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 94,
        optimizeForSpeed: true,
      });
      const buf = Buffer.from(data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));

      if ((f - fStart) % 120 === 0) {
        const done = f - fStart;
        const tot = fEnd - fStart;
        console.log(`[Nevan Motion 3D Render] seg ${idx}/${cnt} frame ${done}/${tot} @${FPS}fps (${Math.round((Date.now() - t0) / 1000)}s)`);
      }
    }

    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
    fs.renameSync(tmpMp4, outMp4);
    console.log(`[Nevan Motion 3D Render] LULUS seg ${idx} (${fEnd - fStart} frame) -> ${outMp4}`);
  } finally {
    await browser.close();
    srv.server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
