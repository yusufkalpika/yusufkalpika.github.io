(function(){'use strict';
// Kendaraan digambar dengan kanvas (tampak samping, menghadap kanan).
// Satuan: piksel "unit"; tanah di y = h. Roda digambar terpisah supaya bisa berputar.
const VEH = (() => {
  const TAU = Math.PI * 2;
  function rr(c, x, y, w, h, r) {
    if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = f < 0 ? 0 : 255, p = Math.abs(f);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return `rgb(${r},${g},${b})`;
  }
  function paint(c, col, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, shade(col, .3)); g.addColorStop(.35, col); g.addColorStop(1, shade(col, -.28)); return g;
  }
  function glassFill(c, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#d4f1ff'); g.addColorStop(1, '#5b9fd0'); return g;
  }
  function edge(c, w = 3, col = 'rgba(20,20,40,.45)') { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  // isi jendela + kilap miring; path jendela dibuat oleh fn
  function glass(c, fn, y0, y1) {
    fn(); c.fillStyle = glassFill(c, y0, y1); c.fill(); edge(c, 3, 'rgba(20,30,50,.55)');
    c.save(); fn(); c.clip(); c.fillStyle = 'rgba(255,255,255,.38)';
    for (let x = -400; x < 900; x += 160) { c.beginPath(); c.moveTo(x, y0 - 10); c.lineTo(x + 34, y0 - 10); c.lineTo(x - 30, y1 + 10); c.lineTo(x - 64, y1 + 10); c.closePath(); c.fill(); }
    c.restore();
  }
  function arch(c, x, y, r) { c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, y + 2); c.lineTo(x - r, y + 2); c.closePath(); c.fillStyle = '#1d1e26'; c.fill(); }
  function lamp(c, x, y, rx, ry, col) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); edge(c, 2.5);
    c.beginPath(); c.ellipse(x - rx * .25, y - ry * .3, rx * .35, ry * .3, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
  }
  function shine(c, x0, x1, y, h = 6) { // garis kilap cat
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineWidth = h; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineCap = 'round'; c.stroke();
  }
  function wheel(c, x, y, r, rot, rim) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#23252d'; c.fill();
    c.beginPath(); c.arc(0, 0, r * .86, 0, TAU); c.lineWidth = r * .07; c.strokeStyle = '#353946'; c.stroke();
    c.beginPath(); c.arc(0, 0, r * .6, 0, TAU);
    const g = c.createRadialGradient(-r * .15, -r * .2, r * .05, 0, 0, r * .6); g.addColorStop(0, '#ffffff'); g.addColorStop(1, rim || '#b9c2cf');
    c.fillStyle = g; c.fill(); c.lineWidth = r * .05; c.strokeStyle = '#7d8696'; c.stroke();
    c.rotate(rot || 0); c.fillStyle = '#7d8696';
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * TAU / 5) * r * .34, Math.sin(i * TAU / 5) * r * .34, r * .075, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(0, 0, r * .15, 0, TAU); c.fillStyle = '#596173'; c.fill();
    c.restore();
  }
  function cross(c, x, y, s, col) { c.fillStyle = col; c.fillRect(x - s * .18, y - s * .5, s * .36, s); c.fillRect(x - s * .5, y - s * .18, s, s * .36); }
  function beacon(c, x, y, w, cols) { // lampu sirene di atap
    rr(c, x, y + 10, w, 10, 4); c.fillStyle = '#555c6a'; c.fill();
    const n = cols.length, bw = w / n;
    cols.forEach((col, i) => { rr(c, x + i * bw + 2, y, bw - 4, 14, 6); c.fillStyle = col; c.fill(); edge(c, 2); });
  }

  const LIST = [
    {
      id: 'mobil', name: 'Mobil Merah', say: 'mobil merah', emoji: '🚗', w: 420, h: 196, col: '#e53935',
      wheels: [{ x: 96, y: 158, r: 38 }, { x: 322, y: 158, r: 38 }],
      body(c) {
        const col = this.col;
        c.beginPath(); c.moveTo(118, 96); c.bezierCurveTo(138, 46, 160, 38, 200, 38); c.lineTo(268, 38); c.bezierCurveTo(300, 38, 318, 60, 346, 96); c.closePath();
        c.fillStyle = paint(c, col, 38, 100); c.fill(); edge(c);
        rr(c, 12, 90, 396, 80, 34); c.fillStyle = paint(c, col, 90, 170); c.fill(); edge(c);
        glass(c, () => { c.beginPath(); c.moveTo(134, 94); c.bezierCurveTo(148, 62, 162, 52, 196, 52); c.lineTo(222, 52); c.lineTo(222, 94); c.closePath(); }, 52, 94);
        glass(c, () => { c.beginPath(); c.moveTo(234, 94); c.lineTo(234, 52); c.lineTo(266, 52); c.bezierCurveTo(290, 52, 304, 66, 326, 94); c.closePath(); }, 52, 94);
        shine(c, 40, 380, 104, 7);
        c.beginPath(); c.moveTo(228, 96); c.lineTo(228, 160); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke();
        rr(c, 196, 112, 22, 7, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); rr(c, 290, 112, 22, 7, 3); c.fill();
        arch(c, 96, 158, 46); arch(c, 322, 158, 46);
        lamp(c, 398, 118, 10, 12, '#fff59d'); lamp(c, 20, 116, 7, 11, '#ff5252');
        rr(c, 370, 150, 44, 14, 7); c.fillStyle = '#cfd6df'; c.fill(); edge(c, 2.5); rr(c, 6, 150, 40, 14, 7); c.fill(); edge(c, 2.5);
      },
    },
    {
      id: 'motor', name: 'Motor Biru', say: 'motor biru', emoji: '🛵', w: 330, h: 214, col: '#1e88e5',
      wheels: [{ x: 66, y: 170, r: 44 }, { x: 266, y: 170, r: 44 }],
      body(c) {
        const col = this.col;
        // spakbor depan & garpu
        c.beginPath(); c.moveTo(246, 60); c.lineTo(262, 170); c.lineWidth = 10; c.strokeStyle = '#9aa3b2'; c.lineCap = 'round'; c.stroke();
        c.beginPath(); c.arc(266, 170, 54, Math.PI * 1.08, Math.PI * 1.75); c.lineWidth = 14; c.strokeStyle = col; c.stroke();
        // body belakang
        c.beginPath(); c.moveTo(18, 120); c.bezierCurveTo(18, 88, 50, 78, 92, 80); c.lineTo(160, 84); c.bezierCurveTo(176, 86, 182, 110, 176, 150); c.lineTo(40, 152); c.bezierCurveTo(22, 150, 18, 136, 18, 120); c.closePath();
        c.fillStyle = paint(c, col, 80, 152); c.fill(); edge(c);
        // dek kaki
        rr(c, 130, 138, 104, 20, 9); c.fillStyle = '#3a3f4b'; c.fill(); edge(c, 2.5);
        // tameng depan
        c.beginPath(); c.moveTo(204, 156); c.bezierCurveTo(196, 116, 210, 72, 238, 46); c.lineTo(262, 50); c.bezierCurveTo(250, 86, 246, 122, 254, 156); c.closePath();
        c.fillStyle = paint(c, col, 50, 156); c.fill(); edge(c);
        // jok
        c.beginPath(); c.moveTo(40, 84); c.bezierCurveTo(44, 64, 70, 62, 100, 64); c.lineTo(156, 66); c.bezierCurveTo(170, 68, 170, 84, 156, 86); c.lineTo(44, 88); c.closePath();
        c.fillStyle = '#2b2f3a'; c.fill(); edge(c, 2.5);
        shine(c, 40, 150, 100, 6);
        // stang
        c.beginPath(); c.moveTo(240, 52); c.lineTo(232, 26); c.lineWidth = 9; c.strokeStyle = '#9aa3b2'; c.stroke();
        c.beginPath(); c.moveTo(206, 22); c.lineTo(246, 26); c.lineWidth = 9; c.strokeStyle = '#2b2f3a'; c.stroke();
        rr(c, 236, 18, 30, 22, 8); c.fillStyle = col; c.fill(); edge(c, 2.5);
        lamp(c, 262, 30, 8, 9, '#fff59d'); lamp(c, 20, 112, 6, 9, '#ff5252');
        // spion
        c.beginPath(); c.moveTo(228, 22); c.lineTo(222, 4); c.lineWidth = 4; c.strokeStyle = '#7d8696'; c.stroke();
        c.beginPath(); c.ellipse(220, 4, 10, 6, 0, 0, TAU); c.fillStyle = '#cfd6df'; c.fill(); edge(c, 2);
        // knalpot
        rr(c, 70, 146, 70, 14, 7); c.fillStyle = '#b0b8c6'; c.fill(); edge(c, 2);
      },
    },
    {
      id: 'bus', name: 'Bus Kuning', say: 'bus kuning', emoji: '🚌', w: 580, h: 250, col: '#fbc02d',
      wheels: [{ x: 116, y: 210, r: 40 }, { x: 466, y: 210, r: 40 }],
      body(c) {
        const col = this.col;
        rr(c, 10, 28, 560, 178, 28); c.fillStyle = paint(c, col, 28, 206); c.fill(); edge(c);
        for (let i = 0; i < 6; i++) { const x = 30 + i * 66; glass(c, () => rr(c, x, 52, 56, 56, 9), 52, 108); }
        glass(c, () => { c.beginPath(); c.moveTo(500, 52); c.lineTo(536, 52); c.quadraticCurveTo(556, 54, 560, 80); c.lineTo(562, 108); c.lineTo(500, 108); c.closePath(); }, 52, 108);
        glass(c, () => rr(c, 434, 52, 54, 140, 8), 52, 192);
        c.beginPath(); c.moveTo(461, 54); c.lineTo(461, 190); c.lineWidth = 3; c.strokeStyle = 'rgba(20,30,50,.5)'; c.stroke();
        c.fillStyle = '#2b2f3a'; c.fillRect(12, 128, 420, 10); c.fillRect(490, 128, 78, 10);
        shine(c, 40, 540, 40, 7);
        arch(c, 116, 210, 48); arch(c, 466, 210, 48);
        lamp(c, 560, 160, 8, 12, '#fff59d'); lamp(c, 18, 160, 6, 12, '#ff5252');
        rr(c, 520, 190, 56, 14, 7); c.fillStyle = '#cfd6df'; c.fill(); edge(c, 2.5); rr(c, 4, 190, 40, 14, 7); c.fill(); edge(c, 2.5);
        beacon(c, 270, 16, 40, ['#ffb300']);
      },
    },
    {
      id: 'truk', name: 'Truk Oranye', say: 'truk oranye', emoji: '🚚', w: 540, h: 250, col: '#fb8c00',
      wheels: [{ x: 104, y: 208, r: 42 }, { x: 204, y: 208, r: 42 }, { x: 440, y: 208, r: 42 }],
      body(c) {
        const col = this.col;
        rr(c, 20, 162, 500, 26, 8); c.fillStyle = '#3a3f4b'; c.fill(); edge(c, 2.5);
        // bak jungkit
        c.beginPath(); c.moveTo(16, 50); c.lineTo(356, 50); c.lineTo(340, 166); c.lineTo(36, 166); c.closePath();
        c.fillStyle = paint(c, '#ef6c00', 50, 166); c.fill(); edge(c);
        for (let x = 70; x < 330; x += 64) { c.beginPath(); c.moveTo(x, 58); c.lineTo(x - 4, 158); c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.18)'; c.stroke(); }
        rr(c, 10, 42, 352, 14, 6); c.fillStyle = shade('#ef6c00', -.2); c.fill(); edge(c, 2.5);
        // kabin
        c.beginPath(); c.moveTo(372, 182); c.lineTo(372, 70); c.quadraticCurveTo(372, 54, 388, 54); c.lineTo(470, 54); c.quadraticCurveTo(486, 54, 494, 70); c.lineTo(526, 128); c.quadraticCurveTo(532, 140, 532, 152); c.lineTo(532, 182); c.closePath();
        c.fillStyle = paint(c, col, 54, 182); c.fill(); edge(c);
        glass(c, () => { c.beginPath(); c.moveTo(392, 120); c.lineTo(392, 72); c.lineTo(470, 72); c.lineTo(500, 120); c.closePath(); }, 72, 120);
        shine(c, 392, 520, 136, 6);
        rr(c, 404, 134, 22, 7, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
        arch(c, 104, 208, 50); arch(c, 204, 208, 50); arch(c, 440, 208, 50);
        lamp(c, 526, 156, 7, 11, '#fff59d'); lamp(c, 26, 176, 7, 8, '#ff5252');
        beacon(c, 410, 40, 34, ['#ffb300']);
      },
    },
    {
      id: 'pemadam', name: 'Mobil Pemadam', say: 'mobil pemadam kebakaran', emoji: '🚒', w: 580, h: 256, col: '#e02424',
      wheels: [{ x: 112, y: 214, r: 42 }, { x: 196, y: 214, r: 42 }, { x: 470, y: 214, r: 42 }],
      body(c) {
        const col = this.col;
        rr(c, 12, 70, 430, 124, 16); c.fillStyle = paint(c, col, 70, 194); c.fill(); edge(c);
        c.beginPath(); c.moveTo(442, 194); c.lineTo(442, 58); c.quadraticCurveTo(442, 44, 456, 44); c.lineTo(520, 44); c.quadraticCurveTo(536, 44, 544, 60); c.lineTo(568, 118); c.lineTo(568, 194); c.closePath();
        c.fillStyle = paint(c, col, 44, 194); c.fill(); edge(c);
        glass(c, () => { c.beginPath(); c.moveTo(458, 112); c.lineTo(458, 62); c.lineTo(520, 62); c.lineTo(546, 112); c.closePath(); }, 62, 112);
        // pintu laci
        for (let i = 0; i < 4; i++) { rr(c, 30 + i * 100, 88, 86, 64, 8); c.fillStyle = shade(col, -.12); c.fill(); edge(c, 2.5, 'rgba(0,0,0,.3)'); rr(c, 62 + i * 100, 140, 22, 6, 3); c.fillStyle = '#cfd6df'; c.fill(); }
        c.fillStyle = '#fff'; c.fillRect(14, 160, 552, 10); c.fillStyle = '#ffd54f'; c.fillRect(14, 170, 552, 6);
        // tangga
        c.fillStyle = '#cfd6df'; c.fillRect(36, 46, 380, 7); c.fillRect(36, 62, 380, 7);
        for (let x = 46; x < 416; x += 28) c.fillRect(x, 46, 6, 23);
        c.beginPath(); c.rect(36, 46, 380, 23); edge(c, 2);
        rr(c, 30, 60, 12, 14, 3); c.fillStyle = '#7d8696'; c.fill(); rr(c, 400, 60, 12, 14, 3); c.fill();
        shine(c, 460, 560, 130, 6);
        arch(c, 112, 214, 50); arch(c, 196, 214, 50); arch(c, 470, 214, 50);
        lamp(c, 562, 146, 7, 12, '#fff59d'); lamp(c, 18, 140, 6, 11, '#ff9100');
        beacon(c, 462, 28, 64, ['#ff1744', '#2979ff']);
      },
    },
    {
      id: 'polisi', name: 'Mobil Polisi', say: 'mobil polisi', emoji: '🚓', w: 430, h: 206, col: '#f4f6fa',
      wheels: [{ x: 98, y: 168, r: 38 }, { x: 330, y: 168, r: 38 }],
      body(c) {
        c.beginPath(); c.moveTo(118, 106); c.bezierCurveTo(138, 56, 160, 48, 200, 48); c.lineTo(272, 48); c.bezierCurveTo(304, 48, 322, 70, 352, 106); c.closePath();
        c.fillStyle = paint(c, '#f4f6fa', 48, 110); c.fill(); edge(c);
        rr(c, 12, 100, 406, 80, 34); c.fillStyle = paint(c, '#f4f6fa', 100, 180); c.fill(); edge(c);
        c.save(); rr(c, 12, 100, 406, 80, 34); c.clip(); c.fillStyle = paint(c, '#1e3a8a', 120, 180); c.fillRect(130, 118, 210, 70); c.fillStyle = '#1e3a8a'; c.fillRect(0, 160, 430, 20); c.restore();
        glass(c, () => { c.beginPath(); c.moveTo(134, 104); c.bezierCurveTo(148, 72, 162, 62, 196, 62); c.lineTo(226, 62); c.lineTo(226, 104); c.closePath(); }, 62, 104);
        glass(c, () => { c.beginPath(); c.moveTo(238, 104); c.lineTo(238, 62); c.lineTo(270, 62); c.bezierCurveTo(294, 62, 310, 76, 332, 104); c.closePath(); }, 62, 104);
        c.font = '800 24px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('POLISI', 235, 148);
        shine(c, 40, 120, 112, 6);
        arch(c, 98, 168, 46); arch(c, 330, 168, 46);
        lamp(c, 408, 126, 10, 12, '#fff59d'); lamp(c, 20, 126, 7, 11, '#ff5252');
        rr(c, 380, 160, 44, 14, 7); c.fillStyle = '#9aa3b2'; c.fill(); edge(c, 2.5); rr(c, 6, 160, 40, 14, 7); c.fill(); edge(c, 2.5);
        beacon(c, 198, 30, 70, ['#ff1744', '#2979ff']);
      },
    },
    {
      id: 'ambulans', name: 'Ambulans', say: 'ambulans', emoji: '🚑', w: 480, h: 236, col: '#ffffff',
      wheels: [{ x: 106, y: 196, r: 40 }, { x: 380, y: 196, r: 40 }],
      body(c) {
        c.beginPath(); c.moveTo(14, 190); c.lineTo(14, 50); c.quadraticCurveTo(14, 30, 34, 30); c.lineTo(352, 30); c.quadraticCurveTo(372, 30, 384, 44); c.lineTo(444, 110); c.quadraticCurveTo(464, 120, 466, 146); c.lineTo(466, 190); c.closePath();
        c.fillStyle = paint(c, '#ffffff', 30, 190); c.fill(); edge(c);
        glass(c, () => { c.beginPath(); c.moveTo(352, 110); c.lineTo(352, 50); c.lineTo(374, 52); c.lineTo(426, 110); c.closePath(); }, 50, 110);
        glass(c, () => rr(c, 34, 52, 70, 46, 8), 52, 98);
        c.fillStyle = '#e53935'; c.fillRect(16, 122, 448, 14);
        c.beginPath(); c.arc(220, 90, 34, 0, TAU); c.fillStyle = '#fff'; c.fill(); edge(c, 2.5, 'rgba(0,0,0,.2)');
        cross(c, 220, 90, 46, '#e53935');
        c.beginPath(); c.moveTo(340, 44); c.lineTo(340, 186); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.2)'; c.stroke();
        arch(c, 106, 196, 48); arch(c, 380, 196, 48);
        lamp(c, 458, 156, 7, 12, '#fff59d'); lamp(c, 20, 156, 6, 12, '#ff5252');
        beacon(c, 250, 14, 56, ['#ff1744', '#2979ff']);
      },
    },
    {
      id: 'traktor', name: 'Traktor Hijau', say: 'traktor hijau', emoji: '🚜', w: 400, h: 262, col: '#43a047',
      wheels: [{ x: 104, y: 180, r: 80, rim: '#ffd54f' }, { x: 320, y: 218, r: 44, rim: '#ffd54f' }],
      body(c) {
        const col = this.col;
        // knalpot
        rr(c, 270, 20, 14, 80, 6); c.fillStyle = '#5b6372'; c.fill(); edge(c, 2.5);
        // kap mesin
        c.beginPath(); c.moveTo(160, 190); c.lineTo(160, 108); c.quadraticCurveTo(160, 96, 174, 96); c.lineTo(360, 96); c.quadraticCurveTo(384, 98, 386, 124); c.lineTo(388, 190); c.closePath();
        c.fillStyle = paint(c, col, 96, 190); c.fill(); edge(c);
        for (let y = 118; y < 176; y += 14) { rr(c, 352, y, 26, 7, 3); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); }
        // kabin
        c.beginPath(); c.moveTo(34, 150); c.lineTo(46, 30); c.lineTo(170, 30); c.lineTo(182, 150); c.closePath();
        c.fillStyle = paint(c, col, 30, 150); c.fill(); edge(c);
        rr(c, 30, 18, 160, 16, 6); c.fillStyle = shade(col, -.25); c.fill(); edge(c, 2.5);
        glass(c, () => { c.beginPath(); c.moveTo(60, 120); c.lineTo(68, 46); c.lineTo(150, 46); c.lineTo(160, 120); c.closePath(); }, 46, 120);
        shine(c, 180, 360, 108, 6);
        arch(c, 104, 180, 88); arch(c, 320, 218, 52);
        lamp(c, 382, 112, 7, 9, '#fff59d');
      },
    },
  ];
  return { LIST, wheel, rr, shade };
})();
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
  // bunyi yang terus menyala selama jari menekan (air, pengering, mesin)
  const LOOPS = {
    water: { vol: .2, build(out) { const s = src(); const f = bq('bandpass', 2400, .6); const h = bq('highpass', 900, .7); s.connect(f); f.connect(h); h.connect(out); return [s]; } },
    blower: { vol: .22, build(out) { const s = src(); const f = bq('lowpass', 900, .8); s.connect(f); f.connect(out); const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 170; const og = ctx.createGain(); og.gain.value = .12; o.connect(og); og.connect(out); return [s, o]; } },
    engine: { vol: .16, build(out) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 58; const f = bq('lowpass', 320, 1); const lfo = ctx.createOscillator(); lfo.frequency.value = 9; const lg = ctx.createGain(); lg.gain.value = 10; lfo.connect(lg); lg.connect(o.frequency); o.connect(f); f.connect(out); return [o, lfo]; } },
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
  function loopRate(name, r) { const L = loops[name]; if (L && name === 'engine') L.nodes[0].frequency.setTargetAtTime(50 + r * 40, ctx.currentTime, .1); }
  const NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  return {
    audio, initAudio, setMuted, loop, loopRate,
    stopLoops() { Object.keys(loops).forEach(k => loop(k, false)); },
    click() { osc({ type: 'triangle', f: [900, 1300], dur: .06, vol: .08, a: .005 }); },
    squeak() { const f = 1400 + Math.random() * 700; osc({ f: [f, f * 1.25, f * .9], dur: .1, vol: .035, a: .01 }); },
    pop() { const f = 600 + Math.random() * 500; osc({ f: [f, f * 1.8], dur: .05, vol: .05, a: .003 }); },
    drip() { const f = 900 + Math.random() * 400; osc({ f: [f, f * 2], dur: .07, vol: .05, a: .003 }); },
    stepDone() { [784, 988, 1175].forEach((f, i) => osc({ type: 'triangle', t: i * .09, f: [f, f], dur: .22, vol: .1, a: .01 })); },
    star(n) { const f = NOTES[n % NOTES.length]; osc({ type: 'triangle', f: [f, f], dur: .35, vol: .13, a: .005 }); osc({ f: [f * 2, f * 2], t: .05, dur: .3, vol: .05, a: .005 }); noise({ dur: .08, vol: .05, f: 6000, q: 2, a: .002 }); },
    wrong() { osc({ f: [330, 260], dur: .16, vol: .1, a: .01 }); },
    hint() { [988, 1319].forEach((f, i) => osc({ t: i * .12, f: [f, f], dur: .2, vol: .06, a: .01 })); },
    honk() { [0, .32].forEach(t => { osc({ type: 'square', t, f: [392, 392], dur: .22, vol: .07, a: .01, lp: 1800 }); osc({ type: 'square', t, f: [494, 494], dur: .22, vol: .06, a: .01, lp: 1800 }); }); },
    siren() { for (let i = 0; i < 4; i++) osc({ type: 'triangle', t: i * .32, f: [i % 2 ? 700 : 950, i % 2 ? 950 : 700], dur: .3, vol: .07, a: .02 }); },
    fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => osc({ type: 'triangle', t: i * .14, f: [f, f], dur: i === 5 ? .6 : .18, vol: .12, a: .01 })); [1568, 2093, 2637, 3136].forEach((f, i) => osc({ t: .9 + i * .07, f: [f, f * 1.01], dur: .2, vol: .04, a: .005 })); },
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
// Cuci Kendaraan — logika permainan (kanvas 2D, ringan di HP).
const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const GAME = 'cuci-kendaraan';
const KEY = GAME + ':data'; // ikut tersimpan ke akun lewat /rm/rm-save.js
const store = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
  if (typeof d !== 'object' || Array.isArray(d)) d = {};
  d.washed = d.washed && typeof d.washed === 'object' ? d.washed : {};
  return {
    d,
    save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } },
  };
})();
const D = store.d;
const LIST = VEH.LIST;
const VMAP = {}; LIST.forEach(v => { VMAP[v.id] = v; });

