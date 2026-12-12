/*
 * Warung Gosip: Berita Kampung, Taruhan Reputasi
 * data.js: semua data permainan (tokoh, menu, kartu gosip, upgrade, event, ending).
 * Tidak ada logika permainan di sini, hanya isi.
 */
(function (root) {
  'use strict';

  var D = {};

  D.VERSI = 2;
  // Versi game untuk catatan kunjungan (kunjungan.js). D.VERSI di atas adalah format simpanan.
  D.VERSI_GAME = '1.3.0';
  // Tautan donasi di Pengaturan, selalu berdua (aturan pemilik 4 Des 2026: "Selalu dua-duanya").
  D.TAUTAN_KOFI = 'https://ko-fi.com/freebenchtools/tip/';
  D.TAUTAN_TRAKTEER = 'https://trakteer.id/fikarsuwardi/tip';
  D.SAVE_KEY = 'warungGosipSaveV2';
  D.ENDING_KEY = 'warungGosipEndingV2';
  D.HARI_MAKS = 14;

  D.AWAL = {
    uang: 200,
    pelanggan: 10,
    kepercayaan: 50,
    panas: 10,
    pengaruh: 0,
    aksi: 4,
    moral: 70,
    hubungan: 50,
    reputasi: 50,
    kepuasan: 50
  };

  D.BIAYA = {
    operasional: 25,
    gaji: 15,
    gajiNaik: 20,
    bonusKaryawan: 10,
    verifikasi: 10,
    investigasi: 15,
    investigasiMurah: 10,
    subuh: 5,
    kasbon: 60
  };

  D.FASE = {
    pagi: { nama: 'Pagi', ikon: '🌅' },
    siang: { nama: 'Siang', ikon: '☀️' },
    sore: { nama: 'Sore', ikon: '🌇' },
    malam: { nama: 'Malam', ikon: '🌙' }
  };

  D.TOKOH = {
    lastri: {
      nama: 'Bu Lastri', ikon: '🙋‍♀️',
      peran: 'Pelanggan setia dan pembawa gosip',
      bonus60: 'Pelanggan Keluarga +1 per hari',
      bonus85: 'Membuka kartu gosip eksklusif',
      status: {
        tinggi: 'Bu Lastri kini pembela nomor satu warungmu, sekaligus pemasok kabar paling segar.',
        sedang: 'Bu Lastri tetap langganan setia, dengan cerita yang tidak pernah habis.',
        rendah: 'Bu Lastri jajan di warung lain dan menceritakan warungmu dengan nada pedas.'
      }
    },
    danu: {
      nama: 'Mas Danu', ikon: '🧐',
      peran: 'Anak muda skeptis yang suka cek fakta',
      bonus60: 'Biaya verifikasi turun 5',
      bonus85: 'Satu verifikasi gratis per hari',
      status: {
        tinggi: 'Mas Danu menyebut warungmu satu-satunya tempat di kampung yang mau cek fakta.',
        sedang: 'Mas Danu masih mampir, masih skeptis, masih memesan kopi hitam tanpa gula.',
        rendah: 'Mas Danu menganggap warungmu pabrik gosip dan memilih menghindarinya.'
      }
    },
    har: {
      nama: 'Pak Har', ikon: '🛵',
      peran: 'Tukang ojek, sumber kabar paling cepat',
      bonus60: 'Petunjuk status satu kartu setiap pagi',
      bonus85: 'Satu aksi tambahan setiap tiga hari',
      status: {
        tinggi: 'Pak Har membawa kabar dan penumpang ke warungmu setiap pagi.',
        sedang: 'Pak Har sesekali mampir sambil menunggu penumpang.',
        rendah: 'Pak Har memilih mangkal jauh dari warungmu.'
      }
    },
    rt: {
      nama: 'Bu RT', ikon: '🧕',
      peran: 'Figur otoritas kampung',
      bonus60: 'Redam menurunkan panas 4 lebih banyak',
      bonus85: 'Membuka Musyawarah Besar: panas -20, sekali per kampanye',
      status: {
        tinggi: 'Bu RT menganggap warungmu mitra menjaga kerukunan kampung.',
        sedang: 'Bu RT menyapamu ramah, tapi tetap menjaga jarak.',
        rendah: 'Bu RT mencatat warungmu sebagai sumber keributan.'
      }
    },
    rina: {
      nama: 'Mbak Rina', ikon: '👩‍🍳',
      peran: 'Asisten warung',
      bonus60: 'Pelayanan lebih cepat, pelanggan Pekerja +1',
      bonus85: 'Bisa mengambil satu tugas tambahan per hari',
      status: {
        tinggi: 'Mbak Rina bekerja dengan bangga dan menganggap warung ini rumah keduanya.',
        sedang: 'Mbak Rina bekerja dengan baik, walau kadang menghela napas panjang.',
        rendah: 'Mbak Rina diam-diam mencari lowongan kerja lain.',
        keluar: 'Mbak Rina sudah berhenti dan kini bekerja di tempat lain.'
      }
    },
    sapri: {
      nama: 'Juragan Sapri', ikon: '🧔',
      peran: 'Pemasok bahan dan pemilik toko kelontong',
      bonus60: 'Harga stok turun 10%, biaya investigasi jadi 10',
      bonus85: 'Membuka stok langka: Es Kopi Aren',
      status: {
        tinggi: 'Juragan Sapri memberimu harga terbaik dan stok paling langka.',
        sedang: 'Juragan Sapri tetap memasok, dengan hitungan dagang yang rapi.',
        rendah: 'Juragan Sapri melayanimu seperlunya, dengan harga penuh.'
      }
    }
  };
  D.URUT_TOKOH = ['lastri', 'danu', 'har', 'rt', 'rina', 'sapri'];

  D.SUMBER_LAIN = {
    grup: { nama: 'Grup WA RT 03', ikon: '💬' },
    tongkrongan: { nama: 'Anak tongkrongan', ikon: '🎧' },
    pembeli: { nama: 'Pembeli pagi', ikon: '🧺' },
    panitia: { nama: 'Panitia lomba', ikon: '🏆' },
    pekerja: { nama: 'Pekerja langganan', ikon: '👷' }
  };

  D.FAKSI = {
    lama: { nama: 'Warga Lama', ikon: '🏡', desk: 'Tradisi, arisan, kerukunan, reputasi keluarga. Tidak suka konflik terbuka.' },
    muda: { nama: 'Anak Muda', ikon: '📱', desk: 'Transparansi, bukti, media sosial, perubahan. Suka verifikasi dan klarifikasi.' },
    dagang: { nama: 'Pedagang', ikon: '⚖️', desk: 'Persaingan usaha, harga, stok, keuntungan. Suka keputusan yang menjaga bisnis tetap kompetitif.' }
  };
  D.URUT_FAKSI = ['lama', 'muda', 'dagang'];

  D.SEGMEN = {
    keluarga: { nama: 'Keluarga', ikon: '👨‍👩‍👧', suka: 'Harga terjangkau, makanan hangat, suasana rukun' },
    muda: { nama: 'Anak Muda', ikon: '🎧', suka: 'Wifi, menu kekinian, transparansi, tempat nongkrong' },
    pekerja: { nama: 'Pekerja', ikon: '👷', suka: 'Layanan cepat, kopi, buka lebih awal' }
  };
  D.URUT_SEGMEN = ['keluarga', 'muda', 'pekerja'];

  D.MENU = {
    kopi: {
      nama: 'Kopi', ikon: '☕', jual: 8, modal: 3, awet: true,
      suka: ['pekerja', 'muda'],
      laju: { keluarga: 0.2, muda: 0.7, pekerja: 0.9 },
      ket: 'Populer untuk Pekerja dan Anak Muda. Sisa stok bisa dipakai besok.'
    },
    mie: {
      nama: 'Mie Instan', ikon: '🍜', jual: 12, modal: 5, awet: true,
      suka: ['muda', 'pekerja'],
      laju: { keluarga: 0.45, muda: 0.6, pekerja: 0.45 },
      ket: 'Populer untuk Anak Muda dan Pekerja. Sisa stok bisa dipakai besok.'
    },
    gorengan: {
      nama: 'Gorengan', ikon: '🍤', jual: 5, modal: 2, awet: false,
      suka: ['keluarga', 'pekerja'],
      laju: { keluarga: 1.4, muda: 0.3, pekerja: 0.7 },
      ket: 'Populer untuk Keluarga dan Pekerja. Sisa gorengan basi di malam hari.'
    },
    aren: {
      nama: 'Es Kopi Aren', ikon: '🧋', jual: 15, modal: 7, awet: false, langka: true,
      suka: ['muda'],
      laju: { keluarga: 0.05, muda: 0.5, pekerja: 0.1 },
      ket: 'Stok langka dari Juragan Sapri. Kalau tersedia, kepuasan Anak Muda +6. Sisa es mencair di malam hari.'
    }
  };
  D.URUT_MENU = ['kopi', 'mie', 'gorengan', 'aren'];

  D.HARGA = {
    murah: { nama: 'Murah', faktor: 0.8, puas: 5, permintaan: 1.1, pengunjung: 1.03, ket: 'Harga -20%, kepuasan +5' },
    normal: { nama: 'Normal', faktor: 1, puas: 0, permintaan: 1, pengunjung: 1, ket: 'Tanpa perubahan' },
    mahal: { nama: 'Mahal', faktor: 1.25, puas: -8, permintaan: 0.85, pengunjung: 0.94, ket: 'Harga +25%, kepuasan -8, pelanggan bisa turun' }
  };

  D.TUGAS = {
    melayani: { nama: 'Melayani', ikon: '🍽️', moral: -5, ket: 'Pelanggan +10% hari ini, Pekerja lebih puas' },
    belanja: { nama: 'Belanja', ikon: '🛒', moral: -3, ket: 'Biaya stok -10% hari ini' },
    mendengar: { nama: 'Mendengar', ikon: '👂', moral: -4, ket: 'Membuka satu petunjuk status kartu acak saat warung buka' },
    istirahat: { nama: 'Istirahat', ikon: '😴', moral: 15, ket: 'Moral +15, tanpa bonus operasional' }
  };
  D.URUT_TUGAS = ['melayani', 'belanja', 'mendengar', 'istirahat'];

  D.SALURAN = {
    warung: { nama: 'Warung', ikon: '🏪', sebaran: 25, panas: 3, pelanggan: 2, pengaruh: 0, lama: 0 },
    wa: { nama: 'Grup WhatsApp', ikon: '💬', sebaran: 25, panas: 6, pelanggan: 0, pengaruh: 1, lama: 0 },
    ronda: { nama: 'Pos Ronda', ikon: '🛖', sebaran: 20, panas: 4, pelanggan: 0, pengaruh: 0, lama: -3 }
  };
  D.URUT_SALURAN = ['warung', 'wa', 'ronda'];

  D.STATUS = {
    benar: {
      nama: 'Benar', kelas: 'st-benar',
      sebar: { kepercayaan: 4 },
      condong: 'Ceritanya konsisten dan ada yang melihat langsung.'
    },
    salah: {
      nama: 'Salah', kelas: 'st-salah',
      sebar: { kepercayaan: -10, panas: 10 },
      condong: 'Ceritanya berubah-ubah dan saksinya tidak jelas.'
    },
    setengah: {
      nama: 'Setengah benar', kelas: 'st-setengah',
      sebar: { kepercayaan: -4, panas: 6 },
      condong: 'Ada bagian yang benar, tapi ada yang dibesar-besarkan.'
    },
    tidakjelas: {
      nama: 'Tidak jelas', kelas: 'st-tidakjelas',
      sebar: { kepercayaan: -6, panas: 8 },
      condong: 'Belum ada yang bisa memastikan, semuanya serba katanya.'
    }
  };
  // Kalau petunjuk dari warga meleset, status yang disebut adalah salah satu tetangganya.
  D.STATUS_MELESET = {
    benar: ['setengah'],
    salah: ['tidakjelas'],
    setengah: ['benar', 'salah'],
    tidakjelas: ['salah', 'setengah']
  };

  /*
   * KARTU GOSIP
   * Struktur: id, judul, sumber, isi, status tersembunyi, tokoh terkait, faksi terpengaruh,
   * intensitas 1 sampai 3, sebaran awal, dua petunjuk, efek khusus untuk sebarkan, redam, abaikan.
   * Efek umum (dari status, saluran, tokoh, faksi) dihitung di engine.js.
   * Kunci efek: uang, pelanggan, kepercayaan, panas, pengaruh, moral, rel{}, faksi{}, puas{}.
   */
  D.KARTU = [
    {
      id: 'k01', judul: 'Uang kas arisan hilang', sumber: 'lastri', status: 'salah', tokoh: 'rt', faksi: 'lama', intensitas: 2, sebaran: 35,
      isi: 'Katanya uang kas arisan ibu-ibu RT 03 raib dari kotak di rumah Bu RT. Bu Lastri bilang ia mendengar sendiri ada yang menangis di dapur.',
      petunjuk: [
        'Bendahara arisan terlihat menyetor uang ke koperasi Senin pagi, lengkap dengan buku catatannya.',
        'Yang menangis di dapur Bu RT ternyata sedang mengupas bawang untuk hajatan cucunya.'
      ],
      efek: {
        sebarkan: { d: { faksi: { lama: -3 }, rel: { lastri: 2 } }, teks: 'Grup ibu-ibu heboh. Bu Lastri senang ceritanya laku, tapi Bu RT terpaksa membuka buku kas di depan semua orang.' },
        redam: { d: { rel: { rt: 3 }, faksi: { lama: 2 } }, teks: 'Kamu bilang ke pembeli bahwa kas arisan aman. Beberapa ibu mengangguk lega.' },
        abaikan: { d: { rel: { rt: -2 } }, teks: 'Gosip kas hilang beredar dari teras ke teras. Bu RT mulai sering menghela napas.' }
      }
    },
    {
      id: 'k02', judul: 'Keponakan Bu RT jadi panitia arisan', sumber: 'har', status: 'benar', tokoh: 'rt', faksi: 'lama', intensitas: 1, sebaran: 20,
      isi: 'Pak Har melihat keponakan Bu RT ditunjuk jadi panitia arisan tanpa rapat. Ibu-ibu lain merasa dilangkahi.',
      petunjuk: [
        'Daftar panitia yang ditempel di pos ronda memang memuat nama keponakan Bu RT.',
        'Panitia sebelumnya mundur minggu lalu, dan tidak ada yang mau menggantikan.'
      ],
      efek: {
        sebarkan: { d: { faksi: { lama: -2, muda: 2 }, rel: { rt: -2 } }, teks: 'Anak muda bilang ini soal transparansi. Warga lama bilang ini soal sopan santun. Dua-duanya membicarakannya di warungmu.' },
        redam: { d: { rel: { rt: 2 } }, teks: 'Kamu menenangkan pembeli: kursi panitia memang kosong, harus ada yang mengisi. Pembahasan mereda.' },
        abaikan: { d: {}, teks: 'Ibu-ibu menggerutu sebentar, lalu lupa karena harga cabai naik.' }
      }
    },
    {
      id: 'k03', judul: 'Warung saingan pakai bahan kedaluwarsa', sumber: 'lastri', status: 'setengah', tokoh: null, faksi: 'dagang', intensitas: 3, sebaran: 40,
      isi: 'Bu Lastri yakin Warung Jaya Rasa di ujung gang memakai bahan kedaluwarsa. Katanya ada pembeli yang sakit perut.',
      petunjuk: [
        'Jaya Rasa memang pernah menjual satu dus susu yang lewat tanggal, lalu menariknya sendiri.',
        'Pembeli yang sakit perut ternyata habis makan sambal tiga sendok penuh.'
      ],
      efek: {
        sebarkan: { d: { pelanggan: 2, faksi: { dagang: -5 } }, teks: 'Pembeli pindah ke warungmu, tapi para pedagang menganggapmu main kotor.' },
        redam: { d: { faksi: { dagang: 4 } }, teks: 'Kamu bilang jangan buru-buru menuduh. Para pedagang mencatat sikapmu.' },
        abaikan: { d: { faksi: { dagang: -1 }, pelanggan: 1 }, teks: 'Gosip berjalan sendiri. Sebagian pembeli Jaya Rasa mampir ke warungmu, sambil berbisik.' }
      }
    },
    {
      id: 'k04', judul: 'Pak Har menabrak motor lalu kabur', sumber: 'lastri', status: 'salah', tokoh: 'har', faksi: 'lama', intensitas: 3, sebaran: 30,
      isi: 'Beredar cerita Pak Har menyerempet motor di tikungan pasar lalu tancap gas tanpa menoleh.',
      petunjuk: [
        'Pada jam kejadian, Pak Har sedang mengantar Bu RT ke puskesmas. Ada catatan antreannya.',
        'Motor yang lecet ternyata jatuh sendiri karena standar sampingnya patah.'
      ],
      efek: {
        sebarkan: { d: { rel: { har: -6 }, faksi: { lama: -2 } }, teks: 'Pak Har kehilangan beberapa penumpang. Ia menatap warungmu lama sekali saat lewat.' },
        redam: { d: { rel: { har: 4 } }, teks: 'Kamu membela Pak Har di depan pembeli. Ia mendengarnya dari orang lain, lalu tersenyum kecil.' },
        abaikan: { d: { rel: { har: -2 } }, teks: 'Cerita tabrak lari makin panjang setiap kali diceritakan ulang.' }
      }
    },
    {
      id: 'k05', judul: 'Bansos dibagi tidak rata', sumber: 'danu', status: 'benar', tokoh: 'rt', faksi: 'lama', intensitas: 3, sebaran: 45,
      isi: 'Mas Danu membandingkan daftar penerima bansos dengan kondisi warga. Ada keluarga yang butuh tapi tidak tercatat.',
      petunjuk: [
        'Daftar penerima dibuat dari data tiga tahun lalu dan belum pernah diperbarui.',
        'Dua keluarga baru pindah dan tidak pernah didata. Bukan sengaja dicoret.'
      ],
      efek: {
        sebarkan: { d: { faksi: { muda: 4, lama: -2 }, rel: { rt: -3, danu: 3 }, pengaruh: 1 }, teks: 'Warga mendesak pendataan ulang. Bu RT kerepotan, tapi daftar penerima akhirnya diperbaiki.' },
        redam: { d: { faksi: { muda: -4 }, rel: { danu: -4 }, kepercayaan: -2 }, teks: 'Kamu menahan kabar ini. Mas Danu kecewa: "Kalau warung saja takut, siapa lagi?"' },
        abaikan: { d: { faksi: { muda: -1 } }, teks: 'Kabar bansos beredar setengah-setengah. Yang marah makin marah, yang bingung makin bingung.' }
      }
    },
    {
      id: 'k06', judul: 'Ada pencuri di kampung', sumber: 'har', status: 'tidakjelas', tokoh: null, faksi: 'lama', intensitas: 3, sebaran: 35,
      isi: 'Pak Har dengar dari penumpangnya: ada sandal, ember, dan seekor ayam hilang dalam seminggu.',
      petunjuk: [
        'Ayam yang hilang ditemukan bertengger di genteng tetangga dua hari kemudian.',
        'Sandal dan ember hilang dari rumah yang berbeda, dan tidak ada yang melihat pelakunya.'
      ],
      efek: {
        sebarkan: { d: { puas: { keluarga: -3 }, faksi: { lama: 1 } }, teks: 'Warga memperketat ronda. Ibu-ibu jadi was-was dan jarang nongkrong lama.' },
        redam: { d: { puas: { keluarga: 2 } }, teks: 'Kamu bilang belum ada bukti. Sebagian warga lega, sebagian tetap mengunci ember.' },
        abaikan: { d: { puas: { keluarga: -1 } }, teks: 'Cerita pencuri berkembang jadi cerita hantu ember. Tetap saja bikin was-was.' }
      }
    },
    {
      id: 'k07', judul: 'Mas Danu menolak ikut ronda', sumber: 'har', status: 'benar', tokoh: 'danu', faksi: 'lama', intensitas: 2, sebaran: 25,
      isi: 'Mas Danu absen ronda tiga kali berturut-turut. Bapak-bapak mulai menyindir di pos.',
      petunjuk: [
        'Jadwal ronda Mas Danu bentrok dengan kerja sif malamnya di pabrik.',
        'Mas Danu sudah menitipkan iuran pengganti ronda ke bendahara RT.'
      ],
      efek: {
        sebarkan: { d: { faksi: { lama: 2 }, rel: { danu: -3 } }, teks: 'Bapak-bapak puas punya bahan sindiran. Mas Danu tahu siapa yang ikut meramaikan.' },
        redam: { d: { rel: { danu: 3 }, faksi: { lama: -1 } }, teks: 'Kamu menjelaskan soal sif malam Mas Danu. Pos ronda jadi agak sepi bahan obrolan.' },
        abaikan: { d: {}, teks: 'Sindiran di pos ronda berlanjut, tapi tidak ada yang benar-benar peduli.' }
      }
    },
    {
      id: 'k08', judul: 'Bu Lastri menyebar cerita tentang warung', sumber: 'danu', status: 'benar', tokoh: 'lastri', faksi: 'dagang', intensitas: 1, sebaran: 15,
      isi: 'Mas Danu bilang Bu Lastri bercerita ke tetangga bahwa gorengan warungmu "makin kecil saja".',
      petunjuk: [
        'Bu Lastri memang mengatakannya, sambil tetap membeli lima gorengan.',
        'Ukuran gorengan memang menyusut sedikit sejak harga minyak naik.'
      ],
      efek: {
        sebarkan: { d: { rel: { lastri: -4 }, puas: { keluarga: -2 } }, teks: 'Bu Lastri tersinggung ceritanya dibalas cerita. Ia beli gorengan di tempat lain dua hari.' },
        redam: { d: { rel: { lastri: 3 } }, teks: 'Kamu tertawa saja dan memberi Bu Lastri gorengan paling besar. Ia jadi salah tingkah.' },
        abaikan: { d: { puas: { keluarga: -1 } }, teks: 'Beberapa ibu menimbang-nimbang gorengan di tangan sebelum membayar.' }
      }
    },
    {
      id: 'k09', judul: 'Sumur warga tercemar', sumber: 'danu', status: 'benar', tokoh: null, faksi: 'lama', intensitas: 3, sebaran: 30,
      isi: 'Mas Danu menguji air sumur dekat kandang bebek. Hasilnya keruh dan berbau.',
      petunjuk: [
        'Ada tiga warga yang mengeluh gatal setelah mandi memakai air sumur itu.',
        'Saluran dari kandang bebek bocor sejak hujan besar dua minggu lalu.'
      ],
      efek: {
        sebarkan: { d: { faksi: { muda: 3, lama: 2 }, kepercayaan: 3, puas: { keluarga: 2 } }, teks: 'Warga berhenti memakai sumur itu dan kerja bakti memperbaiki saluran. Warungmu dipuji karena cepat mengabari.' },
        redam: { d: { kepercayaan: -6, faksi: { muda: -4, lama: -2 }, puas: { keluarga: -3 } }, teks: 'Kamu tidak mau bikin panik. Seminggu kemudian makin banyak warga gatal-gatal, dan mereka bertanya kenapa warung diam saja.' },
        abaikan: { d: { puas: { keluarga: -2 }, faksi: { lama: -1 } }, teks: 'Kabar sumur beredar pelan. Sebagian warga masih memakai airnya.' }
      }
    },
    {
      id: 'k10', judul: 'Bu RT memakai dana kampung untuk pribadi', sumber: 'lastri', status: 'setengah', tokoh: 'rt', faksi: 'lama', intensitas: 3, sebaran: 40,
      isi: 'Kata Bu Lastri, uang kas kampung dipakai Bu RT untuk membeli tenda. Tendanya kini terpasang di halaman rumahnya.',
      petunjuk: [
        'Tenda itu memang dibeli dari kas kampung, dan disimpan di rumah Bu RT karena gudang balai bocor.',
        'Bu RT pernah meminjamkan tenda itu untuk hajatan keluarganya sendiri tanpa izin rapat.'
      ],
      efek: {
        sebarkan: { d: { rel: { rt: -5 }, faksi: { lama: -3, muda: 2 } }, teks: 'Warga meminta laporan kas. Bu RT tersinggung, tapi akhirnya membuat aturan peminjaman tenda.' },
        redam: { d: { rel: { rt: 4 }, faksi: { muda: -2 } }, teks: 'Kamu bilang tenda itu milik kampung, hanya dititipkan. Anak muda merasa ada yang ditutupi.' },
        abaikan: { d: { rel: { rt: -2 } }, teks: 'Tenda di halaman Bu RT jadi bahan lirikan setiap orang yang lewat.' }
      }
    },
    {
      id: 'k11', judul: 'Warung saingan menyalin menu kita', sumber: 'lastri', status: 'benar', tokoh: null, faksi: 'dagang', intensitas: 2, sebaran: 25,
      isi: 'Warung Jaya Rasa tiba-tiba menjual "Mie Nyemek Melati", persis menu andalan warungmu, hanya beda nama sedikit.',
      petunjuk: [
        'Papan menu Jaya Rasa memang baru dicat ulang minggu ini.',
        'Juru masak Jaya Rasa dulu sering makan di warungmu dan banyak bertanya soal resep.'
      ],
      efek: {
        sebarkan: { d: { pelanggan: 2, faksi: { dagang: -2, muda: 1 } }, teks: 'Pembeli setia membela warungmu. Para pedagang bilang, "Namanya juga usaha."' },
        redam: { d: { faksi: { dagang: 3 } }, teks: 'Kamu bilang persaingan itu sehat. Pedagang lain menghargai sikapmu.' },
        abaikan: { d: { pelanggan: -1 }, teks: 'Beberapa pembeli mencoba mie versi Jaya Rasa. Untung rasanya kalah.' }
      }
    },
    {
      id: 'k12', judul: 'Pak Har menaikkan tarif ojek diam-diam', sumber: 'lastri', status: 'setengah', tokoh: 'har', faksi: 'dagang', intensitas: 2, sebaran: 30,
      isi: 'Bu Lastri merasa ditarik lebih mahal oleh Pak Har. Katanya tarif naik tanpa pengumuman.',
      petunjuk: [
        'Pak Har menaikkan tarif hanya untuk rute ke pasar baru yang jalannya rusak parah.',
        'Tarif untuk rute biasa tidak berubah sejak tahun lalu.'
      ],
      efek: {
        sebarkan: { d: { rel: { har: -4, lastri: 2 }, faksi: { dagang: -1 } }, teks: 'Penumpang menawar habis-habisan. Pak Har menempel daftar tarif di jok motornya.' },
        redam: { d: { rel: { har: 3 }, faksi: { dagang: 2 } }, teks: 'Kamu menjelaskan soal jalan rusak ke pasar baru. Pak Har mentraktirmu kopi, di warungmu sendiri.' },
        abaikan: { d: { rel: { har: -1 } }, teks: 'Gosip tarif beredar, penumpang Pak Har sedikit berkurang.' }
      }
    },
    {
      id: 'k13', judul: 'Anak Mas Danu sakit, tapi ia tetap kerja', sumber: 'har', status: 'benar', tokoh: 'danu', faksi: 'lama', intensitas: 1, sebaran: 15,
      isi: 'Pak Har mengantar istri Mas Danu ke klinik. Anaknya demam, tapi Mas Danu tetap berangkat kerja.',
      petunjuk: [
        'Mas Danu sudah izin pulang cepat dan menitipkan anaknya ke neneknya.',
        'Ini urusan keluarga Mas Danu. Ia tidak pernah menceritakannya ke siapa pun.'
      ],
      efek: {
        sebarkan: { d: { rel: { danu: -6 }, faksi: { lama: -2 }, pelanggan: 1 }, teks: 'Ibu-ibu membahas "ayah macam apa". Mas Danu tahu kabar itu keluar dari warungmu, dan diam cukup lama.' },
        redam: { d: { rel: { danu: 5 }, faksi: { lama: 1 } }, teks: 'Kamu meminta pembeli berhenti membicarakannya. Mas Danu mengirim pesan singkat: "Makasih, ya."' },
        abaikan: { d: { rel: { danu: -1 } }, teks: 'Cerita kecil itu lewat begitu saja, meninggalkan sedikit rasa tidak enak.' }
      }
    },
    {
      id: 'k14', judul: 'Sampah warga dibuang ke sungai', sumber: 'danu', status: 'benar', tokoh: null, faksi: 'lama', intensitas: 3, sebaran: 30,
      isi: 'Mas Danu memotret tumpukan kantong sampah di pinggir Kali Melati. Ternyata asalnya dari gang belakang.',
      petunjuk: [
        'Gerobak sampah tidak lewat sejak iuran sampah menunggak tiga bulan.',
        'Beberapa kantong berisi bungkus gorengan dengan cap warung-warung sekitar.'
      ],
      efek: {
        sebarkan: { d: { faksi: { muda: 3, lama: -2 }, kepercayaan: 2, pengaruh: 1 }, teks: 'Warga malu, lalu patungan iuran sampah. Gerobak kembali lewat. Beberapa warga lama tersinggung karena difoto.' },
        redam: { d: { faksi: { muda: -3 }, kepercayaan: -3 }, teks: 'Kamu menahan foto itu. Sampah terus menumpuk, dan anak muda mulai bertanya-tanya.' },
        abaikan: { d: { puas: { keluarga: -1 }, faksi: { muda: -1 } }, teks: 'Bau dari kali makin terasa setiap sore.' }
      }
    },
    {
      id: 'k15', judul: 'Arisan akan dibubarkan karena konflik', sumber: 'rt', status: 'setengah', tokoh: 'rt', faksi: 'lama', intensitas: 3, sebaran: 45,
      isi: 'Bu RT sendiri yang bilang, dengan suara lelah: "Kalau ribut terus, arisan bubarkan saja."',
      petunjuk: [
        'Bu RT mengucapkannya saat rapat memanas. Itu bukan keputusan resmi.',
        'Beberapa ibu memang sudah berhenti membayar iuran sejak ribut soal panitia.'
      ],
      efek: {
        sebarkan: { d: { faksi: { lama: -4 }, rel: { rt: -3 }, puas: { keluarga: -2 } }, teks: 'Ibu-ibu panik dan saling menyalahkan. Arisan tidak bubar, tapi suasananya beku.' },
        redam: { d: { faksi: { lama: 3 }, rel: { rt: 3 } }, teks: 'Kamu bilang itu cuma omongan saat capek. Arisan berikutnya tetap jalan, walau canggung.' },
        abaikan: { d: { faksi: { lama: -1 } }, teks: 'Kabar bubarnya arisan menggantung, membuat iuran bulan ini seret.' }
      }
    },
    {
      id: 'k16', judul: 'Semua warung menaikkan harga gorengan', sumber: 'grup', status: 'salah', tokoh: null, faksi: 'dagang', intensitas: 2, sebaran: 30,
      isi: 'Katanya semua warung di Kampung Melati kompak menaikkan harga gorengan mulai besok. Grup langsung ramai stiker menangis.',
      petunjuk: [
        'Hanya Warung Jaya Rasa yang memasang harga baru di papan.',
        'Harga minyak di toko Juragan Sapri belum berubah minggu ini.'
      ],
      efek: {
        sebarkan: { d: { puas: { keluarga: -4 }, faksi: { dagang: -2 } }, teks: 'Ibu-ibu mengurangi beli gorengan, termasuk di warungmu. Padahal hargamu tidak naik sama sekali.' },
        redam: { d: { puas: { keluarga: 3 }, faksi: { dagang: 2 } }, teks: 'Kamu menempel tulisan "Harga gorengan tetap". Ibu-ibu lega dan memborong.' },
        abaikan: { d: { puas: { keluarga: -2 } }, teks: 'Pembeli menawar gorengan seolah sedang di pasar.' }
      }
    },
    {
      id: 'k17', judul: 'Mbak Rina dituduh lambat melayani', sumber: 'pembeli', status: 'setengah', tokoh: 'rina', faksi: 'dagang', intensitas: 1, sebaran: 20,
      isi: 'Seorang pembeli menulis di grup bahwa Mbak Rina "lelet", kopinya datang saat ia hampir telat kerja.',
      petunjuk: [
        'Pagi itu ada dua puluh pesanan masuk bersamaan dan Mbak Rina sendirian di dapur.',
        'Mbak Rina memang sempat salah membuat pesanan dua kali karena kurang tidur.'
      ],
      efek: {
        sebarkan: { d: { moral: -10, puas: { pekerja: -2 } }, teks: 'Mbak Rina membaca grup itu sambil mencuci gelas. Senyumnya hilang seharian.' },
        redam: { d: { moral: 8 }, teks: 'Kamu membela Mbak Rina di grup: pesanan memang sedang banjir. Mbak Rina bekerja dengan semangat baru.' },
        abaikan: { d: { moral: -4, puas: { pekerja: -1 } }, teks: 'Mbak Rina pura-pura tidak tahu, tapi tangannya gemetar saat menuang kopi.' }
      }
    },
    {
      id: 'k18', judul: 'Juragan Sapri mengirim stok hampir kedaluwarsa', sumber: 'rina', status: 'benar', tokoh: 'sapri', faksi: 'dagang', intensitas: 2, sebaran: 25,
      isi: 'Mbak Rina menemukan beberapa bungkus mie dari kiriman Juragan Sapri yang tanggalnya tinggal seminggu.',
      petunjuk: [
        'Tanggal di kardus memang tinggal tujuh hari lagi.',
        'Juragan Sapri bilang ia lupa memisahkan stok lama, dan menawarkan tukar barang.'
      ],
      efek: {
        sebarkan: { d: { rel: { sapri: -2 }, faksi: { dagang: -3 }, kepercayaan: 1 }, teks: 'Toko Juragan Sapri sepi seminggu. Ia mengirim pesan panjang berisi permintaan maaf dan sedikit sindiran.' },
        redam: { d: { rel: { sapri: 1 }, uang: 10 }, teks: 'Kamu menyelesaikannya diam-diam. Juragan Sapri menukar stok dan memberi potongan sebagai tanda terima kasih.' },
        abaikan: { d: { rel: { sapri: -1 }, puas: { muda: -1 } }, teks: 'Beberapa pembeli memeriksa tanggal di bungkus mie dengan curiga.' }
      }
    },
    {
      id: 'k19', judul: 'Wifi warung dipakai tanpa izin', sumber: 'danu', status: 'benar', tokoh: null, faksi: 'muda', intensitas: 1, sebaran: 15,
      isi: 'Mas Danu bilang ada yang memakai wifi rumah di belakang warung dari teras sebelah sampai tengah malam. Kata sandinya bocor.',
      petunjuk: [
        'Kata sandi wifi tertulis besar di balik daftar menu.',
        'Yang memakai ternyata anak-anak SMP yang mengerjakan tugas sekolah.'
      ],
      efek: {
        sebarkan: { d: { faksi: { muda: -3 }, puas: { muda: -2 } }, teks: 'Anak-anak SMP malu dan berhenti datang. Anak muda menganggap warungmu pelit.' },
        redam: { d: { faksi: { muda: 3, lama: 1 }, puas: { muda: 2 } }, teks: 'Kamu malah mengundang mereka belajar di dalam warung setiap sore. Orang tua mereka ikut jajan.' },
        abaikan: { d: {}, teks: 'Wifi melambat setiap malam, tapi tidak ada yang mengeluh terlalu keras.' }
      }
    },
    {
      id: 'k20', judul: 'Anak muda bikin konten tentang warung', sumber: 'tongkrongan', status: 'tidakjelas', tokoh: null, faksi: 'muda', intensitas: 2, sebaran: 30,
      isi: 'Katanya ada video tentang warungmu yang sedang ramai ditonton. Isinya pujian atau ejekan, tidak ada yang yakin.',
      petunjuk: [
        'Tidak ada yang bisa menunjukkan videonya. Semua hanya "dengar dari teman".',
        'Ada anak muda yang terlihat merekam etalase gorengan kemarin sore.'
      ],
      efek: {
        sebarkan: { d: { pelanggan: 2, puas: { muda: 2 }, panas: 2 }, teks: 'Anak muda berdatangan mencari "warung yang viral". Tidak ada yang menemukan videonya, tapi mereka tetap jajan.' },
        redam: { d: { faksi: { muda: -1 } }, teks: 'Kamu bilang tidak usah dibesar-besarkan. Anak muda sedikit kecewa.' },
        abaikan: { d: { pelanggan: 1 }, teks: 'Rasa penasaran membawa beberapa wajah baru.' }
      }
    },
    {
      id: 'k21', judul: 'Warga lama protes kursi tambahan', sumber: 'rt', status: 'benar', tokoh: 'rt', faksi: 'lama', intensitas: 2, sebaran: 25,
      isi: 'Bu RT menerima keluhan: kursi-kursi tambahan warungmu memakan bahu jalan dan bikin motor susah lewat.',
      petunjuk: [
        'Kursi plastik memang sering digeser pembeli sampai ke jalan saat ramai.',
        'Yang paling keras mengeluh adalah pemilik motor yang biasa parkir di situ.'
      ],
      efek: {
        sebarkan: { d: { faksi: { lama: -3 }, pelanggan: 1 }, teks: 'Kamu mengumbar keluhan itu sebagai "warga iri". Pelanggan muda tertawa, warga lama tidak.' },
        redam: { d: { faksi: { lama: 4 }, pelanggan: -1 }, teks: 'Kamu merapikan kursi dan menandai batasnya dengan cat. Sedikit kursi hilang, banyak senyum kembali.' },
        abaikan: { d: { faksi: { lama: -2 } }, teks: 'Keluhan itu menumpuk di buku catatan Bu RT.' }
      }
    },
    {
      id: 'k22', judul: 'Pedagang lain menurunkan harga', sumber: 'sapri', status: 'benar', tokoh: null, faksi: 'dagang', intensitas: 2, sebaran: 30,
      isi: 'Juragan Sapri bilang tiga warung di jalan besar menurunkan harga kopi. Perang harga dimulai?',
      petunjuk: [
        'Ketiga warung itu memang memasang spanduk harga promo.',
        'Promo itu hanya berlaku sampai stok kopi lama mereka habis.'
      ],
      efek: {
        sebarkan: { d: { faksi: { dagang: -2 }, puas: { pekerja: -2 } }, teks: 'Pekerja jadi membandingkan harga di mana-mana. Pedagang tidak suka promo mereka disebar dengan nada menyindir.' },
        redam: { d: { faksi: { dagang: 3 } }, teks: 'Kamu bilang setiap warung punya rezeki sendiri. Pedagang lain mulai mengajakmu ngobrol.' },
        abaikan: { d: { puas: { pekerja: -1 } }, teks: 'Beberapa pekerja mampir ke jalan besar untuk kopi murah.' }
      }
    },
    {
      id: 'k23', judul: 'Stok kopi warung habis saat ramai', sumber: 'pekerja', status: 'setengah', tokoh: null, faksi: 'dagang', intensitas: 1, sebaran: 20,
      isi: 'Katanya warungmu sering kehabisan kopi tepat di jam berangkat kerja. Pekerja pabrik mulai menggerutu.',
      petunjuk: [
        'Kopi pernah habis sekali saat hujan, ketika semua orang berteduh di warung.',
        'Di pagi-pagi biasa, stok kopi masih cukup sampai siang.'
      ],
      efek: {
        sebarkan: { d: { puas: { pekerja: -3 } }, teks: 'Kamu ikut membenarkannya, entah kenapa. Pekerja mulai membawa termos sendiri.' },
        redam: { d: { puas: { pekerja: 3 } }, teks: 'Kamu menjanjikan stok kopi selalu ada. Sekarang kamu harus menepatinya.' },
        abaikan: { d: { puas: { pekerja: -1 } }, teks: 'Beberapa pekerja memilih beli kopi di jalan, jaga-jaga.' }
      }
    },
    {
      id: 'k24', judul: 'Bu Lastri minta diskon khusus', sumber: 'rina', status: 'benar', tokoh: 'lastri', faksi: 'lama', intensitas: 1, sebaran: 20,
      isi: 'Mbak Rina bercerita Bu Lastri minta diskon tetap "karena sudah membawa banyak pembeli". Ia mengatakannya ke beberapa ibu juga.',
      petunjuk: [
        'Bu Lastri memang sering mengajak ibu-ibu arisan jajan di warungmu.',
        'Ibu-ibu lain mulai bertanya apakah mereka juga dapat diskon.'
      ],
      efek: {
        sebarkan: { d: { rel: { lastri: -1 }, faksi: { lama: -1 }, puas: { keluarga: -1 } }, teks: 'Bu Lastri malu permintaannya jadi omongan. Ia berhenti mengajak teman-temannya.' },
        redam: { d: { rel: { lastri: 2 }, uang: -10 }, teks: 'Kamu memberi Bu Lastri potongan kecil diam-diam. Ia makin rajin membawa rombongan.' },
        abaikan: { d: { puas: { keluarga: -1 } }, teks: 'Ibu-ibu lain ikut menawar. Kamu tersenyum kecut.' }
      }
    },
    {
      id: 'k25', judul: 'Mas Danu mengkritik gosip warung', sumber: 'grup', status: 'benar', tokoh: 'danu', faksi: 'muda', intensitas: 2, sebaran: 30,
      isi: 'Mas Danu menulis panjang di grup: warung jangan jadi pabrik gosip, setiap kabar harus dicek dulu.',
      petunjuk: [
        'Tulisan Mas Danu memang ada, lengkap dengan tiga paragraf dan satu tabel.',
        'Ia menyebut warungmu sebagai contoh, tapi juga memuji warungmu yang pernah meluruskan kabar.'
      ],
      efek: {
        sebarkan: { d: { faksi: { muda: -2 }, panas: 2 }, teks: 'Kamu membalas dengan nada tinggi. Grup jadi ramai, Mas Danu jadi dingin.' },
        redam: { d: { faksi: { muda: 3 }, kepercayaan: 2 }, teks: 'Kamu menulis: "Masukannya diterima." Mas Danu membalas dengan jempol, dan anak muda ikut mengapresiasi.' },
        abaikan: { d: { faksi: { muda: -1 } }, teks: 'Tulisan Mas Danu tenggelam di antara stiker selamat pagi.' }
      }
    },
    {
      id: 'k26', judul: 'Pak Har membawa pelanggan baru', sumber: 'har', status: 'benar', tokoh: 'har', faksi: 'dagang', intensitas: 1, sebaran: 15,
      isi: 'Pak Har mengaku sering merekomendasikan warungmu ke penumpang. Katanya, ia minta "jatah kopi" sebagai imbalan.',
      petunjuk: [
        'Beberapa wajah baru memang datang naik ojek Pak Har.',
        'Pak Har tidak pernah benar-benar menagih kopi gratis. Ia cuma bercanda.'
      ],
      efek: {
        sebarkan: { d: { pelanggan: 2, rel: { har: 7 }, faksi: { dagang: -1 } }, teks: 'Kamu memamerkan kerja sama itu. Pak Har bangga namanya disebut, lebih banyak penumpang mampir, pedagang lain sedikit iri.' },
        redam: { d: { rel: { har: -2 }, uang: -5 }, teks: 'Kamu diam-diam memberi Pak Har segelas kopi setiap pagi. Ia sedikit kecewa namanya tidak disebut, tapi tetap promosi.' },
        abaikan: { d: {}, teks: 'Pak Har tetap membawa penumpang, kadang-kadang.' }
      }
    },
    {
      id: 'k27', judul: 'Bu RT minta warung jadi tempat musyawarah', sumber: 'rt', status: 'benar', tokoh: 'rt', faksi: 'lama', intensitas: 2, sebaran: 20,
      isi: 'Bu RT bertanya apakah warungmu mau dipakai musyawarah warga setiap Kamis malam. Gratis, tapi warga pasti jajan.',
      petunjuk: [
        'Balai warga memang sedang diperbaiki atapnya.',
        'Musyawarah biasanya berakhir larut, dan kadang memanas.'
      ],
      efek: {
        sebarkan: { d: { rel: { rt: 8 }, faksi: { lama: 2 }, pelanggan: 2, panas: 3 }, teks: 'Kamu mengumumkan warung siap jadi tempat musyawarah. Bu RT senang sekali. Warga datang, jajan, dan berdebat.' },
        redam: { d: { rel: { rt: -7 }, panas: -2 }, teks: 'Kamu menolak halus. Bu RT mencari tempat lain, cukup kecewa.' },
        abaikan: { d: { rel: { rt: -3 } }, teks: 'Kamu tidak menjawab. Bu RT menganggapnya sebagai jawaban.' }
      }
    },
    {
      id: 'k28', judul: 'Lomba kampung butuh sponsor', sumber: 'panitia', status: 'benar', tokoh: null, faksi: 'muda', intensitas: 2, sebaran: 25,
      isi: 'Panitia lomba kampung mencari sponsor. Warung yang menyumbang akan dapat spanduk di lapangan.',
      petunjuk: [
        'Panitia butuh sumbangan untuk hadiah lomba anak, tidak terlalu besar.',
        'Warung Jaya Rasa sudah menolak menjadi sponsor.'
      ],
      efek: {
        sebarkan: { d: { uang: -30, pengaruh: 2, faksi: { muda: 3, lama: 2 }, pelanggan: 2 }, teks: 'Kamu mengumumkan diri sebagai sponsor dan menyumbang 30. Nama warungmu terpampang di spanduk lomba.' },
        redam: { d: { faksi: { muda: -2 } }, teks: 'Kamu bilang warung sedang berhemat. Panitia mengerti, tapi kecewa.' },
        abaikan: { d: { faksi: { muda: -1 } }, teks: 'Lomba tetap jalan dengan hadiah seadanya.' }
      }
    },
    {
      id: 'k29', judul: 'Pekerja mengeluh antrean panjang', sumber: 'har', status: 'setengah', tokoh: null, faksi: 'dagang', intensitas: 1, sebaran: 20,
      isi: 'Para pekerja pabrik mengeluh antrean di warungmu terlalu panjang jam enam pagi.',
      petunjuk: [
        'Antrean memang panjang, tapi hanya sekitar sepuluh menit.',
        'Banyak yang antre sambil mengobrol, jadi pesanannya lama diputuskan.'
      ],
      efek: {
        sebarkan: { d: { puas: { pekerja: -2 }, panas: 1 }, teks: 'Keluhan makin lantang. Pekerja jadi merasa paling dirugikan.' },
        redam: { d: { puas: { pekerja: 3 }, moral: -3 }, teks: 'Kamu membuat jalur pesan cepat untuk kopi. Mbak Rina jadi lebih sibuk, pekerja lebih senang.' },
        abaikan: { d: { puas: { pekerja: -2 } }, teks: 'Beberapa pekerja memilih sarapan di jalan.' }
      }
    },
    {
      id: 'k30', judul: 'Warung akan dijual', sumber: 'grup', status: 'salah', tokoh: null, faksi: 'dagang', intensitas: 3, sebaran: 30, minHari: 5,
      isi: 'Beredar kabar warungmu akan dijual ke pengusaha dari kota dan diganti minimarket.',
      petunjuk: [
        'Orang berkemeja rapi yang memotret warungmu ternyata petugas pendataan pajak.',
        'Kamu sendiri tidak pernah berniat menjual warung warisan ini.'
      ],
      efek: {
        sebarkan: { d: { pelanggan: -3, faksi: { lama: -2 }, rel: { rina: -4 }, moral: -8 }, teks: 'Kamu malah ikut meramaikan. Mbak Rina panik mencari kerja lain, pelanggan mulai pamit.' },
        redam: { d: { pelanggan: 1, faksi: { lama: 2 }, moral: 4 }, teks: 'Kamu menegaskan warung tidak dijual. Warga lega, beberapa sengaja jajan sebagai dukungan.' },
        abaikan: { d: { pelanggan: -2, moral: -4 }, teks: 'Kabar itu dibiarkan. Beberapa pelanggan mulai mencari warung cadangan.' }
      }
    },
    // Kartu eksklusif, terbuka saat hubungan Bu Lastri 85 ke atas.
    {
      id: 'x01', judul: 'Juragan Sapri dapat pasokan kopi murah', sumber: 'lastri', status: 'benar', tokoh: 'sapri', faksi: 'dagang', intensitas: 1, sebaran: 10, eksklusif: true,
      isi: 'Bu Lastri berbisik: Juragan Sapri baru dapat kiriman kopi dari kebun saudaranya, harganya miring. Belum ada yang tahu.',
      petunjuk: [
        'Truk kecil berisi karung kopi memang berhenti di toko Juragan Sapri tadi subuh.',
        'Juragan Sapri ingin menjualnya pelan-pelan ke langganan dulu.'
      ],
      efek: {
        sebarkan: { d: { faksi: { dagang: -2 }, rel: { sapri: 2 }, pelanggan: 1 }, teks: 'Semua warung berebut kopi murah itu. Juragan Sapri kewalahan dan sedikit kesal.' },
        redam: { d: { rel: { sapri: -1 }, uang: 25 }, teks: 'Kamu membeli duluan tanpa ribut. Juragan Sapri senang ada langganan yang tahu diri. Kamu hemat lumayan.' },
        abaikan: { d: {}, teks: 'Kabar kopi murah lewat begitu saja. Kesempatan hilang.' }
      }
    },
    {
      id: 'x02', judul: 'Lomba masak antar-RT', sumber: 'lastri', status: 'benar', tokoh: null, faksi: 'lama', intensitas: 1, sebaran: 10, eksklusif: true,
      isi: 'Bu Lastri dapat bocoran: RT sebelah akan menantang RT 03 lomba masak, dan butuh warung untuk jadi juri rasa.',
      petunjuk: [
        'Bu RT sudah menerima surat undangan dari RT sebelah.',
        'Warung yang jadi juri biasanya ikut kebanjiran pembeli.'
      ],
      efek: {
        sebarkan: { d: { pelanggan: 3, faksi: { lama: 3 }, pengaruh: 1, panas: 1 }, teks: 'Kamu mengumumkan diri siap jadi juri rasa. Warga dua RT datang mencicipi menu warungmu.' },
        redam: { d: { faksi: { lama: 1 } }, teks: 'Kamu menyimpan kabar itu sampai resmi diumumkan. Aman, tapi biasa saja.' },
        abaikan: { d: {}, teks: 'Lomba diumumkan tanpa melibatkan warungmu.' }
      }
    },
    {
      id: 'x03', judul: 'Pemilik Jaya Rasa ingin pensiun', sumber: 'lastri', status: 'benar', tokoh: null, faksi: 'dagang', intensitas: 2, sebaran: 15, eksklusif: true,
      isi: 'Bu Lastri dengar dari saudaranya: pemilik Warung Jaya Rasa ingin pensiun dan mencari orang yang mau meneruskan resepnya.',
      petunjuk: [
        'Jaya Rasa sudah dua minggu tutup lebih awal.',
        'Pemiliknya sering bertanya soal warungmu ke Juragan Sapri.'
      ],
      efek: {
        sebarkan: { d: { faksi: { dagang: -3 }, pelanggan: 2 }, teks: 'Pembeli Jaya Rasa mulai pindah ke warungmu. Pemiliknya merasa dilangkahi.' },
        redam: { d: { faksi: { dagang: 5 }, pengaruh: 2, puas: { keluarga: 3 } }, teks: 'Kamu menemui pemilik Jaya Rasa dan menawarkan diri menjaga resep andalannya. Pedagang lain menghormatimu.' },
        abaikan: { d: {}, teks: 'Jaya Rasa tutup pelan-pelan, tanpa pamit.' }
      }
    }
  ];

  // Kartu Hari 1 dibuat tetap supaya awal permainan mudah dipahami.
  D.KARTU_HARI_1 = ['k02', 'k01', 'k08', 'k20', 'k11'];

  /*
   * UPGRADE: empat kategori, sekali beli. faksiHarga menentukan faksi yang memengaruhi harga.
   */
  D.KATEGORI_UPGRADE = {
    warung: { nama: 'Warung', ikon: '🏪', faksiHarga: 'dagang' },
    informasi: { nama: 'Informasi', ikon: '📰', faksiHarga: 'muda' },
    sosial: { nama: 'Sosial', ikon: '🤝', faksiHarga: 'lama' },
    karyawan: { nama: 'Karyawan', ikon: '👩‍🍳', faksiHarga: 'dagang' }
  };
  D.URUT_KATEGORI = ['warung', 'informasi', 'sosial', 'karyawan'];

  D.UPGRADE = [
    { id: 'kursi', kategori: 'warung', nama: 'Kursi Tambahan', ikon: '🪑', harga: 60, efek: 'Pelanggan +2 setiap hari (Keluarga +1, Pekerja +1).' },
    { id: 'mesinkopi', kategori: 'warung', nama: 'Mesin Kopi', ikon: '☕', harga: 100, efek: 'Pemasukan Kopi +2 per gelas.' },
    { id: 'etalase', kategori: 'warung', nama: 'Etalase Gorengan', ikon: '🍤', harga: 80, efek: 'Kepuasan Keluarga +8.' },
    { id: 'wifi', kategori: 'warung', nama: 'Wifi Warung', ikon: '📶', harga: 120, efek: 'Kepuasan Anak Muda +10 dan pelanggan Anak Muda +2.' },
    { id: 'papaninfo', kategori: 'informasi', nama: 'Papan Informasi', ikon: '📋', harga: 75, efek: 'Biaya verifikasi -5.' },
    { id: 'radio', kategori: 'informasi', nama: 'Radio Kampung', ikon: '📻', harga: 90, syaratPengaruh: 2, efek: 'Satu petunjuk gosip gratis setiap pagi.' },
    { id: 'arsip', kategori: 'informasi', nama: 'Arsip Warung', ikon: '🗂️', harga: 110, syaratPengaruh: 3, efek: 'Verifikasi langsung membuka dua petunjuk.' },
    { id: 'admin', kategori: 'informasi', nama: 'Admin Grup', ikon: '🛡️', harga: 130, syaratPengaruh: 4, efek: 'Sebar lewat Grup WhatsApp: penyebaran -5, panas -3, pengaruh +1 tambahan.' },
    { id: 'mejaarisan', kategori: 'sosial', nama: 'Meja Arisan', ikon: '🫖', harga: 85, efek: 'Redam menurunkan panas 4 lebih banyak.' },
    { id: 'papanwarga', kategori: 'sosial', nama: 'Papan Warga', ikon: '📌', harga: 95, efek: 'Reputasi Warga Lama +5 setiap kali krisis diselesaikan.' },
    { id: 'ruangmusyawarah', kategori: 'sosial', nama: 'Ruang Musyawarah', ikon: '🏛️', harga: 140, syaratPengaruh: 5, efek: 'Membuka aksi Musyawarah sekali per kampanye: panas -20.' },
    { id: 'spanduk', kategori: 'sosial', nama: 'Spanduk Kampung', ikon: '🎏', harga: 70, efek: 'Pelanggan Anak Muda +1 setiap hari, pengaruh +1 setiap event komunitas.' },
    { id: 'pelatihan', kategori: 'karyawan', nama: 'Pelatihan Mbak Rina', ikon: '🎓', harga: 90, efek: 'Moral Mbak Rina +10 dan pelanggan Pekerja +1 setiap hari.' },
    { id: 'seragam', kategori: 'karyawan', nama: 'Seragam Warung', ikon: '👕', harga: 60, efek: 'Kepuasan semua segmen +3.' },
    { id: 'bonus', kategori: 'karyawan', nama: 'Bonus Karyawan', ikon: '💌', harga: 50, efek: 'Moral Mbak Rina +20 sekarang dan +3 setiap hari, tapi uang -10 setiap hari.' }
  ];
  D.UPGRADE_PER_MALAM = 2;

  /*
   * EVENT KHUSUS (pagi dan malam).
   * Setiap pilihan: label, ket (efek khusus hari ini, jika ada), d (perubahan langsung), hari (modifikasi hari ini).
   * syarat: fungsi (s) yang menentukan apakah event boleh muncul.
   */
  D.EVENT = [
    {
      id: 'hujan', waktu: 'pagi', nama: 'Hujan Deras', ikon: '🌧️', maks: 2,
      teks: 'Langit gelap sejak subuh. Hujan deras akan mengguyur Kampung Melati seharian. Orang malas keluar rumah, tapi yang berteduh pasti ingin yang hangat.',
      pilihan: [
        { label: 'Pasang terpal tambahan', ket: 'Pelanggan hari ini -10%, permintaan Kopi dan Mie +20%.', d: { uang: -15 }, hari: { multPengunjung: 0.9, permintaan: { kopi: 1.2, mie: 1.2 } } },
        { label: 'Biarkan saja', ket: 'Pelanggan hari ini -20%, permintaan Kopi dan Mie +20%.', d: {}, hari: { multPengunjung: 0.8, permintaan: { kopi: 1.2, mie: 1.2 } } }
      ]
    },
    {
      id: 'arisan', waktu: 'pagi', nama: 'Arisan Mendadak', ikon: '🎉', komunitas: true, maks: 2,
      teks: 'Ibu-ibu RT 03 memutuskan arisan dadakan siang ini, dan entah kenapa, tempatnya tepat di depan warungmu.',
      pilihan: [
        { label: 'Siapkan meja dan teh gratis', ket: 'Pelanggan Keluarga +3 hari ini.', d: { uang: -10, faksi: { lama: 3 }, puas: { keluarga: 3 } }, hari: { seg: { keluarga: 3 } } },
        { label: 'Layani seperti biasa', ket: 'Pelanggan Keluarga +3 hari ini.', d: {}, hari: { seg: { keluarga: 3 } } }
      ]
    },
    {
      id: 'viral', waktu: 'pagi', nama: 'Konten Viral', ikon: '📱', maks: 2,
      teks: 'Video seorang anak muda makan mie di warungmu ditonton ribuan kali. Komentarnya ramai, sebagian lucu, sebagian pedas.',
      pilihan: [
        { label: 'Balas komentar dengan ramah', ket: 'Pelanggan Anak Muda +5 hari ini.', d: { panas: 5, pengaruh: 2, faksi: { muda: 2 } }, hari: { seg: { muda: 5 } } },
        { label: 'Minta videonya diturunkan', ket: 'Pelanggan Anak Muda +2 hari ini.', d: { panas: 1, faksi: { muda: -2 } }, hari: { seg: { muda: 2 } } }
      ]
    },
    {
      id: 'stoktelat', waktu: 'pagi', nama: 'Stok Kopi Telat Datang', ikon: '🚚', maks: 2,
      teks: 'Mobil boks pemasok mogok di jalan. Kopi baru sulit didapat hari ini, dan sebagian sisa kopi di gudang basah kena bocoran.',
      pilihan: [
        { label: 'Beli kopi eceran di pasar', ket: 'Sisa stok Kopi berkurang setengah. Harga beli Kopi +1 per unit hari ini.', d: {}, hari: { susutKopi: 0.5, modalTambah: { kopi: 1 } } },
        { label: 'Terima saja', ket: 'Sisa stok Kopi berkurang setengah. Hari ini Kopi hanya bisa dibeli maksimal 8.', d: {}, hari: { susutKopi: 0.5, batasBeli: { kopi: 8 } } }
      ]
    },
    {
      id: 'gotong', waktu: 'pagi', nama: 'Kerja Bakti Warga', ikon: '🧹', komunitas: true, maks: 2,
      teks: 'Warga turun ke jalan membersihkan selokan bersama-sama. Suasana kampung mendadak akur.',
      pilihan: [
        { label: 'Antar kopi dan gorengan gratis', d: { uang: -15, panas: -8, faksi: { lama: 4 }, rel: { rt: 2 } } },
        { label: 'Ikut bantu sebentar', ket: 'Aksi hari ini -1.', d: { panas: -6, faksi: { lama: 2 }, rel: { rt: 3 } }, hari: { aksi: -1 } },
        { label: 'Jaga warung saja', d: { panas: -5 } }
      ]
    },
    {
      id: 'promosaingan', waktu: 'pagi', nama: 'Warung Saingan Promo', ikon: '🏷️', maks: 2,
      teks: 'Warung Jaya Rasa memasang spanduk: "Kopi beli dua gratis satu". Para pekerja melirik ke sana.',
      pilihan: [
        { label: 'Balas dengan promo kopi', ket: 'Harga Kopi otomatis Murah hari ini.', d: { faksi: { dagang: -2 } }, hari: { hargaPaksa: { kopi: 'murah' } } },
        { label: 'Tahan harga', ket: 'Pelanggan Pekerja -2 hari ini.', d: { faksi: { dagang: 2 } }, hari: { seg: { pekerja: -2 } } }
      ]
    },
    {
      id: 'rinasakit', waktu: 'pagi', nama: 'Mbak Rina Sakit', ikon: '🤒', maks: 1,
      syarat: function (s) { return s.rina.status === 'aktif' && s.hari >= 3; },
      teks: 'Mbak Rina datang dengan suara serak dan mata merah. Katanya masih kuat, tapi jelas tidak.',
      pilihan: [
        { label: 'Beri uang berobat, suruh pulang', ket: 'Mbak Rina tidak bertugas hari ini. Kepuasan Pekerja -4 hari ini.', d: { uang: -15, rel: { rina: 6 }, moral: 5 }, hari: { rinaLibur: true, puasHari: { pekerja: -4 } } },
        { label: 'Suruh istirahat di belakang', ket: 'Mbak Rina tidak bertugas hari ini. Kepuasan Pekerja -4 hari ini.', d: { moral: 8 }, hari: { rinaLibur: true, puasHari: { pekerja: -4 } } },
        { label: 'Minta tetap bekerja', ket: 'Mbak Rina tetap bertugas, tapi tidak senang.', d: { moral: -12, rel: { rina: -4 } } }
      ]
    },
    {
      id: 'padam', waktu: 'pagi', nama: 'Listrik Padam', ikon: '🔌', maks: 1,
      teks: 'Ada pengumuman pemadaman bergilir sampai sore. Tanpa listrik, air panas untuk kopi dan mie jadi masalah.',
      pilihan: [
        { label: 'Sewa genset tetangga', d: { uang: -20 } },
        { label: 'Jual gorengan saja', ket: 'Permintaan semua minuman dan mie -50% hari ini.', d: {}, hari: { permintaan: { kopi: 0.5, mie: 0.5, aren: 0.5 } } }
      ]
    },
    {
      id: 'inspeksi', waktu: 'pagi', nama: 'Petugas Puskesmas Datang', ikon: '🩺', maks: 1,
      teks: 'Petugas puskesmas berkeliling memeriksa kebersihan warung makan. Giliran warungmu sebentar lagi.',
      pilihan: [
        { label: 'Bersih-bersih total', ket: 'Aksi hari ini -1.', d: { kepercayaan: 3, puas: { keluarga: 4 }, moral: -3 }, hari: { aksi: -1 } },
        { label: 'Suguhkan kopi dan berharap baik', d: { kepercayaan: -2 } }
      ]
    },
    {
      id: 'tamukota', waktu: 'pagi', nama: 'Tamu dari Kota', ikon: '🚐', maks: 2,
      teks: 'Rombongan kerabat warga datang dari kota untuk hajatan. Mereka mencari tempat sarapan yang enak.',
      pilihan: [
        { label: 'Sambut rombongan', ket: 'Pelanggan Keluarga +2 dan Pekerja +2 hari ini.', d: { moral: -3 }, hari: { seg: { keluarga: 2, pekerja: 2 } } },
        { label: 'Arahkan ke warung lain', d: { faksi: { dagang: 3 } } }
      ]
    },
    {
      id: 'boikot', waktu: 'pagi', nama: 'Ibu-Ibu Mogok Jajan', ikon: '🙅‍♀️', maks: 2, bobot: 2,
      syarat: function (s) { return s.faksi.lama <= 35; },
      teks: 'Kabar beredar: ibu-ibu arisan sepakat tidak jajan di warungmu dulu. Katanya warungmu terlalu sering bikin ribut.',
      pilihan: [
        { label: 'Datangi arisan dan minta maaf', d: { uang: -10, faksi: { lama: 5 }, panas: -3 } },
        { label: 'Biarkan saja', ket: 'Pelanggan Keluarga -3 hari ini.', d: { faksi: { lama: -2 } }, hari: { seg: { keluarga: -3 } } }
      ]
    },
    {
      id: 'grosirnaik', waktu: 'pagi', nama: 'Harga Grosir Naik', ikon: '📦', maks: 2, bobot: 2,
      syarat: function (s) { return s.rel.sapri <= 35 || s.faksi.dagang <= 35; },
      teks: 'Juragan Sapri mengumumkan harga grosir naik untuk "pelanggan yang kurang akrab". Kamu merasa tersindir.',
      pilihan: [
        { label: 'Tawar dengan sopan', ket: 'Harga stok +5% hari ini.', d: { rel: { sapri: 2 } }, hari: { hargaStok: 1.05 } },
        { label: 'Terima saja', ket: 'Harga stok +15% hari ini.', d: {}, hari: { hargaStok: 1.15 } }
      ]
    },
    {
      id: 'pasarmalam', waktu: 'malam', nama: 'Pasar Malam Dadakan', ikon: '🎡', komunitas: true, maks: 2,
      teks: 'Lapangan kampung tiba-tiba penuh lampu dan penjual. Ada lapak kosong yang ditawarkan murah.',
      pilihan: [
        { label: 'Buka lapak sampai larut', d: { uang: 35, panas: 3, moral: -6 } },
        { label: 'Libur dan istirahat', d: { moral: 5 } }
      ]
    },
    {
      id: 'undanganrt', waktu: 'malam', nama: 'Undangan Musyawarah', ikon: '🗣️', komunitas: true, maks: 2,
      syarat: function (s) { return s.hari >= 4; },
      teks: 'Bu RT mengundangmu ke musyawarah warga malam ini. Kamu boleh membawa satu usulan.',
      pilihan: [
        { label: 'Usulkan berdamai dan saling klarifikasi', d: { panas: -10, rel: { rt: 2 } } },
        { label: 'Ajukan warung sebagai pusat pengumuman', d: { pengaruh: 3, faksi: { lama: 2 } } }
      ]
    },
    {
      id: 'diskusi', waktu: 'malam', nama: 'Diskusi Anak Muda', ikon: '💡', komunitas: true, maks: 2, bobot: 2,
      syarat: function (s) { return s.faksi.muda >= 65; },
      teks: 'Anak-anak muda minta izin memakai warungmu untuk diskusi soal kabar bohong di grup kampung.',
      pilihan: [
        { label: 'Fasilitasi diskusinya', d: { pengaruh: 2, faksi: { muda: 3 }, panas: 2 } },
        { label: 'Tutup lebih awal', d: { moral: 3 } }
      ]
    },
    {
      id: 'rondamalam', waktu: 'malam', nama: 'Ronda Malam Mampir', ikon: '🔦', maks: 2,
      teks: 'Bapak-bapak ronda mampir minta kopi. Mereka mengobrol soal kabar terbaru kampung sambil menahan kantuk.',
      pilihan: [
        { label: 'Traktir kopi', d: { uang: -8, faksi: { lama: 3 }, panas: -3 } },
        { label: 'Jual seperti biasa', d: { uang: 10 } }
      ]
    }
  ];

  /*
   * EVENT HUBUNGAN TOKOH (malam). Satu per malam, prioritas tertinggi didahulukan.
   * khusus: aksi tambahan yang ditangani engine.
   */
  D.EVENT_TOKOH = [
    {
      id: 'rina_keluar', tokoh: 'rina', prioritas: 100, ulang: true, ikon: '🚪', nama: 'Membujuk Mbak Rina Kembali',
      syarat: function (s) { return s.rina.status === 'keluar' && s.hari > s.rina.hariKeluar; },
      teks: 'Warung terasa kosong tanpa Mbak Rina. Kabarnya ia belum dapat pekerjaan baru dan masih sering lewat depan warung.',
      pilihan: [
        { label: 'Datangi rumahnya dengan bingkisan', ket: 'Mbak Rina kembali bekerja dengan moral 50.', d: { uang: -30, rel: { rina: 5 } }, khusus: 'rinaKembali' },
        { label: 'Belum sekarang', d: {} }
      ]
    },
    {
      id: 'rina_lelah', tokoh: 'rina', prioritas: 90, ulang: true, jeda: 4, ikon: '😮‍💨', nama: 'Mbak Rina Ingin Bicara',
      syarat: function (s) { return s.rina.status === 'aktif' && s.rina.moral < 30; },
      teks: 'Mbak Rina duduk di bangku belakang setelah warung tutup. "Bos, saya capek. Boleh kita bicara sebentar?"',
      pilihan: [
        { label: 'Beri libur besok', ket: 'Besok Mbak Rina tidak bertugas, moral +15 di akhir hari.', d: { rel: { rina: 3 } }, khusus: 'rinaLiburBesok' },
        { label: 'Naikkan gaji jadi 20 per hari', ket: 'Gaji harian naik permanen.', d: { moral: 12, rel: { rina: 4 } }, khusus: 'gajiNaik' },
        { label: 'Minta ia bertahan dulu', d: { moral: -5, rel: { rina: -3 } } }
      ]
    },
    {
      id: 'lastri_rendah', tokoh: 'lastri', prioritas: 80, ikon: '😤', nama: 'Bu Lastri Pindah Langganan',
      syarat: function (s) { return s.rel.lastri <= 30; },
      teks: 'Bu Lastri terlihat menenteng plastik gorengan dari Warung Jaya Rasa, sengaja lewat pelan di depan warungmu.',
      pilihan: [
        { label: 'Antar gorengan ke rumahnya', d: { uang: -8, rel: { lastri: 8 } } },
        { label: 'Biarkan saja', d: { puas: { keluarga: -3 } } }
      ]
    },
    {
      id: 'danu_rendah', tokoh: 'danu', prioritas: 80, ikon: '📝', nama: 'Mas Danu Menulis Kritik',
      syarat: function (s) { return s.rel.danu <= 30; },
      teks: 'Mas Danu menulis di grup bahwa warungmu "contoh nyata kenapa kampung butuh cek fakta". Banyak yang memberi jempol.',
      pilihan: [
        { label: 'Undang Mas Danu berdiskusi', d: { rel: { danu: 7 }, faksi: { muda: 2 } } },
        { label: 'Abaikan tulisannya', d: { faksi: { muda: -3 } } }
      ]
    },
    {
      id: 'har_rendah', tokoh: 'har', prioritas: 80, ikon: '🛵', nama: 'Pak Har Mangkal di Tempat Lain',
      syarat: function (s) { return s.rel.har <= 30; },
      teks: 'Pak Har memindahkan pangkalan ojeknya ke ujung gang. Penumpang yang biasa mampir ke warungmu ikut pindah.',
      pilihan: [
        { label: 'Datangi dan minta maaf', d: { rel: { har: 8 } } },
        { label: 'Biarkan saja', d: { pelanggan: -1 } }
      ]
    },
    {
      id: 'rt_rendah', tokoh: 'rt', prioritas: 80, ikon: '✉️', nama: 'Surat Teguran Bu RT',
      syarat: function (s) { return s.rel.rt <= 30; },
      teks: 'Bu RT mengirim surat bertulisan tangan rapi: warungmu terlalu sering jadi sumber keributan.',
      pilihan: [
        { label: 'Datang ke rumah Bu RT', d: { rel: { rt: 7 }, panas: -4 } },
        { label: 'Abaikan suratnya', d: { faksi: { lama: -4 }, panas: 3 } }
      ]
    },
    {
      id: 'sapri_rendah', tokoh: 'sapri', prioritas: 80, ikon: '🧾', nama: 'Juragan Sapri Menagih Sikap',
      syarat: function (s) { return s.rel.sapri <= 30; },
      teks: 'Juragan Sapri bilang harga stok untukmu naik 10% "sampai hubungan kita membaik".',
      pilihan: [
        { label: 'Datang membawa oleh-oleh dan minta maaf', d: { uang: -15, rel: { sapri: 9 } } },
        { label: 'Terima harga baru', ket: 'Harga stok +10% sampai hubungan dengan Juragan Sapri 40 ke atas.', d: {}, khusus: 'sapriMahal' }
      ]
    },
    {
      id: 'lastri_85', tokoh: 'lastri', prioritas: 70, ikon: '🤫', nama: 'Rahasia Dapur Bu Lastri',
      syarat: function (s) { return s.rel.lastri >= 85; },
      teks: 'Bu Lastri menarikmu ke pojok warung. "Mulai sekarang, kabar paling segar saya bawa ke sini duluan. Tapi pakai dengan bijak, ya."',
      pilihan: [
        { label: 'Terima dengan bijak', ket: 'Kartu gosip eksklusif mulai muncul di papan.', d: { pengaruh: 1 }, khusus: 'bukaEksklusif' }
      ]
    },
    {
      id: 'danu_85', tokoh: 'danu', prioritas: 70, ikon: '🧪', nama: 'Kelas Cek Fakta',
      syarat: function (s) { return s.rel.danu >= 85; },
      teks: 'Mas Danu menawarkan diri mengajari cara cek kabar. "Mulai sekarang, satu verifikasi sehari biar saya yang bantu."',
      pilihan: [
        { label: 'Jadi tuan rumah kelas cek fakta', d: { pengaruh: 3, faksi: { muda: 4 }, panas: 1 } },
        { label: 'Cukup belajar berdua', d: { kepercayaan: 3 } }
      ]
    },
    {
      id: 'har_85', tokoh: 'har', prioritas: 70, ikon: '📡', nama: 'Pak Har, Kurir Kabar',
      syarat: function (s) { return s.rel.har >= 85; },
      teks: 'Pak Har menepuk bahumu. "Tiap tiga hari saya keliling kampung khusus buat warung ini. Anggap saja saya tangan tambahanmu."',
      pilihan: [
        { label: 'Siap, terima kasih, Pak!', ket: 'Aksi +1 setiap hari ke-3, 6, 9, dan 12 selama hubungan 85 ke atas.', d: { pengaruh: 1 } }
      ]
    },
    {
      id: 'rt_85', tokoh: 'rt', prioritas: 70, ikon: '🏛️', nama: 'Tawaran Musyawarah Besar',
      syarat: function (s) { return s.rel.rt >= 85; },
      teks: 'Bu RT percaya penuh padamu. "Kalau kampung mulai panas, kita adakan musyawarah besar di warungmu. Cukup sekali, tapi semua warga datang."',
      pilihan: [
        { label: 'Gelar sekarang juga', d: { panas: -20, faksi: { lama: 3 }, pengaruh: 2 }, khusus: 'musyawarahBesarPakai' },
        { label: 'Simpan untuk malam lain', ket: 'Tombol Musyawarah Besar tersedia di panel malam.', d: {}, khusus: 'musyawarahBesarSimpan' }
      ]
    },
    {
      id: 'rina_85', tokoh: 'rina', prioritas: 70, ikon: '⭐', nama: 'Tangan Kanan Warung',
      syarat: function (s) { return s.rina.status === 'aktif' && s.rel.rina >= 85; },
      teks: 'Mbak Rina sudah hafal semua pesanan langganan. "Bos, saya sanggup pegang dua pekerjaan sekaligus, kok."',
      pilihan: [
        { label: 'Percayakan dua tugas', ket: 'Mbak Rina bisa mengambil dua tugas per hari selama hubungan 85 ke atas.', d: { moral: 5 } }
      ]
    },
    {
      id: 'sapri_85', tokoh: 'sapri', prioritas: 70, ikon: '🧋', nama: 'Stok Langka dari Juragan',
      syarat: function (s) { return s.rel.sapri >= 85; },
      teks: 'Juragan Sapri membuka gudang belakangnya. "Gula aren asli, cuma untuk langganan terbaik. Anak muda pasti suka."',
      pilihan: [
        { label: 'Masukkan ke menu', ket: 'Menu baru: Es Kopi Aren.', d: { faksi: { muda: 2 } }, khusus: 'bukaAren' }
      ]
    },
    {
      id: 'lastri_60', tokoh: 'lastri', prioritas: 60, ikon: '👭', nama: 'Bu Lastri Membawa Rombongan',
      syarat: function (s) { return s.rel.lastri >= 60; },
      teks: 'Bu Lastri datang bersama enam ibu arisan. "Ini warung langganan saya," katanya bangga.',
      pilihan: [
        { label: 'Traktir teh untuk rombongan', d: { uang: -10, rel: { lastri: 6 }, puas: { keluarga: 3 } } },
        { label: 'Ucapkan terima kasih', d: { rel: { lastri: 2 } } }
      ]
    },
    {
      id: 'danu_60', tokoh: 'danu', prioritas: 60, ikon: '🤝', nama: 'Mas Danu Menawarkan Bantuan',
      syarat: function (s) { return s.rel.danu >= 60; },
      teks: '"Kalau mau cek kabar, kabari saya. Saya punya kenalan di kelurahan," kata Mas Danu sambil menyeruput kopi hitamnya.',
      pilihan: [
        { label: 'Traktir kopi sebagai terima kasih', d: { uang: -5, rel: { danu: 6 } } },
        { label: 'Ajak bikin pojok cek fakta', d: { pengaruh: 2, faksi: { muda: 3 }, rel: { danu: 3 } } }
      ]
    },
    {
      id: 'har_60', tokoh: 'har', prioritas: 60, ikon: '🗺️', nama: 'Rute Baru Pak Har',
      syarat: function (s) { return s.rel.har >= 60; },
      teks: 'Pak Har menawarkan diri lewat depan warungmu setiap pagi sambil membawa kabar jalanan.',
      pilihan: [
        { label: 'Beri kopi gratis setiap pagi', d: { uang: -5, rel: { har: 6 } } },
        { label: 'Terima kasih saja', d: { rel: { har: 2 } } }
      ]
    },
    {
      id: 'rt_60', tokoh: 'rt', prioritas: 60, ikon: '🍵', nama: 'Bu RT Mampir Diam-Diam',
      syarat: function (s) { return s.rel.rt >= 60; },
      teks: 'Bu RT duduk di pojok warung setelah semua pembeli pulang. Ia terlihat lelah mengurus kampung.',
      pilihan: [
        { label: 'Dengarkan keluh kesahnya', d: { rel: { rt: 5 }, panas: -3 } },
        { label: 'Tawarkan bantuan untuk acara kampung', d: { uang: -10, rel: { rt: 4 }, faksi: { lama: 3 } } }
      ]
    },
    {
      id: 'rina_60', tokoh: 'rina', prioritas: 60, ikon: '💡', nama: 'Mbak Rina Punya Ide',
      syarat: function (s) { return s.rina.status === 'aktif' && s.rel.rina >= 60; },
      teks: 'Mbak Rina mengusulkan cara menata gelas dan termos supaya pesanan pagi lebih cepat keluar.',
      pilihan: [
        { label: 'Coba idenya', d: { moral: 8, rel: { rina: 4 }, puas: { pekerja: 3 } } },
        { label: 'Nanti saja', d: { moral: -3 } }
      ]
    },
    {
      id: 'sapri_60', tokoh: 'sapri', prioritas: 60, ikon: '📦', nama: 'Langganan Juragan Sapri',
      syarat: function (s) { return s.rel.sapri >= 60; },
      teks: '"Mulai besok, harga stok untuk warungmu saya potong sepuluh persen," kata Juragan Sapri sambil menghitung dengan kalkulator besar.',
      pilihan: [
        { label: 'Janji bayar tepat waktu', d: { rel: { sapri: 4 } } },
        { label: 'Minta tempo pembayaran', d: { uang: 20, rel: { sapri: -3 } } }
      ]
    }
  ];

  D.KRISIS = {
    nama: 'Krisis Gosip',
    ikon: '🚨',
    teks: 'Gosip "{judul}" meledak. Semua orang membicarakannya, dan warungmu ada di tengah-tengahnya.',
    pilihan: {
      klarifikasi: { label: 'Gelar klarifikasi terbuka di warung' },
      rt: { label: 'Minta Bu RT menengahi' },
      biarkan: { label: 'Biarkan reda sendiri' }
    }
  };

  D.ENDING = {
    harmonis: {
      judul: 'Warung Harmonis', ikon: '🌿', jenis: 'utama',
      desk: 'Warungmu tidak lagi sekadar tempat makan. Ibu-ibu menitipkan kabar arisan, bapak-bapak menunggu jadwal ronda, dan anak-anak belajar di pojok dekat etalase. Kabar yang lewat di warungmu dicek dulu, disampaikan dengan sopan, dan jarang membuat orang sakit hati. Kampung Melati masih suka bergosip, tentu saja, tapi sekarang gosipnya lebih banyak soal resep sambal daripada soal tetangga.',
      epilog: {
        lama: ['Warga Lama menjadikan warungmu tempat resmi tak resmi untuk arisan dan syukuran.', 'Warga Lama tetap datang, walau masih menganggapmu pendatang yang beruntung.'],
        muda: ['Anak Muda memuji warungmu sebagai tempat paling waras untuk cek kabar.', 'Anak Muda merasa warungmu terlalu kalem, tapi tetap nongkrong karena gorengannya enak.'],
        dagang: ['Pedagang sekitar sepakat warungmu teladan bersaing tanpa saling jegal.', 'Pedagang menyimpan sedikit iri, lalu diam-diam meniru caramu menyapa pembeli.']
      }
    },
    seleb: {
      judul: 'Warung Seleb', ikon: '📸', jenis: 'utama',
      desk: 'Warungmu jadi warung paling terkenal se-kecamatan. Antrean mengular, kursi tidak pernah dingin, dan setiap sore ada saja yang merekam "suasana warung paling heboh di Kampung Melati". Masalahnya, separuh kabar yang lahir di sini belum tentu benar, dan setengah kampung kini saling sindir di grup. Kasmu tebal, tapi setiap kali ponselmu berbunyi, jantungmu ikut berdebar.',
      epilog: {
        lama: ['Warga Lama datang untuk mendengar drama terbaru, lalu pulang sambil menggeleng.', 'Warga Lama menyebut warungmu "sumber ribut" dan memilih arisan di rumah.'],
        muda: ['Anak Muda menjadikan warungmu latar konten favorit mereka.', 'Anak Muda menikmati keramaiannya, tapi berhenti percaya kabar dari sana.'],
        dagang: ['Pedagang iri melihat antreanmu, lalu ikut buka lapak di depan warung.', 'Pedagang menuduhmu menang karena drama, bukan karena rasa.']
      }
    },
    reformasi: {
      judul: 'Warung Reformasi', ikon: '📢', jenis: 'utama',
      desk: 'Papan di dinding warungmu kini berisi kabar yang sudah dicek, lengkap dengan tanda "benar", "salah", dan "belum jelas". Warga datang bukan cuma untuk kopi, tapi untuk memastikan kabar sebelum ikut menyebarkannya. Kampung Melati punya pusat informasi baru yang terbuka, dan pusat informasi itu kebetulan menjual mie nyemek paling enak di gang.',
      epilog: {
        lama: ['Warga Lama awalnya canggung, lalu ikut menempel pengumuman arisan di papanmu.', 'Warga Lama merasa zaman berubah terlalu cepat, tapi mengakui kampung jadi lebih tertib.'],
        muda: ['Anak Muda menganggap warungmu markas perubahan kampung.', 'Anak Muda menghargai papanmu, walau berharap kamu lebih berani lagi.'],
        dagang: ['Pedagang memasang harga dan stok mereka di papan warungmu. Persaingan jadi lebih jujur.', 'Pedagang curiga keterbukaan itu akan membongkar semua rahasia dagang mereka.']
      }
    },
    biasa: {
      judul: 'Warung Tetap Buka', ikon: '🏮', jenis: 'umum',
      desk: 'Empat belas hari berlalu tanpa ledakan besar dan tanpa keajaiban. Warungmu bertahan: kadang ramai, kadang sepi, kadang jadi tempat gosip, kadang jadi tempat meluruskannya. Kampung Melati masih kampung yang sama, cerewet dan hangat. Besok pagi, lampu kuning warungmu menyala lagi, dan kabar baru pasti sudah menunggu.',
      epilog: {
        lama: ['Warga Lama mulai menganggapmu bagian dari kampung, pelan-pelan.', 'Warga Lama masih menimbang-nimbang apakah kamu bisa dipercaya.'],
        muda: ['Anak Muda betah nongkrong, walau berharap warungmu punya sikap lebih jelas.', 'Anak Muda datang sesekali, lebih karena mie daripada karena kabar.'],
        dagang: ['Pedagang menganggapmu pesaing yang sopan.', 'Pedagang menunggu kamu lengah.']
      }
    },
    pecah: {
      judul: 'Kampung Pecah', ikon: '💥', jenis: 'gagal',
      desk: 'Gosip terakhir itu ternyata sumbu yang terlalu pendek. Grup WhatsApp RT terbelah dua, arisan bubar, dan pos ronda sepi karena bapak-bapak saling diam. Warungmu masih berdiri, tapi pembeli datang dengan tatapan curiga, dan setiap obrolan berakhir dengan "sudahlah". Kampung Melati butuh waktu lama untuk kembali saling sapa.',
      epilog: {
        lama: ['Warga Lama masih menyapamu, tapi berhenti mampir lama.', 'Warga Lama menganggap warungmu tempat semua masalah bermula.'],
        muda: ['Anak Muda mencoba menengahi di grup, lalu menyerah dan keluar grup.', 'Anak Muda menjadikan keributan kampung bahan sindiran tanpa ujung.'],
        dagang: ['Pedagang menunda semua kerja sama sampai suasana dingin.', 'Pedagang menutup lapak lebih awal, takut terseret keributan.']
      }
    },
    bangkrut: {
      judul: 'Warung Bangkrut', ikon: '🪙', jenis: 'gagal',
      desk: 'Laci uang kosong, utang menumpuk di buku tulis bergaris, dan Juragan Sapri mulai menagih dengan senyum yang makin tipis. Kamu menurunkan terpal warung lebih cepat dari biasanya, lalu menempel kertas bertulisan "Tutup sementara". Kampung kehilangan tempat ngopi, dan gosip pindah ke teras-teras rumah.',
      epilog: {
        lama: ['Warga Lama mengirim rantang dan doa, berharap warungmu buka lagi.', 'Warga Lama bilang dari dulu warung itu memang susah diurus.'],
        muda: ['Anak Muda membuat penggalangan dana kecil, cukup untuk membayar sebagian utang.', 'Anak Muda pindah nongkrong ke minimarket yang wifinya kencang.'],
        dagang: ['Pedagang menawarkan cicilan lunak. Sesama pedagang saling paham.', 'Pedagang membagi pelangganmu dengan cepat, tanpa basa-basi.']
      }
    },
    sepi: {
      judul: 'Warung Sepi', ikon: '🍂', jenis: 'gagal',
      desk: 'Tidak ada lagi yang percaya kabar dari warungmu, bahkan kabar soal harga gorengan. Pembeli datang, membayar, lalu pergi tanpa bertanya apa-apa. Kursi-kursi plastik lebih sering ditempati kucing daripada orang. Kamu masih menjual kopi, tapi warungmu sudah bukan lagi tempat kampung bercerita.',
      epilog: {
        lama: ['Warga Lama tetap membeli gorengan, tapi berbisik saat lewat.', 'Warga Lama menganggap warungmu tukang kabar bohong.'],
        muda: ['Anak Muda menandai warungmu sebagai "perlu cek ulang" di setiap obrolan.', 'Anak Muda menjadikan warungmu contoh di setiap diskusi soal hoaks.'],
        dagang: ['Pedagang kasihan, tapi tidak mau namanya disebut di dekat warungmu.', 'Pedagang memanfaatkan kesempatan dan menarik pelangganmu satu per satu.']
      }
    }
  };
  D.URUT_ENDING = ['harmonis', 'seleb', 'reformasi', 'biasa', 'pecah', 'bangkrut', 'sepi'];

  D.SYARAT_ENDING = {
    harmonis: 'Uang di atas 0, kepercayaan 70+, panas di bawah 45, reputasi Warga Lama 60+.',
    seleb: 'Pelanggan 35+, panas 55+, kepercayaan di bawah 70.',
    reformasi: 'Kepercayaan 75+, pengaruh 15+, reputasi Anak Muda 60+.',
    biasa: 'Bertahan 14 hari tanpa memenuhi syarat ending utama.',
    pecah: 'Panas kampung mencapai 100.',
    bangkrut: 'Uang di bawah 0 di akhir hari.',
    sepi: 'Kepercayaan turun sampai 0.'
  };

  D.CARA_BERMAIN = [
    { judul: 'Tujuan', isi: 'Kelola warung di Kampung Melati selama 14 hari. Jaga uang tidak minus di akhir hari, panas kampung di bawah 100, dan kepercayaan di atas 0. Akhir cerita ditentukan oleh semua keputusanmu.' },
    { judul: 'Pagi', isi: 'Tagihan operasional 25 dan gaji Mbak Rina dibayar otomatis. Tanggapi event pagi, beli stok, atur harga (Murah, Normal, Mahal), dan beri tugas ke Mbak Rina. Lihat ramalan pelanggan sebelum membuka warung.' },
    { judul: 'Siang', isi: 'Lima kartu gosip muncul. Kamu punya 4 aksi. Verifikasi (1 aksi, 10 uang) mengungkap status. Investigasi (1 aksi, 15 uang) membuka petunjuk kedua, faksi terdampak, dan pengaruh +1. Sebarkan dan Redam masing-masing 1 aksi. Abaikan tidak memakai aksi. Kartu yang tidak ditangani akan menyebar sendiri.' },
    { judul: 'Status gosip', isi: 'Setiap kartu bisa Benar, Salah, Setengah benar, atau Tidak jelas. Menyebarkan gosip salah sangat mahal: kepercayaan -10 dan panas +10. Gosip benar yang menyangkut urusan pribadi tetap bisa melukai hubungan. Petunjuk dari warga kadang meleset, hanya verifikasi yang pasti.' },
    { judul: 'Penyebaran dan krisis', isi: 'Setiap kartu punya meter penyebaran. Kalau mencapai 100, terjadi krisis: panas naik 15 sampai 25 dan kamu harus menanganinya malam itu. Gosip yang belum tuntas bisa muncul lagi di hari lain dengan penyebaran yang masih tinggi. Gosip tuntas jika sudah diverifikasi lalu disebarkan atau diredam.' },
    { judul: 'Sore', isi: 'Penjualan dihitung dari stok, harga, pelanggan, dan kepuasan segmen. Stok habis membuat pelanggan kecewa. Kopi dan mie yang tersisa bisa dipakai besok, gorengan basi.' },
    { judul: 'Malam', isi: 'Beli paling banyak dua upgrade, tanggapi event warga dan krisis, lalu tidur. Permainan tersimpan otomatis setiap kali kamu bertindak.' },
    { judul: 'Warga dan faksi', isi: 'Hubungan dengan enam tokoh (0 sampai 100) membuka bonus di 60 dan 85. Reputasi Warga Lama, Anak Muda, dan Pedagang memengaruhi event, harga upgrade, dan akhir cerita.' }
  ];

  root.WG_DATA = D;
})(typeof window !== 'undefined' ? window : globalThis);
