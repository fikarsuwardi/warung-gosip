/*
 * Warung Gosip: Berita Kampung, Taruhan Reputasi
 * game.js: antarmuka (render, input, simpan otomatis). Logika ada di engine.js, isi di data.js.
 */
(function () {
  'use strict';

  const D = window.WG_DATA;
  const E = window.WG_ENGINE;
  const URUT_STATUS = ['benar', 'salah', 'setengah', 'tidakjelas'];

  const el = {
    awal: document.getElementById('layar-awal'),
    game: document.getElementById('layar-game'),
    ending: document.getElementById('layar-ending'),
    modal: document.getElementById('modal'),
    modalKotak: document.querySelector('#modal .modal-kotak'),
    toasts: document.getElementById('toasts')
  };

  let S = null;
  let tab = 'hari';
  let modalAksi = [];
  let modalBisaTutup = true;
  let statSebelum = null;
  let faseSebelum = null;
  let lebarDesktop = window.innerWidth >= 960;
  let saveRusak = false;

  /* ---------- Penyimpanan ---------- */

  function bacaSave() {
    try { return localStorage.getItem(D.SAVE_KEY); } catch (e) { return null; }
  }
  function simpan() {
    if (!S) return;
    try {
      localStorage.setItem(D.SAVE_KEY, E.simpanTeks(S));
      tandaTersimpan();
    } catch (e) {
      toast('Gagal menyimpan', [], 'Penyimpanan browser tidak tersedia. Progres tidak akan tersimpan.', 'gagal');
    }
  }
  function hapusSave() {
    try { localStorage.removeItem(D.SAVE_KEY); } catch (e) { /* abaikan */ }
  }
  function saveValid() {
    const t = bacaSave();
    if (!t) { saveRusak = false; return null; }
    const s = E.muat(t);
    saveRusak = !s;
    return s;
  }
  function endingTerbuka() {
    try {
      const a = JSON.parse(localStorage.getItem(D.ENDING_KEY) || '[]');
      return Array.isArray(a) ? a.filter(function (x) { return !!D.ENDING[x]; }) : [];
    } catch (e) { return []; }
  }
  function catatEnding(id) {
    const a = endingTerbuka();
    if (a.indexOf(id) < 0) {
      a.push(id);
      try { localStorage.setItem(D.ENDING_KEY, JSON.stringify(a)); } catch (e) { /* abaikan */ }
    }
  }

  let timerSimpan = null;
  function tandaTersimpan() {
    const t = document.getElementById('tanda-simpan');
    if (!t) return;
    t.classList.add('tampil');
    clearTimeout(timerSimpan);
    timerSimpan = setTimeout(function () { t.classList.remove('tampil'); }, 1400);
  }

  /* ---------- Format ---------- */

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tanda(v) {
    const r = Math.round(v * 10) / 10;
    return (r > 0 ? '+' : '') + String(r).replace('.', ',');
  }
  function desimal(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }
  function bulat(v) { return Math.round(v); }

  const LABEL = {
    uang: ['💰', 'Uang'],
    pelanggan: ['👥', 'Pelanggan'],
    pelangganHari: ['👥', 'Pelanggan hari ini'],
    kepercayaan: ['🤝', 'Kepercayaan'],
    panas: ['🔥', 'Panas'],
    pengaruh: ['⭐', 'Pengaruh'],
    moral: ['👩‍🍳', 'Moral Rina']
  };
  function labelKunci(k) {
    if (LABEL[k]) return LABEL[k];
    const p = k.split('.');
    if (p[0] === 'rel' && D.TOKOH[p[1]]) return [D.TOKOH[p[1]].ikon, D.TOKOH[p[1]].nama];
    if (p[0] === 'faksi' && D.FAKSI[p[1]]) return [D.FAKSI[p[1]].ikon, D.FAKSI[p[1]].nama];
    if (p[0] === 'puas' && D.SEGMEN[p[1]]) return [D.SEGMEN[p[1]].ikon, 'Puas ' + D.SEGMEN[p[1]].nama];
    return ['', k];
  }
  function chip(p) {
    const lb = labelKunci(p.k);
    const baik = p.k === 'panas' ? p.v < 0 : p.v > 0;
    return '<span class="chip-d ' + (baik ? 'naik' : 'turun') + '">' + lb[0] + ' ' + esc(lb[1]) + ' ' + tanda(p.v) + '</span>';
  }
  // Mengubah objek efek menjadi daftar perubahan untuk pratinjau.
  function daftarEfek(d) {
    const out = [];
    if (!d) return out;
    ['uang', 'pelanggan', 'pelangganHari', 'kepercayaan', 'panas', 'pengaruh', 'moral'].forEach(function (k) {
      if (typeof d[k] === 'number' && d[k]) out.push({ k: k, v: d[k] });
    });
    ['rel', 'faksi', 'puas'].forEach(function (g) {
      if (d[g]) Object.keys(d[g]).forEach(function (x) { if (d[g][x]) out.push({ k: g + '.' + x, v: d[g][x] }); });
    });
    return out;
  }
  function chips(list) {
    if (!list || !list.length) return '';
    return '<div class="chips">' + list.map(chip).join('') + '</div>';
  }

  function namaSumber(id) {
    if (D.TOKOH[id]) return D.TOKOH[id].ikon + ' ' + D.TOKOH[id].nama;
    if (D.SUMBER_LAIN[id]) return D.SUMBER_LAIN[id].ikon + ' ' + D.SUMBER_LAIN[id].nama;
    return id;
  }

  function meter(v, kelas, maks) {
    const w = Math.max(0, Math.min(100, (v / (maks || 100)) * 100));
    return '<div class="meter ' + (kelas || '') + '"><i style="width:' + w.toFixed(1) + '%"></i></div>';
  }

  function pelangganTampil() {
    if (!S) return 0;
    if (S.fase === 'pagi' || S.fase === 'siang') return E.hitungPengunjung(S).total;
    return S.pelanggan;
  }

  /* ---------- Toast ---------- */

  function toast(judul, perubahan, teks, jenis) {
    const t = document.createElement('div');
    t.className = 'toast ' + (jenis || '');
    t.innerHTML = '<b>' + esc(judul || '') + '</b>' + (teks ? '<p>' + esc(teks) + '</p>' : '') + chips(perubahan || []);
    t.addEventListener('click', function () { buang(t); });
    el.toasts.appendChild(t);
    const maks = window.innerWidth < 640 ? 2 : 3;
    while (el.toasts.children.length > maks) el.toasts.removeChild(el.toasts.firstChild);
    setTimeout(function () { buang(t); }, jenis === 'gagal' ? 3500 : 4500);
  }
  function buang(t) {
    if (!t.parentNode) return;
    t.classList.add('hilang');
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300);
  }

  /* ---------- Modal ---------- */

  // tombol: [{ label, kelas, aksi, html, nonaktif }]
  function bukaModal(o) {
    modalAksi = [];
    modalBisaTutup = o.bisaTutup !== false;
    let h = '<h2 id="modal-judul">' + esc(o.judul) + '</h2>';
    if (o.isi) h += '<div class="modal-isi">' + o.isi + '</div>';
    if (o.pilihan && o.pilihan.length) {
      h += '<div class="pilih-saluran">';
      o.pilihan.forEach(function (p) {
        const i = modalAksi.push(p.aksi) - 1;
        h += '<button class="pilihan" data-modal="' + i + '"' + (p.nonaktif ? ' disabled' : '') + '><b>' + esc(p.label) + '</b>' + (p.html || '') + '</button>';
      });
      h += '</div>';
    }
    const tb = o.tombol || [];
    if (tb.length) {
      h += '<div class="modal-tombol' + (tb.length === 2 ? ' dua' : '') + '">';
      tb.forEach(function (b) {
        const i = modalAksi.push(b.aksi) - 1;
        h += '<button class="btn ' + (b.kelas || '') + '" data-modal="' + i + '">' + esc(b.label) + '</button>';
      });
      h += '</div>';
    }
    el.modalKotak.innerHTML = h;
    el.toasts.innerHTML = '';
    el.modal.hidden = false;
    const f = el.modalKotak.querySelector('button:not(:disabled)');
    if (f) f.focus({ preventScroll: true });
  }
  function tutupModal() {
    el.modal.hidden = true;
    el.modalKotak.innerHTML = '';
    modalAksi = [];
  }

  /* ---------- Menjalankan aksi ---------- */

  function lakukan(r, opsi) {
    opsi = opsi || {};
    if (!r || !r.ok) {
      toast('Tidak bisa', [], r ? r.teks : 'Terjadi kesalahan.', 'gagal');
      return false;
    }
    if (!opsi.diam && (r.perubahan.length || opsi.teks || r.teks)) {
      toast(r.judul, r.perubahan, opsi.teks !== undefined ? opsi.teks : r.teks);
    }
    simpan();
    render();
    return true;
  }

  function mulaiBaru() {
    hapusSave();
    const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
    S = E.buatState(seed);
    tab = 'hari';
    statSebelum = null;
    simpan();
    render();
    window.scrollTo(0, 0);
    jadwalkanLokasi();
  }

  // Kartu lokasi izin (lokasi.js) muncul 15 detik setelah permainan dimulai, sekali per halaman.
  function jadwalkanLokasi() {
    if (window.WG_LOKASI) window.WG_LOKASI.jadwalkan();
  }

  /* ---------- Render utama ---------- */

  function render() {
    const adaModal = !el.modal.hidden;
    if (!S) {
      el.awal.hidden = false; el.game.hidden = true; el.ending.hidden = true;
      el.awal.innerHTML = layarAwal();
      faseSebelum = null;
    } else if (S.fase === 'ending') {
      el.awal.hidden = true; el.game.hidden = true; el.ending.hidden = false;
      catatEnding(S.ending.id);
      el.ending.innerHTML = layarEnding();
      if (faseSebelum !== 'ending') { el.toasts.innerHTML = ''; window.scrollTo(0, 0); }
      faseSebelum = 'ending';
    } else {
      el.awal.hidden = true; el.game.hidden = false; el.ending.hidden = true;
      if (lebarDesktop && tab === 'dasbor') tab = 'hari';
      el.game.innerHTML = layarGame();
      denyutStat();
      const kunci = S.hari + S.fase;
      if (faseSebelum !== null && faseSebelum !== kunci) window.scrollTo(0, 0);
      faseSebelum = kunci;
    }
    if (!adaModal) tutupModal();
  }

  function denyutStat() {
    const kini = {
      uang: S.uang, pelanggan: pelangganTampil(), kepercayaan: S.kepercayaan,
      panas: S.panas, pengaruh: S.pengaruh, aksi: S.aksi
    };
    if (statSebelum) {
      Object.keys(kini).forEach(function (k) {
        if (Math.round(kini[k]) !== Math.round(statSebelum[k])) {
          const n = el.game.querySelector('[data-stat="' + k + '"]');
          if (n) n.classList.add('denyut');
        }
      });
    }
    statSebelum = kini;
  }

  /* ---------- Layar awal ---------- */

  function layarAwal() {
    const sv = saveValid();
    const terbuka = endingTerbuka();
    let h = '<div class="awal">';
    h += '<div class="ilustrasi" aria-hidden="true">' +
      '<div class="ilu-lampu"></div>' +
      '<div class="ilu-atap"></div>' +
      '<div class="ilu-badan"></div>' +
      '<div class="ilu-papan">WARUNG</div>' +
      '<div class="ilu-etalase"><span>☕</span><span>🍜</span><span>🍤</span></div>' +
      '<div class="ilu-gelembung kiri">🤫 katanya...</div>' +
      '<div class="ilu-gelembung kanan">😮 masa sih?</div>' +
      '</div>';
    h += '<h1>Warung Gosip</h1>';
    h += '<p class="tagline">Berita Kampung, Taruhan Reputasi</p>';
    h += '<p class="desk-awal">Kamu mewarisi warung kecil di Kampung Melati. Ramai karena gorengannya, lebih ramai lagi karena kabarnya. Selama 14 hari, saring gosip, jaga dagangan, rawat hubungan dengan warga, dan jangan biarkan kampung pecah.</p>';
    h += '<div class="tombol-awal">';
    if (sv) {
      const label = sv.fase === 'ending' ? 'Lihat akhir cerita terakhir' : 'Hari ' + sv.hari + ', ' + (D.FASE[sv.fase] ? D.FASE[sv.fase].nama : '');
      h += '<button class="btn btn-utama btn-besar btn-tumpuk" data-act="lanjut">▶️ Lanjutkan<span class="sub">' + esc(label) + '</span></button>';
    }
    h += '<button class="btn ' + (sv ? '' : 'btn-utama ') + 'btn-besar" data-act="mulai">🆕 Mulai Baru</button>';
    h += '<button class="btn btn-besar" data-act="cara">📖 Cara Bermain</button>';
    h += '<button class="btn btn-besar" data-act="pengaturan">⚙️ Pengaturan</button>';
    h += '</div>';
    if (saveRusak) h += '<p class="peringatan-save">Ada data simpanan lama yang tidak bisa dibaca, jadi tidak bisa dilanjutkan.</p>';
    h += '<div class="info-awal">Ending terbuka: <b>' + terbuka.length + '</b> dari ' + D.URUT_ENDING.length;
    h += '<div class="chips-ending">' + D.URUT_ENDING.map(function (id) {
      const ok = terbuka.indexOf(id) >= 0;
      return '<span class="chip-end' + (ok ? ' terbuka' : '') + '">' + (ok ? D.ENDING[id].ikon + ' ' + esc(D.ENDING[id].judul) : '🔒 ???') + '</span>';
    }).join('') + '</div></div>';
    h += '<p class="kaki">Semua tokoh, kampung, dan cerita dalam permainan ini fiktif. Permainan tersimpan otomatis di browser ini.</p>';
    h += '</div>';
    return h;
  }

  function modalCara() {
    let isi = '';
    D.CARA_BERMAIN.forEach(function (b) { isi += '<h3>' + esc(b.judul) + '</h3><p>' + esc(b.isi) + '</p>'; });
    isi += '<h3>Akhir cerita</h3>';
    D.URUT_ENDING.forEach(function (id) {
      isi += '<p><b>' + D.ENDING[id].ikon + ' ' + esc(D.ENDING[id].judul) + ':</b> ' + esc(D.SYARAT_ENDING[id]) + '</p>';
    });
    isi += '<p class="catatan-kecil">Kalau beberapa syarat gagal terpenuhi bersamaan, urutannya: Kampung Pecah, Warung Bangkrut, lalu Warung Sepi.</p>';
    bukaModal({ judul: 'Cara Bermain', isi: isi, tombol: [{ label: 'Mengerti', kelas: 'btn-utama', aksi: tutupModal }] });
  }

  /* ---------- Layar permainan ---------- */

  function layarGame() {
    let h = topbar();
    h += '<div class="tirai" aria-hidden="true"></div>';
    h += tabs();
    h += '<div class="tata">';
    h += '<aside class="sisi panel" aria-label="Dasbor">' + isiDasbor(true) + '</aside>';
    h += '<main class="utama">' + panelAktif() + '</main>';
    h += '</div>';
    return h;
  }

  function topbar() {
    const pel = pelangganTampil();
    const fase = D.FASE[S.fase];
    let h = '<header class="topbar">';
    h += '<div class="tb-baris">';
    h += '<button class="tb-menu" data-act="sistem" aria-label="Menu permainan">☰</button>';
    h += '<div class="tb-judul"><span class="tb-nama">Warung Gosip</span><span class="tb-hari">Hari <b>' + S.hari + '</b>/' + D.HARI_MAKS + '</span><span class="tb-fase">' + fase.ikon + ' ' + fase.nama + '</span></div>';
    h += '<div class="tb-simpan" id="tanda-simpan">💾 Tersimpan</div>';
    h += '<button class="tb-menu" data-act="pengaturan" aria-label="Pengaturan">⚙️</button>';
    h += '</div>';
    h += '<div class="tb-stat">';
    h += stat('uang', '💰', 'Uang', bulat(S.uang), '', S.uang < 0 ? ' minus' : '');
    h += stat('pelanggan', '👥', 'Pelanggan', pel + ((S.fase === 'pagi' || S.fase === 'siang') ? '<small class="hr"> hari ini</small>' : ''), '', '');
    h += stat('kepercayaan', '🤝', 'Kepercayaan', bulat(S.kepercayaan), meter(S.kepercayaan), S.kepercayaan <= 15 ? ' bahaya' : '');
    h += stat('panas', '🔥', 'Panas', bulat(S.panas), meter(S.panas, 'panas'), S.panas >= 80 ? ' bahaya' : '');
    h += stat('pengaruh', '⭐', 'Pengaruh', bulat(S.pengaruh), '', '');
    h += stat('aksi', '⚡', 'Aksi', S.aksi + '<small>/' + S.aksiMaks + '</small>', '', '');
    h += '</div></header>';
    return h;
  }
  function stat(kunci, ikon, nama, nilai, meterHtml, kelas) {
    let h = '<div class="stat' + (kelas || '') + '" data-stat="' + kunci + '" title="' + nama + '">';
    h += '<span class="stat-label">' + ikon + ' <span class="sl-teks">' + nama + '</span></span>';
    h += '<span class="stat-nilai">' + nilai + '</span>';
    h += meterHtml;
    h += '</div>';
    return h;
  }

  function perluPerhatian() {
    if (S.fase === 'pagi') return !E.eventPagiBeres(S);
    if (S.fase === 'malam') return !E.malamBeres(S);
    return false;
  }

  function tabs() {
    const daftar = [
      ['hari', '🏪 Hari Ini'],
      ['dasbor', '📊 Dasbor'],
      ['menu', '🍜 Menu'],
      ['staf', '👩‍🍳 Staf'],
      ['upgrade', '🛠️ Upgrade'],
      ['warga', '🏘️ Warga'],
      ['catatan', '📜 Catatan']
    ];
    let h = '<nav class="tabs" aria-label="Panel permainan">';
    daftar.forEach(function (t) {
      const bintik = (t[0] === 'hari' && tab !== 'hari' && perluPerhatian()) ||
        (t[0] === 'upgrade' && S.fase === 'malam' && tab !== 'upgrade' && tab !== 'hari' && S.upgradeMalam < D.UPGRADE_PER_MALAM);
      h += '<button class="tab' + (tab === t[0] ? ' aktif' : '') + (t[0] === 'dasbor' ? ' tab-dasbor' : '') + '" data-act="tab" data-tab="' + t[0] + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '>' + t[1] + (bintik ? '<span class="bintik" aria-label="perlu perhatian"></span>' : '') + '</button>';
    });
    h += '</nav>';
    return h;
  }

  function panelAktif() {
    switch (tab) {
      case 'dasbor': return '<section class="panel">' + isiDasbor(false) + '</section>';
      case 'menu': return panelMenu(true);
      case 'staf': return panelStaf(true);
      case 'upgrade': return panelUpgrade();
      case 'warga': return panelWarga();
      case 'catatan': return panelCatatan();
      default: return panelHari();
    }
  }

  function langkahFase() {
    const urut = ['pagi', 'siang', 'sore', 'malam'];
    const idx = urut.indexOf(S.fase);
    return '<div class="langkah" aria-label="Fase hari">' + urut.map(function (f, i) {
      return '<span class="' + (i === idx ? 'kini' : (i < idx ? 'lewat' : '')) + '">' + D.FASE[f].ikon + ' ' + D.FASE[f].nama + '</span>';
    }).join('') + '</div>';
  }

  /* ---------- Dasbor ---------- */

  function isiDasbor(sisi) {
    const peng = E.hitungPengunjung(S);
    const pel = pelangganTampil();
    let h = '<h2 class="panel-judul">📊 Dasbor</h2>';
    h += '<div class="stat-besar">';
    h += '<div class="sb' + (S.uang < 0 ? ' minus' : '') + '"><span>💰 Uang</span><b>' + bulat(S.uang) + '</b></div>';
    h += '<div class="sb"><span>👥 Pelanggan</span><b>' + pel + '</b></div>';
    h += '<div class="sb"><span>🤝 Percaya</span><b>' + bulat(S.kepercayaan) + '</b></div>';
    h += '<div class="sb"><span>🔥 Panas</span><b>' + bulat(S.panas) + '</b></div>';
    h += '<div class="sb"><span>⭐ Pengaruh</span><b>' + bulat(S.pengaruh) + '</b></div>';
    h += '<div class="sb"><span>⚡ Aksi</span><b>' + S.aksi + '/' + S.aksiMaks + '</b></div>';
    h += '</div>';

    h += '<h3>👥 Pelanggan dan kepuasan</h3>';
    h += '<p class="catatan-kecil" style="margin-top:0">Pelanggan tetap: <b>' + bulat(S.basis) + '</b>. ' + ((S.fase === 'pagi' || S.fase === 'siang') ? 'Perkiraan hari ini' : 'Hari ini datang') + ': <b>' + pel + '</b>.</p>';
    h += '<div class="segmen">';
    D.URUT_SEGMEN.forEach(function (g) {
      const seg = D.SEGMEN[g];
      const pv = peng.puas[g].nilai;
      const jumlah = (S.fase === 'pagi' || S.fase === 'siang' || !S.ringkasan) ? peng.seg[g] : S.ringkasan.pengunjung.seg[g];
      h += '<div class="seg-baris"><div class="seg-atas"><span>' + seg.ikon + ' ' + seg.nama + '</span><b>' + jumlah + ' orang · puas ' + pv + '</b></div>' + meter(pv, pv < 35 ? 'bata' : (pv < 55 ? 'kuning' : '')) + '<div class="seg-bawah">Suka: ' + esc(seg.suka) + '</div></div>';
    });
    h += '</div>';

    h += '<h3>🏘️ Reputasi faksi</h3>';
    D.URUT_FAKSI.forEach(function (f) {
      const v = S.faksi[f];
      h += '<div class="baris-meter"><span class="nama">' + D.FAKSI[f].ikon + ' ' + D.FAKSI[f].nama + '</span><span class="nilai">' + bulat(v) + '</span>' + meter(v, 'biru') + '</div>';
    });

    h += '<h3>🤝 Hubungan warga</h3>';
    h += '<div class="rel-mini">';
    D.URUT_TOKOH.forEach(function (t) {
      const v = S.rel[t];
      h += '<span>' + D.TOKOH[t].ikon + ' ' + D.TOKOH[t].nama + '</span>' + meter(v, v >= 85 ? '' : (v >= 60 ? 'kuning' : 'bata')) + '<b>' + bulat(v) + '</b>';
    });
    h += '</div>';

    h += '<div class="nav-cepat">';
    h += '<button class="btn btn-kecil" data-act="tab" data-tab="menu">🍜 Menu</button>';
    h += '<button class="btn btn-kecil" data-act="tab" data-tab="staf">👩‍🍳 Staf</button>';
    h += '<button class="btn btn-kecil" data-act="tab" data-tab="upgrade">🛠️ Upgrade</button>';
    h += '<button class="btn btn-kecil" data-act="tab" data-tab="warga">🏘️ Warga</button>';
    h += '</div>';
    if (!sisi) h += '<button class="btn btn-utama btn-blok" style="margin-top:10px" data-act="tab" data-tab="hari">🏪 Kembali ke Hari Ini</button>';
    return h;
  }

  /* ---------- Panel Hari Ini ---------- */

  function panelHari() {
    if (S.fase === 'pagi') return panelPagi();
    if (S.fase === 'siang') return panelSiang();
    if (S.fase === 'sore') return panelSore();
    if (S.fase === 'malam') return panelMalam();
    return '';
  }

  function kartuEvent(judul, ikon, label, teks, pilihan, dipilih, act, idx, kelas) {
    let h = '<article class="ev-kartu ' + (kelas || '') + (dipilih !== null ? ' selesai' : '') + '">';
    h += '<div class="ev-ikon" aria-hidden="true">' + ikon + '</div>';
    h += '<div><span class="ev-label">' + esc(label) + '</span><h3>' + esc(judul) + '</h3><p>' + esc(teks) + '</p></div>';
    if (dipilih === null) {
      h += '<div class="ev-pilihan">';
      pilihan.forEach(function (p, i) {
        const cek = E.pilihanBisa(S, p);
        h += '<button class="pilihan" data-act="' + act + '" data-i="' + idx + '" data-p="' + i + '"' + (cek.ok ? '' : ' disabled') + '>';
        h += '<b>' + esc(p.label) + '</b>';
        if (p.ket) h += '<span class="ket">' + esc(p.ket) + '</span>';
        h += chips(daftarEfek(p.d));
        if (!cek.ok) h += '<span class="ket">' + esc(cek.alasan) + '</span>';
        h += '</button>';
      });
      h += '</div>';
    } else {
      h += '<p class="ev-hasil">✅ Kamu memilih: ' + esc(pilihan[dipilih] ? pilihan[dipilih].label : '') + '</p>';
    }
    h += '</article>';
    return h;
  }

  function panelPagi() {
    const t = S.tagihan || E.tagihanPagi(S);
    let h = '<section class="panel">' + langkahFase();
    h += '<h2 style="margin-top:10px">🌅 Persiapan Pagi</h2>';
    h += '<p class="sub">Hari ' + S.hari + ' dari ' + D.HARI_MAKS + '. Siapkan dagangan sebelum kabar-kabar mulai berdatangan.</p>';
    let tg = 'Tagihan pagi sudah dibayar: operasional ' + t.operasional;
    if (t.gaji) tg += ', gaji Mbak Rina ' + t.gaji;
    if (t.bonus) tg += ', bonus karyawan ' + t.bonus;
    tg += '. Total <b>-' + t.total + '</b>.';
    h += '<div class="kotak-info' + (S.uang < 0 ? ' merah' : '') + '">💸 ' + tg + (S.uang < 0 ? ' Uangmu minus. Jual cukup banyak supaya uang kembali positif saat warung tutup.' : '') + '</div>';
    h += '</section>';

    if (S.eventPagi) {
      const e = E.EV[S.eventPagi.id];
      h += kartuEvent(e.nama, e.ikon, 'Kejadian pagi', e.teks, e.pilihan, S.eventPagi.dipilih, 'ev-pagi', 0, '');
    }

    const kabar = S.kabarPagi.slice();
    if (S.rina.status === 'keluar') kabar.push({ ikon: '🚪', teks: 'Mbak Rina sudah berhenti. Warung kekurangan tenaga sampai ia dibujuk kembali.' });
    if (S.hariMod.rinaLibur) kabar.push({ ikon: '🤒', teks: 'Mbak Rina tidak bertugas hari ini.' });
    if (kabar.length) {
      h += '<section class="panel"><h2>📣 Kabar Pagi</h2><ul class="daftar-kabar">';
      kabar.forEach(function (k) { h += '<li><span>' + k.ikon + '</span><span>' + esc(k.teks) + '</span></li>'; });
      h += '</ul></section>';
    }

    h += panelRamalan();
    h += panelMenu(false);
    h += panelStaf(false);

    h += '<section class="panel">';
    h += '<div class="seg-atas" style="align-items:center"><span><b>🌄 Buka subuh</b><br><small class="sub">Biaya ' + D.BIAYA.subuh + '. Pekerja +1 dan lebih puas, moral Mbak Rina -2.</small></span>';
    h += '<button class="btn btn-kecil' + (S.subuh ? ' btn-utama' : '') + '" data-act="subuh" aria-pressed="' + (S.subuh ? 'true' : 'false') + '">' + (S.subuh ? 'Ya, buka subuh' : 'Tidak') + '</button></div>';
    const belanja = E.totalBelanja(S);
    const ongkos = belanja + (S.subuh ? D.BIAYA.subuh : 0);
    const sisa = S.uang - ongkos;
    h += '<div class="ringkas-belanja"><span>Belanja stok: <b>' + belanja + '</b>' + (S.subuh ? ' + subuh ' + D.BIAYA.subuh : '') + '</span><span>Uang setelah buka: <b class="' + (sisa < 0 ? 'turun-teks' : '') + '">' + sisa + '</b></span></div>';
    if (sisa < 0) h += '<p class="catatan-kecil">Kamu berbelanja dengan kasbon Juragan Sapri. Pastikan uang kembali di atas 0 saat warung tutup, atau warung bangkrut.</p>';
    const siap = E.eventPagiBeres(S);
    h += '<button class="btn btn-utama btn-besar" style="margin-top:12px" data-act="buka"' + (siap ? '' : ' disabled') + '>☀️ Buka Warung</button>';
    if (!siap) h += '<p class="catatan-kecil">Tanggapi dulu kejadian pagi ini.</p>';
    h += '</section>';
    return h;
  }

  function panelRamalan() {
    const peng = E.hitungPengunjung(S);
    let rata = 0;
    D.URUT_SEGMEN.forEach(function (g) { rata += peng.puas[g].nilai; });
    rata = Math.round(rata / 3);
    let h = '<section class="panel"><h2>🔮 Ramalan Pelanggan</h2>';
    h += '<p class="sub">Perkiraan hari ini: <b style="font-size:18px;color:var(--teks)">' + peng.total + ' pelanggan</b></p>';
    h += '<div class="segmen" style="margin-top:8px">';
    D.URUT_SEGMEN.forEach(function (g) {
      h += '<div class="seg-baris"><div class="seg-atas"><span>' + D.SEGMEN[g].ikon + ' ' + D.SEGMEN[g].nama + '</span><b>' + peng.seg[g] + ' orang · puas ' + peng.puas[g].nilai + '</b></div></div>';
    });
    h += '</div>';
    h += '<p class="catatan-kecil">Pelanggan tetap ' + bulat(S.basis) + ', kepuasan rata-rata ' + rata + ', bonus upgrade dan warga +' + peng.bonus + (peng.efekPanas ? ', efek panas -' + peng.efekPanas : '') + '. Setiap gosip yang disebar lewat Warung menambah 2 pelanggan hari ini, jadi siapkan stok lebih kalau berencana begitu.</p>';
    h += '</section>';
    return h;
  }

  /* ---------- Menu ---------- */

  function panelMenu(penuh) {
    const bisa = S.fase === 'pagi';
    const per = E.perkiraanPermintaan(S);
    let h = '<section class="panel"><h2>🍜 Menu dan Stok</h2>';
    if (bisa) h += '<p class="sub">Beli stok dan atur harga sebelum warung buka. Kopi dan mie yang tersisa bisa dipakai besok, gorengan basi di malam hari.</p>';
    else h += '<p class="sub">Stok dan harga hanya bisa diubah di pagi hari. Ini kondisi warung sekarang.</p>';
    h += '<div class="menu-grid">';
    E.menuAktif(S).forEach(function (i) {
      const m = D.MENU[i];
      const lv = E.hargaLevel(S, i);
      const dipaksa = S.hariMod.hargaPaksa && S.hariMod.hargaPaksa[i];
      const mu = E.modalUnit(S, i);
      h += '<div class="menu-item">';
      h += '<div class="mi-kepala"><span class="mi-ikon" aria-hidden="true">' + m.ikon + '</span><div><b>' + m.nama + '</b><small>Jual ' + E.hargaJual(S, i) + ' · modal ' + desimal(mu) + ' per unit</small></div></div>';
      h += '<div class="mi-info">' + esc(m.ket) + '</div>';
      if (per[i]) h += '<div class="mi-info">Stok di gudang: <b>' + S.stok[i] + '</b> · Perkiraan permintaan: <b>' + per[i].min + ' sampai ' + per[i].maks + '</b></div>';
      if (bisa) {
        const batas = S.hariMod.batasBeli && S.hariMod.batasBeli[i] !== undefined ? S.hariMod.batasBeli[i] : null;
        h += '<div class="stepper">';
        h += '<button class="btn" data-act="beli" data-item="' + i + '" data-n="-5" aria-label="Kurangi 5"' + (S.beli[i] <= 0 ? ' disabled' : '') + '>-5</button>';
        h += '<button class="btn" data-act="beli" data-item="' + i + '" data-n="-1" aria-label="Kurangi 1"' + (S.beli[i] <= 0 ? ' disabled' : '') + '>-1</button>';
        h += '<output>' + S.beli[i] + '<small>dibeli</small></output>';
        h += '<button class="btn" data-act="beli" data-item="' + i + '" data-n="1" aria-label="Tambah 1">+1</button>';
        h += '<button class="btn" data-act="beli" data-item="' + i + '" data-n="5" aria-label="Tambah 5">+5</button>';
        h += '</div>';
        h += '<div class="mi-total"><span>Stok saat buka: <b>' + (S.stok[i] + S.beli[i]) + '</b></span><span>Biaya: <b>' + E.biayaBeliItem(S, i) + '</b></span>';
        h += '<button class="btn btn-kecil" data-act="isi" data-item="' + i + '">Pas perkiraan</button></div>';
        if (batas !== null) h += '<p class="catatan-kecil">Hari ini paling banyak ' + batas + ' unit.</p>';
      } else if (S.fase !== 'pagi' && S.ringkasan) {
        const pj = S.ringkasan.penjualan.filter(function (x) { return x.item === i; })[0];
        if (pj) h += '<div class="mi-info">Hari ini terjual <b>' + pj.terjual + '</b> dari permintaan ' + pj.permintaan + '.</div>';
      }
      h += '<div class="seg-pilih" role="group" aria-label="Harga ' + m.nama + '">';
      ['murah', 'normal', 'mahal'].forEach(function (x) {
        const hj = Math.round(m.jual * D.HARGA[x].faktor) + (i === 'kopi' && E.punya(S, 'mesinkopi') ? 2 : 0);
        h += '<button class="seg-btn' + (lv === x ? ' aktif' : '') + '" data-act="harga" data-item="' + i + '" data-lv="' + x + '"' + (bisa && !dipaksa ? '' : ' disabled') + ' aria-pressed="' + (lv === x) + '">' + D.HARGA[x].nama + '<small>' + hj + '</small></button>';
      });
      h += '</div>';
      if (dipaksa) h += '<p class="catatan-kecil">Harga dipaksa ' + D.HARGA[lv].nama + ' hari ini karena kejadian pagi.</p>';
      h += '</div>';
    });
    h += '</div>';
    if (bisa) {
      h += '<div class="ringkas-belanja"><span>Total belanja: <b>' + E.totalBelanja(S) + '</b> · Batas belanja (dengan kasbon ' + D.BIAYA.kasbon + '): <b>' + E.batasBelanja(S) + '</b></span>';
      h += '<button class="btn btn-kuning" data-act="isi-semua">🧮 Isi semua sesuai perkiraan</button></div>';
      h += '<p class="catatan-kecil">Murah: harga -20%, kepuasan +5. Mahal: harga +25%, kepuasan -8, pelanggan bisa turun. Keluarga paling peka harga.</p>';
    }
    if (penuh && bisa) h += '<button class="btn btn-utama btn-blok" style="margin-top:10px" data-act="tab" data-tab="hari">🏪 Kembali ke Persiapan Pagi</button>';
    h += '</section>';
    return h;
  }

  /* ---------- Staf ---------- */

  function panelStaf(penuh) {
    const r = S.rina;
    const bisa = S.fase === 'pagi' && r.status === 'aktif';
    const gaji = S.flag.gajiNaik ? D.BIAYA.gajiNaik : D.BIAYA.gaji;
    let h = '<section class="panel">';
    h += '<div class="staf-kepala"><span class="avatar" aria-hidden="true">👩‍🍳</span><div><h2 class="panel-judul">Mbak Rina</h2><p class="sub" style="margin-top:0">Asisten warung · gaji ' + gaji + ' per hari' + (E.punya(S, 'bonus') ? ' + bonus 10' : '') + '</p></div></div>';
    if (r.status === 'keluar') {
      h += '<div class="kotak-info merah">🚪 Mbak Rina sudah berhenti bekerja. Tanpa dia, pelayanan lambat dan semua bonus staf hilang. Tunggu kesempatan membujuknya kembali di malam hari.</div>';
    } else {
      h += '<div class="baris-meter"><span class="nama">💪 Moral</span><span class="nilai">' + bulat(r.moral) + '</span>' + meter(r.moral, r.moral < 30 ? 'bata' : (r.moral < 50 ? 'kuning' : '')) + '</div>';
      if (r.moral < 30) h += '<div class="kotak-info merah">Moral di bawah 30: Mbak Rina bisa mogok atau pulang lebih awal. Kalau moral habis, ia berhenti.</div>';
      let kondisi = '';
      if (r.kondisi === 'mogok') kondisi = '😠 Hari ini mogok kerja.';
      else if (r.kondisi === 'pulang') kondisi = '🥱 Hari ini pulang lebih awal, efek tugas setengah.';
      else if (r.kondisi === 'libur') kondisi = '🏖️ Hari ini libur.';
      else if (S.hariMod.rinaLibur) kondisi = '🤒 Hari ini tidak bertugas.';
      if (kondisi) h += '<div class="kotak-info kuning">' + kondisi + '</div>';
    }
    h += '<div class="baris-meter"><span class="nama">🤝 Hubungan</span><span class="nilai">' + bulat(S.rel.rina) + '</span>' + meter(S.rel.rina, 'kuning') + '</div>';

    if (r.status === 'aktif') {
      const mt = E.maksTugas(S);
      for (let slot = 0; slot < mt; slot++) {
        h += '<h3>' + (mt > 1 ? 'Tugas ' + (slot + 1) : 'Tugas hari ini') + '</h3>';
        h += '<div class="tugas-grid">';
        D.URUT_TUGAS.forEach(function (tid) {
          const t = D.TUGAS[tid];
          const aktif = r.tugas[slot] === tid;
          const dipakaiLain = r.tugas.indexOf(tid) >= 0 && r.tugas[slot] !== tid;
          h += '<button class="tugas-btn' + (aktif ? ' aktif' : '') + '" data-act="tugas" data-slot="' + slot + '" data-tugas="' + tid + '"' + (bisa ? '' : ' disabled') + ' aria-pressed="' + aktif + '">';
          h += '<span class="t-ikon" aria-hidden="true">' + t.ikon + '</span><b>' + t.nama + '</b><small>' + esc(t.ket) + '</small><small>Moral ' + tanda(t.moral) + (dipakaiLain ? ' · dipakai di slot lain' : '') + '</small></button>';
        });
        h += '</div>';
      }
      if (!bisa) h += '<p class="catatan-kecil">Tugas diatur setiap pagi.</p>';
    }

    h += '<h3>Bonus hubungan</h3><ul class="bonus-daftar">';
    h += '<li class="' + (S.rel.rina >= 60 ? 'aktif' : '') + '">' + (S.rel.rina >= 60 ? '✅' : '🔒') + ' 60: ' + esc(D.TOKOH.rina.bonus60) + '</li>';
    h += '<li class="' + (S.rel.rina >= 85 ? 'aktif' : '') + '">' + (S.rel.rina >= 85 ? '✅' : '🔒') + ' 85: ' + esc(D.TOKOH.rina.bonus85) + '</li>';
    h += '</ul>';
    if (penuh && S.fase === 'pagi') h += '<button class="btn btn-utama btn-blok" style="margin-top:10px" data-act="tab" data-tab="hari">🏪 Kembali ke Persiapan Pagi</button>';
    h += '</section>';
    return h;
  }

  /* ---------- Siang: papan gosip ---------- */

  function panelSiang() {
    let h = '<section class="panel">' + langkahFase();
    h += '<h2 style="margin-top:10px">☀️ Papan Gosip</h2>';
    const bv = E.biayaVerif(S);
    h += '<p class="sub">Aksi tersisa <b>' + S.aksi + '</b> dari ' + S.aksiMaks + '. Verifikasi ' + (bv ? bv + ' uang' : 'gratis') + ', investigasi ' + E.biayaInvest(S) + ' uang. Kartu yang tidak ditangani akan menyebar sendiri saat warung tutup.</p>';
    h += '<div class="legenda">' +
      '<span>🔍 <b>Verifikasi</b>: ungkap status dan petunjuk pertama.</span>' +
      '<span>🕵️ <b>Investigasi</b>: petunjuk kedua, faksi terdampak, pengaruh +1.</span>' +
      '<span>📣 <b>Sebarkan</b>: pilih saluran, penyebaran naik.</span>' +
      '<span>🤫 <b>Redam</b>: penyebaran turun, panas -8, pelanggan hari ini -1.</span>' +
      '<span>🙈 <b>Abaikan</b>: tanpa aksi, penyebaran naik, panas +3.</span>' +
      '<span>🚨 Penyebaran 100 = krisis, panas naik 15 sampai 25.</span>' +
      '</div>';
    if (E.musyawarahTersedia(S)) {
      h += '<div class="kotak-info hijau" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span>🏛️ Ruang Musyawarah siap dipakai sekali: panas -20.</span><button class="btn btn-kecil btn-utama" data-act="musyawarah"' + (S.aksi < 1 ? ' disabled' : '') + '>Gelar Musyawarah (1⚡)</button></div>';
    }
    h += '</section>';
    h += '<div class="papan">';
    S.papan.forEach(function (c, i) { h += kartuGosip(c, i); });
    h += '</div>';
    const sisa = S.papan.filter(function (c) { return !c.ditangani; }).length;
    h += '<section class="panel">';
    if (sisa) h += '<p class="sub" style="margin:0 0 10px">' + sisa + ' kartu belum ditangani dan akan menyebar sendiri.</p>';
    h += '<button class="btn btn-utama btn-besar" data-act="tutup">🌇 Tutup Warung dan Hitung Hari</button></section>';
    return h;
  }

  function kartuGosip(c, i) {
    const k = E.KARTU[c.id];
    const st = D.STATUS[k.status];
    let h = '<article class="gk' + (c.ditangani ? ' selesai' : '') + (c.krisis ? ' krisis' : '') + '">';
    h += '<div class="gk-atas"><span>Sumber: <span class="gk-sumber">' + esc(namaSumber(k.sumber)) + '</span></span><span class="gk-intensitas" title="Intensitas ' + k.intensitas + '">' + '🔥'.repeat(k.intensitas) + ' <small>Int. ' + k.intensitas + '</small></span></div>';
    h += '<h3>' + esc(k.judul) + '</h3>';
    let lc = '';
    if (c.ulang) lc += '<span class="lencana kuning">🔁 Muncul lagi</span>';
    if (k.eksklusif) lc += '<span class="lencana ungu">⭐ Eksklusif</span>';
    if (k.tokoh) lc += '<span class="lencana">Menyebut: ' + D.TOKOH[k.tokoh].ikon + ' ' + D.TOKOH[k.tokoh].nama + '</span>';
    lc += c.invest ? '<span class="lencana biru">Faksi terdampak: ' + D.FAKSI[k.faksi].ikon + ' ' + D.FAKSI[k.faksi].nama + '</span>' : '<span class="lencana">Faksi terdampak: ?</span>';
    if (c.krisis) lc += '<span class="lencana bata">🚨 Krisis</span>';
    h += '<div class="gk-lencana">' + lc + '</div>';
    h += '<p class="gk-isi">' + esc(k.isi) + '</p>';
    const sb = c.sebaran;
    h += '<div class="gk-sebar"><span>Penyebaran</span>' + meter(sb, sb >= 80 ? 'bata' : (sb >= 50 ? 'kuning' : '')) + '<b>' + bulat(sb) + '/100</b></div>';
    h += '<div class="gk-status">Status: ';
    if (c.verif) h += '<span class="status ' + st.kelas + '">✔️ ' + st.nama + '</span>';
    else if (c.petunjukWarga) {
      const dari = D.TOKOH[c.petunjukWarga.dari] ? D.TOKOH[c.petunjukWarga.dari].nama : 'warga';
      h += '<span class="status st-kira">🤔 Kata ' + esc(dari) + ': kemungkinan ' + D.STATUS[c.petunjukWarga.status].nama + '</span><span class="condong">' + esc(D.STATUS[c.petunjukWarga.status].condong) + ' Petunjuk warga kadang meleset.</span>';
    } else h += '<span class="status st-gelap">❔ Belum diketahui</span>';
    h += '</div>';
    h += '<ul class="gk-pet">';
    h += c.pet[0] ? '<li>🔎 ' + esc(k.petunjuk[0]) + '</li>' : '<li class="kunci">🔒 Petunjuk pertama: terbuka lewat verifikasi.</li>';
    h += c.pet[1] ? '<li>🕵️ ' + esc(k.petunjuk[1]) + '</li>' : '<li class="kunci">🔒 Petunjuk kedua: terbuka lewat investigasi.</li>';
    h += '</ul>';
    if (c.ditangani) {
      let lb = '';
      if (c.ditangani === 'sebarkan') lb = '📣 Disebarkan lewat ' + D.SALURAN[c.saluran].nama;
      else if (c.ditangani === 'redam') lb = '🤫 Diredam';
      else lb = c.otomatis ? '🌬️ Menyebar sendiri' : '🙈 Diabaikan';
      h += '<div class="gk-hasil"><b>' + lb + '</b>' + esc(c.hasil) + '</div>';
    } else {
      const habis = S.aksi < 1;
      const bv = E.biayaVerif(S);
      const bi = E.biayaInvest(S);
      h += '<div class="gk-aksi">';
      h += '<button class="btn" data-act="verif" data-i="' + i + '"' + (c.verif || habis || S.uang < bv ? ' disabled' : '') + '>🔍 Verifikasi<small>' + (c.verif ? 'sudah' : '1⚡ · ' + (bv ? bv + '💰' : 'gratis')) + '</small></button>';
      h += '<button class="btn" data-act="invest" data-i="' + i + '"' + (c.invest || habis || S.uang < bi ? ' disabled' : '') + '>🕵️ Investigasi<small>' + (c.invest ? 'sudah' : '1⚡ · ' + bi + '💰') + '</small></button>';
      h += '<button class="btn btn-sebar" data-act="sebar" data-i="' + i + '"' + (habis ? ' disabled' : '') + '>📣 Sebarkan<small>1⚡ · pilih saluran</small></button>';
      h += '<button class="btn btn-redam" data-act="redam" data-i="' + i + '"' + (habis ? ' disabled' : '') + '>🤫 Redam<small>1⚡</small></button>';
      h += '<button class="btn lebar" data-act="abaikan" data-i="' + i + '">🙈 Abaikan<small>tanpa aksi</small></button>';
      h += '</div>';
    }
    h += '</article>';
    return h;
  }

  function modalSebarkan(i) {
    const c = S.papan[i];
    if (!c || c.ditangani) return;
    const k = E.KARTU[c.id];
    let isi = '<p><b>' + esc(k.judul) + '</b></p>';
    if (c.verif) {
      const st = D.STATUS[k.status];
      isi += '<p>Status terverifikasi: <span class="status ' + st.kelas + '">' + st.nama + '</span>. Efek status: ' + chips(daftarEfek(st.sebar)).replace('<div class="chips">', '<span class="chips" style="display:inline-flex">').replace(/<\/div>$/, '</span>') + '</p>';
      if (k.status === 'benar') isi += '<p class="catatan-kecil">Menyebarkan kabar benar yang sudah dicek: reputasi faksi terkait +4.</p>';
    } else {
      isi += '<p>Status belum pasti. Efeknya tergantung kebenaran gosip:</p><table class="tabel-status">';
      URUT_STATUS.forEach(function (sid) {
        isi += '<tr><td><span class="status ' + D.STATUS[sid].kelas + '">' + D.STATUS[sid].nama + '</span></td><td>' + chips(daftarEfek(D.STATUS[sid].sebar)) + '</td></tr>';
      });
      isi += '</table>';
      isi += '<p class="catatan-kecil">Menyebarkan gosip salah juga menurunkan reputasi faksi terkait 8.</p>';
    }
    if (k.tokoh) isi += '<p class="catatan-kecil">Gosip ini menyebut ' + D.TOKOH[k.tokoh].nama + ': hubungan -5.</p>';
    isi += '<p class="catatan-kecil">Penyebaran sekarang ' + bulat(c.sebaran) + '. Kalau mencapai 100, terjadi krisis.</p>';
    const pilihan = D.URUT_SALURAN.map(function (ch) {
      const x = D.SALURAN[ch];
      const admin = ch === 'wa' && E.punya(S, 'admin');
      const naik = x.sebaran + (k.intensitas - 1) * 5 - (admin ? 5 : 0);
      const ef = [];
      if (x.pelanggan) ef.push({ k: 'pelanggan', v: x.pelanggan });
      ef.push({ k: 'panas', v: x.panas - (admin ? 3 : 0) });
      if (x.pengaruh + (admin ? 1 : 0)) ef.push({ k: 'pengaruh', v: x.pengaruh + (admin ? 1 : 0) });
      if (x.lama) ef.push({ k: 'faksi.lama', v: x.lama });
      const jadi = Math.min(100, c.sebaran + naik);
      return {
        label: x.ikon + ' ' + x.nama,
        html: '<span class="ket">Penyebaran +' + naik + ' (jadi ' + jadi + (jadi >= 100 ? ', KRISIS' : '') + ')</span>' + chips(ef),
        aksi: function () { tutupModal(); aksiSebar(i, ch); }
      };
    });
    bukaModal({ judul: 'Sebarkan lewat mana?', isi: isi, pilihan: pilihan, tombol: [{ label: 'Batal', aksi: tutupModal }] });
  }

  function aksiSebar(i, ch) {
    const r = E.aksiSebarkan(S, i, ch);
    if (r.ok) {
      const c = S.papan[i];
      const ungkap = c && !c.verif ? ' Ternyata gosip ini ' + D.STATUS[r.status].nama.toLowerCase() + '.' : '';
      lakukan(r, { teks: r.teks + ungkap });
    } else lakukan(r);
  }

  /* ---------- Sore ---------- */

  function panelSore() {
    const R = S.ringkasan;
    let h = '<section class="panel">' + langkahFase();
    h += '<h2 style="margin-top:10px">🌇 Ringkasan Hari ' + R.hari + '</h2>';
    const tag = R.tagihan ? R.tagihan.total : 0;
    h += '<div class="uang-baris">';
    h += '<div class="sb"><span>Pendapatan</span><b class="naik-teks">+' + R.pendapatan + '</b></div>';
    h += '<div class="sb"><span>Belanja stok</span><b class="turun-teks">-' + R.belanja + '</b></div>';
    h += '<div class="sb"><span>Tagihan pagi</span><b class="turun-teks">-' + tag + '</b></div>';
    h += '<div class="sb"><span>Pelanggan datang</span><b>' + R.pengunjung.total + '</b></div>';
    h += '</div>';
    h += '<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Menu</th><th>Stok</th><th>Permintaan</th><th>Terjual</th><th>Harga</th><th>Pendapatan</th><th>Sisa</th></tr></thead><tbody>';
    R.penjualan.forEach(function (p) {
      const m = D.MENU[p.item];
      h += '<tr><td>' + m.ikon + ' ' + m.nama + '</td><td>' + p.stokAwal + '</td><td>' + p.permintaan + '</td><td>' + p.terjual + (p.kurang > 0 ? ' <span class="turun-teks">(-' + p.kurang + ')</span>' : '') + '</td><td>' + p.harga + '</td><td>' + p.pendapatan + '</td><td>' + (p.terbuang ? '<span class="turun-teks">' + p.terbuang + ' basi</span>' : p.sisa) + '</td></tr>';
    });
    h += '<tr class="total"><td>Total</td><td></td><td></td><td></td><td></td><td>' + R.pendapatan + '</td><td></td></tr>';
    h += '</tbody></table></div>';
    h += '<p class="catatan-kecil">Pelanggan: Keluarga ' + R.pengunjung.seg.keluarga + ', Anak Muda ' + R.pengunjung.seg.muda + ', Pekerja ' + R.pengunjung.seg.pekerja + '.</p>';
    if (R.catatan.length) {
      h += '<div class="kotak-info kuning">' + R.catatan.map(esc).join('<br>') + '</div>';
    }
    h += '</section>';

    if (R.gosipSendiri.length || R.krisis.length) {
      h += '<section class="panel"><h2>🌬️ Gosip Hari Ini</h2>';
      if (R.gosipSendiri.length) {
        h += '<h3>Menyebar sendiri karena tidak ditangani</h3><ul class="log-hari">';
        R.gosipSendiri.forEach(function (g) {
          h += '<li class="' + (g.krisis ? 'krisis' : 'buruk') + '"><b>' + esc(g.judul) + '</b>' + (g.krisis ? ' 🚨 jadi krisis' : '') + '<br>' + esc(g.teks) + chips(g.perubahan) + '</li>';
        });
        h += '</ul>';
      }
      if (R.krisis.length) {
        h += '<h3>🚨 Krisis</h3><div class="kotak-info merah">' + R.krisis.map(function (j) { return 'Gosip "' + esc(j) + '" meledak ke seluruh kampung.'; }).join('<br>') + (S.endingTertunda ? '' : '<br>Kamu harus menanganinya malam ini.') + '</div>';
      }
      h += '</section>';
    }

    h += '<section class="panel"><h2>📈 Perubahan Hari Ini</h2>';
    if (R.perubahan.length) {
      h += '<div class="perubahan-grid">';
      R.perubahan.forEach(function (p) {
        const d = p.ke - p.dari;
        const baik = p.label === 'Panas kampung' ? d < 0 : d > 0;
        h += '<div class="pr"><span>' + p.ikon + ' ' + esc(p.label) + '</span><span class="angka">' + p.dari + ' → ' + p.ke + ' <span class="' + (baik ? 'naik-teks' : 'turun-teks') + '">(' + tanda(d) + ')</span></span></div>';
      });
      h += '</div>';
    } else h += '<p class="sub">Tidak ada perubahan berarti hari ini.</p>';
    const logHari = S.log.filter(function (l) { return l.h === R.hari && l.f !== 'malam'; });
    if (logHari.length) {
      h += '<h3>📜 Catatan kejadian</h3><ul class="log-hari">';
      logHari.forEach(function (l) { h += '<li class="' + l.j + '">' + esc(l.t) + '</li>'; });
      h += '</ul>';
    }
    h += '</section>';

    h += '<section class="panel">';
    if (S.endingTertunda) {
      const en = D.ENDING[S.endingTertunda];
      let alasan = '';
      if (S.endingTertunda === 'bangkrut') alasan = 'Uangmu di bawah 0 saat warung tutup.';
      else if (S.endingTertunda === 'pecah') alasan = 'Panas kampung mencapai 100.';
      else if (S.endingTertunda === 'sepi') alasan = 'Tidak ada lagi yang percaya pada warungmu.';
      else alasan = 'Hari ke-14 sudah berakhir. Saatnya melihat apa yang terjadi pada warung dan kampungmu.';
      h += '<div class="kotak-info ' + (en.jenis === 'gagal' ? 'merah' : 'hijau') + '">' + esc(alasan) + '</div>';
      h += '<button class="btn btn-kuning btn-besar" style="margin-top:12px" data-act="lihat-ending">📖 Lihat Akhir Cerita</button>';
    } else {
      if (S.uang < 40) h += '<div class="kotak-info merah" style="margin-bottom:10px">Uang menipis. Tagihan besok pagi ' + E.tagihanPagi(S).total + '.</div>';
      h += '<button class="btn btn-utama btn-besar" data-act="malam">🌙 Lanjut ke Malam</button>';
    }
    h += '</section>';
    return h;
  }

  /* ---------- Malam ---------- */

  function panelMalam() {
    let h = '<section class="panel">' + langkahFase();
    h += '<h2 style="margin-top:10px">🌙 Malam Hari ' + S.hari + '</h2>';
    h += '<p class="sub">Warung sudah sepi. Tanggapi kejadian malam, belanjakan uang untuk upgrade (paling banyak ' + D.UPGRADE_PER_MALAM + '), lalu tidur.</p>';
    h += '</section>';
    S.eventMalam.forEach(function (ev, idx) {
      const pl = E.pilihanEventMalam(S, ev);
      if (ev.jenis === 'krisis') {
        const k = E.KARTU[ev.kartu];
        h += kartuEvent(D.KRISIS.nama + ': ' + k.judul, D.KRISIS.ikon, 'Harus ditangani', D.KRISIS.teks.replace('{judul}', k.judul), pl, ev.dipilih, 'ev-malam', idx, 'krisis');
      } else if (ev.jenis === 'tokoh') {
        const e = E.EVT[ev.id];
        h += kartuEvent(e.nama, e.ikon, 'Cerita warga: ' + D.TOKOH[e.tokoh].nama, e.teks, pl, ev.dipilih, 'ev-malam', idx, '');
      } else {
        const e = E.EV[ev.id];
        h += kartuEvent(e.nama, e.ikon, 'Kejadian malam', e.teks, pl, ev.dipilih, 'ev-malam', idx, '');
      }
    });
    if (E.musyawarahBesarTersedia(S)) {
      h += '<section class="panel"><h2>🏛️ Musyawarah Besar</h2><p class="sub">Tawaran Bu RT masih berlaku sekali: panas -20, Warga Lama +3, pengaruh +2.</p><button class="btn btn-utama" style="margin-top:10px" data-act="musyawarah-besar">Gelar Musyawarah Besar</button></section>';
    }
    h += panelUpgrade();
    const beres = E.malamBeres(S);
    h += '<section class="panel">';
    if (!beres) h += '<p class="sub" style="margin:0 0 10px">Tanggapi dulu semua kejadian malam ini.</p>';
    h += '<button class="btn btn-utama btn-besar" data-act="tidur"' + (beres ? '' : ' disabled') + '>😴 Tidur dan Lanjut ke Hari ' + (S.hari + 1) + '</button>';
    h += '<p class="catatan-kecil">Permainan tersimpan otomatis.</p>';
    h += '</section>';
    return h;
  }

  /* ---------- Upgrade ---------- */

  function panelUpgrade() {
    const malam = S.fase === 'malam';
    let h = '<section class="panel"><h2>🛠️ Toko Upgrade</h2>';
    if (malam) h += '<p class="sub">Jatah malam ini: <b>' + (D.UPGRADE_PER_MALAM - S.upgradeMalam) + '</b> dari ' + D.UPGRADE_PER_MALAM + '. Uang: <b>' + bulat(S.uang) + '</b>. Harga dipengaruhi reputasi faksi.</p>';
    else h += '<p class="sub">Toko upgrade buka di malam hari. Harga dipengaruhi reputasi faksi.</p>';
    D.URUT_KATEGORI.forEach(function (kat) {
      const K = D.KATEGORI_UPGRADE[kat];
      h += '<h3>' + K.ikon + ' ' + K.nama + ' <small class="sub">· harga mengikuti reputasi ' + D.FAKSI[K.faksiHarga].nama + '</small></h3>';
      h += '<div class="upg-grid">';
      D.UPGRADE.filter(function (u) { return u.kategori === kat; }).forEach(function (u) {
        const milik = E.punya(S, u.id);
        const harga = E.hargaUpgrade(S, u.id);
        const cek = E.cekUpgrade(S, u.id);
        h += '<div class="upg' + (milik ? ' dimiliki' : '') + '"><span class="upg-ikon" aria-hidden="true">' + u.ikon + '</span><b>' + esc(u.nama) + '</b><p>' + esc(u.efek) + (u.syaratPengaruh ? ' Butuh pengaruh ' + u.syaratPengaruh + '.' : '') + '</p>';
        h += '<div class="upg-bawah">';
        if (milik) h += '<span class="harga">✅ Dimiliki</span>';
        else {
          h += '<span class="harga">' + (harga !== u.harga ? '<s>' + u.harga + '</s>' : '') + '💰 ' + harga + '</span>';
          if (malam) h += '<span style="text-align:right">' + (cek.ok ? '' : '<span class="alasan">' + esc(cek.alasan) + '</span> ') + '<button class="btn btn-kecil btn-utama" data-act="upgrade" data-id="' + u.id + '"' + (cek.ok ? '' : ' disabled') + '>Beli</button></span>';
          else if (u.syaratPengaruh && S.pengaruh < u.syaratPengaruh) h += '<span class="alasan">Butuh pengaruh ' + u.syaratPengaruh + '</span>';
        }
        h += '</div></div>';
      });
      h += '</div>';
    });
    h += '</section>';
    return h;
  }

  /* ---------- Warga ---------- */

  function panelWarga() {
    let h = '<section class="panel"><h2>🏘️ Warga Kampung Melati</h2><p class="sub">Hubungan 0 sampai 100. Bonus terbuka di 60 dan 85.</p>';
    h += '<div class="warga-grid" style="margin-top:10px">';
    D.URUT_TOKOH.forEach(function (t) {
      const T = D.TOKOH[t];
      const v = S.rel[t];
      const tier = (t === 'rina' && S.rina.status === 'keluar') ? 'keluar' : E.statusRel(v);
      h += '<div class="warga"><div class="warga-kepala"><span class="avatar" aria-hidden="true">' + T.ikon + '</span><div><b>' + T.nama + '</b><small>' + esc(T.peran) + '</small></div></div>';
      h += '<div class="baris-meter"><span class="nama">Hubungan</span><span class="nilai">' + bulat(v) + '</span>' + meter(v, v >= 85 ? '' : (v >= 60 ? 'kuning' : 'bata')) + '</div>';
      h += '<ul class="bonus-daftar">';
      h += '<li class="' + (v >= 60 ? 'aktif' : '') + '">' + (v >= 60 ? '✅' : '🔒') + ' 60: ' + esc(T.bonus60) + '</li>';
      h += '<li class="' + (v >= 85 ? 'aktif' : '') + '">' + (v >= 85 ? '✅' : '🔒') + ' 85: ' + esc(T.bonus85) + '</li>';
      h += '</ul>';
      h += '<p class="status-teks">' + esc(T.status[tier]) + '</p>';
      h += '</div>';
    });
    h += '</div>';
    h += '<h3>Faksi</h3>';
    D.URUT_FAKSI.forEach(function (f) {
      h += '<div class="baris-meter"><span class="nama">' + D.FAKSI[f].ikon + ' ' + D.FAKSI[f].nama + '</span><span class="nilai">' + bulat(S.faksi[f]) + '</span>' + meter(S.faksi[f], 'biru') + '<span class="ket">' + esc(D.FAKSI[f].desk) + '</span></div>';
    });
    h += '</section>';
    return h;
  }

  /* ---------- Catatan ---------- */

  function panelCatatan() {
    let h = '<section class="panel catatan-hari"><h2>📜 Catatan Warung</h2><p class="sub">Semua kejadian penting, terbaru di atas.</p>';
    for (let hari = S.hari; hari >= 1; hari--) {
      const l = S.log.filter(function (x) { return x.h === hari; });
      if (!l.length) continue;
      h += '<h3>Hari ' + hari + '</h3><ul class="log-hari">';
      l.slice().reverse().forEach(function (x) { h += '<li class="' + x.j + '">' + esc(x.t) + '</li>'; });
      h += '</ul>';
    }
    h += '</section>';
    return h;
  }

  /* ---------- Ending ---------- */

  function layarEnding() {
    const e = S.ending;
    const en = D.ENDING[e.id];
    const jenis = en.jenis === 'utama' ? 'Ending utama' : (en.jenis === 'gagal' ? 'Ending gagal' : 'Ending umum');
    let h = '<div class="ending">';
    h += '<section class="panel end-kepala"><div class="end-ikon" aria-hidden="true">' + en.ikon + '</div><p class="end-jenis">' + jenis + ' · Hari ' + e.hari + ' dari ' + D.HARI_MAKS + '</p><h1>' + esc(en.judul) + '</h1><p class="end-desk">' + esc(en.desk) + '</p></section>';
    h += '<section class="panel"><h2>📊 Statistik Akhir</h2><div class="end-stat">';
    h += '<div class="sb' + (e.uang < 0 ? ' minus' : '') + '"><span>💰 Uang</span><b>' + bulat(e.uang) + '</b></div>';
    h += '<div class="sb"><span>👥 Pelanggan</span><b>' + e.pelanggan + '</b></div>';
    h += '<div class="sb"><span>🤝 Percaya</span><b>' + bulat(e.kepercayaan) + '</b></div>';
    h += '<div class="sb"><span>🔥 Panas</span><b>' + bulat(e.panas) + '</b></div>';
    h += '<div class="sb"><span>⭐ Pengaruh</span><b>' + bulat(e.pengaruh) + '</b></div>';
    h += '<div class="sb"><span>📅 Hari</span><b>' + e.hari + '</b></div>';
    h += '</div>';
    h += '<div class="perubahan-grid" style="margin-top:10px">';
    D.URUT_FAKSI.forEach(function (f) { h += '<div class="pr"><span>' + D.FAKSI[f].ikon + ' Reputasi ' + D.FAKSI[f].nama + '</span><span class="angka">' + bulat(e.faksi[f]) + '</span></div>'; });
    const st = S.statistik;
    h += '<div class="pr"><span>📣 Gosip disebar</span><span class="angka">' + st.disebar + (st.salahDisebar ? ' (' + st.salahDisebar + ' ternyata salah)' : '') + '</span></div>';
    h += '<div class="pr"><span>🤫 Gosip diredam</span><span class="angka">' + st.diredam + '</span></div>';
    h += '<div class="pr"><span>🔍 Verifikasi / 🕵️ Investigasi</span><span class="angka">' + st.diverifikasi + ' / ' + st.diinvestigasi + '</span></div>';
    h += '<div class="pr"><span>🚨 Krisis</span><span class="angka">' + st.krisis + '</span></div>';
    h += '<div class="pr"><span>🧾 Total penjualan</span><span class="angka">' + st.pendapatan + '</span></div>';
    h += '</div></section>';

    h += '<section class="panel"><h2>🏘️ Kabar Para Warga</h2><ul class="end-warga">';
    D.URUT_TOKOH.forEach(function (t) {
      const T = D.TOKOH[t];
      const tier = (t === 'rina' && e.rinaStatus === 'keluar') ? 'keluar' : E.statusRel(e.rel[t]);
      h += '<li><span aria-hidden="true">' + T.ikon + '</span><span><b>' + T.nama + '</b> (' + bulat(e.rel[t]) + '): ' + esc(T.status[tier]) + '</span></li>';
    });
    h += '</ul></section>';

    h += '<section class="panel"><h2>🌙 Epilog Kampung</h2><ul class="end-warga">';
    D.URUT_FAKSI.forEach(function (f) {
      const teks = en.epilog[f][e.faksi[f] >= 50 ? 0 : 1];
      h += '<li><span aria-hidden="true">' + D.FAKSI[f].ikon + '</span><span><b>' + D.FAKSI[f].nama + ':</b> ' + esc(teks) + '</span></li>';
    });
    h += '</ul></section>';

    const terbuka = endingTerbuka();
    h += '<section class="panel"><h2>🔓 Ending Terbuka: ' + terbuka.length + ' dari ' + D.URUT_ENDING.length + '</h2><div class="chips-ending" style="justify-content:flex-start">';
    D.URUT_ENDING.forEach(function (id) {
      const ok = terbuka.indexOf(id) >= 0;
      h += '<span class="chip-end' + (ok ? ' terbuka' : '') + '">' + (ok ? D.ENDING[id].ikon + ' ' + esc(D.ENDING[id].judul) : '🔒 ???') + '</span>';
    });
    h += '</div><p class="catatan-kecil">Coba strategi lain untuk membuka akhir cerita yang berbeda.</p>';
    h += '<div class="end-tombol"><button class="btn btn-utama btn-besar" data-act="main-lagi">🔄 Main Lagi</button><button class="btn btn-besar" data-act="ke-awal">🏠 Layar Awal</button></div>';
    h += '</section></div>';
    return h;
  }

  /* ---------- Input ---------- */

  function konfirmasiMulaiBaru() {
    if (!bacaSave()) { mulaiBaru(); return; }
    bukaModal({
      judul: 'Mulai permainan baru?',
      isi: '<p>Simpanan yang ada akan dihapus dan tidak bisa dikembalikan.</p>',
      tombol: [
        { label: 'Batal', aksi: tutupModal },
        { label: 'Hapus dan mulai', kelas: 'btn-bahaya', aksi: function () { tutupModal(); mulaiBaru(); } }
      ]
    });
  }

  function modalSistem() {
    bukaModal({
      judul: 'Menu Permainan',
      isi: '<p class="sub">Hari ' + S.hari + ', ' + D.FASE[S.fase].nama + '. Permainan tersimpan otomatis setiap kali kamu bertindak.</p>',
      tombol: [
        { label: '⚙️ Pengaturan', aksi: function () { modalPengaturan(); } },
        { label: '📖 Cara Bermain', aksi: function () { modalCara(); } },
        { label: '🏠 Simpan dan ke Layar Awal', aksi: function () { tutupModal(); simpan(); S = null; render(); window.scrollTo(0, 0); } },
        { label: '🆕 Mulai Ulang dari Hari 1', kelas: 'btn-bahaya', aksi: function () { pastikanNama(konfirmasiMulaiBaru); } },
        { label: 'Tutup', kelas: 'btn-utama', aksi: tutupModal }
      ]
    });
  }

  /* ---------- Nama panggilan dan Pengaturan ---------- */

  // Kartu nama panggilan (permintaan pemilik 13 Des 2026, logika di nama.js). Sebelum main ia
  // wajib: tanpa Batal, Esc dan latar tidak menutupnya, Lanjut aktif mulai 2 karakter. Dari
  // Pengaturan ia mengubah nama dan bisa dibatalkan. Simpanan permainan tidak disentuh.
  function modalNama(wajib, selesai) {
    const N = window.WG_NAMA;
    const ada = N.muat();
    let isi = '';
    if (wajib) isi += '<p>Mau dipanggil apa? Isi nama panggilan untuk mulai main.</p>';
    isi += '<form class="form-nama" id="form-nama"><input id="input-nama" class="input-nama" type="text" maxlength="' + N.MAKS + '" placeholder="' + N.MIN + ' sampai ' + N.MAKS + ' karakter" aria-label="Nama panggilan" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="' + esc(ada ? ada.name : '') + '"></form>';
    isi += '<p class="catatan-kecil">Hanya untuk statistik pemain. Hanya developer yang melihatnya, dan bisa diubah di Pengaturan.</p>';
    const input = function () { return document.getElementById('input-nama'); };
    const simpanNama = function () {
      const nama = N.bersihkan(input().value);
      if (!N.sah(nama)) return;
      N.simpan(nama);
      N.sinkron();
      tutupModal();
      selesai(true);
    };
    const tombol = [];
    if (!wajib) tombol.push({ label: 'Batal', aksi: function () { tutupModal(); selesai(false); } });
    tombol.push({ label: wajib ? 'Lanjut' : 'Simpan', kelas: 'btn-utama simpan-nama', aksi: simpanNama });
    bukaModal({ judul: 'Nama panggilanmu', isi: isi, tombol: tombol, bisaTutup: !wajib });
    const tombolSimpan = el.modalKotak.querySelector('.simpan-nama');
    const perbarui = function () { tombolSimpan.disabled = !N.sah(N.bersihkan(input().value)); };
    input().addEventListener('input', perbarui);
    document.getElementById('form-nama').addEventListener('submit', function (ev) { ev.preventDefault(); simpanNama(); });
    perbarui();
    input().focus({ preventScroll: true });
  }

  // Menjalankan `lalu` begitu perangkat ini punya nama panggilan: langsung kalau sudah ada, atau
  // setelah pemain mengisi kartu wajib. Membungkus setiap jalan masuk ke permainan.
  function pastikanNama(lalu) {
    if (window.WG_NAMA.muat()) { lalu(); return; }
    modalNama(true, function (ok) { if (ok) lalu(); });
  }

  // Pengaturan: nama panggilan, dukungan lewat Ko-fi dan Trakteer (selalu berdua), dan catatan
  // penyimpanan serta statistik. Bisa dibuka dari layar judul dan saat main.
  function modalPengaturan() {
    const ada = window.WG_NAMA.muat();
    let isi = '<div class="set-baris"><div><b>Nama panggilan</b><span class="nama-kini">' + (ada ? esc(ada.name) : 'Belum diisi') + '</span></div><button class="btn btn-kecil ubah-nama">' + (ada ? 'Ubah' : 'Isi') + '</button></div>';
    isi += '<div class="set-baris set-dukung"><div><b>Dukung pembuatnya</b><span>Game ini gratis. Kalau suka, kamu bisa dukung pembuatnya lewat Ko-fi atau Trakteer.</span></div><div class="tautan-dukung"><a class="btn btn-kecil" href="' + D.TAUTAN_KOFI + '" target="_blank" rel="noopener">Ko-fi</a><a class="btn btn-kecil" href="' + D.TAUTAN_TRAKTEER + '" target="_blank" rel="noopener">Trakteer</a></div></div>';
    if (sudahMain()) {
      isi += '<div class="set-baris"><div><b>Review</b><span>Bagikan pendapatmu soal game ini. Hanya pembuatnya yang membaca.</span></div><button class="btn btn-kecil buka-review">' + (muatReview() ? 'Ubah review' : 'Tulis review') + '</button></div>';
    }
    isi += '<p class="catatan-kecil">Progres permainanmu hanya tersimpan di browser ini.</p>';
    isi += '<p class="catatan-kecil">Setiap kunjungan dihitung untuk statistik kami: jenis perangkat dan perkiraan kota. Alamat IP tidak disimpan.</p>';
    isi += '<p class="catatan-kecil">Kalau kamu menjawab Boleh di kartu lokasi, lokasi kasarmu (sekitar 1 km) juga dihitung.</p>';
    isi += '<p class="catatan-kecil">Nama panggilanmu juga ikut tersimpan di statistik ini. Hanya developer yang melihatnya.</p>';
    bukaModal({ judul: '⚙️ Pengaturan', isi: isi, tombol: [{ label: 'Selesai', kelas: 'btn-utama', aksi: tutupModal }] });
    const ubah = el.modalKotak.querySelector('.ubah-nama');
    ubah.setAttribute('data-modal', String(modalAksi.push(function () {
      modalNama(false, function () { modalPengaturan(); });
    }) - 1));
    const tombolReview = el.modalKotak.querySelector('.buka-review');
    if (tombolReview) tombolReview.setAttribute('data-modal', String(modalAksi.push(function () { modalReview(); }) - 1));
  }

  /* ---------- Review pemain ---------- */

  // Form review (permintaan pemilik 13 Des 2026), meniru The Last Shift (src/review.ts dan
  // src/ui/review.ts). Hanya dari baris Review di Pengaturan, setelah pernah main; tanpa pop-up dan
  // tidak di layar ending. Review hanya dibaca pemilik di laporan-game, tidak pernah ditampilkan di
  // game atau tempat publik. Satu review per perangkat: kirim lagi menggantikan yang lama. Review
  // terakhir disimpan di `wg:review` untuk mengisi form lagi.
  const REVIEW_ENDPOINT = 'https://laporan-game.pages.dev/api/review';
  const KUNCI_REVIEW = 'wg:review';
  const REVIEW_TEKS_MAKS = 1000;
  const REVIEW_NAMA_MAKS = 30;
  const REVIEW_BATAS_MS = 15000;
  // Isi form yang belum terkirim, disimpan selama halaman ini terbuka.
  let draftReview = null;

  function sudahMain() {
    return !!S || !!bacaSave() || endingTerbuka().length > 0;
  }

  function skorSah(x) { return typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= 10; }

  function muatReview() {
    try {
      const d = JSON.parse(localStorage.getItem(KUNCI_REVIEW) || 'null');
      if (!d || d.v !== 1 || !skorSah(d.score)) return null;
      return {
        score: d.score,
        text: typeof d.text === 'string' ? d.text.slice(0, REVIEW_TEKS_MAKS) : '',
        name: typeof d.name === 'string' ? d.name.slice(0, REVIEW_NAMA_MAKS) : '',
        anonymous: d.anonymous === true
      };
    } catch (e) {
      return null;
    }
  }

  function simpanReview(body) {
    try {
      localStorage.setItem(KUNCI_REVIEW, JSON.stringify({ v: 1, score: body.score, text: body.text, name: body.name, anonymous: body.anonymous, sentAt: Date.now() }));
    } catch (e) { /* tidak merusak apa pun */ }
  }

  // Mengirim review dan mengembalikan hasilnya: sent, offline, busy (429), atau failed. Tidak pernah
  // melempar galat; batas waktu 15 detik.
  function kirimReview(body) {
    if (navigator.onLine === false) return Promise.resolve('offline');
    const abort = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(function () { if (abort) abort.abort(); }, REVIEW_BATAS_MS);
    // Teks JSON sebagai text/plain: permintaan sederhana, tanpa preflight.
    return fetch(REVIEW_ENDPOINT, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(body),
      signal: abort ? abort.signal : undefined
    }).then(function (r) {
      if (r.status === 204) return 'sent';
      if (r.status === 429) return 'busy';
      return 'failed';
    }).catch(function () { return 'failed'; }).then(function (hasil) { clearTimeout(timer); return hasil; });
  }

  const PESAN_REVIEW = {
    perluSkor: 'Pilih skor 1 sampai 10.',
    offline: 'Kamu sedang offline. Sambungkan internet lalu coba lagi.',
    busy: 'Lagi banyak review yang masuk. Coba lagi nanti.',
    failed: 'Review gagal dikirim. Coba lagi nanti.'
  };

  function modalReview() {
    const lama = muatReview();
    const f = draftReview ? Object.assign({}, draftReview) : (lama ? { score: lama.score, text: lama.text, name: lama.name, anonymous: lama.anonymous } : { score: null, text: '', name: '', anonymous: false });
    let isi = '<form class="form-review" id="form-review">';
    isi += '<p class="label-review" id="label-skor">Skor (1 sampai 10)</p><div class="skor-review" role="radiogroup" aria-labelledby="label-skor" aria-required="true">';
    for (let n = 1; n <= 10; n++) {
      isi += '<label class="skor-pilih"><input type="radio" name="skor-review" value="' + n + '"' + (f.score === n ? ' checked' : '') + '><span>' + n + '</span></label>';
    }
    isi += '</div>';
    isi += '<label class="field-review"><span class="label-review">Review (boleh kosong)</span><textarea class="input-nama teks-review" rows="4" maxlength="' + REVIEW_TEKS_MAKS + '" placeholder="Apa yang kamu suka? Apa yang bisa lebih baik?">' + esc(f.text) + '</textarea></label>';
    isi += '<label class="field-review"><span class="label-review">Nama</span><input type="text" class="input-nama nama-review" maxlength="' + REVIEW_NAMA_MAKS + '" placeholder="Namamu" autocomplete="off" value="' + esc(f.name) + '"' + (f.anonymous ? ' disabled' : '') + '></label>';
    isi += '<label class="cek-review"><input type="checkbox" class="anonim-review"' + (f.anonymous ? ' checked' : '') + '><span>Kirim sebagai anonim</span></label>';
    // Jebakan bot: tersembunyi dari orang dan pembaca layar, diisi bot pengisi form.
    isi += '<div class="jebakan-review" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>';
    isi += '<p class="catatan-kecil">Review hanya dibaca pembuat game dan tidak ditampilkan ke publik. Kalau dikirim lagi, review lamamu diganti.</p>';
    isi += '<p class="pesan-review" role="status" aria-live="polite"></p>';
    isi += '</form>';

    let mengirim = false;
    const q = function (sel) { return el.modalKotak.querySelector(sel); };
    const simpanDraft = function () { draftReview = Object.assign({}, f); };
    const katakan = function (t) { const p = q('.pesan-review'); if (p) p.textContent = t || ''; };
    const kirim = function () {
      if (mengirim) return;
      if (!skorSah(f.score)) {
        katakan(PESAN_REVIEW.perluSkor);
        const r = q('input[name="skor-review"]');
        if (r) r.focus({ preventScroll: true });
        return;
      }
      const K = window.WG_KUNJUNGAN;
      const body = {
        game: 'warung-gosip',
        device: K ? K.idPerangkat() : '',
        score: f.score,
        text: f.text.trim().slice(0, REVIEW_TEKS_MAKS),
        name: f.anonymous ? '' : f.name.trim().slice(0, REVIEW_NAMA_MAKS),
        anonymous: f.anonymous,
        version: D.VERSI_GAME,
        lang: 'id',
        website: q('input[name="website"]').value
      };
      mengirim = true;
      const tombolKirim = q('.kirim-review');
      tombolKirim.disabled = true;
      katakan('');
      kirimReview(body).then(function (hasil) {
        mengirim = false;
        // Jendela sudah ditutup atau diganti selama mengirim: tersimpan, tanpa pop-up.
        const masihTerbuka = !el.modal.hidden && q('#form-review');
        if (hasil !== 'sent') {
          if (masihTerbuka) { tombolKirim.disabled = false; katakan(PESAN_REVIEW[hasil]); }
          return;
        }
        simpanReview(body);
        draftReview = null;
        if (!masihTerbuka) return;
        bukaModal({
          judul: 'Review-mu',
          isi: '<p class="pesan-review" role="status">Terima kasih! Review-mu sudah terkirim.</p>',
          tombol: [{ label: 'Selesai', kelas: 'btn-utama', aksi: function () { modalPengaturan(); } }]
        });
      });
    };

    bukaModal({
      judul: 'Review-mu',
      isi: isi,
      tombol: [
        { label: 'Batal', aksi: function () { modalPengaturan(); } },
        { label: 'Kirim review', kelas: 'btn-utama kirim-review', aksi: kirim }
      ]
    });
    el.modalKotak.querySelectorAll('input[name="skor-review"]').forEach(function (r) {
      r.addEventListener('change', function () { f.score = parseInt(r.value, 10); simpanDraft(); katakan(''); });
    });
    q('.teks-review').addEventListener('input', function (ev) { f.text = ev.target.value; simpanDraft(); });
    q('.nama-review').addEventListener('input', function (ev) { f.name = ev.target.value; simpanDraft(); });
    q('.anonim-review').addEventListener('change', function (ev) { f.anonymous = ev.target.checked; q('.nama-review').disabled = f.anonymous; simpanDraft(); });
    q('#form-review').addEventListener('submit', function (ev) { ev.preventDefault(); });
    const awal = q('input[name="skor-review"]:checked') || q('input[name="skor-review"]');
    if (awal) awal.focus({ preventScroll: true });
  }

  function konfirmasiTutup() {
    const sisa = S.papan.filter(function (c) { return !c.ditangani; }).length;
    if (sisa > 0 && S.aksi > 0) {
      bukaModal({
        judul: 'Tutup warung sekarang?',
        isi: '<p>Masih ada <b>' + S.aksi + ' aksi</b> dan <b>' + sisa + ' kartu</b> yang belum ditangani. Kartu itu akan menyebar sendiri (panas +3 per kartu).</p>',
        tombol: [
          { label: 'Kembali', aksi: tutupModal },
          { label: 'Tutup warung', kelas: 'btn-utama', aksi: function () { tutupModal(); lakukan(E.tutupWarung(S), { diam: true }); } }
        ]
      });
    } else {
      lakukan(E.tutupWarung(S), { diam: true });
    }
  }

  function tangani(b) {
    const a = b.dataset.act;
    const i = b.dataset.i !== undefined ? parseInt(b.dataset.i, 10) : -1;
    switch (a) {
      case 'mulai': pastikanNama(konfirmasiMulaiBaru); break;
      case 'lanjut':
        pastikanNama(function () {
          const s = saveValid();
          if (s) { S = s; tab = 'hari'; statSebelum = null; faseSebelum = null; render(); window.scrollTo(0, 0); jadwalkanLokasi(); }
          else { toast('Tidak bisa melanjutkan', [], 'Simpanan tidak valid.', 'gagal'); render(); }
        });
        break;
      case 'cara': modalCara(); break;
      case 'pengaturan': modalPengaturan(); break;
      case 'sistem': modalSistem(); break;
      case 'tab':
        tab = b.dataset.tab;
        render();
        window.scrollTo(0, 0);
        break;
      case 'ev-pagi': lakukan(E.pilihEventPagi(S, parseInt(b.dataset.p, 10))); break;
      case 'ev-malam': lakukan(E.pilihEventMalam(S, i, parseInt(b.dataset.p, 10))); break;
      case 'beli': {
        const item = b.dataset.item;
        lakukan(E.aturBeli(S, item, S.beli[item] + parseInt(b.dataset.n, 10)), { diam: true });
        break;
      }
      case 'isi': lakukan(E.isiOtomatis(S, b.dataset.item), { diam: true }); break;
      case 'isi-semua': lakukan(E.isiOtomatis(S), { diam: true }); break;
      case 'harga': lakukan(E.aturHarga(S, b.dataset.item, b.dataset.lv), { diam: true }); break;
      case 'tugas': lakukan(E.aturTugas(S, parseInt(b.dataset.slot, 10), b.dataset.tugas), { diam: true }); break;
      case 'subuh': lakukan(E.aturSubuh(S, !S.subuh), { diam: true }); break;
      case 'buka': lakukan(E.bukaWarung(S), { teks: S.papan.length + ' kabar menunggu di papan gosip.' }); break;
      case 'verif': lakukan(E.aksiVerifikasi(S, i)); break;
      case 'invest': lakukan(E.aksiInvestigasi(S, i)); break;
      case 'sebar': modalSebarkan(i); break;
      case 'redam': lakukan(E.aksiRedam(S, i), { teks: '' }); break;
      case 'abaikan': lakukan(E.aksiAbaikan(S, i), { teks: '' }); break;
      case 'musyawarah': lakukan(E.aksiMusyawarah(S)); break;
      case 'tutup': konfirmasiTutup(); break;
      case 'malam': lakukan(E.keMalam(S), { diam: true }); break;
      case 'lihat-ending': lakukan(E.lihatEnding(S), { diam: true }); break;
      case 'upgrade': lakukan(E.beliUpgrade(S, b.dataset.id)); break;
      case 'musyawarah-besar': lakukan(E.musyawarahBesar(S)); break;
      case 'tidur': lakukan(E.tidur(S), { teks: 'Lampu kuning warung menyala lagi.' }); break;
      case 'main-lagi': pastikanNama(mulaiBaru); break;
      case 'ke-awal': S = null; render(); window.scrollTo(0, 0); break;
      default: break;
    }
  }

  document.addEventListener('click', function (ev) {
    const m = ev.target.closest('[data-modal]');
    if (m && !m.disabled) {
      const fn = modalAksi[parseInt(m.dataset.modal, 10)];
      if (fn) fn();
      return;
    }
    if (ev.target === el.modal && modalBisaTutup) { tutupModal(); return; }
    const b = ev.target.closest('[data-act]');
    if (!b || b.disabled) return;
    if (!el.modal.hidden && !el.modal.contains(b)) return;
    tangani(b);
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !el.modal.hidden && modalBisaTutup) tutupModal();
  });

  window.addEventListener('resize', function () {
    const kini = window.innerWidth >= 960;
    if (kini !== lebarDesktop) {
      lebarDesktop = kini;
      if (S && S.fase !== 'ending') render();
    }
  });

  // Mulai di layar awal.
  render();
})();