let toastT = 0;
function toast(t, ms = 1600) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms); }
function tip(emoji, text) { $('tipEmoji').textContent = emoji; $('tipText').textContent = text; $('tip').classList.add('show'); }

// musik latar: music.js (sama dengan Balok Ceria & Rakit Mur Baut)
let started = false;
const say = (t) => { if (D.speak !== false) S.speak(t); };

// ---------- langkah mencuci ----------
const STEPS = [
  { id: 'semprot', icon: '🚿', name: 'Semprot', layer: 'dirt', mode: 'remove', tool: 'hose', say: 'Semprot lumpurnya pakai air!', tip: 'Gosok kendaraan dengan jari untuk menyemprot lumpur' },
  { id: 'sabun', icon: '🧽', name: 'Sabun', layer: 'foam', mode: 'add', tool: 'sponge', say: 'Sekarang gosok pakai sabun, biar berbusa!', tip: 'Gosok pakai spons sampai penuh busa' },
  { id: 'bilas', icon: '💦', name: 'Bilas', layer: 'foam', mode: 'remove', tool: 'hose', say: 'Bilas busanya pakai air!', tip: 'Semprot busanya sampai hilang' },
  { id: 'kering', icon: '🌬️', name: 'Keringkan', layer: 'drops', mode: 'remove', tool: 'blower', say: 'Tiup tetes airnya biar kering!', tip: 'Gosok untuk meniup tetes air' },
  { id: 'kilap', icon: '✨', name: 'Kilapkan', mode: 'tap', say: 'Ketuk bintangnya, biar mengkilap!', tip: 'Ketuk semua bintang yang berkelip' },
];
const DONE_AT = .995; // langkah selesai hanya saat (hampir) 100% bersih; sisa terakhir ditandai lingkaran
const CU = 10;        // ukuran sel kisi (unit)
const PAD = 24;       // tepi lapisan di sekitar kendaraan (unit)
const PRAISE = ['Pintar!', 'Hebat!', 'Bagus!', 'Keren!', 'Kinclong!'];

