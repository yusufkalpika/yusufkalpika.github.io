// Di dalam aplikasi Android, bagian khusus web (pasang ke layar utama, harga web) disembunyikan.
(function () {
  var app = window.TT_IN_PLAY_APP === true || String(document.referrer || '').indexOf('android-app://') === 0;
  try { app = app || localStorage.getItem('tt.env.play') === '1'; } catch (e) {}
  if (app) document.documentElement.classList.add('di-app');
  if (window.TT_TANPA_TOKO === true) document.documentElement.classList.add('tanpa-toko');
  var st = document.createElement('style'); st.textContent = '.di-app .hanya-web,.tanpa-toko .toko{display:none!important}'; document.head.appendChild(st);
})();
