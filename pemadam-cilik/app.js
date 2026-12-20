(function(){'use strict';
// Tempat dan misi Pemadam Cilik. Emoji lama saja (Unicode <= 11) supaya tampil di HP lama juga.
const NUM = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan'];
// spots: tempat api kecil [x, y, ukuran]. Dunia 360x300 unit, tanah di y 232.
const PLACES = {
  rumah: {
    name: 'Rumah Biru', word: 'rumah biru', person: ['👵', 312, 214, 'Nenek'],
    spots: [[232, 116, 24], [290, 104, 24], [236, 178, 20], [302, 178, 20], [262, 92, 22]],
    smoke: { x: 266, y: 112, rx: 62, ry: 34 },
  },
  pohon: {
    name: 'Pohon Besar', word: 'pohon besar', person: ['👧', 222, 214, 'Adik'],
    spots: [],
    rescue: { e: '🐱', name: 'kucing', x: 300, y: 92 },
  },
  kemah: {
    name: 'Tenda Kemah', word: 'tenda kemah', person: ['👦', 318, 214, 'Kakak'],
    spots: [[224, 212, 24], [268, 222, 16], [214, 226, 16], [318, 160, 18], [296, 226, 16]],
    smoke: { x: 250, y: 150, rx: 56, ry: 36 },
  },
  toko: {
    name: 'Toko Roti', word: 'toko roti', person: ['👨', 214, 214, 'Paman Roti'],
    spots: [[256, 194, 20], [300, 194, 20], [318, 54, 16], [246, 132, 18], [292, 132, 18]],
    smoke: { x: 278, y: 118, rx: 64, ry: 40 },
  },
  taman: {
    name: 'Taman Kota', word: 'taman kota', person: ['👴', 206, 214, 'Kakek'],
    spots: [[304, 190, 22], [244, 226, 16], [270, 228, 16], [222, 228, 14], [328, 228, 14]],
    smoke: { x: 280, y: 160, rx: 56, ry: 38 },
  },
  lumbung: {
    name: 'Lumbung Pak Tani', word: 'lumbung pak tani', person: ['👨', 214, 214, 'Pak Tani'],
    spots: [[306, 214, 20], [330, 222, 16], [282, 224, 16], [250, 150, 18], [316, 150, 18]],
    smoke: { x: 296, y: 170, rx: 54, ry: 36 },
    rescue: { e: '🐥', name: 'anak ayam', x: 268, y: 78 },
  },
};
// steps: drive (sirene), spray (padamkan api), smoke (usap asap), ladder (naikkan tangga), rescue (tolong hewan), home (pulang)
const MISSIONS = [
  { id: 'rumah', place: 'rumah', name: 'Rumah Biru', icon: '🏠', fires: [0, 1, 2], steps: ['drive', 'spray', 'home'],
    alarm: 'Tiit! Ada api kecil di rumah biru. Ayo nyalakan sirene!' },
  { id: 'kucing', place: 'pohon', name: 'Kucing di Pohon', icon: '🐱', fires: [], steps: ['drive', 'ladder', 'rescue', 'home'],
    alarm: 'Tiit! Ada kucing tidak bisa turun dari pohon. Ayo nyalakan sirene!' },
  { id: 'kemah', place: 'kemah', name: 'Tenda Kemah', icon: '⛺', fires: [0, 1, 2], steps: ['drive', 'spray', 'smoke', 'home'],
    alarm: 'Tiit! Api unggun di kemah terlalu besar. Ayo nyalakan sirene!' },
  { id: 'toko', place: 'toko', name: 'Toko Roti', icon: '🍞', fires: [0, 1, 2, 3], steps: ['drive', 'smoke', 'spray', 'home'],
    alarm: 'Tiit! Oven toko roti berasap. Ayo nyalakan sirene!' },
  { id: 'taman', place: 'taman', name: 'Taman Kota', icon: '🌳', fires: [0, 1, 2], steps: ['drive', 'smoke', 'spray', 'home'],
    alarm: 'Tiit! Ada api kecil di taman kota. Ayo nyalakan sirene!' },
  { id: 'lumbung', place: 'lumbung', name: 'Lumbung Pak Tani', icon: '🐥', fires: [0, 1, 2, 3], steps: ['drive', 'spray', 'ladder', 'rescue', 'home'],
    alarm: 'Tiit! Jerami di lumbung terbakar, dan anak ayam ada di atap. Ayo nyalakan sirene!' },
];
const RANDOM_MISSION = { id: 'acak', random: true, name: 'Misi Acak', icon: '🎲', fires: [], steps: [], alarm: '' };
function randomMission() {
  const keys = ['rumah', 'kemah', 'toko', 'taman', 'lumbung'];
  const place = keys[Math.floor(Math.random() * keys.length)], P = PLACES[place];
  const n = 2 + Math.floor(Math.random() * 4);
  const idx = P.spots.map((_, i) => i).sort(() => Math.random() - .5).slice(0, n).sort((a, b) => a - b);
  const steps = ['drive'];
  if (Math.random() < .5) steps.push('smoke');
  steps.push('spray');
  if (P.rescue && Math.random() < .6) steps.push('ladder', 'rescue');
  steps.push('home');
  return { place, fires: idx, steps, alarm: `Tiit! Ada panggilan dari ${P.word}. Ayo nyalakan sirene!` };
}
const SAFETY = [
  'Kalau melihat api, segera beri tahu orang dewasa.',
  'Korek api dan kompor bukan mainan ya.',
  'Pemadam kebakaran bisa dipanggil di nomor 113.',
  'Kalau ada asap, menunduk dan keluar bersama orang dewasa.',
];
// Pemadam Cilik. Suara disintesis di browser (tanpa file rekaman) + suara bacaan Bahasa Indonesia.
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
    spray: { vol: .16, build(out) { const s = src(); const f = bq('bandpass', 2600, .5); const h = bq('highpass', 900, .7); s.connect(f); f.connect(h); h.connect(out); return [s]; } },
    crank: { vol: .1, build(out) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 70; const f = bq('lowpass', 500, 1); const lfo = ctx.createOscillator(); lfo.frequency.value = 9; const lg = ctx.createGain(); lg.gain.value = 18; lfo.connect(lg); lg.connect(o.frequency); o.connect(f); f.connect(out); return [o, lfo]; } },
    engine: { vol: .09, build(out) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 58; const f = bq('lowpass', 320, 1); const s = src(); const nf = bq('lowpass', 260, .7); s.connect(nf); nf.connect(out); o.connect(f); f.connect(out); return [o, s]; } },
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
    coin() { [1760, 2349].forEach((f, i) => osc({ type: 'triangle', t: i * .06, f: [f, f], dur: .25, vol: .1, a: .003 })); noise({ dur: .05, vol: .06, f: 7000, q: 2, a: .002 }); },
    kring() { for (let k = 0; k < 2; k++) [2200, 2640].forEach((f, i) => osc({ type: 'square', t: k * .22 + i * .03, f: [f, f], dur: .16, vol: .045, a: .002, lp: 5000 })); },
    pick() { const f = 520 + Math.random() * 180; osc({ f: [f, f * 1.9], dur: .1, vol: .12, a: .004 }); },
    siren(n = 3) { for (let k = 0; k < n; k++) { osc({ type: 'triangle', t: k * .8, f: [940, 960], dur: .38, vol: .09, a: .02 }); osc({ type: 'triangle', t: k * .8 + .4, f: [740, 760], dur: .38, vol: .09, a: .02 }); } },
    psst() { noise({ dur: .55, vol: .16, f: 5200, q: .7, f2: 2400, a: .01 }); },
    meow() { osc({ f: [640, 980, 560], dur: .5, vol: .1, a: .03 }); osc({ type: 'triangle', f: [1280, 1960, 1120], dur: .5, vol: .025, a: .03 }); },
    chirp() { [0, .16].forEach(t => osc({ t, f: [2200, 3000, 2400], dur: .11, vol: .06, a: .005 })); },
    horn() { [0, .26].forEach(t => { osc({ type: 'square', t, f: [330, 330], dur: .2, vol: .05, a: .01, lp: 1400 }); osc({ type: 'square', t, f: [415, 415], dur: .2, vol: .04, a: .01, lp: 1400 }); }); },
    step() { noise({ dur: .05, vol: .06, f: 600, q: 1, a: .005 }); },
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
// Pemadam Cilik — logika permainan (kanvas 2D, ringan di HP).
const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const GAME = 'pemadam-cilik';
const KEY = GAME + ':data'; // ikut tersimpan ke akun lewat /rm/rm-save.js
const store = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
  if (typeof d !== 'object' || Array.isArray(d)) d = {};
  d.done = d.done && typeof d.done === 'object' ? d.done : {};
  return { d, save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } } };
})();
const D = store.d;
const ALL = MISSIONS.concat([RANDOM_MISSION]);
const MMAP = {}; ALL.forEach(m => { MMAP[m.id] = m; });