// ---------- kanvas & tata letak ----------
const cv = $('c'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, bg = null;
const L = { S: 1, VX: 0, VY: 0, ground: 0 };
const isWide = () => innerWidth >= 1000;
function panelPush() { return isWide() && document.body.classList.contains('panel') ? 342 : 0; }
function layout(def) {
  const v = def || (veh && veh.def); if (!v) return;
  const top = H < 500 ? 58 : 84;
  const r = $('steps').getBoundingClientRect();
  const side = r.height > H * .5; // HP mendatar: panel langkah di kanan
  L.ground = side ? H - 14 : (r.height ? r.top : H) - (H < 500 ? 10 : 22);
  L.ground = Math.max(L.ground, Math.min(H - 10, top + 100));
  const offL = panelPush();
  const aw = (side ? r.left - 16 : W) - offL, cx = offL + (side ? aw / 2 + 8 : aw / 2);
  const avail = Math.max(80, L.ground - top);
  L.S = Math.min((aw * (H > W * 1.2 ? .95 : .88)) / v.w, (avail * .9) / v.h, 2.6);
  // layar tegak: kendaraan di tengah, lantai lebih luas
  if (!side && H > W * 1.2) L.ground = Math.min(L.ground, Math.round(H * .56 + v.h * L.S * .5));
  L.VX = cx - v.w * L.S / 2; L.VY = L.ground - v.h * L.S;
  dirty = 2;
}
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, W * H > 900000 ? 1.5 : 2);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  layout(); bg = renderBg();
  if (veh) { const q = qualityFor(veh.def); if (Math.abs(q - veh.Q) / veh.Q > .3) requality(q); }
}

