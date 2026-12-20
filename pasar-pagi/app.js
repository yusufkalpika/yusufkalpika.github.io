(function(){'use strict';
// Lapak dan daftar belanja. Barang memakai emoji lama (Unicode <= 11) supaya tampil di HP lama juga.
// Tiap barang: [emoji, nama, warna (boleh null), nama pendek untuk panel langkah]
const STALLS = {
  sayur: {
    name: 'Lapak Sayur', word: 'sayur', sign: 'SAYUR', seller: '🧕', who: 'Bu Sayur',
    awning: ['#43a047', '#f1f8e9'], cloth: '#dcedc8',
    items: { wortel: ['🥕', 'wortel', 'oranye'], tomat: ['🍅', 'tomat', 'merah'], terong: ['🍆', 'terong', 'ungu'], brokoli: ['🥦', 'brokoli', 'hijau'], jagung: ['🌽', 'jagung', 'kuning'], kentang: ['🥔', 'kentang', 'cokelat'] },
  },
  buah: {
    name: 'Lapak Buah', word: 'buah', sign: 'BUAH', seller: '👨', who: 'Pak Buah',
    awning: ['#fb8c00', '#fff8e1'], cloth: '#ffe0b2',
    items: { pisang: ['🍌', 'pisang', 'kuning'], apel: ['🍎', 'apel', 'merah'], jeruk: ['🍊', 'jeruk', 'oranye'], semangka: ['🍉', 'semangka', 'hijau'], anggur: ['🍇', 'anggur', 'ungu'], pir: ['🍐', 'pir', 'hijau muda'] },
  },
  ikan: {
    name: 'Lapak Ikan', word: 'ikan', sign: 'IKAN', seller: '👴', who: 'Kakek Ikan',
    awning: ['#1e88e5', '#e3f2fd'], cloth: '#b3e5fc',
    items: { ikan: ['🐟', 'ikan', 'biru'], udang: ['🦐', 'udang', 'oranye'], cumi: ['🦑', 'cumi', null], kepiting: ['🦀', 'kepiting', 'merah'], telur: ['🥚', 'telur', 'putih'], kerang: ['🐚', 'kerang', null] },
  },
  kue: {
    name: 'Lapak Kue', word: 'kue', sign: 'KUE', seller: '👵', who: 'Nenek Kue',
    awning: ['#ec407a', '#fce4ec'], cloth: '#f8bbd0',
    items: { donat: ['🍩', 'donat', null], roti: ['🍞', 'roti', null], kue: ['🍰', 'kue', null], biskuit: ['🍪', 'biskuit', null], puding: ['🍮', 'puding', 'kuning'], permen: ['🍭', 'permen', 'warna-warni'] },
  },
  bunga: {
    name: 'Lapak Bunga', word: 'bunga', sign: 'BUNGA', seller: '👩', who: 'Kakak Bunga',
    awning: ['#8e24aa', '#f3e5f5'], cloth: '#e1bee7',
    items: { mawar: ['🌹', 'bunga mawar', 'merah', 'mawar'], matahari: ['🌻', 'bunga matahari', 'kuning', 'matahari'], tulip: ['🌷', 'bunga tulip', 'merah muda', 'tulip'], sepatu: ['🌺', 'kembang sepatu', null, 'kembang'], kaktus: ['🌵', 'kaktus', 'hijau'], pohon: ['🌳', 'pohon kecil', null, 'pohon'] },
  },
};
// daftar belanja: [lapak, barang, jumlah]
const LISTS = [
  { id: 'sup', name: 'Bahan Sup', icon: '🍲', say: 'bahan sup', items: [['sayur', 'wortel', 2], ['sayur', 'kentang', 2], ['sayur', 'tomat', 1]] },
  { id: 'buah', name: 'Buah Segar', icon: '🍉', say: 'buah segar', items: [['buah', 'pisang', 3], ['buah', 'jeruk', 2], ['buah', 'semangka', 1]] },
  { id: 'lauk', name: 'Lauk Laut', icon: '🐟', say: 'lauk dari laut', items: [['ikan', 'ikan', 2], ['ikan', 'udang', 3], ['ikan', 'kepiting', 1]] },
  { id: 'kue', name: 'Kue Pasar', icon: '🍩', say: 'kue untuk sarapan', items: [['kue', 'donat', 3], ['kue', 'roti', 1], ['kue', 'puding', 2]] },
  { id: 'bunga', name: 'Bunga Nenek', icon: '💐', say: 'bunga untuk nenek', items: [['bunga', 'mawar', 3], ['bunga', 'matahari', 2], ['bunga', 'tulip', 1]] },
  { id: 'besar', name: 'Belanja Besar', icon: '🧺', say: 'belanja besar', items: [['sayur', 'wortel', 1], ['buah', 'apel', 2], ['ikan', 'telur', 3], ['kue', 'donat', 1]] },
];
const RANDOM_LIST = { id: 'acak', name: 'Daftar Acak', icon: '🎲', say: 'daftar acak', random: true, items: [] };
const NUM = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima'];
function itemInfo(stall, id) { const a = STALLS[stall].items[id]; return { stall, id, e: a[0], name: a[1], color: a[2], short: a[3] || a[1] }; }
function randomItems() {
  const ks = Object.keys(STALLS).sort(() => Math.random() - .5).slice(0, 3);
  return ks.map(s => { const ids = Object.keys(STALLS[s].items); return [s, ids[Math.floor(Math.random() * ids.length)], 1 + Math.floor(Math.random() * 3)]; });
}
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
    coin() { [1760, 2349].forEach((f, i) => osc({ type: 'triangle', t: i * .06, f: [f, f], dur: .25, vol: .1, a: .003 })); noise({ dur: .05, vol: .06, f: 7000, q: 2, a: .002 }); },
    kring() { for (let k = 0; k < 2; k++) [2200, 2640].forEach((f, i) => osc({ type: 'square', t: k * .22 + i * .03, f: [f, f], dur: .16, vol: .045, a: .002, lp: 5000 })); },
    pick() { const f = 520 + Math.random() * 180; osc({ f: [f, f * 1.9], dur: .1, vol: .12, a: .004 }); },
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
// Pasar Pagi — logika permainan (kanvas 2D, ringan di HP).
const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const GAME = 'pasar-pagi';
const KEY = GAME + ':data'; // ikut tersimpan ke akun lewat /rm/rm-save.js
const store = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
  if (typeof d !== 'object' || Array.isArray(d)) d = {};
  d.shopped = d.shopped && typeof d.shopped === 'object' ? d.shopped : {};
  return { d, save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } } };
})();
const D = store.d;
const ALL = LISTS.concat([RANDOM_LIST]);
const LMAP = {}; ALL.forEach(r => { LMAP[r.id] = r; });

