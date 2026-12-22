// Di dalam aplikasi Android, bagian khusus web (pasang ke layar utama, harga web) disembunyikan.
(function () {
  var app = window.TT_IN_PLAY_APP === true || String(document.referrer || '').indexOf('android-app://') === 0;
  try { app = app || localStorage.getItem('tt.env.play') === '1'; } catch (e) {}
  if (app) document.documentElement.classList.add('di-app');
  var st = document.createElement('style'); st.textContent = '.di-app .hanya-web{display:none!important}'; document.head.appendChild(st);
})();
