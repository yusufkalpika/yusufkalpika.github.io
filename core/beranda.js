// Beranda Ruang Main: tab, kartu game, pengaturan.
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function simpan(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  // Tab
  var TAB = ['main', 'profil', 'ortu', 'atur'], gulir = {}, kini = null;
  function buka() {
    var t = location.hash.slice(1); if (TAB.indexOf(t) < 0) t = 'main';
    if (kini) gulir[kini] = scrollY;
    kini = t;
    TAB.forEach(function (x) { $('t-' + x).hidden = x !== t; });
    [].forEach.call(document.querySelectorAll('.rel a'), function (a) { a.dataset.tab === t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    scrollTo(0, gulir[t] || 0);
  }
  document.querySelector('.rel').addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return; e.preventDefault();
    history.replaceState(null, '', a.dataset.tab === 'main' ? '/' : '#' + a.dataset.tab); buka();
  });
  document.querySelector('.koin').onclick = function (e) { e.preventDefault(); history.replaceState(null, '', '#profil'); buka(); };
  addEventListener('hashchange', buka);
  // Kartu game
  var G = (window.GAMES || []).filter(function (g) { return g.status === 'live' && g.url; }), grid = $('grid'), kartu = {};
  G.forEach(function (g, i) {
    var a = document.createElement('a'); a.className = 'card'; a.href = g.url;
    a.innerHTML = '<img src="' + g.img + '" alt="" width="640" height="360" decoding="async"' + (i < 8 ? '' : ' loading="lazy"') + '><span>' + g.title + '<small>Usia ' + g.usia + '</small></span>';
    a.addEventListener('click', function () { simpan('rm-terakhir', JSON.stringify([g.id].concat(akhir().filter(function (x) { return x !== g.id; })).slice(0, 6))); });
    kartu[g.id] = a; grid.appendChild(a);
  });
  function akhir() { try { var v = JSON.parse(baca('rm-terakhir')); return Array.isArray(v) ? v.filter(function (id) { return kartu[id]; }) : []; } catch (e) { return []; } }
  // Jenis game
  var KAT = [['', 'Semua'], ['*', 'Terakhir'], ['teknologi', 'Coding & AI'], ['kendaraan', 'Kendaraan'], ['belajar', 'Belajar'], ['kreatif', 'Kreatif'], ['puzzle', 'Puzzle'], ['alam', 'Hewan & Alam']], pilih = '', tb = {};
  function saring() {
    var l = akhir(); tb['*'].hidden = !l.length; if (pilih === '*' && !l.length) pilih = '';
    KAT.forEach(function (k) { tb[k[0]].setAttribute('aria-pressed', String(k[0] === pilih)); });
    G.forEach(function (g) {
      kartu[g.id].hidden = pilih === '*' ? l.indexOf(g.id) < 0 : !!pilih && (' ' + (g.kat || '') + ' ').indexOf(' ' + pilih + ' ') < 0;
      kartu[g.id].style.order = pilih === '*' ? l.indexOf(g.id) : '';
    });
  }
  KAT.forEach(function (k) {
    var b = tb[k[0]] = document.createElement('button'); b.type = 'button'; b.textContent = k[1];
    b.onclick = function () { pilih = k[0]; saring(); b.scrollIntoView({ block: 'nearest', inline: 'center' }); };
    $('saring').appendChild(b);
  });
  saring(); addEventListener('pageshow', saring);
  // Orang tua
  $('bukaKontrol').onclick = function () { var b = $('hpPar'); if (b) b.click(); };
  // Pengaturan
  [['auto', 'Otomatis', 'Disarankan'], ['tinggi', 'Tinggi', 'Paling tajam'], ['sedang', 'Sedang', 'Tajam dan ringan'], ['hemat', 'Hemat', 'Paling lancar']].forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k[0]; b.innerHTML = '<b>' + k[1] + '</b><small>' + k[2] + '</small>';
    b.onclick = function () { TTK.setel(k[0]); tanda(); }; $('kual').appendChild(b);
  });
  [['gelap', 'Gelap'], ['terang', 'Terang'], ['ikut', 'Ikut perangkat']].forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k[0]; b.innerHTML = '<b>' + k[1] + '</b>';
    b.onclick = function () { TTT.setel(k[0]); tanda(); }; $('tema').appendChild(b);
  });
  function tanda() {
    [].forEach.call($('tema').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === TTT.pilihan())); });
    [].forEach.call($('kual').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === TTK.mode())); });
    $('musik').setAttribute('aria-checked', String(!baca('tt-musik-mati')));
  }
  $('musik').onclick = function () { simpan('tt-musik-mati', baca('tt-musik-mati') ? null : '1'); tanda(); };
  tanda(); addEventListener('pageshow', tanda);
  var pas = null, bp = $('btnPasang');
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pas = e; bp.hidden = false; $('caraPasang').hidden = true; });
  bp.onclick = function () { if (!pas) return; pas.prompt(); pas.userChoice.then(function () { pas = null; bp.hidden = true; }); };
  if (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches) document.querySelector('.pasang').hidden = true;
  buka();
})();
