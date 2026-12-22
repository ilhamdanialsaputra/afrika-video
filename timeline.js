/* DATA MATERI - sunting di sini saja. Semua waktu dalam detik, `at` = detik sejak scene mulai.
   Total durasi semua scene HARUS 330 detik (engine memberi peringatan di console kalau tidak).
   Teks: *kata* = sorot warna aksen, _ = spasi tak terputus, \n = baris baru.
   Foto: file di folder assets/ (kalau belum ada tampil placeholder, video tetap ter-render). */
const AUTHOR = 'NAMA_MAHASISWA';   // <- ganti nama Anda (huruf besar, tanpa spasi ganda)

const tx = (t, x, y, o) => Object.assign({ type: 'text', t, x, y }, o);
const kick = (t, x, y, o) => tx(t, x, y, Object.assign({ f: 'mono', size: 40, c: 'acc', a: 'type', up: true }, o));
const ph = (src, x, y, w, o) => Object.assign({ type: 'photo', src: 'assets/' + src, x, y, w }, o);
const bar = (x, y, w, h, o) => Object.assign({ type: 'bar', x, y, w, h }, o);
const ghost = (t, x, y, size, o) => Object.assign({ type: 'ghost', t, x, y, size }, o);
const cards = (items, x, y, w, h, gap, o) => Object.assign({ type: 'cards', items, x, y, w, h, gap }, o);
const steps = (items, x, y, w, o) => Object.assign({ type: 'steps', items, x, y, w }, o);
const H1 = (t, x, y, w, size, o) => tx(t, x, y, Object.assign({ f: 'serif', size, w, fit: true }, o));
const BIG = (t, x, y, w, size, o) => tx(t, x, y, Object.assign({ f: 'cond', fw: 800, size, w, fit: true, a: 'chars', up: true }, o));
const P = (t, x, y, w, size, o) => tx(t, x, y, Object.assign({ f: 'body', size, w }, o));

