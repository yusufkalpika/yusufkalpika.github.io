// Kartu pembuka "Ayo main!" untuk game: ikon, judul, cara main, tombol Mulai, petunjuk keyboard.
// Pakai: <script src="/core/intro.js?v=1" data-icons="🚙⛰️" data-title="Judul" data-text="Cara main" data-keys="WASD kemudi"></script>
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me || document.getElementById('ttIntro')) return;
  var d = me.dataset;
  var css = '#ttIntro{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:16px;background:linear-gradient(180deg,rgba(10,16,32,.25),rgba(10,16,32,.72));transition:opacity .4s;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#ttIntro.hide{opacity:0;pointer-events:none}' +
    '#ttIntro .tb{width:min(460px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:rgba(14,22,40,.95);border:1px solid rgba(255,255,255,.14);border-radius:26px;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.45);text-align:center;color:#dbe4f5}' +
    '#ttIntro .ti{font-size:52px;line-height:1.2}#ttIntro h1{margin:6px 0 8px;font-size:30px;font-weight:800;color:#ffd166}' +
    '#ttIntro p{margin:0 0 16px;font-size:16px;line-height:1.5}' +
    '#ttIntro .tg{font-weight:800;font-size:22px;font-family:inherit;padding:14px 38px;border-radius:999px;background:#3ddc97;color:#08321f;border:0;box-shadow:0 6px 0 #22915f;cursor:pointer}' +
    '#ttIntro .tg:active{transform:translateY(3px);box-shadow:0 3px 0 #22915f}#ttIntro .tg:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
    '#ttIntro .tk{margin:16px 0 0;font-size:12px;opacity:.7}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'ttIntro'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', d.title || 'Selamat datang');
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  var tb = el('div', 'tb');
  tb.appendChild(el('div', 'ti', d.icons || '🎮'));
  tb.appendChild(el('h1', '', d.title || 'Ayo main!'));
  tb.appendChild(el('p', '', d.text || ''));
  var go = el('button', 'tg', '▶ Mulai'); go.type = 'button'; tb.appendChild(go);
  if (d.keys) tb.appendChild(el('p', 'tk', 'Keyboard: ' + d.keys));
  box.appendChild(tb);
  // sentuhan di kartu tidak boleh tembus ke game di belakang
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown', 'keyup', 'wheel'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
  function close() { box.classList.add('hide'); setTimeout(function () { box.remove(); st.remove(); }, 450); document.removeEventListener('keydown', onKey, true); }
  function onKey(e) { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); close(); } }
  go.addEventListener('click', close);
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(box); go.focus({ preventScroll: true });
})();
