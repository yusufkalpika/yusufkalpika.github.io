(function(){'use strict';
// Daftar resep. Bahan memakai emoji lama (Unicode <= 11) supaya tampil di HP lama juga.
// Jenis langkah: add (masukkan bahan), cut (potong), stir (aduk), heat (masak di kompor/oven),
// blend (tahan tombol blender), pour (tuang), spread (oles), top (taburi), flip (balik), serve (sajikan).
const RECIPES = [
  {
    id: 'pizza', name: 'Pizza', dish: '🍕', say: 'pizza',
    steps: [
      { t: 'spread', box: 'pizza', name: 'Oles saus', icon: '🍅', color: '#e53935', say: 'Oleskan saus tomat ke seluruh roti pizza!', tip: 'Gosok roti pizza sampai penuh saus' },
      { t: 'top', box: 'pizza', name: 'Taburi', icon: '🧀', items: [['🧀', 'keju'], ['🍅', 'tomat'], ['🍄', 'jamur'], ['🌽', 'jagung']], say: 'Taruh keju dan sayur di atas pizza!', tip: 'Ketuk lingkaran untuk menaruh topping' },
      { t: 'heat', box: 'oven', name: 'Panggang', icon: '🔥', time: 4, say: 'Masukkan ke oven. Ketuk tombol ovennya!', tip: 'Ketuk tombol oven, lalu tunggu matang' },
      { t: 'serve', box: 'pizza', name: 'Sajikan', icon: '🍽️', say: 'Pizzanya matang! Taruh di piring!', tip: 'Ketuk pizza untuk menyajikan' },
    ],
  },
  {
    id: 'jus', name: 'Jus Buah', dish: '🥤', say: 'jus buah',
    steps: [
      { t: 'add', box: 'blender', name: 'Masukkan', icon: '🧺', items: [['🍓', 'stroberi'], ['🍌', 'pisang'], ['🍊', 'jeruk'], ['🥛', 'susu', 'melt', '#fbfbf4']], say: 'Masukkan buah dan susu ke blender!', tip: 'Ketuk atau seret bahan ke blender' },
      { t: 'blend', box: 'blender', name: 'Blender', icon: '🌀', time: 3, color: '#ff8fab', say: 'Tekan terus tombol blendernya!', tip: 'Tekan dan tahan layar untuk memblender' },
      { t: 'pour', from: 'blender', box: 'gelas', mode: 'transfer', name: 'Tuang', icon: '💧', time: 2.5, say: 'Tuang jusnya ke gelas!', tip: 'Tekan dan tahan layar untuk menuang' },
      { t: 'serve', box: 'gelas', name: 'Sajikan', icon: '🍽️', say: 'Jusnya sudah jadi! Sajikan!', tip: 'Ketuk gelas untuk menyajikan' },
    ],
  },
  {
    id: 'sup', name: 'Sup Sayur', dish: '🍲', say: 'sup sayur',
    steps: [
      { t: 'cut', box: 'talenan', item: ['🥕', 'wortel'], cuts: 3, name: 'Potong', icon: '🔪', say: 'Potong wortelnya!', tip: 'Geser atau ketuk garis untuk memotong' },
      { t: 'add', box: 'panci', liquid: '#cfe8f5', level: .7, name: 'Masukkan', icon: '🧺', items: [['🥕', 'wortel'], ['🥔', 'kentang'], ['🥦', 'brokoli'], ['🌽', 'jagung']], say: 'Masukkan sayurnya ke panci!', tip: 'Ketuk atau seret sayur ke panci' },
      { t: 'heat', box: 'panci', time: 3.5, color: '#f2c46b', name: 'Masak', icon: '🔥', say: 'Nyalakan kompornya!', tip: 'Ketuk tombol kompor, lalu tunggu mendidih' },
      { t: 'stir', box: 'panci', name: 'Aduk', icon: '🥄', say: 'Aduk supnya pelan-pelan!', tip: 'Putar jari di dalam panci untuk mengaduk' },
      { t: 'serve', box: 'panci', name: 'Sajikan', icon: '🍽️', say: 'Supnya matang! Sajikan di mangkuk!', tip: 'Ketuk panci untuk menyajikan' },
    ],
  },
  {
    id: 'telur', name: 'Telur Dadar', dish: '🍳', say: 'telur dadar',
    steps: [
      { t: 'add', box: 'mangkuk', name: 'Masukkan', icon: '🧺', items: [['🥚', 'telur', 'crack', '#ffd54a'], ['🥚', 'telur', 'crack', '#ffd54a'], ['🧂', 'garam', 'sprinkle']], say: 'Pecahkan telurnya ke mangkuk!', tip: 'Ketuk atau seret telur ke mangkuk' },
      { t: 'stir', box: 'mangkuk', color: '#ffc928', name: 'Kocok', icon: '🥄', say: 'Kocok telurnya!', tip: 'Putar jari di dalam mangkuk untuk mengocok' },
      { t: 'pour', from: 'mangkuk', box: 'wajan', mode: 'transfer', name: 'Tuang', icon: '💧', time: 2.5, say: 'Tuang telurnya ke wajan!', tip: 'Tekan dan tahan layar untuk menuang' },
      { t: 'heat', box: 'wajan', time: 3.5, color: '#f7b52c', name: 'Masak', icon: '🔥', say: 'Nyalakan kompornya!', tip: 'Ketuk tombol kompor, lalu tunggu' },
      { t: 'flip', box: 'wajan', color: '#e89a2a', name: 'Balik', icon: '🔄', say: 'Balik telurnya! Hop!', tip: 'Ketuk wajan untuk membalik telur' },
      { t: 'serve', box: 'wajan', name: 'Sajikan', icon: '🍽️', say: 'Telur dadarnya matang! Taruh di piring!', tip: 'Ketuk wajan untuk menyajikan' },
    ],
  },
  {
    id: 'panekuk', name: 'Panekuk', dish: '🥞', say: 'panekuk',
    steps: [
      { t: 'add', box: 'mangkuk', name: 'Masukkan', icon: '🧺', items: [['🌾', 'tepung', 'melt', '#fbf4e2'], ['🥚', 'telur', 'crack', '#ffe48a'], ['🥛', 'susu', 'melt', '#fff8e8']], say: 'Masukkan tepung, telur, dan susu!', tip: 'Ketuk atau seret bahan ke mangkuk' },
      { t: 'stir', box: 'mangkuk', color: '#f4d58a', name: 'Aduk', icon: '🥄', say: 'Aduk adonannya!', tip: 'Putar jari di dalam mangkuk untuk mengaduk' },
      { t: 'pour', from: 'mangkuk', box: 'wajan', mode: 'transfer', name: 'Tuang', icon: '💧', time: 2.5, say: 'Tuang adonannya ke wajan!', tip: 'Tekan dan tahan layar untuk menuang' },
      { t: 'heat', box: 'wajan', time: 3.5, color: '#d99a3c', name: 'Masak', icon: '🔥', say: 'Nyalakan kompornya!', tip: 'Ketuk tombol kompor, lalu tunggu' },
      { t: 'top', box: 'wajan', name: 'Hias', icon: '🍓', items: [['🍓', 'stroberi'], ['🍌', 'pisang'], ['🍯', 'madu']], say: 'Hias panekuknya dengan buah!', tip: 'Ketuk lingkaran untuk menaruh buah' },
      { t: 'serve', box: 'wajan', name: 'Sajikan', icon: '🍽️', say: 'Panekuknya jadi! Taruh di piring!', tip: 'Ketuk wajan untuk menyajikan' },
    ],
  },
  {
    id: 'nasgor', name: 'Nasi Goreng', dish: '🍛', say: 'nasi goreng',
    steps: [
      { t: 'add', box: 'wajan', name: 'Masukkan', icon: '🧺', items: [['🍚', 'nasi', 'melt', '#f6efdf'], ['🥚', 'telur'], ['🥬', 'sawi'], ['🍤', 'udang']], say: 'Masukkan nasi, telur, sayur, dan udang!', tip: 'Ketuk atau seret bahan ke wajan' },
      { t: 'heat', box: 'wajan', time: 3, name: 'Masak', icon: '🔥', say: 'Nyalakan kompornya!', tip: 'Ketuk tombol kompor, lalu tunggu' },
      { t: 'pour', from: 'botol', box: 'wajan', mode: 'tint', color: '#b9773f', name: 'Kecap', icon: '🍶', time: 2, say: 'Tuang kecapnya sedikit!', tip: 'Tekan dan tahan layar untuk menuang kecap' },
      { t: 'stir', box: 'wajan', name: 'Aduk', icon: '🥄', say: 'Aduk nasi gorengnya!', tip: 'Putar jari di dalam wajan untuk mengaduk' },
      { t: 'serve', box: 'wajan', name: 'Sajikan', icon: '🍽️', say: 'Nasi gorengnya matang! Taruh di piring!', tip: 'Ketuk wajan untuk menyajikan' },
    ],
  },
];
// Suara disintesis di browser (tanpa file rekaman) + suara bacaan Bahasa Indonesia.
const S = (() => {
  let ctx = null, master = null, noiseBuf = null;
  const audio = { muted: false };
  const loops = {};
  function initAudio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = audio.muted ? 0 : .9; master.connect(ctx.destination);
    const n = ctx.sampleRate * 2; noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  function setMuted(m) {
    audio.muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : .9, ctx.currentTime, .05);
    if (m && window.speechSynthesis) speechSynthesis.cancel();
  }
  function env(g, t0, a, peak, dur, rel = .08) { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.setValueAtTime(peak, t0 + Math.max(a, dur - rel)); g.gain.linearRampToValueAtTime(0, t0 + dur); }
  function osc({ type = 'sine', f = [200], dur = .5, vol = .2, t = 0, a = .02, lp }) {
    if (!ctx || audio.muted) return; const t0 = ctx.currentTime + t;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f[0], t0);
    for (let i = 1; i < f.length; i++) o.frequency.exponentialRampToValueAtTime(f[i], t0 + dur * i / (f.length - 1));
    let node = o;
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; node.connect(fl); node = fl; }
    const g = ctx.createGain(); env(g, t0, a, vol, dur); node.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .05);
  }
  function noise({ dur = .3, vol = .2, t = 0, a = .02, f = 1000, q = 1, f2 }) {
    if (!ctx || audio.muted) return; const t0 = ctx.currentTime + t;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    const g = ctx.createGain(); env(g, t0, a, vol, dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
  }
  // bunyi yang terus menyala (desis wajan, rebus, blender, tuang, oven)
  const LOOPS = {
    sizzle: { vol: .12, build(out) { const s = src(); const h = bq('highpass', 3200, .7); const f = bq('peaking', 6000, 1); s.connect(h); h.connect(f); f.connect(out); return [s]; } },
    boil: { vol: .14, build(out) { const s = src(); const f = bq('lowpass', 500, 1.2); const lfo = ctx.createOscillator(); lfo.frequency.value = 7; const lg = ctx.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(out); return [s, lfo]; } },
    blender: { vol: .14, build(out) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 110; const f = bq('lowpass', 900, 1); const lfo = ctx.createOscillator(); lfo.frequency.value = 23; const lg = ctx.createGain(); lg.gain.value = 14; lfo.connect(lg); lg.connect(o.frequency); const s = src(); const nf = bq('bandpass', 1800, .8); const ng = ctx.createGain(); ng.gain.value = .5; s.connect(nf); nf.connect(ng); ng.connect(out); o.connect(f); f.connect(out); return [o, lfo, s]; } },
    pour: { vol: .16, build(out) { const s = src(); const f = bq('bandpass', 900, .9); const lfo = ctx.createOscillator(); lfo.frequency.value = 5; const lg = ctx.createGain(); lg.gain.value = 300; lfo.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(out); return [s, lfo]; } },
    oven: { vol: .1, build(out) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 96; const s = src(); const f = bq('lowpass', 400, .7); s.connect(f); f.connect(out); o.connect(out); return [o, s]; } },
  };
  function src() { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; }
  function bq(type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  function loop(name, on) {
    if (!ctx) return;
    const cur = loops[name];
    if (on && !cur && !audio.muted) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
      const nodes = LOOPS[name].build(g); nodes.forEach(n => n.start(ctx.currentTime, n.buffer ? Math.random() : undefined));
      g.gain.setTargetAtTime(LOOPS[name].vol, ctx.currentTime, .05);
      loops[name] = { g, nodes };
    } else if (!on && cur) {
      delete loops[name]; cur.g.gain.setTargetAtTime(0, ctx.currentTime, .06);
      cur.nodes.forEach(n => { try { n.stop(ctx.currentTime + .4); } catch (e) { } });
    }
  }
  const NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  return {
    audio, initAudio, setMuted, loop,
    stopLoops() { Object.keys(loops).forEach(k => loop(k, false)); },
    click() { osc({ type: 'triangle', f: [900, 1300], dur: .06, vol: .08, a: .005 }); },
    squeak() { const f = 1400 + Math.random() * 700; osc({ f: [f, f * 1.25, f * .9], dur: .1, vol: .035, a: .01 }); },
    pop() { const f = 600 + Math.random() * 500; osc({ f: [f, f * 1.8], dur: .05, vol: .05, a: .003 }); },
    drip() { const f = 900 + Math.random() * 400; osc({ f: [f, f * 2], dur: .07, vol: .05, a: .003 }); },
    stepDone() { [784, 988, 1175].forEach((f, i) => osc({ type: 'triangle', t: i * .09, f: [f, f], dur: .22, vol: .1, a: .01 })); },
    star(n) { const f = NOTES[n % NOTES.length]; osc({ type: 'triangle', f: [f, f], dur: .35, vol: .13, a: .005 }); osc({ f: [f * 2, f * 2], t: .05, dur: .3, vol: .05, a: .005 }); noise({ dur: .08, vol: .05, f: 6000, q: 2, a: .002 }); },
    wrong() { osc({ f: [330, 260], dur: .16, vol: .1, a: .01 }); },
    hint() { [988, 1319].forEach((f, i) => osc({ t: i * .12, f: [f, f], dur: .2, vol: .06, a: .01 })); },
    chop() { noise({ dur: .07, vol: .22, f: 1800, q: .8, a: .002 }); osc({ type: 'triangle', f: [180, 90], dur: .09, vol: .14, a: .003 }); },
    plop() { const f = 300 + Math.random() * 120; osc({ f: [f, f * 2.4], dur: .12, vol: .14, a: .004 }); noise({ t: .03, dur: .14, vol: .06, f: 1200, q: 1.2, f2: 500 }); },
    crack() { noise({ dur: .05, vol: .18, f: 3000, q: 1.5, a: .002 }); noise({ t: .06, dur: .04, vol: .12, f: 2400, q: 1.5, a: .002 }); osc({ t: .14, f: [500, 900], dur: .1, vol: .08, a: .004 }); },
    sprinkle() { for (let i = 0; i < 6; i++) noise({ t: i * .035, dur: .03, vol: .06, f: 5000 + Math.random() * 3000, q: 3, a: .002 }); },
    whoosh() { noise({ dur: .35, vol: .12, f: 400, q: .8, f2: 2400, a: .05 }); },
    ding() { [1568, 2093].forEach((f, i) => osc({ t: i * .02, f: [f, f], dur: 1.2, vol: .09, a: .004 })); },
    bell() { [1319, 1760, 1319].forEach((f, i) => osc({ type: 'triangle', t: i * .18, f: [f, f], dur: .5, vol: .1, a: .004 })); },
    bubble() { const f = 220 + Math.random() * 260; osc({ f: [f, f * 2.2], dur: .07, vol: .05, a: .004 }); },
    knob() { osc({ type: 'square', f: [1200, 900], dur: .04, vol: .05, a: .002, lp: 3000 }); noise({ t: .05, dur: .25, vol: .1, f: 900, q: .6, f2: 2600, a: .05 }); },
    fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => osc({ type: 'triangle', t: i * .14, f: [f, f], dur: i === 5 ? .6 : .18, vol: .12, a: .01 })); [1568, 2093, 2637, 3136].forEach((f, i) => osc({ t: .9 + i * .07, f: [f, f * 1.01], dur: .2, vol: .04, a: .005 })); },
    yum() { [523, 659, 784].forEach((f, i) => osc({ type: 'triangle', t: i * .1, f: [f, f * 1.05], dur: .18, vol: .1, a: .01 })); },
    speak(text, onStart, onEnd) {
      if (!window.speechSynthesis || audio.muted) { onEnd && onEnd(); return; }
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text); u.lang = 'id-ID'; if (voice) u.voice = voice; u.rate = .9; u.pitch = 1.2;
        u.onstart = () => onStart && onStart(); u.onend = u.onerror = () => onEnd && onEnd();
        speechSynthesis.speak(u);
      } catch (e) { onEnd && onEnd(); }
    },
  };
})();
let voice = null;
function pickVoice() {
  const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  voice = vs.find(v => /^id([-_]|$)/i.test(v.lang) && /google/i.test(v.name)) || vs.find(v => /^id([-_]|$)/i.test(v.lang)) || vs.find(v => /indones/i.test(v.name)) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
// Ayo Memasak! — logika permainan (kanvas 2D, ringan di HP).
const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const GAME = 'memasak';
const KEY = GAME + ':data'; // ikut tersimpan ke akun lewat /rm/rm-save.js
const store = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
  if (typeof d !== 'object' || Array.isArray(d)) d = {};
  d.cooked = d.cooked && typeof d.cooked === 'object' ? d.cooked : {};
  return { d, save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } } };
})();
const D = store.d;
const LIST = RECIPES;
const RMAP = {}; LIST.forEach(r => { RMAP[r.id] = r; });

