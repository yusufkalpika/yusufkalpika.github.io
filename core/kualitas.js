/* Kualitas gambar untuk semua game. Dimuat sebelum app.js; setPixelRatio Three.js di tiap game bertanya ke sini.
   Pilihan: auto, tinggi, sedang, hemat. Tersimpan sekali untuk semua game. */
(function () {
  'use strict';
  var game = location.pathname.split('/').filter(Boolean)[0] || '';
  var K = 'tt-kualitas', KA = 'tt-kualitas-auto-' + game; // tiap game bebannya beda, jadi ketajaman otomatisnya sendiri-sendiri
  function baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function simpan(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var dpr = window.devicePixelRatio || 1, hp = matchMedia('(pointer:coarse)').matches;
  var MODE = { auto: 1, tinggi: 1, sedang: 1, hemat: 1 };
  var mode = MODE[baca(K)] ? baca(K) : 'auto';
  var LANTAI = Math.min(dpr, 1.3), ATAP = Math.min(dpr, hp ? 2 : 2);
  var kini = Math.min(ATAP, Math.max(LANTAI, +baca(KA) || Math.min(dpr, 1.75)));
  var tajam = Math.min(dpr, 2.2), utama = []; // 'Tinggi' di HP: setajam mungkin selama tetap lancar, paling rendah 1,6
  function rasio() {
    if (mode === 'tinggi') return hp ? tajam : Math.min(dpr, 2.5);
    if (mode === 'sedang') return Math.min(dpr, 1.5);
    if (mode === 'hemat') return Math.min(dpr, 1.1);
    return kini;
  }
  // Ukuran sama = kanvas tidak dibuat ulang. Tanpa ini gambar tersendat setiap game memeriksa kecepatannya sendiri.
  function hemat(rend, el) {
    var asli = rend.setSize, kunci = '';
    rend.setSize = function (w, h, gaya) {
      var k = w + 'x' + h + '@' + rend.getPixelRatio();
      if (k === kunci && (gaya === false || el.style.width === w + 'px' && el.style.height === h + 'px')) return;
      kunci = k; rend.__ubah = (rend.__ubah || 0) + 1; return asli.apply(rend, arguments);
    };
  }
  function pasang() {
    utama.forEach(function (r) { try { r.setPixelRatio(1); } catch (e) {} });
    dispatchEvent(new Event('resize')); // game yang memakai composer ikut menyesuaikan ukuran
  }
  window.TTK = {
    /** Dipanggil dari setPixelRatio tiap game. Kanvas kecil (pembuat gambar ikon) tidak disentuh. */
    r: function (x, rend) {
      var el = rend && rend.domElement;
      if (!el || !(el.id || el.isConnected)) return x;
      if (utama.indexOf(rend) < 0) {
        utama.push(rend); hemat(rend, el);
        if (hp && window.TTRingan && !/[?&]asli\b/.test(location.search)) window.TTR = window.TTRingan(rend, window.TT_RINGAN || {});
        if (mode === 'hemat') Promise.resolve().then(function () { if (rend.shadowMap) rend.shadowMap.enabled = false; });
      }
      return rasio();
    },
    mode: function () { return mode; },
    rasio: rasio,
    ubah: function () { return utama.map(function (r) { return r.__ubah || 0; }); },
    setel: function (m) { if (!MODE[m]) return; mode = m; simpan(K, m); pasang(); }
  };
  // Otomatis: turun perlahan bila patah-patah, tetapi tidak pernah sampai buram.
  var t0 = 0, n = 0, lama = 0, pelan = 0, cepat = 0, tahan = 0, mulai = 0;
  function detak(t) {
    requestAnimationFrame(detak);
    if (mode !== 'auto' && !(mode === 'tinggi' && hp) || !utama.length || document.hidden) { t0 = 0; return; }
    if (!mulai) mulai = t + 5000;
    if (t < mulai) { t0 = t; return; }
    var d = t - t0; t0 = t;
    if (d > 250 || d <= 0) return;
    lama += d; n++;
    if (lama < 1500) return;
    var ms = lama / n; lama = 0; n = 0;
    if (ms > 25) { pelan++; cepat = 0; } else if (ms < 17.5) { cepat++; pelan = 0; } else { pelan = 0; cepat = 0; }
    if (mode === 'tinggi') { if (pelan >= 2 && tajam > Math.min(dpr, 1.6)) { tajam = Math.max(Math.min(dpr, 1.6), tajam * 0.86); pelan = 0; pasang(); } return; }
    if (pelan >= 2 && kini > LANTAI) { kini = Math.max(LANTAI, kini * 0.86); pelan = 0; tahan = t + 40000; simpan(KA, kini.toFixed(2)); pasang(); }
    else if (cepat >= 6 && kini < ATAP && t > tahan) { kini = Math.min(ATAP, kini * 1.12); cepat = 0; tahan = t + 12000; simpan(KA, kini.toFixed(2)); pasang(); }
  }
  requestAnimationFrame(detak);
  // Layar HP tetap menyala selama game terbuka, juga saat tidak disentuh. Di aplikasi Android diurus MainActivity.
  var layar = null, minta = false;
  function nyala() {
    if (layar || minta || document.hidden) return;
    minta = true;
    navigator.wakeLock.request('screen').then(function (k) {
      minta = false; layar = k; k.addEventListener('release', function () { layar = null; });
    }, function () { minta = false; }); // ditolak (misalnya hemat baterai): dicoba lagi saat layar disentuh
  }
  if (hp && navigator.wakeLock && !window.TTAndroid) {
    document.addEventListener('visibilitychange', nyala); // kunci lepas sendiri saat pindah aplikasi
    addEventListener('pointerdown', nyala, true);
    nyala();
  }
})();
