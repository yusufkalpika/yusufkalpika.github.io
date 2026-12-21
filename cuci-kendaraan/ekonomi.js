// Cuci Kendaraan <-> TumbuhTahu Core: koin dari mencuci, kendaraan tambahan di Garasi.
// Core gagal dimuat -> game tetap jalan dengan kendaraan gratis. Progres lama tidak disentuh.
(function () {
  'use strict';
  var GAME = 'cuci', IDS = ['mobil', 'motor', 'bus', 'truk', 'pemadam', 'polisi', 'ambulans', 'traktor'], FREE = ['mobil', 'motor', 'bus', 'truk'];
  var $ = function (i) { return document.getElementById(i); };
  function token() { try { var s = JSON.parse(localStorage.getItem('rm-session') || 'null'); return s && s.access_token && s.expires_at - 30 > Date.now() / 1000 ? s.access_token : null; } catch (_) { return null; } }
  var TT = null;
  try { if (window.TumbuhTahu) TT = window.TumbuhTahu.createDefault({ apiBase: window.TT_API || '', devMode: !!window.TT_DEV, getAuthToken: token,
    onOpenAccount: function () { location.assign('/masuk/?next=' + encodeURIComponent(location.pathname)); } }); } catch (e) { console.warn('[cuci] Core gagal', e); }
  function owns(v) { return TT ? TT.owns(GAME + '_' + v) : FREE.indexOf(v) >= 0; }
  function open() { if (!TT) return; TT.openGarage(GAME, { title: 'Garasi Cuci', icon: '🧽', onEquip: function (it) { var v = it.id.slice(GAME.length + 1), d = window.__cuci && window.__cuci.list().filter(function (x) { return x.id === v; })[0]; if (d) window.__cuci.select(d); }, onClose: paint }); }
  function paint() {
    var g = $('pickGrid'); if (g) for (var i = 0; i < g.children.length; i++) { g.children[i].classList.toggle('ttLock', !owns(IDS[i])); g.children[i].classList.toggle('ttOpen', !!(TT && TT.openedByAdmin(GAME + '_' + IDS[i]))); }
    var n = $('coinN'); if (n && TT) n.textContent = TT.coins();
  }
  window.CuciEco = { owns: owns, open: open, coins: function () { return TT ? TT.coins() : 0; }, TT: TT,
    washed: function (v, total) { if (TT) TT.reward(GAME, 'cuci_selesai', 'cuci:' + total); } };
  var k = $('btnKoin'); if (k) { k.style.display = TT ? '' : 'none'; k.addEventListener('click', open); }
  function start() {
    if (TT) {
      try { var d = JSON.parse(localStorage.getItem('cuci-kendaraan:data') || '{}'), gift = [];
        Object.keys(d.washed || {}).concat(d.cur ? [d.cur] : []).forEach(function (v) { if (IDS.indexOf(v) >= 0 && FREE.indexOf(v) < 0) gift.push(GAME + '_' + v); });
        if (gift.length) TT.profile.mergeEntitlements(gift, 'gift'); } catch (_) {}
      ['coins', 'owned', 'equip'].forEach(function (e) { TT.on(e, paint); });
      TT.init().catch(function () {});
    }
    paint(); var g = $('pickGrid'); if (g) new MutationObserver(paint).observe(g, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