let toastT = 0;
function toast(t, ms = 1600) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms); }
let tipBase = { e: '', t: '' };
function tip(emoji, text) { tipBase = { e: emoji, t: text }; refreshTip(); }
function refreshTip() {
  $('tipEmoji').textContent = tipBase.e;
  $('tipText').textContent = tipBase.t;
  const left = remaining(), b = $('tipLeft');
  if (left) { b.textContent = left; b.hidden = false; } else { b.textContent = ''; b.hidden = true; }
  $('tip').classList.add('show');
}
let started = false;
const say = (t) => { if (D.speak !== false) S.speak(t); };

const DONE_AT = .995;      // langkah selesai hanya saat 100% tuntas
const FIRE_T = .8;         // detik semprotan untuk memadamkan satu api
const PRAISE = ['Pintar!', 'Hebat!', 'Bagus!', 'Keren!', 'Mantap!'];
const WW = 360, WH = 300;  // ukuran dunia (unit)
const GROUND = 232;
const NZ = { x: 190, y: 198 };          // ujung selang di tangan pemadam
const FF = { x: 176, y: 238 };          // kaki pemadam
const LAD = { x: 52, y: 160 };          // pangkal tangga di atas truk
const CAB = { x: 132, y: 196 };         // tempat ketuk truk

const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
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
  const tall = H > W * 1.2, vw = tall ? 322 : WW, cx = tall ? 184 : WW / 2; // layar tegak: tepi dunia dipotong sedikit supaya lebih besar
  L.S = Math.max(.4, Math.min(aw / vw, ah / WH, 2.4));
  L.OX = offL + (right - offL) / 2 - cx * L.S;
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
function poly(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); }

// langit, bukit, kota jauh, trotoar & rumput (jalan digambar tiap bingkai supaya bisa bergerak)
function renderBg() {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const S = L.S, sx = (x) => L.OX + x * S, sy = (y) => L.OY + y * S, cy = sy(GROUND - 10);
  let gr = g.createLinearGradient(0, 0, 0, cy); gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(1, '#e3f6ff');
  g.fillStyle = gr; g.fillRect(0, 0, W, cy);
  const sunX = Math.min(W - 40, sx(40)), sunY = Math.max(40, sy(16));
  gr = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, 60 * S); gr.addColorStop(0, 'rgba(255,240,170,.9)'); gr.addColorStop(1, 'rgba(255,240,170,0)');
  g.fillStyle = gr; g.fillRect(sunX - 70 * S, sunY - 70 * S, 140 * S, 140 * S);
  g.fillStyle = '#ffe082'; ell(g, sunX, sunY, 16 * S, 16 * S); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)';
  [[120, 26, 1], [300, 18, .8], [-60, 40, .9], [460, 34, .9]].forEach(([x, y, k]) => { [[0, 0, 16], [14, -6, 13], [28, 0, 14], [14, 4, 14]].forEach(([dx, dy, r]) => { ell(g, sx(x + dx * k), sy(y + dy * k), r * k * S, r * k * .8 * S); g.fill(); }); });
  // bukit hijau jauh
  g.fillStyle = '#b9e4a8';
  g.beginPath(); g.moveTo(0, cy);
  for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, cy - (34 + Math.sin(x / (90 * S)) * 16 + Math.sin(x / (37 * S)) * 6) * S);
  g.lineTo(W, cy); g.closePath(); g.fill();
  // deretan gedung jauh
  const cols = ['#c5cae9', '#b3e5fc', '#d1c4e9', '#ffe0b2'];
  let i = 0;
  for (let x = (L.OX % (46 * S)) - 46 * S; x < W + 40; x += 46 * S, i++) {
    const h = (26 + ((i * 37) % 30)) * S;
    g.fillStyle = cols[(i % 4 + 4) % 4]; g.fillRect(x, cy - h, 38 * S, h);
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let wy = cy - h + 6 * S; wy < cy - 6 * S; wy += 9 * S) for (let wx = x + 6 * S; wx < x + 32 * S; wx += 10 * S) g.fillRect(wx, wy, 4 * S, 4 * S);
  }
  // rumput di belakang trotoar
  g.fillStyle = '#9ccc65'; g.fillRect(0, cy - 2, W, sy(GROUND) - cy + 2);
  // trotoar + jalan + rumput depan
  g.fillStyle = '#cfd8dc'; g.fillRect(0, sy(GROUND - 8), W, 12 * S);
  g.fillStyle = '#90a4ae'; g.fillRect(0, sy(GROUND + 3), W, 2 * S);
  g.fillStyle = '#546e7a'; g.fillRect(0, sy(GROUND + 5), W, 36 * S);
  g.fillStyle = '#cfd8dc'; g.fillRect(0, sy(GROUND + 41), W, 8 * S);
  g.fillStyle = '#8bc34a'; g.fillRect(0, sy(GROUND + 49), W, H);
  return c;
}

// ---------- emoji (disimpan sebagai gambar supaya ringan) ----------
let EMO = {}, emoN = 0;
const EFONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
function emo(ch, size) {
  const px = Math.max(8, Math.round(size * L.S * DPR / 4) * 4), k = ch + '|' + px;
  let c = EMO[k];
  if (!c) {
    if (++emoN > 300) { EMO = {}; emoN = 1; }
    c = document.createElement('canvas'); const s = Math.ceil(px * 1.3); c.width = c.height = s;
    const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = px + 'px ' + EFONT;
    g.fillText(ch, s / 2, s / 2 + px * .07); EMO[k] = c;
  }
  return c;
}
function drawEmo(g, ch, x, y, size, rot, alpha, flip) {
  if (alpha === 0) return;
  const c = emo(ch, size), s = size * 1.3;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); if (alpha != null) g.globalAlpha *= alpha;
  g.drawImage(c, -s / 2, -s / 2, s, s); g.restore();
}