let toastT = 0;
function toast(t, ms = 1600) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms); }
let tipBase = { e: '', t: '' };
function tip(emoji, text) { tipBase = { e: emoji, t: text }; refreshTip(); }
function refreshTip() {
  $('tipEmoji').textContent = tipBase.e;
  const left = remaining();
  $('tipText').textContent = tipBase.t;
  const b = $('tipLeft');
  if (left) { b.textContent = left; b.hidden = false; } else b.hidden = true;
  $('tip').classList.add('show');
}
let started = false;
const say = (t) => { if (D.speak !== false) S.speak(t); };

const DONE_AT = .995;      // langkah dianggap selesai hanya saat (hampir) 100% tuntas
const STIR_NEED = 1500;    // jarak gerak jari (unit) untuk mengaduk sampai rata
const PRAISE = ['Pintar!', 'Hebat!', 'Bagus!', 'Keren!', 'Mantap!'];
const WW = 360, WH = 300;  // ukuran dunia (unit)
const ICON = { add: '🧺', cut: '🔪', stir: '🥄', heat: '🔥', blend: '🌀', pour: '💧', spread: '🍅', top: '🧀', flip: '🔄', serve: '🍽️' };

// ---------- warna ----------
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(a, b, t) { if (!a) return b; if (!b) return a; t = Math.max(0, Math.min(1, t)); const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

// ---------- kanvas & tata letak ----------
const cv = $('c'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, bg = null;
const L = { S: 1, OX: 0, OY: 0 };
const isWide = () => innerWidth >= 1000;
function panelPush() { return isWide() && document.body.classList.contains('panel') ? 342 : 0; }
function layout() {
  const r = $('steps').getBoundingClientRect();
  const side = r.height > H * .5; // HP mendatar: panel langkah di kanan
  const top = H < 500 ? 54 : 118;
  const bottom = side ? H - 6 : (r.height ? r.top : H) - 6;
  const offL = panelPush(), right = side ? r.left - 6 : W;
  const aw = right - offL - 12, ah = Math.max(120, bottom - top);
  const vw = H > W * 1.2 ? 300 : WW; // layar tegak: tepi kiri-kanan dunia dipotong supaya dapur lebih besar
  L.S = Math.max(.4, Math.min(aw / vw, ah / WH, 2.4));
  L.OX = offL + (right - offL) / 2 - (WW / 2) * L.S;
  L.OY = top + (ah - WH * L.S) / 2;
}
function resize() {
  W = innerWidth; H = innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, W * H > 900000 ? 1.5 : 2);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  layout(); bg = renderBg();
}
const toWorld = (sx, sy) => ({ x: (sx - L.OX) / L.S, y: (sy - L.OY) / L.S });

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); }