window.TL = {
  author: AUTHOR,
  chapters: [null,
    { name: 'PEMBUKAAN' }, { name: 'GHANA 1957' }, { name: 'TAHUN AFRIKA 1960' },
    { name: 'JALUR BERSENJATA' }, { name: 'BENTENG PORTUGAL' }, { name: 'GELOMBANG SELATAN' }
  ],
  scenes: [
    /* ================= BABAK 1  00:00-00:40 ================= */
    { ch: 1, d: 10, theme: 'paper', yr: 1945, rec: 'ARSIP 01 · PEMBUKAAN', gl: [0.6, 1.3], layers: [
      ghost('1945', 900, 120, 400, { op: .10, drift: [-70, 0] }),
      kick('Video pembelajaran · Sejarah dunia', 100, 140, { at: .2 }),
      BIG('GERAKAN KEMERDEKAAN', 100, 200, 1720, 190, { at: .5 }),
      BIG('NEGARA-NEGARA *AFRIKA*', 100, 398, 1720, 190, { at: 1.0 }),
      bar(100, 650, 900, 10, { col: 'ochre', at: 1.8, ad: 1 }),
      P('Dari perundingan sampai perang bersenjata, *1951–1994*', 100, 690, 1600, 54, { at: 2.3 }),
      tx('MAHASISWA PENDIDIKAN SEJARAH · ' + AUTHOR, 100, 830, { f: 'mono', size: 40, tag: 'o', a: 'fade', at: 3.2, up: true }),
      tx('SEJARAH · 1945–1994', 1390, 815, { f: 'mono', size: 38, stamp: 'terra', r: -5, a: 'stamp', at: 3.8, ad: .5 })
    ] },
    { ch: 1, d: 10, theme: 'paper', yr: 1945, rec: 'ARSIP · EROPA 1945', bg: 'EROPA', layers: [
      bar(940, 150, 4, 720, { dir: 'y', at: .2, ad: 1 }),
      kick('Konteks · 1945', 100, 140, { at: .2 }),
      H1('Cengkeraman_Eropa\n*melemah*', 100, 195, 800, 92, { at: .5, a: 'words' }),
      P('Perang Dunia II menguras kas, tentara, dan wibawa negara penjajah.', 100, 420, 800, 44, { at: 1.6, a: 'fade' }),
      cards([{ h: 'EKONOMI', b: 'Hancur' }, { h: 'WIBAWA', b: 'Runtuh' }, { h: 'TUNTUTAN', b: 'Menguat', hi: true }], 100, 660, 250, 190, 25, { at: 3.5, step: .6, bs: 52 }),
      ph('eropa-hancur.jpg', 1000, 190, 820, { at: .8, r: 1.2, cap: 'REICHSTAG · BERLIN 1945', depth: '40,60' })
    ] },
    { ch: 1, d: 6, theme: 'paper', yr: 1945, rec: 'ARSIP · PETA KOLONIAL', bg: 'KOLONI', layers: [
      kick('Afrika · awal 1945', 100, 140, { at: .1 }),
      H1('Hampir seluruh\nbenua *dikuasai*\nEropa', 100, 190, 900, 92, { at: .3 }),
      P('Inggris, Prancis, Belgia, Portugal, dan penjajah lain. Hanya segelintir wilayah yang berdaulat.', 100, 560, 900, 44, { at: 1.4, a: 'fade' }),
      ph('peta-kolonial.png', 1230, 130, 474, { h: 780, at: .3, cap: 'PETA AFRIKA · 1939–40', kb: [1.0, 1.06, 0, 0, 0, 0] })
    ] },
    { ch: 1, d: 7, theme: 'paper', yr: 1955, rec: 'ARSIP · BANDUNG 18–24 APR 1955', bg: 'BANDUNG', layers: [
      ph('konferensi-bandung.jpg', 100, 170, 900, { at: .2, r: -1, cap: 'KAA BANDUNG · 1955', depth: '50,65' }),
      tx('BANDUNG 1955', 1090, 190, { f: 'mono', size: 60, stamp: 'terra', r: -4, a: 'stamp', at: .9 }),
      H1('Semangat\n*Bandung*', 1080, 340, 740, 100, { at: 1.4 }),
      P('Bangsa-bangsa Asia dan Afrika menyatakan: penjajahan harus berakhir.', 1080, 590, 730, 44, { at: 2.6, a: 'fade' })
    ] },
    { ch: 1, d: 7, theme: 'paper', yr: 1955, rec: 'PERTANYAAN PEMANTIK', bg: '?', layers: [
      kick('Pertanyaan pemantik', 100, 150, { at: .1 }),
      H1('Mengapa sebagian wilayah\nmerdeka lewat *perundingan*,\nsementara yang lain lewat *perang*?', 100, 220, 1720, 100, { at: .4, st: .12 }),
      bar(100, 650, 1720, 6, { at: 3, ad: 1.2 }),
      tx('JALUR KONSTITUSIONAL', 100, 720, { f: 'mono', size: 40, tag: 'o', a: 'fade', at: 3.6 }),
      tx('JALUR BERSENJATA', 760, 720, { f: 'mono', size: 40, tag: 't', a: 'fade', at: 4.3 })
    ] },

    /* ================= BABAK 2  00:40-01:40 ================= */
    { ch: 2, d: 18, theme: 'paper', yr: 1956, rec: 'ARSIP · AFRIKA UTARA 1951–1956', bg: 'MAGHRIB', layers: [
      kick('Babak 2 · Gelombang awal', 100, 140, { at: .3 }),
      H1('Dari Afrika Utara,\ntembok penjajah *retak*', 100, 195, 860, 78, { at: .6 }),
      P('Empat negara merdeka lebih dulu, 1951–1956.', 100, 400, 860, 42, { at: 2, a: 'fade', c: 'mut' }),
      ph('bourguiba.jpg', 1000, 150, 820, { at: .8, r: 1, pos: 'center 40%', cap: 'BOURGUIBA · TUNISIA 1956', depth: '55,45' }),
      cards([
        { h: 'LIBYA', b: '1951', s: 'bekas jajahan Italia' }, { h: 'SUDAN', b: '1956', s: 'dari Inggris–Mesir' },
        { h: 'MAROKO', b: '1956', s: 'dari Prancis' }, { h: 'TUNISIA', b: '1956', s: 'dari Prancis', hi: true }
      ], 100, 680, 410, 260, 26, { at: 6, step: 3, bs: 108, hs: 36 })
    ] },
    { ch: 2, d: 12, theme: 'paper', yr: 1957, rec: 'ARSIP · ACCRA 6 MAR 1957', gl: [.3], layers: [
      ph('ghana-perayaan-1957.jpg', 100, 190, 900, { at: .2, r: -1.2, cap: 'PERAYAAN MERDEKA · GHANA 1957', alt: ['ghana-1957.jpg', 'PRANGKO · MERDEKA GHANA 1957'], depth: '50,45' }),
      kick('Sub-Sahara pertama', 1080, 150, { at: .5 }),
      BIG('GHANA', 1070, 190, 750, 270, { at: .8, st: .08 }),
      tx('6 MARET 1957', 1090, 520, { f: 'mono', size: 56, stamp: 'terra', r: -3, a: 'stamp', at: 4.0 }),
      P('Negara Afrika Sub-Sahara pertama yang merdeka dari Inggris.', 1080, 650, 740, 46, { at: 5.6, a: 'fade' })
    ] },
    { ch: 2, d: 16, theme: 'paper', yr: 1957, rec: 'ARSIP · KWAME NKRUMAH', bg: 'CPP', layers: [
      ph('nkrumah.jpg', 100, 150, 480, { h: 600, at: .2, cap: 'KWAME NKRUMAH', depth: '50,40', r: -.8, kb: [1.0, 1.05, 0, 0, 0, 0] }),
      H1('Kwame Nkrumah', 100, 815, 760, 56, { at: 1 }),
      P('Jalur konstitusional dan mobilisasi massa', 100, 895, 960, 40, { at: 1.8, a: 'fade', c: 'mut' }),
      steps([
        { y: '1949', t: 'CPP didirikan', s: 'Partai massa yang menuntut pemerintahan sendiri' },
        { y: '1950', t: 'Aksi Positif', s: 'Mogok dan boikot tanpa kekerasan' },
        { y: '1951', t: 'Pemilu: CPP menang', s: 'Nkrumah dibebaskan dan memimpin pemerintahan' },
        { y: '1957', t: 'Merdeka, 6 Maret', s: 'Setelah berunding dengan Inggris', hi: true }
      ], 940, 190, 880, { at: 4.5, step: 3, gap: 190, size: 46, ssz: 38, ycol: 160, ysz: 40 })
    ] },
    { ch: 2, d: 14, theme: 'paper', yr: 1957, rec: 'ARSIP · POLA KONSTITUSIONAL', layers: [
      ghost('1957', 1050, 190, 400, { op: .09, drift: [-60, 0] }),
      kick('Jalur konstitusional', 100, 150, { at: .2 }),
      H1('Rakyat bergerak,\nInggris *berunding*', 100, 200, 1300, 104, { at: .5 }),
      cards([
        { h: 'LANGKAH 1', b: 'Massa bergerak', s: 'mogok, boikot, partai massa' },
        { h: 'LANGKAH 2', b: 'Suara rakyat', s: 'pemilu dimenangkan CPP' },
        { h: 'LANGKAH 3', b: 'Meja runding', s: 'peralihan kekuasaan dari Inggris', hi: true }
      ], 100, 520, 560, 240, 30, { at: 4, step: 1.8, bs: 58, hs: 32 }),
      P('Ghana menjadi inspirasi bagi gerakan merdeka di seluruh Afrika.', 100, 820, 1700, 46, { at: 8.5, a: 'fade' })
    ] },

    /* ================= BABAK 3  01:40-02:40 ================= */
    { ch: 3, d: 22, theme: 'paper', yr: 1960, rec: 'TAHUN AFRIKA · 1960', gl: [.4], layers: [
      kick('Tahun Afrika', 100, 140, { at: 2.6 }),
      { type: 'tally', at: 0, t0: 3, t1: 19.5, label: 'NEGARA MERDEKA', cols: 4, cw: 258, ch: 124, gap: 12, gx: 770, gy: 190, nx: 100, ny: 440, nsize: 240, nw: 640, cy: 770,
        items: [['KAMERUN', '1 JANUARI 1960'], ['TOGO', '27 APRIL 1960'], ['MADAGASKAR', '26 JUNI 1960'], ['KONGO-KINSHASA', '30 JUNI 1960'], ['SOMALIA', '1 JULI 1960'], ['BENIN', '1 AGUSTUS 1960'],
          ['NIGER', '3 AGUSTUS 1960'], ['VOLTA HULU', '5 AGUSTUS 1960'], ['PANTAI GADING', '7 AGUSTUS 1960'], ['CHAD', '11 AGUSTUS 1960'], ['AFRIKA TENGAH', '13 AGUSTUS 1960'], ['KONGO-BRAZZA', '15 AGUSTUS 1960'],
          ['GABON', '17 AGUSTUS 1960'], ['SENEGAL', '20 AGUSTUS 1960'], ['MALI', '22 SEPTEMBER 1960'], ['NIGERIA', '1 OKTOBER 1960'], ['MAURITANIA', '28 NOVEMBER 1960']] },
    ] },
    { ch: 3, d: 16, theme: 'paper', yr: 1960, rec: 'KOLASE · 1960', bg: 'MERDEKA', layers: [
      kick('Kolase kemerdekaan · 1960', 100, 130, { at: .1 }),
      ph('nigeria-1960.jpg', 100, 220, 540, { at: .5, r: -2, cap: 'PIDATO KEMERDEKAAN · 1960', depth: '38,45' }),
      ph('senghor.jpg', 690, 220, 540, { at: 4.7, r: 1.5, pos: 'center 20%', cap: 'LEOPOLD SENGHOR · SENEGAL', depth: '55,35' }),
      ph('somalia-1960.jpg', 1280, 220, 540, { at: 8.9, r: -1, pos: 'center 88%', cap: 'BENDERA · HARGEISA 1960', depth: '55,75' }),
      H1('Nigeria', 100, 610, 540, 62, { at: 1.2 }),
      P('Merdeka dari Inggris; negara terpadat di Afrika.', 100, 690, 540, 40, { at: 1.8, a: 'fade' }),
      H1('Koloni Prancis', 690, 610, 540, 62, { at: 5.4 }),
      P('Senegal, Mali, Pantai Gading, Chad, Gabon, dan lainnya.', 690, 690, 540, 40, { at: 6.0, a: 'fade' }),
      H1('Somalia', 1280, 610, 540, 62, { at: 9.6 }),
      P('Menyatukan wilayah bekas Inggris dan Italia.', 1280, 690, 540, 40, { at: 10.2, a: 'fade' }),
      bar(100, 850, 1720, 5, { at: 12.8, ad: 1 }),
      H1('Satu tahun. *Satu_benua* bergeser.', 100, 880, 1720, 60, { at: 13.1 })
    ] },
    { ch: 3, d: 11, theme: 'paper', yr: 1960, rec: 'ARSIP · KONGO 30 JUN 1960', bg: 'KONGO', layers: [
      kick('Kongo · 30 Juni 1960', 100, 150, { at: .2 }),
      H1('Patrice\n*Lumumba*', 100, 200, 820, 128, { at: .5 }),
      P('Perdana menteri pertama Kongo yang merdeka dari Belgia.', 100, 500, 820, 46, { at: 1.8, a: 'fade' }),
      tx('CATATAN', 100, 720, { f: 'mono', size: 40, tag: 't', a: 'fade', at: 5.5 }),
      P('Merdeka secara formal belum berarti jalan mulus.', 100, 790, 820, 46, { at: 6, a: 'fade' }),
      ph('lumumba.jpg', 1000, 170, 820, { at: .3, r: 1, pos: 'center 24%', cap: 'LUMUMBA · BRUSSELS 1960', depth: '55,30' })
    ] },
    { ch: 3, d: 11, theme: 'paper', yr: 1960, rec: 'PETA · AFRIKA SETELAH 1960', bg: '1962', layers: [
      kick('Peta berubah', 100, 150, { at: .1 }),
      H1('Peta Afrika\nberubah *cepat*', 100, 200, 680, 84, { at: .4 }),
      P('Tetapi tidak semua penjajah mau pergi lewat perundingan.', 100, 450, 660, 46, { at: 4.5, a: 'fade' }),
      bar(100, 720, 560, 8, { col: 'ochre', at: 6, ad: 1 }),
      tx('SELANJUTNYA · JALUR BERSENJATA', 100, 770, { f: 'mono', size: 40, tag: 't', a: 'fade', at: 7 }),
      ph('peta-merdeka.png', 1150, 120, 618, { h: 800, at: .3, cap: 'PETA POLITIK AFRIKA · 1962', kb: [1.0, 1.12, 0, 0, -1.5, 3] })
    ] },

    /* ================= BABAK 4  02:40-03:50 ================= */
    { ch: 4, d: 10, theme: 'coal', yr: 1954, rec: 'BABAK 4 · JALUR BERSENJATA', gl: [.3, 1.6], layers: [
      ghost('1954', 1050, 60, 400, { col: 'terra', op: .35, drift: [-50, 0] }),
      kick('Kontras jalur perjuangan', 100, 140, { at: .2, c: 'ochre' }),
      BIG('PERLAWANAN', 100, 190, 1720, 230, { at: .4 }),
      BIG('*BERSENJATA*', 100, 400, 1720, 230, { at: .9 }),
      bar(100, 700, 1720, 8, { col: 'terra', at: 1.8, ad: 1.2 }),
      tx('STUDI KASUS 1 · ALJAZAIR', 100, 760, { f: 'mono', size: 40, tag: 't', a: 'fade', at: 4 }),
      tx('STUDI KASUS 2 · KENYA', 100, 850, { f: 'mono', size: 40, tag: 'o', a: 'fade', at: 7 })
    ] },
    { ch: 4, d: 15, theme: 'coal', yr: 1954, rec: 'ARSIP · ALJAZAIR 1954', bg: 'FLN', layers: [
      ph('fln-aljazair.jpg', 100, 150, 400, { h: 555, at: .2, cap: "LARBI BEN M'HIDI · FLN", depth: '50,35', kb: [1.0, 1.05, 0, 0, 0, 0] }),
      BIG('ALJAZAIR', 100, 770, 700, 120, { at: 1 }),
      P('FLN melawan Prancis', 100, 900, 800, 42, { at: 2.2, a: 'fade', c: 'ochre' }),
      steps([
        { y: '1954', t: 'FLN angkat senjata', s: 'Pemberontakan dimulai 1 November', hi: true },
        { y: '1956–57', t: 'Pertempuran Aljir', s: 'Perang kota di ibu kota' },
        { y: '1954–62', t: 'Perang berdarah', s: 'Korban ratusan ribu jiwa; angka pastinya diperdebatkan' }
      ], 640, 190, 1180, { at: 3, step: 3.8, gap: 215, size: 48, ssz: 38, ycol: 200, ysz: 38 })
    ] },
    { ch: 4, d: 14, theme: 'coal', yr: 1962, rec: 'ARSIP · ALJIR 5 JUL 1962', bg: '1962', layers: [
      ph('aljazair-kerumunan-1962.jpg', 1020, 170, 800, { at: .2, r: 1, cap: 'ALJIR · JULI 1962', alt: ['aljazair-1962.jpg', 'ALJIR · MERDEKA 1962'], depth: '50,55' }),
      steps([
        { y: 'MAR 1962', t: 'Perjanjian Evian', s: 'Gencatan senjata dan jalan menuju referendum' },
        { y: '1 JUL 1962', t: 'Referendum', s: 'Mayoritas rakyat memilih merdeka' },
        { y: '5 JUL 1962', t: 'Aljazair merdeka', s: 'Setelah 132 tahun dijajah Prancis', hi: true }
      ], 100, 190, 880, { at: 1, step: 3.5, gap: 230, size: 46, ssz: 38, ycol: 250, ysz: 34 }),
      tx('MERDEKA 1962', 1070, 760, { f: 'mono', size: 64, stamp: 'ochre', r: -4, a: 'stamp', at: 8.8 })
    ] },
    { ch: 4, d: 14, theme: 'coal', yr: 1952, rec: 'ARSIP · KENYA 1952', bg: 'DARURAT', layers: [
      ph('mau-mau-tahanan.jpg', 100, 170, 800, { at: .2, cap: 'KAMP TAHANAN MAU MAU · KENYA', alt: ['mau-mau.jpg', 'JENDERAL ERSKINE · OPERASI MAU MAU'], depth: '50,50' }),
      BIG('KENYA', 100, 690, 800, 150, { at: 1 }),
      P('Mau Mau melawan kolonial Inggris', 100, 860, 800, 44, { at: 2.2, a: 'fade', c: 'ochre' }),
      steps([
        { y: '1952', t: 'Status darurat berlaku', s: 'Inggris menumpas Mau Mau dan menangkap tokoh nasionalis', hi: true },
        { y: '1952–60', t: 'Pemberontakan', s: 'Pejuang Mau Mau, banyak dari suku Kikuyu' },
        { y: '1960', t: 'Darurat dicabut', s: 'Inggris mulai membuka jalan konstitusional' }
      ], 960, 190, 860, { at: 1, step: 3.5, gap: 215, size: 46, ssz: 38, ycol: 200, ysz: 38 })
    ] },
    { ch: 4, d: 11, theme: 'coal', yr: 1963, rec: 'ARSIP · JOMO KENYATTA', bg: 'UHURU', layers: [
      ph('kenyatta.jpg', 1200, 130, 520, { h: 788, at: .2, r: -1, cap: 'JOMO KENYATTA · 1949', depth: '50,35', kb: [1.0, 1.05, 0, 0, 0, 0] }),
      H1('Jomo\n*Kenyatta*', 100, 190, 820, 124, { at: .5 }),
      steps([
        { y: '1952', t: 'Ditahan Inggris' }, { y: '1961', t: 'Dibebaskan' }, { y: '12 DES 1963', t: 'Kenya merdeka', hi: true }
      ], 100, 500, 840, { at: 2.5, step: 2.2, gap: 140, size: 46, ycol: 270, ysz: 34 })
    ] },
    { ch: 4, d: 6, theme: 'coal', yr: 1963, rec: 'PERBANDINGAN · HARGA KEMERDEKAAN', bg: 'PERANG', layers: [
      kick('Harga kemerdekaan', 100, 140, { at: .1, c: 'ochre' }),
      H1('Dua jalan bersenjata,\n*dua_kemerdekaan*', 100, 190, 1720, 72, { at: .2 }),
      cards([
        { h: 'ALJAZAIR', b: '1962', s: 'Delapan tahun perang melawan Prancis' },
        { h: 'KENYA', b: '1963', s: 'Darurat, penahanan, dan pemberontakan', hi: true }
      ], 100, 440, 840, 400, 40, { at: .8, step: .9, bs: 190, hs: 34, ss: 40 })
    ] },

    /* ================= BABAK 5  03:50-04:45 ================= */
    { ch: 5, d: 10, theme: 'coal', yr: 1961, rec: 'BABAK 5 · IMPERIUM PORTUGAL', gl: [.3], layers: [
      ghost('1961', 1050, 90, 400, { col: 'terra', op: .3, drift: [-50, 0] }),
      kick('Benteng kolonial terakhir', 100, 140, { at: .2, c: 'ochre' }),
      BIG('PORTUGAL', 100, 190, 1720, 230, { at: .4 }),
      BIG('*BERTAHAN*', 100, 395, 1720, 230, { at: .9 }),
      P('Lisabon menolak melepas koloninya, sementara gerilyawan mengangkat senjata.', 100, 690, 1500, 50, { at: 2.5, a: 'fade' }),
      tx('GUINEA-BISSAU', 100, 880, { f: 'mono', size: 40, tag: 't', a: 'fade', at: 4.5 }),
      tx('ANGOLA', 560, 880, { f: 'mono', size: 40, tag: 'o', a: 'fade', at: 5.3 }),
      tx('MOZAMBIK', 850, 880, { f: 'mono', size: 40, tag: 'g', a: 'fade', at: 6.1 })
    ] },
    { ch: 5, d: 16, theme: 'coal', yr: 1963, rec: 'ARSIP · GERILYA 1961–1964', bg: 'GERILYA', layers: [
      ph('cabral.jpg', 100, 170, 800, { at: .3, r: -.8, pos: 'center 20%', cap: 'AMÍCAR CABRAL · PAIGC', depth: '58,45' }),
      ph('angola-pejuang.jpg', 1020, 170, 800, { at: 1.5, r: .8, cap: 'PEJUANG KEMERDEKAAN ANGOLA', alt: ['angola-gerilya.jpg', 'KAMP FNLA · 1973'], depth: '50,55' }),
      cards([
        { h: 'GUINEA-BISSAU', b: '1963', s: 'PAIGC · Amílcar Cabral' },
        { h: 'ANGOLA', b: '1961', s: 'MPLA dan FNLA; UNITA menyusul 1966' },
        { h: 'MOZAMBIK', b: '1964', s: 'FRELIMO melawan Portugal', hi: true }
      ], 100, 690, 560, 260, 20, { at: 4, step: 3, bs: 90, hs: 32, ss: 40 })
    ] },
    { ch: 5, d: 14, theme: 'coal', yr: 1974, rec: 'ARSIP · LISABON 25 APR 1974', bg: '1974', layers: [
      ph('anyelir-tank-1974.jpg', 100, 170, 900, { at: .2, r: -1, pos: 'center 45%', kb: [1.0, 1.06, 0, 0, 0, 0], cap: 'LISABON · APRIL 1974', alt: ['revolusi-anyelir.jpg', 'REVOLUSI ANYELIR · 1974'], depth: '50,45' }),
      tx('25 APRIL 1974', 1090, 190, { f: 'mono', size: 58, stamp: 'ochre', r: 3, a: 'stamp', at: 1 }),
      H1('Revolusi\n*Anyelir*', 1080, 330, 740, 112, { at: 1.8 }),
      P('Tentara Portugal sendiri menggulingkan rezim yang terus berperang di Afrika.', 1080, 590, 740, 42, { at: 3.4, a: 'fade' })
    ] },
    { ch: 5, d: 15, theme: 'coal', yr: 1975, rec: 'ARSIP · MAPUTO 25 JUN 1975', bg: '1975', layers: [
      ph('samora-machel-1975.jpg', 1000, 170, 820, { at: .2, r: 1, pos: 'center 20%', cap: 'SAMORA MACHEL', alt: ['samora-machel.jpg', 'SAMORA MACHEL · 1985'], depth: '50,35' }),
      kick('Setelah Lisabon jatuh', 100, 140, { at: .2, c: 'ochre' }),
      steps([
        { y: '1974', t: 'Guinea-Bissau diakui', s: 'Proklamasi 1973; diakui Portugal 1974' },
        { y: '25 JUN 1975', t: 'Mozambik merdeka', s: 'FRELIMO memegang pemerintahan', hi: true },
        { y: '11 NOV 1975', t: 'Angola merdeka', s: 'MPLA mengumumkan kemerdekaan di Luanda' }
      ], 100, 200, 840, { at: 4, step: 3.7, gap: 230, size: 44, ssz: 38, ycol: 250, ysz: 34 })
    ] },

    /* ================= BABAK 6  04:45-05:30 ================= */
    { ch: 6, d: 12, theme: 'coal', yr: 1980, rec: 'BABAK 6 · GELOMBANG SELATAN', gl: [.3], layers: [
      kick('Gelombang selatan', 100, 108, { at: .1, c: 'ochre' }),
      ph('zimbabwe-perayaan-1980.jpg', 100, 200, 830, { at: .3, r: -.8, cap: 'PERAYAAN MERDEKA · ZIMBABWE 1980', alt: ['zimbabwe-1980.jpg', 'ROBERT MUGABE · 1980'], depth: '50,45' }),
      ph('namibia-upacara-1990.jpg', 990, 200, 830, { at: 5.8, r: .8, cap: 'UPACARA MERDEKA · NAMIBIA 1990', alt: ['namibia-1990.jpg', 'WINDHOEK · 21 MARET 1990'], depth: '50,60' }),
      BIG('ZIMBABWE', 100, 725, 830, 100, { at: 1.6 }),
      P('Bekas Rhodesia: gerilya, lalu perundingan 1979.', 100, 840, 830, 40, { at: 2.6, a: 'fade' }),
      BIG('NAMIBIA', 990, 725, 830, 100, { at: 7 }),
      P('Lepas dari Afrika Selatan setelah perjuangan panjang SWAPO.', 990, 840, 830, 40, { at: 7.8, a: 'fade' })
    ] },
    { ch: 6, d: 12, theme: 'paper', yr: 1994, rec: 'ARSIP · 27 APRIL 1994', wlabel: 'AFRIKA SELATAN 1994', bg: '1994', layers: [
      ph('mandela-1994.jpg', 1180, 130, 540, { h: 700, at: .3, r: 1, cap: 'NELSON MANDELA · 1994', depth: '45,40', kb: [1.0, 1.05, 0, 0, 0, 0] }),
      kick('Runtuhnya apartheid', 100, 140, { at: .2 }),
      H1('Afrika\nSelatan *1994*', 100, 190, 820, 112, { at: .5 }),
      steps([
        { y: '1990', t: 'Mandela dibebaskan' },
        { y: '27 APR 1994', t: 'Pemilu demokratis pertama', hi: true },
        { y: '10 MEI 1994', t: 'Mandela dilantik presiden' }
      ], 100, 520, 860, { at: 2.5, step: 2.4, gap: 140, size: 42, ycol: 270, ysz: 32 })
    ] },
    { ch: 6, d: 14, theme: 'paper', yr: 1994, rec: 'RINGKASAN · DUA POLA JALAN', bg: 'DUA JALAN', layers: [
      kick('Ringkasan visual', 100, 130, { at: .1 }),
      H1('Dua pola jalan menuju *merdeka*', 100, 175, 1720, 76, { at: .3 }),
      cards([
        { h: 'JALUR KONSTITUSIONAL', b: 'Perundingan', s: 'Massa, pemilu, negosiasi\n\nGhana 1957 · Afrika Utara · Tahun Afrika 1960' },
        { h: 'JALUR BERSENJATA', b: 'Perang gerilya', s: 'Perlawanan bersenjata\n\nAljazair 1962 · Kenya 1963 · Guinea-Bissau, Angola, Mozambik 1974–75 · Zimbabwe 1980 · Namibia 1990', hi: true }
      ], 100, 290, 840, 540, 40, { at: 1.2, step: 3.2, bs: 100, hs: 30, ss: 40 }),
      P('Apartheid runtuh pada 1994: tekanan panjang dan perundingan membuka pemilu untuk semua warga.', 100, 860, 1720, 40, { at: 9.6, a: 'fade' })
    ] },
    { ch: 6, d: 7, theme: 'paper', yr: 1994, rec: 'REFLEKSI', bg: '1994', layers: [
      kick('Refleksi pembelajaran', 100, 190, { at: .1 }),
      H1('Kemerdekaan lahir dari *tekanan_rakyat*:\nada yang ditempuh lewat *perundingan*,\nada yang harus lewat *perang*.', 100, 270, 1720, 84, { at: .4, st: .1 }),
      bar(100, 640, 1720, 8, { col: 'ochre', at: 4, ad: 1.2 }),
      tx('TERIMA KASIH · SELESAI', 100, 700, { f: 'mono', size: 40, tag: 'o', a: 'fade', at: 4.8 })
    ] }
  ]
};
