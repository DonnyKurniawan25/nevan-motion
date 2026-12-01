/* ============================================================================
   NEVAN MOTION 3D PIPELINE — preview.cjs
   Jalankan server preview lokal untuk meninjau & menggeser timeline di browser.
   Pakai: node pipeline/preview.cjs [port]
   ============================================================================ */
'use strict';

const path = require('path');
const { startStaticServer } = require('./_chrome.cjs');

const ROOT = path.resolve(__dirname, '..');
const PORT = +(process.argv[2] || 4173);

startStaticServer(ROOT, PORT).then(({ baseUrl }) => {
  console.log(`[Nevan Motion 3D Preview] Buka di browser: ${baseUrl}/`);
  console.log(`  Tambahkan ?zona untuk garis panduan zona aman. Tekan Ctrl+C untuk berhenti.`);
}).catch(e => { console.error(e); process.exit(1); });
