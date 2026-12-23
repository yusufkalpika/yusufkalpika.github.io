// Tema beranda dan halaman info: gelap (bawaan), terang, atau ikut setelan perangkat. Game tidak terpengaruh.
(function () {
  'use strict';
  var K = 'tt-tema', el = document.documentElement, mq = matchMedia('(prefers-color-scheme: light)');
  function pilihan() { try { var v = localStorage.getItem(K); return v === 'terang' || v === 'ikut' ? v : 'gelap'; } catch (e) { return 'gelap'; } }
  // WebView di aplikasi tidak tahu tema HP, jadi tanya lewat jembatan.
  function hpTerang() { try { if (window.TTAndroid && TTAndroid.malam) return !TTAndroid.malam(); } catch (e) {} return mq.matches; }
  function pasang() {
    var p = pilihan(), t = p === 'terang' || (p === 'ikut' && hpTerang());
    el.setAttribute('data-tema', t ? 'terang' : 'gelap');
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t ? '#eaf4ff' : '#10163a';
    try { if (window.TTAndroid && TTAndroid.tema) TTAndroid.tema(t); } catch (e) {}
  }
  pasang();
  mq.addEventListener && mq.addEventListener('change', pasang);
  addEventListener('pageshow', pasang); document.addEventListener('visibilitychange', pasang); addEventListener('storage', pasang);
  window.TTT = { pilihan: pilihan, setel: function (v) { try { v === 'gelap' ? localStorage.removeItem(K) : localStorage.setItem(K, v); } catch (e) {} pasang(); } };
})();
