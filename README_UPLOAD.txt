PANDUAN UNGGAH DARI HP ANDROID (tanpa laptop)

ISI PROYEK
  index.html, style.css, engine.js, timeline.js  -> animasi (materi ada di timeline.js)
  render.js                                      -> render per babak -> klip MP4 bisu
  .github/workflows/render-video.yml             -> workflow utama (6 babak paralel + gabung FFmpeg)
  .github/workflows/render-video-berurutan.yml   -> cadangan (1 job, berurutan)
  assets/                                        -> 22 foto SUDAH terpasang (lihat PANDUAN/DAFTAR_FOTO.md)
  PANDUAN/                                       -> daftar foto + naskah voiceover

LANGKAH
1. Buka github.com di Chrome HP > repository Anda > Add file > Upload files.
   (Mode "Situs desktop" di menu titik tiga Chrome memudahkan.)
2. Unzip file ZIP ini dulu di HP (Files by Google > ketuk ZIP > Extract).
3. Unggah SEMUA isi hasil ekstrak. Folder .github harus ikut. Kalau Chrome tidak mau mengunggah folder
   tersembunyi, buat manual: Add file > Create new file > ketik  .github/workflows/render-video.yml
   lalu tempel isi file yang sama.
4. Folder assets/ (sekitar 16 MB, 22 foto) ikut diunggah. Ganti foto kapan saja dengan nama file yang sama.
   Foto yang hilang tidak membuat render gagal (muncul placeholder).
   Unggah di GitHub web dibatasi 100 file per sekali unggah dan 25 MB per file; paket ini aman.
5. Ganti NAMA_MAHASISWA di timeline.js baris 5 (ikon pensil di GitHub).
6. Tab Actions > "Render Video Afrika 330 detik (per babak, paralel)" > Run workflow.
7. Tunggu sekitar 10-20 menit. Di run yang selesai, bagian Artifacts, unduh
   "africa-kemerdekaan-330s-mp4" (ZIP berisi MP4 1920x1080, 30 fps, 330 detik, TANPA audio).
8. Impor MP4 ke CapCut, lalu pasang voiceover, musik, dan SFX sendiri.

JIKA ADA BABAK GAGAL: buka run > Re-run failed jobs. Jika tetap bermasalah, pakai workflow cadangan (berurutan).
UJI CEPAT DI HP: buka index.html lewat GitHub Pages atau file manager; tambahkan ?t=100 di URL untuk loncat ke detik 100.
RENDER SATU BABAK SAJA: edit angka matrix "babak" di render-video.yml (mis. [3]) lalu jalankan.
UKURAN: sekitar 100 MB. Jika terlalu besar, ubah CRF 24 menjadi 27 di render.js baris 11.
