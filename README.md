# Warung Gosip: Berita Kampung, Taruhan Reputasi

Simulator manajemen naratif dengan sedikit deduksi sosial. Kamu mengelola warung kecil di Kampung Melati selama 14 hari: belanja stok, atur harga dan tugas karyawan, lalu memilah gosip yang masuk setiap siang. Semua tokoh dan cerita fiktif.

## Cara menjalankan

Buka `index.html` langsung di browser (klik dua kali). Tidak butuh server, internet, instalasi, atau build.

Permainan tersimpan otomatis di `localStorage` browser dengan kunci `warungGosipSaveV2`. Ending yang sudah terbuka disimpan di `warungGosipEndingV2`.

Sejak 1.1.0 (13 Des 2026) situs live dan salinan itch.io mengirim satu catatan kunjungan per halaman dibuka ke laporan pribadi pemilik (laporan-game), lewat `kunjungan.js`: id acak perangkat (kunci `wg:device`), versi game, browser, dan layar. Alamat IP tidak disimpan. Dari file lokal tidak ada yang dikirim.

## Nama panggilan dan Pengaturan (sejak 1.2.0, 13 Des 2026)

- Nama panggilan wajib (permintaan pemilik): sebelum masuk permainan (Mulai Baru, Lanjutkan, Main Lagi, Mulai Ulang) game meminta sekali nama 2 sampai 20 karakter, tanpa tombol Batal. Nama disimpan di kunci `wg:nickname` (`nama.js`), terpisah dari simpanan `warungGosipSaveV2`, jadi simpanan lama tetap bisa dilanjutkan persis seperti semula setelah nama diisi. Nama dikirim ke laporan-game `POST /api/nama` (`{"game","device","name"}`, teks JSON tanpa preflight, id perangkat sama dengan catatan kunjungan) dan dikirim ulang setiap halaman dibuka sampai berhasil. Hanya dari situs live dan itch.io.
- Pengaturan (tombol ⚙️ di layar judul dan di bilah atas saat main, juga di menu ☰): ubah nama panggilan, dukungan lewat Ko-fi dan Trakteer, review (setelah pernah main), dan catatan penyimpanan, statistik kunjungan, lokasi opsional, dan nama.
- Tautan donasi (aturan pemilik 30 Nov dan 4 Des 2026, "Selalu dua-duanya"): Pengaturan punya baris "Dukung pembuatnya" dengan dua tautan biasa yang selalu tampil berdua, Ko-fi `https://ko-fi.com/freebenchtools/tip/` dan Trakteer `https://trakteer.id/fikarsuwardi/tip` (`D.TAUTAN_KOFI` dan `D.TAUTAN_TRAKTEER` di `data.js`). Keduanya membuka tab baru; tanpa pop-up, tanpa kode pembayaran, SDK, atau pelacak, dan tanpa fitur donasi atau pembayaran lain kecuali pemilik meminta.

## Lokasi izin dan review (sejak 1.3.0, 13 Des 2026)

- Lokasi izin (aturan laporan-game sejak 8 Des 2026: "Pakai izin tapi optional"): 15 detik setelah permainan dimulai, kartu kecil (`lokasi.js`) bertanya apakah game boleh tahu kira-kira lokasi pemain. Tidak muncul selama jendela lain (kartu nama, Pengaturan) terbuka. Izin lokasi browser baru diminta setelah pemain menekan Boleh. Koordinat dibulatkan 2 desimal (sekitar 1 km) lalu dikirim sekali ke laporan-game `POST /api/lokasi` (`{"game","device","lat","lon","akurasi"}`, teks JSON tanpa preflight, id perangkat sama). Jawaban disimpan di `wg:location`, jadi kartu tidak muncul lagi. Tidak pernah tampil di itch.io, dan hanya situs live yang mengirim.
- Review (permintaan pemilik): baris Review di Pengaturan, hanya setelah pernah main; tanpa pop-up dan tidak di layar ending. Skor 1 sampai 10, teks opsional (maks 1000), nama (maks 30) atau anonim, kolom jebakan `website`. Dikirim ke laporan-game `POST /api/review` (teks JSON tanpa preflight, batas waktu 15 detik, 204 terkirim, 429 sibuk, kode lain gagal). Review terakhir disimpan di `wg:review` untuk mengisi form lagi; satu review per perangkat, kirim ulang menggantikan yang lama. Review hanya dibaca pemilik di tab Review laporan-game dan tidak pernah ditampilkan di game atau tempat publik.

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
- `nama.js`: nama panggilan pemain dan pengirimannya ke laporan-game.
- `lokasi.js`: kartu lokasi izin (opsional, tidak di itch.io).