let toastT = 0;
function toast(t, ms = 1600) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms); }
let tipBase = { e: '', t: '' };
function tip(emoji, text) { tipBase = { e: emoji, t: text }; refreshTip(); }
function refreshTip() {
  $('tipEmoji').textContent = tipBase.e;
  $('tipText').textContent = tipBase.t;
  const left = remaining(), b = $('tipLeft');
  if (left) { b.textContent = left; b.hidden = false; } else b.hidden = true;
  $('tip').classList.add('show');
}
let started = false;
const say = (t) => { if (D.speak !== false) S.speak(t); };

const DONE_AT = .995;      // langkah selesai hanya saat 100% tuntas (semua barang diambil dan semua koin dibayar)
const PRAISE = ['Pintar!', 'Hebat!', 'Bagus!', 'Keren!', 'Mantap!'];
const WW = 360, WH = 300;  // ukuran dunia (unit)
const TRAYS = [[110, 136], [180, 136], [250, 136], [110, 176], [180, 176], [250, 176]];
const BASKET = { x: 78, y: 262 }, WALLET = { x: 282, y: 268 }, PLATE = { x: 180, y: 268 }, SELLER = { x: 180, y: 74 };
const GROUND = 220;

const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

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
  const vw = H > W * 1.2 ? 300 : WW; // layar tegak: tepi kiri-kanan dunia dipotong supaya lapak lebih besar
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

// langit pagi, matahari, deretan lapak jauh, jalan pasar
function renderBg() {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const S = L.S, cy = L.OY + GROUND * S, sx = (x) => L.OX + x * S, sy = (y) => L.OY + y * S;
  let gr = g.createLinearGradient(0, 0, 0, cy); gr.addColorStop(0, '#9fdcff'); gr.addColorStop(.7, '#fff1d2'); gr.addColorStop(1, '#ffe2b0');
  g.fillStyle = gr; g.fillRect(0, 0, W, cy);
  // matahari pagi
  const sunX = Math.min(W - 40, sx(330)), sunY = Math.max(40, sy(10));
  gr = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, 70 * S); gr.addColorStop(0, 'rgba(255,236,150,.95)'); gr.addColorStop(1, 'rgba(255,236,150,0)');
  g.fillStyle = gr; g.fillRect(sunX - 80 * S, sunY - 80 * S, 160 * S, 160 * S);
  g.fillStyle = '#ffd54f'; ell(g, sunX, sunY, 18 * S, 18 * S); g.fill();
  // awan
  g.fillStyle = 'rgba(255,255,255,.85)';
  [[40, 18, 1], [250, 30, .8]].forEach(([x, y, k]) => { [[0, 0, 16], [14, -6, 13], [28, 0, 14], [14, 4, 14]].forEach(([dx, dy, r]) => { ell(g, sx(x + dx * k), sy(y + dy * k), r * k * S, r * k * .8 * S); g.fill(); }); });
  // deretan lapak jauh (atap segitiga warna-warni)
  const roofs = ['#ef9a9a', '#a5d6a7', '#90caf9', '#ffcc80', '#ce93d8', '#fff59d'];
  const rw = Math.max(44, 64 * S), base = cy - 58 * S;
  let i = 0;
  for (let x = (L.OX % rw) - rw; x < W + rw; x += rw, i++) {
    g.fillStyle = '#f5e6c8'; g.fillRect(x + 4, base, rw - 8, cy - base);
    g.fillStyle = roofs[(i % roofs.length + roofs.length) % roofs.length];
    g.beginPath(); g.moveTo(x - 2, base + 2); g.lineTo(x + rw / 2, base - 22 * S); g.lineTo(x + rw + 2, base + 2); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,80,40,.25)'; g.fillRect(x + rw / 2 - 8 * S, base + 16 * S, 16 * S, cy - base - 16 * S);
  }
  // jalan pasar
  gr = g.createLinearGradient(0, cy, 0, H); gr.addColorStop(0, '#e7c992'); gr.addColorStop(1, '#d3ad6e');
  g.fillStyle = gr; g.fillRect(0, cy, W, H - cy);
  g.fillStyle = 'rgba(140,100,50,.18)';
  const st = Math.max(26, 40 * S);
  for (let row = 0, y = cy + 12 * S; y < H; y += st * .55, row++) for (let x = (row % 2 ? st / 2 : 0) + (L.OX % st) - st; x < W; x += st) { rr(g, x + 3, y, st - 6, st * .38, 6); g.fill(); }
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
function drawEmo(g, ch, x, y, size, rot, alpha) {
  if (alpha === 0) return;
  const c = emo(ch, size), s = size * 1.3;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (alpha != null) g.globalAlpha *= alpha;
  g.drawImage(c, -s / 2, -s / 2, s, s); g.restore();
}

