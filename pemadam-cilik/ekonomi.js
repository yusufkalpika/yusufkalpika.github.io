// Pemadam Cilik <-> TumbuhTahu Core: koin dari misi, kosmetik truk (warna, roda, velg, sirene, kaca) di Garasi.
// Bila Core gagal dimuat, game TETAP jalan dengan pilihan gratis saja. Progres lama (pemadam-cilik:data) tidak disentuh.
(function () {
  'use strict';
  var GAME = 'pemadam';
  // urutan HARUS sama dengan tombol di panel dan item di catalog.json (dicek di tes)
  var SLOTS = {
    warna: { box: 'swPaint', keys: ['merah', 'jingga', 'kuning', 'hijau', 'tosca', 'biru', 'ungu', 'jambu', 'putih', 'perak', 'hitam', 'hijaumuda'] },
    roda: { box: 'wheelStyles', keys: ['standar', 'offroad', 'sport', 'raksasa'] },
    velg: { box: 'swRim', keys: ['krom', 'hitam', 'emas', 'merah', 'putih', 'biru'] },
    sirene: { box: 'sirens', keys: ['tanpa', 'polisi', 'kuning', 'ambulans', 'pemadam'] },
    kaca: { box: 'tints', keys: ['terang', 'gelap', 'biru'] },
  };
  var FREE = { warna: [0, 1, 2, 3], roda: [0], velg: [0, 1], sirene: [0, 4], kaca: [0] };
  var $ = function (id) { return document.getElementById(id); };
  var id = function (slot, i) { return GAME + '_' + slot + '_' + SLOTS[slot].keys[i]; };
  function token() {
    try { var s = JSON.parse(localStorage.getItem('rm-session') || 'null'); return s && s.access_token && s.expires_at - 30 > Date.now() / 1000 ? s.access_token : null; } catch (_) { return null; }
  }
  var TT = null;
  try {
    if (window.TumbuhTahu) TT = window.TumbuhTahu.createDefault({
      apiBase: window.TT_API || '', devMode: !!window.TT_DEV, getAuthToken: token,
      onOpenAccount: function () { location.assign('/masuk/?next=' + encodeURIComponent(location.pathname)); },
    });
  } catch (e) { console.warn('[pemadam] Core gagal dimuat', e); TT = null; }

  function owns(slot, i) { return TT ? TT.owns(id(slot, i)) : FREE[slot].indexOf(i) >= 0; }
  function box(slot) { return $(SLOTS[slot].box); }
  function indexOf(slot, el) { var b = box(slot); if (!b) return -1; var c = el; while (c && c.parentNode !== b) c = c.parentNode; return c ? Array.prototype.indexOf.call(b.children, c) : -1; }
  function selected(slot) { var b = box(slot); if (!b) return -1; for (var i = 0; i < b.children.length; i++) if (b.children[i].classList.contains('sel')) return i; return -1; }

  // warna bebas (pemilih warna) melewati kunci, jadi disembunyikan
  var cp = $('colPaint'); if (cp) { var lab = cp.closest('label') || cp; lab.style.display = 'none'; }

  function paint() {
    Object.keys(SLOTS).forEach(function (slot) {
      var b = box(slot); if (!b) return;
      for (var i = 0; i < b.children.length; i++) { b.children[i].classList.toggle('ttLock', !owns(slot, i)); b.children[i].classList.toggle('ttOpen', !!(TT && TT.openedByAdmin(id(slot, i)))); }
    });
    var n = $('coinN'); if (n && TT) n.textContent = TT.coins();
  }
  var gw = $('btnKoin'); if (gw) gw.style.display = TT ? '' : 'none';

  function openGarage() {
    if (!TT) return false;
    TT.openGarage(GAME, {
      title: 'Garasi Truk', icon: '🚒',
      onEquip: function (it) { applyItem(it.id, true); },
      onClose: paint,
    });
    return true;
  }
  function applyItem(itemId, fromGarage) {
    var m = /^pemadam_([a-z]+)_([a-z]+)$/.exec(itemId); if (!m || !SLOTS[m[1]]) return;
    var slot = m[1], i = SLOTS[slot].keys.indexOf(m[2]), b = box(slot);
    if (i < 0 || !b || !b.children[i]) return;
    if (selected(slot) !== i) { applying = true; b.children[i].click(); applying = false; }
    if (TT && TT.owns(itemId)) TT.profile.equip(GAME, itemId);
  }
  var applying = false;

  Object.keys(SLOTS).forEach(function (slot) {
    var b = box(slot); if (!b) return;
    b.addEventListener('click', function (e) {
      if (applying) return;
      var i = indexOf(slot, e.target); if (i < 0) return;
      if (!owns(slot, i)) { e.preventDefault(); e.stopImmediatePropagation(); if (!openGarage()) { /* tanpa Core: pilihan terkunci tidak bisa dipakai */ } return; }
      setTimeout(function () { if (TT) TT.profile.equip(GAME, id(slot, i)); }, 0);
    }, true);
  });
  if (gw) gw.addEventListener('click', function (e) { e.preventDefault(); openGarage(); });

  function start() {
    if (TT) {
      // Pemain lama: pilihan yang sedang dipakai sebelum ada koin tidak dikunci (sekali saja).
      var g = TT.game(GAME, { version: 1, defaults: function () { return { gifted: false }; }, migrations: {} });
      if (!g.data().gifted) {
        g.data().gifted = true; g.save();
        var gift = [];
        Object.keys(SLOTS).forEach(function (slot) { var s = selected(slot); if (s >= 0 && !TT.owns(id(slot, s))) gift.push(id(slot, s)); });
        if (gift.length) TT.profile.mergeEntitlements(gift, 'gift');
      }
      // pulihkan pilihan tersimpan (hanya yang dimiliki)
      Object.keys(SLOTS).forEach(function (slot) { var eq = TT.equipped(GAME, slot); if (eq && TT.owns(eq)) applyItem(eq); });
      ['coins', 'owned', 'equip'].forEach(function (ev) { TT.on(ev, paint); });
      TT.init().catch(function () {});
    }
    paint();
  }

  // dipanggil pemadam.js saat misi selesai
  window.PemadamEco = {
    TT: TT, owns: owns, openGarage: openGarage, coins: function () { return TT ? TT.coins() : 0; },
    mission: function (missionId, d) {
      if (!TT) return;
      TT.reward(GAME, 'misi_selesai', 'pemadam:m:' + d.total);
      if ((d.done[missionId] || 0) === 1) TT.reward(GAME, 'misi_baru', 'pemadam:new:' + missionId);
    },
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