// ---------- keadaan permainan ----------
let M = null, P = null, STEPS = [], G = null, cur = null, si = 0, run = 0, stepBusy = false, phase = 'idle';
let lastProgress = 0, hintAt = 0, parts = [];
const spray = { on: false, until: 0, x: 0, y: 0 };
function newG() {
  const g = { tx: -240, drive: -1, road: 0, siren: 0, ff: 0, fires: [], cells: [], cellsAll: 0, lad: 0, pet: null, joy: 0, thanks: false, leave: -1, meowT: 2, out: 0 };
  g.fires = M.fires.map(i => { const [x, y, s] = P.spots[i]; return { x, y, s, hp: 1, ph: rnd(0, 6), hit: 0 }; });
  if (STEPS.includes('smoke') && P.smoke) {
    const sm = P.smoke;
    for (let y = sm.y - sm.ry; y <= sm.y + sm.ry; y += 12) for (let x = sm.x - sm.rx; x <= sm.x + sm.rx; x += 12) {
      const u = (x - sm.x) / sm.rx, v = (y - sm.y) / sm.ry;
      if (u * u + v * v <= 1) g.cells.push({ x: x + rnd(-2, 2), y: y + rnd(-2, 2), d: 1, ph: rnd(0, 6) });
    }
    g.cellsAll = g.cells.length;
  }
  if (P.rescue && STEPS.includes('rescue')) g.pet = { x: P.rescue.x, y: P.rescue.y, st: 'top', f: 0, e: P.rescue.e, name: P.rescue.name };
  return g;
}
const stepDef = () => STEPS[si];
function prepare(m, opts = {}) {
  run++; S.stopLoops(); if (window.speechSynthesis && opts.silent) speechSynthesis.cancel();
  parts = parts.filter(p => p.scr); stepBusy = false; ptr.down = false; ptr.id = null; ptr.inside = false; spray.on = false; spray.until = 0;
  M = m;
  if (m.random) Object.assign(m, randomMission());
  P = PLACES[m.place]; STEPS = m.steps.slice(); G = newG(); phase = 'play'; D.cur = m.id; store.save();
  hideOv('done'); renderTray(); setStep(0, !opts.silent); renderPick(); updateCounter();
}
function stepPrompt(st) {
  const n = G.fires.length, pet = G.pet;
  switch (st) {
    case 'drive': return ['🚨', 'Ketuk tombol sirene', M.alarm];
    case 'spray': return ['🔥', `Semprot ${n} api`, `Ayo semprot apinya! Ada ${NUM[n]} api kecil. Tekan apinya, airnya keluar.`];
    case 'smoke': return ['💨', 'Usap asapnya', 'Wah, banyak asap. Usap asapnya sampai hilang semua!'];
    case 'ladder': return ['⬆️', 'Tekan terus truknya', `Naikkan tangganya ke ${pet ? pet.name : 'atas'}. Tekan terus truknya!`];
    case 'rescue': return [pet.e, `Ketuk ${pet.name}`, `Tangganya sampai! Ketuk ${pet.name}nya, ayo kita tolong.`];
    case 'home': return ['🚒', 'Ketuk truk untuk pulang', `Terima kasih, Pemadam Cilik! kata ${P.person[3]}. Ketuk truknya, ayo pulang ke kantor pemadam.`];
  }
  return ['🚒', '', ''];
}
function setStep(i, intro) {
  si = i; const st = stepDef(); stepBusy = false; hintAt = 0; spray.on = false;
  lastProgress = performance.now();
  cur = { t: st, p: 0, reminded: false, wrongs: 0 };
  if (st === 'home') G.thanks = true;
  const [e, t, s] = stepPrompt(st);
  renderTray(); updateRing(); tip(e, t);
  if (intro || st !== 'drive') say(s);
}
function setP(v) {
  v = clamp01(v);
  if (v > cur.p + 1e-4) { lastProgress = performance.now(); hintAt = 0; }
  cur.p = v; updateRing(); refreshTip();
  if (v >= DONE_AT && !stepBusy) finishStep();
}
function firesLeft() { return G.fires.filter(f => f.hp > 0).length; }
function remaining() {
  if (!cur || phase !== 'play') return '';
  if (cur.t === 'spray') { const n = firesLeft(); return G.out && n > 0 ? `tinggal ${n} api` : ''; }
  if (cur.t === 'smoke') { const n = G.cells.filter(c => c.d > 0).length; return cur.p > .05 && n > 0 ? (cur.p >= .8 ? (n <= 3 ? `tinggal ${n} asap` : 'sedikit lagi!') : `${Math.floor(cur.p * 100)}%`) : ''; }
  if (cur.t === 'ladder') return cur.p > 0 && cur.p < 1 ? 'tekan terus!' : '';
  return '';
}
function finishStep() {
  stepBusy = true; spray.on = false; S.loop('spray', false); S.loop('crank', false);
  if (cur.t === 'home') { finishMission(); return; }
  if (cur.t !== 'drive') { S.stepDone(); toast(PRAISE[Math.floor(Math.random() * PRAISE.length)] + ' ⭐', 1100); }
  const token = run, i = si;
  setTimeout(() => { if (token !== run || i !== si) return; setStep(i + 1); }, cur.t === 'drive' ? 700 : 1300);
}
function finishMission() {
  phase = 'done'; S.stopLoops();
  const id = M.id; D.done[id] = (D.done[id] || 0) + 1; D.total = (D.total || 0) + 1; store.save();
  updateCounter(); renderPick(); renderTray();
  S.fanfare(); confetti();
  const safety = SAFETY[(D.total - 1) % SAFETY.length];
  say(`Hore! Misi berhasil! ${safety}`);
  $('tip').classList.remove('show');
  const token = run, n = G.fires.length, pet = G.pet;
  setTimeout(() => {
    if (token !== run) return;
    const doneN = MISSIONS.filter(r => D.done[r.id]).length, all = doneN === MISSIONS.length;
    $('doneBig').textContent = M.random ? '🎲' : M.icon; $('doneTitle').textContent = 'Misi berhasil!';
    const did = [];
    if (n) did.push(`memadamkan ${n} api`);
    if (STEPS.includes('smoke')) did.push('mengusir asap');
    if (pet) did.push(`menolong ${pet.name}`);
    $('doneText').textContent = `Kamu ${did.join(', ').replace(/, ([^,]*)$/, ' dan $1')} di ${P.name}. ` + (all ? `Semua ${MISSIONS.length} misi sudah berhasil!` : `Sudah ${doneN} dari ${MISSIONS.length} misi.`);
    $('doneSafety').textContent = '🧯 ' + safety;
    if (all && !D.allShown) { D.allShown = true; store.save(); $('doneBig').textContent = '🏆'; }
    showOv('done');
  }, 1800);
}
function nextMission() {
  const i = MISSIONS.indexOf(M);
  for (let k = 1; k <= MISSIONS.length; k++) { const r = MISSIONS[(i + k + MISSIONS.length) % MISSIONS.length]; if (!D.done[r.id]) return r; }
  return i < 0 ? MISSIONS[0] : MISSIONS[(i + 1) % MISSIONS.length];
}