// dapur: dinding, ubin, rak, meja kayu
function renderBg() {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const S = L.S, cy = L.OY + 205 * S;
  let gr = g.createLinearGradient(0, 0, 0, cy); gr.addColorStop(0, '#fff3dc'); gr.addColorStop(1, '#ffe3b8');
  g.fillStyle = gr; g.fillRect(0, 0, W, cy);
  // ubin dinding dekat meja
  const tTop = Math.max(0, cy - 110 * S), t = Math.max(16, 26 * S);
  g.fillStyle = '#d8f3ec'; g.fillRect(0, tTop, W, cy - tTop);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2;
  for (let y = cy; y > tTop; y -= t) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let x = (L.OX + WW * S / 2) % t; x < W; x += t) { g.beginPath(); g.moveTo(x, tTop); g.lineTo(x, cy); g.stroke(); }
  g.fillStyle = '#a5e1d3'; g.fillRect(0, tTop - 4, W, 4);
  // rak dengan toples (kiri) dan sendok gantung (kanan), ikut skala dunia
  const sx = (x) => L.OX + x * S, sy = (y) => L.OY + y * S;
  const shY = Math.min(sy(44), tTop - 18);
  if (shY > 70) {
    g.fillStyle = '#c98a4f'; rr(g, sx(-6), shY, 104 * S, 8 * S, 3 * S); g.fill();
    [['#ef9a9a', '#e53935'], ['#fff59d', '#fbc02d'], ['#a5d6a7', '#43a047']].forEach(([b, l], i) => {
      const x = sx(4 + i * 32), h = (24 + (i % 2) * 6) * S;
      rr(g, x, shY - h, 24 * S, h, 6 * S); g.fillStyle = b; g.fill();
      rr(g, x - 2 * S, shY - h - 6 * S, 28 * S, 8 * S, 3 * S); g.fillStyle = l; g.fill();
    });
    g.strokeStyle = '#8d6e63'; g.lineWidth = 3 * S;
    g.beginPath(); g.moveTo(sx(270), shY - 20 * S); g.lineTo(sx(350), shY - 20 * S); g.stroke();
    [[285, '#ff8a65'], [312, '#90a4ae'], [338, '#ffb74d']].forEach(([x, col], i) => {
      g.strokeStyle = col; g.lineWidth = 4 * S; g.beginPath(); g.moveTo(sx(x), shY - 20 * S); g.lineTo(sx(x), shY + 16 * S); g.stroke();
      g.fillStyle = col; ell(g, sx(x), shY + (20 + i % 2 * 2) * S, (6 + i % 2 * 2) * S, 8 * S); g.fill();
    });
  }
  // meja kayu
  g.fillStyle = '#c98b52'; g.fillRect(0, cy, W, 12 * S);
  g.fillStyle = '#e8b47c'; g.fillRect(0, cy - 2, W, 4);
  gr = g.createLinearGradient(0, cy + 12 * S, 0, H); gr.addColorStop(0, '#f2c28c'); gr.addColorStop(1, '#d99a5d');
  g.fillStyle = gr; g.fillRect(0, cy + 12 * S, W, H);
  g.strokeStyle = 'rgba(120,70,30,.25)'; g.lineWidth = 2;
  const dw = Math.max(90, 120 * S);
  for (let x = (L.OX + WW * S / 2) % dw - dw; x < W; x += dw) { rr(g, x + 8, cy + 22 * S, dw - 16, H, 10); g.stroke(); g.fillStyle = 'rgba(120,70,30,.35)'; rr(g, x + dw / 2 - 14, cy + 34 * S, 28, 6, 3); g.fill(); }
  return c;
}

// ---------- emoji (disimpan sebagai gambar supaya ringan) ----------
let EMO = {}, emoN = 0;
const EFONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
function emo(ch, size) {
  const px = Math.max(8, Math.round(size * L.S * DPR / 4) * 4), k = ch + '|' + px;
  let c = EMO[k];
  if (!c) {
    if (++emoN > 260) { EMO = {}; emoN = 1; }
    c = document.createElement('canvas'); const s = Math.ceil(px * 1.3); c.width = c.height = s;
    const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = px + 'px ' + EFONT;
    g.fillText(ch, s / 2, s / 2 + px * .07); EMO[k] = c;
  }
  return c;
}
function drawEmo(g, ch, x, y, size, rot, alpha) {
  if (alpha === 0) return;
  const c = emo(ch, size), s = size * 1.3;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (alpha != null) g.globalAlpha *= alpha;
  g.drawImage(c, -s / 2, -s / 2, s, s); g.restore();
}

// ---------- wadah ----------
const BOX = {
  panci: { hx: 180, hy: 150, rx: 86, ry: 64, cx: 180, cy: 112, rr: .2, pr: 42, ps: 30 },
  wajan: { hx: 180, hy: 176, rx: 98, ry: 42, cx: 180, cy: 179, rr: .22, pr: 40, ps: 28 },
  mangkuk: { hx: 180, hy: 166, rx: 90, ry: 52, cx: 180, cy: 151, rr: .22, pr: 38, ps: 28 },
  blender: { hx: 180, hy: 128, rx: 64, ry: 86, cx: 180, cy: 118, pr: 22, ps: 28 },
  gelas: { hx: 180, hy: 152, rx: 50, ry: 64, cx: 180, cy: 150 },
  pizza: { hx: 180, hy: 158, rx: 102, ry: 60, cx: 180, cy: 158 },
  oven: { hx: 180, hy: 128, rx: 100, ry: 86, cx: 180, cy: 150 },
  talenan: { hx: 180, hy: 150, rx: 112, ry: 62, cx: 180, cy: 150 },
};
function inBox(kind, x, y, pad = 1) { const b = BOX[kind]; if (!b) return false; const u = (x - b.hx) / b.rx, v = (y - b.hy) / b.ry; return u * u + v * v <= pad * pad; }
const onStove = (k) => k === 'panci' || k === 'wajan';
const KNOB = { x: 232, y: 212 }, OVEN_KNOB = { x: 240, y: 73 }, PLATE = { x: 180, y: 262 };

