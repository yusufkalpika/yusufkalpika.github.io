// Pemadam Cilik 3D — lapisan misi di atas mesin Jelajah Roda.
// Truk pemadam keliling dunia 3D: pos damkar, Desa Sukamaju (sawah, rumah limasan, lumbung, kelapa),
// kota kecil (ruko), dan ladang jagung. Api dipadamkan dengan semprotan air truk, kucing ditolong dengan tangga.
(function () {
  'use strict';
  const g = window.__game;
  if (!g || !g.T) { console.error('Pemadam: mesin belum siap'); return; }
  const T = g.T, scene = g.scene, F = g.car, H = (x, z) => g.groundHeight(x, z);
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const GAME = 'pemadam-cilik', KEY = GAME + ':data';
  const D = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; } if (typeof d !== 'object' || Array.isArray(d)) d = {}; d.done = d.done && typeof d.done === 'object' ? d.done : {}; return d; })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
  const NUM = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan'];

  // ---------- suara bacaan ----------
  let voice = null;
  function pickVoice() { const vs = window.speechSynthesis ? speechSynthesis.getVoices() : []; voice = vs.find(v => /^id([-_]|$)/i.test(v.lang) && /google/i.test(v.name)) || vs.find(v => /^id([-_]|$)/i.test(v.lang)) || null; }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function say(t) {
    if (D.speak === false || !window.speechSynthesis || (g.sfx && g.sfx.muted)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; if (voice) u.voice = voice; u.rate = .92; u.pitch = 1.15; speechSynthesis.speak(u); } catch (e) { }
  }

  // ---------- bahan & bentuk ----------
  const MATS = {};
  function mat(color, o = {}) {
    const k = color + JSON.stringify(o);
    if (!MATS[k]) MATS[k] = new T.Std(Object.assign({ color, roughness: .88, metalness: 0 }, o));
    return MATS[k];
  }
  function canvasTex(w, h, draw, rx = 1, ry = 1) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.Tex(c); t.colorSpace = 'srgb'; t.wrapS = t.wrapT = 1000; t.repeat.set(rx, ry); t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  const TEX = {
    genteng: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#b5552f'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { for (let x = (y / 16 % 2) * 8; x < w; x += 16) { c.fillStyle = `hsl(${14 + Math.random() * 6},${55 + Math.random() * 10}%,${36 + Math.random() * 8}%)`; c.beginPath(); c.ellipse(x + 8, y + 10, 8, 7, 0, 0, Math.PI); c.fill(); } c.fillStyle = 'rgba(60,20,10,.35)'; c.fillRect(0, y + 15, w, 1.5); } }, 3, 3),
    anyaman: () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#d9bf86'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { c.fillStyle = (x + y) / 8 % 2 ? '#c8a96a' : '#e6cf9a'; c.fillRect(x, y, 8, 8); c.strokeStyle = 'rgba(90,60,20,.25)'; c.strokeRect(x + .5, y + .5, 7, 7); } }, 4, 2),
    bata: () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#efe7d6'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,100,70,.12)'; for (let y = 0; y < h; y += 8) { c.fillRect(0, y, w, 1); for (let x = (y / 8 % 2) * 8; x < w; x += 16) c.fillRect(x, y, 1, 8); } }, 3, 2),
    ilalang: () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#b89a55'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${90 + Math.random() * 80},${70 + Math.random() * 50},20,.6)`; const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-2, 2), y + rnd(4, 10)); c.stroke(); } }, 3, 3),
    seng: () => canvasTex(64, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 16, 0); gr.addColorStop(0, '#9aa3a8'); gr.addColorStop(.5, '#d4d9dc'); gr.addColorStop(1, '#9aa3a8'); for (let x = 0; x < w; x += 16) { c.save(); c.translate(x, 0); c.fillStyle = gr; c.fillRect(0, 0, 16, h); c.restore(); } c.fillStyle = 'rgba(140,80,40,.18)'; c.fillRect(0, 40, w, 10); }, 4, 1),
    rolling: () => canvasTex(32, 64, (c, w, h) => { c.fillStyle = '#9ea7ad'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1.5); }, 1, 1),
    paving: () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#c9c1b3'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,80,70,.3)'; for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 8; x < w; x += 16) c.strokeRect(x + .5, y + .5, 15, 15); }, 8, 8),
    sawah: () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#7d9a73'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${150 + Math.random() * 60},${190 + Math.random() * 40},${200 + Math.random() * 40},.18)`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, rnd(6, 20), rnd(2, 5), 0, 0, TAU); c.fill(); } }, 2, 2),
  };
  const TX = {}; const tex = (k) => TX[k] || (TX[k] = TEX[k]());
  function mesh(geo, m, x = 0, y = 0, z = 0, parent, opts = {}) {
    const o = new T.Mesh(geo, m); o.position.set(x, y, z);
    if (opts.ry) o.rotation.y = opts.ry; if (opts.rx) o.rotation.x = opts.rx; if (opts.rz) o.rotation.z = opts.rz;
    if (opts.shadow !== false) { o.castShadow = !!opts.cast; o.receiveShadow = true; }
    (parent || scene).add(o); return o;
  }
  const box = (w, h, d) => new T.Box(w, h, d);
  const cyl = (a, b, h, s = 10) => new T.Cyl(a, b, h, s);
  function label(text, w, h, bg, fg, font = 'bold 64px Nunito, sans-serif') {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = fg; x.lineWidth = 10; x.strokeRect(6, 6, c.width - 12, c.height - 12);
    x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = 64; while (x.measureText(text).width > c.width - 50 && fs > 20) { fs -= 4; x.font = font.replace(/\d+px/, fs + 'px'); }
    x.fillText(text, c.width / 2, c.height / 2 + 4);
    const t = new T.Tex(c); t.colorSpace = 'srgb'; t.needsUpdate = true;
    return new T.Mesh(new T.Plane(w, h), new T.Std({ map: t, roughness: .7 }));
  }

  // ---------- kerangka zona ----------
  const Z = {};
  g.zones.forEach(z => {
    const rd = g.roads.find(r => r.id === z.id);
    let ux = rd.bx - z.x, uz = rd.bz - z.z; const L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L;
    Z[z.id] = { ...z, ux, uz, vx: uz, vz: -ux, base: Math.atan2(ux, uz), road: rd };
  });
  const S0 = g.start;
  function W(zone, lx, lz) { return { x: zone.x + zone.vx * lx + zone.ux * lz, z: zone.z + zone.vz * lx + zone.uz * lz }; }
  function put(obj, zone, lx, lz, ry = 0, dy = 0) {
    const p = W(zone, lx, lz); obj.position.set(p.x, H(p.x, p.z) + dy, p.z); obj.rotation.y = zone.base + ry; scene.add(obj); return obj;
  }
  function obstacleRect(zone, lx, lz, w, d, ry = 0) {
    // lingkaran-lingkaran kecil di sepanjang tapak bangunan supaya truk tidak tembus
    const c = Math.cos(ry), s = Math.sin(ry), r = Math.min(w, d) / 2, n = Math.max(1, Math.round(Math.max(w, d) / Math.min(w, d)));
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : (i / (n - 1) - .5) * (Math.max(w, d) - Math.min(w, d));
      const ax = w >= d ? t : 0, az = w >= d ? 0 : t;
      const p = W(zone, lx + ax * c + az * s, lz - ax * s + az * c); g.addObstacle(p.x, p.z, r * 1.05);
    }
  }

  // ---------- jalan (pita mengikuti tanah) ----------
  function ribbon(pts, width, m, yOff = .14) {
    const pos = [], idx = [], uv = []; let acc = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
      const nx = -tz * width / 2, nz = tx * width / 2;
      if (i) acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      for (const sg of [-1, 1]) { const x = pts[i].x + nx * sg, z = pts[i].z + nz * sg; pos.push(x, Math.max(H(x, z), H(pts[i].x, pts[i].z)) + yOff, z); uv.push(sg < 0 ? 0 : 1, acc / width); }
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    }
    const geo = new T.BufGeo(); geo.setAttribute('position', new T.F32(pos, 3)); geo.setAttribute('uv', new T.F32(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const o = new T.Mesh(geo, m); o.receiveShadow = true; scene.add(o); return o;
  }
  function line(ax, az, bx, bz, step = 2.5) { const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / step)), out = []; for (let i = 0; i <= n; i++) out.push({ x: ax + (bx - ax) * i / n, z: az + (bz - az) * i / n }); return out; }
  const roadTex = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#5d6469'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; c.fillRect(Math.random() * w, Math.random() * h, 1, 1); } c.fillStyle = '#eceff1'; c.fillRect(w / 2 - 1.5, 0, 3, h * .5); c.fillStyle = '#d9d2c0'; c.fillRect(0, 0, 3, h); c.fillRect(w - 3, 0, 3, h); }, 1, 1);
  const dirtTex = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#b79a6e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(${90 + Math.random() * 60},${70 + Math.random() * 40},40,.35)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.fillStyle = 'rgba(120,170,80,.5)'; c.fillRect(w / 2 - 3, 0, 6, h); }, 1, 1);
  const roadMat = new T.Std({ map: roadTex, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const dirtMat = new T.Std({ map: dirtTex, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const pavMat = new T.Std({ map: tex('paving'), roughness: .9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  g.roads.forEach(r => ribbon(line(r.ax, r.az, r.bx, r.bz), 7, r.id === 'kota' ? roadMat : dirtMat));
  // halaman pos damkar
  {
    const a = Math.atan2(g.roads[0].ax - S0.x, g.roads[0].az - S0.z);
    const pts = line(S0.x - Math.sin(a) * 26, S0.z - Math.cos(a) * 26, S0.x + Math.sin(a) * 31, S0.z + Math.cos(a) * 31);
    ribbon(pts, 22, pavMat, .1);
  }

  // ---------- benda-benda ----------
  function treeKelapa() {
    const gr = new T.Group(); const bend = rnd(.06, .14), hgt = rnd(7, 9.5); let x = 0, y = 0;
    for (let i = 0; i < 7; i++) { const seg = mesh(cyl(.17 - i * .012, .2 - i * .012, hgt / 7 + .05, 7), mat('#8a7458'), x, y + hgt / 14, 0, gr); seg.rotation.z = -bend * i * .25; x += Math.sin(bend * i * .25) * hgt / 7; y += hgt / 7; }
    for (let i = 0; i < 9; i++) {
      const fr = new T.Group(); fr.position.set(x, y, 0); fr.rotation.y = i / 9 * TAU + rnd(-.1, .1); gr.add(fr);
      const leaf = mesh(box(.5, .04, 3.4), mat('#4f8a3a', { side: 2 }), 0, 0, 1.6, fr); leaf.rotation.x = .55 + rnd(0, .3); leaf.castShadow = true;
    }
    for (let i = 0; i < 4; i++) mesh(new T.Sphere(.2, 8, 6), mat('#5e7a2e'), x + Math.cos(i * 1.6) * .25, y - .25, Math.sin(i * 1.6) * .25, gr);
    return gr;
  }
  function treePisang() {
    const gr = new T.Group(); mesh(cyl(.18, .24, 2.4, 8), mat('#7f9a55'), 0, 1.2, 0, gr);
    for (let i = 0; i < 6; i++) { const fr = new T.Group(); fr.position.y = 2.3; fr.rotation.y = i / 6 * TAU; gr.add(fr); const l = mesh(box(.55, .02, 2.4), mat('#6fae4a', { side: 2 }), 0, .1, 1.1, fr); l.rotation.x = .25 + rnd(0, .45); }
    return gr;
  }
  function treeBesar(h = 6) {
    const gr = new T.Group(); mesh(cyl(.45, .7, h, 9), mat('#6d5440'), 0, h / 2, 0, gr, { cast: true });
    const br = mesh(cyl(.18, .28, 3.6, 7), mat('#6d5440'), .9, h - .2, 0, gr); br.rotation.z = -1.0;
    [[0, h + 1.6, 0, 3.2], [-2.2, h + .6, .8, 2.4], [2.4, h + .9, -.6, 2.5], [.4, h + .4, 2.2, 2.2], [-.6, h + .8, -2.2, 2.3]].forEach(([x, y, z, r]) => { const f = mesh(new T.Ico(r, 1), mat('#4c8f3f', { flatShading: true }), x, y, z, gr); f.castShadow = true; });
    for (let i = 0; i < 10; i++) mesh(new T.Sphere(.16, 6, 5), mat('#e0b23a'), rnd(-2.5, 2.5), h + rnd(-.2, 1.5), rnd(-2.5, 2.5), gr); // buah mangga
    return gr;
  }
  function bamboo() { const gr = new T.Group(); for (let i = 0; i < 9; i++) { const h = rnd(6, 9); const b = mesh(cyl(.07, .09, h, 6), mat('#8faa4b'), rnd(-.8, .8), h / 2, rnd(-.8, .8), gr); b.rotation.z = rnd(-.12, .12); mesh(new T.Ico(.9, 0), mat('#7fb05a', { flatShading: true }), b.position.x + b.rotation.z * -h / 2, h, b.position.z, gr); } return gr; }
  function rumah(wall, opts = {}) {
    const gr = new T.Group(), w = opts.w || 8, d = opts.d || 6.5, h = 3.1;
    mesh(box(w + .8, .45, d + 2.4), mat('#a59a8a'), 0, .22, .6, gr);                         // umpak / lantai
    mesh(box(w, h, d), wall === 'anyaman' ? new T.Std({ map: tex('anyaman'), roughness: .95 }) : new T.Std({ map: tex('bata'), color: wall, roughness: .9 }), 0, .45 + h / 2, 0, gr, { cast: true });
    mesh(box(1.1, 2.1, .08), mat('#6b4628'), 0, .45 + 1.05, d / 2 + .02, gr);                // pintu
    for (const sx of [-1, 1]) { mesh(box(1.2, 1, .08), mat('#3b4a52'), sx * w * .3, .45 + 1.8, d / 2 + .02, gr); mesh(box(1.4, .12, .12), mat('#f3efe6'), sx * w * .3, .45 + 2.35, d / 2 + .06, gr); }
    for (const sx of [-1, 1]) mesh(cyl(.1, .12, 2.7, 6), mat('#7b5a3a'), sx * (w / 2 - .3), .45 + 1.35, d / 2 + 1.5, gr);   // tiang teras
    const teras = mesh(box(w + .4, .12, 2), mat('#a34a2c'), 0, .45 + 2.75, d / 2 + 1, gr); teras.rotation.x = .22;
    // atap limasan: piramida memanjang bertekstur genteng
    const roof = new T.Cone(1, 1, 4, 1, false); roof.rotateY(Math.PI / 4);
    const rf = mesh(roof, new T.Std({ map: tex('genteng'), roughness: .85 }), 0, .45 + h + 1.35, 0, gr, { cast: true }); rf.scale.set((w + 1.6) * .72, 2.7, (d + 1.6) * .72);
    mesh(box(w * .35, .14, .14), mat('#7a3218'), 0, .45 + h + 2.66, 0, gr);                     // bubungan
    if (opts.dapur) {  // dapur di belakang beratap seng
      mesh(box(4, 2.6, 3.4), new T.Std({ map: tex('anyaman'), roughness: .95 }), -w / 2 + 2.2, .45 + 1.3, -d / 2 - 1.7, gr, { cast: true });
      const s = mesh(box(4.6, .08, 4), new T.Std({ map: tex('seng'), roughness: .5, metalness: .3 }), -w / 2 + 2.2, .45 + 2.75, -d / 2 - 1.8, gr); s.rotation.x = -.18;
      mesh(box(.5, 1.4, .5), mat('#8d8a85'), -w / 2 + 3.4, .45 + 3.5, -d / 2 - 2.2, gr);  // cerobong tungku
    }
    return gr;
  }
  function lumbung() {
    const gr = new T.Group();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(cyl(.14, .16, 2.2, 7), mat('#6d5034'), sx * 1.5, 1.1, sz * 1.5, gr);
    mesh(box(3.6, .25, 3.6), mat('#7b5a3a'), 0, 2.25, 0, gr);
    mesh(box(3.2, 2.2, 3.2), new T.Std({ map: tex('anyaman'), roughness: .95 }), 0, 3.4, 0, gr, { cast: true });
    const sh = new T.Shape(); sh.moveTo(-2.6, 0); sh.lineTo(0, 3.6); sh.lineTo(2.6, 0); sh.closePath();
    const rg = new T.Extrude(sh, { depth: 4.4, bevelEnabled: false }); rg.translate(0, 0, -2.2);
    mesh(rg, new T.Std({ map: tex('ilalang'), roughness: 1 }), 0, 4.45, 0, gr, { cast: true });
    mesh(box(1, 1, .1), mat('#4e3826'), 0, 3.5, 1.62, gr);
    return gr;
  }
  function jerami() { const gr = new T.Group(); mesh(cyl(1.6, 1.9, 1.6, 12), new T.Std({ map: tex('ilalang'), roughness: 1 }), 0, .8, 0, gr, { cast: true }); mesh(new T.Cone(1.75, 1.5, 12), new T.Std({ map: tex('ilalang'), roughness: 1 }), 0, 2.35, 0, gr); mesh(cyl(.06, .06, .6, 5), mat('#6d5034'), 0, 3.3, 0, gr); return gr; }
  function musholla() {
    const gr = new T.Group(); mesh(box(9, .5, 9), mat('#c9c2b4'), 0, .25, 0, gr);
    mesh(box(7, 3.6, 7), new T.Std({ map: tex('bata'), color: '#ffffff', roughness: .9 }), 0, 2.3, 0, gr, { cast: true });
    const r = new T.Cone(1, 1, 4); r.rotateY(Math.PI / 4); const rf = mesh(r, mat('#2e7d5b'), 0, 5.2, 0, gr); rf.scale.set(6.2, 2.4, 6.2);
    mesh(new T.Sphere(1, 16, 10, 0, TAU, 0, Math.PI / 2), mat('#3aa36b', { metalness: .2, roughness: .4 }), 0, 6.3, 0, gr).scale.setScalar(1.4);
    mesh(cyl(.05, .05, .9, 5), mat('#ffd54f'), 0, 8, 0, gr); mesh(new T.Torus(.25, .05, 6, 14, Math.PI * 1.4), mat('#ffd54f'), 0, 8.6, 0, gr);
    for (const sx of [-1, 0, 1]) mesh(box(1.2, 2.2, .1), mat('#5d4030'), sx * 2.2, 1.6, 3.53, gr);
    return gr;
  }
  function gapura(text) {
    const gr = new T.Group();
    for (const sx of [-1, 1]) { mesh(box(1.2, 5, 1.2), mat('#b8452a'), sx * 5, 2.5, 0, gr, { cast: true }); mesh(box(1.5, .4, 1.5), mat('#f1ebdd'), sx * 5, 5.1, 0, gr); mesh(new T.Cone(.8, 1.2, 4), mat('#b8452a'), sx * 5, 5.9, 0, gr); }
    mesh(box(11, .9, .6), mat('#f1ebdd'), 0, 5.6, 0, gr);
    const lb = label(text, 8, .8, '#1b5e20', '#ffffff'); lb.position.set(0, 5.6, .32); gr.add(lb);
    const lb2 = lb.clone(); lb2.position.z = -.32; lb2.rotation.y = Math.PI; gr.add(lb2);
    for (const sx of [-1, 1]) { mesh(cyl(.03, .03, 1.4, 4), mat('#ddd'), sx * 3.2, 6.7, 0, gr); const f = mesh(box(.7, .45, .02), mat(sx < 0 ? '#e53935' : '#ffffff'), sx * 3.2 + .35, 7.2, 0, gr); f.castShadow = false; }
    return gr;
  }
  function ruko(color, sign) {
    const gr = new T.Group(), w = 7, d = 9, h = 7.6;
    mesh(box(w, h, d), new T.Std({ map: tex('bata'), color, roughness: .85 }), 0, h / 2, 0, gr, { cast: true });
    mesh(box(w - 1.2, 2.8, .1), new T.Std({ map: tex('rolling'), roughness: .5, metalness: .4 }), 0, 1.5, d / 2 + .02, gr);
    mesh(box(w + .3, .2, 1.6), mat('#7d8b94'), 0, 3.3, d / 2 + .7, gr);
    for (const sx of [-1.6, 0, 1.6]) { mesh(box(1.1, 1.6, .1), mat('#3d5563', { roughness: .2, metalness: .3 }), sx, 5.4, d / 2 + .02, gr); mesh(box(1.3, .12, .2), mat('#ffffff'), sx, 6.25, d / 2 + .08, gr); }
    const lb = label(sign, w - .8, 1, '#ffffff', '#c62828'); lb.position.set(0, 3.9, d / 2 + .06); gr.add(lb);
    mesh(box(w + .2, .4, d + .2), mat('#ffffff'), 0, h + .2, 0, gr);
    return gr;
  }
  function gubuk() {
    const gr = new T.Group(); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(cyl(.1, .12, 2.6, 6), mat('#6d5034'), sx * 1.6, 1.3, sz * 1.3, gr);
    mesh(box(3.6, .15, 3), mat('#8a6a46'), 0, .9, 0, gr);
    const sh = new T.Shape(); sh.moveTo(-2.4, 0); sh.lineTo(0, 1.6); sh.lineTo(2.4, 0); sh.closePath(); const rg = new T.Extrude(sh, { depth: 3.6, bevelEnabled: false }); rg.translate(0, 0, -1.8);
    mesh(rg, new T.Std({ map: tex('ilalang'), roughness: 1 }), 0, 2.6, 0, gr, { cast: true }); return gr;
  }
  function orangan() { const gr = new T.Group(); mesh(cyl(.06, .06, 2.4, 5), mat('#6d5034'), 0, 1.2, 0, gr); mesh(box(2, .08, .08), mat('#6d5034'), 0, 1.9, 0, gr); mesh(box(.8, 1, .4), mat('#d84315'), 0, 1.6, 0, gr); mesh(new T.Sphere(.3, 8, 6), mat('#e8d5a5'), 0, 2.4, 0, gr); mesh(new T.Cone(.55, .4, 10), mat('#d9b25b'), 0, 2.75, 0, gr); return gr; }
  function lampu() { const gr = new T.Group(); mesh(cyl(.08, .1, 5, 6), mat('#37474f'), 0, 2.5, 0, gr); mesh(box(1.1, .08, .08), mat('#37474f'), .5, 4.95, 0, gr); mesh(box(.4, .15, .3), mat('#fff8e1', { emissive: '#fff3c0', emissiveIntensity: .4 }), 1, 4.85, 0, gr); return gr; }
  function bangku() { const gr = new T.Group(); mesh(box(2, .1, .5), mat('#8d6e63'), 0, .5, 0, gr); mesh(box(2, .5, .08), mat('#8d6e63'), 0, .85, -.22, gr); for (const sx of [-.85, .85]) mesh(box(.08, .5, .45), mat('#37474f'), sx, .25, 0, gr); return gr; }
  function tong(c = '#2e7d32') { const gr = new T.Group(); mesh(cyl(.45, .4, 1.1, 12), mat(c), 0, .55, 0, gr); mesh(cyl(.5, .5, .1, 12), mat('#1b5e20'), 0, 1.12, 0, gr); return gr; }
  function warga(shirt, opts = {}) {
    const gr = new T.Group(); for (const sx of [-.12, .12]) mesh(cyl(.08, .08, .8, 6), mat('#37474f'), sx, .4, 0, gr);
    mesh(cyl(.26, .22, .8, 8), mat(shirt), 0, 1.2, 0, gr); mesh(new T.Sphere(.22, 10, 8), mat('#c98f62'), 0, 1.85, 0, gr);
    if (opts.peci) mesh(cyl(.2, .2, .14, 10), mat('#222'), 0, 2.03, 0, gr); else if (opts.caping) mesh(new T.Cone(.55, .3, 12), mat('#d9b25b'), 0, 2.08, 0, gr); else mesh(new T.Sphere(.23, 10, 6, 0, TAU, 0, 1.3), mat('#2b1d14'), 0, 1.9, 0, gr);
    const arm = new T.Group(); arm.position.set(.3, 1.5, 0); gr.add(arm); mesh(cyl(.06, .06, .7, 5), mat(shirt), 0, .3, 0, arm); arm.rotation.z = -2.6; gr.userData.arm = arm;
    for (const sx of [-1]) { const a2 = mesh(cyl(.06, .06, .7, 5), mat(shirt), -.3, 1.25, 0, gr); a2.rotation.z = .2 * sx; }
    return gr;
  }
  function kucing() {
    const gr = new T.Group(), c = mat('#f0a64a'), w = mat('#fff3e0');
    const b = mesh(new T.Sphere(.32, 10, 8), c, 0, .32, 0, gr); b.scale.set(.85, .8, 1.3);
    mesh(new T.Sphere(.24, 10, 8), c, 0, .6, .38, gr);
    for (const sx of [-1, 1]) { mesh(new T.Cone(.08, .16, 4), c, sx * .13, .82, .38, gr); mesh(new T.Sphere(.035, 6, 5), mat('#2b2b2b'), sx * .08, .64, .6, gr); }
    mesh(new T.Sphere(.08, 8, 6), w, 0, .55, .58, gr);
    const t = mesh(cyl(.04, .05, .6, 6), c, 0, .45, -.45, gr); t.rotation.x = -.8; gr.userData.tail = t;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(cyl(.05, .05, .25, 5), c, sx * .14, .1, sz * .22, gr);
    return gr;
  }

  // ---------- pos damkar ----------
  const POS = (() => {
    const a = Math.atan2(g.roads[0].ax - S0.x, g.roads[0].az - S0.z), bx = S0.x - Math.sin(a) * 20, bz = S0.z - Math.cos(a) * 20;
    const gr = new T.Group(); gr.position.set(bx, H(bx, bz), bz); gr.rotation.y = a; scene.add(gr);
    mesh(box(22, .4, 12), mat('#b0b5b8'), 0, .2, 0, gr);
    mesh(box(20, 6.5, 10), new T.Std({ map: tex('bata'), color: '#fbfbf8', roughness: .85 }), 0, 3.6, 0, gr, { cast: true });
    mesh(box(20.6, .6, 10.6), mat('#c62828'), 0, 7.1, 0, gr);
    for (const sx of [-5, 5]) { mesh(box(6, 4.6, .12), new T.Std({ map: tex('rolling'), color: '#ef5350', roughness: .5 }), sx, 2.7, 5.02, gr); mesh(box(6.4, .35, .2), mat('#b71c1c'), sx, 5.15, 5.06, gr); }
    const lb = label('POS DAMKAR', 9, 1.3, '#c62828', '#ffffff'); lb.position.set(0, 6.05, 5.08); gr.add(lb);
    mesh(box(3, 12, 3), new T.Std({ map: tex('bata'), color: '#fbfbf8' }), -12.5, 6, -2, gr, { cast: true }); mesh(box(3.6, .5, 3.6), mat('#c62828'), -12.5, 12.2, -2, gr);
    mesh(cyl(.35, .35, .5, 10), mat('#ff1744', { emissive: '#ff1744', emissiveIntensity: .6 }), -12.5, 12.7, -2, gr);
    mesh(cyl(.07, .07, 9, 6), mat('#e0e0e0'), 11.8, 4.5, 6, gr);
    mesh(box(1.8, .6, .03), mat('#e53935'), 12.7, 8.4, 6, gr); mesh(box(1.8, .6, .03), mat('#ffffff'), 12.7, 7.8, 6, gr);
    for (let lx = -8; lx <= 8; lx += 4) { const wx = bx + Math.cos(a) * lx + Math.sin(a) * 0, wz = bz - Math.sin(a) * lx; g.addObstacle(wx, wz, 4.6); }
    g.addObstacle(bx + Math.cos(a) * -12.5 + Math.sin(a) * -2, bz - Math.sin(a) * -12.5 + Math.cos(a) * -2, 2.2);
    const fx = S0.x + Math.sin(a) * 2, fz = S0.z + Math.cos(a) * 2;
    return { x: fx, z: fz, a, gx: bx, gz: bz };
  })();

  // ---------- Desa Sukamaju ----------
  const FIRE_SPOTS = { desa: {}, kota: {}, ladang: {} };
  const desa = Z.desa, kota = Z.kota, ladang = Z.ladang;
  let KUCING = null;
  if (desa) {
    ribbon(line(W(desa, 0, desa.r + 2).x, W(desa, 0, desa.r + 2).z, W(desa, 0, -44).x, W(desa, 0, -44).z), 6, dirtMat);
    ribbon(line(W(desa, -40, 2).x, W(desa, -40, 2).z, W(desa, 40, 2).x, W(desa, 40, 2).z), 4.5, dirtMat);
    put(gapura('DESA SUKAMAJU'), desa, 0, 50); obstacleRect(desa, -5, 50, 1.4, 1.4); obstacleRect(desa, 5, 50, 1.4, 1.4);
    const houses = [[-17, 34, '#f4e6c9', Math.PI / 2, 0], [-17, 15, 'anyaman', Math.PI / 2, 1], [17, 34, '#e9d8b6', -Math.PI / 2, 0], [17, 15, '#f6efe0', -Math.PI / 2, 0], [-18, -12, 'anyaman', Math.PI / 2, 0]];
    houses.forEach(([lx, lz, wall, ry, dap]) => { put(rumah(wall, { dapur: !!dap }), desa, lx, lz, ry); obstacleRect(desa, lx, lz, 7.4, 9, 0); if (dap) obstacleRect(desa, lx - 5.2, lz - 1.8, 3.4, 4, 0); });
    // titik api desa (koordinat lokal + tinggi)
    const hp = (lx, lz, ry) => ({ lx, lz });
    FIRE_SPOTS.desa.dapur = { lx: -17 + 5.2, lz: 15 - 2.2, y: 3.3, s: 1.3, name: 'atap dapur' };
    put(lumbung(), desa, 26, -10, -Math.PI / 2); obstacleRect(desa, 26, -10, 3.8, 3.8);
    FIRE_SPOTS.desa.lumbungA = { lx: 26, lz: -8.6, y: 6.2, s: 1.3, name: 'atap lumbung' };
    FIRE_SPOTS.desa.lumbungB = { lx: 26, lz: -11.4, y: 5.4, s: 1.2, name: 'atap lumbung' };
    [[11, -16], [36, -22], [-9, -22]].forEach(([lx, lz], i) => { put(jerami(), desa, lx, lz); obstacleRect(desa, lx, lz, 3.4, 3.4); FIRE_SPOTS.desa['jerami' + i] = { lx, lz, y: 2.6, s: 1.5, name: 'tumpukan jerami' }; });
    put(musholla(), desa, -24, 52, Math.PI / 2); obstacleRect(desa, -24, 52, 8.5, 8.5);
    // pohon mangga besar + kucing
    put(treeBesar(6), desa, 9, -30); obstacleRect(desa, 9, -30, 1.4, 1.4);
    { const p = W(desa, 9, -30); const k = kucing(); const ang = desa.base; const bx = p.x + Math.cos(ang) * 0, bz = p.z; k.position.set(p.x + desa.vx * 2.6, H(p.x, p.z) + 6.95, p.z + desa.vz * 2.6); k.rotation.y = desa.base + Math.PI / 2; scene.add(k); KUCING = { obj: k, home: k.position.clone(), tree: p, st: 'atas', f: 0 }; }
    // sawah berpetak dengan pematang dan padi
    const padiGeo = new T.Cone(.16, 1.0, 5); padiGeo.translate(0, .5, 0);
    const padiPos = [];
    function sawah(lx0, lz0, w, d) {
      const c = W(desa, lx0 + w / 2, lz0 + d / 2), y = H(c.x, c.z) + .05;
      const air = new T.Mesh(new T.Plane(w, d), new T.Std({ map: tex('sawah'), color: '#a9cfd0', roughness: .12, metalness: .15 }));
      air.rotation.x = -Math.PI / 2; air.rotation.z = desa.base; air.position.set(c.x, y + .08, c.z); air.receiveShadow = true; scene.add(air);
      for (const [a, b, ww, dd] of [[lx0 + w / 2, lz0, w + .6, .6], [lx0 + w / 2, lz0 + d, w + .6, .6], [lx0, lz0 + d / 2, .6, d], [lx0 + w, lz0 + d / 2, .6, d], [lx0 + w / 2, lz0 + d / 2, .45, d]]) { const p = W(desa, a, b); const pm = mesh(box(ww, .35, dd), mat('#7a6a48'), p.x, H(p.x, p.z) + .15, p.z, scene); pm.rotation.y = desa.base; }
      for (let x = lx0 + .8; x < lx0 + w - .5; x += .85) for (let z = lz0 + .8; z < lz0 + d - .5; z += .85) { if (Math.abs(x - (lx0 + w / 2)) < .5) continue; const p = W(desa, x + rnd(-.1, .1), z + rnd(-.1, .1)); padiPos.push([p.x, y + .05, p.z, rnd(.8, 1.15)]); }
    }
    sawah(-52, -54, 16, 14); sawah(-34, -54, 16, 14); sawah(-52, -38, 16, 12); sawah(18, -54, 16, 14); sawah(36, -54, 16, 14);
    const padi = new T.Inst(padiGeo, mat('#86c94f', { flatShading: true }), padiPos.length), m4 = new T.M4(), q = new T.Quat(), sc = new T.V3(), ps = new T.V3();
    padiPos.forEach(([x, y, z, s], i) => { ps.set(x, y, z); sc.set(1, s, 1); q.setFromAxisAngle(new T.V3(0, 1, 0), Math.random() * 6); m4.compose(ps, q, sc); padi.setMatrixAt(i, m4); });
    padi.receiveShadow = true; scene.add(padi);
    // kelapa, pisang, bambu, pagar bambu
    const kel = treeKelapa(), pis = treePisang(), bam = bamboo();
    [[-30, 40], [-31, 22], [30, 44], [31, 24], [-30, -2], [32, 4], [-6, 58], [8, 58], [-44, 10], [44, -4], [-2, -48], [14, -44], [-40, -26], [46, 18]].forEach(([lx, lz], i) => { const o = kel.clone(); o.rotation.y = rnd(0, 6); put(o, desa, lx, lz, rnd(0, 6)); o.scale.setScalar(rnd(.85, 1.1)); obstacleRect(desa, lx, lz, .8, .8); });
    [[-28, 30], [28, 30], [-27, 8], [27, 10], [-26, -18]].forEach(([lx, lz]) => { put(pis.clone(), desa, lx, lz, rnd(0, 6)); });
    [[-46, 30], [46, 36], [-48, 50]].forEach(([lx, lz]) => { put(bam.clone(), desa, lx, lz); obstacleRect(desa, lx, lz, 2, 2); });
    const pagarPos = [];
    for (const [sx, lz0, lz1] of [[-10.5, 6, 44], [10.5, 6, 44], [-10.5, -24, -2]]) for (let z = lz0; z <= lz1; z += 1.2) { if (Math.abs(z - 34) < 2.2 || Math.abs(z - 15) < 2.2 || Math.abs(z + 12) < 2.2) continue; const p = W(desa, sx, z); pagarPos.push([p.x, H(p.x, p.z), p.z]); }
    const pagar = new T.Inst(cyl(.05, .05, 1.1, 5), mat('#b59b5a'), pagarPos.length);
    pagarPos.forEach(([x, y, z], i) => { ps.set(x, y + .55, z); sc.set(1, rnd(.85, 1.1), 1); q.identity(); m4.compose(ps, q, sc); pagar.setMatrixAt(i, m4); }); scene.add(pagar);
    // warga
    const w1 = warga('#1565c0', { caping: true }); put(w1, desa, -6, 20, Math.PI / 2); FIRE_SPOTS.desa._warga = w1;
    const w2 = warga('#2e7d32', { peci: true }); put(w2, desa, 5, -22, 0);
  }

  // ---------- kota kecil ----------
  if (kota) {
    ribbon(line(W(kota, 0, kota.r + 2).x, W(kota, 0, kota.r + 2).z, W(kota, 0, -38).x, W(kota, 0, -38).z), 8, roadMat);
    const c0 = W(kota, 10, 0); { const pl = new T.Mesh(new T.Plane(14, 60), pavMat); pl.rotation.x = -Math.PI / 2; pl.rotation.z = kota.base; const p = W(kota, -10.5, 0); pl.position.set(p.x, H(p.x, p.z) + .11, p.z); scene.add(pl); const pr = pl.clone(); const p2 = W(kota, 10.5, 0); pr.position.set(p2.x, H(p2.x, p2.z) + .11, p2.z); scene.add(pr); }
    const toko = [['#ffcc80', 'TOKO ROTI'], ['#a5d6a7', 'WARUNG MAKAN'], ['#90caf9', 'TOKO BUKU'], ['#f48fb1', 'TOKO MAINAN'], ['#fff59d', 'BENGKEL']];
    toko.forEach(([c, s], i) => { const lz = 26 - i * 7.2; put(ruko(c, s), kota, -15, lz, Math.PI / 2); obstacleRect(kota, -15, lz, 9, 7); });
    FIRE_SPOTS.kota.ruko1 = { lx: -10.4, lz: 18.8, y: 5.4, s: 1.2, name: 'jendela toko' };
    FIRE_SPOTS.kota.ruko3 = { lx: -10.4, lz: 4.4, y: 5.4, s: 1.2, name: 'jendela toko' };
    FIRE_SPOTS.kota.atap = { lx: -15, lz: -2.8, y: 8.2, s: 1.4, name: 'atap toko' };
    [[13, 20], [13, -6]].forEach(([lx, lz]) => { put(bangku(), kota, lx, lz, -Math.PI / 2); });
    [[6, 30], [6, 8], [6, -14], [-6, 16], [-6, -8]].forEach(([lx, lz]) => { put(lampu(), kota, lx, lz, lx > 0 ? Math.PI : 0); obstacleRect(kota, lx, lz, .5, .5); });
    put(tong('#2e7d32'), kota, 11, 6); obstacleRect(kota, 11, 6, 1, 1); FIRE_SPOTS.kota.tong = { lx: 11, lz: 6, y: 1.2, s: 1, name: 'tong sampah' };
    put(tong('#ef6c00'), kota, 11, 4.5);
    [[20, 26], [20, 6], [22, -14], [-26, 30]].forEach(([lx, lz]) => { const t = treeBesar(4.2); t.scale.setScalar(.75); put(t, kota, lx, lz, rnd(0, 6)); obstacleRect(kota, lx, lz, 1.2, 1.2); });
    // gerobak bakso
    const gb = new T.Group(); mesh(box(2, 1.2, 1), mat('#e53935'), 0, 1.1, 0, gb); mesh(box(2.2, .1, 1.2), mat('#ffffff'), 0, 2.4, 0, gb); for (const sx of [-.9, .9]) mesh(cyl(.04, .04, 1.2, 4), mat('#ddd'), sx, 1.8, 0, gb); for (const sx of [-.7, .7]) mesh(cyl(.3, .3, .1, 12).rotateZ(Math.PI / 2), mat('#333'), sx, .3, .55, gb);
    put(gb, kota, 15, -20, Math.PI / 2); obstacleRect(kota, 15, -20, 2, 1.4);
    FIRE_SPOTS.kota.gerobak = { lx: 15, lz: -20, y: 2.6, s: 1, name: 'atap gerobak' };
    const w3 = warga('#6a1b9a'); put(w3, kota, 8, 12, -Math.PI / 2); FIRE_SPOTS.kota._warga = w3;
  }

  // ---------- ladang jagung ----------
  if (ladang) {
    ribbon(line(W(ladang, 0, ladang.r + 2).x, W(ladang, 0, ladang.r + 2).z, W(ladang, 0, -10).x, W(ladang, 0, -10).z), 5, dirtMat);
    const jg = cyl(.05, .07, 2.1, 5); jg.translate(0, 1.05, 0);
    const daun = new T.Cone(.35, 1.4, 5); daun.translate(0, 1.5, 0);
    const pts = []; for (let x = -30; x <= -6; x += 1.3) for (let z = -26; z <= 22; z += 1) pts.push(W(ladang, x + rnd(-.15, .15), z + rnd(-.15, .15)));
    const i1 = new T.Inst(jg, mat('#7f9a3a'), pts.length), i2 = new T.Inst(daun, mat('#6aa63c', { flatShading: true }), pts.length);
    const m4 = new T.M4(), q = new T.Quat(), sc = new T.V3(), ps = new T.V3();
    pts.forEach((p, i) => { ps.set(p.x, H(p.x, p.z), p.z); q.setFromAxisAngle(new T.V3(0, 1, 0), Math.random() * 6); sc.set(1, rnd(.85, 1.15), 1); m4.compose(ps, q, sc); i1.setMatrixAt(i, m4); i2.setMatrixAt(i, m4); });
    scene.add(i1); scene.add(i2);
    put(gubuk(), ladang, 16, -8, -Math.PI / 2); obstacleRect(ladang, 16, -8, 3.6, 3.2);
    put(orangan(), ladang, -18, 26);
    const rumput = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#c8a95a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { c.strokeStyle = `rgba(${130 + Math.random() * 60},${100 + Math.random() * 40},30,.7)`; const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-3, 3), y - rnd(4, 9)); c.stroke(); } }, 2, 2);
    [[6, 14, 'a'], [10, 2, 'b'], [4, -14, 'c'], [18, 12, 'd'], [22, -20, 'e'], [-2, 26, 'f']].forEach(([lx, lz, id]) => {
      const p = W(ladang, lx, lz); const c = new T.Mesh(new T.Circle(3.2, 20), new T.Std({ map: rumput, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); c.rotation.x = -Math.PI / 2; c.position.set(p.x, H(p.x, p.z) + .16, p.z); scene.add(c);
      const tuft = new T.Group(); for (let i = 0; i < 14; i++) { const b = mesh(new T.Cone(.12, rnd(.5, .9), 4), mat('#c2a24f'), rnd(-2, 2), .3, rnd(-2, 2), tuft); b.rotation.z = rnd(-.3, .3); } tuft.position.set(p.x, H(p.x, p.z), p.z); scene.add(tuft);
      FIRE_SPOTS.ladang['rumput' + id] = { lx, lz, y: .2, s: 1.4, name: 'rumput kering' };
    });
    const w4 = warga('#ef6c00', { caping: true }); put(w4, ladang, 10, 24, Math.PI); FIRE_SPOTS.ladang._warga = w4;
  }

  // ---------- api ----------
  const flameGeo = (() => { const gg = new T.Plane(1.3, 2.4); gg.translate(0, 1.1, 0); return gg; })();
  function flameTex(c1, c2, c3) {
    return canvasTex(64, 128, (c, w, h) => {
      const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, c1); gr.addColorStop(.45, c2); gr.addColorStop(1, c3);
      c.fillStyle = gr; c.beginPath(); c.moveTo(w / 2, 2); c.bezierCurveTo(w * .95, h * .45, w * .98, h * .82, w / 2, h - 4); c.bezierCurveTo(w * .02, h * .82, w * .05, h * .45, w / 2, 2); c.fill();
      c.globalCompositeOperation = 'destination-in'; const rg = c.createRadialGradient(w / 2, h * .78, 4, w / 2, h * .7, h * .7); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(.7, 'rgba(0,0,0,.85)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(0, 0, w, h);
    });
  }
  const flameMats = [flameTex('#ff6a1a', '#ff3d0a', 'rgba(200,30,0,0)'), flameTex('#ffb01f', '#ff7a12', 'rgba(255,80,0,0)'), flameTex('#fffbe0', '#ffe066', 'rgba(255,190,40,0)')].map(t => new T.Basic({ map: t, transparent: true, depthWrite: false, fog: false, blending: 2, side: 2 }));
  const smokeMat = new T.Basic({ color: '#6f7377', transparent: true, opacity: .32, depthWrite: false });
  const steamMat = new T.Basic({ color: '#f4f8fb', transparent: true, opacity: .5, depthWrite: false });
  const charMat = new T.Std({ color: '#2b2622', transparent: true, opacity: .75, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const puffGeo = new T.Sphere(1, 8, 6);
  const fireLight = new T.PointLight('#ff8a3d', 0, 26, 2); scene.add(fireLight);
  class Fire {
    constructor(zone, spot) {
      this.zone = zone; this.spot = spot; const p = W(zone, spot.lx, spot.lz);
      this.x = p.x; this.z = p.z; this.y = H(p.x, p.z) + spot.y; this.s = spot.s; this.hp = 1; this.hit = 0;
      this.g = new T.Group(); this.g.position.set(this.x, this.y, this.z); scene.add(this.g);
      this.fg = new T.Group(); this.g.add(this.fg);
      this.fl = []; flameMats.forEach((m, i) => { for (const off of [-.35, 0, .35]) { const o = new T.Mesh(flameGeo, m); o.position.x = off * this.s * (i === 2 ? .4 : 1); o.userData.k = [1, .72, .45][i] * (off ? .78 : 1); o.userData.ph = Math.random() * 6; o.renderOrder = 6 + i; this.fg.add(o); this.fl.push(o); } });
      this.smoke = []; for (let i = 0; i < 7; i++) { const o = new T.Mesh(puffGeo, smokeMat); o.userData.t = i / 7; this.g.add(o); this.smoke.push(o); }
      this.steam = []; for (let i = 0; i < 5; i++) { const o = new T.Mesh(puffGeo, steamMat); o.visible = false; o.userData.t = i / 5; this.g.add(o); this.steam.push(o); }
      this.ring = new T.Mesh(new T.Torus(1, .07, 6, 32), new T.Basic({ color: '#ffd23f', transparent: true, opacity: .9, fog: false })); this.ring.rotation.x = Math.PI / 2; this.ring.position.y = .15; this.ring.scale.setScalar(this.s * 1.6); this.ring.visible = false; this.g.add(this.ring);
      this.char = null; this.ph = Math.random() * 6; this.outT = 0;
    }
    get out() { return this.hp <= 0; }
    reset() { this.hp = 1; this.hit = 0; this.outT = 0; this.g.visible = true; this.fl.forEach(o => o.visible = true); this.smoke.forEach(o => o.visible = true); if (this.char) this.char.visible = false; }
    hide() { this.g.visible = false; if (this.char) this.char.visible = false; }
    update(dt, t, showRing, camYaw) {
      if (!this.g.visible) return;
      const k = this.out ? 0 : .3 + .7 * this.hp;
      this.fg.rotation.y = camYaw;
      this.fl.forEach((o) => { o.visible = !this.out; const ph = o.userData.ph, f = 1 + .16 * Math.sin(t * 11 + ph) + .08 * Math.sin(t * 27 + ph * 2); const s = this.s * o.userData.k * k; o.scale.set(s * (1 + .06 * Math.cos(t * 8 + ph)), s * f * (this.hit > 0 ? .8 : 1), 1); });
      for (const o of this.smoke) {
        o.userData.t = (o.userData.t + dt * .22) % 1; const u = o.userData.t, a = this.out ? Math.max(0, 1 - this.outT / 3) : 1;
        o.position.set(Math.sin(u * 6 + this.ph) * .5, this.s * 1.8 + u * 7, Math.cos(u * 5 + this.ph) * .5); o.scale.setScalar((.4 + u * 1.5) * this.s * .7 * (.4 + .6 * Math.max(k, .2)));
        o.visible = a > .02 && (k > 0 || this.outT < 3);
      }
            for (const o of this.steam) { const on = this.hit > 0 || (this.out && this.outT < 1.2); o.visible = on; if (on) { o.userData.t = (o.userData.t + dt * .9) % 1; const u = o.userData.t; o.position.set(Math.sin(u * 9 + this.ph) * .6, this.s * .8 + u * 3.5, Math.cos(u * 7) * .6); o.scale.setScalar((.4 + u) * this.s); } }
      this.ring.visible = showRing && !this.out; if (this.ring.visible) { this.ring.scale.setScalar(this.s * (1.6 + .15 * Math.sin(t * 6))); }
      if (this.out) this.outT += dt;
      if (this.hit > 0) this.hit -= dt;
    }
    extinguish() {
      this.hp = 0;
      if (!this.char) { this.char = new T.Mesh(new T.Circle(this.s * 1.3, 16), charMat); this.char.rotation.x = -Math.PI / 2; this.char.position.set(this.x, this.spot.y < .6 ? H(this.x, this.z) + .19 : this.y + .05, this.z); scene.add(this.char); }
      this.char.visible = this.spot.y < .6 || this.spot.y < 3;
    }
  }
  const FIRES = {};
  for (const zid of Object.keys(FIRE_SPOTS)) { if (!Z[zid]) continue; for (const [id, sp] of Object.entries(FIRE_SPOTS[zid])) { if (id[0] === '_') continue; const f = new Fire(Z[zid], sp); f.hide(); FIRES[zid + ':' + id] = f; } }

  // ---------- penanda tujuan ----------
  const beacon = new T.Group(); scene.add(beacon);
  { const col = new T.Mesh(cyl(1.2, 1.2, 60, 16, true), new T.Basic({ color: '#ffd23f', transparent: true, opacity: .16, depthWrite: false, fog: false, side: 2 })); col.position.y = 30; beacon.add(col);
    const ar = new T.Mesh(new T.Cone(2, 3, 4), new T.Basic({ color: '#ffb300', fog: false })); ar.rotation.x = Math.PI; ar.position.y = 14; beacon.add(ar); beacon.userData.ar = ar; }
  beacon.visible = false;

  // ---------- misi ----------
  const MISSIONS = [
    { id: 'jerami', zone: 'desa', name: 'Jerami Desa Sukamaju', icon: '🌾', fires: ['desa:jerami0', 'desa:jerami2', 'desa:dapur'], alarm: 'Tiit tiit! Ada api di tumpukan jerami Desa Sukamaju. Nyalakan sirene, ayo berangkat!' },
    { id: 'kucing', zone: 'desa', name: 'Kucing di Pohon Mangga', icon: '🐱', fires: [], rescue: true, alarm: 'Tiit tiit! Ada kucing tidak bisa turun dari pohon mangga di Desa Sukamaju. Nyalakan sirene, ayo tolong!' },
    { id: 'ruko', zone: 'kota', name: 'Toko di Kota', icon: '🏪', fires: ['kota:ruko1', 'kota:ruko3', 'kota:atap', 'kota:tong'], alarm: 'Tiit tiit! Ada api di deretan toko di kota. Nyalakan sirene, ayo berangkat!' },
    { id: 'ladang', zone: 'ladang', name: 'Rumput Kering di Ladang', icon: '🌽', fires: ['ladang:rumputa', 'ladang:rumputb', 'ladang:rumputc', 'ladang:rumputd'], alarm: 'Tiit tiit! Rumput kering di ladang jagung terbakar. Nyalakan sirene, ayo berangkat!' },
    { id: 'lumbung', zone: 'desa', name: 'Lumbung Padi', icon: '🏚️', fires: ['desa:lumbungA', 'desa:lumbungB', 'desa:jerami1'], alarm: 'Tiit tiit! Atap lumbung padi Pak Tani berasap. Nyalakan sirene, ayo berangkat!' },
  ].filter(m => Z[m.zone]);
  const RANDOM = { id: 'acak', name: 'Misi Acak', icon: '🎲', random: true };
  const ZNAME = { desa: 'Desa Sukamaju', kota: 'kota', ladang: 'ladang jagung' };
  let M = null, steps = [], si = 0, stepT = 0, active = false, finished = false, lastHint = 0, run = 0, spokenNear = false;
  const STEP_INFO = {
    sirene: ['🚨', 'Sirene', 'Nyalakan sirene dulu. Tekan tombol 🚨.'],
    jalan: ['🧭', 'Berangkat', ''],
    semprot: ['💦', 'Padamkan', ''],
    tangga: ['🪜', 'Tangga', 'Dekati pohon mangga, lalu naikkan tangga.'],
    tolong: ['🐱', 'Tolong', ''],
    pulang: ['🏠', 'Pulang', 'Hebat! Ayo kembali ke Pos Damkar.'],
  };
  function missionFires() { return (M && M.fireIds || []).map(id => FIRES[id]).filter(Boolean); }
  function startMission(m, opts = {}) {
    run++; finished = false; hideDone();
    if (m.random) {
      const zs = Object.keys(Z), zid = zs[Math.floor(Math.random() * zs.length)];
      const ids = Object.keys(FIRES).filter(k => k.startsWith(zid + ':')).sort(() => Math.random() - .5).slice(0, 2 + Math.floor(Math.random() * 3));
      m = Object.assign({}, RANDOM, { zone: zid, fireIds: ids, rescue: zid === 'desa' && Math.random() < .4, alarm: `Tiit tiit! Ada panggilan dari ${ZNAME[zid]}. Nyalakan sirene, ayo berangkat!` });
    } else m = Object.assign({}, m, { fireIds: m.fires.slice() });
    M = m; D.cur = m.random ? 'acak' : m.id; save();
    // semua api dimatikan, lalu nyalakan api milik misi ini
    Object.values(FIRES).forEach(f => f.hide()); missionFires().forEach(f => f.reset());
    if (KUCING) { KUCING.st = 'atas'; KUCING.f = 0; KUCING.obj.position.copy(KUCING.home); KUCING.obj.visible = true; }
    steps = ['sirene', 'jalan']; if (missionFires().length) steps.push('semprot'); if (m.rescue && KUCING) steps.push('tangga', 'tolong'); steps.push('pulang');
    // truk kembali ke pos, sirene/air/tangga dimatikan supaya tidak terbawa dari misi sebelumnya
    const v = g.veh; if (v.def.id !== 'pemadam') { v.setType('pemadam'); g.refreshUI(); }
    const fb = $('featBar');
    if (v.st.spray) g.feat(2); if (v.st.ladder) g.feat(0); if (g.sirenOn) g.sirenToggle();
    const tz = Z[m.zone]; g.place(POS.x, POS.z, Math.atan2(tz.road.ax - POS.x, tz.road.az - POS.z));
    active = true; si = -1; setStep(0, true); renderMisi();
  }
  function setStep(i, intro) {
    si = i; stepT = 0; lastHint = performance.now(); spokenNear = false;
    const st = steps[si]; renderSteps();
    const n = missionFires().filter(f => !f.out).length;
    let txt = STEP_INFO[st][2];
    if (st === 'jalan') txt = `Ikuti panah kuning ke ${ZNAME[M.zone]}.`;
    if (st === 'semprot') txt = `Ada ${NUM[n]} api. Dekati api, tekan tombol 💦 untuk menyemprot, dan hadapkan truk ke api.`;
    if (st === 'tolong') txt = 'Tangganya sudah naik. Kucingnya turun lewat tangga.';
    if (intro) say(M.alarm); else if (txt) say(txt);
    tip(STEP_INFO[st][0], st === 'jalan' ? `Ke ${ZNAME[M.zone]}` : st === 'semprot' ? `Padamkan ${n} api` : STEP_INFO[st][2].split('.')[0]);
  }
  function nextStep() {
    const token = run, i = si;
    if (si >= steps.length - 1) { finishMission(); return; }
    g.sfx && g.sfx.ready !== false && chime();
    setTimeout(() => { if (token === run && si === i + .5) setStep(i + 1); }, 700);
    si = i + .5; // jeda singkat, langkah lama tidak diproses lagi
  }
  function finishMission() {
    active = false; finished = true;
    const id = M.random ? 'acak' : M.id; D.done[id] = (D.done[id] || 0) + 1; D.total = (D.total || 0) + 1; save();
    try { window.PemadamEco && window.PemadamEco.mission(id, D); } catch (e) { }
    renderMisi(); renderSteps(); fanfare();
    const SAFE = ['Kalau melihat api, segera beri tahu orang dewasa.', 'Korek api dan kompor bukan mainan ya.', 'Pemadam kebakaran bisa dipanggil di nomor 113.', 'Kalau ada asap, menunduk dan keluar bersama orang dewasa.'];
    const safe = SAFE[(D.total - 1) % SAFE.length];
    say(`Hore! Misi berhasil! ${safe}`);
    const nf = missionFires().length, doneN = MISSIONS.filter(m => D.done[m.id]).length;
    const did = []; if (nf) did.push(`memadamkan ${nf} api`); if (M.rescue) did.push('menolong kucing');
    $('pdDoneBig').textContent = M.icon; $('pdDoneText').textContent = `Kamu ${did.join(' dan ')} di ${ZNAME[M.zone]}, lalu kembali ke pos. Sudah ${doneN} dari ${MISSIONS.length} misi.`;
    $('pdDoneSafe').textContent = '🧯 ' + safe;
    setTimeout(() => { if (finished) $('pdDone').hidden = false; }, 1200);
    $('pdTip').classList.remove('show');
  }
  function hideDone() { $('pdDone').hidden = true; }
  function nextMission() { const i = MISSIONS.findIndex(m => M && m.id === M.id); for (let k = 1; k <= MISSIONS.length; k++) { const m = MISSIONS[(i + k + MISSIONS.length) % MISSIONS.length]; if (!D.done[m.id]) return m; } return MISSIONS[(Math.max(0, i) + 1) % MISSIONS.length]; }

  // ---------- semprotan air: bantu bidik ke api terdekat ----------
  const jet = g.jet, lastAge = new Float32Array(jet.N).fill(99), mp = new T.V3(), md = new T.V3();
  function targetFire() {
    if (!g.veh.sprayAim(mp, md)) return null;
    const hx = md.x, hz = md.z, hl = Math.hypot(hx, hz) || 1;
    let best = null, bs = -1e9;
    for (const f of missionFires()) {
      if (f.out) continue; const dx = f.x - mp.x, dz = f.z - mp.z, d = Math.hypot(dx, dz); if (d > 34 || d < 1.5) continue;
      const cos = (dx * hx + dz * hz) / (d * hl); if (cos < .62) continue;
      const sc = cos * 2 - d / 30; if (sc > bs) { bs = sc; best = f; }
    }
    return best;
  }
  function steerJet(f) {
    if (!f) { for (let i = 0; i < jet.N; i++) lastAge[i] = jet.age[i]; return; }
    const ty = f.y + f.s * .7;
    for (let i = 0; i < jet.N; i++) {
      const a = jet.age[i];
      if (a < lastAge[i] && a < .2) {
        const px = jet.p[i * 3], py = jet.p[i * 3 + 1], pz = jet.p[i * 3 + 2];
        const dx = f.x - px + rnd(-.5, .5) * f.s, dz = f.z - pz + rnd(-.5, .5) * f.s, dy = ty - py, d = Math.hypot(dx, dz);
        const tt = Math.max(.25, d / 17), vx = dx / tt, vz = dz / tt, vy = (dy + .5 * 9.8 * tt * tt) / tt;
        const k = .9; jet.v[i * 3] = jet.v[i * 3] * (1 - k) + vx * k; jet.v[i * 3 + 1] = jet.v[i * 3 + 1] * (1 - k) + vy * k; jet.v[i * 3 + 2] = jet.v[i * 3 + 2] * (1 - k) + vz * k;
      }
      lastAge[i] = a;
    }
  }
  function waterHits(f) {
    let n = 0; const r = f.s * 1.3 + 1.2, cy = f.y + f.s * .7;
    for (let i = 0; i < jet.N; i++) { if (jet.age[i] > 5) continue; const dx = jet.p[i * 3] - f.x, dy = jet.p[i * 3 + 1] - cy, dz = jet.p[i * 3 + 2] - f.z; if (dx * dx + dz * dz < r * r && Math.abs(dy) < r + f.s) n++; }
    return n;
  }

  // ---------- suara kecil (Web Audio sendiri) ----------
  let AC = null; const ac = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function tone(f, t0, dur, vol = .08, type = 'triangle') { const c = ac(); if (!c || (g.sfx && g.sfx.muted)) return; const o = c.createOscillator(), gn = c.createGain(); o.type = type; o.frequency.value = f; gn.gain.setValueAtTime(0, c.currentTime + t0); gn.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + .01); gn.gain.linearRampToValueAtTime(0, c.currentTime + t0 + dur); o.connect(gn); gn.connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + .05); }
  function hiss() { const c = ac(); if (!c || (g.sfx && g.sfx.muted)) return; const n = c.sampleRate * .6, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500; const gn = c.createGain(); gn.gain.value = .25; s.connect(f); f.connect(gn); gn.connect(c.destination); s.start(); }
  const chime = () => [784, 988, 1175].forEach((f, i) => tone(f, i * .09, .22, .09));
  const fanfare = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .14, i === 5 ? .6 : .18, .11));
  const meow = () => { const c = ac(); if (!c || (g.sfx && g.sfx.muted)) return; const o = c.createOscillator(), gn = c.createGain(); o.frequency.setValueAtTime(650, c.currentTime); o.frequency.linearRampToValueAtTime(980, c.currentTime + .15); o.frequency.linearRampToValueAtTime(560, c.currentTime + .5); gn.gain.setValueAtTime(0, c.currentTime); gn.gain.linearRampToValueAtTime(.08, c.currentTime + .05); gn.gain.linearRampToValueAtTime(0, c.currentTime + .5); o.connect(gn); gn.connect(c.destination); o.start(); o.stop(c.currentTime + .55); };

  // ---------- HUD ----------
  function tip(e, t) { $('pdTipE').textContent = e; $('pdTipT').textContent = t; $('pdTip').classList.add('show'); }
  function setLeft(t) { const b = $('pdLeft'); if (t) { b.textContent = t; b.hidden = false; } else { b.textContent = ''; b.hidden = true; } }
  function renderSteps() {
    const el = $('pdSteps'); el.innerHTML = '';
    steps.forEach((st, i) => { const s = document.createElement('span'); s.className = 'pst' + (i < si || finished ? ' done' : '') + (Math.round(si) === i && !finished && i >= si ? ' cur' : ''); s.textContent = STEP_INFO[st][0]; s.title = STEP_INFO[st][1]; el.appendChild(s); });
    $('pdMission').textContent = M ? M.icon + ' ' + M.name : '';
    $('pdHud').hidden = !M || g.showroom;
  }
  function renderMisi() {
    const grid = $('misiGrid'); if (!grid) return; grid.innerHTML = '';
    MISSIONS.concat([RANDOM]).forEach(m => {
      const b = document.createElement('button'); b.className = 'tile' + (M && (M.random ? m.random : M.id === m.id) ? ' active' : '');
      const n = D.done[m.id] || 0; b.innerHTML = `<span class="e">${m.icon}</span>${m.name}<small class="ms">${n ? '⭐ ' + n + 'x berhasil' : m.random ? 'beda tiap main' : (m.fires.length ? '🔥 ' + m.fires.length + ' api' : '') + (m.rescue ? ' 🐱 tolong' : '')}</small>`;
      b.addEventListener('click', () => { g.setShowroom(false); g.panel(false); startMission(m); });
      grid.appendChild(b);
    });
    $('misiDone').textContent = `${MISSIONS.filter(m => D.done[m.id]).length}/${MISSIONS.length}`;
  }
  function hintBtn(sel, on) { document.querySelectorAll(sel).forEach(b => b.classList.toggle('pdHint', !!on)); }

  // ---------- pembaruan tiap bingkai ----------
  const cv = new T.V3(); let lastT = performance.now(), flick = 0;
  function tick() {
    requestAnimationFrame(tick);
    const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000), t = now / 1000; lastT = now;
    const show = !g.showroom; $('pdHud').hidden = !M || !show;
    // panel ditutup tanpa memilih misi: langsung mulai misi supaya anak tetap ada tujuan
    if (!M && show) startMission(MMAP(D.cur) || MISSIONS[0]);
    // api
    let nearest = null, nd = 1e9;
    g.camera.getWorldDirection(cv); const camYaw = Math.atan2(cv.x, cv.z) + Math.PI;
    for (const f of missionFires()) { const d = Math.hypot(f.x - F.x, f.z - F.z); f.update(dt, t, d < 70 && (steps[si] === 'semprot'), camYaw); if (!f.out && d < nd) { nd = d; nearest = f; } }
    if (nearest && nd < 60) { flick = .75 + .25 * Math.sin(t * 17) * Math.sin(t * 7.3); fireLight.position.set(nearest.x, nearest.y + 1.5, nearest.z); fireLight.intensity = 110 * flick * (.4 + .6 * nearest.hp); } else fireLight.intensity = 0;
    // warga melambai saat misi selesai
    for (const zid of Object.keys(FIRE_SPOTS)) { const w = FIRE_SPOTS[zid]._warga; if (w && w.userData.arm) w.userData.arm.rotation.z = -2.6 + (M && M.zone === zid && (finished || steps[si] === 'pulang') ? Math.sin(t * 8) * .5 : 0); }
    // kucing
    if (KUCING) {
      const k = KUCING;
      if (k.st === 'atas') { k.obj.rotation.z = Math.sin(t * 2) * .05; if (k.obj.userData && M && M.rescue && active && Math.random() < dt * .25) meow(); }
      else if (k.st === 'turun') {
        k.f = Math.min(1, k.f + dt / 3.2); const L2 = ladderTip(), f = k.f;
        if (L2) { if (f < .55) k.obj.position.lerpVectors(k.home, L2.tip, f / .55); else if (f < .9) k.obj.position.lerpVectors(L2.tip, L2.base, (f - .55) / .35); else { const p = W(Z.desa, 6, -14); k.obj.position.lerpVectors(L2.base, new T.V3(p.x, H(p.x, p.z), p.z), (f - .9) / .1); } }
        if (k.f >= 1) { k.st = 'aman'; meow(); for (let i = 0; i < 12; i++) g.puff(k.obj.position.x, k.obj.position.y + 1, k.obj.position.z, rnd(-1, 1), rnd(1.5, 3), rnd(-1, 1), 1.2, .45, '#ff6fa8'); say('Hore, kucingnya selamat! Terima kasih, Pemadam Cilik!'); if (steps[si] === 'tolong') nextStep(); }
      } else if (k.st === 'aman') { k.obj.position.y = H(k.obj.position.x, k.obj.position.z) + Math.abs(Math.sin(t * 5)) * .25; }
    }
    if (!active || !M || si !== Math.floor(si)) { steerJet(null); beacon.visible = false; $('pdArrow').hidden = true; return; }
    stepT += dt;
    const st = steps[si], zone = Z[M.zone];
    // tujuan & panah
    let tx = zone.x, tz = zone.z, label = ZNAME[M.zone];
    if (st === 'semprot' && nearest) { tx = nearest.x; tz = nearest.z; label = nearest.spot.name; }
    if ((st === 'tangga' || st === 'tolong') && KUCING) { tx = KUCING.tree.x; tz = KUCING.tree.z; label = 'pohon mangga'; }
    if (st === 'pulang' || st === 'sirene') { tx = POS.x; tz = POS.z; label = 'Pos Damkar'; }
    const dist = Math.hypot(tx - F.x, tz - F.z);
    beacon.visible = st !== 'sirene' && dist > 14; beacon.position.set(tx, H(tx, tz), tz); beacon.userData.ar.position.y = 14 + Math.sin(t * 3) * 1.2; beacon.userData.ar.rotation.y = t;
    g.camera.getWorldDirection(cv); const ca = Math.atan2(cv.x, cv.z), dx = tx - F.x, dz = tz - F.z;
    const rx = dx * -Math.cos(ca) + dz * Math.sin(ca), ry = dx * Math.sin(ca) + dz * Math.cos(ca);
    const arr = $('pdArrow'); arr.hidden = st === 'sirene' || dist < 12; arr.style.transform = `rotate(${Math.atan2(rx, ry)}rad)`; $('pdDist').textContent = dist < 12 || st === 'sirene' ? '' : `${label} · ${Math.round(dist)} m`;
    // langkah
    if (st === 'sirene') { hintBtn('#btnSiren,#tSiren', stepT > 3); if (g.sirenOn) { hintBtn('#btnSiren,#tSiren', false); nextStep(); } }
    else if (st === 'jalan') { setLeft(''); if (Math.hypot(zone.x - F.x, zone.z - F.z) < zone.r + 6) { say(`Sudah sampai di ${ZNAME[M.zone]}!`); nextStep(); } }
    else if (st === 'semprot') {
      const fires = missionFires(), left = fires.filter(f => !f.out);
      const sprayBtn = document.querySelector('#featBar button:nth-child(3)');
      hintBtn('#featBar button:nth-child(3)', !g.veh.st.spray && nd < 40 && stepT > 2);
      if (!g.veh.st.spray && nd < 30 && !spokenNear) { spokenNear = true; say('Apinya sudah dekat. Tekan tombol semprot air 💦.'); }
      const tf = g.veh.st.spray ? targetFire() : null; steerJet(tf);
      for (const f of left) { const n = waterHits(f); if (n > 0) { f.hit = .25; f.hp = Math.max(0, f.hp - dt * Math.min(1, n / 5) / 2.2); if (Math.random() < .15) hiss(); if (f.hp <= 0) { f.extinguish(); hiss(); const outN = fires.filter(q => q.out).length, l2 = fires.length - outN; say(l2 ? `${NUM[outN]}! Padam. Tinggal ${NUM[l2]} lagi.` : `${NUM[outN]}! Semua api padam!`); g.toast(l2 ? `🔥 Padam! Tinggal ${l2}` : '✅ Semua api padam!'); } } }
      const l3 = fires.filter(f => !f.out).length;
      setLeft(l3 && l3 < fires.length ? `tinggal ${l3} api` : '');
      if (!l3) { setLeft(''); hintBtn('#featBar button', false); if (g.veh.st.spray) g.feat(2); nextStep(); }
      else if (stepT > 25 && now - lastHint > 14000) { lastHint = now; say(`Masih ada ${NUM[l3]} api. Ikuti panah kuning.`); }
    } else if (st === 'tangga') {
      steerJet(null);
      const dT = Math.hypot(KUCING.tree.x - F.x, KUCING.tree.z - F.z);
      hintBtn('#featBar button:nth-child(1)', dT < 22 && !g.veh.st.ladder);
      if (dT < 22 && g.veh.cur.ladder > .9) { hintBtn('#featBar button', false); KUCING.st = 'turun'; KUCING.f = 0; meow(); nextStep(); }
      else if (dT < 22 && stepT > 2 && !spokenNear) { spokenNear = true; say('Sudah dekat pohon. Tekan tombol tangga 🪜 supaya tangganya naik.'); }
    } else if (st === 'tolong') { /* kucing turun sendiri, lanjut otomatis */ }
    else if (st === 'pulang') { hintBtn('#featBar button', false); if (Math.hypot(POS.x - F.x, POS.z - F.z) < 18) nextStep(); }
  }
  function ladderTip() {
    const v = g.veh; if (!v.parts || !v.parts.tipMuz) return null;
    const tip = new T.V3(), base = new T.V3(); v.group.updateMatrixWorld(true); v.parts.tipMuz.getWorldPosition(tip); (v.parts.tt || v.group).getWorldPosition(base);
    return { tip, base };
  }
  requestAnimationFrame(tick);

  // ---------- tombol ----------
  $('btnStart').addEventListener('click', () => { if (!M || finished) startMission(MMAP(D.cur) || MISSIONS[0]); });
  const MMAP = (id) => id === 'acak' ? RANDOM : MISSIONS.find(m => m.id === id);
  $('pdNext').addEventListener('click', () => startMission(nextMission()));
  $('pdAgain').addEventListener('click', () => startMission(M.random ? RANDOM : MMAP(M.id)));
  $('pdPick').addEventListener('click', () => { hideDone(); g.panel(true); setTimeout(() => $('misiSec').scrollIntoView({ block: 'start' }), 50); });
  $('btnUlang').addEventListener('click', () => { if (M) { g.setShowroom(false); g.panel(false); startMission(M.random ? RANDOM : MMAP(M.id)); } });
  $('btnPos').addEventListener('click', () => { g.place(POS.x, POS.z, POS.a); g.setShowroom(false); g.panel(false); g.toast('Kembali ke Pos Damkar'); });
  $('optSpeak').checked = D.speak !== false;
  $('optSpeak').addEventListener('change', (e) => { D.speak = e.target.checked; save(); if (!D.speak && window.speechSynthesis) speechSynthesis.cancel(); });
  $('pdTipBtn').addEventListener('click', () => { if (!M || !active) return; const st = steps[si]; if (st) setStep(si); });

  // ---------- awal ----------
  { const ld = $('loading'); if (ld) setTimeout(() => { if (ld.classList.contains('hide')) ld.style.pointerEvents = 'none'; }, 4000); }
  g.veh.setType('pemadam'); g.refreshUI();
  g.place(POS.x, POS.z, POS.a + Math.PI);
  M = null; renderMisi();
  window.__pemadam = { startMission, MISSIONS, RANDOM, FIRES, Z, POS, get M() { return M; }, get si() { return si; }, get steps() { return steps; }, get active() { return active; }, get finished() { return finished; }, KUCING, D, targetFire, ladderTip };
})();
