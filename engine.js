/*
 * Warung Gosip: Berita Kampung, Taruhan Reputasi
 * engine.js: logika permainan murni (tanpa DOM). Bisa dijalankan di browser maupun Node.
 */
(function (root) {
  'use strict';

  const D = root.WG_DATA;
  const E = {};

  const KARTU = {};
  D.KARTU.forEach(function (k) { KARTU[k.id] = k; });
  const UPG = {};
  D.UPGRADE.forEach(function (u) { UPG[u.id] = u; });
  const EV = {};
  D.EVENT.forEach(function (e) { EV[e.id] = e; });
  const EVT = {};
  D.EVENT_TOKOH.forEach(function (e) { EVT[e.id] = e; });

  E.KARTU = KARTU;
  E.UPG = UPG;
  E.EV = EV;
  E.EVT = EVT;

  /* ---------- Utilitas ---------- */

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  E.clamp = clamp;

  // Generator acak berbenih (mulberry32). Statusnya disimpan di state supaya simpanan konsisten.
  function rnd(s) {
    let t = (s.rng = (s.rng + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(s, arr) { return arr[Math.floor(rnd(s) * arr.length)]; }
  function shuffle(s, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd(s) * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pickBobot(s, arr) {
    let total = 0;
    arr.forEach(function (x) { total += (x.bobot || 1); });
    let r = rnd(s) * total;
    for (let i = 0; i < arr.length; i++) {
      r -= (arr[i].bobot || 1);
      if (r < 0) return arr[i];
    }
    return arr[arr.length - 1];
  }

  function punya(s, id) { return s.upgrade.indexOf(id) >= 0; }
  E.punya = punya;
  function relMin(s, tokoh, n) { return s.rel[tokoh] >= n; }

  // Menambahkan efek b ke efek a (angka dijumlahkan, objek bersarang digabung).
  function gabung(a, b) {
    if (!b) return a;
    Object.keys(b).forEach(function (k) {
      const v = b[k];
      if (v && typeof v === 'object') {
        a[k] = a[k] || {};
        Object.keys(v).forEach(function (kk) { a[k][kk] = (a[k][kk] || 0) + v[kk]; });
      } else if (typeof v === 'number') {
        a[k] = (a[k] || 0) + v;
      }
    });
    return a;
  }
  E.gabung = gabung;

  function catat(s, teks, jenis) {
    s.log.push({ h: s.hari, f: s.fase, t: teks, j: jenis || 'info' });
    if (s.log.length > 400) s.log.splice(0, s.log.length - 400);
  }
  E.catat = catat;

  function hasil(ok, judul, teks, perubahan, extra) {
    const r = { ok: ok, judul: judul || '', teks: teks || '', perubahan: perubahan || [] };
    if (extra) Object.keys(extra).forEach(function (k) { r[k] = extra[k]; });
    return r;
  }
  function gagal(alasan) { return hasil(false, 'Tidak bisa', alasan, []); }

  /* ---------- Menerapkan perubahan ---------- */

  const BATAS = {
    kepercayaan: [0, 100], panas: [0, 100], pengaruh: [0, 999], pelanggan: [1, 200]
  };

  // Menerapkan efek d ke state. Mengembalikan daftar perubahan nyata (setelah dibatasi).
  function terapkan(s, d) {
    const out = [];
    if (!d) return out;
    const tambah = function (k, v) { if (v) out.push({ k: k, v: Math.round(v * 10) / 10 }); };
    if (typeof d.uang === 'number' && d.uang) {
      s.uang = Math.round(s.uang + d.uang);
      tambah('uang', d.uang);
    }
    if (typeof d.pelanggan === 'number' && d.pelanggan) {
      // Pelanggan hari ini berubah penuh, pelanggan tetap ikut berubah sedikit (30%).
      s.hariMod.pelangganHari = (s.hariMod.pelangganHari || 0) + d.pelanggan;
      s.basis = clamp(s.basis + d.pelanggan * 0.3, BATAS.pelanggan[0], BATAS.pelanggan[1]);
      tambah('pelanggan', d.pelanggan);
    }
    if (typeof d.pelangganHari === 'number' && d.pelangganHari) {
      // Hanya pelanggan hari ini (misalnya pembeli yang tidak jadi nongkrong karena diredam).
      s.hariMod.pelangganHari = (s.hariMod.pelangganHari || 0) + d.pelangganHari;
      tambah('pelangganHari', d.pelangganHari);
    }
    ['kepercayaan', 'panas', 'pengaruh'].forEach(function (k) {
      if (typeof d[k] === 'number' && d[k]) {
        const lama = s[k];
        s[k] = clamp(s[k] + d[k], BATAS[k][0], BATAS[k][1]);
        tambah(k, s[k] - lama);
      }
    });
    if (typeof d.moral === 'number' && d.moral && s.rina.status === 'aktif') {
      const lama = s.rina.moral;
      s.rina.moral = clamp(s.rina.moral + d.moral, 0, 100);
      tambah('moral', s.rina.moral - lama);
    }
    if (d.rel) Object.keys(d.rel).forEach(function (t) {
      if (!d.rel[t] || s.rel[t] === undefined) return;
      const lama = s.rel[t];
      s.rel[t] = clamp(s.rel[t] + d.rel[t], 0, 100);
      tambah('rel.' + t, s.rel[t] - lama);
    });
    if (d.faksi) Object.keys(d.faksi).forEach(function (f) {
      if (!d.faksi[f] || s.faksi[f] === undefined) return;
      const lama = s.faksi[f];
      s.faksi[f] = clamp(s.faksi[f] + d.faksi[f], 0, 100);
      tambah('faksi.' + f, s.faksi[f] - lama);
    });
    if (d.puas) Object.keys(d.puas).forEach(function (g) {
      if (!d.puas[g] || s.puas[g] === undefined) return;
      const lama = s.puas[g];
      s.puas[g] = clamp(s.puas[g] + d.puas[g], 0, 100);
      tambah('puas.' + g, s.puas[g] - lama);
    });
    return out;
  }
  E.terapkan = terapkan;

  /* ---------- State baru ---------- */

  function nolMenu() { return { kopi: 0, mie: 0, gorengan: 0, aren: 0 }; }

  E.buatState = function (seed) {
    const A = D.AWAL;
    const s = {
      v: D.VERSI,
      seed: seed >>> 0,
      rng: seed | 0,
      hari: 1,
      fase: 'pagi',
      uang: A.uang,
      basis: A.pelanggan,
      pelanggan: A.pelanggan,
      kepercayaan: A.kepercayaan,
      panas: A.panas,
      pengaruh: A.pengaruh,
      aksi: A.aksi,
      aksiMaks: A.aksi,
      puas: { keluarga: A.kepuasan, muda: A.kepuasan, pekerja: A.kepuasan },
      faksi: { lama: A.reputasi, muda: A.reputasi, dagang: A.reputasi },
      rel: { lastri: A.hubungan, danu: A.hubungan, har: A.hubungan, rt: A.hubungan, rina: A.hubungan, sapri: A.hubungan },
      rina: { moral: A.moral, status: 'aktif', tugas: ['melayani'], kondisi: '', hariKeluar: 0 },
      stok: nolMenu(),
      beli: nolMenu(),
      harga: { kopi: 'normal', mie: 'normal', gorengan: 'normal', aren: 'normal' },
      subuh: false,
      upgrade: [],
      upgradeMalam: 0,
      papan: [],
      kemarin: [],
      kartuMem: {},
      krisisHariIni: [],
      eventPagi: null,
      eventMalam: [],
      eventRiwayat: {},
      hariMod: {},
      flag: {},
      tagihan: null,
      kabarPagi: [],
      belanjaHari: 0,
      verifGratisDipakai: false,
      verifHariIni: 0,
      snap: null,
      ringkasan: null,
      endingTertunda: null,
      ending: null,
      log: [],
      statistik: { disebar: 0, diredam: 0, diverifikasi: 0, diinvestigasi: 0, diabaikan: 0, krisis: 0, salahDisebar: 0, pendapatan: 0 }
    };
    catat(s, 'Kamu mewarisi warung kecil di Kampung Melati. Lampu kuningnya menyala lagi pagi ini.', 'baik');
    mulaiHari(s);
    return s;
  };

  function snapshot(s) {
    return {
      uang: s.uang, pelanggan: s.pelanggan, kepercayaan: s.kepercayaan, panas: s.panas, pengaruh: s.pengaruh,
      moral: s.rina.moral,
      rel: Object.assign({}, s.rel), faksi: Object.assign({}, s.faksi), puas: Object.assign({}, s.puas)
    };
  }

  /* ---------- Turunan (dihitung, tidak disimpan) ---------- */

  E.menuAktif = function (s) {
    return s.flag.aren ? ['kopi', 'mie', 'gorengan', 'aren'] : ['kopi', 'mie', 'gorengan'];
  };

  E.hargaLevel = function (s, item) {
    if (s.hariMod.hargaPaksa && s.hariMod.hargaPaksa[item]) return s.hariMod.hargaPaksa[item];
    return s.harga[item] || 'normal';
  };

  E.hargaJual = function (s, item) {
    const m = D.MENU[item];
    let h = Math.round(m.jual * D.HARGA[E.hargaLevel(s, item)].faktor);
    if (item === 'kopi' && punya(s, 'mesinkopi')) h += 2;
    return h;
  };

  E.maksTugas = function (s) { return relMin(s, 'rina', 85) ? 2 : 1; };

  // Apakah Mbak Rina bekerja hari ini (bukan mogok, libur, sakit, atau sudah keluar).
  E.rinaBertugas = function (s) {
    if (s.rina.status !== 'aktif') return false;
    if (s.rina.kondisi === 'mogok' || s.rina.kondisi === 'libur') return false;
    if (s.hariMod.rinaLibur) return false;
    return true;
  };

  E.tugasAktif = function (s) {
    if (!E.rinaBertugas(s)) return [];
    return s.rina.tugas.slice(0, E.maksTugas(s)).filter(function (t) { return !!D.TUGAS[t]; });
  };

  function kekuatanTugas(s) { return s.rina.kondisi === 'pulang' ? 0.5 : 1; }

  E.arenTersedia = function (s) {
    if (!s.flag.aren) return false;
    const rencana = s.fase === 'pagi' ? s.beli.aren : 0;
    return (s.stok.aren + rencana) > 0;
  };

  E.puasEfektif = function (s) {
    const res = {};
    const tugas = E.tugasAktif(s);
    const menu = E.menuAktif(s);
    D.URUT_SEGMEN.forEach(function (g) {
      const rinci = [];
      let v = s.puas[g];
      rinci.push(['Suasana hati pelanggan', Math.round(s.puas[g])]);
      const add = function (label, n) { if (n) { v += n; rinci.push([label, n]); } };
      if (g === 'keluarga' && punya(s, 'etalase')) add('Etalase Gorengan', 8);
      if (g === 'muda' && punya(s, 'wifi')) add('Wifi Warung', 10);
      if (punya(s, 'seragam')) add('Seragam Warung', 3);
      const disukai = menu.filter(function (i) { return D.MENU[i].suka.indexOf(g) >= 0; });
      if (disukai.length) {
        let tot = 0;
        disukai.forEach(function (i) { tot += D.HARGA[E.hargaLevel(s, i)].puas; });
        let ph = tot / disukai.length;
        if (g === 'keluarga') ph *= 1.5;
        add('Harga menu', Math.round(ph));
      }
      if (g === 'pekerja' && s.subuh) add('Buka subuh', 4);
      if (g === 'muda' && E.arenTersedia(s)) add('Es Kopi Aren tersedia', 6);
      if (g === 'pekerja') {
        if (tugas.indexOf('melayani') >= 0) add('Mbak Rina melayani', s.rina.kondisi === 'pulang' ? 1 : 2);
        if (!E.rinaBertugas(s)) add('Kekurangan tenaga', -4);
      }
      if (s.hariMod.puasHari && s.hariMod.puasHari[g]) add('Kejadian hari ini', s.hariMod.puasHari[g]);
      res[g] = { nilai: clamp(Math.round(v), 0, 100), rinci: rinci };
    });
    return res;
  };

  // Pelanggan harian: dari pelanggan tetap dan kepuasan segmen, ditambah bonus, dikurangi efek panas.
  E.hitungPengunjung = function (s) {
    const eff = E.puasEfektif(s);
    const tugas = E.tugasAktif(s);
    const menu = E.menuAktif(s);
    const mentah = {};
    const bonus = { keluarga: 0, muda: 0, pekerja: 0 };
    if (punya(s, 'kursi')) { bonus.keluarga += 1; bonus.pekerja += 1; }
    if (relMin(s, 'lastri', 60)) bonus.keluarga += 1;
    if (punya(s, 'wifi')) bonus.muda += 2;
    if (punya(s, 'spanduk')) bonus.muda += 1;
    if (s.rina.status === 'aktif' && relMin(s, 'rina', 60)) bonus.pekerja += 1;
    if (s.rina.status === 'aktif' && punya(s, 'pelatihan')) bonus.pekerja += 1;
    if (s.subuh) bonus.pekerja += 1;
    let totalBonus = 0;
    let efekPanas = 0;
    D.URUT_SEGMEN.forEach(function (g) {
      let x = (s.basis / 3) * (0.5 + eff[g].nilai / 100);
      x += bonus[g];
      totalBonus += bonus[g];
      menu.forEach(function (i) {
        if (D.MENU[i].suka.indexOf(g) >= 0) x *= D.HARGA[E.hargaLevel(s, i)].pengunjung;
      });
      const sebelumPanas = x;
      // Keluarga paling terganggu suasana panas, pekerja sedikit, anak muda justru tertarik drama.
      let hf = 1;
      if (g === 'keluarga') hf = 1 - Math.max(0, s.panas - 30) / 120;
      else if (g === 'pekerja') hf = 1 - Math.max(0, s.panas - 50) / 250;
      else hf = 1 + Math.max(0, s.panas - 40) / 300;
      x *= Math.max(0.3, hf);
      efekPanas += sebelumPanas - x;
      x *= (s.hariMod.multPengunjung || 1);
      if (tugas.indexOf('melayani') >= 0) x *= (1 + 0.1 * kekuatanTugas(s));
      if (!E.rinaBertugas(s)) x *= 0.95;
      if (s.hariMod.seg && s.hariMod.seg[g]) x += s.hariMod.seg[g];
      mentah[g] = Math.max(0, x);
    });
    // Bulatkan total dulu, lalu bagi dengan sisa terbesar supaya jumlahnya pas.
    let jumlah = 0;
    D.URUT_SEGMEN.forEach(function (g) { jumlah += mentah[g]; });
    // Perubahan pelanggan dari tindakan hari ini dibagi rata ke segmen sesuai porsinya.
    const ph = s.hariMod.pelangganHari || 0;
    if (ph && jumlah > 0) {
      const awal = jumlah;
      D.URUT_SEGMEN.forEach(function (g) { mentah[g] = Math.max(0, mentah[g] + ph * (mentah[g] / awal)); });
      jumlah = 0;
      D.URUT_SEGMEN.forEach(function (g) { jumlah += mentah[g]; });
    }
    const total = Math.round(jumlah);
    const seg = {};
    let terpakai = 0;
    const sisa = [];
    D.URUT_SEGMEN.forEach(function (g) {
      seg[g] = Math.floor(mentah[g]);
      terpakai += seg[g];
      sisa.push([g, mentah[g] - seg[g]]);
    });
    sisa.sort(function (a, b) { return b[1] - a[1]; });
    for (let i = 0; terpakai < total && i < sisa.length; i++) { seg[sisa[i][0]]++; terpakai++; }
    return { seg: seg, total: total, bonus: totalBonus, efekPanas: Math.round(efekPanas), puas: eff };
  };

  E.perkiraanPermintaan = function (s, peng) {
    peng = peng || E.hitungPengunjung(s);
    const res = {};
    E.menuAktif(s).forEach(function (i) {
      const m = D.MENU[i];
      let h = 0;
      D.URUT_SEGMEN.forEach(function (g) { h += peng.seg[g] * m.laju[g]; });
      h *= D.HARGA[E.hargaLevel(s, i)].permintaan;
      if (s.hariMod.permintaan && s.hariMod.permintaan[i]) h *= s.hariMod.permintaan[i];
      res[i] = { harap: h, min: Math.floor(h * 0.85), maks: Math.ceil(h * 1.15) };
    });
    return res;
  };

  E.modalUnit = function (s, item) {
    let m = D.MENU[item].modal;
    if (s.hariMod.modalTambah && s.hariMod.modalTambah[item]) m += s.hariMod.modalTambah[item];
    let f = 1;
    if (relMin(s, 'sapri', 60)) f *= 0.9;
    if (s.flag.sapriMahal) f *= 1.1;
    if (s.hariMod.hargaStok) f *= s.hariMod.hargaStok;
    if (E.tugasAktif(s).indexOf('belanja') >= 0) f *= (1 - 0.1 * kekuatanTugas(s));
    return Math.round(m * f * 100) / 100;
  };

  E.biayaBeliItem = function (s, item, qty) {
    return Math.round((qty === undefined ? s.beli[item] : qty) * E.modalUnit(s, item));
  };

  E.totalBelanja = function (s, ganti) {
    let t = 0;
    E.menuAktif(s).forEach(function (i) {
      const q = (ganti && ganti[i] !== undefined) ? ganti[i] : s.beli[i];
      t += E.biayaBeliItem(s, i, q);
    });
    return t;
  };

  // Uang boleh minus saat belanja pagi (kasbon ke Juragan Sapri), asal kembali positif saat tutup.
  E.batasBelanja = function (s) {
    return s.uang + D.BIAYA.kasbon;
  };

  E.biayaVerif = function (s) {
    if (relMin(s, 'danu', 85) && !s.verifGratisDipakai) return 0;
    let c = D.BIAYA.verifikasi;
    if (relMin(s, 'danu', 60)) c -= 5;
    if (punya(s, 'papaninfo')) c -= 5;
    return Math.max(0, c);
  };

  E.biayaInvest = function (s) {
    return relMin(s, 'sapri', 60) ? D.BIAYA.investigasiMurah : D.BIAYA.investigasi;
  };

  E.hargaUpgrade = function (s, id) {
    const u = UPG[id];
    const rep = s.faksi[D.KATEGORI_UPGRADE[u.kategori].faksiHarga];
    let f = 1;
    if (rep >= 70) f = 0.85;
    else if (rep >= 60) f = 0.9;
    else if (rep <= 30) f = 1.2;
    else if (rep <= 40) f = 1.1;
    return Math.round((u.harga * f) / 5) * 5;
  };

  E.cekUpgrade = function (s, id) {
    const u = UPG[id];
    if (!u) return { ok: false, alasan: 'Upgrade tidak dikenal.' };
    if (punya(s, id)) return { ok: false, alasan: 'Sudah dibeli.' };
    if (u.syaratPengaruh && s.pengaruh < u.syaratPengaruh) return { ok: false, alasan: 'Butuh pengaruh ' + u.syaratPengaruh + '.' };
    if (s.fase !== 'malam') return { ok: false, alasan: 'Toko upgrade buka di malam hari.' };
    if (s.upgradeMalam >= D.UPGRADE_PER_MALAM) return { ok: false, alasan: 'Jatah dua upgrade malam ini habis.' };
    if (s.uang < E.hargaUpgrade(s, id)) return { ok: false, alasan: 'Uang tidak cukup.' };
    return { ok: true, alasan: '' };
  };

  E.tagihanPagi = function (s) {
    const t = { operasional: D.BIAYA.operasional, gaji: 0, bonus: 0 };
    if (s.rina.status === 'aktif') t.gaji = s.flag.gajiNaik ? D.BIAYA.gajiNaik : D.BIAYA.gaji;
    if (punya(s, 'bonus') && s.rina.status === 'aktif') t.bonus = D.BIAYA.bonusKaryawan;
    t.total = t.operasional + t.gaji + t.bonus;
    return t;
  };

  E.statusRel = function (v) { return v >= 75 ? 'tinggi' : (v >= 40 ? 'sedang' : 'rendah'); };

  /* ---------- Kartu gosip ---------- */

  function memKartu(s, c) {
    const m = s.kartuMem[c.id];
    if (!m) return;
    m.sebaran = c.sebaran;
    m.verif = c.verif;
    m.invest = c.invest;
    m.pet = c.pet.slice();
    m.petunjukWarga = c.petunjukWarga;
  }

  function buatInstans(s, id) {
    const k = KARTU[id];
    const m = s.kartuMem[id];
    const c = { id: id, sebaran: k.sebaran, ditangani: null, saluran: null, verif: false, invest: false, pet: [false, false], petunjukWarga: null, krisis: false, hasil: '', ulang: false, otomatis: false };
    if (m) {
      c.ulang = true;
      c.sebaran = clamp(Math.max(k.sebaran, m.sebaran - 10), 0, 95);
      c.verif = !!m.verif;
      c.invest = !!m.invest;
      c.pet = (m.pet || [false, false]).slice();
      c.petunjukWarga = m.petunjukWarga || null;
      m.n += 1;
    } else {
      s.kartuMem[id] = { n: 1, tuntas: false, sebaran: k.sebaran, verif: false, invest: false, pet: [false, false], petunjukWarga: null };
    }
    return c;
  }

  function tarikKartu(s) {
    let pilih = [];
    if (s.hari === 1) {
      pilih = D.KARTU_HARI_1.slice();
    } else {
      const kemarin = s.kemarin || [];
      const baru = D.KARTU.filter(function (k) {
        return !s.kartuMem[k.id] && (!k.minHari || s.hari >= k.minHari) && (!k.eksklusif || s.flag.eksklusif);
      });
      const eks = shuffle(s, baru.filter(function (k) { return k.eksklusif; }));
      const biasa = shuffle(s, baru.filter(function (k) { return !k.eksklusif; }));
      const ulang = shuffle(s, D.KARTU.filter(function (k) {
        const m = s.kartuMem[k.id];
        return m && !m.tuntas && kemarin.indexOf(k.id) < 0;
      }));
      const ulangKemarin = shuffle(s, D.KARTU.filter(function (k) {
        const m = s.kartuMem[k.id];
        return m && !m.tuntas && kemarin.indexOf(k.id) >= 0;
      }));
      if (eks.length) pilih.push(eks[0].id);
      const targetBaru = Math.min(biasa.length, 3 + (rnd(s) < 0.5 ? 1 : 0));
      for (let i = 0; i < targetBaru && pilih.length < 5; i++) pilih.push(biasa[i].id);
      const tambah = function (daftar) {
        for (let i = 0; i < daftar.length && pilih.length < 5; i++) {
          if (pilih.indexOf(daftar[i].id) < 0) pilih.push(daftar[i].id);
        }
      };
      tambah(ulang);
      tambah(biasa);
      tambah(eks);
      tambah(ulangKemarin);
    }
    s.papan = shuffle(s, pilih).map(function (id) { return buatInstans(s, id); });
  }

  function beriPetunjukStatus(s, dari) {
    const calon = s.papan.filter(function (c) { return !c.verif && !c.petunjukWarga && !c.ditangani; });
    if (!calon.length) return null;
    const c = pick(s, calon);
    const k = KARTU[c.id];
    let st = k.status;
    if (rnd(s) >= 0.8) st = pick(s, D.STATUS_MELESET[k.status]);
    c.petunjukWarga = { status: st, dari: dari };
    memKartu(s, c);
    return c;
  }

  function beriPetunjukRadio(s) {
    const calon = s.papan.filter(function (c) { return !c.pet[0] && !c.ditangani; });
    if (!calon.length) return null;
    const c = pick(s, calon);
    c.pet[0] = true;
    memKartu(s, c);
    return c;
  }

  /* ---------- Hari dan fase ---------- */

  function mulaiHari(s) {
    s.fase = 'pagi';
    s.hariMod = {};
    s.eventPagi = null;
    s.eventMalam = [];
    s.krisisHariIni = [];
    s.upgradeMalam = 0;
    s.verifGratisDipakai = false;
    s.verifHariIni = 0;
    s.subuh = false;
    s.beli = nolMenu();
    s.belanjaHari = 0;
    s.ringkasan = null;
    s.endingTertunda = null;
    s.kabarPagi = [];
    s.snap = snapshot(s);

    if (s.flag.sapriMahal && s.rel.sapri >= 40) {
      delete s.flag.sapriMahal;
      s.kabarPagi.push({ ikon: '🧔', teks: 'Juragan Sapri mengembalikan harga stok ke normal karena hubungan kalian membaik.' });
    }

    // Tagihan pagi
    const t = E.tagihanPagi(s);
    s.tagihan = t;
    s.uang -= t.total;
    catat(s, 'Hari ' + s.hari + ' dimulai. Tagihan pagi ' + t.total + ' dibayar.', 'info');

    // Kondisi Mbak Rina
    s.rina.kondisi = '';
    if (s.rina.status === 'aktif') {
      if (s.flag.rinaLiburBesok) {
        delete s.flag.rinaLiburBesok;
        s.rina.kondisi = 'libur';
        s.kabarPagi.push({ ikon: '🏖️', teks: 'Mbak Rina libur hari ini sesuai janjimu semalam.' });
      } else if (s.rina.moral < 30) {
        const pm = 0.25 + (30 - s.rina.moral) / 60;
        const r = rnd(s);
        if (r < pm) {
          s.rina.kondisi = 'mogok';
          s.kabarPagi.push({ ikon: '😠', teks: 'Mbak Rina mogok kerja hari ini. Moralnya terlalu rendah.' });
          catat(s, 'Mbak Rina mogok kerja karena moralnya rendah.', 'buruk');
        } else if (r < pm + 0.25) {
          s.rina.kondisi = 'pulang';
          s.kabarPagi.push({ ikon: '🥱', teks: 'Mbak Rina bilang akan pulang lebih awal. Efek tugasnya hanya setengah.' });
        }
      }
      // Pastikan jumlah tugas sesuai batas.
      const mt = E.maksTugas(s);
      s.rina.tugas = s.rina.tugas.filter(function (x, i, a) { return D.TUGAS[x] && a.indexOf(x) === i; }).slice(0, mt);
      if (!s.rina.tugas.length) s.rina.tugas = ['melayani'];
    }

    // Aksi
    s.aksiMaks = D.AWAL.aksi + ((relMin(s, 'har', 85) && s.hari % 3 === 0) ? 1 : 0);
    s.aksi = s.aksiMaks;
    if (s.aksiMaks > D.AWAL.aksi) s.kabarPagi.push({ ikon: '🛵', teks: 'Pak Har keliling kampung untukmu. Aksi hari ini +1.' });

    // Kartu gosip untuk siang nanti
    tarikKartu(s);

    // Petunjuk pagi
    if (relMin(s, 'har', 60)) {
      const c = beriPetunjukStatus(s, 'har');
      if (c) s.kabarPagi.push({ ikon: '🛵', teks: 'Pak Har membawa kabar soal "' + KARTU[c.id].judul + '": kemungkinan ' + D.STATUS[c.petunjukWarga.status].nama + '.' });
    }
    if (punya(s, 'radio')) {
      const c = beriPetunjukRadio(s);
      if (c) s.kabarPagi.push({ ikon: '📻', teks: 'Radio Kampung menyiarkan petunjuk soal "' + KARTU[c.id].judul + '".' });
    }

    // Event pagi
    if (s.hari > 1 && rnd(s) < 0.6) {
      const calon = D.EVENT.filter(function (e) { return e.waktu === 'pagi' && eventBoleh(s, e); });
      if (calon.length) {
        const e = pickBobot(s, calon);
        s.eventPagi = { id: e.id, dipilih: null, hasil: '' };
        tandaiEvent(s, e.id);
      }
    }
  }

  function eventBoleh(s, e) {
    const r = s.eventRiwayat[e.id];
    if (r && r.n >= (e.maks || 2)) return false;
    if (r && s.hari - r.terakhir < 3) return false;
    if (e.syarat && !e.syarat(s)) return false;
    return true;
  }
  function tandaiEvent(s, id) {
    const r = s.eventRiwayat[id] || { n: 0, terakhir: 0 };
    r.n += 1;
    r.terakhir = s.hari;
    s.eventRiwayat[id] = r;
  }

  function gabungHariMod(s, h) {
    if (!h) return;
    const m = s.hariMod;
    if (h.multPengunjung) m.multPengunjung = (m.multPengunjung || 1) * h.multPengunjung;
    if (h.hargaStok) m.hargaStok = (m.hargaStok || 1) * h.hargaStok;
    ['seg', 'puasHari', 'modalTambah'].forEach(function (k) {
      if (h[k]) { m[k] = m[k] || {}; Object.keys(h[k]).forEach(function (x) { m[k][x] = (m[k][x] || 0) + h[k][x]; }); }
    });
    if (h.permintaan) { m.permintaan = m.permintaan || {}; Object.keys(h.permintaan).forEach(function (x) { m.permintaan[x] = (m.permintaan[x] || 1) * h.permintaan[x]; }); }
    if (h.hargaPaksa) { m.hargaPaksa = Object.assign(m.hargaPaksa || {}, h.hargaPaksa); }
    if (h.batasBeli) {
      m.batasBeli = Object.assign(m.batasBeli || {}, h.batasBeli);
      Object.keys(h.batasBeli).forEach(function (x) { s.beli[x] = Math.min(s.beli[x], h.batasBeli[x]); });
    }
    if (h.rinaLibur) m.rinaLibur = true;
    if (h.susutKopi) s.stok.kopi = Math.floor(s.stok.kopi * (1 - h.susutKopi));
    if (h.aksi) {
      s.aksi = Math.max(0, s.aksi + h.aksi);
      s.aksiMaks = Math.max(0, s.aksiMaks + h.aksi);
    }
  }

  function biayaPilihan(p) { return (p.d && p.d.uang < 0) ? -p.d.uang : 0; }

  E.pilihanBisa = function (s, p) {
    const b = biayaPilihan(p);
    if (b && s.uang < b) return { ok: false, alasan: 'Uang tidak cukup.' };
    return { ok: true, alasan: '' };
  };

  function terapkanKhusus(s, khusus) {
    if (!khusus) return '';
    switch (khusus) {
      case 'rinaKembali':
        s.rina.status = 'aktif';
        s.rina.moral = 50;
        s.rina.tugas = ['melayani'];
        return 'Mbak Rina kembali bekerja.';
      case 'rinaLiburBesok': s.flag.rinaLiburBesok = true; return 'Besok Mbak Rina libur.';
      case 'gajiNaik': s.flag.gajiNaik = true; return 'Gaji Mbak Rina naik menjadi 20 per hari.';
      case 'sapriMahal': s.flag.sapriMahal = true; return 'Harga stok naik 10% untuk sementara.';
      case 'bukaEksklusif': s.flag.eksklusif = true; return 'Kartu gosip eksklusif terbuka.';
      case 'musyawarahBesarPakai': s.flag.musyawarahBesarDipakai = true; return 'Musyawarah besar digelar.';
      case 'musyawarahBesarSimpan': s.flag.musyawarahBesarSiap = true; return 'Musyawarah Besar bisa digelar di malam lain.';
      case 'bukaAren': s.flag.aren = true; return 'Menu baru: Es Kopi Aren.';
      default: return '';
    }
  }

  function efekKomunitas(s, e, out) {
    if (e && e.komunitas && punya(s, 'spanduk')) {
      out.push.apply(out, terapkan(s, { pengaruh: 1 }));
      catat(s, 'Spanduk Kampung ikut terpampang di acara warga. Pengaruh +1.', 'baik');
    }
  }

  E.pilihEventPagi = function (s, idx) {
    if (s.fase !== 'pagi' || !s.eventPagi || s.eventPagi.dipilih !== null) return gagal('Tidak ada event yang perlu dipilih.');
    const e = EV[s.eventPagi.id];
    const p = e.pilihan[idx];
    if (!p) return gagal('Pilihan tidak dikenal.');
    const cek = E.pilihanBisa(s, p);
    if (!cek.ok) return gagal(cek.alasan);
    const out = terapkan(s, p.d);
    gabungHariMod(s, p.hari);
    efekKomunitas(s, e, out);
    s.eventPagi.dipilih = idx;
    s.eventPagi.hasil = p.label;
    catat(s, e.nama + ': ' + p.label + '.', 'event');
    cekGagalSegera(s);
    return hasil(true, e.nama, p.label, out);
  };

  E.eventPagiBeres = function (s) { return !s.eventPagi || s.eventPagi.dipilih !== null; };

  E.aturBeli = function (s, item, qty) {
    if (s.fase !== 'pagi') return gagal('Stok hanya bisa dibeli di pagi hari.');
    if (E.menuAktif(s).indexOf(item) < 0) return gagal('Menu belum tersedia.');
    qty = Math.max(0, Math.min(99, Math.floor(qty)));
    if (s.hariMod.batasBeli && s.hariMod.batasBeli[item] !== undefined && qty > s.hariMod.batasBeli[item]) {
      qty = s.hariMod.batasBeli[item];
    }
    const ganti = {}; ganti[item] = qty;
    const baru = E.totalBelanja(s, ganti);
    if (qty > s.beli[item] && baru > E.batasBelanja(s)) return gagal('Batas belanja tercapai. Kasbon Juragan Sapri paling banyak ' + D.BIAYA.kasbon + '.');
    s.beli[item] = qty;
    return hasil(true, '', '', []);
  };

  E.isiOtomatis = function (s, item) {
    if (s.fase !== 'pagi') return gagal('Stok hanya bisa dibeli di pagi hari.');
    const per = E.perkiraanPermintaan(s);
    const daftar = item ? [item] : E.menuAktif(s);
    daftar.forEach(function (i) {
      let target = Math.max(0, Math.ceil(per[i].harap * 1.1) - s.stok[i]);
      if (s.hariMod.batasBeli && s.hariMod.batasBeli[i] !== undefined) target = Math.min(target, s.hariMod.batasBeli[i]);
      const ganti = {}; ganti[i] = target;
      while (target > 0 && E.totalBelanja(s, ganti) > E.batasBelanja(s)) { target -= 1; ganti[i] = target; }
      if (target < s.beli[i] || E.totalBelanja(s, ganti) <= E.batasBelanja(s)) s.beli[i] = target;
    });
    return hasil(true, '', '', []);
  };

  E.aturHarga = function (s, item, lv) {
    if (s.fase !== 'pagi') return gagal('Harga hanya bisa diatur di pagi hari.');
    if (!D.HARGA[lv] || E.menuAktif(s).indexOf(item) < 0) return gagal('Pilihan tidak dikenal.');
    s.harga[item] = lv;
    return hasil(true, '', '', []);
  };

  E.aturTugas = function (s, slot, tugas) {
    if (s.fase !== 'pagi') return gagal('Tugas hanya bisa diatur di pagi hari.');
    if (s.rina.status !== 'aktif') return gagal('Mbak Rina sedang tidak bekerja di warung.');
    if (!D.TUGAS[tugas]) return gagal('Tugas tidak dikenal.');
    const mt = E.maksTugas(s);
    if (slot < 0 || slot >= mt) return gagal('Slot tugas belum terbuka.');
    const t = s.rina.tugas.slice(0, mt);
    const lain = t.indexOf(tugas);
    if (lain >= 0 && lain !== slot) {
      t[lain] = t[slot];
    }
    t[slot] = tugas;
    s.rina.tugas = t.filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    return hasil(true, '', '', []);
  };

  E.aturSubuh = function (s, nyala) {
    if (s.fase !== 'pagi') return gagal('Hanya bisa diatur di pagi hari.');
    s.subuh = !!nyala;
    return hasil(true, '', '', []);
  };

  E.bukaWarung = function (s) {
    if (s.fase !== 'pagi') return gagal('Warung sudah buka.');
    if (!E.eventPagiBeres(s)) return gagal('Tanggapi dulu kejadian pagi ini.');
    const out = [];
    const biaya = E.totalBelanja(s);
    if (biaya > E.batasBelanja(s) && biaya > 0) return gagal('Belanja melebihi batas kasbon. Kurangi stok dulu.');
    const ongkos = biaya + (s.subuh ? D.BIAYA.subuh : 0);
    if (ongkos) out.push.apply(out, terapkan(s, { uang: -ongkos }));
    E.menuAktif(s).forEach(function (i) { s.stok[i] += s.beli[i]; });
    s.belanjaHari = biaya;
    if (biaya > 0) catat(s, 'Belanja stok seharga ' + biaya + '.', 'info');
    if (biaya >= 50) {
      out.push.apply(out, terapkan(s, { rel: { sapri: 1 } }));
    }
    if (s.subuh) {
      out.push.apply(out, terapkan(s, { moral: -2, rel: { har: 1 } }));
      catat(s, 'Warung buka subuh. Pak Har jadi pelanggan pertama.', 'info');
    }
    if (E.tugasAktif(s).indexOf('mendengar') >= 0) {
      const c = beriPetunjukStatus(s, 'rina');
      if (c) catat(s, 'Mbak Rina mendengar kabar soal "' + KARTU[c.id].judul + '".', 'info');
    }
    s.fase = 'siang';
    catat(s, 'Warung buka. Lima kabar sudah menunggu di papan gosip.', 'info');
    return hasil(true, 'Warung buka', '', out);
  };

  /* ---------- Aksi siang ---------- */

  function cekKartu(s, i, butuhAksi) {
    if (s.fase !== 'siang') return 'Aksi gosip hanya bisa dilakukan di siang hari.';
    const c = s.papan[i];
    if (!c) return 'Kartu tidak ditemukan.';
    if (c.ditangani) return 'Kartu ini sudah ditangani.';
    if (butuhAksi && s.aksi < 1) return 'Aksi hari ini sudah habis.';
    return '';
  }

  E.aksiVerifikasi = function (s, i) {
    const err = cekKartu(s, i, true);
    if (err) return gagal(err);
    const c = s.papan[i];
    if (c.verif) return gagal('Kartu ini sudah diverifikasi.');
    const biaya = E.biayaVerif(s);
    if (s.uang < biaya) return gagal('Uang tidak cukup untuk verifikasi.');
    const k = KARTU[c.id];
    const gratis = biaya === 0 && relMin(s, 'danu', 85) && !s.verifGratisDipakai;
    s.aksi -= 1;
    if (gratis) s.verifGratisDipakai = true;
    const d = { rel: { danu: 1 }, faksi: { muda: 1 } };
    if (biaya) d.uang = -biaya;
    if (s.verifHariIni < 3) d.puas = { muda: 2 };
    s.verifHariIni += 1;
    c.verif = true;
    c.pet[0] = true;
    if (punya(s, 'arsip')) c.pet[1] = true;
    let teks = 'Hasilnya: ' + D.STATUS[k.status].nama + '.';
    if (k.status === 'salah') {
      c.sebaran = Math.max(0, c.sebaran - 30);
      teks += ' Kabar bahwa gosip ini salah ikut beredar. Penyebaran -30.';
    }
    const out = terapkan(s, d);
    s.statistik.diverifikasi += 1;
    memKartu(s, c);
    catat(s, 'Verifikasi "' + k.judul + '": ' + D.STATUS[k.status].nama + '.' + (gratis ? ' Gratis berkat Mas Danu.' : ''), 'info');
    return hasil(true, 'Verifikasi', teks, out);
  };

  E.aksiInvestigasi = function (s, i) {
    const err = cekKartu(s, i, true);
    if (err) return gagal(err);
    const c = s.papan[i];
    if (c.invest) return gagal('Kartu ini sudah diinvestigasi.');
    const biaya = E.biayaInvest(s);
    if (s.uang < biaya) return gagal('Uang tidak cukup untuk investigasi.');
    const k = KARTU[c.id];
    s.aksi -= 1;
    c.invest = true;
    c.pet[1] = true;
    const out = terapkan(s, { uang: -biaya, pengaruh: 1 });
    s.statistik.diinvestigasi += 1;
    memKartu(s, c);
    catat(s, 'Investigasi "' + k.judul + '": faksi paling terdampak ' + D.FAKSI[k.faksi].nama + '.', 'info');
    return hasil(true, 'Investigasi', 'Faksi paling terdampak: ' + D.FAKSI[k.faksi].nama + '.', out);
  };

  function picuKrisis(s, c, olehPemain) {
    if (c.krisis) return [];
    const k = KARTU[c.id];
    c.krisis = true;
    c.sebaran = 100;
    const d = { panas: 10 + 5 * k.intensitas, pelanggan: 1 };
    if (k.status === 'salah' || k.status === 'tidakjelas') d.kepercayaan = olehPemain ? -4 : -2;
    const out = terapkan(s, d);
    s.statistik.krisis += 1;
    s.kartuMem[c.id].tuntas = true;
    s.krisisHariIni.push(c.id);
    memKartu(s, c);
    catat(s, 'KRISIS: gosip "' + k.judul + '" menyebar ke seluruh kampung!', 'krisis');
    return out;
  }

  // Efek gabungan untuk tiap tindakan, dipakai engine dan pratinjau UI.
  E.efekSebarkan = function (s, c, saluran) {
    const k = KARTU[c.id];
    const ch = D.SALURAN[saluran];
    const admin = saluran === 'wa' && punya(s, 'admin');
    const d = {};
    gabung(d, { panas: ch.panas - (admin ? 3 : 0), pelanggan: ch.pelanggan, pengaruh: ch.pengaruh + (admin ? 1 : 0) });
    if (ch.lama) gabung(d, { faksi: { lama: ch.lama } });
    gabung(d, D.STATUS[k.status].sebar);
    if (k.tokoh) gabung(d, { rel: makeObj(k.tokoh, -5) });
    if (D.TOKOH[k.sumber] && k.sumber !== k.tokoh) gabung(d, { rel: makeObj(k.sumber, 2) });
    if (k.status === 'salah') gabung(d, { faksi: makeObj(k.faksi, -8), puas: { muda: -3 }, rel: { danu: -2 } });
    if (k.status === 'tidakjelas') gabung(d, { puas: { muda: -3 }, rel: { danu: -2 } });
    if (c.verif && k.status === 'benar') gabung(d, { faksi: makeObj(k.faksi, 4) });
    gabung(d, k.efek.sebarkan.d);
    const naik = ch.sebaran + (k.intensitas - 1) * 5 - (admin ? 5 : 0);
    return { d: d, sebaran: naik };
  };

  E.efekRedam = function (s, c) {
    const k = KARTU[c.id];
    const d = { pelangganHari: -1 };
    let pn = relMin(s, 'rt', 60) ? -12 : -8;
    if (punya(s, 'mejaarisan')) pn -= 4;
    d.panas = pn;
    if (k.tokoh) gabung(d, { rel: makeObj(k.tokoh, 5) });
    if (D.TOKOH[k.sumber] && k.sumber !== k.tokoh) gabung(d, { rel: makeObj(k.sumber, -1) });
    if (k.status === 'benar') gabung(d, { faksi: makeObj(k.faksi, -3) });
    if (c.verif) {
      if (k.status === 'salah' || k.status === 'tidakjelas') gabung(d, { faksi: makeObj(k.faksi, 4), kepercayaan: 2 });
      else if (k.status === 'setengah') gabung(d, { faksi: makeObj(k.faksi, 2), kepercayaan: 1 });
    }
    gabung(d, k.efek.redam.d);
    return { d: d, sebaran: -(30 - (k.intensitas - 1) * 5) };
  };

  E.efekAbaikan = function (s, c) {
    const k = KARTU[c.id];
    const d = { panas: 3 };
    gabung(d, k.efek.abaikan.d);
    return { d: d, sebaran: 10 + (k.intensitas - 1) * 5 };
  };

  function makeObj(k, v) { const o = {}; o[k] = v; return o; }

  E.aksiSebarkan = function (s, i, saluran) {
    const err = cekKartu(s, i, true);
    if (err) return gagal(err);
    if (!D.SALURAN[saluran]) return gagal('Saluran tidak dikenal.');
    const c = s.papan[i];
    const k = KARTU[c.id];
    const ef = E.efekSebarkan(s, c, saluran);
    s.aksi -= 1;
    const out = terapkan(s, ef.d);
    c.sebaran = clamp(c.sebaran + ef.sebaran, 0, 100);
    c.ditangani = 'sebarkan';
    c.saluran = saluran;
    c.hasil = k.efek.sebarkan.teks;
    s.statistik.disebar += 1;
    if (k.status === 'salah') s.statistik.salahDisebar += 1;
    if (c.verif) s.kartuMem[c.id].tuntas = true;
    let teks = k.efek.sebarkan.teks;
    if (c.sebaran >= 100) { out.push.apply(out, picuKrisis(s, c, true)); teks += ' Gosip ini meledak jadi krisis!'; }
    memKartu(s, c);
    catat(s, 'Menyebarkan "' + k.judul + '" lewat ' + D.SALURAN[saluran].nama + '.', 'info');
    cekGagalSegera(s);
    return hasil(true, 'Disebarkan lewat ' + D.SALURAN[saluran].nama, teks, out, { status: k.status });
  };

  E.aksiRedam = function (s, i) {
    const err = cekKartu(s, i, true);
    if (err) return gagal(err);
    const c = s.papan[i];
    const k = KARTU[c.id];
    const ef = E.efekRedam(s, c);
    s.aksi -= 1;
    const out = terapkan(s, ef.d);
    c.sebaran = clamp(c.sebaran + ef.sebaran, 0, 100);
    c.ditangani = 'redam';
    c.hasil = k.efek.redam.teks;
    s.statistik.diredam += 1;
    if (c.verif) s.kartuMem[c.id].tuntas = true;
    memKartu(s, c);
    catat(s, 'Meredam "' + k.judul + '".', 'info');
    cekGagalSegera(s);
    return hasil(true, 'Diredam', k.efek.redam.teks, out);
  };

  function abaikanKartu(s, c, otomatis) {
    const k = KARTU[c.id];
    const ef = E.efekAbaikan(s, c);
    const out = terapkan(s, ef.d);
    c.sebaran = clamp(c.sebaran + ef.sebaran, 0, 100);
    c.ditangani = 'abaikan';
    c.otomatis = !!otomatis;
    c.hasil = k.efek.abaikan.teks;
    s.statistik.diabaikan += 1;
    let krisis = false;
    if (c.sebaran >= 100) { out.push.apply(out, picuKrisis(s, c, false)); krisis = true; }
    memKartu(s, c);
    return { out: out, krisis: krisis };
  }

  E.aksiAbaikan = function (s, i) {
    const err = cekKartu(s, i, false);
    if (err) return gagal(err);
    const c = s.papan[i];
    const k = KARTU[c.id];
    const r = abaikanKartu(s, c, false);
    catat(s, 'Mengabaikan "' + k.judul + '".', 'info');
    cekGagalSegera(s);
    return hasil(true, 'Diabaikan', k.efek.abaikan.teks + (r.krisis ? ' Gosip ini meledak jadi krisis!' : ''), r.out);
  };

  E.musyawarahTersedia = function (s) {
    return punya(s, 'ruangmusyawarah') && !s.flag.musyawarahUpgradeDipakai;
  };

  E.aksiMusyawarah = function (s) {
    if (s.fase !== 'siang') return gagal('Musyawarah hanya bisa digelar di siang hari.');
    if (!E.musyawarahTersedia(s)) return gagal('Musyawarah tidak tersedia.');
    if (s.aksi < 1) return gagal('Aksi hari ini sudah habis.');
    s.aksi -= 1;
    s.flag.musyawarahUpgradeDipakai = true;
    const out = terapkan(s, { panas: -20, faksi: { lama: 2 } });
    efekKomunitas(s, { komunitas: true }, out);
    catat(s, 'Musyawarah warga di Ruang Musyawarah meredakan ketegangan kampung.', 'baik');
    return hasil(true, 'Musyawarah', 'Warga duduk bersama dan saling mendengar. Panas kampung turun.', out);
  };

  /* ---------- Sore: hitung hari ---------- */

  E.tutupWarung = function (s) {
    if (s.fase !== 'siang') return gagal('Warung belum buka.');
    const R = { hari: s.hari, gosipSendiri: [], krisis: [], penjualan: [], pendapatan: 0, belanja: s.belanjaHari, tagihan: s.tagihan, catatan: [], pengunjung: null, perubahan: [] };

    // 1. Kartu yang tidak ditangani menyebar sendiri.
    s.papan.forEach(function (c) {
      if (!c.ditangani) {
        const r = abaikanKartu(s, c, true);
        R.gosipSendiri.push({ judul: KARTU[c.id].judul, teks: KARTU[c.id].efek.abaikan.teks, krisis: r.krisis, perubahan: r.out });
        catat(s, 'Gosip "' + KARTU[c.id].judul + '" menyebar sendiri.', 'buruk');
      }
    });
    s.krisisHariIni.forEach(function (id) { R.krisis.push(KARTU[id].judul); });

    // 2. Penjualan.
    const peng = E.hitungPengunjung(s);
    R.pengunjung = peng;
    s.pelanggan = peng.total;
    const per = E.perkiraanPermintaan(s, peng);
    const tugas = E.tugasAktif(s);
    E.menuAktif(s).forEach(function (i) {
      const m = D.MENU[i];
      const permintaan = Math.max(0, Math.round(per[i].harap * (0.85 + rnd(s) * 0.3)));
      const stokAwal = s.stok[i];
      const terjual = Math.min(stokAwal, permintaan);
      const harga = E.hargaJual(s, i);
      const pend = terjual * harga;
      s.stok[i] -= terjual;
      let terbuang = 0;
      if (!m.awet) { terbuang = s.stok[i]; s.stok[i] = 0; }
      const kurang = permintaan - terjual;
      R.penjualan.push({ item: i, stokAwal: stokAwal, permintaan: permintaan, terjual: terjual, harga: harga, pendapatan: pend, kurang: kurang, terbuang: terbuang, sisa: s.stok[i] });
      R.pendapatan += pend;
      if (kurang > 0 && permintaan > 0) {
        const rasio = kurang / permintaan;
        const pen = Math.round(1 + 5 * rasio);
        const d = { puas: {} };
        m.suka.forEach(function (g) { d.puas[g] = -pen; });
        if (i === 'kopi') d.puas.pekerja = (d.puas.pekerja || 0) - 1;
        terapkan(s, d);
        R.catatan.push(m.nama + ' habis, ' + kurang + ' pembeli kecewa.');
        if (rasio > 0.3) s.basis = clamp(s.basis - 0.5, 1, 200);
      }
    });
    s.uang += R.pendapatan;
    s.statistik.pendapatan += R.pendapatan;
    catat(s, 'Penjualan hari ini: ' + R.pendapatan + ' dari ' + peng.total + ' pelanggan.', 'baik');

    // 3. Kepuasan bergeser.
    const dp = { keluarga: 0, muda: 0, pekerja: 0 };
    if (s.panas >= 70) dp.keluarga -= 4; else if (s.panas >= 50) dp.keluarga -= 2; else if (s.panas <= 25) dp.keluarga += 1;
    if (s.panas >= 70) dp.pekerja -= 2;
    if (s.panas >= 45 && s.panas <= 75) dp.muda += 1; else if (s.panas > 85) dp.muda -= 2;
    if (tugas.indexOf('melayani') >= 0) dp.pekerja += 2;
    if (!E.rinaBertugas(s)) dp.pekerja -= 3;
    if (s.subuh) dp.pekerja += 1;
    terapkan(s, { puas: dp });
    D.URUT_SEGMEN.forEach(function (g) { s.puas[g] = clamp(s.puas[g] + (50 - s.puas[g]) * 0.15, 0, 100); s.puas[g] = Math.round(s.puas[g] * 10) / 10; });

    // 4. Mbak Rina.
    if (s.rina.status === 'aktif') {
      let dm = 0;
      if (s.rina.kondisi === 'mogok') dm += 5;
      else if (s.rina.kondisi === 'libur') dm += 15;
      else if (!s.hariMod.rinaLibur) {
        tugas.forEach(function (t) { dm += D.TUGAS[t].moral * (D.TUGAS[t].moral < 0 ? kekuatanTugas(s) : 1); });
      }
      if (punya(s, 'bonus')) dm += 3;
      const dr = {};
      if (tugas.indexOf('istirahat') >= 0) dr.rina = 2;
      terapkan(s, { moral: Math.round(dm), rel: dr });
      if (s.rina.moral >= 70) terapkan(s, { rel: { rina: 1 } });
      else if (s.rina.moral < 30) terapkan(s, { rel: { rina: -1 } });
      if (s.rina.moral <= 0) {
        s.rina.status = 'keluar';
        s.rina.hariKeluar = s.hari;
        s.rina.kondisi = '';
        R.catatan.push('Mbak Rina berhenti bekerja. Moralnya habis.');
        catat(s, 'Mbak Rina berhenti bekerja. Moralnya habis.', 'krisis');
      }
    }

    // 5. Hubungan pasif.
    const eff = E.puasEfektif(s);
    const relPasif = {};
    if (eff.keluarga.nilai >= 65) relPasif.lastri = 1;
    if (s.panas < 30) relPasif.rt = 1; else if (s.panas >= 70) relPasif.rt = -1;
    terapkan(s, { rel: relPasif });

    // 6. Pelanggan tetap bergeser mengikuti kepuasan dan kepercayaan.
    let rata = 0;
    D.URUT_SEGMEN.forEach(function (g) { rata += eff[g].nilai; });
    rata /= 3;
    const target = 10 + (rata - 50) / 4 + (s.kepercayaan - 50) / 10 + Math.max(0, s.panas - 40) / 4;
    s.basis = clamp(Math.round((s.basis + (target - s.basis) * 0.2) * 10) / 10, 1, 200);

    // 7. Panas mereda sedikit kalau tidak ada krisis.
    if (!s.krisisHariIni.length) terapkan(s, { panas: -3 });

    // 8. Ringkasan perubahan.
    const a = s.snap;
    const P = [];
    const tambahP = function (label, dari, ke, ikon) { if (Math.round(dari) !== Math.round(ke)) P.push({ label: label, dari: Math.round(dari), ke: Math.round(ke), ikon: ikon || '' }); };
    tambahP('Uang', a.uang, s.uang, '💰');
    tambahP('Pelanggan', a.pelanggan, s.pelanggan, '👥');
    tambahP('Kepercayaan', a.kepercayaan, s.kepercayaan, '🤝');
    tambahP('Panas kampung', a.panas, s.panas, '🔥');
    tambahP('Pengaruh', a.pengaruh, s.pengaruh, '⭐');
    if (s.rina.status === 'aktif' || a.moral !== s.rina.moral) tambahP('Moral Mbak Rina', a.moral, s.rina.moral, '👩‍🍳');
    D.URUT_FAKSI.forEach(function (f) { tambahP('Reputasi ' + D.FAKSI[f].nama, a.faksi[f], s.faksi[f], D.FAKSI[f].ikon); });
    D.URUT_TOKOH.forEach(function (t) { tambahP('Hubungan ' + D.TOKOH[t].nama, a.rel[t], s.rel[t], D.TOKOH[t].ikon); });
    D.URUT_SEGMEN.forEach(function (g) { tambahP('Suasana hati ' + D.SEGMEN[g].nama, a.puas[g], s.puas[g], D.SEGMEN[g].ikon); });
    R.perubahan = P;
    s.ringkasan = R;

    // 9. Cek akhir.
    const g = cekGagal(s, true);
    if (g) s.endingTertunda = g;
    else if (s.hari >= D.HARI_MAKS) s.endingTertunda = E.tentukanEnding(s);
    s.fase = 'sore';
    return hasil(true, 'Warung tutup', 'Pendapatan hari ini ' + R.pendapatan + '.', []);
  };

  /* ---------- Malam ---------- */

  E.pilihanKrisis = function (s, idKartu) {
    const k = KARTU[idKartu];
    const pl = [];
    const bonusPapan = punya(s, 'papanwarga') ? 5 : 0;
    const dk = { uang: -20, panas: -8, kepercayaan: k.status === 'benar' ? 1 : 3, faksi: makeObj(k.faksi, 2) };
    if (bonusPapan) gabung(dk, { faksi: { lama: bonusPapan } });
    pl.push({ kunci: 'klarifikasi', label: D.KRISIS.pilihan.klarifikasi.label, d: dk, selesai: true });
    if (relMin(s, 'rt', 60)) {
      const dr = { panas: -12, faksi: { lama: 2 }, rel: { rt: -2 } };
      if (bonusPapan) gabung(dr, { faksi: { lama: bonusPapan } });
      pl.push({ kunci: 'rt', label: D.KRISIS.pilihan.rt.label, d: dr, selesai: true });
    }
    pl.push({ kunci: 'biarkan', label: D.KRISIS.pilihan.biarkan.label, d: { panas: 5, faksi: makeObj(k.faksi, -3) }, selesai: false });
    return pl;
  };

  E.pilihanEventMalam = function (s, ev) {
    if (ev.jenis === 'krisis') return E.pilihanKrisis(s, ev.kartu);
    if (ev.jenis === 'tokoh') return EVT[ev.id].pilihan;
    return EV[ev.id].pilihan;
  };

  E.keMalam = function (s) {
    if (s.fase !== 'sore') return gagal('Belum waktunya malam.');
    if (s.endingTertunda) return gagal('Hari ini adalah akhir cerita.');
    s.fase = 'malam';
    s.upgradeMalam = 0;
    s.eventMalam = [];
    s.krisisHariIni.forEach(function (id) { s.eventMalam.push({ jenis: 'krisis', kartu: id, dipilih: null, hasil: '' }); });
    const calonT = D.EVENT_TOKOH.filter(function (e) {
      if (!e.syarat(s)) return false;
      const f = s.flag['ev_' + e.id];
      if (!e.ulang) return !f;
      return !f || (s.hari - f) >= (e.jeda || 1);
    }).sort(function (a, b) { return b.prioritas - a.prioritas; });
    if (calonT.length) {
      const e = calonT[0];
      s.flag['ev_' + e.id] = s.hari;
      s.eventMalam.push({ jenis: 'tokoh', id: e.id, dipilih: null, hasil: '' });
    }
    if (s.hari >= 2 && rnd(s) < 0.4) {
      const calon = D.EVENT.filter(function (e) { return e.waktu === 'malam' && eventBoleh(s, e); });
      if (calon.length) {
        const e = pickBobot(s, calon);
        tandaiEvent(s, e.id);
        s.eventMalam.push({ jenis: 'event', id: e.id, dipilih: null, hasil: '' });
      }
    }
    catat(s, 'Malam tiba. Lampu kuning warung masih menyala.', 'info');
    return hasil(true, 'Malam', '', []);
  };

  E.pilihEventMalam = function (s, idx, p) {
    if (s.fase !== 'malam') return gagal('Bukan waktunya.');
    const ev = s.eventMalam[idx];
    if (!ev || ev.dipilih !== null) return gagal('Event sudah ditanggapi.');
    const pl = E.pilihanEventMalam(s, ev)[p];
    if (!pl) return gagal('Pilihan tidak dikenal.');
    const cek = E.pilihanBisa(s, pl);
    if (!cek.ok) return gagal(cek.alasan);
    const out = terapkan(s, pl.d);
    let judul = '';
    let teksKhusus = '';
    if (ev.jenis === 'krisis') {
      judul = D.KRISIS.nama;
      if (pl.selesai) catat(s, 'Krisis "' + KARTU[ev.kartu].judul + '" diselesaikan: ' + pl.label + '.', 'baik');
      else catat(s, 'Krisis "' + KARTU[ev.kartu].judul + '" dibiarkan reda sendiri.', 'buruk');
    } else if (ev.jenis === 'tokoh') {
      const e = EVT[ev.id];
      judul = e.nama;
      teksKhusus = terapkanKhusus(s, pl.khusus);
      catat(s, e.nama + ': ' + pl.label + '.' + (teksKhusus ? ' ' + teksKhusus : ''), 'event');
    } else {
      const e = EV[ev.id];
      judul = e.nama;
      efekKomunitas(s, e, out);
      catat(s, e.nama + ': ' + pl.label + '.', 'event');
    }
    ev.dipilih = p;
    ev.hasil = pl.label;
    cekGagalSegera(s);
    return hasil(true, judul, pl.label + (teksKhusus ? '. ' + teksKhusus : ''), out);
  };

  E.malamBeres = function (s) {
    return s.eventMalam.every(function (e) { return e.dipilih !== null; });
  };

  E.beliUpgrade = function (s, id) {
    const c = E.cekUpgrade(s, id);
    if (!c.ok) return gagal(c.alasan);
    const u = UPG[id];
    const harga = E.hargaUpgrade(s, id);
    const out = terapkan(s, { uang: -harga });
    s.upgrade.push(id);
    s.upgradeMalam += 1;
    if (id === 'pelatihan') out.push.apply(out, terapkan(s, { moral: 10 }));
    if (id === 'bonus') out.push.apply(out, terapkan(s, { moral: 20 }));
    catat(s, 'Membeli upgrade ' + u.nama + ' seharga ' + harga + '.', 'baik');
    return hasil(true, u.nama, u.efek, out);
  };

  E.musyawarahBesarTersedia = function (s) {
    return !!s.flag.musyawarahBesarSiap && !s.flag.musyawarahBesarDipakai;
  };

  E.musyawarahBesar = function (s) {
    if (s.fase !== 'malam') return gagal('Musyawarah Besar digelar di malam hari.');
    if (!E.musyawarahBesarTersedia(s)) return gagal('Musyawarah Besar tidak tersedia.');
    s.flag.musyawarahBesarDipakai = true;
    const out = terapkan(s, { panas: -20, faksi: { lama: 3 }, pengaruh: 2 });
    efekKomunitas(s, { komunitas: true }, out);
    catat(s, 'Musyawarah Besar bersama Bu RT digelar di warungmu.', 'baik');
    return hasil(true, 'Musyawarah Besar', 'Seluruh warga datang dan saling bermaafan. Panas kampung turun drastis.', out);
  };

  E.tidur = function (s) {
    if (s.fase !== 'malam') return gagal('Belum waktunya tidur.');
    if (!E.malamBeres(s)) return gagal('Masih ada kejadian malam yang perlu ditanggapi.');
    if (s.hari >= D.HARI_MAKS) return gagal('Ini hari terakhir.');
    s.kemarin = s.papan.map(function (c) { return c.id; });
    s.hari += 1;
    mulaiHari(s);
    return hasil(true, 'Hari ' + s.hari, '', []);
  };

  /* ---------- Ending ---------- */

  function cekGagal(s, akhirHari) {
    if (s.panas >= 100) return 'pecah';
    if (akhirHari && s.uang < 0) return 'bangkrut';
    if (s.kepercayaan <= 0) return 'sepi';
    return null;
  }
  E.cekGagal = cekGagal;

  function cekGagalSegera(s) {
    if (s.fase === 'ending') return;
    const g = cekGagal(s, false);
    if (g) E.akhiri(s, g);
  }

  E.tentukanEnding = function (s) {
    const ref = s.kepercayaan >= 75 && s.pengaruh >= 15 && s.faksi.muda >= 60;
    const har = s.uang > 0 && s.kepercayaan >= 70 && s.panas < 45 && s.faksi.lama >= 60;
    const sel = s.pelanggan >= 35 && s.panas >= 55 && s.kepercayaan < 70;
    if (ref && har) return s.faksi.muda >= s.faksi.lama ? 'reformasi' : 'harmonis';
    if (ref) return 'reformasi';
    if (har) return 'harmonis';
    if (sel) return 'seleb';
    return 'biasa';
  };

  E.akhiri = function (s, id) {
    if (!D.ENDING[id]) id = 'biasa';
    const pel = (s.fase === 'pagi' || s.fase === 'siang') ? E.hitungPengunjung(s).total : s.pelanggan;
    s.ending = {
      id: id, hari: s.hari, uang: s.uang, pelanggan: pel, kepercayaan: s.kepercayaan, panas: s.panas, pengaruh: s.pengaruh,
      faksi: Object.assign({}, s.faksi), rel: Object.assign({}, s.rel), rinaStatus: s.rina.status
    };
    s.fase = 'ending';
    s.endingTertunda = null;
    catat(s, 'Akhir cerita: ' + D.ENDING[id].judul + '.', 'krisis');
    return hasil(true, D.ENDING[id].judul, '', []);
  };

  E.lihatEnding = function (s) {
    if (s.fase !== 'sore' || !s.endingTertunda) return gagal('Cerita belum berakhir.');
    return E.akhiri(s, s.endingTertunda);
  };

  /* ---------- Simpan dan muat ---------- */

  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function cekKunciAngka(o, kunci) {
    if (!o || typeof o !== 'object') return false;
    for (let i = 0; i < kunci.length; i++) if (!isNum(o[kunci[i]])) return false;
    return true;
  }

  E.validasi = function (o) {
    try {
      if (!o || typeof o !== 'object' || o.v !== D.VERSI) return false;
      const angka = ['hari', 'uang', 'basis', 'pelanggan', 'kepercayaan', 'panas', 'pengaruh', 'aksi', 'aksiMaks', 'rng'];
      for (let i = 0; i < angka.length; i++) if (!isNum(o[angka[i]])) return false;
      if (o.hari < 1 || o.hari > D.HARI_MAKS) return false;
      if (['pagi', 'siang', 'sore', 'malam', 'ending'].indexOf(o.fase) < 0) return false;
      if (!cekKunciAngka(o.puas, D.URUT_SEGMEN)) return false;
      if (!cekKunciAngka(o.faksi, D.URUT_FAKSI)) return false;
      if (!cekKunciAngka(o.rel, D.URUT_TOKOH)) return false;
      if (!cekKunciAngka(o.stok, D.URUT_MENU)) return false;
      if (!cekKunciAngka(o.beli, D.URUT_MENU)) return false;
      if (!o.harga || D.URUT_MENU.some(function (i) { return !D.HARGA[o.harga[i]]; })) return false;
      if (!o.rina || !isNum(o.rina.moral) || !Array.isArray(o.rina.tugas) || ['aktif', 'keluar'].indexOf(o.rina.status) < 0) return false;
      if (!Array.isArray(o.upgrade) || o.upgrade.some(function (id) { return !UPG[id]; })) return false;
      if (!Array.isArray(o.papan) || o.papan.some(function (c) { return !c || !KARTU[c.id] || !isNum(c.sebaran) || !Array.isArray(c.pet); })) return false;
      if (!o.kartuMem || typeof o.kartuMem !== 'object') return false;
      if (Object.keys(o.kartuMem).some(function (id) { return !KARTU[id]; })) return false;
      if (o.papan.some(function (c) { return !o.kartuMem[c.id]; })) return false;
      if (o.eventPagi && !EV[o.eventPagi.id]) return false;
      if (!Array.isArray(o.eventMalam)) return false;
      if (o.eventMalam.some(function (e) {
        if (!e) return true;
        if (e.jenis === 'krisis') return !KARTU[e.kartu];
        if (e.jenis === 'tokoh') return !EVT[e.id];
        if (e.jenis === 'event') return !EV[e.id];
        return true;
      })) return false;
      if (o.fase === 'ending' && !(o.ending && D.ENDING[o.ending.id])) return false;
      if (o.fase === 'sore' && !o.ringkasan) return false;
      if (o.endingTertunda && !D.ENDING[o.endingTertunda]) return false;
      if (!o.flag || typeof o.flag !== 'object') return false;
      if (!Array.isArray(o.log)) return false;
      return true;
    } catch (e) {
      return false;
    }
  };

  // Melengkapi kunci yang mungkin hilang tanpa mengubah progres.
  E.normalisasi = function (o) {
    const t = E.buatStateKosong();
    Object.keys(t).forEach(function (k) {
      if (o[k] === undefined) o[k] = t[k];
    });
    o.statistik = Object.assign({}, t.statistik, o.statistik || {});
    o.hariMod = o.hariMod || {};
    o.krisisHariIni = o.krisisHariIni || [];
    o.kemarin = o.kemarin || [];
    o.kabarPagi = o.kabarPagi || [];
    o.eventRiwayat = o.eventRiwayat || {};
    return o;
  };

  // Kerangka state tanpa memulai hari (untuk normalisasi).
  E.buatStateKosong = function () {
    const A = D.AWAL;
    return {
      v: D.VERSI, seed: 0, rng: 0, hari: 1, fase: 'pagi', uang: A.uang, basis: A.pelanggan, pelanggan: A.pelanggan,
      kepercayaan: A.kepercayaan, panas: A.panas, pengaruh: A.pengaruh, aksi: A.aksi, aksiMaks: A.aksi,
      puas: { keluarga: 50, muda: 50, pekerja: 50 }, faksi: { lama: 50, muda: 50, dagang: 50 },
      rel: { lastri: 50, danu: 50, har: 50, rt: 50, rina: 50, sapri: 50 },
      rina: { moral: A.moral, status: 'aktif', tugas: ['melayani'], kondisi: '', hariKeluar: 0 },
      stok: nolMenu(), beli: nolMenu(), harga: { kopi: 'normal', mie: 'normal', gorengan: 'normal', aren: 'normal' },
      subuh: false, upgrade: [], upgradeMalam: 0, papan: [], kemarin: [], kartuMem: {}, krisisHariIni: [],
      eventPagi: null, eventMalam: [], eventRiwayat: {}, hariMod: {}, flag: {}, tagihan: null, kabarPagi: [],
      belanjaHari: 0, verifGratisDipakai: false, verifHariIni: 0, snap: null, ringkasan: null, endingTertunda: null,
      ending: null, log: [],
      statistik: { disebar: 0, diredam: 0, diverifikasi: 0, diinvestigasi: 0, diabaikan: 0, krisis: 0, salahDisebar: 0, pendapatan: 0 }
    };
  };

  E.muat = function (teks) {
    if (!teks) return null;
    let o;
    try { o = JSON.parse(teks); } catch (e) { return null; }
    if (!E.validasi(o)) return null;
    return E.normalisasi(o);
  };

  E.simpanTeks = function (s) { return JSON.stringify(s); };

  root.WG_ENGINE = E;
})(typeof window !== 'undefined' ? window : globalThis);