function drawStove(g, fire, t) {
  rr(g, 104, 200, 152, 24, 7); g.fillStyle = '#eceff1'; g.fill(); g.strokeStyle = '#b0bec5'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#37474f'; ell(g, 180, 201, 50, 6); g.fill();
  [[128, 212, false], [KNOB.x, KNOB.y, true]].forEach(([x, y, main]) => {
    g.fillStyle = '#cfd8dc'; ell(g, x, y, 10, 10); g.fill();
    g.fillStyle = main && fire ? '#ef5350' : '#546e7a'; ell(g, x, y, 7.5, 7.5); g.fill();
    const a = main && fire ? .9 : -Math.PI / 2; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.stroke();
  });
  if (fire) {
    for (let i = -3; i <= 3; i++) {
      const x = 180 + i * 13, h = 13 + Math.sin(t * 13 + i * 2) * 3 + (3 - Math.abs(i)) * 1.5;
      g.fillStyle = '#ff7043'; g.beginPath(); g.moveTo(x - 6, 200); g.quadraticCurveTo(x - 6, 200 - h * .6, x, 200 - h); g.quadraticCurveTo(x + 6, 200 - h * .6, x + 6, 200); g.fill();
      g.fillStyle = '#ffd54f'; g.beginPath(); g.moveTo(x - 3, 200); g.quadraticCurveTo(x - 3, 200 - h * .35, x, 200 - h * .6); g.quadraticCurveTo(x + 3, 200 - h * .35, x + 3, 200); g.fill();
    }
  }
}
function piecePos(kind, p, t) {
  const b = BOX[kind], a = p.a + G.stir;
  if (kind === 'blender') return { x: 180 + Math.cos(a) * p.r, y: p.y + Math.sin(t * 2 + p.a) * 1.2 };
  return { x: b.cx + Math.cos(a) * p.r, y: b.cy + Math.sin(a) * p.r * b.rr + Math.sin(t * 2 + p.a * 3) * 1.4 };
}
function drawPieces(g, kind, s, t) {
  const arr = s.pieces.slice().sort((A, B) => piecePos(kind, A, t).y - piecePos(kind, B, t).y);
  for (const p of arr) {
    const q = piecePos(kind, p, t), fade = 1 - (p.fade || 0);
    if (fade <= 0) continue;
    drawEmo(g, p.e, q.x, q.y, p.size * (p.pop < 1 ? .6 + .4 * ease(p.pop) : 1) * (.5 + .5 * fade), p.rot + (kind === 'blender' ? 0 : G.stir * .5), fade);
  }
}
function drawPanci(g, s, t) {
  g.fillStyle = '#546e7a'; rr(g, 102, 114, 18, 10, 4); g.fill(); rr(g, 240, 114, 18, 10, 4); g.fill();
  g.fillStyle = '#607d8b'; ell(g, 180, 112, 64, 13); g.fill();
  g.fillStyle = '#455a64'; ell(g, 180, 115, 58, 10); g.fill();
  if (s.level > 0 && s.liquid) {
    const ly = 124 - s.level * 10; g.fillStyle = s.liquid; ell(g, 180, ly, 58, 10); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; ell(g, 160, ly - 3, 20, 3); g.fill();
  }
  drawPieces(g, 'panci', s, t);
  const gr = g.createLinearGradient(116, 0, 244, 0);
  gr.addColorStop(0, '#90a4ae'); gr.addColorStop(.35, '#f5f7f8'); gr.addColorStop(.7, '#b0bec5'); gr.addColorStop(1, '#78909c');
  g.beginPath(); g.moveTo(116, 112); g.lineTo(120, 186); g.quadraticCurveTo(122, 198, 134, 198); g.lineTo(226, 198); g.quadraticCurveTo(238, 198, 240, 186); g.lineTo(244, 112);
  g.ellipse(180, 112, 64, 13, 0, 0, Math.PI, false); g.closePath(); g.fillStyle = gr; g.fill();
  g.strokeStyle = '#eceff1'; g.lineWidth = 3; ell(g, 180, 112, 64, 13); g.stroke();
  g.strokeStyle = 'rgba(80,100,110,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(180, 150, 62, 12, 0, .15, Math.PI - .15); g.stroke();
}
function drawWajan(g, s, t) {
  g.fillStyle = '#4e342e'; rr(g, 246, 177, 80, 11, 5); g.fill(); g.fillStyle = '#795548'; rr(g, 252, 179, 66, 4, 2); g.fill();
  g.fillStyle = '#263238'; ell(g, 180, 191, 72, 16); g.fill();
  g.fillStyle = '#37474f'; ell(g, 180, 185, 75, 18); g.fill();
  g.fillStyle = '#546e7a'; ell(g, 180, 183, 67, 14); g.fill();
  g.fillStyle = 'rgba(255,255,255,.08)'; ell(g, 165, 180, 30, 5); g.fill();
  if (s.level > 0 && s.liquid) {
    g.save(); g.translate(180, 182 + (s.flipY || 0)); g.scale(s.level, s.level * (s.flipS == null ? 1 : s.flipS));
    g.fillStyle = s.liquid; ell(g, 0, 0, 54, 11.5); g.fill();
    if (s.spots > 0) { g.fillStyle = 'rgba(150,80,10,' + (.35 * s.spots) + ')'; [[-24, -2, 6], [10, 3, 5], [28, -3, 4], [-6, -5, 4], [-36, 3, 3]].forEach(([x, y, r]) => { ell(g, x, y, r, r * .4); g.fill(); }); }
    g.fillStyle = 'rgba(255,255,255,.25)'; ell(g, -18, -4, 16, 2.5); g.fill();
    g.restore();
  }
  drawPieces(g, 'wajan', s, t);
}
function drawMangkuk(g, s, t) {
  g.fillStyle = '#bbdefb'; ell(g, 180, 150, 68, 15); g.fill();
  g.fillStyle = '#90caf9'; ell(g, 180, 153, 62, 12); g.fill();
  if (s.level > 0 && s.liquid) {
    const ly = 162 - s.level * 8; g.fillStyle = s.liquid; ell(g, 180, ly, 50 + s.level * 9, 8 + s.level * 2.5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, 160, ly - 3, 16, 2.5); g.fill();
  }
  drawPieces(g, 'mangkuk', s, t);
  const gr = g.createLinearGradient(0, 150, 0, 202); gr.addColorStop(0, '#4fc3f7'); gr.addColorStop(1, '#0288d1');
  g.beginPath(); g.ellipse(180, 150, 68, 52, 0, 0, Math.PI, false); g.ellipse(180, 150, 68, 15, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.beginPath(); g.ellipse(180, 152, 60, 34, 0, .5, Math.PI - .5); g.stroke();
  g.fillStyle = '#0277bd'; rr(g, 156, 198, 48, 8, 4); g.fill();
  g.strokeStyle = '#e1f5fe'; g.lineWidth = 3; ell(g, 180, 150, 68, 15); g.stroke();
}
function jarPath(g) { g.beginPath(); g.moveTo(140, 72); g.lineTo(220, 72); g.lineTo(208, 176); g.lineTo(152, 176); g.closePath(); }
function drawBlender(g, s, t) {
  g.strokeStyle = '#78909c'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(216, 90); g.quadraticCurveTo(242, 92, 238, 120); g.lineTo(234, 148); g.quadraticCurveTo(230, 158, 210, 156); g.stroke(); g.lineCap = 'butt';
  g.save(); jarPath(g); g.clip();
  if (s.level > 0 && s.liquid) {
    const top = 176 - s.level * 100; g.fillStyle = s.liquid; g.fillRect(128, top, 104, 120);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(128, top, 104, 3);
  }
  drawPieces(g, 'blender', s, t);
  g.restore();
  jarPath(g); g.fillStyle = 'rgba(225,245,255,.28)'; g.fill(); g.strokeStyle = 'rgba(110,160,200,.95)'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(151, 84); g.lineTo(159, 166); g.stroke();
  g.fillStyle = '#37474f'; rr(g, 134, 62, 92, 13, 5); g.fill(); rr(g, 170, 54, 20, 10, 3); g.fill();
  g.fillStyle = '#455a64'; rr(g, 144, 176, 72, 30, 9); g.fill();
  g.fillStyle = s.btnOn ? '#ff8a80' : '#e53935'; ell(g, 180, 191, 9, 9); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  if (s.btnOn) { g.strokeStyle = 'rgba(255,138,128,.6)'; g.lineWidth = 3; ell(g, 180, 191, 14 + Math.sin(t * 20) * 2, 14 + Math.sin(t * 20) * 2); g.stroke(); }
}
function glassPath(g) { g.beginPath(); g.moveTo(154, 106); g.lineTo(206, 106); g.lineTo(199, 200); g.lineTo(161, 200); g.closePath(); }
function drawGelas(g, s) {
  if (s.straw) { g.strokeStyle = '#f06292'; g.lineWidth = 6; g.beginPath(); g.moveTo(194, 80); g.lineTo(186, 190); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(194, 80); g.lineTo(186, 190); g.stroke(); g.setLineDash([]); }
  g.save(); glassPath(g); g.clip();
  if (s.level > 0 && s.liquid) { const top = 200 - s.level * 90; g.fillStyle = s.liquid; g.fillRect(150, top, 60, 100); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(150, top, 60, 3); }
  g.restore();
  glassPath(g); g.fillStyle = 'rgba(225,245,255,.28)'; g.fill(); g.strokeStyle = 'rgba(110,160,200,.95)'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(162, 114); g.lineTo(166, 192); g.stroke();
  g.strokeStyle = 'rgba(110,160,200,.95)'; g.lineWidth = 2.5; ell(g, 180, 106, 26, 5); g.stroke();
  if (s.garnish) drawEmo(g, '🍓', 206, 104, 22, .4);
}
function drawPizza(g, s, t) {
  const bk = s.bake || 0;
  g.fillStyle = '#b8793f'; ell(g, 180, 170, 110, 58); g.fill();
  g.fillStyle = '#d6a064'; ell(g, 180, 165, 108, 55); g.fill();
  g.fillStyle = mix('#f1cf92', '#d4893a', bk); ell(g, 180, 158, 94, 52); g.fill();
  g.strokeStyle = mix('#d9ac68', '#a85d1c', bk); g.lineWidth = 2; g.stroke();
  g.fillStyle = mix('#f8e6bd', '#f1c77f', bk); ell(g, 180, 157, 80, 44); g.fill();
  if (s.sauce) { g.save(); ell(g, 180, 158, 78, 42); g.clip(); g.drawImage(s.sauce.cv, 180 - 82, 158 - 46, 164, 92); if (bk) { g.fillStyle = 'rgba(120,30,0,' + bk * .18 + ')'; g.fillRect(90, 100, 180, 120); } g.restore(); }
  if (bk > .3) { g.fillStyle = 'rgba(255,213,79,' + Math.min(.8, (bk - .3) * 1.4) + ')'; G.cheese.forEach(([x, y, r]) => { ell(g, x, y, r, r * .55); g.fill(); }); }
  for (const tp of s.tops) drawEmo(g, tp.e, tp.x, tp.y, 26 * (tp.pop < 1 ? .4 + .6 * ease(tp.pop) : 1), tp.rot);
}
function drawOven(g, s, t, on, p) {
  g.fillStyle = 'rgba(80,50,20,.18)'; ell(g, 180, 205, 92, 6); g.fill();
  rr(g, 92, 52, 176, 152, 14); g.fillStyle = '#eceff1'; g.fill(); g.strokeStyle = '#b0bec5'; g.lineWidth = 3; g.stroke();
  rr(g, 100, 60, 160, 26, 8); g.fillStyle = '#cfd8dc'; g.fill();
  rr(g, 112, 66, 64, 14, 4); g.fillStyle = '#263238'; g.fill();
  g.fillStyle = on ? '#76ff03' : '#546e7a'; g.font = '800 10px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(on ? (p >= 1 ? 'MATANG' : '0:0' + Math.max(0, Math.ceil((1 - p) * 4))) : '- - -', 144, 73.5);
  g.fillStyle = '#90a4ae'; ell(g, 206, 73, 7, 7); g.fill();
  g.fillStyle = on ? '#ef5350' : '#546e7a'; ell(g, OVEN_KNOB.x, OVEN_KNOB.y, 9, 9); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2;
  const a = on ? .9 : -Math.PI / 2; g.beginPath(); g.moveTo(OVEN_KNOB.x, OVEN_KNOB.y); g.lineTo(OVEN_KNOB.x + Math.cos(a) * 7, OVEN_KNOB.y + Math.sin(a) * 7); g.stroke();
  g.fillStyle = '#90a4ae'; rr(g, 118, 90, 124, 5, 2); g.fill();
  g.save(); rr(g, 112, 98, 136, 92, 10); g.clip();
  g.fillStyle = '#3e4a52'; g.fillRect(112, 98, 136, 92);
  if (on) { g.fillStyle = 'rgba(255,150,40,' + (.3 + .12 * Math.sin(t * 6)) + ')'; g.fillRect(112, 98, 136, 92); }
  g.translate(180, 152); g.scale(.62, .62); g.translate(-180, -158); drawPizza(g, s, t);
  g.restore();
  g.save(); rr(g, 112, 98, 136, 92, 10); g.clip(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(130, 98); g.lineTo(170, 98); g.lineTo(130, 190); g.lineTo(112, 190); g.closePath(); g.fill(); g.restore();
  g.strokeStyle = '#78909c'; g.lineWidth = 3; rr(g, 112, 98, 136, 92, 10); g.stroke();
}
function drawPlate(g, x, y) {
  g.fillStyle = 'rgba(80,50,20,.2)'; ell(g, x, y + 4, 52, 13); g.fill();
  g.fillStyle = '#ffffff'; ell(g, x, y, 50, 13); g.fill();
  g.strokeStyle = '#90caf9'; g.lineWidth = 2; ell(g, x, y, 36, 8.5); g.stroke();
}
function drawBottle(g, x, y, rot) {
  g.save(); g.translate(x, y); g.rotate(rot);
  rr(g, -13, -28, 26, 48, 7); g.fillStyle = '#3e2723'; g.fill();
  rr(g, -6, -46, 12, 20, 3); g.fillStyle = '#4e342e'; g.fill();
  rr(g, -7, -50, 14, 7, 2); g.fillStyle = '#e53935'; g.fill();
  rr(g, -11, -12, 22, 16, 3); g.fillStyle = '#ffcc80'; g.fill();
  g.fillStyle = '#5d4037'; g.font = '800 7px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KECAP', 0, -4);
  g.restore();
}

// ---------- status permainan ----------
let R = null, G = null, cur = null, si = 0, run = 0, stepBusy = false, phase = 'idle';
let lastProgress = 0, hintAt = 0, drag = null, parts = [];
function newG() { return { box: '', liquid: null, level: 0, pieces: [], stir: 0, fire: false, bake: 0, sauce: null, tops: [], cheese: [], flipY: 0, flipS: 1, spots: 0, served: 0, plate: false, dish: 0, straw: false, garnish: false, btnOn: false, shake: 0, appear: 0 }; }
const stepDef = () => R.steps[si];

function prepare(rec, opts = {}) {
  run++; S.stopLoops(); if (window.speechSynthesis && opts.silent) speechSynthesis.cancel();
  parts = parts.filter(p => p.scr); drag = null; stepBusy = false; ptr.down = false; ptr.id = null; ptr.inside = false;
  R = rec; G = newG(); phase = 'play'; D.cur = rec.id; store.save();
  hideOv('done'); renderTray(); setStep(0, !opts.silent); renderPick(); updateCounter();
}
function itemSlots(n) { const out = []; for (let k = 0; k < n; k++) out.push({ x: 180 + (k - (n - 1) / 2) * Math.min(70, 300 / n), y: 262 }); return out; }
function setStep(i, intro) {
  si = i; const st = stepDef(); G.box = st.box; stepBusy = false; drag = null; hintAt = 0;
  lastProgress = performance.now(); G.btnOn = false; G.shake = 0;
  cur = { p: 0, t: st.t, reminded: false };
  if (st.t === 'add') {
    if (st.liquid && !G.liquid) { G.liquid = st.liquid; G.level = st.level || .6; }
    const sl = itemSlots(st.items.length);
    cur.items = st.items.map((it, k) => ({ e: it[0], name: it[1], kind: it[2] || 'piece', color: it[3], x: sl[k].x, y: sl[k].y, hx: sl[k].x, hy: sl[k].y, st: 'wait', f: 0 }));
  } else if (st.t === 'cut') {
    cur.e = st.item[0]; cur.lines = []; for (let k = 0; k < st.cuts; k++) cur.lines.push({ x: 180 + (k - (st.cuts - 1) / 2) * 32, done: false, t: 0 });
  } else if (st.t === 'stir') {
    cur.from = G.liquid; cur.to = st.color || G.liquid; cur.amt = 0;
  } else if (st.t === 'heat') {
    cur.on = false; cur.time = st.time || 3.5; cur.e = 0; cur.from = G.liquid;
    cur.to = st.color || (G.liquid ? mix(G.liquid, '#e9b765', .35) : null);
    if (st.box === 'oven') G.cheese = Array.from({ length: 9 }, () => { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * .8; return [180 + Math.cos(a) * r * 70, 158 + Math.sin(a) * r * 36, rnd(8, 14)]; });
  } else if (st.t === 'blend') {
    cur.from = G.liquid || '#fbfbf4'; cur.to = st.color; cur.l0 = Math.max(.25, G.level); cur.time = st.time || 3; if (!G.liquid) G.liquid = cur.from;
  } else if (st.t === 'pour') {
    cur.time = st.time || 2.5; cur.tilt = 0; cur.mode = st.mode; cur.src = st.from;
    if (st.mode === 'transfer') { cur.liquid = G.liquid; cur.srcLevel = Math.max(.6, G.level); G.level = 0; G.pieces = []; G.stir = 0; }
    else { cur.from = G.liquid; cur.to = st.color; }
  } else if (st.t === 'spread') {
    G.sauce = makeSauce();
  } else if (st.t === 'top') {
    cur.sel = 0; cur.items = st.items;
    cur.spots = (st.box === 'pizza' ? [[148, 142], [212, 142], [180, 162], [134, 172], [226, 172], [180, 186]] : [[148, 178], [170, 174], [192, 178], [213, 174]]).map(([x, y]) => ({ x, y, e: null }));
    const sl = itemSlots(st.items.length); cur.shelf = st.items.map((it, k) => ({ e: it[0], name: it[1], x: sl[k].x, y: sl[k].y }));
  } else if (st.t === 'flip') {
    cur.anim = -1; cur.col = st.color;
  } else if (st.t === 'serve') {
    cur.fly = -1;
  }
  renderTray(); updateRing();
  tip(st.icon, st.tip);
  say((intro ? `Ayo masak ${R.say}! ` : '') + st.say);
}
function setP(v) {
  v = Math.max(0, Math.min(1, v));
  if (v > cur.p + 1e-4) { lastProgress = performance.now(); hintAt = 0; }
  const before = cur.p; cur.p = v; updateRing();
  if (before < .85 && v >= .85) refreshTip();
  if (v >= DONE_AT && !stepBusy) finishStep();
}
function remaining() {
  if (!cur || phase !== 'play') return '';
  if (cur.t === 'add') { const n = cur.items.filter(i => i.st !== 'in' && i.st !== 'fly').length; return n && n < cur.items.length ? `tinggal ${n}` : ''; }
  if (cur.t === 'cut') { const n = cur.lines.filter(l => !l.done).length; return n && n < cur.lines.length ? `tinggal ${n}` : ''; }
  if (cur.t === 'top') { const n = cur.spots.filter(s => !s.e).length; return n && n < cur.spots.length ? `tinggal ${n}` : ''; }
  if ((cur.t === 'spread' || cur.t === 'stir') && cur.p >= .85 && cur.p < DONE_AT) return 'sedikit lagi!';
  return '';
}
function finishStep() {
  stepBusy = true; const st = stepDef();
  if (st.t === 'heat') { G.fire = false; S.stopLoops(); S.ding(); }
  if (st.t === 'blend' || st.t === 'pour') { S.stopLoops(); G.btnOn = false; }
  if (st.t === 'pour' && st.box === 'gelas') { G.straw = true; G.garnish = true; }
  if (st.t === 'serve') { finishRecipe(); return; }
  S.stepDone(); toast(PRAISE[Math.floor(Math.random() * PRAISE.length)] + ' ' + st.icon, 1100);
  burstAt(BOX[st.box].cx, BOX[st.box].cy - 20, 14);
  const token = run, i = si;
  setTimeout(() => { if (token !== run || i !== si) return; setStep(i + 1); }, st.t === 'heat' ? 1100 : 850);
}
function finishRecipe() {
  phase = 'done'; S.stopLoops();
  const id = R.id; D.cooked[id] = (D.cooked[id] || 0) + 1; D.total = (D.total || 0) + 1; store.save();
  updateCounter(); renderPick(); renderTray();
  S.yum(); setTimeout(() => S.fanfare(), 350); confetti();
  say(`Hore! ${R.name} sudah jadi! Hmm, enak!`);
  $('tip').classList.remove('show');
  const token = run;
  setTimeout(() => {
    if (token !== run) return;
    const all = LIST.every(r => D.cooked[r.id]);
    $('doneBig').textContent = R.dish; $('doneTitle').textContent = `${R.name} jadi!`;
    $('doneText').textContent = all ? `Hebat! Semua ${LIST.length} resep sudah kamu masak. Mau masak lagi?` : `Hmm, enak! 😋 Kamu sudah memasak ${LIST.filter(r => D.cooked[r.id]).length} dari ${LIST.length} resep.`;
    if (all && !D.allShown) { D.allShown = true; store.save(); $('doneBig').textContent = '🏆'; }
    showOv('done');
  }, 1500);
}
function nextRecipe() {
  const i = LIST.indexOf(R);
  for (let k = 1; k <= LIST.length; k++) { const r = LIST[(i + k) % LIST.length]; if (!D.cooked[r.id]) return r; }
  return LIST[(i + 1) % LIST.length];
}

// ---------- bumbu: oles saus (kisi supaya 100% tuntas) ----------
const SQ = 2.5, SC = 8, SBR = 20; // resolusi lapisan, ukuran sel, jari-jari kuas (unit)
function makeSauce() {
  const c = document.createElement('canvas'); c.width = Math.round(164 * SQ); c.height = Math.round(92 * SQ);
  const cells = [];
  for (let y = 116 + SC / 2; y < 200; y += SC) for (let x = 102 + SC / 2; x < 258; x += SC) {
    const u = (x - 180) / 78, v = (y - 158) / 42; if (u * u + v * v <= .94) cells.push({ x, y, done: false });
  }
  return { cv: c, g: c.getContext('2d'), cells, n: 0 };
}
function paint(x, y) {
  const s = G.sauce, g = s.g, col = stepDef().color;
  const lx = (x - (180 - 82)) * SQ, ly = (y - (158 - 46)) * SQ;
  g.fillStyle = col; g.beginPath(); g.arc(lx, ly, SBR * SQ, 0, TAU); g.fill();
  g.fillStyle = 'rgba(160,20,10,.35)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(lx + rnd(-14, 14) * SQ, ly + rnd(-14, 14) * SQ, rnd(1.5, 3) * SQ, 0, TAU); g.fill(); }
  let hit = 0;
  for (const c of s.cells) {
    if (c.done) continue;
    const dx = c.x - x, dy = c.y - y;
    if (dx * dx + dy * dy < (SBR + 3) * (SBR + 3)) { c.done = true; s.n++; hit++; g.fillStyle = col; g.fillRect((c.x - SC / 2 - (180 - 82)) * SQ, (c.y - SC / 2 - (158 - 46)) * SQ, SC * SQ, SC * SQ); }
  }
  if (hit) { setP(s.n / s.cells.length); if (Math.random() < .3) S.squeak(); }
}
function sauceLeft() { if (!G.sauce) return []; const out = []; for (const c of G.sauce.cells) { if (c.done) continue; if (!out.some(o => Math.hypot(o.x - c.x, o.y - c.y) < 26)) out.push(c); if (out.length >= 6) break; } return out; }

// ---------- partikel ----------
const COLS = ['#ff5b5b', '#ffa23a', '#ffe14d', '#5fd36a', '#4aa8ff', '#b77bff', '#ff6fa8'];
function burstAt(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(1.2, 3); parts.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .08, life: rnd(30, 50), c: COLS[i % COLS.length], r: rnd(2.5, 4.5) }); } }
function splash(x, y, col, n = 8) { for (let i = 0; i < n; i++) parts.push({ k: 'drop', x, y, vx: rnd(-1.8, 1.8), vy: rnd(-3, -1), g: .18, life: rnd(18, 30), c: col || '#bfe6ff', r: rnd(1.5, 3) }); }
function confetti() { for (let i = 0; i < 140; i++) parts.push({ k: 'conf', scr: true, x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, g: .04, life: 260, c: COLS[i % COLS.length], r: 4 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 }); }
function steam(x, y) { parts.push({ k: 'steam', x: x + rnd(-30, 30), y, vx: rnd(-.2, .2), vy: rnd(-.8, -.5), g: 0, life: rnd(50, 80), r: rnd(5, 9) }); }
function bubbleAt(x, y) { parts.push({ k: 'bub', x, y, vx: 0, vy: 0, g: 0, life: rnd(14, 24), r: rnd(2.5, 5) }); }
function drawParts(dt) {
  const k = dt * 60;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.vy += p.g * k; p.x += p.vx * k; p.y += p.vy * k; p.life -= k;
    if (p.life <= 0 || (p.scr && p.y > H + 20)) { parts.splice(i, 1); continue; }
    if (p.scr) continue;
    const a = Math.min(1, p.life / 20);
    if (p.k === 'star' || p.k === 'drop' || p.k === 'salt') { ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    else if (p.k === 'steam') { ctx.globalAlpha = Math.min(.45, p.life / 120); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + (80 - p.life) * .12, 0, TAU); ctx.fill(); }
    else if (p.k === 'bub') { ctx.globalAlpha = a * .8; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + (24 - p.life) * .02), 0, TAU); ctx.stroke(); }
    else if (p.k === 'shell') { ctx.globalAlpha = a; ctx.fillStyle = '#fff3e0'; ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, 7, p.rot, p.rot + Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); p.rot += .1 * k; }
    else if (p.k === 'emo') { ctx.globalAlpha = 1; drawEmo(ctx, p.e, p.x, p.y, p.r * (1 + Math.max(0, 20 - p.life) * .0), 0, a); }
  }
  ctx.globalAlpha = 1;
}
function drawConfetti() {
  for (const p of parts) { if (!p.scr) continue; p.rot += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }
}