// latar tempat cuci: dinding ubin, papan nama, lantai, saluran air
function renderBg() {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const floorY = L.ground - 6;
  let gr = g.createLinearGradient(0, 0, 0, floorY);
  gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(1, '#d8f1ff');
  g.fillStyle = gr; g.fillRect(0, 0, W, floorY);
  // dinding ubin
  const wallTop = Math.max(46, Math.min(floorY - 120, L.VY + (veh ? veh.def.h * L.S * .25 : 0)));
  g.fillStyle = '#eaf6fb'; g.fillRect(0, wallTop, W, floorY - wallTop);
  const t = 34; g.strokeStyle = 'rgba(120,170,200,.35)'; g.lineWidth = 1.5;
  for (let y = wallTop; y < floorY; y += t) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let x = (W / 2) % t; x < W; x += t) { g.beginPath(); g.moveTo(x, wallTop); g.lineTo(x, floorY); g.stroke(); }
  g.fillStyle = '#4fc3f7'; g.fillRect(0, floorY - 46, W, 10); g.fillStyle = '#29b6f6'; g.fillRect(0, floorY - 36, W, 6);
  // atap / kanopi bergaris
  g.fillStyle = '#ffffff'; g.fillRect(0, wallTop - 12, W, 12);
  const sw = 46;
  for (let x = 0, i = 0; x < W + sw; x += sw, i++) {
    g.fillStyle = i % 2 ? '#ffffff' : '#ff6b6b';
    g.beginPath(); g.moveTo(x, wallTop - 12); g.lineTo(x + sw, wallTop - 12); g.lineTo(x + sw, wallTop + 8); g.arc(x + sw / 2, wallTop + 8, sw / 2, 0, Math.PI); g.closePath(); g.fill();
  }
  // tiang sikat di kiri-kanan
  const pw = Math.min(46, W * .06);
  [[W * .03], [W * .97 - pw]].forEach(([x]) => {
    g.fillStyle = '#90a4ae'; g.fillRect(x + pw * .4, wallTop + 30, pw * .2, floorY - wallTop - 30);
    const bh = (floorY - wallTop) * .55, by = floorY - bh - 10;
    const bgr = g.createLinearGradient(x, 0, x + pw, 0); bgr.addColorStop(0, '#5c6bc0'); bgr.addColorStop(.5, '#9fa8da'); bgr.addColorStop(1, '#5c6bc0');
    VEH.rr(g, x, by, pw, bh, pw / 2); g.fillStyle = bgr; g.fill();
    g.strokeStyle = 'rgba(40,50,120,.35)'; g.lineWidth = 2;
    for (let y = by + 10; y < by + bh - 6; y += 10) { g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + pw - 4, y); g.stroke(); }
  });
  // papan nama di atas kanopi (hanya kalau ada ruang)
  const bw = Math.min(W * .5, 300), bh = 36, by = wallTop - 12 - bh - 8, bx = W / 2 - bw / 2;
  if (by > 128 && by + bh < L.VY - 6) { // tidak tertutup kendaraan
    VEH.rr(g, bx, by, bw, bh, 14); g.fillStyle = '#1565c0'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.font = '800 19px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('🫧 CUCI KENDARAAN 🫧', W / 2, by + bh / 2 + 1);
  }
  // lantai
  gr = g.createLinearGradient(0, floorY, 0, H); gr.addColorStop(0, '#b0bec5'); gr.addColorStop(1, '#78909c');
  g.fillStyle = gr; g.fillRect(0, floorY, W, H - floorY);
  g.fillStyle = 'rgba(255,255,255,.18)';
  for (let x = -40; x < W; x += 90) { g.beginPath(); g.moveTo(x, floorY); g.lineTo(x + 30, floorY); g.lineTo(x - 10, H); g.lineTo(x - 40, H); g.closePath(); g.fill(); }
  // saluran air
  const dw = Math.min(W * .4, 260); VEH.rr(g, W / 2 - dw / 2, floorY + 12, dw, 12, 6); g.fillStyle = '#455a64'; g.fill();
  g.fillStyle = '#263238'; for (let x = W / 2 - dw / 2 + 10; x < W / 2 + dw / 2 - 8; x += 14) g.fillRect(x, floorY + 14, 6, 8);
  return c;
}

// ---------- kendaraan aktif: gambar, topeng, lapisan kotor ----------
let veh = null;
function qualityFor(def) { layout(def); return Math.max(1, Math.min(2.2, L.S * DPR)); }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function drawVehicle(g, def, Q, withWheels, rot) {
  g.setTransform(Q, 0, 0, Q, PAD * Q, PAD * Q);
  def.body(g);
  if (withWheels) def.wheels.forEach(w => VEH.wheel(g, w.x, w.y, w.r, rot || 0, w.rim));
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function buildArt(def, Q) {
  const lw = Math.ceil((def.w + PAD * 2) * Q), lh = Math.ceil((def.h + PAD * 2) * Q);
  const body = mk(lw, lh), mask = mk(lw, lh);
  drawVehicle(body.getContext('2d'), def, Q, false);
  drawVehicle(mask.getContext('2d'), def, Q, true);
  return { lw, lh, body, mask };
}
function prepare(def) {
  const Q = qualityFor(def);
  const art = buildArt(def, Q);
  const gx = Math.ceil((def.w + PAD * 2) / CU), gy = Math.ceil((def.h + PAD * 2) / CU);
  // sel kisi yang tertutup kendaraan
  const md = art.mask.getContext('2d').getImageData(0, 0, art.lw, art.lh).data;
  const inMask = new Uint8Array(gx * gy), cells = [];
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
    let hit = 0;
    for (const [ox, oy] of [[.5, .5], [.15, .15], [.5, .15], [.85, .15], [.15, .5], [.85, .5], [.15, .85], [.5, .85], [.85, .85]]) {
      const px = Math.min(art.lw - 1, Math.floor((i + ox) * CU * Q)), py = Math.min(art.lh - 1, Math.floor((j + oy) * CU * Q));
      if (md[(py * art.lw + px) * 4 + 3] > 120) hit++;
    }
    if (hit >= 1) { inMask[j * gx + i] = 1; cells.push(j * gx + i); }
  }
  veh = {
    def, Q, ...art, gx, gy, inMask, cells,
    layers: { dirt: mk(art.lw, art.lh), foam: mk(art.lw, art.lh), drops: mk(art.lw, art.lh) },
    grid: new Float32Array(gx * gy), doneCount: 0, step: 0, fade: { dirt: 1, foam: 1, drops: 1 },
    stars: [], starHit: 0, gloss: -1, rot: 0, x: 0, bounce: 0, finished: false,
  };
  // kendaraan baru: buang sisa status kendaraan sebelumnya (bug: tidak bisa menyemprot setelah ganti kendaraan)
  stepBusy = false; hintAt = 0; ptr.down = false; ptr.id = null;
  makeDirt(); resetGrid(1); layout(); dirty = 2;
}
// ubah resolusi lapisan tanpa menghapus kemajuan (misal saat HP diputar)
function requality(Q) {
  const art = buildArt(veh.def, Q);
  for (const k of Object.keys(veh.layers)) { const n = mk(art.lw, art.lh); n.getContext('2d').drawImage(veh.layers[k], 0, 0, art.lw, art.lh); veh.layers[k] = n; }
  Object.assign(veh, art, { Q }); dirty = 2;
}
function rnd(a, b) { return a + Math.random() * (b - a); }
function pickCell(lowBias) {
  const cs = veh.cells; let best = cs[(Math.random() * cs.length) | 0];
  if (lowBias) { const b2 = cs[(Math.random() * cs.length) | 0]; if (Math.floor(b2 / veh.gx) > Math.floor(best / veh.gx)) best = b2; }
  return { x: (best % veh.gx + .5) * CU, y: (Math.floor(best / veh.gx) + .5) * CU }; // unit lapisan (termasuk PAD)
}
function clipToMask(g) { g.save(); g.globalCompositeOperation = 'destination-in'; g.drawImage(veh.mask, 0, 0); g.restore(); }
function makeDirt() {
  const c = veh.layers.dirt, g = c.getContext('2d'), Q = veh.Q;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = 'rgba(128,98,66,.55)'; g.fillRect(0, 0, c.width, c.height); // debu tipis merata
  const muds = ['rgba(98,68,40,.92)', 'rgba(122,88,54,.9)', 'rgba(84,58,34,.9)'];
  const n = Math.round(veh.cells.length / 9) + 14;
  for (let k = 0; k < n; k++) {
    const p = pickCell(true), col = muds[k % 3];
    g.fillStyle = col;
    const m = 3 + (Math.random() * 5 | 0), base = rnd(8, 22);
    for (let i = 0; i < m; i++) { g.beginPath(); g.arc((p.x + rnd(-base, base)) * Q, (p.y + rnd(-base * .7, base * .7)) * Q, rnd(base * .4, base) * Q, 0, TAU); g.fill(); }
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc((p.x + rnd(-base * 2.2, base * 2.2)) * Q, (p.y + rnd(-base * 1.6, base * 1.6)) * Q, rnd(1.5, 4) * Q, 0, TAU); g.fill(); }
  }
  // cipratan dari roda
  veh.def.wheels.forEach(w => {
    for (let i = 0; i < 18; i++) { const a = rnd(Math.PI * .95, Math.PI * 1.9), d = w.r * rnd(.9, 1.6); g.fillStyle = muds[i % 3]; g.beginPath(); g.arc((w.x + PAD + Math.cos(a) * d) * Q, (w.y + PAD + Math.sin(a) * d) * Q, rnd(4, 11) * Q, 0, TAU); g.fill(); }
  });
  clipToMask(g);
  veh.layers.foam.getContext('2d').clearRect(0, 0, c.width, c.height);
  veh.layers.drops.getContext('2d').clearRect(0, 0, c.width, c.height);
}
function resetGrid(v) {
  veh.grid.fill(0); veh.cells.forEach(i => { veh.grid[i] = v; }); veh.doneCount = 0;
}
function cellDone(val) { const st = STEPS[veh.step]; return st.mode === 'add' ? val >= .9 : val <= .08; }
function progress() { return veh.cells.length ? veh.doneCount / veh.cells.length : 1; }

