# Warung Gosip: Berita Kampung, Taruhan Reputasi

Simulator manajemen naratif dengan sedikit deduksi sosial. Kamu mengelola warung kecil di Kampung Melati selama 14 hari: belanja stok, atur harga dan tugas karyawan, lalu memilah gosip yang masuk setiap siang. Semua tokoh dan cerita fiktif.

## Cara menjalankan

Buka `index.html` langsung di browser (klik dua kali). Tidak butuh server, internet, instalasi, atau build.

Permainan tersimpan otomatis di `localStorage` browser dengan kunci `warungGosipSaveV2`. Ending yang sudah terbuka disimpan di `warungGosipEndingV2`.

Sejak 1.1.0 (13 Des 2026) situs live dan salinan itch.io mengirim satu catatan kunjungan per halaman dibuka ke laporan pribadi pemilik (laporan-game), lewat `kunjungan.js`: id acak perangkat (kunci `wg:device`), versi game, browser, dan layar. Alamat IP tidak disimpan. Dari file lokal tidak ada yang dikirim.

## Isi

- 4 fase per hari: Pagi (stok, harga, tugas, kejadian), Siang (papan gosip, 4 aksi), Sore (ringkasan), Malam (kejadian, upgrade, simpan).
- 33 kartu gosip (termasuk 3 kartu eksklusif), 15 upgrade dalam 4 kategori, 16 kejadian acak, dan cerita khusus untuk 6 warga.
- 7 akhir cerita: Warung Harmonis, Warung Seleb, Warung Reformasi, Warung Tetap Buka, Kampung Pecah, Warung Bangkrut, Warung Sepi.
- Layar minimal 360 px, tanpa aset luar: hanya emoji dan CSS.

## Struktur berkas

- `index.html`: kerangka halaman.
- `styles.css`: tampilan (kayu, krem, hijau daun, lampu kuning).
- `data.js`: semua isi permainan (kartu, warga, upgrade, kejadian, ending).
- `engine.js`: logika permainan tanpa DOM, bisa diuji di Node.
- `game.js`: antarmuka, input, dan simpan otomatis.
- `kunjungan.js`: catatan kunjungan ke laporan-game (hanya dari situs live dan itch.io).