// ---------- gambar lapak ----------
function drawStall(key, order, t, joy, shake) {
  const st = STALLS[key], [c1, c2] = st.awning;
  // tiang dan dinding belakang
  ctx.fillStyle = '#8d6e63'; ctx.fillRect(34, 22, 8, GROUND - 22); ctx.fillRect(318, 22, 8, GROUND - 22);
  ctx.fillStyle = c2; ctx.fillRect(42, 36, 276, 70);
  ctx.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 52; x < 318; x += 22) ctx.fillRect(x, 36, 2, 70);
  // penjual
  const jb = joy > 0 ? Math.abs(Math.sin(joy * 14)) * 8 * Math.min(1, joy) : Math.sin(t * 2) * 1.5;
  drawEmo(ctx, st.seller, SELLER.x, SELLER.y - jb, 62);
  // atap kain bergaris
  for (let k = 0, x = 26; x < 334; x += 28, k++) { ctx.fillStyle = k % 2 ? c2 : c1; ctx.fillRect(x, 8, 28, 26); ctx.beginPath(); ctx.arc(x + 14, 34, 14, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(26, 8, 308, 3);
  // papan nama
  rr(ctx, 128, 40, 104, 22, 8); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.strokeStyle = c1; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = c1; ctx.font = '900 14px Nunito, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(st.sign, 180, 51.5);
  // meja: taplak (atas) dan papan kayu (depan)
  rr(ctx, 34, 102, 292, 94, 10); ctx.fillStyle = st.cloth; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 110; y < 192; y += 16) for (let x = 42 + ((y / 16) % 2) * 16; x < 320; x += 32) ctx.fillRect(x, y, 16, 8);
  ctx.fillStyle = '#b07a45'; ctx.fillRect(38, 192, 284, GROUND - 192);
  ctx.fillStyle = 'rgba(80,40,10,.25)'; for (let x = 38; x < 322; x += 47) ctx.fillRect(x, 192, 2, GROUND - 192);
  ctx.fillStyle = '#c98f55'; ctx.fillRect(38, 192, 284, 3);
  // tampah berisi barang
  order.forEach((id, k) => {
    const [x0, y] = TRAYS[k], x = x0 + (shake && shake[k] ? Math.sin(t * 50) * 5 * shake[k] : 0);
    const it = st.items[id];
    ctx.fillStyle = 'rgba(80,50,20,.18)'; ell(ctx, x, y + 8, 33, 8); ctx.fill();
    ctx.fillStyle = '#c69a5c'; ell(ctx, x, y + 3, 33, 12); ctx.fill();
    ctx.fillStyle = '#e2c189'; ell(ctx, x, y + 2, 28, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(140,95,40,.45)'; ctx.lineWidth = 1; ell(ctx, x, y + 2, 21, 6.5); ctx.stroke(); ell(ctx, x, y + 2, 13, 4); ctx.stroke();
    drawEmo(ctx, it[0], x - 12, y - 5, 24, -.2);
    drawEmo(ctx, it[0], x + 12, y - 5, 24, .2);
    drawEmo(ctx, it[0], x, y - 12, 28);
  });
}
function bagPos(k) { const r = Math.floor(k / 4) % 3, c = k % 4; return { x: BASKET.x + (c - 1.5) * 15 + (r % 2) * 6, y: BASKET.y - 19 - r * 8 }; }
function drawBasket(x, y, s, t, glow) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-BASKET.x, -BASKET.y);
  const bx = BASKET.x, by = BASKET.y;
  if (glow) { ctx.fillStyle = `rgba(255,214,0,${.25 + .15 * Math.sin(t * 6)})`; ell(ctx, bx, by, 64, 46); ctx.fill(); }
  ctx.fillStyle = 'rgba(80,50,20,.2)'; ell(ctx, bx, by + 26, 38, 6); ctx.fill();
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx - 34, by - 12); ctx.bezierCurveTo(bx - 30, by - 58, bx + 30, by - 58, bx + 34, by - 12); ctx.stroke();
  ctx.fillStyle = '#9a6331'; ell(ctx, bx, by - 13, 42, 9); ctx.fill();
  G.bag.forEach((e, k) => { const p = bagPos(k); drawEmo(ctx, e, p.x, p.y + (k >= 12 ? -4 : 0), 22, (k % 3 - 1) * .25); });
  ctx.beginPath(); ctx.moveTo(bx - 42, by - 13); ctx.lineTo(bx + 42, by - 13); ctx.lineTo(bx + 32, by + 24); ctx.quadraticCurveTo(bx, by + 30, bx - 32, by + 24); ctx.closePath();
  ctx.fillStyle = '#d29b5b'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(120,70,25,.45)'; ctx.lineWidth = 2;
  for (let yy = by - 6; yy < by + 30; yy += 7) { ctx.beginPath(); ctx.moveTo(bx - 44, yy); ctx.lineTo(bx + 44, yy); ctx.stroke(); }
  for (let xx = bx - 42; xx < bx + 44; xx += 9) { ctx.beginPath(); ctx.moveTo(xx, by - 13); ctx.lineTo(xx + (xx - bx) * -.2, by + 30); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(bx, by - 13, 42, 9, 0, 0, Math.PI); ctx.stroke();
  ctx.restore();
}
function drawCoin(x, y, r = 12) {
  ctx.fillStyle = '#f9a825'; ell(ctx, x, y + 1.5, r, r); ctx.fill();
  ctx.fillStyle = '#ffca28'; ell(ctx, x, y, r, r); ctx.fill();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1.6; ell(ctx, x, y, r * .66, r * .66); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ell(ctx, x - r * .35, y - r * .35, r * .18, r * .18); ctx.fill();
}
function drawWallet(open) {
  const x = WALLET.x, y = WALLET.y;
  ctx.fillStyle = 'rgba(80,50,20,.2)'; ell(ctx, x, y + 20, 32, 5); ctx.fill();
  rr(ctx, x - 30, y - 14, 60, 34, 9); ctx.fillStyle = '#6d4c41'; ctx.fill();
  ctx.strokeStyle = '#a1887f'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); rr(ctx, x - 26, y - 10, 52, 26, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#5d4037';
  if (open) { ctx.beginPath(); ctx.moveTo(x - 30, y - 12); ctx.lineTo(x + 30, y - 12); ctx.lineTo(x + 22, y - 30); ctx.lineTo(x - 22, y - 30); ctx.closePath(); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(x - 30, y - 12); ctx.lineTo(x + 30, y - 12); ctx.lineTo(x, y + 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffca28'; ell(ctx, x, y + 2, 4, 4); ctx.fill(); }
}
function drawPlate() {
  ctx.fillStyle = 'rgba(80,50,20,.18)'; ell(ctx, PLATE.x, PLATE.y + 6, 34, 7); ctx.fill();
  ctx.fillStyle = '#cfd8dc'; ell(ctx, PLATE.x, PLATE.y, 34, 11); ctx.fill();
  ctx.fillStyle = '#f5f7f8'; ell(ctx, PLATE.x, PLATE.y - 1, 27, 8); ctx.fill();
  for (let k = 0; k < G.plate; k++) {
    const x = PLATE.x + (k % 3 - 1) * 13, y = PLATE.y - 3 - Math.floor(k / 3) * 5;
    ctx.fillStyle = '#f9a825'; ell(ctx, x, y + 1.5, 10, 4.5); ctx.fill(); ctx.fillStyle = '#ffca28'; ell(ctx, x, y, 10, 4.5); ctx.fill();
  }
}

// ---------- keadaan permainan ----------
let R = null, STEPS = [], G = null, cur = null, si = 0, run = 0, stepBusy = false, phase = 'idle';
let lastProgress = 0, hintAt = 0, drag = null, parts = [], flies = [];
function newG() { return { stall: null, order: [], prev: null, prevOrder: [], slide: 1, bag: [], plate: 0, joy: 0, shake: [0, 0, 0, 0, 0, 0], home: -1 }; }
function buildSteps(rec) {
  const out = rec.items.map(([s, id, n]) => ({ t: 'buy', it: itemInfo(s, id), n }));
  out.push({ t: 'home' });
  return out;
}
const stepDef = () => STEPS[si];
function prepare(rec, opts = {}) {
  run++; S.stopLoops(); if (window.speechSynthesis && opts.silent) speechSynthesis.cancel();
  parts = parts.filter(p => p.scr); flies = []; drag = null; stepBusy = false; ptr.down = false; ptr.id = null; ptr.inside = false;
  R = rec; if (rec.random) rec.items = randomItems();
  STEPS = buildSteps(rec); G = newG(); phase = 'play'; D.cur = rec.id; store.save();
  G.stall = STEPS[0].it.stall; G.order = shuffle(Object.keys(STALLS[G.stall].items));
  hideOv('done'); renderTray(); setStep(0, !opts.silent); renderPick(); updateCounter();
}
function setStep(i, intro) {
  si = i; const st = stepDef(); stepBusy = false; drag = null; hintAt = 0; G.plate = 0; G.joy = 0;
  lastProgress = performance.now();
  const pre = intro ? `Ayo belanja ${R.say}! ` : '';
  if (st.t === 'home') {
    cur = { t: 'home', p: 0, reminded: false, wrongs: 0 }; G.home = -1;
    renderTray(); tip('🏠', 'Ketuk keranjang untuk pulang');
    say('Belanjaannya sudah lengkap! Ketuk keranjangnya, ayo pulang!');
    return;
  }
  const it = st.it, n = st.n;
  cur = { t: 'buy', it, n, picked: 0, paid: 0, phase: 'pick', p: 0, coins: [], reminded: false, wrongs: 0 };
  const prompt = `Ambil ${NUM[n]} ${it.name}${it.color ? ' warna ' + it.color : ''}!`;
  if (G.stall !== it.stall) {
    G.prev = G.stall; G.prevOrder = G.order; G.stall = it.stall; G.order = shuffle(Object.keys(STALLS[it.stall].items));
    G.slide = 0; stepBusy = true; S.kring();
    say(pre + `Ayo ke lapak ${STALLS[it.stall].word}. ` + prompt);
  } else say(pre + prompt);
  renderTray(); updateRing();
  tip(it.e, `Ambil ${n} ${it.name}`);
}
function setP(v) {
  v = Math.max(0, Math.min(1, v));
  if (v > cur.p + 1e-4) { lastProgress = performance.now(); hintAt = 0; }
  cur.p = v; updateRing(); refreshTip();
  if (v >= DONE_AT && !stepBusy) finishStep();
}
function remaining() {
  if (!cur || phase !== 'play' || cur.t !== 'buy') return '';
  if (cur.phase === 'pick') { const n = cur.n - cur.picked; return cur.picked && n > 0 ? `tinggal ${n}` : ''; }
  if (cur.phase === 'pay') { const n = cur.n - cur.paid; return cur.paid && n > 0 ? `tinggal ${n} koin` : ''; }
  return '';
}
function startPay() {
  cur.phase = 'pay'; lastProgress = performance.now(); hintAt = 0;
  for (let k = 0; k < cur.n; k++) { const x = WALLET.x + (k - (cur.n - 1) / 2) * 27, y = WALLET.y - 38; cur.coins.push({ x, y, hx: x, hy: y, st: 'wait' }); }
  S.click(); tip('💰', `Bayar ${cur.n} koin`);
  say(`Terima kasih! Sekarang bayar ${NUM[cur.n]} koin ya.`);
}
function finishStep() {
  stepBusy = true;
  if (cur.t === 'home') { finishList(); return; }
  G.joy = .001;
  S.stepDone(); toast(PRAISE[Math.floor(Math.random() * PRAISE.length)] + ' ' + cur.it.e, 1100);
  burstAt(SELLER.x, SELLER.y + 10, 14);
  const token = run, i = si;
  setTimeout(() => { if (token !== run || i !== si) return; setStep(i + 1); }, 1300);
}
function finishList() {
  phase = 'done'; S.stopLoops();
  const id = R.id; D.shopped[id] = (D.shopped[id] || 0) + 1; D.total = (D.total || 0) + 1; store.save();
  updateCounter(); renderPick(); renderTray();
  S.kring(); setTimeout(() => S.fanfare(), 400); confetti();
  const n = G.bag.length;
  say(`Hore! Belanjaannya lengkap! Ada ${n <= 5 ? NUM[n] : n} barang di keranjang.`);
  $('tip').classList.remove('show');
  const token = run;
  setTimeout(() => {
    if (token !== run) return;
    const doneN = LISTS.filter(r => D.shopped[r.id]).length, all = doneN === LISTS.length;
    $('doneBig').textContent = R.icon; $('doneTitle').textContent = 'Belanjaan lengkap!';
    $('doneBag').textContent = G.bag.join(' ');
    $('doneText').textContent = `Kamu membeli ${n} barang dan membayar ${n} koin. ` + (all ? `Semua ${LISTS.length} daftar belanja sudah selesai!` : `Sudah ${doneN} dari ${LISTS.length} daftar belanja.`);
    if (all && !D.allShown) { D.allShown = true; store.save(); $('doneBig').textContent = '🏆'; }
    showOv('done');
  }, 1600);
}
function nextList() {
  const i = LISTS.indexOf(R);
  for (let k = 1; k <= LISTS.length; k++) { const r = LISTS[(i + k + LISTS.length) % LISTS.length]; if (!D.shopped[r.id]) return r; }
  return i < 0 ? LISTS[0] : LISTS[(i + 1) % LISTS.length];
}

// ---------- partikel ----------
const COLS = ['#ff5b5b', '#ffa23a', '#ffe14d', '#5fd36a', '#4aa8ff', '#b77bff', '#ff6fa8'];
function burstAt(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(1.2, 3); parts.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .08, life: rnd(30, 50), c: COLS[i % COLS.length], r: rnd(2.5, 4.5) }); } }
function sparkle(x, y) { for (let i = 0; i < 6; i++) { const a = Math.random() * TAU, v = rnd(.6, 1.8); parts.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .6, g: .04, life: rnd(18, 28), c: '#ffe14d', r: rnd(1.5, 2.8) }); } }
function confetti() { for (let i = 0; i < 140; i++) parts.push({ k: 'conf', scr: true, x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, g: .04, life: 260, c: COLS[i % COLS.length], r: 4 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 }); }
function drawParts(dt) {
  const k = dt * 60;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.vy += p.g * k; p.x += p.vx * k; p.y += p.vy * k; p.life -= k;
    if (p.life <= 0 || (p.scr && p.y > H + 20)) { parts.splice(i, 1); continue; }
    if (p.scr) continue;
    const a = Math.min(1, p.life / 20);
    if (p.k === 'star') { ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    else if (p.k === 'emo') { ctx.globalAlpha = 1; drawEmo(ctx, p.e, p.x, p.y, p.r, 0, a); }
    else if (p.k === 'num') { ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#e65100'; ctx.lineWidth = 4; ctx.font = '900 26px Nunito, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeText(p.t, p.x, p.y); ctx.fillText(p.t, p.x, p.y); }
  }
  ctx.globalAlpha = 1;
}
function drawConfetti() {
  for (const p of parts) { if (!p.scr) continue; p.rot += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }
}
function numPop(x, y, n) { parts.push({ k: 'num', t: String(n), x, y, vx: 0, vy: -.7, g: 0, life: 40 }); }

// ---------- masukan: sentuhan & mouse (pointer events) ----------
const ptr = { x: -999, y: -999, down: false, id: null, inside: false, type: 'mouse', lx: 0, ly: 0, moved: 0 };
function setPtr(e) { const w = toWorld(e.clientX, e.clientY); ptr.x = w.x; ptr.y = w.y; ptr.type = e.pointerType || 'mouse'; }
cv.addEventListener('pointerdown', (e) => {
  if (anyOv() || phase !== 'play') return;
  if (ptr.down && e.pointerId !== ptr.id) return; // abaikan jari kedua
  e.preventDefault(); S.initAudio();
  setPtr(e); ptr.down = true; ptr.id = e.pointerId; ptr.inside = true; ptr.lx = ptr.x; ptr.ly = ptr.y; ptr.moved = 0;
  try { cv.setPointerCapture(e.pointerId); } catch (err) { }
  if (!isWide() && document.body.classList.contains('panel')) setPanel(false);
  onDown();
});
cv.addEventListener('pointermove', (e) => {
  if (ptr.down && e.pointerId !== ptr.id) return;
  setPtr(e); ptr.inside = true;
  if (ptr.down && phase === 'play') { ptr.moved += Math.hypot(ptr.x - ptr.lx, ptr.y - ptr.ly); if (drag) { drag.x = ptr.x + drag.ox; drag.y = ptr.y + drag.oy; } }
  ptr.lx = ptr.x; ptr.ly = ptr.y;
});
function up(e) { if (e.pointerId !== ptr.id) return; ptr.down = false; ptr.id = null; if (phase === 'play') onUp(); if (e.pointerType !== 'mouse') ptr.inside = false; }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', () => { if (!ptr.down) ptr.inside = false; });

function trayAt(x, y) { for (let k = 0; k < 6; k++) { const [tx, ty] = TRAYS[k], u = (x - tx) / 36, v = (y - (ty - 6)) / 24; if (u * u + v * v <= 1) return k; } return -1; }
function inflight(kind) { return flies.filter(f => f.kind === kind).length; }
function onDown() {
  if (!cur || stepBusy) return;
  const x = ptr.x, y = ptr.y;
  if (cur.t === 'home') {
    if (G.home < 0 && (Math.hypot(x - BASKET.x, y - BASKET.y + 10) < 70 || y > 150)) { G.home = 0; S.whoosh(); setP(.5); }
    else if (G.home < 0) { S.wrong(); cur.wrongs++; lastProgress -= 4000; }
    return;
  }
  if (Math.hypot(x - SELLER.x, y - SELLER.y) < 28 && y < 100) { G.joy = .001; S.pick(); say(`Selamat pagi! Aku ${STALLS[G.stall].who}.`); return; }
  if (cur.phase === 'pick') {
    const k = trayAt(x, y); if (k < 0) return;
    const id = G.order[k];
    if (id === cur.it.id) {
      if (cur.picked >= cur.n) { toast(`Sudah cukup ${cur.n} ${cur.it.e}`, 1200); return; }
      const [tx, ty] = TRAYS[k];
      drag = { kind: 'item', e: cur.it.e, x: tx, y: ty - 10, ox: tx - x, oy: ty - 10 - y, hx: tx, hy: ty - 10, st: 'drag' };
      S.click();
    } else wrongTray(k, id);
  } else if (cur.phase === 'pay') {
    let best = null, bd = 24;
    for (const c of cur.coins) { if (c.st !== 'wait') continue; const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = c; } }
    if (best) { best.st = 'drag'; drag = { kind: 'coin', c: best, x: best.x, y: best.y, ox: best.x - x, oy: best.y - y, hx: best.hx, hy: best.hy, st: 'drag' }; S.click(); }
    else if (trayAt(x, y) >= 0) { toast('Bayar dulu ya 💰', 1200); say('Bayar dulu ya, ketuk koinnya.'); cur.wrongs++; lastProgress -= 4000; }
  }
}
function wrongTray(k, id) {
  G.shake[k] = 1; S.wrong(); cur.wrongs++;
  const w = itemInfo(G.stall, id);
  toast(`${w.e} ${w.name}. Cari ${cur.it.e}`, 1400);
  say(`Itu ${w.name}. Ayo cari ${cur.it.name}${cur.it.color ? ' warna ' + cur.it.color : ''}!`);
  if (cur.wrongs >= 2) lastProgress = performance.now() - 6000; // munculkan bantuan jari
}
function onUp() {
  if (!cur || !drag) return;
  const d = drag; drag = null;
  if (cur.t !== 'buy') return;
  if (d.kind === 'item') {
    if (cur.phase !== 'pick' || cur.picked >= cur.n) return;
    if (ptr.moved < 14 || Math.hypot(d.x - BASKET.x, d.y - BASKET.y) < 80) {
      cur.picked++; const n = cur.picked;
      flies.push({ kind: 'item', e: d.e, fx: d.x, fy: d.y, tx: bagPos(G.bag.length + inflight('item')).x, ty: bagPos(G.bag.length + inflight('item')).y, f: 0, run });
      S.pick(); numPop(d.x, d.y - 26, n);
      say(n === cur.n ? `${NUM[n]}! Sudah cukup.` : NUM[n]);
      setP((cur.picked + cur.paid) / (2 * cur.n));
      if (cur.picked === cur.n) { cur.phase = 'wait'; const token = run, i = si; setTimeout(() => { if (token !== run || i !== si || !cur || cur.phase !== 'wait') return; startPay(); }, 900); }
    } else { d.st = 'back'; flies.push({ kind: 'back', e: d.e, fx: d.x, fy: d.y, tx: d.hx, ty: d.hy, f: 0, run }); }
  } else if (d.kind === 'coin') {
    const c = d.c;
    if (cur.phase !== 'pay') { c.st = 'wait'; return; }
    if (ptr.moved < 14 || Math.hypot(d.x - PLATE.x, d.y - PLATE.y) < 70) {
      c.st = 'gone'; cur.paid++; const n = cur.paid;
      flies.push({ kind: 'coin', fx: d.x, fy: d.y, tx: PLATE.x, ty: PLATE.y - 4, f: 0, run });
      S.coin(); numPop(d.x, d.y - 24, n);
      say(n === cur.n ? `${NUM[n]} koin. Terima kasih!` : NUM[n]);
      setP((cur.picked + cur.paid) / (2 * cur.n));
    } else { c.st = 'back'; c.x = d.x; c.y = d.y; }
  }
}