// ---------- masukan: sentuhan & mouse (pointer events) ----------
const ptr = { x: -999, y: -999, down: false, id: null, inside: false, type: 'mouse', lx: 0, ly: 0, sx: 0, sy: 0, moved: 0 };
function setPtr(e) { const w = toWorld(e.clientX, e.clientY); ptr.x = w.x; ptr.y = w.y; ptr.type = e.pointerType || 'mouse'; }
cv.addEventListener('pointerdown', (e) => {
  if (anyOv() || phase !== 'play') return;
  if (ptr.down && e.pointerId !== ptr.id) return; // abaikan jari kedua
  e.preventDefault(); S.initAudio();
  setPtr(e); ptr.down = true; ptr.id = e.pointerId; ptr.inside = true; ptr.lx = ptr.x; ptr.ly = ptr.y; ptr.sx = ptr.x; ptr.sy = ptr.y; ptr.moved = 0;
  try { cv.setPointerCapture(e.pointerId); } catch (err) { }
  if (!isWide() && document.body.classList.contains('panel')) setPanel(false);
  onDown();
});
cv.addEventListener('pointermove', (e) => {
  if (ptr.down && e.pointerId !== ptr.id) return;
  setPtr(e); ptr.inside = true;
  if (ptr.down && phase === 'play') { const d = Math.hypot(ptr.x - ptr.lx, ptr.y - ptr.ly); ptr.moved += d; onMove(d); }
  ptr.lx = ptr.x; ptr.ly = ptr.y;
});
function up(e) { if (e.pointerId !== ptr.id) return; ptr.down = false; ptr.id = null; if (phase === 'play') onUp(); if (e.pointerType !== 'mouse') ptr.inside = false; }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', () => { if (!ptr.down) ptr.inside = false; });

