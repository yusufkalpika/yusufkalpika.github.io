import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as C from './core.js';
import PRESETS from './presets.json';

// ================= dasar =================
const $ = (id) => document.getElementById(id);
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe6ff');
scene.fog = new THREE.Fog('#bfe6ff', 50, 120);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
camera.position.set(7.5, 8.5, 11);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.2, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 5;
controls.maxDistance = 42;
controls.maxPolarAngle = 1.48;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
controls.autoRotateSpeed = 1.2;

scene.add(new THREE.HemisphereLight('#ffffff', '#7aa05a', 1.25));
const sun = new THREE.DirectionalLight('#fff6e0', 2.1);
sun.position.set(9, 18, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.02;
scene.add(sun);

// ================= lingkungan =================
// ================= lingkungan =================
const SIZES = { kecil: 16, sedang: 24, besar: 32 };
let matSize = 24;
try { const v = Number(localStorage.getItem('rakit-baut-alas')); if ([16, 24, 32].includes(v)) matSize = v; } catch (_) { /* */ }
let HALF = matSize / 2;
const STUD_R = 0.13, STUD_H = 0.12, MAT_TOP = -0.02;
(function decor() {
  const grass = new THREE.Mesh(new THREE.CircleGeometry(90, 48), new THREE.MeshStandardMaterial({ color: '#8fd16a', roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -1.25; grass.receiveShadow = true; scene.add(grass);
  const leaf = new THREE.MeshStandardMaterial({ color: '#4caf50', roughness: 0.9 });
  const trunk = new THREE.MeshStandardMaterial({ color: '#8d5a32', roughness: 0.9 });
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + 0.3, r = 32 + (i % 3) * 5;
    const t = new THREE.Group();
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 3, 8), trunk); s.position.y = 1.5; t.add(s);
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + (i % 2), 0), leaf); c.position.y = 4.2; c.castShadow = true; t.add(c);
    t.position.set(Math.cos(a) * r, -1.25, Math.sin(a) * r); scene.add(t);
  }
  const fl = ['#ff6b9a', '#ffd166', '#a78bfa', '#ffffff'];
  for (let i = 0; i < 50; i++) {
    const a = Math.random() * Math.PI * 2, r = 26 + Math.random() * 10;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshStandardMaterial({ color: fl[i % 4] }));
    f.position.set(Math.cos(a) * r, -1.0, Math.sin(a) * r); scene.add(f);
  }
})();
// meja dan alas hijau bertonjolan seperti baseplate
const wood = new THREE.MeshStandardMaterial({ color: '#c8935a', roughness: 0.8 });
const plateMat = new THREE.MeshStandardMaterial({ color: '#3aa655', roughness: 0.55 });
const MAT = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1), plateMat);
MAT.userData.kind = 'mat'; MAT.receiveShadow = true;
scene.add(MAT);
const benchGroup = new THREE.Group(); scene.add(benchGroup);
let studs = null;
const studGeo = new THREE.CylinderGeometry(STUD_R, STUD_R, STUD_H, 14); studGeo.translate(0, STUD_H / 2, 0);
function buildBench(size) {
  matSize = size; HALF = size / 2;
  const w = size + 1; // alas sedikit lebih lebar dari titik tonjolan terluar
  MAT.scale.set(w, 1, w); MAT.position.set(0, MAT_TOP - 0.1, 0);
  benchGroup.clear();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 2.6, 0.6, w + 2.6), wood);
  top.position.y = MAT_TOP - 0.2 - 0.3; top.receiveShadow = true; top.castShadow = true; benchGroup.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.9), wood);
    leg.position.set(sx * (w / 2), -1.0, sz * (w / 2)); benchGroup.add(leg);
  }
  if (studs) { scene.remove(studs); studs.dispose(); }
  const n = size + 1;
  studs = new THREE.InstancedMesh(studGeo, plateMat, n * n);
  const m = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { m.makeTranslation(i - HALF, MAT_TOP, j - HALF); studs.setMatrixAt(k++, m); }
  studs.receiveShadow = true; studs.castShadow = false;
  scene.add(studs);
  const sb = HALF + 6;
  Object.assign(sun.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb });
  sun.shadow.camera.updateProjectionMatrix();
  controls.maxDistance = 26 + size;
}
buildBench(matSize);

// ================= bentuk 3D papan =================
const EB = 0.035;
function outlineShape(o) {
  const s = new THREE.Shape();
  const R = C.R;
  if (o.kind === 'stadium') {
    s.moveTo(o.a[0], -R); s.lineTo(o.b[0], -R); s.absarc(o.b[0], 0, R, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(o.a[0], R); s.absarc(o.a[0], 0, R, Math.PI / 2, Math.PI * 1.5, false);
  } else if (o.kind === 'rect') {
    const r = o.rad, { u0, v0, u1, v1 } = o;
    if (o.flatBottom) { s.moveTo(u0, v0); s.lineTo(u1, v0); }
    else { s.moveTo(u0 + r, v0); s.lineTo(u1 - r, v0); s.quadraticCurveTo(u1, v0, u1, v0 + r); }
    s.lineTo(u1, v1 - r); s.quadraticCurveTo(u1, v1, u1 - r, v1); s.lineTo(u0 + r, v1); s.quadraticCurveTo(u0, v1, u0, v1 - r);
    if (o.flatBottom) s.lineTo(u0, v0); else { s.lineTo(u0, v0 + r); s.quadraticCurveTo(u0, v0, u0 + r, v0); }
  } else if (o.kind === 'circle') {
    s.absarc(0, 0, o.r, 0, Math.PI * 2, false);
  } else {
    o.pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    s.closePath();
  }
  return s;
}
const geoCache = new Map();
function flangeGeos(def) {
  if (geoCache.has(def.id)) return geoCache.get(def.id);
  const out = def.flanges.map((f) => {
    const sh = outlineShape(f.outline);
    for (const [u, v] of f.holes) { const h = new THREE.Path(); h.absarc(u, v, C.HOLE_R, 0, Math.PI * 2, true); sh.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: C.T - EB * 2, bevelEnabled: true, bevelThickness: EB, bevelSize: EB, bevelOffset: -EB, bevelSegments: 2, curveSegments: 14 });
    g.translate(0, 0, EB);
    const m = new THREE.Matrix4().set(f.ax[0], f.ay[0], f.n[0], f.o[0], f.ax[1], f.ay[1], f.n[1], f.o[1], f.ax[2], f.ay[2], f.n[2], f.o[2], 0, 0, 0, 1);
    g.applyMatrix4(m);
    g.computeVertexNormals();
    return g;
  });
  geoCache.set(def.id, out);
  return out;
}
const tireGeo = new THREE.TorusGeometry(1.42, 0.17, 10, 44);
tireGeo.scale(1, 1, 0.62); tireGeo.translate(0, 0, C.T / 2);
const tireMat = new THREE.MeshStandardMaterial({ color: '#222831', roughness: 0.85 });

