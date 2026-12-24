// Pendaftaran penguji (/penguji/) dan masukan orang tua (/masukan/). Datanya hanya bisa dibaca akun pemilik.
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var ua = navigator.userAgent, model = ((/Android [\d.]+; ([^;)]+)/.exec(ua) || [])[1] || '').replace(/ Build.*/, '').trim(); if (model.length < 2) model = '';
  var tunjuk = function (a, b) { $(a).hidden = true; $(b).hidden = false; scrollTo(0, 0); var h = $(b).querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  function galat(e) {
    var m = String(e && e.message || '');
    if (/email-salah/.test(m)) return 'Alamat emailnya belum benar. Contoh: nama@gmail.com';
    if (/ramai/.test(m)) return 'Sedang ramai. Coba lagi satu jam lagi.';
    if (/penuh/.test(m)) return 'Pendaftaran sudah penuh. Terima kasih sudah berminat.';
    if (e && (e.code === 'PGRST202' || e.status === 404)) return 'Formulir ini belum dibuka. Coba lagi nanti.';
    if (!navigator.onLine || /fetch|network/i.test(m)) return 'Tidak ada internet. Periksa koneksi, lalu coba lagi.';
    return 'Belum terkirim. Coba sekali lagi.';
  }
  function kirim(f, g, nama, isi, sesudah) {
    var b = f.querySelector('[type=submit]'); if (b.disabled) return; b.disabled = true; $(g).textContent = '';
    RM.rpc(nama, isi).then(sesudah).catch(function (e) { $(g).textContent = galat(e); }).then(function () { b.disabled = false; });
  }

  // ---------- pendaftaran ----------
  if ($('fDaftar')) {
    $('hp').value = model;
    $('fDaftar').onsubmit = function (e) {
      e.preventDefault(); var m = $('email').value.trim().toLowerCase();
      if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(m)) { $('gDaftar').textContent = galat({ message: 'email-salah' }); $('email').focus(); return; }
      if (!$('setuju').checked) { $('gDaftar').textContent = 'Centang persetujuannya dulu.'; $('setuju').focus(); return; }
      kirim(this, 'gDaftar', 'tt_daftar_penguji', { p_email: m, p_hp: $('hp').value }, function () { tunjuk('daftar', 'sudah'); });
    };
    $('ajak').onclick = function () {
      var t = 'Bantu coba game anak Tumbuh Tahu Main sebelum terbit di Play Store. Gratis, tanpa iklan. Daftar di sini:', u = 'https://main.tumbuhtahu.com/penguji/';
      if (navigator.share) navigator.share({ text: t, url: u }).catch(function () {}); else open('https://wa.me/?text=' + encodeURIComponent(t + ' ' + u), '_blank', 'noopener');
    };
    pemilik();
  }

  // ---------- halaman pemilik ----------
  function salin(b, t) {
    var asli = b.textContent, usai = function (ok) { b.textContent = ok ? 'Tersalin' : 'Gagal menyalin'; setTimeout(function () { b.textContent = asli; }, 1800); };
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { usai(true); }, function () { var a = document.createElement('textarea'), ok = false; a.value = t; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); usai(ok); });
  }
  function el(t, isi, k) { var x = document.createElement(t); if (isi != null) x.textContent = isi; if (k) x.className = k; return x; }
  function pemilik() {
    if (!RM.user()) return;
    RM.rpc('tt_data_penguji', {}, true).then(function (d) {
      var P = d.penguji, M = d.masukan, tgl = function (s) { return new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); };
      $('daftar').hidden = true; $('pemilik').hidden = false;
      $('nP').textContent = P.length; $('nM').textContent = M.length; $('nK').textContent = M.filter(function (m) { return m.kutip; }).length;
      var rata = M.length ? (M.reduce(function (a, m) { return a + m.bintang; }, 0) / M.length).toFixed(1).replace('.', ',') : '-'; $('nB').textContent = rata;
      $('kurang').textContent = P.length >= 15 ? 'Pendaftar sudah cukup. Google meminta minimal 12 yang ikut 14 hari tanpa putus.' : 'Kurang ' + (15 - P.length) + ' orang dari target 15.';
      function baris(isi, arg, tanya) { var li = el('li'), k = el('div'), b = el('button', 'Hapus'); isi.forEach(function (x) { k.appendChild(x); }); b.type = 'button'; var yakin = 0; b.onclick = function () { if (!yakin) { yakin = 1; b.textContent = 'Yakin hapus?'; b.setAttribute('aria-label', tanya); setTimeout(function () { yakin = 0; b.textContent = 'Hapus'; }, 4000); return; } b.disabled = true; RM.rpc('tt_hapus_penguji', arg, true).then(pemilik, function () { b.disabled = false; b.textContent = 'Gagal'; }); }; li.append(k, b); return li; }
      $('lP').replaceChildren.apply($('lP'), P.length ? P.map(function (p) { return baris([el('b', p.email), el('p', [p.hp, tgl(p.dibuat)].filter(Boolean).join(', '), 'muted')], { p_email: p.email }, 'Yakin hapus ' + p.email); }) : [el('li', 'Belum ada pendaftar.')]);
      $('lM').replaceChildren.apply($('lM'), M.length ? M.map(function (m) { var a = [el('b', m.bintang + ' dari 5 bintang' + (m.suka ? ', suka ' + m.suka : ''))]; if (m.kendala) a.push(el('p', 'Kendala: ' + m.kendala)); if (m.saran) a.push(el('p', m.saran)); a.push(el('p', [m.kutip ? 'Boleh dikutip' + (m.nama ? ' sebagai ' + m.nama : '') : 'Tidak untuk dikutip', m.hp, m.sumber, tgl(m.dibuat)].filter(Boolean).join(', '), 'muted')); return baris(a, { p_masukan: m.id }, 'Yakin hapus masukan ini'); }) : [el('li', 'Belum ada masukan.')]);
      $('sEmail').disabled = !P.length; $('sEmail').onclick = function () { salin(this, P.map(function (p) { return p.email; }).join(', ')); };
      $('sRingkas').onclick = function () { salin(this, 'Ringkasan uji Tumbuh Tahu Main\nPendaftar: ' + P.length + '\nJenis HP: ' + (P.map(function (p) { return p.hp; }).filter(Boolean).join(', ') || '-') + '\nMasukan: ' + M.length + ', rata-rata ' + rata + ' dari 5\n' + M.map(function (m, i) { return '\n' + (i + 1) + '. ' + tgl(m.dibuat) + ', ' + m.bintang + ' bintang, ' + (m.hp || 'HP tidak diketahui') + ', ' + (m.sumber || 'web') + (m.suka ? '\n   Suka: ' + m.suka : '') + (m.kendala ? '\n   Kendala: ' + m.kendala : '') + (m.saran ? '\n   Saran: ' + m.saran : '') + '\n   ' + (m.kutip ? 'Boleh dikutip' : 'Tidak untuk dikutip'); }).join('')); };
      $('uCsv').onclick = function () { var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['\ufeff' + [['email', 'hp', 'tanggal']].concat(P.map(function (p) { return [p.email, p.hp, p.dibuat]; }), [[]], [['bintang', 'suka', 'kendala', 'saran', 'boleh dikutip', 'nama', 'hp', 'sumber', 'tanggal']], M.map(function (m) { return [m.bintang, m.suka, m.kendala, m.saran, m.kutip ? 'ya' : 'tidak', m.nama, m.hp, m.sumber, m.dibuat]; })).map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv' }));
        a.download = 'penguji-tumbuh-tahu-main.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); };
    }).catch(function () {}); // bukan pemilik: formulir biasa tetap tampil
  }

  // ---------- masukan ----------
  if ($('fMasuk')) {
    var hasil = 0, nilai = 0;
    var soal = function () { var a = 6 + Math.floor(Math.random() * 4), b = 5 + Math.floor(Math.random() * 4); hasil = a + b; $('soal').textContent = 'Berapa ' + a + ' + ' + b + '?'; $('jawab').value = ''; }; soal();
    $('fSoal').onsubmit = function (e) { e.preventDefault(); if (+$('jawab').value === hasil) return tunjuk('gerbang', 'isi'); $('gSoal').textContent = 'Belum tepat, coba soal baru.'; soal(); $('jawab').focus(); };
    (window.GAMES || []).forEach(function (g) { if (g.status === 'live') $('suka').add(new Option(g.title, g.title)); });
    for (var i = 1; i <= 5; i++) (function (n) {
      var l = el('label'); l.innerHTML = '<input type="radio" name="bin" value="' + n + '" aria-label="' + n + ' bintang"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.800 2.800 5.900 6.400.800-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.800Z"/></svg>';
      l.firstChild.onchange = function () { nilai = n; [].forEach.call($('bintang').children, function (x, j) { x.classList.toggle('on', j < n); }); $('gMasuk').textContent = ''; }; $('bintang').appendChild(l);
    })(i);
    $('kutip').onchange = function () { $('bNama').hidden = !this.checked; };
    $('fMasuk').onsubmit = function (e) {
      e.preventDefault(); if (!nilai) { $('gMasuk').textContent = 'Pilih bintangnya dulu.'; $('bintang').querySelector('input').focus(); return; }
      kirim(this, 'gMasuk', 'tt_kirim_masukan', { p_bintang: nilai, p_suka: $('suka').value, p_kendala: $('kendala').value, p_saran: $('saran').value, p_kutip: $('kutip').checked, p_nama: $('nama').value, p_hp: model, p_sumber: window.TT_IN_PLAY_APP ? 'aplikasi' : 'web' }, function () { tunjuk('isi', 'usai'); });
    };
  }
})();