function onDown() {
  if (stepBusy || !cur) return;
  const st = stepDef(), x = ptr.x, y = ptr.y;
  switch (cur.t) {
    case 'add': {
      let best = null, bd = 36;
      for (const it of cur.items) { if (it.st !== 'wait' && it.st !== 'back') continue; const d = Math.hypot(it.x - x, it.y - y); if (d < bd) { bd = d; best = it; } }
      if (best) { drag = { it: best, ox: best.x - x, oy: best.y - y }; best.st = 'drag'; S.click(); say(best.name); }
      break;
    }
    case 'cut': cutNear(x, y); break;
    case 'stir': cur.stirring = inBox(st.box, x, y, 1.5); if (cur.stirring) cur.ang = Math.atan2((y - BOX[st.box].cy) * 3, x - 180); break;
    case 'heat': {
      const k = st.box === 'oven' ? OVEN_KNOB : KNOB;
      if (!cur.on && (Math.hypot(x - k.x, y - k.y) < 34 || inBox(st.box, x, y, 1.4) || (onStove(st.box) && x > 100 && x < 260 && y > 190 && y < 232))) {
        cur.on = true; G.fire = st.box !== 'oven'; S.knob(); S.loop(st.box === 'oven' ? 'oven' : st.box === 'panci' ? 'boil' : 'sizzle', true);
        lastProgress = performance.now(); hintAt = 0; tip('⏳', st.box === 'oven' ? 'Tunggu sebentar, pizzanya dipanggang…' : 'Tunggu sebentar, sedang dimasak…');
      } else if (cur.on) { S.bubble(); }
      break;
    }
    case 'blend': cur.hold = true; G.btnOn = true; S.loop('blender', true); break;
    case 'pour': cur.hold = true; break;
    case 'spread': if (inSauce(x, y)) paint(x, y); break;
    case 'top': topAt(x, y); break;
    case 'flip': if (cur.anim < 0) { cur.anim = 0; S.whoosh(); } break;
    case 'serve': if (cur.fly < 0 && (inBox(st.box, x, y, 1.8) || Math.hypot(x - PLATE.x, y - PLATE.y) < 64)) { cur.fly = 0; S.whoosh(); } break;
  }
}
function onMove(d) {
  if (stepBusy || !cur) return;
  const st = stepDef(), x = ptr.x, y = ptr.y;
  switch (cur.t) {
    case 'add': if (drag) { drag.it.x = x + drag.ox; drag.it.y = y + drag.oy; } break;
    case 'cut': {
      for (const l of cur.lines) if (!l.done && (ptr.lx - l.x) * (x - l.x) <= 0 && Math.max(y, ptr.ly) > 92 && Math.min(y, ptr.ly) < 212) doCut(l);
      break;
    }
    case 'stir': {
      if (!cur.stirring && inBox(st.box, x, y, 1.5)) { cur.stirring = true; cur.ang = Math.atan2((y - BOX[st.box].cy) * 3, x - 180); }
      if (cur.stirring && inBox(st.box, x, y, 1.9)) {
        const a = Math.atan2((y - BOX[st.box].cy) * 3, x - 180); let da = a - cur.ang; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; cur.ang = a;
        G.stir += Math.max(-.5, Math.min(.5, da)) * .8 + Math.sign(da || 1) * Math.min(d, 25) * .004;
        cur.amt += Math.min(d, 25); G.liquid = mix(cur.from, cur.to, cur.amt / STIR_NEED); setP(cur.amt / STIR_NEED);
        if (Math.random() < d * .006) S.squeak();
      }
      break;
    }
    case 'spread': if (inSauce(x, y) || inSauce(ptr.lx, ptr.ly)) { const n = Math.max(1, Math.ceil(d / 6)); for (let k = 1; k <= n; k++) { const px = lerp(ptr.lx, x, k / n), py = lerp(ptr.ly, y, k / n); if (inSauce(px, py)) paint(px, py); } } break;
  }
}
function onUp() {
  if (!cur) return;
  if (cur.t === 'add' && drag) {
    const it = drag.it; drag = null;
    if (ptr.moved < 12 || inBox(stepDef().box, it.x, it.y, 1.5)) flyIn(it); else { it.st = 'back'; }
  }
  if (cur.t === 'stir') cur.stirring = false;
  if (cur.t === 'blend') { cur.hold = false; G.btnOn = false; S.loop('blender', false); }
  if (cur.t === 'pour') { cur.hold = false; S.loop('pour', false); }
}
const inSauce = (x, y) => { const u = (x - 180) / 78, v = (y - 158) / 42; return u * u + v * v <= 1.35; };
function cutNear(x, y) { if (y < 88 || y > 214) return; let best = null, bd = 18; for (const l of cur.lines) { if (l.done) continue; const d = Math.abs(l.x - x); if (d < bd) { bd = d; best = l; } } if (best) doCut(best); }
function doCut(l) {
  if (l.done) return; l.done = true; l.t = 0; S.chop(); splash(l.x, 150, '#ffb74d', 6);
  const n = cur.lines.filter(q => q.done).length; setP(n / cur.lines.length); refreshTip();
}
function flyIn(it) {
  it.st = 'fly'; it.f = 0; it.fx = it.x; it.fy = it.y; refreshTip();
}
function landItem(it) {
  it.st = 'in'; const b = BOX[stepDef().box], k = stepDef().box;
  if (it.kind === 'crack') { S.crack(); for (let i = 0; i < 2; i++) parts.push({ k: 'shell', x: b.cx + (i ? 10 : -10), y: b.cy - 18, vx: i ? 1.4 : -1.4, vy: -2, g: .15, life: 34, rot: i ? 0 : Math.PI }); }
  else if (it.kind === 'sprinkle') { S.sprinkle(); for (let i = 0; i < 16; i++) parts.push({ k: 'salt', x: b.cx + rnd(-26, 26), y: b.cy - 30 - rnd(0, 20), vx: 0, vy: rnd(.6, 1.4), g: .05, life: 26, c: '#ffffff', r: 1.4 }); }
  else S.plop();
  if (it.kind === 'melt' || it.kind === 'crack') {
    G.liquid = G.liquid ? mix(G.liquid, it.color, .5) : it.color;
    G.level = k === 'wajan' ? 1 : Math.min(k === 'blender' ? .55 : 1, G.level + (k === 'blender' ? .22 : .38));
    splash(b.cx, b.cy, it.color, 8);
  } else if (it.kind === 'piece') {
    const p = { e: it.e, a: rnd(0, TAU), r: rnd(6, b.pr || 30), size: b.ps || 28, rot: rnd(-.5, .5), pop: 0 };
    if (k === 'blender') { const n = G.pieces.length; p.r = rnd(-1, 1) * 18; p.y = 166 - n * 14 - rnd(0, 6); G.level = Math.min(.55, G.level + .06); }
    G.pieces.push(p); splash(b.cx, b.cy, G.liquid || '#bfe6ff', 6);
  }
  const n = cur.items.filter(i => i.st === 'in').length; setP(n / cur.items.length); refreshTip();
}
function topAt(x, y) {
  const empties = cur.spots.filter(s => !s.e); if (!empties.length) return;
  // ketuk bahan di rak: pilih lalu taruh di lingkaran kosong pertama
  for (let k = 0; k < cur.shelf.length; k++) { const s = cur.shelf[k]; if (Math.hypot(s.x - x, s.y - y) < 32) { cur.sel = k; placeTop(empties[0], s.x, s.y); return; } }
  let best = null, bd = 30;
  for (const s of empties) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } }
  if (!best && inBox(stepDef().box, x, y, 1.2)) { bd = 1e9; for (const s of empties) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } } }
  if (best) placeTop(best, x, y);
}
function placeTop(spot, fx, fy) {
  const it = cur.shelf[cur.sel]; spot.e = it.e;
  G.tops.push({ e: it.e, x: spot.x, y: spot.y, rot: rnd(-.4, .4), pop: 0, fx, fy, f: 0 });
  S.pop(); say(it.name); cur.sel = (cur.sel + 1) % cur.shelf.length;
  const n = cur.spots.filter(s => s.e).length; setP(n / cur.spots.length); refreshTip();
}

