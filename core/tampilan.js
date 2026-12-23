/* Tampilan seragam semua game: bar atas, ikon, laci Pengaturan, panel kiri, ajakan memutar HP. */
(function () {
  'use strict';
  var d = document, $ = function (i) { return d.getElementById(i); };
  var P = {
    rumah: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    menu: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
    suara: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 010 6M18.3 6.5a8 8 0 010 11"/>',
    bisu: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    kamera: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>',
    kembali: '<path d="M9 6L4 11l5 5"/><path d="M4 11h10a5.5 5.5 0 010 11h-2"/>',
    musik: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/>',
    bel: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
    klakson: '<path d="M3 10v4h4l9 5V5l-9 5z"/><path d="M19.5 9.5a4 4 0 010 5"/>',
    sirene: '<path d="M7 18v-5a5 5 0 0110 0v5"/><path d="M5 21h14v-3H5zM12 3v2M4.5 6l1.5 1.5M19.5 6L18 7.5"/>',
    buku: '<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>',
    mata: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    lampu: '<path d="M9 18h6M10 21h4"/><path d="M8.5 15a6.5 6.5 0 117 0v1h-7z"/>',
    baru: '<path d="M20 11a8 8 0 00-14.5-3.5L4 9M4 4v5h5M4 13a8 8 0 0014.5 3.5L20 15M20 20v-5h-5"/>',
    mobil: '<path d="M3 16v-4l2.5-5.5h13L21 12v4z"/><path d="M3 12h18"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
    jalan: '<circle cx="13" cy="4.5" r="2"/><path d="M8 21l3-7-1-5 4 1 3 3M10 9l-3 3M11 14l4 3 1 4"/>',
    robot: '<rect x="4" y="8" width="16" height="12" rx="4"/><path d="M12 8V4M9 13v2M15 13v2M2 13v3M22 13v3"/><circle cx="12" cy="3" r="1"/>',
    turbo: '<path d="M4 5l7 7-7 7M12 5l7 7-7 7"/>',
    rem: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M8 12h8"/>',
    tangga: '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>',
    kaki: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
    air: '<path d="M12 3s6.5 7 6.500 11.500a6.500 6.500 0 01-13 0C5.500 10 12 3 12 3z"/><path d="M9 15a3 3 0 003 3"/>',
    burung: '<path d="M4 20l4-5a6 6 0 01-1-3.500V8a5 5 0 0110-.500L21 9l-4 2v1.500A6.500 6.500 0 0110.500 19H8z"/><path d="M13 7.500h.01"/>',
    gelembung: '<circle cx="9" cy="14" r="6"/><circle cx="18" cy="6.500" r="3"/><circle cx="19" cy="17" r="1.500"/><path d="M6 13a3 3 0 012.500-2.500"/>',
    kiri: '<path d="M4 4v6h6"/><path d="M4.500 10A8 8 0 114 14"/>',
    kanan: '<path d="M20 4v6h-6"/><path d="M19.500 10A8 8 0 1020 14"/>',
    atur: '<path d="M10.1 5.2L10.4 2.5L13.6 2.5L13.9 5.2L15.5 5.8L17.5 4.2L19.8 6.5L18.2 8.5L18.8 10.1L21.5 10.4L21.5 13.6L18.8 13.9L18.2 15.5L19.8 17.5L17.5 19.8L15.5 18.2L13.9 18.8L13.6 21.5L10.4 21.5L10.1 18.8L8.5 18.2L6.5 19.8L4.2 17.5L5.8 15.5L5.2 13.9L2.5 13.6L2.5 10.4L5.2 10.1L5.8 8.5L4.2 6.5L6.5 4.2L8.5 5.8z"/><circle cx="12" cy="12" r="3"/>'
  };
  var PETA = { '🏠': 'rumah', '🎛️': 'menu', '🔊': 'suara', '🔇': 'bisu', '📷': 'kamera', '🎥': 'kamera', '↩️': 'kembali', '↶': 'kembali', '🎵': 'musik', '🔔': 'bel', '📯': 'klakson', '🚨': 'sirene', '📖': 'buku', '👁': 'mata', '👁️': 'mata', '💡': 'lampu', '🔄': 'baru', '🚗': 'mobil', '🚶': 'jalan', '🤖': 'robot', '🚀': 'turbo', '🛑': 'rem', '🪜': 'tangga', '↔️': 'kaki', '💦': 'air', '🐦': 'burung', '🫧': 'gelembung', '↺': 'kiri', '↻': 'kanan' };
  function url(n) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + P[n] + '</svg>') + '")'; }
  function beriIkon(el, n) { if (el.dataset.ik === n) return; el.dataset.ik = n; el.style.setProperty('--ik', url(n)); }
  function ikon(el) {
    var t = ''; el.childNodes.forEach(function (c) { if (c.nodeType === 3) t += c.data; else if (c.classList && c.classList.contains('e')) t += c.textContent; });
    var n = PETA[t.trim()] || (el.classList.contains('feat') && el.firstElementChild && PETA[el.firstElementChild.textContent.trim()]); if (n) beriIkon(el, n); else if (el.dataset.ik && t.trim()) { delete el.dataset.ik; }
  }
  function pantau(el) { ikon(el); new MutationObserver(function () { ikon(el); }).observe(el, { childList: true, characterData: true, subtree: true }); }

  // ---- bar atas ----
  var bar = $('topbar');
  if (!bar) { bar = d.createElement('div'); bar.id = 'topbar'; d.body.appendChild(bar); }
  var rumah = bar.querySelector('a.chip') || $('btnHome');
  if (rumah) { rumah.classList.add('chip'); bar.prepend(rumah); }
  var koin = [$('btnKoin'), $('btnGarage')].filter(function (x) { return x && x.querySelector('#coinN'); })[0];
  if (koin) { koin.classList.add('chip'); rumah ? rumah.after(koin) : bar.prepend(koin); }
  var menu = $('btnPanel') || $('togglePanel') || (koin !== $('btnGarage') && $('btnGarage')) || $('btnPlaces') || $('btnPics');
  if (menu) { if (menu.id !== 'btnPlaces' && menu.id !== 'btnPics') menu.classList.add('chip'); (koin || rumah).after(menu); }
  if (menu && menu.classList.contains('chip') && !menu.querySelector('.lbl')) { var lb = d.createElement('span'); lb.className = 'lbl'; lb.textContent = 'Menu'; menu.appendChild(lb); }
  // klakson dan sirene sudah ada di tombol aksi
  [['btnHorn', 'tHorn'], ['btnSiren', 'tSiren']].forEach(function (p) { if ($(p[0]) && $(p[1]) && $(p[0]) !== $(p[1])) $(p[0]).style.setProperty('display', 'none', 'important'); });

  // ---- laci Pengaturan ----
  var set = d.createElement('button'); set.type = 'button'; set.className = 'chip'; set.id = 'btnAtur'; set.title = 'Pengaturan'; set.setAttribute('aria-label', 'Pengaturan');
  beriIkon(set, 'atur'); bar.appendChild(set);
  var laci = d.createElement('div'); laci.id = 'ttLaci'; laci.hidden = true; laci.setAttribute('role', 'dialog'); laci.setAttribute('aria-modal', 'true'); laci.setAttribute('aria-label', 'Pengaturan');
  var KU = [['auto', 'Otomatis', 'Disarankan'], ['tinggi', 'Tinggi', 'Paling tajam, HP kuat'], ['sedang', 'Sedang', 'Tajam dan ringan'], ['hemat', 'Hemat', 'Paling lancar']];
  laci.innerHTML = '<button type="button" class="tutup" aria-label="Tutup"></button><div class="isi"><header><h2>Pengaturan</h2><button type="button" class="x" aria-label="Tutup">✕</button></header><div class="gulir">' +
    (window.TTK && d.querySelector('canvas#c') ? '<h3>Kualitas gambar</h3><div class="ttPil">' + KU.map(function (k) { return '<button type="button" data-k="' + k[0] + '">' + k[1] + '<small>' + k[2] + '</small></button>'; }).join('') + '</div>' : '') +
    '<button type="button" class="baris" id="ttPenuh">Layar penuh</button><a class="baris" href="/">Kembali ke daftar game</a></div></div>';
  d.body.appendChild(laci);
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'keydown', 'wheel'].forEach(function (e) { laci.addEventListener(e, function (x) { x.stopPropagation(); }, { passive: true }); });
  function lukis() { laci.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === TTK.mode())); }); }
  laci.addEventListener('click', function (e) {
    var k = e.target.closest('[data-k]');
    if (k) { TTK.setel(k.dataset.k); lukis(); return; }
    if (e.target.closest('.x,.tutup')) laci.hidden = true;
  });
  set.addEventListener('click', function () { if (window.TTK) lukis(); laci.hidden = false; });
  function penuh() {
    var el = d.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!f) return Promise.reject();
    return Promise.resolve(f.call(el)).then(function () { return screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape').catch(function () {}) : null; });
  }
  var bp = $('ttPenuh');
  if (window.TT_IN_PLAY_APP || !(d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen)) bp.remove();
  else bp.onclick = function () { (d.fullscreenElement ? d.exitFullscreen() : penuh()).catch(function () {}); laci.hidden = true; };

  bar.querySelectorAll('.chip').forEach(function (c) { if (c !== koin && c !== set) pantau(c); });
  d.querySelectorAll('#touchUI .tl>button,#touchUI .tr>button').forEach(pantau);
  d.querySelectorAll('#rot button').forEach(pantau);
  var fb = $('featBar'); // isinya berganti mengikuti kendaraan
  if (fb) { var isiFb = function () { fb.querySelectorAll('.feat').forEach(ikon); }; isiFb(); new MutationObserver(isiFb).observe(fb, { childList: true }); }
  if ($('touchUI')) d.querySelectorAll('#touchUI>button:not(.gearBtn)').forEach(pantau);

  // ---- panel kiri: ketuk game untuk menutup ----
  var panel = $('side') || $('panel'), tutup = $('closePanel'), hpMiring = matchMedia('(max-height:500px),(max-width:600px)');
  if (panel && tutup) {
    var luar = d.createElement('div'); luar.id = 'ttLuar'; luar.hidden = true; d.body.appendChild(luar);
    var MERAKIT = /rakit-baut|balok-ceria/.test(location.pathname); // panel boleh tetap terbuka sambil menyusun
    var buka = function () { var r = panel.getBoundingClientRect(); return getComputedStyle(panel).opacity !== '0' && !panel.classList.contains('closed') && r.right > 40; };
    var cek = function () { luar.hidden = MERAKIT || !hpMiring.matches || !buka(); };
    luar.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); tutup.click(); setTimeout(cek, 50); });
    new MutationObserver(function () { setTimeout(cek, 320); cek(); }).observe(panel, { attributes: true, attributeFilter: ['class', 'style'] });
    new MutationObserver(function () { setTimeout(cek, 320); }).observe(d.body, { attributes: true, attributeFilter: ['class'] });
    // Di HP panel tidak terbuka sendiri; anak langsung melihat permainannya.
    if (hpMiring.matches && !/pemadam/.test(location.pathname)) setTimeout(function () { if (buka()) tutup.click(); cek(); }, 700);
    panel.addEventListener('transitionend', cek); setInterval(cek, 1000);
  }

  // ---- ajakan memutar HP (web saja; aplikasi selalu miring) ----
  var tegak = matchMedia('(orientation:portrait) and (max-width:600px) and (pointer:coarse)');
  if (!window.TT_IN_PLAY_APP) {
    var pt = d.createElement('div'); pt.id = 'ttPutar'; pt.hidden = true;
    pt.innerHTML = '<div><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="hp"><rect x="38" y="20" width="44" height="80" rx="9"/><path d="M55 90h10"/></g></svg><h2>Putar HP ke samping</h2><p>Game ini lebih luas dan nyaman dimainkan miring.</p><button type="button" class="ya">Main layar penuh</button><button type="button" class="tipis">Tetap main tegak</button></div>';
    d.body.appendChild(pt);
    if (!(d.documentElement.requestFullscreen && screen.orientation && screen.orientation.lock)) pt.querySelector('.ya').remove();
    else pt.querySelector('.ya').onclick = function () { penuh().catch(function () {}); };
    pt.querySelector('.tipis').onclick = function () { try { sessionStorage.setItem('tt-tegak', '1'); } catch (e) {} pt.hidden = true; };
    var lihat = function () { var ok = false; try { ok = sessionStorage.getItem('tt-tegak') === '1'; } catch (e) {} pt.hidden = ok || !tegak.matches; };
    (tegak.addEventListener ? tegak.addEventListener('change', lihat) : tegak.addListener(lihat)); lihat();
  }
  dispatchEvent(new Event('resize'));
})();
