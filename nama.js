/*
 * Nama panggilan pemain (permintaan pemilik 13 Des 2026), meniru The Last Shift
 * (the-last-shift/src/nickname.ts). Sebelum main, game meminta sekali nama panggilan 2 sampai 20
 * karakter (kartunya di game.js), dan bisa diubah di Pengaturan. Bukan akun: tanpa kata sandi.
 * Nama dikirim ke laporan pribadi pemilik (https://laporan-game.pages.dev/api/nama) bersama id
 * perangkat catatan kunjungan, dan hanya pemilik yang membacanya di sana.
 *
 * Nama punya kunci sendiri (`wg:nickname`): simpanan permainan (warungGosipSaveV2) dan formatnya
 * tidak disentuh, jadi simpanan dari sebelum ada nama tetap jalan persis seperti semula.
 */
(function () {
  'use strict';

  const ENDPOINT = 'https://laporan-game.pages.dev/api/nama';
  const KUNCI = 'wg:nickname';
  const VERSI = 1;
  const MIN = 2;
  const MAKS = 20;
  const BATAS_TUNGGU_MS = 15000;
  const GAME_ID = 'warung-gosip';

  // Nama yang disimpan di memori saja, kalau browser menolak localStorage (game tetap jalan,
  // halaman berikutnya bertanya lagi).
  let cadangan = null;

  // Dibersihkan seperti laporan membersihkannya: karakter kendali jadi spasi, spasi beruntun jadi
  // satu, dipangkas, dipotong ke MAKS karakter (emoji dihitung satu).
  function bersihkan(mentah) {
    const rapi = String(mentah || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
    return Array.from(rapi).slice(0, MAKS).join('').trim();
  }

  function sah(nama) {
    const n = Array.from(nama).length;
    return n >= MIN && n <= MAKS && bersihkan(nama) === nama;
  }

  // { name, sent } atau null (belum ada, tidak terbaca, atau penyimpanan ditolak).
  function muat() {
    try {
      const mentah = localStorage.getItem(KUNCI);
      if (mentah) {
        const d = JSON.parse(mentah);
        if (d && typeof d === 'object' && d.v === VERSI && typeof d.name === 'string' && sah(d.name)) {
          return { name: d.name, sent: d.sent === true };
        }
      }
    } catch (e) { /* jatuh ke cadangan */ }
    return cadangan ? { name: cadangan.name, sent: cadangan.sent } : null;
  }

  function tulis(nilai) {
    cadangan = { name: nilai.name, sent: nilai.sent };
    try {
      localStorage.setItem(KUNCI, JSON.stringify({ v: VERSI, name: nilai.name, sent: nilai.sent }));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Nama baru atau yang diubah, belum terkirim. Nama yang sama tetap membawa tanda terkirimnya.
  function simpan(nama) {
    const lama = muat();
    return tulis({ name: nama, sent: !!(lama && lama.name === nama && lama.sent) });
  }

  // Menandai `nama` sudah diterima laporan, kecuali pemain mengubahnya saat sedang dikirim.
  function tandaiTerkirim(nama) {
    const kini = muat();
    if (!kini || kini.name !== nama || kini.sent) return;
    tulis({ name: nama, sent: true });
  }

  function kirimTersimpan() {
    const tersimpan = muat();
    const K = window.WG_KUNJUNGAN;
    if (!tersimpan || tersimpan.sent || !K || !K.bolehKirim()) return Promise.resolve();
    const body = JSON.stringify({ game: GAME_ID, device: K.idPerangkat(), name: tersimpan.name });
    const abort = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(function () { if (abort) abort.abort(); }, BATAS_TUNGGU_MS);
    // Teks JSON sebagai text/plain: permintaan sederhana, tanpa preflight.
    return fetch(ENDPOINT, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'text/plain' },
      body: body,
      signal: abort ? abort.signal : undefined
    }).then(function (r) {
      if (r.status === 204) tandaiTerkirim(tersimpan.name);
    }).catch(function () {
      // Gagal, 429, atau offline: dicoba lagi saat nama diubah atau halaman dibuka lagi.
    }).then(function () { clearTimeout(timer); });
  }

  // Satu kiriman sekali jalan, supaya nama lama tidak tiba setelah nama penggantinya.
  let antre = Promise.resolve();
  function sinkron() {
    antre = antre.then(kirimTersimpan).catch(function () { /* opsional */ });
    return antre;
  }

  window.WG_NAMA = { MIN: MIN, MAKS: MAKS, bersihkan: bersihkan, sah: sah, muat: muat, simpan: simpan, sinkron: sinkron };

  // Setiap halaman dibuka: kirim ulang nama yang belum sampai ke laporan.
  try { sinkron(); } catch (e) { /* opsional */ }
})();
