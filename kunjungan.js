/*
 * Catatan kunjungan (permintaan pemilik 13 Des 2026), sama dengan game Ciptasa lain
 * (the-last-shift/src/visitLog.ts). Sekali per halaman dibuka, game di situs live mengirim satu
 * catatan kecil ke laporan pribadi pemilik (https://laporan-game.pages.dev, proyek terpisah):
 * id acak perangkat ini, versi game, browser, layar, dan bahasa. Laporan menambah perkiraan kota
 * dan negara dari Cloudflare; alamat IP tidak pernah disimpan.
 *
 * Kirim lalu lupakan: game tidak menunggu dan kegagalan diabaikan. Tidak ada yang dikirim dari
 * file lokal, alamat pratinjau Pages, dengan ?debug=1, atau saat offline. Simpanan permainan
 * (warungGosipSaveV2) tidak disentuh: id perangkat punya kunci sendiri.
 */
(function () {
  'use strict';

  const ENDPOINT = 'https://laporan-game.pages.dev/api/visit';
  const HOST_LIVE = 'warung-gosip.pages.dev';
  // itch.io menjalankan build yang sama di iframe host ini; laporan menandai versinya " itch".
  const HOST_ITCH = 'html-classic.itch.zone';
  const GAME_ID = 'warung-gosip';
  const KUNCI_PERANGKAT = 'wg:device';

  function idAcak() {
    const huruf = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let id = '';
    for (let i = 0; i < 20; i++) id += huruf[Math.floor(Math.random() * huruf.length) % huruf.length];
    return id;
  }

  // Id acak perangkat ini (bukan sidik jari: dibuat sekali dan disimpan di browser ini).
  function idPerangkat() {
    try {
      const ada = localStorage.getItem(KUNCI_PERANGKAT);
      if (ada && /^[a-z0-9]{20}$/.test(ada)) return ada;
      const id = idAcak();
      localStorage.setItem(KUNCI_PERANGKAT, id);
      return id;
    } catch (e) {
      return idAcak();
    }
  }

  function bolehKirim() {
    const host = location.hostname;
    const debug = /[?&]debug=1(&|$)/.test(location.search);
    return (host === HOST_LIVE || host === HOST_ITCH) && navigator.onLine !== false && !debug;
  }

  // User-Agent Client Hints (hanya browser Chromium), paling lama ditunggu 1 detik.
  function petunjukKlien() {
    const data = navigator.userAgentData;
    if (!data || !data.getHighEntropyValues) return Promise.resolve(null);
    return Promise.race([
      data.getHighEntropyValues(['model', 'platformVersion']).catch(function () { return null; }),
      new Promise(function (r) { setTimeout(function () { r(null); }, 1000); })
    ]);
  }

  function isiCatatan(hints) {
    const nav = navigator;
    let tz = null;
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) { /* abaikan */ }
    return {
      game: GAME_ID,
      device: idPerangkat(),
      version: (window.WG_DATA && window.WG_DATA.VERSI_GAME) || null,
      ua: nav.userAgent || null,
      model: (hints && hints.model) || null,
      osVersion: (hints && hints.platformVersion) || null,
      platform: nav.platform || null,
      lang: nav.language || null,
      tz: tz,
      screenW: screen.width != null ? screen.width : null,
      screenH: screen.height != null ? screen.height : null,
      windowW: window.innerWidth != null ? window.innerWidth : null,
      windowH: window.innerHeight != null ? window.innerHeight : null,
      touch: nav.maxTouchPoints != null ? nav.maxTouchPoints : null,
      cores: nav.hardwareConcurrency != null ? nav.hardwareConcurrency : null,
      memoryGb: nav.deviceMemory != null ? nav.deviceMemory : null
    };
  }

  function kirim() {
    if (!bolehKirim()) return;
    petunjukKlien().then(function (hints) {
      const body = JSON.stringify(isiCatatan(hints));
      // text/plain menjaganya permintaan sederhana: tanpa preflight, tidak ada yang ditunggu.
      const blob = new Blob([body], { type: 'text/plain' });
      if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob))) {
        return fetch(ENDPOINT, { method: 'POST', body: blob, mode: 'no-cors', keepalive: true });
      }
      return null;
    }).catch(function () { /* catatan ini opsional */ });
  }

  // Dipakai nama.js: nama panggilan dikirim dengan id perangkat yang sama, dari situs yang sama.
  window.WG_KUNJUNGAN = { idPerangkat: idPerangkat, bolehKirim: bolehKirim };

  try { kirim(); } catch (e) { /* catatan ini opsional */ }
})();
