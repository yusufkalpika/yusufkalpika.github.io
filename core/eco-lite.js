// Mode ringan TumbuhTahu: game tanpa item terkunci hanya MEMBERI koin (dompet bersama), tanpa mengubah progres game.
// <script src="/core/eco-lite.js" data-game="kereta" data-reward="perjalanan"></script>  -> window.TTLite.reward(eventId)
(function () {
  'use strict';
  var me = document.currentScript, GAME = me && me.getAttribute('data-game'), NAME = me && me.getAttribute('data-reward');
  var TT = null;
  function token() { try { var s = JSON.parse(localStorage.getItem('rm-session') || 'null'); return s && s.access_token && s.expires_at - 30 > Date.now() / 1000 ? s.access_token : null; } catch (_) { return null; } }
  try { if (window.TumbuhTahu) TT = window.TumbuhTahu.createDefault({ apiBase: window.TT_API || '', devMode: !!window.TT_DEV, getAuthToken: token }); } catch (e) { console.warn('[ttlite]', e); }
  var chip;
  function paint() { if (chip && TT) chip.querySelector('b').textContent = TT.coins(); }
  function init() {
    if (!TT) return;
    var bar = document.getElementById('topbar'); if (bar) {
      chip = document.createElement('a'); chip.className = 'chip'; chip.href = '/'; chip.title = 'Koin kamu (dipakai di game lain)';
      chip.innerHTML = '<span>🪙 <b>0</b></span>'; var home = bar.querySelector('a.chip'); home ? home.after(chip) : bar.prepend(chip);
    }
    TT.on('coins', paint); TT.init().catch(function () {}); paint();
  }
  window.TTLite = { TT: TT, coins: function () { return TT ? TT.coins() : 0; }, reward: function (eventId) { try { if (TT && GAME && NAME) TT.reward(GAME, NAME, GAME + ':' + eventId); } catch (_) {} } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); }); else setTimeout(init, 0);
})();
