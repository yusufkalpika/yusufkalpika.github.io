// Panel profil di beranda Ruang Main: nama, usia anak (dari tanggal lahir), koin, ringkasan main, dan tombol Kontrol Orang Tua.
(function () {
  'use strict';
  var box = document.getElementById('hubPanel');
  if (!box || !window.TumbuhTahu) return;
  function token() { try { var s = JSON.parse(localStorage.getItem('rm-session') || 'null'); return s && s.access_token && s.expires_at - 30 > Date.now() / 1000 ? s.access_token : null; } catch (_) { return null; } }
  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }
  var TT;
  try { TT = window.TumbuhTahu.createDefault({ apiBase: window.TT_API || '', devMode: !!window.TT_DEV, getAuthToken: token, onOpenAccount: function () { location.href = '/masuk/'; } }); } catch (e) { console.warn('[hub]', e); return; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dur(sec) { sec = Math.round(sec); if (sec < 60) return sec ? '<1 mnt' : '0 mnt'; var m = Math.round(sec / 60), j = Math.floor(m / 60); return j ? j + ' j' + (m % 60 ? ' ' + (m % 60) + ' mnt' : '') : m + ' mnt'; }
  function today() { var d = new Date(), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  var lama = '';
  function render() {
    var sess = readJSON('rm-session'), prof = readJSON('rm-profile') || {}, c = TT.child();
    var name = c.name || prof.child_name || '', age = c.age ? c.age.text : (prof.child_age ? prof.child_age + ' tahun' : '');
    var st = TT.stats(), td = (st.days || {})[today()] || {}, sec = 0;
    Object.keys(td).forEach(function (g) { sec += td[g].sec || 0; });
    var ach = Object.keys(st.ach || {}).length, admin = TT.isAdmin();
    var sapa = sess ? (prof.parent_name ? 'Halo, ' + esc(prof.parent_name) : 'Halo!') : 'Main sebagai tamu';
    var isi =
      '<div class="hp-top"><div class="hp-ava" aria-hidden="true">' + esc(prof.avatar || (name ? '🧒' : '🎮')) + '</div>' +
      '<div class="hp-who"><b>' + esc(name || 'Si Kecil') + '</b>' + (age ? ' <span class="hp-age">' + esc(age) + '</span>' : '') +
      '<div class="hp-sub">' + sapa + (sess ? ' · ' + esc(sess.user.email) : ' · <a href="/masuk/">Masuk untuk simpan progres</a>') + (admin ? ' · <span class="hp-adm">🔓 Super admin</span>' : '') + '</div></div>' +
      '<button type="button" class="hp-btn" id="hpPar">Kontrol Orang Tua</button></div>' +
      '<div class="hp-stats"><div><b>🪙 ' + TT.coins() + '</b><span>Koin</span></div><div><b>⏱️ ' + dur(sec) + '</b><span>Main hari ini</span></div>' +
      '<div><b>⭐ ' + ach + '</b><span>Pencapaian</span></div><div><b>' + (admin ? '🔓 Semua' : '🎁 ' + TT.catalog.items().filter(function (i) { return !i.free && TT.profile.data().owned[i.id]; }).length) + '</b><span>Item terbuka</span></div></div>' +
      (name && c.age ? '' : '<div class="hp-hint">Isi tanggal lahir anak di Kontrol Orang Tua agar usianya terhitung otomatis.</div>');
    var ka = document.getElementById('koinAtas'); if (ka) ka.textContent = TT.coins();
    if (isi === lama) return; lama = isi; box.innerHTML = isi; // gambar ulang hanya bila berubah
    var b = document.getElementById('hpPar');
    if (b) b.onclick = function () { TT.openParentDashboard({ games: window.GAMES || [] }).then(render); };
  }
  TT.init().then(function () {
    render();
    ['coins', 'owned', 'child'].forEach(function (e) { TT.on(e, render); });
    setInterval(function () { if (document.visibilityState === 'visible' && !document.querySelector('.tt-ov')) render(); }, 4000);
  }).catch(function (e) { console.warn('[hub]', e); });
})();