// ---------- partikel ----------
const COLS = ['#ff5b5b', '#ffa23a', '#ffe14d', '#5fd36a', '#4aa8ff', '#b77bff', '#ff6fa8'];
function burstAt(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(1.2, 3); parts.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .08, life: rnd(30, 50), c: COLS[i % COLS.length], r: rnd(2.5, 4.5) }); } }
function steamAt(x, y, s) { for (let i = 0; i < 7; i++) parts.push({ k: 'steam', x: x + rnd(-s * .4, s * .4), y: y - rnd(0, s), vx: rnd(-.3, .3), vy: rnd(-1.2, -.5), g: -.005, life: rnd(40, 60), r: rnd(6, 10), gr: rnd(.15, .3) }); }
function heartsAt(x, y) { for (let i = 0; i < 4; i++) parts.push({ k: 'emo', e: '❤️', x: x + rnd(-10, 10), y, vx: rnd(-.4, .4), vy: rnd(-1.4, -.8), g: 0, life: 50, r: 14 }); }
function confetti() { for (let i = 0; i < 140; i++) parts.push({ k: 'conf', scr: true, x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, g: .04, life: 260, c: COLS[i % COLS.length], r: 4 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 }); }
function numPop(x, y, n) { parts.push({ k: 'num', t: String(n), x, y, vx: 0, vy: -.7, g: 0, life: 44 }); }
function drawParts(dt) {
  const k = dt * 60;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.vy += p.g * k; p.x += p.vx * k; p.y += p.vy * k; p.life -= k;
    if (p.life <= 0 || (p.scr && p.y > H + 20)) { parts.splice(i, 1); continue; }
    if (p.scr) continue;
    const a = Math.min(1, p.life / 20);
    if (p.k === 'star') { ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    else if (p.k === 'drop') { ctx.globalAlpha = a * .9; ctx.fillStyle = '#4fc3f7'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    else if (p.k === 'steam') { p.r += p.gr * k; ctx.globalAlpha = a * .55; ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    else if (p.k === 'emo') { ctx.globalAlpha = 1; drawEmo(ctx, p.e, p.x, p.y, p.r, 0, a); }
    else if (p.k === 'num') { ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1565c0'; ctx.lineWidth = 4; ctx.font = '900 26px Nunito, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeText(p.t, p.x, p.y); ctx.fillText(p.t, p.x, p.y); }
  }
  ctx.globalAlpha = 1;
}
function drawConfetti() {
  for (const p of parts) { if (!p.scr) continue; p.rot += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }
}

// ---------- masukan: sentuhan & mouse (pointer events) ----------
const ptr = { x: -999, y: -999, down: false, id: null, inside: false, type: 'mouse', lx: 0, ly: 0 };
function setPtr(e) { const w = toWorld(e.clientX, e.clientY); ptr.x = w.x; ptr.y = w.y; ptr.type = e.pointerType || 'mouse'; }
cv.addEventListener('pointerdown', (e) => {
  if (anyOv() || phase !== 'play') return;
  if (ptr.down && e.pointerId !== ptr.id) return; // abaikan jari kedua
  e.preventDefault(); S.initAudio();
  setPtr(e); ptr.down = true; ptr.id = e.pointerId; ptr.inside = true; ptr.lx = ptr.x; ptr.ly = ptr.y;
  try { cv.setPointerCapture(e.pointerId); } catch (err) { }
  if (!isWide() && document.body.classList.contains('panel')) setPanel(false);
  onDown();
});
cv.addEventListener('pointermove', (e) => {
  if (ptr.down && e.pointerId !== ptr.id) return;
  setPtr(e); ptr.inside = true;
  if (ptr.down && phase === 'play' && cur && cur.t === 'smoke' && !stepBusy) {
    const m = Math.hypot(ptr.x - ptr.lx, ptr.y - ptr.ly);
    if (m > 0) wipe(ptr.lx, ptr.ly, ptr.x, ptr.y, Math.min(.9, m / 34));
  }
  ptr.lx = ptr.x; ptr.ly = ptr.y;
});
function up(e) { if (e.pointerId !== ptr.id) return; ptr.down = false; ptr.id = null; if (e.pointerType !== 'mouse') ptr.inside = false; }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', () => { if (!ptr.down) ptr.inside = false; });

const nearTruck = (x, y) => x > G.tx + 20 && x < G.tx + 162 && y > 140 && y < 250;
function onDown() {
  if (!cur || stepBusy) return;
  const x = ptr.x, y = ptr.y, t = cur.t;
  if (t === 'drive') { if (G.drive < 0) startDrive(); return; }
  if (t === 'spray') { spray.until = performance.now() + 420; aim(x, y); return; }
  if (t === 'smoke') { wipe(x, y, x, y, .35); return; }
  if (t === 'ladder') { if (!nearTruck(x, y) && !cur.told) { cur.told = true; say('Tekan terus truk merahnya.'); } return; }
  if (t === 'rescue') {
    const pet = G.pet;
    if (pet.st === 'top' && Math.hypot(x - pet.x, y - (pet.y - 10)) < 44) {
      pet.st = 'down'; pet.f = 0; S.meow(); heartsAt(pet.x, pet.y - 20);
      say(`Ayo turun, ${pet.name}. Pelan-pelan ya.`);
    } else if (pet.st === 'top') { S.wrong(); cur.wrongs++; lastProgress -= 4000; toast(`Ketuk ${pet.e} di atas`, 1200); }
    return;
  }
  if (t === 'home') {
    if (G.leave < 0 && (nearTruck(x, y) || y > 200)) { G.leave = 0; S.horn(); say('Dadah! Sampai jumpa!'); }
    else if (G.leave < 0) { S.wrong(); cur.wrongs++; lastProgress -= 4000; toast('Ketuk truk 🚒', 1200); }
  }
}
function startDrive() {
  G.drive = 0; G.siren = 2.6; S.siren(3); S.loop('engine', true);
  say('Niinuu niinuu! Pemadam Cilik berangkat!');
  setP(.05);
}
// bantuan bidik: arahkan air ke api terdekat kalau jari sedikit meleset
function aim(x, y) {
  let best = null, bd = 1e9;
  for (const f of G.fires) { if (f.hp <= 0) continue; const d = Math.hypot(x - f.x, y - (f.y - f.s * .6)); if (d < bd) { bd = d; best = f; } }
  if (best && bd < best.s + 34) { spray.x = lerp(x, best.x, .6); spray.y = lerp(y, best.y - best.s * .6, .6); }
  else { spray.x = x; spray.y = y; }
}
function wipe(x0, y0, x1, y1, amt) {
  let changed = false;
  const R = 22, dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1;
  for (const c of G.cells) {
    if (c.d <= 0) continue;
    const t = clamp01(((c.x - x0) * dx + (c.y - y0) * dy) / len2), px = x0 + dx * t, py = y0 + dy * t;
    const d = Math.hypot(c.x - px, c.y - py);
    if (d < R) { c.d -= amt * (1 - d / R * .5); changed = true; if (c.d <= .08) { c.d = 0; if (Math.random() < .5) parts.push({ k: 'steam', x: c.x, y: c.y, vx: rnd(-.6, .6), vy: rnd(-.8, -.3), g: 0, life: 30, r: 8, gr: .2 }); } }
  }
  if (changed) { if (Math.random() < .3) S.whoosh(); const n = G.cells.filter(c => c.d > 0).length; setP(n ? Math.min(.99, 1 - n / G.cellsAll) : 1); }
}

// ---------- gambar tempat ----------
function drawPlace(t) {
  const k = M.place;
  if (k === 'rumah') {
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(296, 66, 14, 30);
    rr(ctx, 206, 128, 124, 104, 4); ctx.fillStyle = '#64b5f6'; ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 136; y < 232; y += 12) ctx.fillRect(206, y, 124, 2);
    poly(ctx, [196, 134, 268, 74, 340, 134]); ctx.fillStyle = '#e53935'; ctx.fill();
    ctx.fillStyle = '#c62828'; ctx.fillRect(196, 130, 144, 6);
    rr(ctx, 254, 180, 28, 52, 4); ctx.fillStyle = '#8d6e63'; ctx.fill(); ctx.fillStyle = '#ffd54f'; ell(ctx, 276, 208, 2.5, 2.5); ctx.fill();
    [[220, 150], [292, 150]].forEach(([x, y]) => { rr(ctx, x, y, 30, 28, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = '#b3e5fc'; ctx.fillRect(x + 3, y + 3, 11, 10); ctx.fillRect(x + 16, y + 3, 11, 10); ctx.fillRect(x + 3, y + 15, 11, 10); ctx.fillRect(x + 16, y + 15, 11, 10); });
    // pot bunga
    [214, 326].forEach(x => { ctx.fillStyle = '#a1887f'; ctx.fillRect(x - 6, 222, 12, 10); drawEmo(ctx, '🌷', x, 214, 14); });
  } else if (k === 'pohon') {
    ctx.fillStyle = '#7cb342'; ell(ctx, 300, 230, 60, 6); ctx.fill();
    rr(ctx, 290, 110, 22, 122, 6); ctx.fillStyle = '#8d6e63'; ctx.fill();
    ctx.strokeStyle = '#795548'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(300, 150); ctx.lineTo(262, 124); ctx.stroke(); ctx.beginPath(); ctx.moveTo(302, 140); ctx.lineTo(334, 116); ctx.stroke();
    [[300, 78, 44, '#66bb6a'], [256, 108, 32, '#43a047'], [340, 104, 30, '#43a047'], [300, 116, 34, '#4caf50'], [276, 74, 26, '#81c784'], [326, 70, 26, '#81c784']].forEach(([x, y, r, c]) => { ctx.fillStyle = c; ell(ctx, x, y, r, r * .9); ctx.fill(); });
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(300, 120); ctx.lineTo(300, 96); ctx.stroke(); ctx.lineCap = 'butt';
    [[262, 96], [330, 92], [290, 124], [318, 60]].forEach(([x, y]) => { ctx.fillStyle = '#e53935'; ell(ctx, x, y, 4, 4); ctx.fill(); });
  } else if (k === 'kemah') {
    [[226, 150, 18], [340, 120, 22]].forEach(([x, y, r]) => { ctx.fillStyle = '#8d6e63'; ctx.fillRect(x - 3, y, 6, GROUND - y); ctx.fillStyle = '#2e7d32'; poly(ctx, [x - r, y + 30, x, y - 24, x + r, y + 30]); ctx.fill(); poly(ctx, [x - r * .8, y + 10, x, y - 36, x + r * .8, y + 10]); ctx.fill(); });
    poly(ctx, [260, 232, 300, 150, 340, 232]); ctx.fillStyle = '#ff8f00'; ctx.fill();
    poly(ctx, [286, 232, 300, 192, 314, 232]); ctx.fillStyle = '#e65100'; ctx.fill();
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(300, 150); ctx.lineTo(300, 142); ctx.stroke();
    // tungku api unggun
    ctx.fillStyle = '#9e9e9e'; [-16, -8, 0, 8, 16].forEach(dx => { ell(ctx, 224 + dx, 230, 5, 3.5); ctx.fill(); });
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(212, 228); ctx.lineTo(236, 218); ctx.stroke(); ctx.beginPath(); ctx.moveTo(236, 228); ctx.lineTo(212, 218); ctx.stroke(); ctx.lineCap = 'butt';
  } else if (k === 'toko') {
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(310, 54, 16, 46);
    rr(ctx, 204, 96, 136, 136, 4); ctx.fillStyle = '#ffe0b2'; ctx.fill();
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(200, 92, 144, 8);
    rr(ctx, 236, 104, 72, 22, 6); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#d84315'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d84315'; ctx.font = '900 14px Nunito, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ROTI', 272, 115.5);
    for (let i = 0, x = 204; x < 340; x += 17, i++) { ctx.fillStyle = i % 2 ? '#fff' : '#ef5350'; ctx.fillRect(x, 132, 17, 14); ctx.beginPath(); ctx.arc(x + 8.5, 146, 8.5, 0, Math.PI); ctx.fill(); }
    rr(ctx, 232, 160, 88, 36, 4); ctx.fillStyle = '#b3e5fc'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    drawEmo(ctx, '🍞', 248, 186, 14); drawEmo(ctx, '🥐', 270, 186, 14); drawEmo(ctx, '🍰', 300, 186, 14);
    rr(ctx, 210, 196, 18, 36, 3); ctx.fillStyle = '#8d6e63'; ctx.fill();
  } else if (k === 'taman') {
    [[214, 150, 26], [338, 140, 28]].forEach(([x, y, r]) => { ctx.fillStyle = '#8d6e63'; ctx.fillRect(x - 4, y, 8, GROUND - y); ctx.fillStyle = '#66bb6a'; ell(ctx, x, y - 6, r, r * .9); ctx.fill(); ctx.fillStyle = '#81c784'; ell(ctx, x - 8, y - 14, r * .5, r * .45); ctx.fill(); });
    ctx.fillStyle = '#7cb342'; ell(ctx, 270, 230, 80, 6); ctx.fill();
    // bangku
    ctx.fillStyle = '#6d4c41'; ctx.fillRect(236, 214, 4, 18); ctx.fillRect(280, 214, 4, 18);
    rr(ctx, 230, 210, 60, 6, 2); ctx.fillStyle = '#a1887f'; ctx.fill(); rr(ctx, 230, 196, 60, 6, 2); ctx.fill();
    // tong sampah
    rr(ctx, 294, 196, 24, 36, 4); ctx.fillStyle = '#43a047'; ctx.fill(); ctx.fillStyle = '#2e7d32'; ctx.fillRect(292, 194, 28, 5);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(300, 204, 3, 22); ctx.fillRect(309, 204, 3, 22);
    // tumpukan daun kering
    G.fires.forEach(f => { if (f.y > 220) { ctx.fillStyle = '#a1887f'; ell(ctx, f.x, f.y - 2, 13, 5); ctx.fill(); ctx.fillStyle = '#bcaaa4'; ell(ctx, f.x - 3, f.y - 4, 7, 3); ctx.fill(); } });
  } else if (k === 'lumbung') {
    rr(ctx, 240, 120, 100, 112, 3); ctx.fillStyle = '#c62828'; ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let x = 246; x < 340; x += 10) ctx.fillRect(x, 120, 2, 112);
    poly(ctx, [232, 124, 250, 86, 290, 66, 330, 86, 348, 124]); ctx.fillStyle = '#8e0000'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(232, 124); ctx.lineTo(250, 86); ctx.lineTo(290, 66); ctx.lineTo(330, 86); ctx.lineTo(348, 124); ctx.stroke();
    rr(ctx, 270, 172, 40, 60, 2); ctx.fillStyle = '#8e0000'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(270, 172, 40, 60);
    ctx.beginPath(); ctx.moveTo(270, 172); ctx.lineTo(310, 232); ctx.moveTo(310, 172); ctx.lineTo(270, 232); ctx.stroke();
    rr(ctx, 280, 128, 20, 18, 2); ctx.fillStyle = '#ffe082'; ctx.fill();
    // jerami
    [[306, 222, 20], [330, 226, 16], [282, 226, 16]].forEach(([x, y, r]) => { ctx.fillStyle = '#fbc02d'; ell(ctx, x, y, r, r * .55); ctx.fill(); ctx.strokeStyle = 'rgba(160,110,0,.5)'; ctx.lineWidth = 1; for (let k2 = -2; k2 <= 2; k2++) { ctx.beginPath(); ctx.moveTo(x - r * .8, y + k2 * 2.5); ctx.lineTo(x + r * .8, y + k2 * 2.5); ctx.stroke(); } });
  }
}
function drawPerson(t) {
  const [e, x, y] = P.person, j = G.joy > 0 ? Math.abs(Math.sin(G.joy * 10)) * 10 : Math.sin(t * 2) * 1;
  drawEmo(ctx, e, x, y - j, 30);
  if (G.thanks && phase === 'play') {
    const bx = Math.min(x, 300), by = y - 44;
    rr(ctx, bx - 44, by - 13, 88, 24, 12); ctx.fillStyle = '#fff'; ctx.fill();
    poly(ctx, [bx - 4, by + 10, bx + 6, by + 10, x, by + 20]); ctx.fill();
    ctx.fillStyle = '#d84315'; ctx.font = '900 11px Nunito, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Terima kasih!', bx, by - 1);
  }
}
// api kecil yang lucu (bukan menakutkan): punya mata dan senyum, menyipit geli saat disemprot
function drawFire(f, t) {
  if (f.hp <= 0) return;
  const k = .35 + .65 * f.hp, w = f.s * k, h = f.s * 1.5 * k * (1 + .08 * Math.sin(t * 10 + f.ph)), x = f.x + Math.sin(t * 7 + f.ph) * 1.2, y = f.y;
  const gr = ctx.createRadialGradient(x, y - h * .4, 2, x, y - h * .4, w * 1.6); gr.addColorStop(0, 'rgba(255,183,77,.45)'); gr.addColorStop(1, 'rgba(255,183,77,0)');
  ctx.fillStyle = gr; ctx.fillRect(x - w * 1.6, y - h * .4 - w * 1.6, w * 3.2, w * 3.2);
  const flame = (ww, hh, c) => { ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.bezierCurveTo(x + ww * .95, y - hh * .45, x + ww * .75, y, x, y); ctx.bezierCurveTo(x - ww * .75, y, x - ww * .95, y - hh * .45, x, y - hh); ctx.fillStyle = c; ctx.fill(); };
  flame(w, h, '#ff7043'); flame(w * .72, h * .74, '#ffa726'); flame(w * .42, h * .44, '#fff176');
  // wajah
  const ey = y - h * .4, ex = w * .2, er = Math.max(1.2, w * .1);
  if (f.hit > 0) { ctx.strokeStyle = '#5d4037'; ctx.lineWidth = Math.max(1, w * .07); ctx.beginPath(); ctx.moveTo(x - ex - er, ey + er * .4); ctx.lineTo(x - ex, ey - er * .5); ctx.lineTo(x - ex + er, ey + er * .4); ctx.moveTo(x + ex - er, ey + er * .4); ctx.lineTo(x + ex, ey - er * .5); ctx.lineTo(x + ex + er, ey + er * .4); ctx.stroke(); }
  else { ctx.fillStyle = '#fff'; ell(ctx, x - ex, ey, er, er * 1.2); ctx.fill(); ell(ctx, x + ex, ey, er, er * 1.2); ctx.fill(); ctx.fillStyle = '#4e342e'; ell(ctx, x - ex, ey + er * .2, er * .55, er * .7); ctx.fill(); ell(ctx, x + ex, ey + er * .2, er * .55, er * .7); ctx.fill(); }
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = Math.max(1, w * .06); ctx.beginPath(); ctx.arc(x, ey + er * 1.6, er * .9, .15 * Math.PI, .85 * Math.PI); ctx.stroke();
}
function drawSmoke(t) {
  for (const c of G.cells) {
    if (c.d <= 0) continue;
    const r = 11 * (.55 + .45 * c.d), ox = Math.sin(t * .9 + c.ph) * 2.5, oy = Math.cos(t * .7 + c.ph) * 2;
    ctx.globalAlpha = .62 * Math.min(1, c.d + .15); ctx.fillStyle = c.ph > 3 ? '#9e9e9e' : '#b0bec5';
    ctx.beginPath(); ctx.arc(c.x + ox, c.y + oy, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- truk, tangga, pemadam ----------
function ladderTip() {
  const p = ease(G.lad), b = { x: LAD.x + G.tx, y: LAD.y };
  let a1 = 0, l1 = 62;
  if (G.pet) { const tx = G.pet.x - 16, ty = G.pet.y + 12; a1 = Math.atan2(ty - b.y, tx - b.x); l1 = Math.hypot(tx - b.x, ty - b.y); }
  else if (STEPS.includes('ladder')) { a1 = -.5; l1 = 200; }
  const a = lerp(0, a1, p), l = lerp(62, l1, p);
  return { bx: b.x, by: b.y, x: b.x + Math.cos(a) * l, y: b.y + Math.sin(a) * l, a, l };
}
function drawTruck(t) {
  const X = G.tx;
  if (X < -200) return;
  ctx.save(); ctx.translate(X, 0);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ell(ctx, 92, 238, 70, 6); ctx.fill();
  // badan
  rr(ctx, 28, 168, 92, 56, 8); ctx.fillStyle = '#e53935'; ctx.fill();
  rr(ctx, 112, 176, 42, 48, 10); ctx.fillStyle = '#e53935'; ctx.fill();
  ctx.fillStyle = '#c62828'; ctx.fillRect(28, 212, 126, 12);
  ctx.fillStyle = '#fff'; ctx.fillRect(28, 200, 126, 5);
  // kaca kabin
  rr(ctx, 124, 182, 24, 18, 4); ctx.fillStyle = '#b3e5fc'; ctx.fill();
  if (G.ff <= 0) { ctx.fillStyle = '#ffcc80'; ell(ctx, 134, 194, 5, 5); ctx.fill(); ctx.fillStyle = '#d32f2f'; ctx.beginPath(); ctx.arc(134, 192, 6, Math.PI, 0); ctx.fill(); }
  // gulungan selang & lemari
  ctx.fillStyle = '#ef9a9a'; rr(ctx, 36, 176, 30, 20, 3); ctx.fill(); rr(ctx, 72, 176, 30, 20, 3); ctx.fill();
  ctx.fillStyle = '#ffd54f'; ell(ctx, 104, 208, 9, 9); ctx.fill(); ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2; ell(ctx, 104, 208, 5, 5); ctx.stroke();
  // lampu sirene
  const on = G.siren > 0 && Math.floor(t * 6) % 2;
  rr(ctx, 124, 170, 22, 7, 3); ctx.fillStyle = '#eceff1'; ctx.fill();
  ctx.fillStyle = G.siren > 0 ? (on ? '#ff1744' : '#ff8a80') : '#ef9a9a'; rr(ctx, 125, 171, 9, 5, 2); ctx.fill();
  ctx.fillStyle = G.siren > 0 ? (on ? '#82b1ff' : '#2979ff') : '#90caf9'; rr(ctx, 136, 171, 9, 5, 2); ctx.fill();
  if (G.siren > 0) { ctx.fillStyle = on ? 'rgba(255,23,68,.25)' : 'rgba(41,121,255,.25)'; ell(ctx, 135, 172, 26, 14); ctx.fill(); }
  // lampu depan
  ctx.fillStyle = '#fff59d'; rr(ctx, 148, 206, 6, 6, 2); ctx.fill();
  // roda
  [[56, 228], [130, 228]].forEach(([x, y]) => { ctx.fillStyle = '#263238'; ell(ctx, x, y, 12, 12); ctx.fill(); ctx.fillStyle = '#cfd8dc'; ell(ctx, x, y, 5, 5); ctx.fill(); const a = -G.road * .15; ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); ctx.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); ctx.stroke(); });
  ctx.restore();
  // dudukan tangga
  ctx.fillStyle = '#78909c'; rr(ctx, LAD.x + X - 8, LAD.y - 2, 16, 10, 3); ctx.fill();
  const L2 = ladderTip();
  ctx.save(); ctx.translate(L2.bx, L2.by); ctx.rotate(L2.a);
  ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(L2.l, -4); ctx.moveTo(0, 4); ctx.lineTo(L2.l, 4); ctx.stroke();
  ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 2; for (let s = 6; s < L2.l; s += 9) { ctx.beginPath(); ctx.moveTo(s, -4); ctx.lineTo(s, 4); ctx.stroke(); }
  ctx.restore();
}
function drawFF(t) {
  if (G.ff <= 0) return;
  const a = G.ff < 1 ? G.ff : 1, x = FF.x, y = FF.y, hop = G.ff < 1 ? Math.sin(G.ff * Math.PI) * 14 : 0;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, -hop);
  // selang dari truk ke tangan
  ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(104 + G.tx, 210); ctx.quadraticCurveTo(140, 246, x - 4, y - 18); ctx.lineTo(NZ.x - 6, NZ.y + 2); ctx.stroke();
  ctx.fillStyle = '#263238'; rr(ctx, x - 9, y - 6, 8, 6, 2); ctx.fill(); rr(ctx, x + 1, y - 6, 8, 6, 2); ctx.fill();
  ctx.fillStyle = '#37474f'; ctx.fillRect(x - 8, y - 18, 7, 13); ctx.fillRect(x + 1, y - 18, 7, 13);
  rr(ctx, x - 11, y - 36, 22, 22, 6); ctx.fillStyle = '#f9a825'; ctx.fill();
  ctx.fillStyle = '#cfd8dc'; ctx.fillRect(x - 11, y - 24, 22, 3);
  // lengan ke ujung selang
  ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 6, y - 30); ctx.lineTo(NZ.x - 6, NZ.y + 4); ctx.stroke(); ctx.lineCap = 'butt';
  // kepala & helm
  ctx.fillStyle = '#ffcc80'; ell(ctx, x, y - 44, 8, 8); ctx.fill();
  ctx.fillStyle = '#3e2723'; ell(ctx, x - 2.5, y - 44, 1.2, 1.5); ctx.fill(); ell(ctx, x + 3.5, y - 44, 1.2, 1.5); ctx.fill();
  ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + .5, y - 41.5, 3, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#d32f2f'; ctx.beginPath(); ctx.arc(x, y - 47, 9.5, Math.PI, 0); ctx.fill(); rr(ctx, x - 12, y - 48, 25, 4, 2); ctx.fill();
  ctx.fillStyle = '#ffd54f'; ell(ctx, x, y - 52, 3, 3); ctx.fill();
  // ujung selang mengarah ke sasaran
  const ang = spray.on ? Math.atan2(spray.y - NZ.y, spray.x - NZ.x) : -.25;
  ctx.save(); ctx.translate(NZ.x, NZ.y); ctx.rotate(ang); ctx.fillStyle = '#90a4ae'; rr(ctx, -6, -3, 14, 6, 2); ctx.fill(); ctx.fillStyle = '#ffd54f'; ctx.fillRect(6, -3.5, 3, 7); ctx.restore();
  ctx.restore();
}
function drawPet(t) {
  const p = G.pet; if (!p) return;
  let x = p.x, y = p.y - 10, flip = false;
  if (p.st === 'top') { y += Math.sin(t * 3) * 1.5; }
  else if (p.st === 'down') {
    const L2 = ladderTip(), f = clamp01(p.f);
    if (f < .2) { const k = ease(f / .2); x = lerp(p.x, L2.x, k); y = lerp(p.y - 10, L2.y - 10, k); }
    else if (f < .8) { const k = (f - .2) / .6; x = lerp(L2.x, L2.bx + 6, k); y = lerp(L2.y - 10, L2.by - 10, k); flip = true; }
    else { const k = ease((f - .8) / .2), [_, px] = P.person; x = lerp(L2.bx + 6, px + 22, k); y = lerp(L2.by - 10, 222, k) - Math.sin(k * Math.PI) * 30; }
  } else { x = P.person[1] + 22; y = 222 - Math.abs(Math.sin(t * 4)) * 3; }
  drawEmo(ctx, p.e, x, y, 26, 0, null, flip);
}
function drawStream(t) {
  if (!spray.on) return;
  const cx = (NZ.x + spray.x) / 2, cyy = Math.min(NZ.y, spray.y) - 30;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(129,212,250,.55)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(NZ.x + 8, NZ.y); ctx.quadraticCurveTo(cx, cyy, spray.x, spray.y); ctx.stroke();
  ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 160;
  ctx.strokeStyle = '#e1f5fe'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(NZ.x + 8, NZ.y); ctx.quadraticCurveTo(cx, cyy, spray.x, spray.y); ctx.stroke();
  ctx.setLineDash([]); ctx.lineCap = 'butt';
}
function drawSirenBtn(t) {
  if (!cur || cur.t !== 'drive' || G.drive >= 0 || phase !== 'play') return;
  const x = 180, y = 150, s = 1 + Math.sin(t * 5) * .05;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255,82,82,.25)'; ell(ctx, 0, 0, 46 + Math.sin(t * 5) * 4, 46 + Math.sin(t * 5) * 4); ctx.fill();
  ctx.fillStyle = '#b71c1c'; ell(ctx, 0, 4, 36, 36); ctx.fill();
  ctx.fillStyle = '#e53935'; ell(ctx, 0, 0, 36, 36); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ell(ctx, 0, 0, 30, 30); ctx.stroke();
  ctx.restore();
  drawEmo(ctx, '🚨', x, y - 2, 34);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 4; ctx.font = '900 14px Nunito, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeText('SIRENE', x, y + 50); ctx.fillText('SIRENE', x, y + 50);
}
function ring(x, y, r, t) { ctx.setLineDash([5, 4]); ctx.lineDashOffset = -t * 20; ctx.strokeStyle = `rgba(255,196,0,${.65 + .35 * Math.sin(t * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
function smokeMarks() {
  const left = G.cells.filter(c => c.d > 0), out = [];
  for (const c of left) { if (out.every(o => Math.hypot(o.x - c.x, o.y - c.y) > 34)) out.push(c); if (out.length >= 4) break; }
  return out;
}
function drawMarks(t) {
  if (!cur || phase !== 'play' || stepBusy) return;
  if (cur.t === 'spray' && (G.out || cur.p > 0)) for (const f of G.fires) if (f.hp > 0) ring(f.x, f.y - f.s * .6, f.s + 6, t);
  if (cur.t === 'smoke' && cur.p >= .8) for (const c of smokeMarks()) ring(c.x, c.y, 16, t);
  if (cur.t === 'home' && G.leave < 0) { ctx.fillStyle = `rgba(255,214,0,${.18 + .12 * Math.sin(t * 6)})`; ell(ctx, 92 + G.tx, 200, 80, 42); ctx.fill(); }
}
function drawRoad() {
  const x0 = -L.OX / L.S - 10, x1 = (W - L.OX) / L.S + 10, step = 34;
  ctx.fillStyle = '#eceff1';
  for (let x = x0 - ((x0 - G.road) % step + step) % step; x < x1; x += step) ctx.fillRect(x, GROUND + 21, 18, 3);
}
function drawScene(t, dt) {
  drawRoad();
  drawPlace(t);
  drawPerson(t);
  for (const f of G.fires) drawFire(f, t);
  drawSmoke(t);
  drawTruck(t);
  drawFF(t);
  drawPet(t);
  drawStream(t);
  drawMarks(t);
  drawSirenBtn(t);
  if (phase === 'play' && cur) drawHint(t);
}
function hintTarget() {
  const t = cur.t;
  if (t === 'drive') return G.drive < 0 ? { x: 180, y: 150 } : null;
  if (t === 'spray') { const f = G.fires.find(q => q.hp > 0); return f ? { x: f.x, y: f.y - f.s * .5 } : null; }
  if (t === 'smoke') { const c = smokeMarks()[0]; return c ? { x: c.x, y: c.y, swipe: true } : null; }
  if (t === 'ladder') return { x: CAB.x - 50 + G.tx, y: 192, hold: true };
  if (t === 'rescue') return G.pet && G.pet.st === 'top' ? { x: G.pet.x, y: G.pet.y - 10 } : null;
  if (t === 'home') return G.leave < 0 ? { x: CAB.x + G.tx, y: CAB.y } : null;
  return null;
}
function drawHint(t) {
  if (stepBusy || ptr.down) return;
  const now = performance.now(), wait = cur.p >= .5 || cur.wrongs ? 3500 : 5500;
  if (now - lastProgress < wait) { hintAt = 0; return; }
  const h = hintTarget(); if (!h) return;
  if (!hintAt) {
    hintAt = now; S.hint();
    if (!cur.reminded && now - lastProgress > 9000) {
      cur.reminded = true;
      const m = { drive: 'Ketuk tombol sirene merahnya.', spray: `Masih ada ${NUM[firesLeft()]} api. Semprot lagi!`, smoke: 'Usap asap yang masih ada.', ladder: 'Tekan terus truknya sampai tangganya naik.', rescue: G.pet ? `Ketuk ${G.pet.name}nya.` : '', home: 'Ketuk truknya untuk pulang.' }[cur.t];
      if (m) say(m);
    }
  }
  const k = (now - hintAt) / 1000;
  const dx = h.swipe ? Math.sin(k * 3) * 22 : 0;
  drawEmo(ctx, '👆', h.x + 6 + dx, h.y + 24 + (h.hold ? 0 : Math.abs(Math.sin(k * 4)) * 8), 42);
}

// ---------- pembaruan tiap bingkai ----------
let last = performance.now(), quietFrames = 0;
function update(dt, t) {
  if (!G) return;
  const now = performance.now();
  if (G.siren > 0) G.siren = Math.max(0, G.siren - dt);
  if (G.joy > 0) { G.joy += dt; if (G.joy > 1.4) G.joy = 0; }
  for (const f of G.fires) if (f.hit > 0) f.hit = Math.max(0, f.hit - dt);
  if (G.ff > 0 && G.ff < 1) G.ff = Math.min(1, G.ff + dt * 2.2);
  // berangkat
  if (G.drive >= 0 && G.drive < 1) {
    G.drive = Math.min(1, G.drive + dt / 2.4);
    const prev = G.tx; G.tx = lerp(-240, 0, ease(G.drive)); G.road += (G.tx - prev) * 1.6;
    if (cur && cur.t === 'drive') setP(Math.min(.95, .05 + G.drive * .9));
    if (G.drive >= 1) {
      G.tx = 0; S.loop('engine', false); S.horn(); G.ff = .001;
      const token = run; setTimeout(() => { if (token !== run || !cur || cur.t !== 'drive') return; setP(1); }, 500);
    }
  }
  // menyemprot
  const sprayStep = phase === 'play' && cur && cur.t === 'spray' && !stepBusy;
  spray.on = sprayStep && (ptr.down || now < spray.until);
  if (spray.on && ptr.down) aim(ptr.x, ptr.y);
  S.loop('spray', spray.on);
  if (spray.on) {
    if (Math.random() < dt * 40) parts.push({ k: 'drop', x: spray.x + rnd(-4, 4), y: spray.y + rnd(-4, 4), vx: rnd(-1.4, 1.4), vy: rnd(-1.6, .2), g: .12, life: rnd(16, 26), r: rnd(1.2, 2.4) });
    let changed = false;
    for (const f of G.fires) {
      if (f.hp <= 0) continue;
      if (Math.hypot(spray.x - f.x, spray.y - (f.y - f.s * .6)) < f.s * .9 + 12) {
        f.hp = Math.max(0, f.hp - dt / FIRE_T); f.hit = .25; changed = true;
        if (Math.random() < dt * 3) steamAt(f.x, f.y - f.s * 1.1, f.s * .4);
        if (f.hp <= 0) {
          G.out++; S.psst(); steamAt(f.x, f.y - f.s * .5, f.s); numPop(f.x, f.y - f.s * 1.6, G.out);
          const left = firesLeft();
          say(left ? `${NUM[G.out]}! Padam.` : `${NUM[G.out]}! Semua api padam!`);
          if (!left) G.joy = .001;
        }
      }
    }
    // selesai hanya kalau semua api benar-benar padam (100%), bukan sekadar hampir
    if (changed) setP(firesLeft() ? Math.min(.99, G.fires.reduce((a, f) => a + (1 - f.hp), 0) / G.fires.length) : 1);
  }
  // asap pelan-pelan hilang juga kalau jari ditahan di atasnya
  if (phase === 'play' && cur && cur.t === 'smoke' && ptr.down && !stepBusy) wipe(ptr.x, ptr.y, ptr.x, ptr.y, dt * 1.6);
  // tangga
  const lad = phase === 'play' && cur && cur.t === 'ladder' && ptr.down && !stepBusy;
  if (lad) { G.lad = Math.min(1, G.lad + dt / 2); setP(G.lad); }
  S.loop('crank', lad && G.lad < 1);
  // hewan menunggu di atas
  if (G.pet && G.pet.st === 'top' && phase === 'play' && cur && (cur.t === 'ladder' || cur.t === 'rescue')) {
    G.meowT -= dt; if (G.meowT <= 0) { G.meowT = rnd(3.5, 5.5); G.pet.e === '🐥' ? S.chirp() : S.meow(); }
  }
  if (G.pet && G.pet.st === 'down') {
    G.pet.f += dt / 2.6;
    if (G.pet.f >= 1) {
      G.pet.st = 'safe'; G.joy = .001; heartsAt(P.person[1] + 22, 210); G.pet.e === '🐥' ? S.chirp() : S.meow();
      say(`Hore, ${G.pet.name} selamat!`);
      if (cur && cur.t === 'rescue') setP(1);
    }
  }
  // pulang
  if (G.leave >= 0 && G.leave < 1 && phase === 'play') {
    G.lad = Math.max(0, G.lad - dt * 1.5);
    if (G.ff >= 1) { G.ff = 0; S.pop(); }
    if (G.lad <= 0) {
      if (!G.leaving) { G.leaving = true; S.loop('engine', true); G.siren = 1; }
      G.leave = Math.min(1, G.leave + dt / 1.8);
      const prev = G.tx; G.tx = lerp(0, -260, ease(G.leave)); G.road += (G.tx - prev) * 1.6;
      if (G.leave >= 1) { S.loop('engine', false); setP(1); }
    }
  }
}
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  const ts = t / 1000;
  const busy = parts.length || (G && (G.drive >= 0 && G.drive < 1)) || spray.on || ptr.down || (G && G.fires.some(f => f.hp > 0)) || (G && G.cells.length) || (G && G.pet);
  if (!busy && phase !== 'play' && !document.body.classList.contains('panel')) { if (++quietFrames % 3) return; } else quietFrames = 0;
  update(dt, ts);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (bg) ctx.drawImage(bg, 0, 0); else ctx.clearRect(0, 0, cv.width, cv.height);
  if (!G) return;
  ctx.setTransform(DPR * L.S, 0, 0, DPR * L.S, DPR * L.OX, DPR * L.OY);
  ctx.globalAlpha = 1;
  drawScene(ts, dt);
  drawParts(dt * (quietFrames ? 3 : 1));
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawConfetti();
}

// ---------- panel langkah (bawah) ----------
function stepIcon(st) {
  return { drive: ['🚨', 'Sirene'], spray: ['🔥', 'Padamkan'], smoke: ['💨', 'Asap'], ladder: ['⬆️', 'Tangga'], rescue: [G.pet ? G.pet.e : '🐱', 'Tolong'], home: ['🚒', 'Pulang'] }[st];
}
function renderTray() {
  const el = $('steps'); el.innerHTML = ''; el.classList.toggle('n6', STEPS.length >= 6);
  STEPS.forEach((st, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'step';
    const done = i < si || phase === 'done', isCur = i === si && phase === 'play';
    if (isCur) b.classList.add('cur'); if (done) b.classList.add('done');
    const [icon, label] = stepIcon(st);
    b.innerHTML = `<span class="ring"><i>${icon}</i>${st === 'spray' ? `<em>${G.fires.length}</em>` : ''}</span><b>${label}</b>`; b.title = label;
    b.addEventListener('click', () => {
      S.initAudio(); if (phase !== 'play') return;
      if (i === si) { const [, , s] = stepPrompt(st); say(st === 'spray' ? `Masih ada ${NUM[firesLeft()]} api. Semprot!` : s); refreshTip(); }
      else if (i < si) { S.click(); toast('Sudah beres ' + icon, 900); }
      else { S.wrong(); const [ci] = stepIcon(STEPS[si]); toast(`Nanti dulu ya ${ci}`, 1400); say('Nanti dulu, yang ini dulu ya'); }
    });
    el.appendChild(b);
  });
  updateRing();
}
function updateRing() { const b = $('steps').querySelector('.step.cur'); if (b && cur) b.style.setProperty('--p', Math.round(Math.min(1, cur.p / DONE_AT) * 100)); }

// ---------- pilih misi ----------
function updateCounter() { $('cntDone').textContent = MISSIONS.filter(r => D.done[r.id]).length; $('cntAll').textContent = MISSIONS.length; }
function missionPics(m) {
  if (m.random) return '❓❓❓';
  const P2 = PLACES[m.place], out = [];
  if (m.fires.length) out.push('🔥×' + m.fires.length);
  if (m.steps.includes('smoke')) out.push('💨');
  if (P2.rescue && m.steps.includes('rescue')) out.push(P2.rescue.e);
  return out.join(' ');
}
function renderPick() {
  const grid = $('pickGrid'); grid.innerHTML = '';
  ALL.forEach(m => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vc' + (M === m ? ' on' : '');
    const n = D.done[m.id] || 0;
    const sub = n ? '⭐ ' + n + 'x berhasil' : m.random ? 'beda tiap main' : m.steps.length + ' langkah';
    b.innerHTML = `<span class="vt"><span class="vi">${m.icon}</span><span class="vp">${missionPics(m)}</span></span><b>${m.name}</b><small>${sub}</small>`;
    b.addEventListener('click', () => { S.initAudio(); S.click(); if (M === m && phase === 'play' && !m.random && si === 0 && G.drive < 0) { say(m.name); if (!isWide()) setPanel(false); return; } prepare(m); if (!isWide()) setPanel(false); });
    grid.appendChild(b);
  });
  $('pickDone').textContent = `${MISSIONS.filter(r => D.done[r.id]).length}/${MISSIONS.length}`;
}
function setPanel(open) { document.body.classList.toggle('panel', open); resize(); }
function openPick() { renderPick(); setPanel(true); $('pickSec').scrollIntoView({ block: 'start' }); }
function showOv(id) { $(id).hidden = false; S.stopLoops(); ptr.down = false; spray.on = false; spray.until = 0; }
function hideOv(id) { $(id).hidden = true; }
function anyOv() { return !$('done').hidden || !started; }
$('btnPanel').addEventListener('click', () => { S.initAudio(); S.click(); setPanel(!document.body.classList.contains('panel')); });
$('closePanel').addEventListener('click', () => setPanel(false));
$('btnAgain').addEventListener('click', () => { S.click(); prepare(M); if (!isWide()) setPanel(false); });
$('btnPhoto').addEventListener('click', () => { const a = document.createElement('a'); a.download = 'pemadam-cilik.png'; a.href = cv.toDataURL('image/png'); a.click(); toast('Foto tersimpan 📸'); });
$('optSpeak').checked = D.speak !== false;
$('optSpeak').addEventListener('change', (e) => { D.speak = e.target.checked; store.save(); if (!D.speak && window.speechSynthesis) speechSynthesis.cancel(); });
$('doneNext').addEventListener('click', () => { S.click(); prepare(nextMission()); });
$('doneAgain').addEventListener('click', () => { S.click(); prepare(M); });
$('donePick').addEventListener('click', () => { hideOv('done'); openPick(); });
$('btnSiren').addEventListener('click', () => { S.initAudio(); S.siren(2); if (G) G.siren = Math.max(G.siren, 1.7); });

// ---------- tombol atas ----------
const muteUi = () => { $('btnMute').querySelector('.e').textContent = S.audio.muted ? '🔇' : '🔊'; $('btnMute').classList.toggle('off', S.audio.muted); };
S.setMuted(!!D.muted); muteUi();
$('btnMute').addEventListener('click', () => { S.initAudio(); S.setMuted(!S.audio.muted); D.muted = S.audio.muted; store.save(); muteUi(); toast(S.audio.muted ? '🔇 Suara mati' : '🔊 Suara nyala', 1200); });

// ---------- mulai ----------
$('btnStart').addEventListener('click', () => { S.initAudio(); started = true; $('start').classList.add('hide'); prepare(M); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (document.body.classList.contains('panel')) setPanel(false); }
  else if ('gG'.includes(e.key) && e.key.length === 1) { if (started) $('btnPanel').click(); }
  else if (e.key === 'm' || e.key === 'M') $('btnMute').click();
  else if (e.key === 's' || e.key === 'S') $('btnSiren').click();
  else if ((e.key === 'Enter' || e.key === ' ') && !started) $('btnStart').click();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { ptr.down = false; spray.until = 0; S.stopLoops(); } });

// ---------- awal ----------
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
W = innerWidth; H = innerHeight;
if (isWide()) document.body.classList.add('panel');
M = MMAP[D.cur] || MISSIONS[0];
{ const sp = D.speak; D.speak = false; prepare(M, { silent: true }); D.speak = sp; $('tip').classList.remove('show'); }
resize(); updateCounter(); renderPick();
$('loading').classList.add('hide');
requestAnimationFrame((t) => { last = t; frame(t); });

window.__game = { get M() { return M; }, get G() { return G; }, get cur() { return cur; }, get si() { return si; }, get phase() { return phase; }, get stepBusy() { return stepBusy; }, get STEPS() { return STEPS; }, get spray() { return spray; }, MISSIONS, ALL, prepare, D, L, toWorld, NZ, ladderTip, nextMission, view(s, ox, oy) { L.S = s; L.OX = ox; L.OY = oy; bg = renderBg(); } };
})();
