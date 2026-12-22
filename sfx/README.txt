Generator SFX (sintetis, deterministik).
1) node events.js ../timeline.js      -> menulis events.json (waktu kejadian dari timeline)
2) python3 sfx.py                       -> out/sfx-track-330s.wav, out/oneshot/*.wav, out/DAFTAR_SFX.txt
3) ffmpeg -i out/sfx-track-330s.wav -c:a libmp3lame -b:a 192k out/sfx-track-330s.mp3
Butuh numpy dan scipy. Jalankan di folder ini. Tipe kejadian yang dikenali events.js: wipe, glitch, stamp, boom, blip, photo, click, tally.
Jenis kejadian dibaca otomatis dari timeline.js (transisi, foto, garis, kartu, angka, tally, teks).