// ---------- gambar adegan ----------
function drawScene(t, dt) {
  const st = stepDef(), k = G.box, served = phase === 'done' || (cur && cur.t === 'serve');
  if (served) drawPlate(ctx, PLATE.x, PLATE.y);
  const alpha = 1 - G.served * .9;
  ctx.globalAlpha = alpha;
  if (onStove(k)) drawStove(ctx, G.fire, t);
  if (k === 'panci') drawPanci(ctx, G, t);
  else if (k === 'wajan') drawWajan(ctx, G, t);
  else if (k === 'mangkuk') drawMangkuk(ctx, G, t);
  else if (k === 'blender') { ctx.save(); if (G.shake) ctx.translate(rnd(-1, 1) * G.shake, rnd(-1, 1) * G.shake); drawBlender(ctx, G, t); ctx.restore(); }
  else if (k === 'gelas') drawGelas(ctx, G);
  else if (k === 'pizza') drawPizza(ctx, G, t);
  else if (k === 'oven') drawOven(ctx, G, t, cur && cur.on, cur ? cur.p : 0);
  else if (k === 'talenan') drawBoard(t);
  ctx.globalAlpha = 1;
  if (phase !== 'play' || !cur) { if (G.dish) drawEmo(ctx, R.dish, PLATE.x, PLATE.y - 18, 62); return; }
  // tambahan per langkah
  if (cur.t === 'pour') drawPour(t);
  if (cur.t === 'add') drawItems(t);
  if (cur.t === 'top') drawTops(t);
  if (cur.t === 'heat' && !cur.on) { const kn = st.box === 'oven' ? OVEN_KNOB : KNOB; ring(kn.x, kn.y, 16 + Math.sin(t * 6) * 3, t); }
  if (cur.t === 'spread' && cur.p >= .85) for (const c of sauceLeft()) ring(c.x, c.y, 12 + Math.sin(t * 7) * 3, t);
  if (cur.t === 'stir') {
    const b = BOX[st.box];
    if (ptr.down && cur.stirring) drawEmo(ctx, '🥄', ptr.x + 8, ptr.y - 14, 40, -.6);
    else drawEmo(ctx, '🥄', b.cx + Math.cos(t * 1.5) * 20, b.cy - 16 + Math.sin(t * 1.5) * 4, 40, -.6);
  }
  if (cur.t === 'spread' && ptr.inside && ptr.type === 'mouse') drawEmo(ctx, '🖌️', ptr.x + 12, ptr.y - 12, 30);
  if (cur.t === 'cut' && ptr.inside && ptr.type === 'mouse') drawEmo(ctx, '🔪', ptr.x + 10, ptr.y - 10, 34, -.5);
  if (cur.t === 'serve' && cur.fly >= 0) {
    const f = ease(Math.min(1, cur.fly)), b = BOX[k];
    drawEmo(ctx, R.dish, lerp(b.cx, PLATE.x, f), lerp(b.cy - 10, PLATE.y - 18, f) - Math.sin(f * Math.PI) * 50, lerp(44, 62, f));
  } else if (cur.t === 'serve') { drawEmo(ctx, R.dish, BOX[k].cx, BOX[k].cy - 34 + Math.sin(t * 4) * 4, 40, 0, .9); }
  drawHint(t);
}
function ring(x, y, r, t) { ctx.setLineDash([5, 4]); ctx.lineDashOffset = -t * 20; ctx.strokeStyle = `rgba(255,196,0,${.65 + .35 * Math.sin(t * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
function drawBoard(t) {
  ctx.fillStyle = 'rgba(80,50,20,.18)'; ell(ctx, 180, 205, 108, 6); ctx.fill();
  rr(ctx, 70, 176, 220, 28, 12); ctx.fillStyle = '#a1673a'; ctx.fill();
  rr(ctx, 70, 146, 220, 46, 16); ctx.fillStyle = '#d39457'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, 84, 152, 160, 6, 3); ctx.fill();
  ctx.fillStyle = '#8d5630'; ell(ctx, 276, 168, 5, 5); ctx.fill();
  const xs = [96].concat(cur.lines.filter(l => l.done).map(l => l.x).sort((a, b) => a - b), [264]), n = xs.length - 1;
  for (let s = 0; s < n; s++) {
    const off = (s - (n - 1) / 2) * 9;
    ctx.save(); ctx.beginPath(); ctx.rect(xs[s], 60, xs[s + 1] - xs[s], 170); ctx.clip();
    drawEmo(ctx, cur.e, 180 + off, 152, 116, -.12);
    ctx.restore();
  }
  for (const l of cur.lines) {
    if (l.done) continue;
    ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 18; ctx.lineWidth = 3.5;
    ctx.strokeStyle = `rgba(255,255,255,${.75 + .25 * Math.sin(t * 7)})`; ctx.beginPath(); ctx.moveTo(l.x, 96); ctx.lineTo(l.x, 206); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,120,0,.9)'; ctx.lineDashOffset = -t * 18 + 6.5; ctx.beginPath(); ctx.moveTo(l.x, 96); ctx.lineTo(l.x, 206); ctx.stroke();
    ctx.setLineDash([]);
  }
}
function drawItems(t) {
  for (const it of cur.items) {
    if (it.st === 'in') continue;
    let x = it.x, y = it.y, sz = 46, rot = 0;
    if (it.st === 'wait') { y += Math.sin(t * 4 + it.hx * .1) * 3; if (cur.items.some(i => i.st === 'in')) ring(x, y, 28 + Math.sin(t * 6) * 2, t); }
    if (it.st === 'drag') { sz = 54; }
    if (it.st === 'fly') { const b = BOX[stepDef().box], f = ease(Math.min(1, it.f)); x = lerp(it.fx, b.cx, f); y = lerp(it.fy, b.cy - 6, f) - Math.sin(f * Math.PI) * 70; sz = lerp(50, 30, f); rot = f * 4; }
    ctx.fillStyle = 'rgba(80,50,20,.16)'; if (it.st === 'wait' || it.st === 'back') { ell(ctx, it.hx, it.hy + 22, 20, 5); ctx.fill(); }
    drawEmo(ctx, it.e, x, y, sz, rot);
  }
}
function drawTops(t) {
  for (const s of cur.spots) if (!s.e) ring(s.x, s.y, 13 + Math.sin(t * 6 + s.x) * 2, t);
  cur.shelf.forEach((s, k) => {
    ctx.fillStyle = k === cur.sel ? 'rgba(255,214,0,.35)' : 'rgba(255,255,255,.5)'; ell(ctx, s.x, s.y + 2, 26, 26); ctx.fill();
    drawEmo(ctx, s.e, s.x, s.y + Math.sin(t * 4 + k) * 2, 40);
  });
}
function drawPour(t) {
  const st = stepDef(), tilt = ease(cur.tilt);
  let sx, sy;
  if (cur.mode === 'tint') {
    // botol kecap berdiri di meja kiri, diangkat lalu dimiringkan ke wajan
    const rot = 2.5 * tilt, bx = lerp(58, 122, tilt), by = lerp(185, 110, tilt);
    drawBottle(ctx, bx, by, rot);
    sx = bx + Math.sin(rot) * 48; sy = by - Math.cos(rot) * 48;
  } else {
    const src = { liquid: cur.liquid, level: cur.srcLevel * (1 - cur.p), pieces: [], btnOn: false };
    const big = cur.src === 'blender', sc = big ? .62 : .66, ly0 = big ? 125 : 165, mir = big ? -1 : 1;
    const px = lerp(72, big ? 104 : 102, tilt), py = lerp(big ? 155 : 181, big ? 92 : 84, tilt), rot = 1.05 * tilt;
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(sc * mir, sc); ctx.translate(-180, -ly0);
    if (big) drawBlender(ctx, src, t); else drawMangkuk(ctx, src, t);
    ctx.restore();
    const lip = big ? { x: 140, y: 72 } : { x: 248, y: 150 };
    const lx = (lip.x - 180) * sc * mir, lyy = (lip.y - ly0) * sc, ca = Math.cos(rot), sa = Math.sin(rot);
    sx = px + lx * ca - lyy * sa; sy = py + lx * sa + lyy * ca;
  }
  if (cur.hold && cur.tilt > .85 && !stepBusy) {
    const col = cur.mode === 'tint' ? '#4e2a12' : cur.liquid, b = BOX[st.box];
    const ex = b.cx + Math.sin(t * 9) * 3, ey = st.box === 'gelas' ? 200 - G.level * 90 : b.cy;
    ctx.strokeStyle = col; ctx.lineWidth = 5 + Math.sin(t * 20); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 4, (sy + ey) / 2, ex, ey); ctx.stroke(); ctx.lineCap = 'butt';
    if (Math.random() < .4) splash(ex, ey, col, 1);
  }
}
function hintTarget() {
  const st = stepDef();
  switch (cur.t) {
    case 'add': { const it = cur.items.find(i => i.st === 'wait' || i.st === 'back'); return it ? { x: it.x, y: it.y, m: 'tap' } : null; }
    case 'cut': { const l = cur.lines.find(q => !q.done); return l ? { x: l.x, y: 150, m: 'swipe' } : null; }
    case 'stir': return { x: BOX[st.box].cx, y: BOX[st.box].cy, m: 'circle' };
    case 'heat': if (cur.on) return null; { const k = st.box === 'oven' ? OVEN_KNOB : KNOB; return { x: k.x, y: k.y, m: 'tap' }; }
    case 'blend': return { x: 180, y: 191, m: 'hold' };
    case 'pour': return { x: 72, y: 160, m: 'hold' };
    case 'spread': { const c = G.sauce.cells.find(q => !q.done); return c ? { x: c.x, y: c.y, m: 'wiggle' } : null; }
    case 'top': { const s = cur.spots.find(q => !q.e); return s ? { x: s.x, y: s.y, m: 'tap' } : null; }
    case 'flip': return cur.anim < 0 ? { x: 180, y: 180, m: 'tap' } : null;
    case 'serve': return cur.fly < 0 ? { x: BOX[st.box].cx, y: BOX[st.box].cy, m: 'tap' } : null;
  }
  return null;
}
function drawHint(t) {
  if (stepBusy || ptr.down || drag) return;
  const now = performance.now(), wait = cur.p >= .85 ? 3000 : 5500;
  if (cur.t === 'heat' && cur.on) return;
  if (now - lastProgress < wait) { hintAt = 0; return; }
  if (!hintAt) { hintAt = now; S.hint(); if (!cur.reminded && now - lastProgress > 9000) { cur.reminded = true; say(stepDef().say); } }
  const h = hintTarget(); if (!h) return;
  const k = (now - hintAt) / 1000;
  let x = h.x, y = h.y;
  if (h.m === 'circle') { x += Math.cos(k * 4) * 34; y += Math.sin(k * 4) * 8; }
  else if (h.m === 'swipe') { y += Math.sin(k * 4) * 40; }
  else if (h.m === 'wiggle') { x += Math.sin(k * 6) * 16; }
  const press = h.m === 'hold' ? 0 : Math.abs(Math.sin(k * 4)) * 8;
  drawEmo(ctx, '👆', x + 6, y + 22 + press, 42);
  if (h.m === 'hold') ring(h.x, h.y, 18 + (k * 30 % 16), k);
}

// ---------- pembaruan tiap bingkai ----------
let last = performance.now(), quietFrames = 0;
function update(dt, t) {
  if (!G || !cur) return;
  G.appear = Math.min(1, G.appear + dt * 3);
  for (const p of G.pieces) if (p.pop < 1) p.pop = Math.min(1, p.pop + dt * 4);
  for (const tp of G.tops) if (tp.pop < 1) tp.pop = Math.min(1, tp.pop + dt * 4);
  if (phase !== 'play') return;
  const st = stepDef(), b = BOX[st.box];
  switch (cur.t) {
    case 'add':
      for (const it of cur.items) {
        if (it.st === 'fly') { it.f += dt / .5; if (it.f >= 1) landItem(it); }
        else if (it.st === 'back') { it.x = lerp(it.x, it.hx, Math.min(1, dt * 10)); it.y = lerp(it.y, it.hy, Math.min(1, dt * 10)); if (Math.hypot(it.x - it.hx, it.y - it.hy) < 1) it.st = 'wait'; }
      }
      break;
    case 'heat':
      if (cur.on && !stepBusy) {
        cur.e += dt; const p = cur.e / cur.time;
        if (cur.from && cur.to) G.liquid = mix(cur.from, cur.to, p);
        if (st.box === 'oven') G.bake = Math.min(1, p);
        if (st.box === 'wajan') G.spots = Math.min(1, p);
        if (st.box === 'panci' && Math.random() < dt * (6 + p * 18)) { bubbleAt(180 + rnd(-48, 48), 116 + rnd(-6, 6)); if (Math.random() < .4) S.bubble(); }
        if (Math.random() < dt * (3 + p * 8)) steam(b.cx, st.box === 'oven' ? 56 : b.cy - 14);
        setP(p);
      }
      break;
    case 'blend':
      if (cur.hold && !stepBusy) {
        const p = Math.min(1, cur.p + dt / cur.time);
        G.stir += dt * 26; G.shake = 1.5; G.liquid = mix(cur.from, cur.to, p); G.level = lerp(cur.l0, Math.max(cur.l0, .82), p);
        for (const pc of G.pieces) pc.fade = Math.min(1, p * 1.3);
        if (Math.random() < dt * 10) bubbleAt(180 + rnd(-24, 24), 176 - G.level * 100 + rnd(2, 20));
        setP(p);
      } else G.shake = 0;
      break;
    case 'pour':
      cur.tilt = Math.max(0, Math.min(1, cur.tilt + (cur.hold && !stepBusy ? dt * 3.5 : -dt * 3)));
      if (cur.hold && cur.tilt > .85 && !stepBusy) {
        S.loop('pour', true);
        const p = Math.min(1, cur.p + dt / cur.time);
        if (cur.mode === 'transfer') G.level = st.box === 'gelas' ? p * .92 : p, G.liquid = cur.liquid;
        else G.liquid = mix(cur.from, cur.to, p);
        setP(p);
      } else S.loop('pour', false);
      break;
    case 'flip':
      if (cur.anim >= 0 && !stepBusy) {
        cur.anim = Math.min(1, cur.anim + dt / .8); const a = cur.anim;
        G.flipY = -46 * Math.sin(a * Math.PI); G.flipS = Math.cos(a * TAU);
        if (a >= .5 && !cur.swapped) { cur.swapped = true; G.liquid = cur.col; G.spots = .4; }
        if (a >= 1) { G.flipY = 0; G.flipS = 1; S.plop(); splash(180, 182, '#ffe082', 6); setP(1); }
      }
      break;
    case 'serve':
      if (cur.fly >= 0 && cur.fly < 1) {
        cur.fly = Math.min(1, cur.fly + dt / .7);
        const k = st.box, f = cur.fly;
        if (k === 'pizza' || k === 'gelas') G.served = f; // wadahnya sendiri yang disajikan
        else { for (const pc of G.pieces) pc.fade = f; if (k === 'wajan') G.level = 1 - f; }
        if (cur.fly >= 1) { G.dish = 1; burstAt(PLATE.x, PLATE.y - 20, 22); parts.push({ k: 'emo', e: '😋', x: PLATE.x + 34, y: PLATE.y - 70, vx: 0, vy: -.25, g: 0, life: 90, r: 34 }); setP(1); }
      }
      break;
  }
  for (const tp of G.tops) if (tp.f < 1) tp.f = Math.min(1, tp.f + dt * 4);
}
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  update(dt, t / 1000);
  // hemat baterai: saat tidak ada yang bergerak, gambar lebih jarang
  const lively = ptr.down || parts.length || drag || (cur && ((cur.t === 'heat' && cur.on) || cur.t === 'pour' || cur.t === 'blend' || cur.t === 'flip' || cur.t === 'serve')) || performance.now() - lastProgress < 4000;
  quietFrames = lively ? 0 : quietFrames + 1;
  if (quietFrames % 3 === 0) render(t / 1000, dt);
  requestAnimationFrame(frame);
}
function render(t, dt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (bg) ctx.drawImage(bg, 0, 0); else ctx.clearRect(0, 0, cv.width, cv.height);
  if (!G) return;
  ctx.setTransform(DPR * L.S, 0, 0, DPR * L.S, DPR * L.OX, DPR * L.OY);
  ctx.globalAlpha = 1;
  drawScene(t, dt);
  drawParts(dt * (quietFrames ? 3 : 1));
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawConfetti();
}

// ---------- panel langkah (bawah) ----------
function renderTray() {
  const el = $('steps'); el.innerHTML = ''; el.classList.toggle('n6', R.steps.length >= 6);
  R.steps.forEach((st, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'step';
    const done = i < si || phase === 'done', isCur = i === si && phase === 'play';
    if (isCur) b.classList.add('cur'); if (done) b.classList.add('done');
    b.innerHTML = `<span class="ring"><i>${st.icon || ICON[st.t]}</i></span><b>${st.name}</b>`; b.title = st.name;
    b.addEventListener('click', () => {
      S.initAudio(); if (phase !== 'play') return;
      if (i === si) { tip(st.icon, st.tip); say(st.say); }
      else if (i < si) { S.click(); toast('Sudah ' + st.icon, 900); }
      else { S.wrong(); const c = stepDef(); toast(`Nanti dulu, ${c.name.toLowerCase()} dulu ya ${c.icon}`, 1600); say(`Nanti dulu, ${c.name.toLowerCase()} dulu ya`); }
    });
    el.appendChild(b);
  });
  updateRing();
}
function updateRing() { const b = $('steps').querySelector('.step.cur'); if (b && cur) b.style.setProperty('--p', Math.round(Math.min(1, cur.p / DONE_AT) * 100)); }

// ---------- pilih resep ----------
function updateCounter() { $('cntCooked').textContent = LIST.filter(r => D.cooked[r.id]).length; $('cntAll').textContent = LIST.length; }
function renderPick() {
  const grid = $('pickGrid'); grid.innerHTML = '';
  LIST.forEach(rec => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vc' + (R === rec ? ' on' : '');
    const n = D.cooked[rec.id] || 0;
    b.innerHTML = `<span class="vt">${rec.dish}</span><b>${rec.name}</b><small>${n ? '⭐ dimasak ' + n + 'x' : rec.steps.length + ' langkah'}</small>`;
    b.addEventListener('click', () => { S.initAudio(); S.click(); if (R === rec && phase === 'play') { say(R.name); if (!isWide()) setPanel(false); return; } prepare(rec); if (!isWide()) setPanel(false); });
    grid.appendChild(b);
  });
  $('pickDone').textContent = `${LIST.filter(r => D.cooked[r.id]).length}/${LIST.length}`;
}
function setPanel(open) { document.body.classList.toggle('panel', open); if (open) onUp(); resize(); }
function openPick() { renderPick(); setPanel(true); $('pickSec').scrollIntoView({ block: 'start' }); }
function showOv(id) { $(id).hidden = false; S.stopLoops(); ptr.down = false; }
function hideOv(id) { $(id).hidden = true; }
function anyOv() { return !$('done').hidden || !started; }
$('btnPanel').addEventListener('click', () => { S.initAudio(); S.click(); setPanel(!document.body.classList.contains('panel')); });
$('closePanel').addEventListener('click', () => setPanel(false));
$('btnAgain').addEventListener('click', () => { S.click(); prepare(R); if (!isWide()) setPanel(false); });
$('btnPhoto').addEventListener('click', () => { const a = document.createElement('a'); a.download = 'masakanku.png'; a.href = cv.toDataURL('image/png'); a.click(); toast('Foto tersimpan 📸'); });
$('optSpeak').checked = D.speak !== false;
$('optSpeak').addEventListener('change', (e) => { D.speak = e.target.checked; store.save(); if (!D.speak && window.speechSynthesis) speechSynthesis.cancel(); });
$('doneNext').addEventListener('click', () => { S.click(); prepare(nextRecipe()); });
$('doneAgain').addEventListener('click', () => { S.click(); prepare(R); });
$('donePick').addEventListener('click', () => { hideOv('done'); openPick(); });
$('btnBell').addEventListener('click', () => { S.initAudio(); S.bell(); });

// ---------- tombol atas ----------
const muteUi = () => { $('btnMute').querySelector('.e').textContent = S.audio.muted ? '🔇' : '🔊'; $('btnMute').classList.toggle('off', S.audio.muted); };
S.setMuted(!!D.muted); muteUi();
$('btnMute').addEventListener('click', () => { S.initAudio(); S.setMuted(!S.audio.muted); D.muted = S.audio.muted; store.save(); muteUi(); if (S.audio.muted) S.stopLoops(); toast(S.audio.muted ? '🔇 Suara mati' : '🔊 Suara nyala', 1200); });

// ---------- mulai ----------
$('btnStart').addEventListener('click', () => { S.initAudio(); started = true; $('start').classList.add('hide'); prepare(R); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (document.body.classList.contains('panel')) setPanel(false); }
  else if ('gG'.includes(e.key) && e.key.length === 1) { if (started) $('btnPanel').click(); }
  else if (e.key === 'm' || e.key === 'M') $('btnMute').click();
  else if (e.key === 'b' || e.key === 'B') $('btnBell').click();
  else if ((e.key === 'Enter' || e.key === ' ') && !started) $('btnStart').click();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { S.stopLoops(); if (cur) onUp(); ptr.down = false; } else if (cur && cur.t === 'heat' && cur.on && !stepBusy) { const b = stepDef().box; S.loop(b === 'oven' ? 'oven' : b === 'panci' ? 'boil' : 'sizzle', true); } });

// ---------- awal ----------
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
W = innerWidth; H = innerHeight;
if (isWide()) document.body.classList.add('panel');
R = RMAP[D.cur] || LIST[0]; G = newG(); phase = 'play'; renderTray(); si = 0; cur = null;
setStepQuiet();
function setStepQuiet() { const sp = D.speak; D.speak = false; setStep(0); D.speak = sp; $('tip').classList.remove('show'); }
resize(); updateCounter(); renderPick();
$('loading').classList.add('hide');
requestAnimationFrame((t) => { last = t; frame(t); });

window.__game = { get R() { return R; }, get G() { return G; }, get cur() { return cur; }, get si() { return si; }, get phase() { return phase; }, get stepBusy() { return stepBusy; }, LIST, prepare, setP, D, L, toWorld, BOX, nextRecipe };
})();