const matCache = new Map();
function colorMat(c) {
  if (!matCache.has(c)) matCache.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: 0.18 }));
  return matCache.get(c);
}
const ghostOk = new THREE.MeshStandardMaterial({ color: '#4ade80', transparent: true, opacity: 0.55, depthWrite: false, emissive: '#166534', emissiveIntensity: 0.4 });
const ghostBad = new THREE.MeshStandardMaterial({ color: '#f87171', transparent: true, opacity: 0.5, depthWrite: false, emissive: '#7f1d1d', emissiveIntensity: 0.4 });

function partMatrix(r, p) {
  return new THREE.Matrix4().set(r[0], r[1], r[2], p[0], r[3], r[4], r[5], p[1], r[6], r[7], r[8], p[2], 0, 0, 0, 1);
}
function makePartObject(t, color, ghost) {
  const def = C.PART[t];
  const g = new THREE.Group();
  for (const geo of flangeGeos(def)) {
    const m = new THREE.Mesh(geo, ghost || colorMat(color));
    m.castShadow = !ghost; m.receiveShadow = !ghost;
    g.add(m);
  }
  if (def.wheel) {
    const tm = new THREE.Mesh(tireGeo, ghost || tireMat); tm.castShadow = !ghost; g.add(tm);
  }
  return g;
}
function setTransform(obj, r, p) {
  partMatrix(r, p).decompose(obj.position, obj.quaternion, obj.scale);
}

// ================= baut =================
const steel = new THREE.MeshStandardMaterial({ color: '#d9dee7', metalness: 0.85, roughness: 0.28 });
const brass = new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.8, roughness: 0.3 });
const headGeo = new THREE.CylinderGeometry(C.HEAD_R, C.HEAD_R, C.HEAD_H, 6); headGeo.translate(0, C.HEAD_H / 2, 0);
const slotGeo = new THREE.BoxGeometry(0.36, 0.05, 0.07); slotGeo.translate(0, C.HEAD_H + 0.005, 0);
const shankGeo = new THREE.CylinderGeometry(C.HOLE_R * 0.8, C.HOLE_R * 0.8, 1, 10); shankGeo.translate(0, -0.5, 0);
const nutGeo = (() => {
  const sh = new THREE.Shape();
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; (i ? sh.lineTo : sh.moveTo).call(sh, Math.cos(a) * C.HEAD_R, Math.sin(a) * C.HEAD_R); }
  sh.closePath();
  const h = new THREE.Path(); h.absarc(0, 0, C.HOLE_R * 0.8, 0, Math.PI * 2, true); sh.holes.push(h);
  const g = new THREE.ExtrudeGeometry(sh, { depth: C.NUT_H, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(Math.PI / 2); // tebal ke -y
  return g;
})();
const slotMat = new THREE.MeshStandardMaterial({ color: '#7b8494', metalness: 0.6, roughness: 0.5 });
const yAxis = new THREE.Vector3(0, 1, 0);
function makeBoltObject(b) {
  const g = new THREE.Group();
  g.position.set(...b.f);
  g.quaternion.setFromUnitVectors(yAxis, new THREE.Vector3(...b.n));
  const inner = new THREE.Group(); g.add(inner);
  const head = new THREE.Mesh(headGeo, steel); head.castShadow = true; inner.add(head);
  inner.add(new THREE.Mesh(slotGeo, slotMat));
  const sh = new THREE.Mesh(shankGeo, steel); sh.scale.y = b.len + C.NUT_H + C.TIP; inner.add(sh);
  const nut = new THREE.Mesh(nutGeo, brass); nut.position.y = -b.len; nut.castShadow = true; g.add(nut);
  g.userData = { kind: 'bolt', uid: b.u, inner, nut };
  g.traverse((o) => { if (o.isMesh) o.userData = { kind: 'bolt', uid: b.u }; });
  return g;
}

// ================= keadaan & tampilan =================
let state = C.newState();
const partObjs = new Map();
const boltObjs = new Map();
const root = new THREE.Group(); scene.add(root);
const anims = [];

function clearScene() {
  for (const o of partObjs.values()) root.remove(o.userData.holder || o);
  for (const o of boltObjs.values()) root.remove(o.userData.holder || o);
  partObjs.clear(); boltObjs.clear();
  root.clear();
}
function addPartView(q, pop) {
  const o = makePartObject(q.t, q.c);
  setTransform(o, q.r, q.p);
  o.userData = { kind: 'part', uid: q.u };
  o.traverse((m) => { if (m.isMesh) m.userData = { kind: 'part', uid: q.u }; });
  root.add(o);
  partObjs.set(q.u, o);
  if (pop) { o.scale.setScalar(0.6); anims.push({ t: 0, d: 0.22, f: (k) => o.scale.setScalar(0.6 + 0.4 * easeBack(k)) }); }
  return o;
}
function addBoltView(b, animate) {
  const o = makeBoltObject(b);
  root.add(o);
  boltObjs.set(b.u, o);
  if (animate) {
    const { inner, nut } = o.userData;
    const y0 = inner.position.y;
    inner.position.y = 1.4; nut.visible = false;
    anims.push({ t: 0, d: 0.25, f: (k) => { inner.position.y = y0 + 1.4 * (1 - k) * (1 - k); } });
    anims.push({ t: -0.28, d: 0.55, f: (k) => { nut.visible = true; nut.position.y = -b.len - 0.9 * (1 - k); nut.rotation.y = (1 - k) * 12; } });
  }
  return o;
}
function buildAll() {
  clearScene();
  for (const q of state.parts) addPartView(q);
  for (const b of state.bolts) addBoltView(b);
  updateCounts();
}
function fitView(animate) {
  const box = new THREE.Box3();
  for (const o of partObjs.values()) box.expandByObject(o);
  if (box.isEmpty()) box.set(new THREE.Vector3(-3, 0, -3), new THREE.Vector3(3, 2, 3));
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  const dist = Math.min(34, Math.max(8, Math.max(sz.x, sz.y * 1.3, sz.z) * 1.6));
  const dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.y < 0.35) { dir.y = 0.45; dir.normalize(); }
  const toT = c.clone(), toP = c.clone().addScaledVector(dir, dist);
  if (!animate) { controls.target.copy(toT); camera.position.copy(toP); return; }
  const t0 = controls.target.clone(), p0 = camera.position.clone();
  anims.push({ t: 0, d: 0.6, f: (k) => { const e = easeOut(k); controls.target.lerpVectors(t0, toT, e); camera.position.lerpVectors(p0, toP, e); } });
}
function applySettle(moves) {
  for (const mv of moves) {
    const objs = [];
    for (const u of mv.uids) if (partObjs.has(u)) objs.push(partObjs.get(u));
    for (const b of state.bolts) if (mv.uids.includes(b.parts[0]) && boltObjs.has(b.u)) objs.push(boltObjs.get(b.u));
    const from = objs.map((o) => o.position.y);
    anims.push({ t: 0, d: 0.35, f: (k) => objs.forEach((o, i) => { o.position.y = from[i] + mv.dy * easeOut(k); }) });
  }
}
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const easeBack = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

