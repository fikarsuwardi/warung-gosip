/*
 * Lokasi kasar pemain (permintaan pemilik 13 Des 2026; aturan laporan-game sejak 8 Des 2026: "Pakai
 * izin tapi optional"), meniru The Last Shift (the-last-shift/src/location.ts dan
 * src/ui/locationCard.ts). 15 detik setelah permainan dimulai, kartu kecil bertanya apakah game
 * boleh tahu kira-kira lokasi pemain, hanya untuk statistik. Izin lokasi browser baru diminta
 * setelah pemain menekan Boleh. Koordinat dibulatkan 2 desimal (sekitar 1 km) sebelum keluar dari
 * perangkat dan dikirim sekali ke laporan pribadi pemilik (https://laporan-game.pages.dev). Jawaban
 * apa pun disimpan (`wg:location`), jadi kartu tidak muncul lagi. Tidak pernah di itch.io; game
 * tidak menunggunya dan setiap kegagalan diabaikan.
 */
(function () {
  'use strict';

  const ENDPOINT = 'https://laporan-game.pages.dev/api/lokasi';
  const KUNCI = 'wg:location';
  const HOST_LIVE = 'warung-gosip.pages.dev';
  const HOST_ITCH = 'html-classic.itch.zone';
  const GAME_ID = 'warung-gosip';
  // Selama awal permainan pemain tidak diganggu.
  const JEDA_MS = 15000;
  // Ketukan yang jatuh tepat saat kartu muncul (dimaksudkan untuk yang ada di baliknya) diabaikan.
  const JAGA_MS = 350;
  // Lokasi kasar sudah cukup; posisi sampai sehari yang lalu pun boleh.
  const OPSI_GEO = { enableHighAccuracy: false, timeout: 15000, maximumAge: 24 * 60 * 60 * 1000 };

  let dijadwalkan = false;

  function muatJawaban() {
    try {
      const j = localStorage.getItem(KUNCI);
      return j === 'yes' || j === 'no' ? j : null;
    } catch (e) {
      return null;
    }
  }

  function simpanJawaban(j) {
    try { localStorage.setItem(KUNCI, j); } catch (e) { /* kartu tetap hilang */ }
  }

  // 2 desimal, sekitar 1 km.
  function bulatkan(x) { return Math.round(x * 100) / 100; }

  function isiKiriman(device, c) {
    const lat = c.latitude, lon = c.longitude, akurasi = c.accuracy;
    if (![lat, lon, akurasi].every(Number.isFinite)) return null;
    if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || akurasi < 0) return null;
    return { game: GAME_ID, device: device, lat: bulatkan(lat), lon: bulatkan(lon), akurasi: Math.round(akurasi) };
  }

  // Kartu hanya tampil di browser yang bisa memberi lokasi, tidak di itch.io, dan sampai dijawab.
  function bolehTanya() {
    return location.hostname !== HOST_ITCH && 'geolocation' in navigator && muatJawaban() === null;
  }

  // Hanya situs live yang mengirim; di tempat lain kartu bisa dicoba tanpa ada yang keluar.
  function bolehKirim() {
    return location.hostname === HOST_LIVE && !/[?&]debug=1(&|$)/.test(location.search);
  }

  function kirim(body) {
    try {
      // Teks JSON sebagai text/plain: permintaan sederhana, tanpa preflight.
      fetch(ENDPOINT, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(body),
        keepalive: true
      }).catch(function () { /* lokasi opsional */ });
    } catch (e) { /* lokasi opsional */ }
  }

  // Setelah Boleh: browser meminta izinnya sendiri, lalu posisi dikirim sekali (situs live saja).
  function cariLokasi() {
    try {
      navigator.geolocation.getCurrentPosition(function (pos) {
        const K = window.WG_KUNJUNGAN;
        if (!K) return;
        const body = isiKiriman(K.idPerangkat(), pos.coords);
        if (body && bolehKirim()) kirim(body);
      }, function () { /* ditolak atau gagal: diam saja */ }, OPSI_GEO);
    } catch (e) { /* lokasi opsional */ }
  }

  function aturJarakToast(tinggi) {
    document.documentElement.style.setProperty('--lokasi-h', tinggi ? (tinggi + 10) + 'px' : '0px');
  }

  function tampil() {
    if (muatJawaban() !== null) return;
    // Tidak muncul selama kartu nama atau jendela lain terbuka, atau di luar layar permainan.
    const modal = document.getElementById('modal');
    const game = document.getElementById('layar-game');
    if ((modal && !modal.hidden) || !game || game.hidden) { setTimeout(tampil, 3000); return; }

    const muncul = Date.now();
    const kartu = document.createElement('div');
    kartu.className = 'kartu-lokasi';
    kartu.setAttribute('role', 'group');
    kartu.setAttribute('aria-label', 'Izin lokasi');
    const teks = document.createElement('p');
    teks.textContent = 'Boleh tahu kira-kira lokasimu? Hanya untuk statistik pemain, disimpan kasar sekitar 1 km.';
    const aksi = document.createElement('div');
    aksi.className = 'kartu-lokasi-aksi';
    const jawab = function (j) {
      if (Date.now() - muncul < JAGA_MS) return;
      simpanJawaban(j);
      kartu.remove();
      aturJarakToast(0);
      if (j === 'yes') cariLokasi();
    };
    const tidak = document.createElement('button');
    tidak.type = 'button';
    tidak.className = 'btn btn-kecil';
    tidak.textContent = 'Tidak';
    tidak.addEventListener('click', function () { jawab('no'); });
    const boleh = document.createElement('button');
    boleh.type = 'button';
    boleh.className = 'btn btn-kecil btn-utama';
    boleh.textContent = 'Boleh';
    boleh.addEventListener('click', function () { jawab('yes'); });
    aksi.appendChild(tidak);
    aksi.appendChild(boleh);
    kartu.appendChild(teks);
    kartu.appendChild(aksi);
    document.body.appendChild(kartu);
    aturJarakToast(kartu.offsetHeight);
  }

  window.WG_LOKASI = {
    // Sekali per halaman dibuka, setelah permainan dimulai, sampai pemain menjawab.
    jadwalkan: function () {
      if (dijadwalkan) return;
      dijadwalkan = true;
      if (!bolehTanya()) return;
      setTimeout(tampil, JEDA_MS);
    }
  };
})();
