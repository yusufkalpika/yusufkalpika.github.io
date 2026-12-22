/* Musik latar Ruang Main TumbuhTahu: jingle dan lagu instrumen TumbuhTahu, mulai acak lalu bergantian, tanpa iklan.
   Lagu 2-5 dibuat di Suno paket Free (non-komersial): ganti sebelum pembayaran dibuka ke publik.
   Antarmukanya sengaja meniru pemutar lama (YT.Player) agar kode tiap game tidak perlu diubah.
   Pilihan "jeda musik" dan volume diingat untuk semua game yang punya panel musik (#musicState). */
(function () {
  "use strict";
  var LAGU = ["/core/tumbuhtahu.mp3?v=2", "/core/tumbuhtahu-2.mp3", "/core/tumbuhtahu-3.mp3", "/core/tumbuhtahu-4.mp3", "/core/tumbuhtahu-5.mp3"];
  var K_MATI = "tt-musik-mati", K_VOL = "tt-musik-vol";
  function baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function simpan(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }

  function Player(id, opts) {
    var self = this, ev = (opts && opts.events) || {};
    var el = document.getElementById(id);
    if (el) { el.style.display = "none"; if (el.parentNode && el.parentNode.id === "musicBox") el.parentNode.style.display = "none"; }
    var AC = window.AudioContext || window.webkitAudioContext, ctx = null, gain = null;
    var a = new Audio(), ke = Math.floor(Math.random() * LAGU.length); // lagu pembuka acak
    a.preload = "none"; a.src = LAGU[ke];
    var vol = 60, muted = false, want = false, last = null;
    var pindah = false, pernah = false, gagal = 0;
    var catatan = document.getElementById("musicNote"), pesan = null;
    var jeda = false, panel = !!document.getElementById("musicState"), diTombol = false;

    function ganti() { ke = (ke + 1) % LAGU.length; pindah = true; a.src = LAGU[ke]; }
    // iPhone mengabaikan audio.volume, jadi volume diatur lewat Web Audio (dibuat setelah ada sentuhan).
    function sambung() {
      if (ctx || !AC || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
      try {
        ctx = new AC(); gain = ctx.createGain();
        ctx.createMediaElementSource(a).connect(gain); gain.connect(ctx.destination);
        ctx.onstatechange = notify;
      } catch (e) { ctx = null; gain = null; }
      level(true);
    }
    function level(langsung) {
      var v = muted ? 0 : vol / 100;
      if (!gain) { a.volume = v; return; }
      a.volume = 1; // volume elemen ikut mengalikan hasil Web Audio: harus penuh
      if (langsung) gain.gain.value = v; else gain.gain.setTargetAtTime(v, ctx.currentTime, 0.06);
    }
    function state() { return !want ? 2 : pindah || (!a.paused && !a.error && (!ctx || ctx.state === "running")) ? 1 : -1; }
    function notify() { var s = state(); if (s !== last) { last = s; ev.onStateChange && ev.onStateChange({ data: s, target: self }); } }
    function go() {
      if (!want || jeda || document.hidden) return;
      sambung();
      if (ctx && ctx.state !== "running") { var r = ctx.resume(); if (r && r.catch) r.catch(function () {}); }
      var p = a.play();
      if (p && p.then) p.then(notify, function (e) { if (!e || e.name === "NotAllowedError") pindah = false; notify(); });
    }
    this.playVideo = function () {
      if (panel && baca(K_MATI) && !diTombol) { want = false; last = null; notify(); return; } // orang tua/anak memilih musik mati
      if (diTombol) simpan(K_MATI, null);
      want = true; level(); go(); notify();
    };
    this.pauseVideo = function () {
      if (panel && diTombol) simpan(K_MATI, "1");
      want = false; pindah = false; a.pause(); notify();
    };
    this.stopVideo = function () { self.pauseVideo(); try { a.currentTime = 0; } catch (e) {} };
    this.setVolume = function (v) { vol = Math.max(0, Math.min(100, +v || 0)); level(); };
    this.mute = function () { muted = true; level(); };
    this.unMute = function () { muted = false; level(); };
    this.getPlayerState = state;
    this.destroy = function () { want = false; pindah = false; a.pause(); if (ctx) ctx.close(); };

    a.addEventListener("ended", function () { ganti(); if (document.hidden) pindah = false; go(); });
    a.addEventListener("playing", function () { pernah = true; pindah = false; gagal = 0; notify();
      if (pesan !== null) { catatan.innerHTML = pesan; pesan = null; }
    });
    a.addEventListener("pause", function () { if (!a.ended) notify(); });
    a.addEventListener("error", function () {
      // satu lagu gagal dimuat: lewati ke lagu berikutnya; semua gagal: tunggu koneksi atau sentuhan
      gagal++;
      if (want && gagal < LAGU.length) { ganti(); go(); return; }
      pindah = false; notify();
      if (catatan && pesan === null) pesan = catatan.innerHTML;
      ev.onError && ev.onError({ target: self });
    });
    function lanjut() { if (want && state() !== 1) { if (a.error) { gagal = 0; ganti(); } go(); } }
    window.addEventListener("online", lanjut);
    ["pointerdown", "touchend", "keydown", "click"].forEach(function (n) {
      window.addEventListener(n, function (e) {
        var t = !!(e.target && e.target.closest && e.target.closest("#btnMusic"));
        if (t && n === "click") { diTombol = true; setTimeout(function () { diTombol = false; }, 0); }
        if (t && pernah) return; // biar tombolnya sendiri yang memutuskan
        lanjut();
      }, true);
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) a.pause(); else go(); });
    // layar istirahat (batas waktu main dari orang tua)
    window.addEventListener("tt-jeda", function () { jeda = true; a.pause(); });
    window.addEventListener("tt-lanjut", function () { jeda = false; go(); });
    window.addEventListener("pagehide", function () { a.pause(); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) go(); });

    if (panel) {
      var r = document.getElementById("vol"), sv = baca(K_VOL);
      if (r) {
        if (sv !== null && sv !== "" && !isNaN(+sv)) { r.value = sv; r.dispatchEvent(new Event("input", { bubbles: true })); }
        r.addEventListener("input", function () { simpan(K_VOL, r.value); });
      }
    }
    setTimeout(function () {
      ev.onReady && ev.onReady({ target: self });
      if (panel && baca(K_MATI)) { var t = document.getElementById("musicToast"); if (t) t.hidden = true; }
    }, 0);
  }

  window.YT = { Player: Player };
  setTimeout(function () { if (typeof window.onYouTubeIframeAPIReady === "function") window.onYouTubeIframeAPIReady(); }, 0);
})();
