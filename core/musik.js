/* Musik latar Ruang Main TumbuhTahu: jingle TumbuhTahu (milik sendiri), diputar berulang, tanpa iklan.
   Antarmukanya sengaja meniru pemutar lama (YT.Player) agar kode tiap game tidak perlu diubah. */
(function () {
  "use strict";
  var SRC = "/core/tumbuhtahu.mp3";

  function Player(id, opts) {
    var self = this, ev = (opts && opts.events) || {};
    var el = document.getElementById(id);
    if (el) { el.style.display = "none"; if (el.parentNode && el.parentNode.id === "musicBox") el.parentNode.style.display = "none"; }
    var a = new Audio(); a.loop = true; a.preload = "none"; a.src = SRC;
    var AC = window.AudioContext || window.webkitAudioContext, ctx = null, gain = null;
    var vol = 60, muted = false, want = false, last = -1;
    // iPhone mengabaikan audio.volume, jadi volume diatur lewat Web Audio.
    function sambung() {
      if (ctx || !AC) return;
      try { ctx = new AC(); gain = ctx.createGain(); ctx.createMediaElementSource(a).connect(gain); gain.connect(ctx.destination); level(); }
      catch (e) { ctx = null; gain = null; }
    }
    function level() {
      var v = muted ? 0 : vol / 100;
      if (gain) gain.gain.value = v; else a.volume = v;
    }
    function state() { return !want ? 2 : (!a.paused && (!ctx || ctx.state === "running")) ? 1 : -1; }
    function notify() { var s = state(); if (s !== last) { last = s; ev.onStateChange && ev.onStateChange({ data: s, target: self }); } }
    function go() {
      if (!want || document.hidden) return;
      sambung();
      if (ctx && ctx.state !== "running") { var r = ctx.resume(); if (r && r.then) r.then(notify, function () {}); }
      var p = a.play(); if (p && p.then) p.then(notify, function () { notify(); }); else notify();
    }
    this.playVideo = function () { want = true; level(); go(); };
    this.pauseVideo = function () { want = false; a.pause(); notify(); };
    this.stopVideo = function () { self.pauseVideo(); try { a.currentTime = 0; } catch (e) {} };
    this.setVolume = function (v) { vol = Math.max(0, Math.min(100, +v || 0)); level(); };
    this.mute = function () { muted = true; level(); };
    this.unMute = function () { muted = false; level(); };
    this.getPlayerState = state;
    this.destroy = function () { want = false; a.pause(); if (ctx) ctx.close(); };
    a.addEventListener("playing", notify);
    a.addEventListener("pause", notify);
    a.addEventListener("error", function () { ev.onError && ev.onError({ target: self }); });
    ["pointerdown", "touchend", "keydown", "click"].forEach(function (n) { window.addEventListener(n, function () { if (want && state() !== 1) go(); }, true); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) a.pause(); else go(); });
    setTimeout(function () { ev.onReady && ev.onReady({ target: self }); }, 0);
  }

  window.YT = { Player: Player };
  setTimeout(function () { if (typeof window.onYouTubeIframeAPIReady === "function") window.onYouTubeIframeAPIReady(); }, 0);
})();
