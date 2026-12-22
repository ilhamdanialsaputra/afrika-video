UNGGAH DARI HP ANDROID
1. Ekstrak ZIP (Files by Google > Extract).
2. github.com (Chrome, mode Situs desktop) > repo > Add file > Upload files > unggah SEMUA isi, termasuk assets/, sfx/, PANDUAN/.
3. PENTING: kedua file di .github/workflows/ sudah BERUBAH (ada langkah "Prabangun aset"). Folder tersembunyi
   sering tidak ikut terunggah: buka file lama di GitHub > ikon pensil > ganti seluruh isinya dengan versi baru > Commit.
4. Pastikan file baru fx.js dan prebuild.py ikut terunggah.
5. Ganti NAMA_MAHASISWA di timeline.js.
6. Actions > "Render Video Afrika 330 detik (per babak, paralel)" > Run workflow. Unduh artifact hasilnya.
Gagal satu babak: Re-run failed jobs, atau pakai workflow cadangan (berurutan).
Preview di HP (tanpa prebuild) tetap jalan, hanya tanpa lapisan kedalaman, sobekan, dan tekstur.
