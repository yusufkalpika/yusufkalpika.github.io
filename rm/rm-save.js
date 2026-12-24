/*
 * Ruang Main: login akun orang tua + simpan progres per pengguna (Supabase).
 * Tanpa pustaka luar: memakai REST Supabase langsung, ~6 KB.
 *
 * Pasang di hub (wajib login dulu), di <head> tanpa defer agar cepat dialihkan:
 *   <script src="/rm/rm-save.js?v=3" data-hub></script>
 * Pasang di tiap game (sinkron progres otomatis):
 *   <script src="/rm/rm-save.js?v=3" data-game="puzzle-gambar"></script>
 *
 * Game tidak perlu diubah: progres yang sudah disimpan game di localStorage
 * (dengan awalan di PREFIX di bawah, atau kunci "<id-game>:...") ikut terkirim
 * ke akun yang sedang login dan dimuat lagi di HP lain.
 */
(function () {
  'use strict';

  // === Isi dua nilai ini dari Supabase: Project Settings > API ===
  // Dibuka oleh halaman Uji HP: pakai salinan simpanan di memori, tanpa akun dan tanpa musik,
  // supaya pengujian tidak pernah mengubah progres, koin, atau data di server.
  if (window.name === 'uji-hp') {
    try {
      var asli = window.localStorage, isi = new Map();
      for (var q = 0; q < asli.length; q++) { var kq = asli.key(q); if (kq !== 'rm-session') isi.set(kq, asli.getItem(kq)); }
      isi.set('tt-musik-mati', '1');
      Object.defineProperty(window, 'localStorage', { configurable: true, value: {
        getItem: function (k) { k = String(k); return isi.has(k) ? isi.get(k) : null; }, setItem: function (k, v) { isi.set(String(k), String(v)); },
        removeItem: function (k) { isi.delete(String(k)); }, clear: function () { isi.clear(); }, key: function (i) { return Array.from(isi.keys())[i] || null; }, get length() { return isi.size; }
      } });
    } catch (e) {}
  }

  var CFG = {
    url: 'https://bnacnaveonbtmhtntava.supabase.co',
    key: 'sb_publishable_5mgwKRmNJJL2W5BEKSDo_w_W6bxbegF',
    loginPath: '/masuk/',
    // Cloudflare Web Analytics (tanpa cookie). Token situs ini publik, boleh ada di kode.
    cfBeacon: 'c1098ccabe354c5f94d61adec8aaecbc',
    cfHost: 'main.tumbuhtahu.com'
  };

  // Awalan kunci localStorage yang sudah dipakai game yang ada (id = id di games.js).
  // Game lain cukup memakai kunci "<id-game>:..." atau ditambahkan di sini.
  var PREFIX = {
    'robot-coding': [], 'jaga-siber': [], 'bengkel-robot': [], 'ajari-ai': [],
    'puzzle-gambar': ['pz-'],
    'beres-beres': ['rr-'],
    'kebun-binatang': ['kbk-'],
    'balok-ceria': ['balokceria.'],
    'rakit-baut': ['rakit-baut'],
    'labirin': ['labirin.'],
    'rambu-lalu-lintas': ['rambu.']
  };

  var SK = 'rm-session', OWNER = 'rm-owner', SENT = 'rm-sent:', PROF = 'rm-profile', GUEST = 'rm-guest';
  var MAX = 200 * 1024;
  var ls = window.localStorage;
  var refreshing = null;

  function now() { return Math.floor(Date.now() / 1000); }
  function readJSON(k) { try { return JSON.parse(ls.getItem(k)); } catch (e) { return null; } }

  function prefixesFor(game) { return (PREFIX[game] || []).concat([game + ':']); }
  function allPrefixes() {
    var out = [];
    Object.keys(PREFIX).forEach(function (g) { out = out.concat(prefixesFor(g)); });
    return out;
  }
  function keysWith(prefixes) {
    var out = [];
    for (var i = 0; i < ls.length; i++) {
      var k = ls.key(i);
      if (k && prefixes.some(function (p) { return k.indexOf(p) === 0; })) out.push(k);
    }
    return out;
  }
  function gameOfKey(k) {
    var games = Object.keys(PREFIX);
    for (var i = 0; i < games.length; i++) {
      if (prefixesFor(games[i]).some(function (p) { return k.indexOf(p) === 0; })) return games[i];
    }
    var m = /^([a-z0-9-]{1,40}):/.exec(k);
    return m ? m[1] : null;
  }
  function knownGames() {
    var set = {};
    Object.keys(PREFIX).forEach(function (g) { set[g] = 1; });
    for (var i = 0; i < ls.length; i++) {
      var k = ls.key(i);
      var g = k && k.indexOf('rm-') !== 0 ? gameOfKey(k) : null;
      if (g) set[g] = 1;
    }
    return Object.keys(set);
  }
  function collect(game) {
    var o = {};
    keysWith(prefixesFor(game)).forEach(function (k) { o[k] = ls.getItem(k); });
    return o;
  }
  function clearGameData() {
    knownGames().forEach(function (g) {
      keysWith(prefixesFor(g)).forEach(function (k) { ls.removeItem(k); });
      ls.removeItem(SENT + g);
    });
  }

  // ---------- HTTP ----------
  function api(path, opt) {
    opt = opt || {};
    var h = { apikey: CFG.key, 'Content-Type': 'application/json' };
    if (opt.token) h.Authorization = 'Bearer ' + opt.token;
    if (opt.prefer) h.Prefer = opt.prefer;
    return fetch(CFG.url + path, {
      method: opt.method || (opt.body ? 'POST' : 'GET'),
      headers: h,
      body: opt.body ? JSON.stringify(opt.body) : undefined,
      keepalive: !!opt.keepalive
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null;
        try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
        if (!r.ok) {
          var err = new Error((j && (j.msg || j.message || j.error_description || j.error)) || ('HTTP ' + r.status));
          err.status = r.status;
          err.code = j && (j.error_code || j.code);
          throw err;
        }
        return j;
      });
    });
  }

  // ---------- Sesi ----------
  function saveSession(s) {
    var v = {
      access_token: s.access_token,
      refresh_token: s.refresh_token,
      expires_at: s.expires_at || (now() + (s.expires_in || 3600)),
      user: { id: s.user.id, email: s.user.email }
    };
    ls.setItem(SK, JSON.stringify(v));
    return v;
  }
  function dropSession() { ls.removeItem(SK); }

  function getSession() {
    var s = readJSON(SK);
    if (!s || !s.refresh_token || !s.user) return Promise.resolve(null);
    if (s.expires_at - 60 > now()) return Promise.resolve(s);
    if (!refreshing) {
      refreshing = api('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh_token } })
        .then(saveSession)
        .catch(function (e) {
          if (e.status && e.status >= 400 && e.status < 500) { dropSession(); return null; }
          return s; // offline: tetap boleh main, sinkron nanti
        })
        .then(function (v) { refreshing = null; return v; });
    }
    return refreshing;
  }

  // ---------- Sinkron ----------
  function flush(game, s, keepalive) {
    var data = collect(game);
    var body = JSON.stringify(data);
    if (body === ls.getItem(SENT + game)) return Promise.resolve(false);
    if (body === '{}' && ls.getItem(SENT + game) === null) return Promise.resolve(false);
    if (body.length > MAX) { console.warn('[RM] progres ' + game + ' terlalu besar, tidak dikirim'); return Promise.resolve(false); }
    return api('/rest/v1/progress?on_conflict=user_id,game_id', {
      token: s.access_token,
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: [{ user_id: s.user.id, game_id: game, data: data }],
      keepalive: keepalive
    }).then(function () { ls.setItem(SENT + game, body); return true; });
  }

  function flushAll(s, keepalive) {
    if (ls.getItem(OWNER) !== s.user.id) return Promise.resolve();
    return Promise.all(knownGames().map(function (g) {
      return flush(g, s, keepalive).catch(function (e) { console.warn('[RM] gagal simpan', g, e.message); });
    }));
  }

  // Muat semua progres akun ini ke localStorage.
  function hydrate(s) {
    return api('/rest/v1/progress?select=game_id,data', { token: s.access_token }).then(function (rows) {
      var owner = ls.getItem(OWNER);
      var cloud = {};
      (rows || []).forEach(function (r) { cloud[r.game_id] = r.data || {}; });
      if (owner && owner !== s.user.id) clearGameData();       // akun lain di HP ini: bersihkan
      var adoptGuest = !owner;                                   // belum pernah login di HP ini
      Object.keys(cloud).forEach(function (g) {
        keysWith(prefixesFor(g)).forEach(function (k) { ls.removeItem(k); });
        var d = cloud[g];
        Object.keys(d).forEach(function (k) {
          if (gameOfKey(k) === g && typeof d[k] === 'string') ls.setItem(k, d[k]);
        });
        ls.setItem(SENT + g, JSON.stringify(collect(g)));
      });
      if (!adoptGuest) {
        knownGames().forEach(function (g) { if (!cloud[g]) ls.removeItem(SENT + g); });
      }
      ls.setItem(OWNER, s.user.id);
      // Progres tamu yang belum ada di akun ikut diunggah.
      return flushAll(s);
    });
  }

  // ---------- Login ----------
  function afterLogin(s) {
    ls.removeItem(GUEST);
    return hydrate(s).then(function () { return loadProfile(s); }).then(function () { return s; });
  }
  // Kirim kode 6 angka + tombol "Masuk" di email yang sama (cadangan kalau kode sulit diketik).
  function sendCode(email, next) {
    var back = location.origin + CFG.loginPath + (next && next !== '/' ? '?next=' + encodeURIComponent(next) : '');
    return api('/auth/v1/otp?redirect_to=' + encodeURIComponent(back), { body: { email: email, create_user: true } });
  }
  function verifyCode(email, code) {
    return api('/auth/v1/verify', { body: { type: 'email', email: email, token: code } })
      .then(function (r) { return afterLogin(saveSession(r)); });
  }
  // Masuk dari tombol di email: token datang di bagian # alamat.
  function consumeLink() {
    var h = location.hash.replace(/^#/, '');
    if (!h) return Promise.resolve(null);
    var q = new URLSearchParams(h);
    if (q.get('error') || q.get('error_description')) {
      history.replaceState(null, '', location.pathname + location.search);
      var e = new Error(q.get('error_description') || q.get('error')); e.code = q.get('error_code'); return Promise.reject(e);
    }
    var at = q.get('access_token'), rt = q.get('refresh_token');
    if (!at || !rt) return Promise.resolve(null);
    history.replaceState(null, '', location.pathname + location.search);
    return api('/auth/v1/user', { token: at }).then(function (u) {
      var s = saveSession({ access_token: at, refresh_token: rt, expires_at: Number(q.get('expires_at')) || 0, expires_in: Number(q.get('expires_in')) || 3600, user: u });
      return afterLogin(s);
    });
  }
  // ---------- Profil (orang tua + anak, data minimal) ----------
  function cachedProfile() { return readJSON(PROF); }
  function loadProfile(s) {
    return api('/rest/v1/profiles?select=parent_name,child_name,child_age,avatar', { token: s.access_token })
      .then(function (rows) { var p = rows && rows[0] || null; if (p) ls.setItem(PROF, JSON.stringify(p)); else ls.removeItem(PROF); return p; })
      .catch(function () { return cachedProfile(); });
  }
  function getProfile() { return getSession().then(function (s) { return s ? loadProfile(s) : null; }); }
  function saveProfile(p) {
    return getSession().then(function (s) {
      if (!s) throw new Error('Belum login');
      var row = { user_id: s.user.id, parent_name: p.parent_name || null, child_name: p.child_name || null,
        child_age: p.child_age ? Number(p.child_age) : null, avatar: p.avatar || null };
      return api('/rest/v1/profiles?on_conflict=user_id', { token: s.access_token, prefer: 'resolution=merge-duplicates,return=minimal', body: [row] })
        .then(function () { delete row.user_id; ls.setItem(PROF, JSON.stringify(row)); return row; });
    });
  }
  function playAsGuest() { ls.setItem(GUEST, '1'); }
  function signOut() {
    return getSession().then(function (s) {
      if (!s) return;
      return flushAll(s)
        .then(function () { return api('/auth/v1/logout', { token: s.access_token, method: 'POST' }); })
        .catch(function () {});
    }).then(function () { clearGameData(); ls.removeItem(OWNER); ls.removeItem(PROF); dropSession(); });
  }
  function deleteAccount() {
    return getSession().then(function (s) {
      if (!s) throw new Error('Belum login');
      return api('/rest/v1/rpc/delete_me', { token: s.access_token, body: {} });
    }).then(function () { clearGameData(); ls.removeItem(OWNER); ls.removeItem(PROF); dropSession(); });
  }

  function safeNext(n) {
    return (typeof n === 'string' && /^\/(?!\/)[^\s\\]*$/.test(n)) ? n : '/';
  }

  // ---------- Mode halaman ----------
  var me = document.currentScript;
  var mode = me && me.hasAttribute('data-hub') ? 'hub' : (me && me.getAttribute('data-game') ? 'game' : 'lib');
  var GAME = me && me.getAttribute('data-game');

  function addAccountButton(s) {
    var prof = s && cachedProfile();
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { addAccountButton(s); }); return; }
    if (document.getElementById('rm-akun')) return;
    var a = document.createElement('a');
    a.id = 'rm-akun';
    a.href = CFG.loginPath;
    a.title = s ? 'Akun orang tua: ' + s.user.email : 'Masuk untuk menyimpan progres';
    a.setAttribute('aria-label', s ? 'Akun orang tua' : 'Masuk untuk menyimpan progres');
    a.textContent = s ? ((prof && prof.avatar) || '👤') : '👤 Simpan progres';
    a.style.cssText = 'position:fixed;top:12px;right:12px;z-index:50;height:42px;display:grid;place-items:center;' +
      (s ? 'width:42px;font-size:20px;' : 'padding:0 14px;font:600 14px/1 system-ui,sans-serif;color:#fff;') +
      'border-radius:999px;background:rgba(11,16,48,.75);border:1px solid rgba(255,255,255,.2);text-decoration:none';
    document.body.appendChild(a);
  }

  // Analitik kunjungan: hitung halaman dibuka, tanpa cookie dan tanpa data akun.
  (function addBeacon() {
    if (!CFG.cfBeacon || location.hostname !== CFG.cfHost) return;
    if (document.querySelector('script[data-cf-beacon]')) return;
    var b = document.createElement('script');
    b.type = 'module';
    b.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    b.setAttribute('data-cf-beacon', JSON.stringify({ token: CFG.cfBeacon }));
    (document.head || document.documentElement).appendChild(b);
  })();

  // Login opsional: tanpa akun anak tetap bisa main, progres tersimpan di perangkat ini.
  var ready = getSession().then(function (s) {
    if (mode === 'lib') return s;
    if (!s) {
      if (mode === 'hub') addAccountButton(null);
      return null;
    }
    if (mode === 'hub') {
      addAccountButton(s);
      // Kirim perubahan yang belum terkirim, lalu ambil versi terbaru dari akun.
      return flushAll(s).then(function () { return hydrate(s); }).then(function () { return loadProfile(s); }).catch(function (e) {
        console.warn('[RM] sinkron dilewati:', e.message);
      }).then(function () { return s; });
    }
    // Game dibuka langsung di HP yang terakhir dipakai akun lain / belum pernah login.
    if (ls.getItem(OWNER) !== s.user.id) {
      return hydrate(s).then(function () {
        if (!sessionStorage.getItem('rm-reloaded')) { sessionStorage.setItem('rm-reloaded', '1'); location.reload(); }
        return s;
      }).catch(function () { return s; });
    }
    return s;
  });

  if (mode === 'game') {
    var tick = function (keepalive) {
      getSession().then(function (s) { if (s) return flush(GAME, s, keepalive); }).catch(function () {});
    };
    ready.then(function () {
      sessionStorage.removeItem('rm-reloaded');
      setInterval(function () { tick(false); }, 15000);
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') tick(true); });
    window.addEventListener('pagehide', function () { tick(true); });
  }

  window.RM = {
    ready: ready,
    session: getSession,
    /** Memanggil fungsi server. akun=true: memakai login orang tua. */
    rpc: function (nama, isi, akun) { return (akun ? getSession() : Promise.resolve(null)).then(function (s) { if (akun && !s) throw new Error('perlu-masuk'); return api('/rest/v1/rpc/' + nama, { body: isi || {}, token: s && s.access_token }); }); },
    user: function () { var s = readJSON(SK); return s && s.user; },
    sendCode: sendCode,
    verifyCode: verifyCode,
    signOut: signOut,
    deleteAccount: deleteAccount,
    consumeLink: consumeLink,
    getProfile: getProfile,
    cachedProfile: cachedProfile,
    saveProfile: saveProfile,
    playAsGuest: playAsGuest,
    isGuest: function () { return !!ls.getItem(GUEST); },
    safeNext: safeNext,
    // Untuk game baru: simpan objek sebagai "<id-game>:data".
    save: function (game, obj) { ls.setItem(game + ':data', JSON.stringify(obj)); },
    load: function (game) { return readJSON(game + ':data'); }
  };
})();