function bubble(g, x, y, r) {
  g.beginPath(); g.arc(x, y, r, 0, TAU);
  const gr = g.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.7, '#f3fbff'); gr.addColorStop(1, '#bfe6ff');
  g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(1, r * .12); g.strokeStyle = 'rgba(120,190,240,.7)'; g.stroke();
  g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .22, 0, TAU); g.fillStyle = '#fff'; g.fill();
}
function drop(g, x, y, r) {
  g.beginPath(); g.moveTo(x, y - r * 1.6); g.bezierCurveTo(x + r * .9, y - r * .4, x + r, y + r, x, y + r); g.bezierCurveTo(x - r, y + r, x - r * .9, y - r * .4, x, y - r * 1.6); g.closePath();
  g.fillStyle = 'rgba(120,200,255,.75)'; g.fill(); g.lineWidth = Math.max(1, r * .18); g.strokeStyle = 'rgba(40,120,200,.7)'; g.stroke();
  g.beginPath(); g.arc(x - r * .3, y, r * .25, 0, TAU); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill();
}
// sprite siap pakai: jauh lebih cepat daripada menggambar gradien satu per satu (penting di HP)
const SPR = {};
function sprite(kind, r) {
  const k = kind + Math.max(2, Math.round(r));
  if (SPR[k]) return SPR[k];
  const rr = Math.max(2, Math.round(r)), pad = Math.ceil(rr * .3) + 2, size = rr * 2 + pad * 2 + (kind === 'drop' ? rr : 0);
  const c = mk(size, size), g = c.getContext('2d'), cx = size / 2, cy = size / 2 + (kind === 'drop' ? rr * .3 : 0);
  if (kind === 'drop') drop(g, cx, cy, rr); else bubble(g, cx, cy, rr);
  return (SPR[k] = c);
}
function stamp(g, kind, x, y, r) { const c = sprite(kind, r); g.drawImage(c, x - c.width / 2, y - c.height / 2); }
function makeDrops() {
  const c = veh.layers.drops, g = c.getContext('2d'), Q = veh.Q;
  g.clearRect(0, 0, c.width, c.height);
  const n = Math.round(veh.cells.length / 2.2);
  for (let k = 0; k < n; k++) { const p = pickCell(false); stamp(g, 'drop', (p.x + rnd(-4, 4)) * Q, (p.y + rnd(-4, 4)) * Q, rnd(3, 6.5) * Q); }
  clipToMask(g);
}
function fillFoamRest() {
  const g = veh.layers.foam.getContext('2d'), Q = veh.Q;
  veh.cells.forEach(i => { if (veh.grid[i] < .9) { const x = (i % veh.gx + .5) * CU, y = (Math.floor(i / veh.gx) + .5) * CU; for (let k = 0; k < 2; k++) stamp(g, 'bub', (x + rnd(-6, 6)) * Q, (y + rnd(-6, 6)) * Q, rnd(6, 11) * Q); } });
  clipToMask(g);
}
function makeStars() {
  veh.stars = []; veh.starHit = 0;
  const want = 5; let guard = 0;
  while (veh.stars.length < want && guard++ < 400) {
    const p = pickCell(false), minD = Math.min(veh.def.w, 300) / 4;
    if (veh.stars.every(s => Math.hypot(s.x - p.x, s.y - p.y) > minD)) veh.stars.push({ x: p.x, y: p.y, hit: false, t: Math.random() * 6, pop: 0 });
  }
}