// ================= simpan, urungkan =================
const KEY = 'rakit-baut-v1';
const undoStack = [];
function snapshot() { undoStack.push(C.serialize(state)); if (undoStack.length > 60) undoStack.shift(); $('btnUndo').classList.toggle('off', false); }
function save() { try { localStorage.setItem(KEY, C.serialize(state)); } catch (_) { /* penuh */ } }
function undo() {
  if (!undoStack.length || playing) return;
  state = C.deserialize(undoStack.pop());
  buildAll(); save(); sfx.pop();
  $('btnUndo').classList.toggle('off', !undoStack.length);
}

// ================= suara =================
const SET_KEY = 'rakit-baut-set';
const settings = { sfx: true, talk: true, music: 'mati' };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SET_KEY) || '{}')); } catch (_) { /* */ }
function saveSettings() { try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch (_) { /* */ } }
let actx = null;
function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return null; } } if (actx.state === 'suspended') actx.resume(); return actx; }
function tone(freq, dur, type = 'sine', vol = 0.18, when = 0, slide = 0, music = false) {
  if (!music && !settings.sfx) return; const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, when, hp = 2000) {
  if (!settings.sfx) return; const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = a.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const sfx = {
  ui: () => tone(880, 0.06, 'sine', 0.08),
  place: () => { tone(190, 0.16, 'triangle', 0.3); tone(380, 0.08, 'sine', 0.08, 0.01); },
  bolt: () => { for (let i = 0; i < 7; i++) { noise(0.025, 0.35, 0.28 + i * 0.07, 2500 + i * 300); tone(1400 + i * 120, 0.02, 'square', 0.03, 0.28 + i * 0.07); } tone(520, 0.12, 'triangle', 0.12, 0.8); },
  pop: () => tone(520, 0.14, 'sine', 0.16, 0, -300),
  no: () => { tone(150, 0.18, 'sawtooth', 0.07); tone(120, 0.2, 'sawtooth', 0.06, 0.1); },
  paint: () => noise(0.18, 0.12, 0, 900),
  yay: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, i * 0.11)),
  fall: () => tone(400, 0.5, 'sine', 0.14, 0, -320),
};
const MUSIC = {
  mati: { name: 'Mati', e: '🔇' },
  ceria: { name: 'Ceria', e: '🎈', notes: [523, 587, 659, 784, 880, 1046], wave: 'triangle', gap: [230, 160], vol: 0.05, bass: 0.45 },
  tenang: { name: 'Tenang', e: '🌙', notes: [262, 294, 330, 392, 440, 523], wave: 'sine', gap: [650, 400], vol: 0.06, bass: 0.3 },
  kotak: { name: 'Kotak musik', e: '🎠', notes: [1046, 1175, 1318, 1568, 1760, 2093], wave: 'sine', gap: [320, 200], vol: 0.035, bass: 0 },
};
let musicTimer = null;
function musicTick() {
  const m = MUSIC[settings.music];
  if (!m || !m.notes) return;
  const i = Math.floor(Math.random() * m.notes.length);
  tone(m.notes[i], 0.5, m.wave, m.vol, 0, 0, true);
  if (Math.random() < m.bass) tone(m.notes[(i + 2) % m.notes.length] / 2, 0.8, 'sine', m.vol * 0.8, 0, 0, true);
  musicTimer = setTimeout(musicTick, m.gap[0] + Math.random() * m.gap[1]);
}
function setMusic(k) { settings.music = k; saveSettings(); clearTimeout(musicTimer); if (MUSIC[k] && MUSIC[k].notes) { ac(); musicTick(); } }
function say(text) {
  if (!settings.talk || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'id-ID'; u.rate = 1; u.pitch = 1.15; speechSynthesis.speak(u); } catch (_) { /* tidak ada suara */ }
}

// ================= UI =================
const COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#3b82f6', '#a855f7', '#ec4899', '#f8fafc', '#64748b'];
let mode = 'papan';
let selType = 'b5';
let selColor = '#ef4444';
let anchor = 0, roll = 0, upright = false;
let playing = false;

