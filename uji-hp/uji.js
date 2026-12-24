// Uji HP: membuka tiap game di bingkai, menekan Mulai, lalu mengukur gambar per detik yang sungguh tampil.
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, K = 'tt-uji-hp';
  var G = (window.GAMES || []).filter(function (g) { return g.status === 'live' && g.url; });
  var hasil = {}, jalan = false, kunci = null, bingkai = null, UKUR = 6000;
  try { hasil = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
  var tidur = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var LABEL = { lancar: 'Lancar', cukup: 'Cukup', berat: 'Berat', gagal: 'Gagal' };

  function gpu() { try { var c = document.createElement('canvas'), g = c.getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'), n = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; var l = g.getExtension('WEBGL_lose_context'); l && l.loseContext(); return String(n).slice(0, 60); } catch (e) { return ''; } }
  var ua = navigator.userAgent, model = (/Android [\d.]+; ([^;)]+)/.exec(ua) || [])[1] || '', versi = (/Android ([\d.]+)/.exec(ua) || [])[1], cr = (/Chrome\/(\d+)/.exec(ua) || [])[1];
  var alat = [model.replace(/ Build.*/, ''), versi && 'Android ' + versi, cr && 'Chrome ' + cr, gpu(), navigator.deviceMemory && 'RAM ' + navigator.deviceMemory + ' GB+', window.TT_IN_PLAY_APP ? 'aplikasi' : 'web'].filter(Boolean).join(' · ');
  function mode() { return { auto: 'Otomatis', tinggi: 'Tinggi', sedang: 'Sedang', hemat: 'Hemat' }[TTK.mode()]; }
  $('alat').textContent = alat + ' · Kualitas ' + mode();

  function lukis() {
    var u = $('hasil'); u.textContent = ''; var n = { lancar: 0, cukup: 0, berat: 0, gagal: 0 }, ada = 0;
    G.forEach(function (g) {
      var h = hasil[g.id], li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('small'), t = document.createElement('span'), k = document.createElement('button');
      b.textContent = g.title; t.className = 'n ' + (h ? h.n : ''); t.textContent = h ? LABEL[h.n] : 'Belum'; if (h) { ada++; n[h.n]++; s.textContent = h.n === 'gagal' ? h.sebab : h.fps + ' gambar/detik, siap ' + h.muat + ' dtk'; }
      k.type = 'button'; k.textContent = 'Uji'; k.setAttribute('aria-label', 'Uji ' + g.title); k.onclick = function () { uji([g]); }; li.append(b, s, t, k); u.appendChild(li);
    });
    $('salin').hidden = $('putusan').hidden = !ada; if (!ada) return;
    var masalah = n.berat + n.gagal, p = n.lancar + ' lancar, ' + n.cukup + ' cukup, ' + n.berat + ' berat' + (n.gagal ? ', ' + n.gagal + ' gagal' : '') + (ada < G.length ? ' (baru ' + ada + ' dari ' + G.length + ' game). ' : '. ');
    $('putusan').textContent = p + (!masalah ? ada < G.length ? 'Uji sisanya untuk hasil lengkap.' : 'HP ini cocok untuk Tumbuh Tahu Main.' : TTK.mode() === 'hemat' ? 'Tekan Salin hasil, lalu kirim ke kontak@tumbuhtahu.com.' : 'Pilih kualitas gambar Hemat di Pengaturan, lalu uji lagi yang berat.');
    $('mulai').textContent = ada ? 'Uji ulang semua' : 'Mulai uji';
  }
  function nyala(b) { // layar jangan mati di tengah uji
    try { if (window.TTAndroid && TTAndroid.layarNyala) { TTAndroid.layarNyala(b); return; } } catch (e) {}
    if (b && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (k) { jalan ? kunci = k : k.release(); }).catch(function () {}); else if (kunci) { kunci.release(); kunci = null; }
  }
  function lepas() { // kembalikan memori grafis sebelum game berikutnya
    if (!bingkai) return; try { [].forEach.call(bingkai.contentDocument.querySelectorAll('canvas'), function (c) { var g = c.getContext('webgl2') || c.getContext('webgl'), l = g && g.getExtension('WEBGL_lose_context'); l && l.loseContext(); }); } catch (e) {}
    bingkai.remove(); bingkai = null;
  }
  async function satu(g, label) {
    var galat = '', t0 = performance.now(), f = bingkai = document.createElement('iframe'); f.name = 'uji-hp'; f.title = g.title; // nama ini membuat rm-save.js memakai simpanan sementara
    var muat = new Promise(function (r) { f.onload = function () { r(true); }; }); f.src = g.url; $('layar').insertBefore(f, $('tirai')); $('kini').textContent = label + ': memuat';
    if (!await Promise.race([muat, tidur(25000)])) return { n: 'gagal', sebab: 'Tidak selesai dimuat' };
    var w = f.contentWindow, d = f.contentDocument; w.addEventListener('error', function (e) { if (e.message && !/ResizeObserver/.test(e.message)) galat = e.message.slice(0, 90); });
    for (var i = 0; i < 50 && jalan; i++) { var m = d.getElementById('loading'); if (!m || w.getComputedStyle(m).opacity < 0.5 || !m.checkVisibility()) break; await tidur(200); }
    var siap = Math.round((performance.now() - t0) / 100) / 10; if (/Gagal/.test((d.getElementById('loading') || {}).textContent || '')) return { n: 'gagal', sebab: 'Game tidak bisa dibuka' };
    await tidur(400); for (var k = 0; k < 2; k++) { var b = [].filter.call(d.querySelectorAll('button'), function (x) { return x.checkVisibility() && /Mulai|^\W*Main$|Ayo/.test(x.innerText); }).pop(); if (b) b.click(); await tidur(500); }
    var tekan = function (jenis) { try { w.dispatchEvent(new w.KeyboardEvent(jenis, { key: 'w', code: 'KeyW', bubbles: true })); } catch (e) {} }; tekan('keydown'); await tidur(1200); // game berkendara ikut melaju
    if (!jalan) return null; var fr = [], lalu = 0, mulai = 0; await Promise.race([new Promise(function (ok) { w.requestAnimationFrame(function hit(t) { if (lalu) fr.push(t - lalu); else mulai = t; lalu = t; if (fr.length % 20 === 1) $('kini').textContent = label + ': ' + Math.round(fr.length * 1000 / Math.max(1, t - mulai)) + ' gambar/detik'; if (t - mulai < UKUR && jalan) w.requestAnimationFrame(hit); else ok(); }); }), tidur(UKUR + 6000)]);
    tekan('keyup'); if (!jalan) return null; if (galat) return { n: 'gagal', sebab: galat }; if (fr.length < 5) return { n: 'berat', fps: Math.round(fr.length * 1000 / UKUR), muat: siap, lambat: 0 };
    var tot = fr.reduce(function (a, b) { return a + b; }, 0), fps = Math.round(fr.length * 1000 / tot), s = fr.slice().sort(function (a, b) { return a - b; }), lambat = Math.round(s[Math.floor(s.length * 0.95)]);
    return { n: fps >= 45 && lambat <= 45 ? 'lancar' : fps >= 27 ? 'cukup' : 'berat', fps: fps, muat: siap, lambat: lambat, tajam: w.TTK && w.document.querySelector('canvas') ? +w.TTK.rasio().toFixed(2) : 0 };
  }
  async function uji(daftar) {
    if (jalan) return; if (innerHeight > innerWidth && innerWidth < 600) { $('putusan').hidden = false; $('putusan').textContent = 'Putar HP mendatar dulu, lalu tekan lagi.'; return; }
    jalan = true; $('layar').hidden = false; nyala(true);
    try { for (var i = 0; i < daftar.length && jalan; i++) { var r; try { r = await satu(daftar[i], (daftar.length > 1 ? (i + 1) + '/' + daftar.length + ' ' : '') + daftar[i].title); } catch (e) { r = { n: 'gagal', sebab: String(e.message || e).slice(0, 90) }; } lepas(); if (r && jalan) { hasil[daftar[i].id] = r; try { localStorage.setItem(K, JSON.stringify(hasil)); } catch (e) {} } await tidur(300); } }
    finally { lepas(); jalan = false; nyala(false); $('layar').hidden = true; lukis(); scrollTo(0, 0); }
  }
  $('mulai').onclick = function () { uji(G); };
  $('henti').onclick = function () { jalan = false; };
  document.addEventListener('visibilitychange', function () { if (document.hidden && jalan) jalan = false; });
  $('salin').onclick = async function () {
    var t = 'Uji HP Tumbuh Tahu Main\n' + alat + '\nLayar ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio + ', kualitas ' + mode() + '\n' + G.map(function (g) { var h = hasil[g.id]; return g.title + ': ' + (!h ? 'belum' : h.n === 'gagal' ? 'GAGAL ' + h.sebab : LABEL[h.n] + ', ' + h.fps + ' fps, terlambat ' + h.lambat + ' ms, muat ' + h.muat + ' dtk' + (h.tajam ? ', ketajaman ' + h.tajam : '')); }).join('\n'), b = this, ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); }
    b.textContent = ok ? 'Tersalin' : 'Gagal menyalin'; setTimeout(function () { b.textContent = 'Salin hasil'; }, 1800);
  };
  lukis();
})();