// ---------- kuas: menyemprot, menyabun, meniup ----------
const BR = 30; // jari-jari kuas (unit) — besar supaya mudah untuk anak
function applyBrush(ux, uy, str) {
  const st = STEPS[veh.step]; if (!st.layer) return;
  dirty = 2;
  const Q = veh.Q, R = BR * Q, lx = ux * Q, ly = uy * Q;
  const g = veh.layers[st.layer].getContext('2d');
  if (st.mode === 'remove') {
    g.save(); g.globalCompositeOperation = 'destination-out';
    const gr = g.createRadialGradient(lx, ly, R * .25, lx, ly, R);
    gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, str * 1.25)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.fill(); g.restore();
  } else {
    for (let k = 0; k < 3; k++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * BR * .8; stamp(g, 'bub', lx + Math.cos(a) * d * Q, ly + Math.sin(a) * d * Q, rnd(6, 13) * Q); }
  }
  // kisi
  const i0 = Math.max(0, Math.floor((ux - BR) / CU)), i1 = Math.min(veh.gx - 1, Math.floor((ux + BR) / CU));
  const j0 = Math.max(0, Math.floor((uy - BR) / CU)), j1 = Math.min(veh.gy - 1, Math.floor((uy + BR) / CU));
  let changed = false;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = j * veh.gx + i; if (!veh.inMask[k]) continue;
    const d = Math.hypot((i + .5) * CU - ux, (j + .5) * CU - uy) / BR; if (d >= 1) continue;
    const f = 1 - d * d, before = cellDone(veh.grid[k]);
    veh.grid[k] = st.mode === 'add' ? Math.min(1, veh.grid[k] + str * 1.1 * f) : Math.max(0, veh.grid[k] - str * 1.1 * f);
    const after = cellDone(veh.grid[k]);
    if (after !== before) { veh.doneCount += after ? 1 : -1; changed = true; if (after) settle(g, st, i, j); }
  }
  if (st.mode === 'add') { // busa tidak keluar dari badan kendaraan
    g.save(); g.globalCompositeOperation = 'destination-in';
    const x0 = Math.max(0, lx - R - 20 * Q) | 0, y0 = Math.max(0, ly - R - 20 * Q) | 0, w = Math.min(veh.lw - x0, R * 2 + 40 * Q) | 0, h = Math.min(veh.lh - y0, R * 2 + 40 * Q) | 0;
    if (w > 0 && h > 0) { g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.drawImage(veh.mask, 0, 0); }
    g.restore();
  }
  if (changed) { lastProgress = performance.now(); updateRing(); if (progress() >= DONE_AT) finishStep(); }
}
// sel yang sudah dihitung bersih/berbusa juga benar-benar bersih/berbusa di layar
function settle(g, st, i, j) {
  const Q = veh.Q, x = (i + .5) * CU * Q, y = (j + .5) * CU * Q;
  if (st.mode === 'remove') {
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    g.beginPath(); g.arc(x, y, CU * .8 * Q, 0, TAU); g.fill(); g.restore();
  } else stamp(g, 'bub', x + rnd(-2, 2) * Q, y + rnd(-2, 2) * Q, CU * .85 * Q);
}
// sisa terakhir: kumpulan sel yang belum selesai, untuk ditandai lingkaran berkedip
let leftT = 0, leftSpots = [];
function remainingSpots() {
  const now = performance.now(); if (now - leftT < 250) return leftSpots; leftT = now;
  const out = [];
  for (const c of veh.cells) {
    if (cellDone(veh.grid[c])) continue;
    const x = (c % veh.gx + .5) * CU, y = (Math.floor(c / veh.gx) + .5) * CU;
    const near = out.find(p => Math.hypot(p.x - x, p.y - y) < 34);
    if (near) { near.n++; near.sx += x; near.sy += y; } else if (out.length < 12) out.push({ x, y, n: 1, sx: x, sy: y });
  }
  return (leftSpots = out.map(p => ({ x: p.sx / p.n, y: p.sy / p.n, n: p.n })));
}
function drawSpots(t, x0, y0) {
  const st = STEPS[veh.step]; if (!st.layer || stepBusy || phase !== 'wash' || progress() < .9) return;
  const k = .5 + .5 * Math.sin(t * 6);
  for (const p of remainingSpots()) {
    const q = { x: x0 + p.x * L.S, y: y0 + p.y * L.S }, r = Math.max(18, (14 + Math.min(4, p.n) * 4) * L.S) * (1 + k * .12);
    ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,225,77,${.55 + k * .4})`; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
}
function overVehicle(ux, uy) {
  const i = Math.floor(ux / CU), j = Math.floor(uy / CU);
  for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < veh.gx && jj < veh.gy && veh.inMask[jj * veh.gx + ii]) return true; }
  return false;
}

// ---------- alur permainan ----------
let phase = 'idle'; // idle | enter | wash | celebrate | exit
let driveT = 0, nextDef = null, lastProgress = performance.now(), hintAt = 0, stepBusy = false;
function setStep(i) {
  veh.step = i; stepBusy = false; dirty = 2;
  const st = STEPS[i];
  if (st.layer === 'drops') makeDrops();
  if (st.mode === 'tap') makeStars();
  else resetGrid(st.mode === 'add' ? 0 : 1);
  renderTray(); updateRing();
  tip(st.icon, st.tip); say(st.say);
  lastProgress = performance.now();
}
function finishStep() {
  if (stepBusy) return; stepBusy = true;
  const st = STEPS[veh.step];
  S.stepDone(); stopTool();
  if (st.id === 'sabun') fillFoamRest();
  if (st.mode === 'remove') veh.fade[st.layer] = .999; // memudar sisa lapisan
  const sx = L.VX + veh.def.w * L.S / 2, sy = L.VY + veh.def.h * L.S * .4;
  burst(sx, sy, 22);
  toast(PRAISE[(Math.random() * PRAISE.length) | 0] + ' ' + st.icon, 1100);
  const v = veh;
  setTimeout(() => { if (phase !== 'wash' || veh !== v) return; if (veh.step < STEPS.length - 1) setStep(veh.step + 1); }, 900);
}
function finishVehicle() {
  phase = 'celebrate'; veh.finished = true; veh.gloss = 0; stopTool();
  const id = veh.def.id; D.washed[id] = (D.washed[id] || 0) + 1; D.total = (D.total || 0) + 1; store.save();
  renderTray(); updatePickBtn(); renderPick();
  S.fanfare(); setTimeout(() => (id === 'pemadam' || id === 'polisi' || id === 'ambulans') ? S.siren() : S.honk(), 700);
  confetti(); $('tip').classList.remove('show');
  say(`Hore! ${veh.def.say} sudah bersih dan mengkilap!`);
  const all = LIST.every(v => D.washed[v.id]);
  const vv = veh;
  setTimeout(() => {
    if (phase !== 'celebrate' || veh !== vv) return;
    $('doneTitle').textContent = 'Bersih! Kinclong!';
    $('doneBig').textContent = veh.def.emoji + '✨';
    $('doneText').textContent = all && !D.allShown ? `${veh.def.name} sudah bersih. Semua ${LIST.length} kendaraan sudah pernah kamu cuci, hebat!` : `${veh.def.name} sudah bersih. Sudah dicuci ${D.washed[id]} kali.`;
    if (all && !D.allShown) { D.allShown = true; store.save(); $('doneBig').textContent = '🏆'; }
    showOv('done');
  }, 2600);
}
function startVehicle(def) {
  prepare(def); D.cur = def.id; store.save(); updatePickBtn(); renderPick();
  phase = 'enter'; driveT = 0; veh.x = -(W / 2 + def.w * L.S); S.loop('engine', true);
  renderTray(); updateRing();
  $('tip').classList.remove('show');
}
function arrive() {
  phase = 'wash'; S.loop('engine', false); veh.x = 0;
  S.honk();
  say(`Wah, ${veh.def.say} kotor sekali! Ayo kita cuci!`);
  veh.step = 0; stepBusy = false; renderTray();
  const v = veh;
  setTimeout(() => { if (phase === 'wash' && veh === v) setStep(0); }, 300);
}
function leaveTo(def) {
  hideOv('done'); if (!isWide()) setPanel(false);
  if (!veh || phase === 'idle') { startVehicle(def); return; }
  nextDef = def; phase = 'exit'; driveT = 0; stopTool(); S.loop('engine', true); $('tip').classList.remove('show');
}
function nextVehicle() {
  const i = LIST.indexOf(veh.def);
  // utamakan kendaraan yang belum pernah dicuci
  for (let k = 1; k <= LIST.length; k++) { const d = LIST[(i + k) % LIST.length]; if (!D.washed[d.id]) return d; }
  return LIST[(i + 1) % LIST.length];
}

// ---------- input ----------
const ptr = { x: -999, y: -999, down: false, id: null, ux: 0, uy: 0, moved: false, type: 'mouse', inside: false };
function toUnits(sx, sy) { return { ux: (sx - L.VX - veh.x) / L.S + PAD, uy: (sy - L.VY - veh.bounce) / L.S + PAD }; }
let squeakT = 0, popT = 0;
function strokeTo(sx, sy, first) {
  const st = STEPS[veh.step]; const p = toUnits(sx, sy);
  if (!first) {
    const dx = p.ux - ptr.ux, dy = p.uy - ptr.uy, dist = Math.hypot(dx, dy), stepLen = BR / 3, n = Math.min(40, Math.ceil(dist / stepLen));
    for (let k = 1; k <= n; k++) { if (phase !== 'wash' || stepBusy) break; applyBrush(ptr.ux + dx * k / n, ptr.uy + dy * k / n, .32); }
    if (dist > 2) {
      const t = performance.now();
      if (st.tool === 'sponge' && t - squeakT > 160 && overVehicle(p.ux, p.uy)) { squeakT = t; S.squeak(); }
      if (st.tool === 'sponge' && t - popT > 90) { popT = t; spawnBubbles(sx, sy, 1); }
    }
  } else if (phase === 'wash' && !stepBusy) applyBrush(p.ux, p.uy, .32);
  ptr.ux = p.ux; ptr.uy = p.uy;
}
function toolActive() { return phase === 'wash' && veh && !stepBusy && STEPS[veh.step].layer; }
function stopTool() { S.loop('water', false); S.loop('blower', false); }
cv.addEventListener('pointerdown', (e) => {
  if (ptr.down && e.pointerId !== ptr.id) return;
  S.initAudio(); ptr.type = e.pointerType;
  ptr.down = true; ptr.id = e.pointerId; ptr.x = e.clientX; ptr.y = e.clientY; ptr.inside = true;
  try { cv.setPointerCapture(e.pointerId); } catch (_) { }
  lastProgress = Math.max(lastProgress, performance.now() - 3000); hintAt = 0;
  if (!veh) return;
  if (phase === 'wash' && STEPS[veh.step].mode === 'tap') { tapStar(e.clientX, e.clientY); return; }
  if (toolActive()) { strokeTo(e.clientX, e.clientY, true); const t = STEPS[veh.step].tool; S.loop(t === 'blower' ? 'blower' : 'water', t !== 'sponge'); }
  else if (phase === 'celebrate' || (phase === 'wash' && stepBusy)) { const p = toUnits(e.clientX, e.clientY); if (overVehicle(p.ux, p.uy)) { S.honk(); veh.bounce = -8; } }
});
cv.addEventListener('pointermove', (e) => {
  if (ptr.down && e.pointerId !== ptr.id) return;
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.inside = true;
  if (ptr.down && toolActive()) strokeTo(e.clientX, e.clientY, false);
  else if (veh) { const p = toUnits(e.clientX, e.clientY); ptr.ux = p.ux; ptr.uy = p.uy; }
});
function up(e) { if (e.pointerId !== ptr.id) return; ptr.down = false; ptr.id = null; stopTool(); if (e.pointerType !== 'mouse') ptr.inside = false; }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', (e) => { if (!ptr.down) ptr.inside = false; });

function tapStar(sx, sy) {
  if (stepBusy) return;
  const p = toUnits(sx, sy); let best = null, bd = 1e9;
  veh.stars.forEach(s => { if (s.hit) return; const d = Math.hypot(s.x - p.ux, s.y - p.uy); if (d < bd) { bd = d; best = s; } });
  if (best && bd < 60) {
    best.hit = true; best.pop = 1; S.star(veh.starHit++);
    const q = toScreen(best.x, best.y); burst(q.x, q.y, 16, true);
    veh.doneCount = veh.starHit; updateRing(); lastProgress = performance.now();
    if (veh.starHit >= veh.stars.length) { stepBusy = true; S.stepDone(); const v = veh; setTimeout(() => { if (veh === v && phase === 'wash') finishVehicle(); }, 500); }
  } else { const q = toScreen(p.ux, p.uy); spawnSparkle(q.x, q.y); }
}
function toScreen(ux, uy) { return { x: L.VX + veh.x + (ux - PAD) * L.S, y: L.VY + veh.bounce + (uy - PAD) * L.S }; }

// ---------- partikel ----------
let parts = [];
const COLS = ['#ff5b5b', '#ffa23a', '#ffe14d', '#5fd36a', '#4aa8ff', '#b77bff', '#ff6fa8'];
function burst(x, y, n, gold) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 2 + Math.random() * 4; parts.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .12, life: 40 + Math.random() * 20, c: gold ? '#ffe14d' : COLS[i % COLS.length], r: 3 + Math.random() * 3 }); } }
function confetti() { for (let i = 0; i < 150; i++) parts.push({ k: 'conf', x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, g: .04, life: 260, c: COLS[i % COLS.length], r: 4 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 }); }
function spawnBubbles(x, y, n) { for (let i = 0; i < n; i++) parts.push({ k: 'bub', x: x + rnd(-20, 20), y: y + rnd(-10, 10), vx: rnd(-.4, .4), vy: rnd(-1.6, -.6), g: -.01, life: rnd(40, 80), r: rnd(4, 10) }); }
function spawnSparkle(x, y) { parts.push({ k: 'spark', x, y, vx: 0, vy: 0, g: 0, life: 30, r: 14 }); }
function spray(sx, sy, kind) {
  if (parts.length > 400) return;
  if (kind === 'water') {
    for (let i = 0; i < 3; i++) { const a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(2, 5); parts.push({ k: 'water', x: sx + rnd(-8, 8), y: sy + rnd(-8, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .25, life: rnd(18, 32), r: rnd(1.5, 3.2) }); }
  } else if (kind === 'wind') {
    parts.push({ k: 'wind', x: sx - 30, y: sy + rnd(-18, 18), vx: rnd(4, 7), vy: rnd(-.5, .5), g: 0, life: 22, r: rnd(14, 26) });
    if (Math.random() < .5) parts.push({ k: 'water', x: sx + rnd(-14, 14), y: sy + rnd(-14, 14), vx: rnd(3, 7), vy: rnd(-2, 1), g: .15, life: rnd(16, 26), r: rnd(1.5, 3) });
  }
}
function drawParts(dt) {
  const kf = Math.min(3, dt * 60);
  parts = parts.filter(p => (p.life -= kf) > 0 && p.y < H + 40 && p.y > -H);
  for (const p of parts) {
    p.vy += p.g * kf; p.x += p.vx * kf; p.y += p.vy * kf;
    const a = Math.min(1, p.life / 20); ctx.globalAlpha = a;
    if (p.k === 'star') { ctx.fillStyle = p.c; star4(p.x, p.y, p.r * 1.6); }
    else if (p.k === 'conf') { p.rot += p.vr * kf; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); ctx.restore(); }
    else if (p.k === 'bub') { ctx.globalAlpha = a * .9; stamp(ctx, 'bub', p.x, p.y, p.r); }
    else if (p.k === 'water') { ctx.fillStyle = '#5ec0ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    else if (p.k === 'wind') { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + p.r * .5, p.y - 6, p.x + p.r, p.y); ctx.stroke(); }
    else if (p.k === 'spark') { ctx.fillStyle = '#fff6a8'; star4(p.x, p.y, p.r * (1 - p.life / 30) + 4); }
  }
  ctx.globalAlpha = 1;
}
function star4(x, y, r) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * .38 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }

// ---------- alat di ujung jari ----------
function drawTool(t) {
  const st = STEPS[veh.step]; if (!st.layer || !(ptr.down || (ptr.inside && ptr.type === 'mouse'))) return;
  const x = ptr.x, y = ptr.y, on = ptr.down && toolActive();
  ctx.save();
  if (st.tool === 'hose') {
    const nx = x + 70, ny = y - 86;
    if (on) {
      const gr = ctx.createLinearGradient(nx, ny, x, y); gr.addColorStop(0, 'rgba(160,220,255,.95)'); gr.addColorStop(1, 'rgba(160,220,255,.35)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(nx - 6, ny + 4); ctx.lineTo(nx + 4, ny + 8); ctx.lineTo(x + 18, y + 6); ctx.lineTo(x - 16, y - 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(200,235,255,.6)'; ctx.beginPath(); ctx.ellipse(x, y, 22, 14, 0, 0, TAU); ctx.fill();
      spray(x, y, 'water');
    }
    ctx.translate(nx, ny); ctx.rotate(-.75);
    VEH.rr(ctx, -10, -8, 46, 18, 8); ctx.fillStyle = '#ffca28'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#8d6e00'; ctx.stroke();
    VEH.rr(ctx, 22, 6, 14, 34, 6); ctx.fillStyle = '#ffa000'; ctx.fill(); ctx.stroke();
    VEH.rr(ctx, -18, -5, 10, 12, 3); ctx.fillStyle = '#90a4ae'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(36, 30); ctx.quadraticCurveTo(70, 60, 60, 120); ctx.lineWidth = 9; ctx.strokeStyle = '#43a047'; ctx.stroke();
  } else if (st.tool === 'sponge') {
    ctx.translate(x, y); ctx.rotate(Math.sin(t * 8) * (on ? .15 : .05));
    VEH.rr(ctx, -34, -22, 68, 44, 14); ctx.fillStyle = '#ffd54f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#c79a00'; ctx.stroke();
    VEH.rr(ctx, -34, 8, 68, 14, 7); ctx.fillStyle = '#66bb6a'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(180,130,0,.45)';
    [[-18, -8], [-2, -12], [14, -6], [-10, 0], [8, 2], [22, -12]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 3, 0, TAU); ctx.fill(); });
  } else if (st.tool === 'blower') {
    const bx = x - 64, by = y - 10;
    if (on) spray(x, y, 'wind');
    ctx.translate(bx, by);
    VEH.rr(ctx, -30, -18, 52, 36, 14); ctx.fillStyle = '#ab47bc'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#6a1b9a'; ctx.stroke();
    VEH.rr(ctx, 18, -10, 30, 20, 6); ctx.fillStyle = '#ce93d8'; ctx.fill(); ctx.stroke();
    VEH.rr(ctx, -18, 14, 16, 34, 6); ctx.fillStyle = '#8e24aa'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-6, 0, 9, 0, TAU); ctx.fillStyle = '#f3e5f5'; ctx.fill();
  }
  ctx.restore();
}

// ---------- gambar tiap frame ----------
function drawLayer(c, alpha, x, y) { if (alpha <= 0) return; ctx.globalAlpha = alpha; ctx.drawImage(c, x, y, veh.lw / veh.Q * L.S, veh.lh / veh.Q * L.S); ctx.globalAlpha = 1; }
let glossCv = null;
function drawGloss(x, y) {
  if (veh.gloss < 0 || veh.gloss > 1) return;
  if (!glossCv || glossCv.width !== veh.lw || glossCv.height !== veh.lh) glossCv = mk(veh.lw, veh.lh);
  const g = glossCv.getContext('2d'); g.clearRect(0, 0, veh.lw, veh.lh);
  const cx = -veh.lw * .3 + veh.gloss * veh.lw * 1.6;
  const gr = g.createLinearGradient(cx - 120, 0, cx + 120, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.save(); g.translate(cx, 0); g.transform(1, 0, -.5, 1, 0, 0); g.translate(-cx, 0); g.fillStyle = gr; g.fillRect(cx - 120, 0, 240 + veh.lh, veh.lh); g.restore();
  clipToMask(g); drawLayer(glossCv, 1, x, y);
}
function drawStars(t, x, y) {
  for (const s of veh.stars) {
    const q = { x: x + s.x * L.S, y: y + s.y * L.S };
    if (s.hit) { if (s.pop > 0) { s.pop -= .04; ctx.globalAlpha = Math.max(0, s.pop); ctx.fillStyle = '#fff'; star4(q.x, q.y, 30 * (2 - s.pop)); ctx.globalAlpha = 1; } continue; }
    const k = 1 + Math.sin(t * 5 + s.t) * .18, r = Math.max(16, 22 * Math.min(1.4, L.S)) * k;
    ctx.fillStyle = 'rgba(255,240,120,.35)'; ctx.beginPath(); ctx.arc(q.x, q.y, r * 1.25, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe14d'; star4(q.x, q.y, r); ctx.fillStyle = '#fff'; star4(q.x, q.y, r * .45);
  }
}
function drawHint(t) {
  if (phase !== 'wash' || stepBusy || ptr.down || anyOv()) return;
  const now = performance.now();
  if (now - lastProgress < (progress() >= .9 ? 3500 : 7000)) { hintAt = 0; return; }
  if (!hintAt) {
    hintAt = now; S.hint();
    const st = STEPS[veh.step];
    if (st.mode === 'tap') { const s = veh.stars.find(z => !z.hit); hint.u = s ? { ux: s.x, uy: s.y } : null; }
    else { const left = veh.cells.filter(i => !cellDone(veh.grid[i])); const c = left[(Math.random() * left.length) | 0]; hint.u = c != null ? { ux: (c % veh.gx + .5) * CU, uy: (Math.floor(c / veh.gx) + .5) * CU } : null; }
    tip(st.icon, st.tip); if (Math.random() < .5) say(st.say);
  }
  if (now - hintAt > 4500) { lastProgress = now - 2500; return; }
  if (!hint.u) return;
  const q = toScreen(hint.u.ux, hint.u.uy), k = (now - hintAt) / 1000;
  const ox = STEPS[veh.step].mode === 'tap' ? 0 : Math.sin(k * 5) * 26;
  ctx.font = '44px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText('👆', q.x + ox, q.y + 6 + Math.abs(Math.sin(k * 4)) * 8);
}
const hint = { u: null };
let last = performance.now(), dirty = 2;
function busy() {
  if (!veh) return false;
  return dirty > 0 || ptr.down || parts.length || phase !== 'wash' || veh.step === 4 || (veh.step < 4 && progress() >= .9) || veh.gloss >= 0 || Math.abs(veh.bounce) > .05 ||
    veh.fade.dirt % 1 || veh.fade.foam % 1 || veh.fade.drops % 1 || (ptr.inside && ptr.type === 'mouse') || hintAt || performance.now() - lastProgress > 6500;
}
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  update(dt);
  if (!busy()) { requestAnimationFrame(frame); return; } // tidak ada yang berubah: hemat baterai
  if (dirty > 0) dirty--;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (bg) ctx.drawImage(bg, 0, 0); else ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (veh) {
    const x = L.VX + veh.x - PAD * L.S, y = L.VY + veh.bounce - PAD * L.S;
    // genangan & bayangan
    const cx = L.VX + veh.x + veh.def.w * L.S / 2;
    ctx.fillStyle = 'rgba(30,50,70,.25)'; ctx.beginPath(); ctx.ellipse(cx, L.ground + 2, veh.def.w * L.S * .52, 10 * Math.min(1.5, L.S), 0, 0, TAU); ctx.fill();
    if (veh.step > 0 || phase === 'celebrate') { ctx.fillStyle = 'rgba(120,200,255,.35)'; ctx.beginPath(); ctx.ellipse(cx, L.ground + 6, veh.def.w * L.S * .62, 12 * Math.min(1.5, L.S), 0, 0, TAU); ctx.fill(); }
    ctx.drawImage(veh.body, x, y, veh.lw / veh.Q * L.S, veh.lh / veh.Q * L.S);
    for (const w of veh.def.wheels) VEH.wheel(ctx, L.VX + veh.x + w.x * L.S, L.VY + veh.bounce + w.y * L.S, w.r * L.S, veh.rot, w.rim);
    const st = veh.step;
    drawLayer(veh.layers.dirt, st === 0 ? veh.fade.dirt : 0, x, y);
    drawLayer(veh.layers.foam, st === 1 || st === 2 ? (st === 2 ? veh.fade.foam : 1) : 0, x, y);
    drawLayer(veh.layers.drops, st === 3 ? veh.fade.drops : 0, x, y);
    if (st === 4 && phase === 'wash') drawStars(t / 1000, x, y);
    drawSpots(t / 1000, x, y);
    drawGloss(x, y);
    if (phase === 'wash') drawTool(t / 1000);
    drawHint(t / 1000);
  }
  drawParts(dt);
  requestAnimationFrame(frame);
}
function update(dt) {
  if (!veh) return;
  // sisa lapisan memudar setelah langkah selesai
  for (const k of ['dirt', 'foam', 'drops']) if (veh.fade[k] < 1) veh.fade[k] = Math.max(0, veh.fade[k] - dt * 2);
  if (veh.gloss >= 0) { veh.gloss += dt * .8; if (veh.gloss > 1.05) veh.gloss = veh.finished && phase === 'celebrate' ? -1 : -1; }
  veh.bounce *= Math.pow(.02, dt);
  if (phase === 'enter' || phase === 'exit') {
    driveT += dt;
    const speed = Math.max(W, 600) * .75; const before = veh.x;
    if (phase === 'enter') {
      veh.x = Math.min(0, veh.x + speed * dt * Math.max(.25, Math.min(1, -veh.x / (W * .35))));
      veh.bounce = Math.sin(driveT * 18) * 1.5;
      if (veh.x >= -0.5) arrive();
    } else {
      veh.x += speed * dt * Math.min(1.6, .35 + driveT);
      veh.bounce = Math.sin(driveT * 18) * 1.5;
      if (L.VX + veh.x > W + 20) { const d = nextDef; nextDef = null; startVehicle(d); }
    }
    veh.rot += (veh.x - before) / (L.S * 40);
    S.loopRate('engine', Math.min(1, Math.abs(veh.x - before) / (dt * speed + 1e-6)));
  }
  // menekan di tempat tetap membersihkan
  if (ptr.down && toolActive()) {
    const p = toUnits(ptr.x, ptr.y);
    applyBrush(p.ux, p.uy, Math.min(.2, dt * 4));
    if (STEPS[veh.step].tool === 'hose' && Math.random() < dt * 6) S.drip();
  }
}

// ---------- panel langkah (bawah) ----------
function renderTray() {
  const el = $('steps'); el.innerHTML = '';
  STEPS.forEach((st, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'step';
    const cur = veh && i === veh.step && phase === 'wash', done = veh && (i < veh.step || veh.finished);
    if (cur) b.classList.add('cur'); if (done) b.classList.add('done');
    b.innerHTML = `<span class="ring"><i>${st.icon}</i></span><b>${st.name}</b>`;
    b.title = st.name;
    b.addEventListener('click', () => {
      S.initAudio();
      if (!veh || phase !== 'wash') return;
      if (i === veh.step) { tip(st.icon, st.tip); say(st.say); }
      else if (i < veh.step || veh.finished) { S.click(); toast('Sudah ' + st.icon, 900); }
      else { S.wrong(); const c = STEPS[veh.step]; toast(`Nanti dulu, ${c.name.toLowerCase()} dulu ya ${c.icon}`, 1600); say(`Nanti dulu, ${c.name.toLowerCase()} dulu ya`); }
    });
    el.appendChild(b);
  });
  updateRing();
}
function updateRing() {
  const b = $('steps').querySelector('.step.cur'); if (!b || !veh) return;
  const st = STEPS[veh.step];
  const p = st.mode === 'tap' ? (veh.stars.length ? veh.starHit / veh.stars.length : 0) : Math.min(1, progress() / DONE_AT);
  b.style.setProperty('--p', Math.round(p * 100));
}

// ---------- pilih kendaraan ----------
const thumbs = {};
function thumb(def) {
  if (thumbs[def.id]) return thumbs[def.id];
  const q = Math.min(150 / (def.w + PAD * 2), 96 / (def.h + PAD * 2)), c = mk(Math.ceil((def.w + PAD * 2) * q), Math.ceil((def.h + PAD * 2) * q));
  drawVehicle(c.getContext('2d'), def, q, true, 0);
  return (thumbs[def.id] = c.toDataURL());
}
function updatePickBtn() {
  const n = LIST.filter(v => D.washed[v.id]).length;
  $('cntWashed').textContent = n; $('cntAll').textContent = LIST.length;
}
function renderPick() {
  const grid = $('pickGrid'); grid.innerHTML = '';
  LIST.forEach(def => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vc' + (veh && veh.def === def ? ' on' : '');
    const n = D.washed[def.id] || 0;
    b.innerHTML = `<span class="vt" style="background-image:url(${thumb(def)})"></span><b>${def.name}</b><small>${n ? '⭐ dicuci ' + n + 'x' : 'Belum dicuci'}</small>`;
    b.addEventListener('click', () => { S.initAudio(); S.click(); say(def.say); if (veh && veh.def === def && phase !== 'celebrate') { if (!isWide()) setPanel(false); return; } leaveTo(def); });
    grid.appendChild(b);
  });
  $('pickDone').textContent = `${LIST.filter(v => D.washed[v.id]).length}/${LIST.length}`;
}
function setPanel(open) { document.body.classList.toggle('panel', open); if (open) stopTool(); resize(); }
function openPick() { renderPick(); setPanel(true); $('pickSec').scrollIntoView({ block: 'start' }); }
function showOv(id) { $(id).hidden = false; dirty = 2; stopTool(); ptr.down = false; }
function hideOv(id) { $(id).hidden = true; dirty = 2; }
function anyOv() { return !$('done').hidden || !started; }
function washAgain() { hideOv('done'); const d = veh.def; prepare(d); phase = 'wash'; veh.x = 0; setStep(0); renderTray(); if (!isWide()) setPanel(false); }
$('btnPanel').addEventListener('click', () => { S.initAudio(); S.click(); setPanel(!document.body.classList.contains('panel')); });
$('closePanel').addEventListener('click', () => setPanel(false));
$('btnAgain').addEventListener('click', () => { S.click(); if (phase === 'wash' || phase === 'celebrate') washAgain(); });
$('btnPhoto').addEventListener('click', () => { const a = document.createElement('a'); a.download = 'cuci-kendaraan.png'; a.href = cv.toDataURL('image/png'); a.click(); toast('Foto tersimpan 📸'); });
$('optSpeak').checked = D.speak !== false;
$('optSpeak').addEventListener('change', (e) => { D.speak = e.target.checked; store.save(); if (!D.speak && window.speechSynthesis) speechSynthesis.cancel(); });
$('doneNext').addEventListener('click', () => { S.click(); leaveTo(nextVehicle()); });
$('doneAgain').addEventListener('click', () => { S.click(); washAgain(); });
$('donePick').addEventListener('click', () => { hideOv('done'); openPick(); });
$('btnHorn').addEventListener('click', () => { S.initAudio(); if (!veh) return; const id = veh.def.id; (id === 'pemadam' || id === 'polisi' || id === 'ambulans') ? S.siren() : S.honk(); veh.bounce = -8; });

// ---------- tombol atas ----------
const muteUi = () => { $('btnMute').querySelector('.e').textContent = S.audio.muted ? '🔇' : '🔊'; $('btnMute').classList.toggle('off', S.audio.muted); };
S.setMuted(!!D.muted); muteUi();
$('btnMute').addEventListener('click', () => { S.initAudio(); S.setMuted(!S.audio.muted); D.muted = S.audio.muted; store.save(); muteUi(); if (S.audio.muted) S.stopLoops(); toast(S.audio.muted ? '🔇 Suara mati' : '🔊 Suara nyala', 1200); });

// ---------- mulai ----------
$('btnStart').addEventListener('click', () => {
  S.initAudio(); started = true; $('start').classList.add('hide');
  const def = veh ? veh.def : LIST[0];
  phase = 'idle'; startVehicle(def);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (document.body.classList.contains('panel')) setPanel(false); }
  else if ('pPgG'.includes(e.key) && e.key.length === 1) { if (started) $('btnPanel').click(); }
  else if (e.key === 'm' || e.key === 'M') $('btnMute').click();
  else if (e.key === 'h' || e.key === 'H') $('btnHorn').click();
  else if ((e.key === 'Enter' || e.key === ' ') && !started) $('btnStart').click();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { S.stopLoops(); ptr.down = false; } });

// ---------- awal ----------
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
const first = VMAP[D.cur] || LIST[0];
W = innerWidth; H = innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 2);
if (isWide()) document.body.classList.add('panel');
prepare(first); renderTray(); resize(); updatePickBtn(); renderPick();
$('loading').classList.add('hide');
requestAnimationFrame((t) => { last = t; frame(t); });

window.__game = { VEH, get veh() { return veh; }, get phase() { return phase; }, STEPS, LIST, applyBrush, setStep, finishStep, startVehicle, leaveTo, openPick, D, L, progress, toScreen };
})();
