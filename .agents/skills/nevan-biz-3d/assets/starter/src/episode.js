// Timeline Episode Demo Orisinal — Nevan Biz 3D v1.1 (Cafe & Drive-Thru 3D Edition!)
// Topik: Simulasi Bisnis Kedai Kopi 2 Lantai + Drive Thru 60 Juta/Bulan
// Disinkronkan tepat ke timestamp VO (46.67 detik) dari src/words.js
window.EPISODE = {
  duration: 46.670,
  handle: '@nevanmotion',
  brandBadge: 'nevan biz 3D',
  captionMaxWords: 3,
  highlightWords: [
    'ruko', 'kedai', 'kopi', 'lantai', 'drive', 'thru', 'ramai', 'hp', 'status',
    'omzet', 'enam', 'puluh', 'juta', 'bersihnya', 'empat', 'pas', 'laba', 'murni', 'selamat', 'otomatis',
  ],
  worldConfig: {
    shopTheme: 'cafe',
    buildingLabel: 'KOPI SUDUT',
    landmarkLabel: 'KANTOR',
    kioskLabel: 'DRIVE THRU',
    shopCounterLabel: 'KOPI SUDUT',
    scaleLeftLabel: 'BIAYA 36',
    scaleRightLabel: 'KOPI 36',
  },
  scenes: [
    // 1. Setup: Ubah Ruko Kecil Dekat Perkantoran -> Kedai Kopi 2 Lantai!
    {
      id: 'cafe_upgrade',
      start: 0.0,
      end: 5.55,
      world: 'town',
      floors: 2,
      upgradeFloor2At: 2.75, // pop ke 2 lantai tepat saat "kedai kopi dua lantai"
      camFrom: [13.5, 12.8, 20.0],
      camTo: [11.0, 11.4, 18.2],
      lookFrom: [-1.0, 1.6, -1.2],
      lookTo: [-0.8, 1.8, -1.0],
      ledgerCard: {
        at: 0.30,
        title: 'KONSEP BISNIS',
        footnote: 'Ilustrasi simulasi bisnis F&B',
        rows: [
          { at: 0.40, label: 'Ruko dekat perkantoran', value: '2 Lantai', color: '#92400e' },
          { at: 2.95, label: 'Lantai 2 + ruang kerja', value: '40 Kursi', color: '#0284c7' },
        ],
      },
      sfx: [{ at: 2.80, type: 'pop', vol: 0.45 }],
    },

    // 2. Loket Drive Thru + Kanopi Motor + Antrean Pagi Langsung Ramai!
    {
      id: 'drivethru_crowd',
      start: 5.55,
      end: 10.05,
      world: 'town',
      floors: 2,
      showCanopy: true,
      showMotorcycles: true,
      showKiosk: true,
      kioskPopAt: 0.55,
      showCrowd: true,
      camFrom: [11.5, 11.2, 20.5],
      camTo: [13.2, 10.2, 19.2],
      lookFrom: [0.6, 1.7, -0.2],
      lookTo: [1.6, 1.7, 0.2],
      ledgerCard: {
        at: 0.25,
        title: 'TRAFFIC HARIAN',
        footnote: 'Ilustrasi simulasi jam sibuk pagi',
        rows: [
          { at: 0.55, label: 'Loket Drive Thru pagi', value: '120 cup / hari', color: '#d97706' },
          { at: 2.20, label: 'Antrean pekerja kantor', value: 'Langsung ramai!', color: '#16a34a' },
        ],
      },
      sfx: [{ at: 0.60, type: 'chime', vol: 0.45 }],
    },

    // 3. Interior Kedai Kopi 3D + Mesin Espresso + Barista & Smartphone Status Pesanan!
    {
      id: 'cafe_app_demo',
      start: 10.05,
      end: 18.25,
      world: 'shop',
      staffAction: 'talk',
      customerAction: 'idle',
      camFrom: [-2.4, 3.05, 5.2],
      camTo: [-1.5, 2.85, 4.7],
      lookFrom: [0.25, 1.65, -0.9],
      lookTo: [0.30, 1.65, -0.9],
      bubbles: [
        { at: 0.35, endAt: 2.95, text: 'Kak, kopi susu arenku udah jadi?', x: 0.50, y: 0.22 },
      ],
      phoneMockup: {
        at: 3.10, // muncul tepat saat "tercatat otomatis di HP"
        type: 'statusTimeline',
        eyebrow: 'STATUS PESANAN',
        shopName: 'Kopi Sudut & Bakery',
        subTitle: 'Order #0048 · Raka',
        steps: [
          { label: 'Pesanan Masuk', time: '08.12 WIB' },
          { label: 'Sedang Diracik', time: '08.14 WIB' },
          { label: 'Croissant Hangat', time: '08.16 WIB' },
          { label: 'Siap Diambil', time: '08.18 WIB' },
          { label: 'Selesai', time: '' },
        ],
        itemLine: '2x Kopi Susu Aren + Croissant',
        total: 'Rp68.000',
        payStatus: 'Lunas QRIS',
        ctaText: 'Ambil di Bar / Drive Thru',
      },
    },

    // 4. Math Studio: Balok Emas Omzet 60 Juta Sebulan + Kartu Breakdown
    {
      id: 'omzet_60_juta',
      start: 18.25,
      end: 22.05,
      world: 'mathStudio',
      mathMode: 'revenueSlice',
      slices: [],
      camFrom: [0.0, 5.2, 16.5],
      camTo: [0.0, 4.8, 15.2],
      lookFrom: [0.0, 1.4, 0.0],
      lookTo: [0.0, 1.4, 0.0],
      ledgerCard: {
        at: 0.15,
        title: 'OMZET 1 BULAN',
        footnote: 'Ilustrasi, angka tiap kota beda',
        rows: [
          { at: 0.25, label: 'Penjualan kopi harian', value: 'Rp36 juta', color: '#92400e' },
          { at: 0.70, label: 'Roti & pastry', value: 'Rp14 juta', color: '#d97706' },
          { at: 1.15, label: 'Ruang kerja & meeting', value: 'Rp10 juta', color: '#0284c7' },
          { at: 1.65, label: 'TOTAL OMZET', value: 'Rp60 juta', isTotal: true },
        ],
      },
      mathBadge: { at: 1.70, text: '60 JUTA', y: 0.56, box: false, fontSize: 54 },
    },

    // 5. Math Studio: Pisau 3D Memotong Balok Emas (-36 Juta) -> Laba Bersih 24 Juta!
    {
      id: 'slice_profit_24',
      start: 22.05,
      end: 31.45,
      world: 'mathStudio',
      mathMode: 'revenueSlice',
      slices: [
        { at: 1.30 }, // bahan baku
        { at: 2.65 }, // barista
        { at: 4.00 }, // operasional
      ],
      camFrom: [0.2, 5.0, 16.8],
      camTo: [0.6, 4.7, 15.6],
      lookFrom: [0.4, 1.4, 0.0],
      lookTo: [0.4, 1.4, 0.0],
      ledgerCard: {
        at: 0.20,
        title: 'HITUNGAN 1 BULAN',
        footnote: 'Ilustrasi, angka tiap kota beda',
        rows: [
          { at: 0.25, label: 'Omzet kotor', value: 'Rp60 juta' },
          { at: 1.25, label: 'Bahan baku kopi & susu', value: '- Rp16 juta' },
          { at: 2.60, label: 'Gaji tim barista', value: '- Rp10 juta' },
          { at: 3.95, label: 'Sewa + operasional', value: '- Rp10 juta' },
          { at: 6.20, label: 'LABA BERSIH', value: 'Rp24 juta', isTotal: true },
        ],
      },
      mathBadge: { at: 6.25, text: '24 JUTA BERSIH', y: 0.62, bg: '#fde047', fontSize: 44 },
    },

    // 6. Math Studio: Timbangan Fisik 3D BIAYA 36 vs KOPI 36 -> PAS!
    {
      id: 'balance_pas',
      start: 31.45,
      end: 41.55,
      world: 'mathStudio',
      mathMode: 'balanceScale',
      balanceAt: 3.55, // tepat saat "dibayar pas dari penjualan kopi harian"
      camFrom: [0.0, 4.8, 17.5],
      camTo: [0.0, 4.4, 16.2],
      lookFrom: [0.0, 1.8, 0.0],
      lookTo: [0.0, 1.8, 0.0],
      ledgerCard: {
        at: 0.25,
        title: 'STRATEGI ARUS KAS',
        footnote: 'Roti + ruang kerja = 100% laba murni',
        rows: [
          { at: 0.45, label: 'Total biaya operasional', value: 'Rp36 juta', color: '#dc2626' },
          { at: 3.55, label: 'Penjualan kopi harian', value: 'Rp36 juta', color: '#16a34a' },
          { at: 6.50, label: 'Roti + ruang kerja', value: '+Rp24 juta murni!', color: '#0284c7' },
        ],
      },
      mathBadge: { at: 3.70, text: 'PAS!', y: 0.37, bg: '#fde047', fontSize: 64 },
    },

    // 7. Ending Selebrasi: Tim Barista Bersorak di Depan Kedai Kopi 2 Lantai + Drive Thru!
    {
      id: 'celebrate_ending',
      start: 41.55,
      end: 46.670,
      world: 'town',
      floors: 2,
      showCanopy: true,
      showMotorcycles: true,
      showKiosk: true,
      celebrate: true,
      camFrom: [1.2, 8.2, 22.5],
      camTo: [1.2, 9.2, 24.5],
      lookFrom: [0.8, 1.9, 0.2],
      lookTo: [0.8, 1.9, 0.2],
      ctaBanner: { at: 1.2, sub: 'Mau bikin simulasi bisnis 3D seperti ini?', text: 'Komen KOPI 3D' },
    },
  ],
};