function toast(msg, ms = 2200) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), ms);
}
function partIcon(def, color) {
  // gambar SVG dari bentuk papan sayap pertama
  const f = def.flanges[0];
  const sh = outlineShape(f.outline);
  const pts = sh.getPoints(18);
  let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
  for (const p of pts) { mnx = Math.min(mnx, p.x); mny = Math.min(mny, p.y); mxx = Math.max(mxx, p.x); mxy = Math.max(mxy, p.y); }
  if (def.bracket) mxy += 0.5;
  const w = mxx - mnx, h = mxy - mny, s = 40 / Math.max(w, h, 2.2);
  const tx = (x) => ((x - mnx) * s + (48 - w * s) / 2).toFixed(1), ty = (y) => (48 - ((y - mny) * s + (48 - h * s) / 2)).toFixed(1);
  let d = pts.map((p, i) => (i ? 'L' : 'M') + tx(p.x) + ' ' + ty(p.y)).join(' ') + 'Z';
  let extra = '';
  if (def.bracket) extra = `<rect x="${tx(mnx)}" y="${ty(0.42 + 0.5)}" width="${(w * s).toFixed(1)}" height="${(0.5 * s).toFixed(1)}" rx="3" fill="${color}" style="filter:brightness(.75)"/>`;
  if (def.wheel) extra = `<circle cx="${tx(0)}" cy="${ty(0)}" r="${(1.5 * s).toFixed(1)}" fill="none" stroke="#222831" stroke-width="${(0.3 * s).toFixed(1)}"/>`;
  const holes = f.holes.map(([u, v]) => `<circle cx="${tx(u)}" cy="${ty(v)}" r="${Math.max(2, C.HOLE_R * s).toFixed(1)}" fill="#0e1628"/>`).join('');
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="${color}" stroke="rgba(0,0,0,.25)" stroke-width="1"/>${extra}${holes}</svg>`;
}
const GROUPS = [['b3', 'b5', 'b7', 'b9'], ['k3', 'k53', 'L', 'seg'], ['Lk', 'siku', 'Lb'], ['roda', 'cak']];
const PANELS = [
  { id: 'bentuk', name: 'Bentuk', e: '🧩' },
  { id: 'warna', name: 'Warna', e: '🎨' },
  { id: 'alas', name: 'Alas', e: '🟩' },
  { id: 'bangunan', name: 'Bangunan', e: '🏗️' },
  { id: 'musik', name: 'Musik', e: '🎵' },
  { id: 'suara', name: 'Suara', e: '🔊' },
  { id: 'lainnya', name: 'Lainnya', e: '⚙️' },
  { id: 'cara', name: 'Cara main', e: '📖' },
];
let panel = 'bentuk';
let drawerOpen = true;
function holeCount(def) { return C.localHoles(def).length; }
function tile(html, cls, onclick, title) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'tile ' + (cls || ''); b.innerHTML = html; if (title) b.title = title; b.onclick = onclick; return b;
}
function svgPlate(up) {
  return up
    ? '<svg viewBox="0 0 48 48"><rect x="18" y="6" width="12" height="34" rx="4" fill="#ffd166"/><circle cx="24" cy="13" r="2.6" fill="#0e1628"/><circle cx="24" cy="23" r="2.6" fill="#0e1628"/><circle cx="24" cy="33" r="2.6" fill="#0e1628"/><rect x="6" y="40" width="36" height="4" rx="2" fill="#3aa655"/></svg>'
    : '<svg viewBox="0 0 48 48"><path d="M6 30 L30 22 L42 28 L18 36 Z" fill="#ffd166"/><circle cx="16" cy="30" r="2.2" fill="#0e1628"/><circle cx="24" cy="27.5" r="2.2" fill="#0e1628"/><circle cx="32" cy="25" r="2.2" fill="#0e1628"/><rect x="6" y="40" width="36" height="4" rx="2" fill="#3aa655"/></svg>';
}
function svgBase(n) {
  let d = '';
  const step = 36 / (n - 1);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d += `<circle cx="${(6 + i * step).toFixed(1)}" cy="${(6 + j * step).toFixed(1)}" r="${Math.max(1.2, 9 / n).toFixed(1)}" fill="#6fd08a"/>`;
  return `<svg viewBox="0 0 48 48"><rect x="1" y="1" width="46" height="46" rx="5" fill="#3aa655"/>${d}</svg>`;
}
function buildRail() {
  const r = $('rail'); r.innerHTML = '';
  for (const p of PANELS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rbtn' + (p.id === panel && drawerOpen ? ' on' : '');
    b.innerHTML = `<i>${p.e}</i><span>${p.name}</span>`; b.title = p.name;
    b.onclick = () => { if (panel === p.id && drawerOpen) drawerOpen = false; else { panel = p.id; drawerOpen = true; } sfx.ui(); buildTray(); };
    r.appendChild(b);
  }
}
function buildTray() {
  buildRail();
  document.body.classList.toggle('drawer-closed', !drawerOpen);
  const P = PANELS.find((x) => x.id === panel);
  $('dTitle').innerHTML = `<i>${P.e}</i>${P.name}`;
  const box = $('dBody'); box.innerHTML = ''; box.className = 'dbody p-' + panel;
  const grid = (cls) => { const g = document.createElement('div'); g.className = 'tgrid ' + (cls || ''); box.appendChild(g); return g; };
  if (panel === 'bentuk') {
    const o = grid('two');
    o.appendChild(tile(svgPlate(false) + '<b>Tidur</b>', upright ? '' : 'on', () => setUpright(false)));
    o.appendChild(tile(svgPlate(true) + '<b>Berdiri</b>', upright ? 'on' : '', () => setUpright(true)));
    for (const g of GROUPS) {
      const gg = grid('parts');
      for (const id of g) {
        const def = C.PART[id];
        const pt = gg.appendChild(tile(partIcon(def, selColor) + `<b>${def.name}</b><small>${holeCount(def)} lubang</small>`, (mode === 'papan' && id === selType) ? 'on' : '', () => {
          selType = id; anchor = 0; if (!upright) roll = 0;
          setMode('papan'); buildTray(); say(def.say); refreshGhost(); updateGhostBar();
        }, def.name));
        pt.dataset.id = id;
      }
    }
  } else if (panel === 'warna') {
    const g = grid('colors');
    for (const c of COLORS) {
      const b = tile('', 'swatch' + (c === selColor ? ' on' : ''), () => { selColor = c; sfx.ui(); buildTray(); refreshGhost(); if (mode !== 'cat' && mode !== 'papan') setMode('cat'); });
      b.style.setProperty('--sw', c); g.appendChild(b);
    }
    const hint = document.createElement('p'); hint.className = 'dhint'; hint.textContent = '🎨 Pilih warna, lalu pasang papan baru atau pakai alat Cat'; box.appendChild(hint);
  } else if (panel === 'alas') {
    const g = grid('one');
    for (const [name, size] of Object.entries(SIZES)) {
      g.appendChild(tile(svgBase(size / 4 + 1) + `<b>${name[0].toUpperCase() + name.slice(1)}</b><small>${size}×${size}</small>`, 'wide' + (size === matSize ? ' on' : ''), () => setMatSize(size)));
    }
  } else if (panel === 'bangunan') {
    const g = grid('one');
    for (const sm of SAMPLES) g.appendChild(tile(`<img src="contoh-${sm.id}.jpg" alt=""><b>${sm.e} ${sm.name}</b>`, 'photo', () => loadSample(sm.id)));
    g.appendChild(tile('<i class="big">✨</i><b>Mulai kosong</b>', 'wide', () => { if (state.parts.length) $('ask').hidden = false; }));
  } else if (panel === 'musik') {
    const g = grid('two');
    for (const [k, m] of Object.entries(MUSIC)) g.appendChild(tile(`<i class="big">${m.e}</i><b>${m.name}</b>`, settings.music === k ? 'on' : '', () => { setMusic(k); sfx.ui(); buildTray(); }));
  } else if (panel === 'suara') {
    const g = grid('two');
    g.appendChild(tile(`<i class="big">${settings.sfx ? '🔔' : '🔕'}</i><b>Efek suara</b><small>${settings.sfx ? 'Nyala' : 'Mati'}</small>`, settings.sfx ? 'on' : '', () => { settings.sfx = !settings.sfx; saveSettings(); sfx.ui(); buildTray(); }));
    g.appendChild(tile(`<i class="big">${settings.talk ? '🗣️' : '🤐'}</i><b>Sebut nama</b><small>${settings.talk ? 'Nyala' : 'Mati'}</small>`, settings.talk ? 'on' : '', () => { settings.talk = !settings.talk; saveSettings(); if (!settings.talk && 'speechSynthesis' in window) speechSynthesis.cancel(); say('Halo'); buildTray(); }));
  } else if (panel === 'lainnya') {
    const g = grid('two');
    g.appendChild(tile('<i class="big">↶</i><b>Urungkan</b>', undoStack.length ? '' : 'dim', () => undo()));
    g.appendChild(tile('<i class="big">🗑️</i><b>Kosongkan</b>', state.parts.length ? '' : 'dim', () => { if (state.parts.length) $('ask').hidden = false; }));
    g.appendChild(tile('<i class="big">🎯</i><b>Lihat semua</b>', '', () => { fitView(true); sfx.ui(); }));
    g.appendChild(tile('<i class="big">⛶</i><b>Layar penuh</b>', '', () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (_) { /* */ } }));
    g.appendChild(tile('<i class="big">🏠</i><b>Ruang Main</b>', '', () => { location.assign('https://yusufkalpika.github.io/'); }));
  } else if (panel === 'cara') {
    const steps = [
      ['🧩', 'Pilih bentuk', 'Buka 🧩 dan ketuk papan.'],
      ['👆', 'Taruh di alas', 'Ketuk alas hijau, lalu ✔ Pasang.'],
      ['🥞', 'Tumpuk', 'Ketuk lubang papan untuk menumpuk papan lain.'],
      ['📐', 'Berdiri', 'Pakai L supaya papan berdiri bisa menyambung.'],
      ['🔩', 'Pasang baut', 'Pilih 🔩 Baut, ketuk lubang yang bertumpuk.'],
      ['▶', 'Coba', 'Yang belum dibaut jatuh. Roda dengan satu baut berputar.'],
    ];
    const g = grid('one');
    steps.forEach(([e, t, d], i) => { const c = document.createElement('div'); c.className = 'step'; c.innerHTML = `<i>${e}</i><div><b>${i + 1}. ${t}</b><span>${d}</span></div>`; g.appendChild(c); });
  }
  if (typeof resize === 'function' && resize.ready) resize();
}
// tombol kanan selalu tampil; yang tidak bisa dipakai dibuat redup
function updateGhostBar() {
  const editing = mode === 'papan' && !playing;
  for (const id of ['btnFlip', 'btnRot', 'btnHole']) $(id).disabled = !editing;
  $('btnOk').disabled = !(editing && ghostCand && ghostOkFlag);
  $('ghostBar').classList.toggle('idle', !editing);
}
function setMode(m) {
  if (playing) return;
  mode = m;
  document.querySelectorAll('#modes [data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
  document.body.dataset.mode = m;
  dockSize();
  if (m === 'cat' && drawerOpen && panel === 'bentuk') { panel = 'warna'; }
  if (typeof buildTray === 'function' && document.getElementById('rail')) buildTray();
  if (typeof updateGhostBar === 'function') updateGhostBar();
  clearGhost(); setMarker(null);
  const tips = { papan: 'Ketuk alas atau lubang untuk memasang papan', baut: 'Ketuk lubang yang bertumpuk untuk memasang baut', cat: 'Pilih warna, lalu ketuk papan', hapus: 'Ketuk papan atau baut untuk melepasnya' };
  toast(tips[m]);
}
function updateCounts() {
  $('cntParts').textContent = state.parts.length;
  $('cntBolts').textContent = state.bolts.length;
}

// ================= sasaran & bayangan =================
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let ghost = null, ghostTarget = null, ghostCand = null, ghostOkFlag = false;
const marker = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.06, 8, 24), new THREE.MeshBasicMaterial({ color: '#ffd166', depthTest: false, transparent: true }));
marker.renderOrder = 10; marker.visible = false; scene.add(marker);

function pickTarget(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([MAT, root], true).filter((h) => h.object.userData && h.object.userData.kind);
  const h = hits[0] || null;
  const dMesh = h ? h.distance : Infinity;
  // cari lubang terdekat yang menghadap kamera (lebih longgar daripada mengenai lubangnya persis)
  const o = ray.ray.origin.toArray(), d = ray.ray.direction.toArray();
  let best = null, bt = Infinity;
  for (const q of state.parts) {
    for (const hole of C.partHoles(q)) {
      for (const side of [1, -1]) {
        const n = C.mul(hole.n, side);
        const dn = C.dot(d, n);
        if (dn > -0.15) continue;
        const F = side > 0 ? C.add(hole.p, C.mul(hole.n, C.T)) : hole.p;
        const t = C.dot(C.sub(F, o), n) / dn;
        if (t < 0 || t > dMesh + 0.08 || t >= bt) continue;
        const P = C.add(o, C.mul(d, t));
        if (Math.hypot(...C.sub(P, F)) > 0.45) continue;
        bt = t; best = { uid: q.u, hole: hole.i, F: F.map((v) => Math.round(v * 1e4) / 1e4), n: n.map(Math.round) };
      }
    }
  }
  if (best) return { ...best, part: best.uid, key: 'h' + best.uid + ':' + best.hole + ':' + best.n.join(',') };
  if (!h) return null;
  const ud = h.object.userData;
  if (ud.kind === 'mat') {
    const gx = Math.round(h.point.x), gz = Math.round(h.point.z);
    if (Math.abs(gx) > HALF || Math.abs(gz) > HALF) return null;
    return { mat: true, key: 'm' + gx + ',' + gz, F: [gx, 0, gz], n: [0, 1, 0] };
  }
  if (ud.kind === 'part') return { part: ud.uid, key: 'p' + ud.uid };
  if (ud.kind === 'bolt') return { bolt: ud.uid, key: 'b' + ud.uid };
  return null;
}
function setMarker(t, ok = true) {
  if (!t || !t.F) { marker.visible = false; return; }
  marker.visible = true;
  marker.position.set(...t.F).addScaledVector(new THREE.Vector3(...t.n), 0.03);
  marker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...t.n));
  marker.material.color.set(ok ? '#ffd166' : '#f87171');
}
function clearGhost() {
  if (ghost) scene.remove(ghost);
  ghost = null; ghostTarget = null; ghostCand = null;
  updateGhostBar();
}
function showGhost(t) {
  if (!t || !t.F) { clearGhost(); setMarker(null); return; }
  ghostTarget = t;
  refreshGhost();
}
function refreshGhost() {
  if (!ghostTarget || mode !== 'papan') { clearGhost(); return; }
  if (upright && !ghostTarget.mat) { if (ghost) scene.remove(ghost); ghost = null; ghostCand = null; ghostOkFlag = false; setMarker(ghostTarget, false); updateGhostBar(); return; }
  const cand = upright ? C.placementUpright(selType, ghostTarget.F, ghostTarget.n, anchor, roll) : C.placement(selType, ghostTarget.F, ghostTarget.n, anchor, roll);
  if (upright && ghostTarget.mat) {
    // berdiri di antara tonjolan alas, bukan di atasnya
    const hs = C.localHoles(C.PART[selType]);
    const w = C.mv(cand.r, hs[((anchor % hs.length) + hs.length) % hs.length].n);
    cand.p = C.add(cand.p, C.mul(w, 0.5 - C.T / 2)).map((v) => Math.round(v * 1e4) / 1e4);
  }
  const col = C.collides(state, cand);
  ghostOkFlag = !col;
  ghostCand = cand;
  if (ghost) scene.remove(ghost);
  ghost = makePartObject(selType, selColor, ghostOkFlag ? ghostOk : ghostBad);
  setTransform(ghost, cand.r, cand.p);
  ghost.traverse((m) => { if (m.isMesh) { m.renderOrder = 5; m.raycast = () => {}; } });
  scene.add(ghost);
  setMarker(ghostTarget, ghostOkFlag);
  updateGhostBar();
}

// ================= aksi =================
let firstHints = { placed: 0, bolted: 0 };
let ghostWasMat = false;
function placeNow() {
  if (!ghostCand || !ghostTarget) return;
  if (!ghostOkFlag) { sfx.no(); toast('Tidak muat, tabrakan dengan papan atau baut. Coba putar ⟳'); return; }
  snapshot();
  ghostWasMat = !!ghostTarget.mat;
  const q = C.addPart(state, ghostCand, selColor);
  addPartView(q, true);
  sfx.place();
  const moves = C.settle(state);
  applySettle(moves);
  clearGhost(); setMarker(null); hoverKey = null;
  updateCounts(); save();
  firstHints.placed++;
  if (upright && !firstHints.upHint) { firstHints.upHint = 1; setTimeout(() => !playing && toast('Supaya papan berdiri menyatu, pasang L lalu tempel papan di sisi tegaknya', 3800), 700); }
  if (firstHints.placed === 1) setTimeout(() => !playing && toast('Bagus! Taruh papan lain menumpuk di atas lubangnya', 3200), 600);
  if (firstHints.placed === 2 && !firstHints.bolted) setTimeout(() => !playing && toast('Sekarang pilih 🔩 Baut, lalu ketuk lubang yang bertumpuk', 3600), 600);
}
function boltAt(t) {
  if (!t || !t.F) return;
  const plan = C.boltPlan(state, t.F, t.n);
  if (!plan) return;
  if (plan.blocked === 'ada') { sfx.no(); toast('Di sini sudah ada baut'); return; }
  if (plan.blocked === 'halang') { sfx.no(); toast('Bautnya terhalang papan lain di belakang'); return; }
  snapshot();
  const b = C.addBolt(state, plan.bolt);
  addBoltView(b, true);
  sfx.bolt();
  if (plan.bolt.parts.length === 1) setTimeout(() => !playing && toast('Baut ini hanya menembus satu papan. Tumpuk papan dulu supaya menyatu'), 700);
  const moves = C.settle(state); applySettle(moves);
  updateCounts(); save();
  firstHints.bolted++;
  if (firstHints.bolted === 1) setTimeout(() => !playing && toast('Kencang! Tekan ▶ Coba untuk menguji rakitanmu', 3400), 900);
}
function paintAt(t) {
  if (!t || !t.part) return;
  const q = state.parts.find((x) => x.u === t.part);
  if (!q || q.c === selColor) return;
  snapshot();
  q.c = selColor;
  const o = partObjs.get(q.u);
  o.traverse((m) => { if (m.isMesh && m.geometry !== tireGeo) m.material = colorMat(selColor); });
  sfx.paint(); save();
}
function removeAt(t) {
  if (!t) return;
  if (t.bolt) {
    snapshot();
    const o = boltObjs.get(t.bolt);
    C.removeBolt(state, t.bolt); boltObjs.delete(t.bolt);
    const { inner, nut } = o.userData;
    anims.push({ t: 0, d: 0.45, f: (k) => { nut.position.y -= 0.03; nut.rotation.y += 0.5; inner.position.y = 1.6 * k * k; }, end: () => root.remove(o) });
    sfx.pop();
  } else if (t.part) {
    snapshot();
    const gone = C.removePart(state, t.part);
    const o = partObjs.get(t.part); partObjs.delete(t.part);
    anims.push({ t: 0, d: 0.25, f: (k) => o.scale.setScalar(1 - k * 0.9), end: () => root.remove(o) });
    for (const b of gone) { const bo = boltObjs.get(b.u); boltObjs.delete(b.u); if (bo) root.remove(bo); }
    sfx.pop();
  } else return;
  const moves = C.settle(state); applySettle(moves);
  updateCounts(); save();
}

// ================= sentuh =================
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, n: (down && down.n) || 0 }; });
canvas.addEventListener('pointermove', (e) => {
  if (playing || e.pointerType !== 'mouse' || e.buttons) return;
  const t = pickTarget(e.clientX, e.clientY);
  hover(t);
});
canvas.addEventListener('pointerup', (e) => {
  if (!down || down.id !== e.pointerId) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
  down = null;
  if (moved > 9 || dt > 650 || playing) return;
  tap(e.clientX, e.clientY, e.pointerType === 'mouse');
});
let hoverKey = null;
function hover(t) {
  const key = t ? t.key : null;
  if (key === hoverKey) return;
  hoverKey = key;
  if (mode === 'papan') { if (t && t.F) showGhost(t); else { clearGhost(); setMarker(null); } }
  else if (mode === 'baut') {
    if (t && t.F) { const p = C.boltPlan(state, t.F, t.n); setMarker(t, p && !p.blocked); } else setMarker(null);
  } else setMarker(null);
}
function tap(x, y, isMouse) {
  ac();
  const t = pickTarget(x, y);
  if (mode === 'papan') {
    if (!t || !t.F) { if (t && t.bolt) toast('Itu baut. Ketuk lubang yang kosong'); return; }
    if (upright && !t.mat) { sfx.no(); setMarker(t, false); toast('Papan berdiri hanya di alas. Untuk menyambung, pakai L kecil, L sedang, atau L besar', 3600); return; }
    if (isMouse || (ghostTarget && ghostTarget.key === t.key)) { if (!ghostTarget || ghostTarget.key !== t.key) showGhost(t); placeNow(); }
    else { showGhost(t); sfx.ui(); }
  } else if (mode === 'baut') {
    if (t && t.bolt) { toast('Sudah dibaut. Mau lepas? Pakai 🧽 Lepas'); return; }
    if (!t || !t.F) { if (t && t.mat) toast('Ketuk lubang di papan'); return; }
    boltAt(t); setMarker(null); hoverKey = null;
  } else if (mode === 'cat') paintAt(t);
  else if (mode === 'hapus') removeAt(t);
}

// ================= mode Coba =================
let play = null;
function startPlay() {
  if (!state.parts.length) { toast('Rakit dulu beberapa papan'); return; }
  playing = true; document.body.classList.add('playing'); updateGhostBar();
  clearGhost(); setMarker(null);
  $('btnPlay').innerHTML = '⏹<span>Selesai</span>';
  const an = C.analyse(state);
  play = { t: 0, falls: [], spins: [], drives: [], drops: [] };
  // bagian lepas jatuh
  for (const u of an.loose) {
    const o = partObjs.get(u); if (!o) continue;
    const q = state.parts.find((x) => x.u === u);
    const minY = Math.min(...C.partBoxes(q).map((b) => b.mn[1]));
    play.falls.push({ o, y0: o.position.y, dy: -Math.max(0, minY) - 0.02, ax: new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize(), q0: o.quaternion.clone(), side: new THREE.Vector3((Math.random() - 0.5) * 1.5, 0, (Math.random() - 0.5) * 1.5), p0: o.position.clone() });
  }
  for (const b of state.bolts) if (b.parts.some((u) => an.loose.includes(u))) { const o = boltObjs.get(b.u); if (o && b.parts.every((u) => an.loose.includes(u))) play.falls.push({ o, y0: o.position.y, dy: -o.position.y + 0.2, ax: new THREE.Vector3(1, 0, 0), q0: o.quaternion.clone(), side: new THREE.Vector3(), p0: o.position.clone() }); }
  // kelompok utama turun kalau penyangganya jatuh
  const keep = { parts: state.parts.filter((q) => an.main.has(q.u)).map((q) => ({ ...q, p: q.p.slice() })), bolts: state.bolts.filter((b) => b.parts.every((u) => an.main.has(u))).map((b) => ({ ...b, f: b.f.slice() })), next: 0 };
  const moves = C.settle(keep);
  const dropOf = new Map();
  for (const mv of moves) for (const u of mv.uids) dropOf.set(u, mv.dy);
  // putaran
  const pivots = new Map();
  for (const s of an.spin) {
    const o = partObjs.get(s.u); if (!o) continue;
    const pv = new THREE.Group(); pv.position.set(...s.at); root.add(pv); pv.attach(o);
    pivots.set(s.u, pv);
    play.spins.push({ pv, axis: new THREE.Vector3(...s.axis), centred: s.centred, wheel: s.wheel, ang: 0, horiz: Math.abs(s.axis[1]) < 0.5, u: s.u });
  }
  // mobil: kelompok baut dengan >=2 roda berputar sejajar mendatar
  const bg = C.boltGroups(state);
  for (const g of bg) {
    const wheels = play.spins.filter((s) => s.wheel && s.centred && s.horiz && g.includes(s.u));
    if (wheels.length < 2) continue;
    const a = wheels[0].axis;
    if (!wheels.every((w) => Math.abs(Math.abs(w.axis.dot(a)) - 1) < 1e-3)) continue;
    const drv = new THREE.Group(); root.add(drv);
    for (const u of g) {
      if (!an.main.has(u)) continue;
      drv.attach(pivots.get(u) || partObjs.get(u));
    }
    for (const b of state.bolts) if (b.parts.every((u) => g.includes(u) && an.main.has(u))) { const o = boltObjs.get(b.u); if (o) drv.attach(o); }
    const dir = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), a).normalize();
    wheels.forEach((w) => { w.drive = true; w.sign = w.axis.dot(a) > 0 ? 1 : -1; });
    play.drives.push({ drv, dir, a, wheels, x: 0 });
  }
  // turunkan kelompok utama
  for (const [u, dy] of dropOf) {
    if (Math.abs(dy) < 1e-3) continue;
    const o = pivots.get(u) || partObjs.get(u);
    let top = o; while (top.parent && top.parent !== root) top = top.parent;
    if (!play.drops.some((d) => d.o === top)) play.drops.push({ o: top, y0: top.position.y, dy });
  }
  for (const b of keep.bolts) { if (!dropOf.has(b.parts[0])) continue; const o = boltObjs.get(b.u); if (!o || o.parent !== root) continue; play.drops.push({ o, y0: o.position.y, dy: dropOf.get(b.parts[0]) }); }
  controls.autoRotate = true;
  sfx.ui();
  if (an.loose.length) { setTimeout(sfx.fall, 150); toast(`${an.loose.length} papan jatuh karena belum dibaut. Pasang baut supaya menyatu`, 4200); say('Aduh, ada yang jatuh. Pasang baut dulu ya'); }
  else { setTimeout(() => { sfx.yay(); confetti(); }, 300); toast(play.drives.length ? 'Hore! Mobilnya jalan 🚗' : (play.spins.some((s) => s.centred) ? 'Hore! Kokoh dan bisa berputar 🌀' : 'Hore! Rakitanmu kokoh 💪'), 3800); say('Hore, kokoh!'); }
  if (play.spins.length && !an.loose.length) setTimeout(() => toast('Papan dengan satu baut bisa berputar. Dua baut membuatnya diam', 4200), 4000);
}
function stopPlay() {
  playing = false; document.body.classList.remove('playing'); setTimeout(updateGhostBar, 0);
  controls.autoRotate = false;
  $('btnPlay').innerHTML = '▶<span>Coba</span>';
  play = null;
  buildAll();
}
function stepPlay(dt) {
  if (!play) return;
  play.t += dt;
  const t = play.t;
  for (const f of play.falls) {
    const k = Math.min(1, t / 0.7);
    const e = k * k;
    f.o.position.set(f.p0.x + f.side.x * k, f.y0 + f.dy * e + (k === 1 ? Math.abs(Math.sin((t - 0.7) * 9)) * Math.max(0, 0.3 - (t - 0.7) * 0.4) : 0), f.p0.z + f.side.z * k);
    f.o.quaternion.copy(f.q0).premultiply(new THREE.Quaternion().setFromAxisAngle(f.ax, k * 1.2));
  }
  for (const d of play.drops) { const k = Math.min(1, Math.max(0, (t - 0.4) / 0.5)); d.o.position.y = d.y0 + d.dy * k * k; }
  for (const dr of play.drives) {
    const x = Math.sin(Math.max(0, t - 0.9) * 0.7) * 3.2;
    const dx = x - dr.x; dr.x = x;
    dr.drv.position.copy(dr.dir).multiplyScalar(x);
    for (const w of dr.wheels) { w.ang -= (dx / 1.6) * w.sign; }
  }
  for (const s of play.spins) {
    if (s.drive) { /* ikut jalan */ } else if (s.centred) s.ang += dt * 2.6;
    else s.ang = s.horiz ? Math.sin(t * 2.4) * 0.45 : s.ang + dt * 1.2;
    s.pv.quaternion.setFromAxisAngle(s.axis, s.ang);
  }
}
function confetti() {
  const box = $('confetti'); box.innerHTML = '';
  const cols = ['#ffd166', '#ef4444', '#3ddc97', '#38bdf8', '#a855f7', '#ff8fab'];
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + 'vw'; s.style.background = cols[i % cols.length];
    s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
    s.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(s);
  }
  setTimeout(() => { box.innerHTML = ''; }, 3800);
}

// ================= contoh & kosongkan =================
const SAMPLES = [
  { id: 'mobil', name: 'Mobil', e: '🚗' },
  { id: 'robot', name: 'Robot', e: '🤖' },
  { id: 'rumah', name: 'Rumah', e: '🏠' },
  { id: 'kincir', name: 'Kincir angin', e: '🌬️' },
];
function buildSamplesUnused() {
  const g = $('sampleGrid'); g.innerHTML = '';
  for (const s of SAMPLES) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'scard';
    b.innerHTML = `<span class="se">${s.e}</span><b>${s.name}</b>`;
    b.onclick = () => loadSample(s.id);
    g.appendChild(b);
  }
}
function loadSample(id) {
  if (playing) stopPlay();
  snapshot();
  state = C.deserialize(PRESETS[id]);
  buildAll(); save(); sfx.yay(); fitView(true);
  const s = SAMPLES.find((x) => x.id === id);
  toast(`${s.e} ${s.name} siap. Tekan ▶ Coba, atau ubah sesukamu`, 3600);
  say(s.name);
}
function setMatSize(size) {
  if (size === matSize) return;
  const h = size / 2;
  const out = state.parts.some((q) => C.partBoxes(q).some((b) => b.mn[0] < -h - 0.6 || b.mx[0] > h + 0.6 || b.mn[2] < -h - 0.6 || b.mx[2] > h + 0.6));
  if (out) { sfx.no(); toast('Rakitanmu lebih lebar dari alas ini. Geser atau lepas dulu papan di pinggir', 3600); return; }
  buildBench(size);
  try { localStorage.setItem('rakit-baut-alas', String(size)); } catch (_) { /* */ }
  buildTray(); sfx.place(); fitView(true);
  toast(`Alas ${size}×${size} siap`);
}
function clearAll() {
  if (playing) stopPlay();
  if (!state.parts.length) return;
  snapshot();
  state = C.newState(); buildAll(); save(); sfx.pop();
  toast('Alas kerja bersih. Ayo rakit lagi!');
}

// ================= tombol =================
document.querySelectorAll('#modes [data-m]').forEach((b) => { b.onclick = () => { sfx.ui(); setMode(b.dataset.m); }; });
$('btnPlay').onclick = () => (playing ? stopPlay() : startPlay());
$('btnRot').onclick = () => { roll = (roll + 1) % (upright ? 8 : 4); sfx.ui(); refreshGhost(); };
function setUpright(v, quiet) {
  upright = v; roll = 0;
  $('btnFlip').innerHTML = v ? '▭<span>Tidurkan</span>' : '▯<span>Berdiri</span>';
  if (!quiet) { sfx.ui(); say(v ? 'Berdiri' : 'Tidur'); }
  if (mode !== 'papan') setMode('papan');
  if (panel === 'bentuk') buildTray();
  refreshGhost();
}
$('btnFlip').onclick = () => setUpright(!upright);
$('btnHole').onclick = () => { anchor = (anchor + 1) % C.localHoles(C.PART[selType]).length; sfx.ui(); refreshGhost(); };
$('btnOk').onclick = () => { if (!ghostCand) { toast('Ketuk alas atau lubang dulu untuk melihat bayangan papan'); return; } placeNow(); };
$('btnUndo').onclick = undo;
$('dClose').onclick = () => { drawerOpen = false; sfx.ui(); buildTray(); };
$('askYes').onclick = () => { $('ask').hidden = true; clearAll(); };
$('askNo').onclick = () => { $('ask').hidden = true; };
$('btnStart').onclick = () => {
  ac();
  $('start').classList.add('hide'); setTimeout(() => { $('start').hidden = true; }, 400);
  sfx.yay();
  if (!state.parts.length) setTimeout(() => toast('Pilih papan di bawah, lalu ketuk alas kerja', 3600), 500);
};
window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); undo(); return; }
  if (k === 'r') $('btnRot').click();
  else if (k === 'l') $('btnHole').click();
  else if (k === 'b') $('btnFlip').click();
  else if (k === '1') setMode('papan'); else if (k === '2') setMode('baut'); else if (k === '3') setMode('cat'); else if (k === '4') setMode('hapus');
  else if (k === ' ') { e.preventDefault(); $('btnPlay').click(); }
  else if (k === 'm') { settings.sfx = !settings.sfx; saveSettings(); buildTray(); }
  else if (k === 'escape') { clearGhost(); setMarker(null); }
});

// ================= jalan =================
function dockSize() { const d = $('dock'); if (d) document.documentElement.style.setProperty('--dock', Math.ceil(d.getBoundingClientRect().height + (parseFloat(getComputedStyle(d).bottom) || 10)) + 'px'); }
function resize() {
  dockSize();
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 58 : 45;
  // geser pusat pandang ke kanan sebesar setengah panel kiri
  const tw = ($('rail') ? $('rail').getBoundingClientRect().width : 0) + (drawerOpen && $('drawer') ? $('drawer').getBoundingClientRect().width : 0) + 14;
  if (tw > 0 && w > 0) camera.setViewOffset(w, h, -tw / 2, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
resize.ready = true;

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (let i = anims.length - 1; i >= 0; i--) {
    const a = anims[i]; a.t += dt;
    if (a.t < 0) continue;
    const k = Math.min(1, a.t / a.d); a.f(k);
    if (k >= 1) { anims.splice(i, 1); if (a.end) a.end(); }
  }
  if (marker.visible) marker.scale.setScalar(1 + Math.sin(now / 180) * 0.12);
  stepPlay(dt);
  // jaga titik pandang tetap di atas meja
  const tg = controls.target;
  tg.x = Math.max(-HALF, Math.min(HALF, tg.x)); tg.z = Math.max(-HALF, Math.min(HALF, tg.z));
  tg.y = Math.min(Math.max(tg.y, 0), 10);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// mulai
try { const s = localStorage.getItem(KEY); if (s) state = C.deserialize(s); } catch (_) { state = C.newState(); }
if (!state.parts.length && !localStorage.getItem(KEY + '-seen')) { state = C.deserialize(PRESETS.mobil); try { localStorage.setItem(KEY + '-seen', '1'); } catch (_) { /* */ } }
buildTray(); buildAll(); setMode('papan'); setUpright(false, true); fitView(false);
$('btnUndo').classList.add('off');
window.addEventListener('orientationchange', () => setTimeout(resize, 250));
setTimeout(dockSize, 300);
if (MUSIC[settings.music] && MUSIC[settings.music].notes) document.addEventListener('pointerdown', function startMusic() { document.removeEventListener('pointerdown', startMusic); setMusic(settings.music); }, { once: true });
requestAnimationFrame(loop);
$('loading').classList.add('hide');
window.__rakit = { get state() { return state; }, C, camera, controls, startPlay, stopPlay, loadSample, pickTarget, renderer, scene, load(s) { state = C.deserialize(s); buildAll(); fitView(false); }, setMatSize };