// ---------- gambar adegan ----------
function ring(x, y, r, t) { ctx.setLineDash([5, 4]); ctx.lineDashOffset = -t * 20; ctx.strokeStyle = `rgba(255,196,0,${.65 + .35 * Math.sin(t * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
function drawSlots(t) {
  if (!cur || cur.t !== 'buy') return;
  const n = cur.n, pay = cur.phase === 'pay', got = pay ? cur.paid : cur.picked;
  const y = 207, w = n * 30 + 14;
  rr(ctx, 180 - w / 2, y - 14, w, 28, 14); ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.fill();
  for (let k = 0; k < n; k++) {
    const x = 180 + (k - (n - 1) / 2) * 30;
    if (k < got) { if (pay) drawCoin(x, y, 10); else drawEmo(ctx, cur.it.e, x, y, 22); }
    else { ctx.setLineDash([3, 3]); ctx.strokeStyle = pay ? '#f9a825' : '#8d6e63'; ctx.lineWidth = 2; ell(ctx, x, y, 10, 10); ctx.stroke(); ctx.setLineDash([]); if (!pay) drawEmo(ctx, cur.it.e, x, y, 16, 0, .28); }
  }
}
function drawScene(t, dt) {
  // lapak (bergeser saat pindah lapak)
  if (G.slide < 1 && G.prev) {
    const f = ease(G.slide);
    ctx.save(); ctx.translate(-f * 400, 0); drawStall(G.prev, G.prevOrder, t, 0, null); ctx.restore();
    ctx.save(); ctx.translate((1 - f) * 400, 0); drawStall(G.stall, G.order, t, 0, null); ctx.restore();
  } else drawStall(G.stall, G.order, t, G.joy, G.shake);
  drawSlots(t);
  const buy = cur && cur.t === 'buy' && phase === 'play';
  // keranjang & dompet
  if (cur && cur.t === 'home' && G.home >= 0) {
    const f = ease(Math.min(1, G.home));
    drawBasket(lerp(BASKET.x, 180, f), lerp(BASKET.y, 238, f) - Math.sin(f * Math.PI) * 40, 1 + f * .35, t, false);
  } else drawBasket(BASKET.x, BASKET.y, 1, t, cur && cur.t === 'home' && phase === 'play');
  if (buy && (cur.phase === 'pay' || G.plate)) drawPlate();
  drawWallet(buy && cur.phase === 'pay');
  if (buy && cur.phase === 'pay') for (const c of cur.coins) if (c.st === 'wait' || c.st === 'back') { if (cur.paid) ring(c.x, c.y, 16, t); drawCoin(c.x, c.y + (c.st === 'wait' ? Math.sin(t * 4 + c.hx) * 2 : 0)); }
  // benda yang sedang terbang / diseret
  for (const f of flies) {
    const k = ease(Math.min(1, f.f)), x = lerp(f.fx, f.tx, k), y = lerp(f.fy, f.ty, k) - (f.kind === 'back' ? 0 : Math.sin(k * Math.PI) * 60);
    if (f.kind === 'coin') drawCoin(x, y, lerp(12, 10, k)); else drawEmo(ctx, f.e, x, y, lerp(34, 22, k), k * (f.kind === 'back' ? 0 : 3));
  }
  if (drag) { if (drag.kind === 'coin') drawCoin(drag.x, drag.y, 14); else drawEmo(ctx, drag.e, drag.x, drag.y, 40); }
  if (phase === 'play' && cur) drawHint(t);
}
function hintTarget() {
  if (cur.t === 'home') return G.home < 0 ? { x: BASKET.x, y: BASKET.y - 10 } : null;
  if (cur.phase === 'pick') { const k = G.order.indexOf(cur.it.id); return k >= 0 ? { x: TRAYS[k][0], y: TRAYS[k][1] - 8, ring: 30 } : null; }
  if (cur.phase === 'pay') { const c = cur.coins.find(q => q.st === 'wait' || q.st === 'back'); return c ? { x: c.x, y: c.y } : null; }
  return null;
}
function drawHint(t) {
  if (stepBusy || ptr.down || drag || G.slide < 1) return;
  const now = performance.now(), wait = cur.p >= .5 || cur.wrongs ? 3500 : 5500;
  if (now - lastProgress < wait) { hintAt = 0; return; }
  const h = hintTarget(); if (!h) return;
  if (!hintAt) {
    hintAt = now; S.hint();
    if (!cur.reminded && now - lastProgress > 9000) { cur.reminded = true; say(cur.t === 'home' ? 'Ketuk keranjangnya untuk pulang.' : cur.phase === 'pay' ? `Bayar ${NUM[cur.n - cur.paid]} koin lagi.` : `${cur.it.name} ada di sini!`); }
  }
  const k = (now - hintAt) / 1000;
  if (h.ring) ring(h.x, h.y, h.ring + Math.sin(k * 6) * 3, t);
  drawEmo(ctx, '👆', h.x + 6, h.y + 24 + Math.abs(Math.sin(k * 4)) * 8, 42);
}

// ---------- pembaruan tiap bingkai ----------
let last = performance.now(), quietFrames = 0;
function update(dt, t) {
  if (!G) return;
  for (let k = 0; k < 6; k++) if (G.shake[k] > 0) G.shake[k] = Math.max(0, G.shake[k] - dt * 2.5);
  if (G.joy > 0) { G.joy += dt; if (G.joy > 1.2) G.joy = 0; }
  if (G.slide < 1) {
    G.slide = Math.min(1, G.slide + dt / .9);
    if (Math.random() < dt * 6) S.step();
    if (G.slide >= 1 && cur && cur.t === 'buy') { stepBusy = false; lastProgress = performance.now(); hintAt = 0; }
  }
  for (let i = flies.length - 1; i >= 0; i--) {
    const f = flies[i]; f.f += dt / (f.kind === 'back' ? .25 : .5);
    if (f.f >= 1) {
      flies.splice(i, 1);
      if (f.run !== run) continue;
      if (f.kind === 'item') { G.bag.push(f.e); sparkle(f.tx, f.ty); S.pop(); }
      else if (f.kind === 'coin') { G.plate++; sparkle(f.tx, f.ty); }
    }
  }
  if (cur && cur.t === 'buy' && cur.phase === 'pay') for (const c of cur.coins) if (c.st === 'back') { c.x = lerp(c.x, c.hx, Math.min(1, dt * 10)); c.y = lerp(c.y, c.hy, Math.min(1, dt * 10)); if (Math.hypot(c.x - c.hx, c.y - c.hy) < 1) { c.x = c.hx; c.y = c.hy; c.st = 'wait'; } }
  if (phase === 'play' && cur && cur.t === 'home' && G.home >= 0 && G.home < 1) {
    G.home = Math.min(1, G.home + dt / 1.1);
    if (G.home >= 1) { burstAt(180, 220, 26); setP(1); }
  }
}
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  update(dt, t / 1000);
  // hemat baterai: saat tidak ada yang bergerak, gambar lebih jarang
  const lively = ptr.down || parts.length || drag || flies.length || G.slide < 1 || G.joy > 0 || G.shake.some(s => s > 0) || (cur && cur.t === 'home') || performance.now() - lastProgress < 4000;
  quietFrames = lively ? 0 : quietFrames + 1;
  if (quietFrames % 3 === 0) render(t / 1000, dt);
  requestAnimationFrame(frame);
}
function render(t, dt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (bg) ctx.drawImage(bg, 0, 0); else ctx.clearRect(0, 0, cv.width, cv.height);
  if (!G || !G.stall) return;
  ctx.setTransform(DPR * L.S, 0, 0, DPR * L.S, DPR * L.OX, DPR * L.OY);
  ctx.globalAlpha = 1;
  drawScene(t, dt);
  drawParts(dt * (quietFrames ? 3 : 1));
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawConfetti();
}

// ---------- panel langkah (bawah) = daftar belanja ----------
function renderTray() {
  const el = $('steps'); el.innerHTML = ''; el.classList.toggle('n6', STEPS.length >= 6);
  STEPS.forEach((st, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'step';
    const done = i < si || phase === 'done', isCur = i === si && phase === 'play';
    if (isCur) b.classList.add('cur'); if (done) b.classList.add('done');
    const icon = st.t === 'home' ? '🏠' : st.it.e, label = st.t === 'home' ? 'Pulang' : `${st.n} ${st.it.short}`;
    b.innerHTML = `<span class="ring"><i>${icon}</i>${st.t === 'buy' ? `<em>${st.n}</em>` : ''}</span><b>${label}</b>`; b.title = label;
    b.addEventListener('click', () => {
      S.initAudio(); if (phase !== 'play') return;
      const c = stepDef();
      if (i === si) { if (c.t === 'home') say('Ketuk keranjangnya, ayo pulang!'); else if (cur.phase === 'pay') say(`Bayar ${NUM[cur.n - cur.paid]} koin.`); else say(`Ambil ${NUM[c.n - cur.picked]} ${c.it.name}${c.it.color ? ' warna ' + c.it.color : ''}.`); refreshTip(); }
      else if (i < si) { S.click(); toast('Sudah dibeli ' + st.it.e, 900); }
      else { S.wrong(); const nm = c.t === 'home' ? 'pulang' : c.it.name; toast(`Nanti dulu, ${nm} dulu ya ${c.t === 'home' ? '🏠' : c.it.e}`, 1600); say(`Nanti dulu, ${nm} dulu ya`); }
    });
    el.appendChild(b);
  });
  updateRing();
}
function updateRing() { const b = $('steps').querySelector('.step.cur'); if (b && cur) b.style.setProperty('--p', Math.round(Math.min(1, cur.p / DONE_AT) * 100)); }

// ---------- pilih daftar belanja ----------
function updateCounter() { $('cntDone').textContent = LISTS.filter(r => D.shopped[r.id]).length; $('cntAll').textContent = LISTS.length; }
function renderPick() {
  const grid = $('pickGrid'); grid.innerHTML = '';
  ALL.forEach(rec => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vc' + (R === rec ? ' on' : '');
    const n = D.shopped[rec.id] || 0;
    const sub = n ? '⭐ ' + n + 'x belanja' : rec.random ? 'beda tiap main' : rec.items.length + ' barang';
    const pics = rec.random ? '❓❓❓' : rec.items.map(([s, id]) => STALLS[s].items[id][0]).join('');
    b.innerHTML = `<span class="vt"><span class="vi">${rec.icon}</span><span class="vp">${pics}</span></span><b>${rec.name}</b><small>${sub}</small>`;
    b.addEventListener('click', () => { S.initAudio(); S.click(); if (R === rec && phase === 'play' && !rec.random) { say(R.name); if (!isWide()) setPanel(false); return; } prepare(rec); if (!isWide()) setPanel(false); });
    grid.appendChild(b);
  });
  $('pickDone').textContent = `${LISTS.filter(r => D.shopped[r.id]).length}/${LISTS.length}`;
}
function setPanel(open) { document.body.classList.toggle('panel', open); if (open) onUp(); resize(); }
function openPick() { renderPick(); setPanel(true); $('pickSec').scrollIntoView({ block: 'start' }); }
function showOv(id) { $(id).hidden = false; S.stopLoops(); ptr.down = false; drag = null; }
function hideOv(id) { $(id).hidden = true; }
function anyOv() { return !$('done').hidden || !started; }
$('btnPanel').addEventListener('click', () => { S.initAudio(); S.click(); setPanel(!document.body.classList.contains('panel')); });
$('closePanel').addEventListener('click', () => setPanel(false));
$('btnAgain').addEventListener('click', () => { S.click(); prepare(R); if (!isWide()) setPanel(false); });
$('btnPhoto').addEventListener('click', () => { const a = document.createElement('a'); a.download = 'belanjaanku.png'; a.href = cv.toDataURL('image/png'); a.click(); toast('Foto tersimpan 📸'); });
$('optSpeak').checked = D.speak !== false;
$('optSpeak').addEventListener('change', (e) => { D.speak = e.target.checked; store.save(); if (!D.speak && window.speechSynthesis) speechSynthesis.cancel(); });
$('doneNext').addEventListener('click', () => { S.click(); prepare(nextList()); });
$('doneAgain').addEventListener('click', () => { S.click(); prepare(R); });
$('donePick').addEventListener('click', () => { hideOv('done'); openPick(); });
$('btnBell').addEventListener('click', () => { S.initAudio(); S.kring(); });

// ---------- tombol atas ----------
const muteUi = () => { $('btnMute').querySelector('.e').textContent = S.audio.muted ? '🔇' : '🔊'; $('btnMute').classList.toggle('off', S.audio.muted); };
S.setMuted(!!D.muted); muteUi();
$('btnMute').addEventListener('click', () => { S.initAudio(); S.setMuted(!S.audio.muted); D.muted = S.audio.muted; store.save(); muteUi(); toast(S.audio.muted ? '🔇 Suara mati' : '🔊 Suara nyala', 1200); });

// ---------- mulai ----------
$('btnStart').addEventListener('click', () => { S.initAudio(); started = true; $('start').classList.add('hide'); prepare(R); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (document.body.classList.contains('panel')) setPanel(false); }
  else if ('gG'.includes(e.key) && e.key.length === 1) { if (started) $('btnPanel').click(); }
  else if (e.key === 'm' || e.key === 'M') $('btnMute').click();
  else if (e.key === 'b' || e.key === 'B') $('btnBell').click();
  else if ((e.key === 'Enter' || e.key === ' ') && !started) $('btnStart').click();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cur) onUp(); ptr.down = false; } });

// ---------- awal ----------
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
W = innerWidth; H = innerHeight;
if (isWide()) document.body.classList.add('panel');
R = LMAP[D.cur] || LISTS[0];
{ const sp = D.speak; D.speak = false; prepare(R, { silent: true }); D.speak = sp; $('tip').classList.remove('show'); }
resize(); updateCounter(); renderPick();
$('loading').classList.add('hide');
requestAnimationFrame((t) => { last = t; frame(t); });

window.__game = { get R() { return R; }, get G() { return G; }, get cur() { return cur; }, get si() { return si; }, get phase() { return phase; }, get stepBusy() { return stepBusy; }, get STEPS() { return STEPS; }, get flies() { return flies; }, LISTS, ALL, prepare, D, L, toWorld, TRAYS, BASKET, PLATE, nextList };
})();
