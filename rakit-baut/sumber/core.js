// Inti logika Rakit Mur Baut: bentuk papan, pasang papan, pasang baut, tabrakan, dan turun ke lantai.
// Tanpa Three.js supaya bisa diuji di Node.

export const T = 0.22;        // tebal papan
export const W = 0.84;        // lebar batang
export const R = W / 2;
export const HOLE_R = 0.17;
const EPS = 1e-6;

// ---------- vektor kecil ----------
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rnd = (v) => Math.round(v * 1e4) / 1e4;
const rv = (a) => [rnd(a[0]), rnd(a[1]), rnd(a[2])];

// Matriks 3x3 baris-mayor, isinya hanya -1/0/1.
export const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export function mv(m, v) {
  return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
}
// matriks dengan kolom a,b,c
function cols(a, b, c) { return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]]; }
function mmT(A, B) { // A * B^T
  const r = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(Math.round(A[i * 3] * B[j * 3] + A[i * 3 + 1] * B[j * 3 + 1] + A[i * 3 + 2] * B[j * 3 + 2]));
  return r;
}

// ---------- bentuk papan ----------
// Setiap papan punya satu atau dua sayap (flange). Sayap terletak di bidang u,v lokal dengan tebal ke arah n.
// outline: 'stadium' {a:[u,v], b:[u,v]}, 'rect' {u0,v0,u1,v1,rad}, 'poly' {pts}, 'circle' {r}
function stripHoles(n) { const h = []; for (let i = 0; i < n; i++) h.push([i, 0]); return h; }
function gridHoles(nu, nv) { const h = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) h.push([i, j]); return h; }
const FRAME_FLAT = { o: [0, 0, 0], ax: [1, 0, 0], ay: [0, 1, 0], n: [0, 0, 1] };

function strip(id, n, name, say) {
  return { id, name, say, flanges: [{ ...FRAME_FLAT, outline: { kind: 'stadium', a: [0, 0], b: [n - 1, 0] }, holes: stripHoles(n) }], center: (n % 2) ? (n - 1) / 2 : -1 };
}
const triE = R + R * Math.SQRT2;
// Siku bentuk L: sayap tidur (lubang 0..n-1 ke +x) dan sayap berdiri di sisi +y, tebal ke +y, u ke -x, v ke +z
function bracket(id, name, say, n, rows = 1) {
  const a = [], b = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { a.push([i, -j]); b.push([-i, 0.75 + j]); }
  return { id, name, say, center: -1, bracket: true, flanges: [
    { ...FRAME_FLAT, outline: { kind: 'rect', u0: -R, v0: -R - (rows - 1), u1: n - 1 + R, v1: R, rad: 0.28 }, holes: a },
    { o: [0, R, 0], ax: [-1, 0, 0], ay: [0, 0, 1], n: [0, 1, 0], outline: { kind: 'rect', u0: -(n - 1) - R, v0: 0, u1: R, v1: 0.75 + (rows - 1) + R, rad: 0.28, flatBottom: true }, holes: b },
  ] };
}

export const PARTS = [
  strip('b3', 3, 'Batang 3', 'Batang tiga lubang'),
  strip('b5', 5, 'Batang 5', 'Batang lima lubang'),
  strip('b7', 7, 'Batang 7', 'Batang tujuh lubang'),
  strip('b9', 9, 'Batang 9', 'Batang sembilan lubang'),
  { id: 'k3', name: 'Kotak 3×3', say: 'Papan kotak', center: 4, flanges: [{ ...FRAME_FLAT, outline: { kind: 'rect', u0: -R, v0: -R, u1: 2 + R, v1: 2 + R, rad: 0.3 }, holes: gridHoles(3, 3) }] },
  { id: 'k53', name: 'Lebar 5×3', say: 'Papan lebar', center: 7, flanges: [{ ...FRAME_FLAT, outline: { kind: 'rect', u0: -R, v0: -R, u1: 4 + R, v1: 2 + R, rad: 0.3 }, holes: gridHoles(5, 3) }] },
  { id: 'L', name: 'Huruf L', say: 'Papan huruf L', center: -1, flanges: [{ ...FRAME_FLAT, outline: { kind: 'poly', pts: [[-R, -R], [2 + R, -R], [2 + R, R], [R, R], [R, 2 + R], [-R, 2 + R]] }, holes: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]] }] },
  { id: 'seg', name: 'Segitiga', say: 'Papan segitiga', center: -1, flanges: [{ ...FRAME_FLAT, outline: { kind: 'poly', pts: [[-R, -R], [2 + triE, -R], [-R, 2 + triE]] }, holes: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]] }] },
  { id: 'roda', name: 'Roda', say: 'Roda', center: 0, wheel: true, flanges: [{ ...FRAME_FLAT, outline: { kind: 'circle', r: 1.42 }, holes: [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]], pad: 0.18 }] },
  { id: 'cak', name: 'Cakram', say: 'Cakram kecil', center: 0, flanges: [{ ...FRAME_FLAT, outline: { kind: 'circle', r: 0.46 }, holes: [[0, 0]] }] },
  bracket('Lk', 'L kecil', 'L kecil', 1),
  bracket('siku', 'L sedang', 'L sedang', 2),
  bracket('Lb', 'L besar', 'L besar', 3, 2),
];
export const PART = Object.fromEntries(PARTS.map((p) => [p.id, p]));

// Papan dasar tidak ada: anak menaruh papan langsung di alas kerja (lantai y=0).

// semua lubang satu jenis papan dalam koordinat lokal
export function localHoles(def) {
  if (def._holes) return def._holes;
  const out = [];
  def.flanges.forEach((f, fi) => f.holes.forEach(([u, v]) => {
    out.push({ fi, p: add(f.o, add(mul(f.ax, u), mul(f.ay, v))), n: f.n, ax: f.ax, uv: [u, v] });
  }));
  def._holes = out;
  return out;
}

function outlineBox(o) {
  if (o.kind === 'stadium') return [Math.min(o.a[0], o.b[0]) - R, Math.min(o.a[1], o.b[1]) - R, Math.max(o.a[0], o.b[0]) + R, Math.max(o.a[1], o.b[1]) + R];
  if (o.kind === 'rect') return [o.u0, o.v0, o.u1, o.v1];
  if (o.kind === 'circle') return [-o.r, -o.r, o.r, o.r];
  const us = o.pts.map((p) => p[0]), vs = o.pts.map((p) => p[1]);
  return [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)];
}

// kotak lokal tiap sayap (8 sudut), padding untuk ban roda
function flangeCorners(f) {
  const [u0, v0, u1, v1] = outlineBox(f.outline);
  const pad = f.pad || 0;
  const pts = [];
  for (const u of [u0 - pad, u1 + pad]) for (const v of [v0 - pad, v1 + pad]) for (const w of [0, T]) {
    pts.push(add(f.o, add(mul(f.ax, u), add(mul(f.ay, v), mul(f.n, w)))));
  }
  return pts;
}

// ---------- keadaan ----------
export function newState() { return { parts: [], bolts: [], next: 1 }; }

export function partHoles(part) {
  const def = PART[part.t];
  return localHoles(def).map((h, i) => ({ i, fi: h.fi, p: rv(add(part.p, mv(part.r, h.p))), n: mv(part.r, h.n) }));
}

export function partBoxes(part) {
  const def = PART[part.t];
  return def.flanges.map((f) => {
    const pts = flangeCorners(f).map((c) => add(part.p, mv(part.r, c)));
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (const p of pts) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); }
    return { mn, mx };
  });
}

export const HEAD_H = 0.2, HEAD_R = 0.3, NUT_H = 0.2, TIP = 0.14, SHANK_R = 0.12;
export function boltBoxes(b) {
  const out = [];
  const seg = (s0, s1, r) => {
    const a = add(b.f, mul(b.n, s0)), c = add(b.f, mul(b.n, s1));
    const mn = [], mx = [];
    for (let k = 0; k < 3; k++) {
      const lat = Math.abs(b.n[k]) > 0.5 ? 0 : r;
      mn.push(Math.min(a[k], c[k]) - lat); mx.push(Math.max(a[k], c[k]) + lat);
    }
    out.push({ mn, mx });
  };
  seg(0, HEAD_H, HEAD_R);
  seg(-b.len - NUT_H, -b.len, HEAD_R);
  seg(-b.len - NUT_H - TIP, -b.len - NUT_H, SHANK_R);
  return out;
}

function hit(a, b, shrink) {
  for (let k = 0; k < 3; k++) if (a.mx[k] - shrink <= b.mn[k] + shrink || b.mx[k] - shrink <= a.mn[k] + shrink) return false;
  return true;
}

// ---------- pasang papan ----------
const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
function refAxis(n) {
  if (Math.abs(n[1]) > 0.5) return [1, 0, 0];
  if (Math.abs(n[0]) > 0.5) return [0, 0, -1];
  return [1, 0, 0];
}
export function rollVec(u, n, k) { let v = u; for (let i = 0; i < ((k % 4) + 4) % 4; i++) v = cross(n, v); return v.map(Math.round); }

// F: titik permukaan tempat lubang (dunia), n: arah keluar permukaan (sumbu dunia), anchor: indeks lubang papan baru, roll 0..3
export function placement(type, F, n, anchor, roll) {
  const def = PART[type];
  const hs = localHoles(def);
  const h = hs[((anchor % hs.length) + hs.length) % hs.length];
  const L = cols(h.n, h.ax, cross(h.n, h.ax));
  const uk = rollVec(refAxis(n), n, roll);
  const Wm = cols(n, uk, cross(n, uk));
  const r = mmT(Wm, L);
  const p = rv(sub(F, mv(r, h.p)));
  return { t: type, r, p };
}

// Papan berdiri: bidang papan tegak lurus permukaan, tepi bawahnya duduk di permukaan.
// roll 0..7: arah hadap (2) x sisi mana yang ke atas (4)
export function placementUpright(type, F, n, anchor, roll) {
  const def = PART[type];
  const hs = localHoles(def);
  const h = hs[((anchor % hs.length) + hs.length) % hs.length];
  const k = ((roll % 8) + 8) % 8;
  const f = def.flanges[h.fi];
  const ups = [f.ay, f.ax, mul(f.ay, -1), mul(f.ax, -1)];
  const upL = ups[Math.floor(k / 2)];
  // dua sumbu dunia yang tegak lurus n
  const perp = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].filter((a) => Math.abs(dot(a, n)) < 0.5);
  const w1 = perp[k % 2];
  const L = cols(h.n, upL, cross(h.n, upL));
  const Wm = cols(w1, n, cross(w1, n));
  const r = mmT(Wm, L);
  let p = sub(F, mv(r, h.p));
  // geser sepanjang n supaya titik terendah tepat di permukaan
  const tmp = { t: type, r, p, u: 0 };
  let lo = Infinity;
  for (const b of partBoxes(tmp)) for (let i = 0; i < 3; i++) if (Math.abs(n[i]) > 0.5) lo = Math.min(lo, n[i] > 0 ? b.mn[i] : -b.mx[i]);
  const base = dot(F, n);
  p = rv(add(p, mul(n, base - lo)));
  return { t: type, r, p };
}

export function collides(state, cand, ignore = new Set()) {
  const boxes = partBoxes(cand);
  for (const q of state.parts) {
    if (ignore.has(q.u)) continue;
    for (const a of boxes) for (const b of partBoxes(q)) if (hit(a, b, 0.03)) return { part: q.u };
  }
  for (const b of state.bolts) for (const a of boxes) for (const bb of boltBoxes(b)) if (hit(a, bb, 0.02)) return { bolt: b.u };
  return null;
}

export function addPart(state, cand, color) {
  const part = { u: state.next++, t: cand.t, c: color, r: cand.r.slice(), p: cand.p.slice() };
  state.parts.push(part);
  return part;
}

// ---------- cari lubang dari titik sentuh ----------
// point: titik kena (dunia), normal: normal permukaan (dunia)
export function holeAt(state, uid, point, normal) {
  const part = state.parts.find((q) => q.u === uid);
  if (!part) return null;
  let best = null, bd = 0.62;
  for (const h of partHoles(part)) {
    const d = dot(h.n, normal);
    if (Math.abs(d) < 0.9) continue;
    const side = d > 0 ? 1 : -1;
    const face = side > 0 ? add(h.p, mul(h.n, T)) : h.p;
    const off = sub(point, face);
    if (Math.abs(dot(off, h.n)) > 0.08) continue; // bukan permukaan sayap ini
    const lat = sub(off, mul(h.n, dot(off, h.n)));
    const dist = Math.hypot(...lat);
    if (dist < bd) { bd = dist; best = { uid, hole: h.i, F: rv(face), n: mul(h.n, side).map(Math.round) }; }
  }
  return best;
}

// ---------- baut ----------
export function boltPlan(state, F, n) {
  // semua lubang segaris
  const items = [];
  for (const q of state.parts) for (const h of partHoles(q)) {
    if (Math.abs(Math.abs(dot(h.n, n)) - 1) > 1e-3) continue;
    const off = sub(h.p, F);
    const s = dot(off, n);
    const lat = sub(off, mul(n, s));
    if (Math.hypot(...lat) > 0.05) continue;
    const s2 = s + dot(h.n, n) * T;
    items.push({ u: q.u, hole: h.i, lo: Math.min(s, s2), hi: Math.max(s, s2) });
  }
  items.sort((a, b) => b.hi - a.hi);
  const start = items.find((it) => Math.abs(it.hi) < 0.02);
  if (!start) return null;
  let lo = start.lo;
  const used = [start];
  for (const it of items) {
    if (it === start || it.hi > start.hi - 0.01) continue;
    if (it.hi >= lo - 0.03) { used.push(it); lo = Math.min(lo, it.lo); }
  }
  const len = rnd(-lo);
  const bolt = { f: F.slice(), n: n.slice(), len, parts: [...new Set(used.map((x) => x.u))], holes: used.map((x) => [x.u, x.hole]) };
  // sudah ada baut di sini?
  for (const b of state.bolts) {
    if (Math.abs(Math.abs(dot(b.n, n)) - 1) > 1e-3) continue;
    const off = sub(b.f, F);
    const s = dot(off, n);
    const lat = sub(off, mul(n, s));
    if (Math.hypot(...lat) > 0.05) continue;
    const dir = dot(b.n, n);
    const e0 = s, e1 = s - dir * b.len;
    if (Math.max(e0, e1) < -len - 0.01 || Math.min(e0, e1) > 0.01) continue;
    return { blocked: 'ada', bolt };
  }
  // ujung baut terhalang papan lain?
  const mine = new Set(bolt.parts);
  const tmp = { ...bolt, u: -1 };
  for (const bx of boltBoxes(tmp)) {
    for (const q of state.parts) {
      if (mine.has(q.u)) continue;
      for (const pb of partBoxes(q)) if (hit(bx, pb, 0.02)) return { blocked: 'halang', bolt, by: q.u };
    }
    for (const b2 of state.bolts) for (const bb of boltBoxes(b2)) if (hit(bx, bb, 0.01)) return { blocked: 'halang', bolt, byBolt: b2.u };
  }
  return { bolt };
}

export function addBolt(state, bolt) {
  const b = { u: state.next++, f: bolt.f, n: bolt.n, len: bolt.len, parts: bolt.parts, holes: bolt.holes };
  state.bolts.push(b);
  return b;
}

export function removePart(state, uid) {
  state.parts = state.parts.filter((q) => q.u !== uid);
  const gone = state.bolts.filter((b) => b.parts.includes(uid));
  state.bolts = state.bolts.filter((b) => !b.parts.includes(uid));
  return gone;
}
export function removeBolt(state, uid) { state.bolts = state.bolts.filter((b) => b.u !== uid); }

// ---------- kelompok ----------
function uf(ids) {
  const p = new Map(ids.map((i) => [i, i]));
  const f = (x) => { while (p.get(x) !== x) { p.set(x, p.get(p.get(x))); x = p.get(x); } return x; };
  return { f, j: (a, b) => p.set(f(a), f(b)), groups: () => { const g = new Map(); for (const i of ids) { const r = f(i); if (!g.has(r)) g.set(r, []); g.get(r).push(i); } return [...g.values()]; } };
}

// kelompok yang saling menempel (sentuh atau baut)
export function touchGroups(state) {
  const ids = state.parts.map((q) => q.u);
  const U = uf(ids);
  const boxes = state.parts.map((q) => ({ u: q.u, b: partBoxes(q) }));
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    let t = false;
    for (const a of boxes[i].b) { for (const b of boxes[j].b) if (hit(a, b, -0.03)) { t = true; break; } if (t) break; }
    if (t) U.j(boxes[i].u, boxes[j].u);
  }
  for (const b of state.bolts) for (let k = 1; k < b.parts.length; k++) U.j(b.parts[0], b.parts[k]);
  return U.groups();
}

// kelompok yang terikat baut
export function boltGroups(state) {
  const U = uf(state.parts.map((q) => q.u));
  for (const b of state.bolts) for (let k = 1; k < b.parts.length; k++) U.j(b.parts[0], b.parts[k]);
  return U.groups();
}

// turunkan tiap kelompok sampai menyentuh alas. Hasil: daftar {uids, dy}
export function settle(state) {
  const moves = [];
  for (const g of touchGroups(state)) {
    const set = new Set(g);
    let minY = Infinity;
    for (const q of state.parts) if (set.has(q.u)) for (const b of partBoxes(q)) minY = Math.min(minY, b.mn[1]);
    for (const b of state.bolts) if (set.has(b.parts[0])) for (const bb of boltBoxes(b)) minY = Math.min(minY, bb.mn[1]);
    if (!isFinite(minY) || Math.abs(minY) < 1e-4) continue;
    const dy = -minY;
    for (const q of state.parts) if (set.has(q.u)) q.p = rv([q.p[0], q.p[1] + dy, q.p[2]]);
    for (const b of state.bolts) if (set.has(b.parts[0])) b.f = rv([b.f[0], b.f[1] + dy, b.f[2]]);
    moves.push({ uids: g, dy });
  }
  return moves;
}

// baut otomatis untuk semua tumpukan lubang (dipakai contoh)
export function autoBolt(state, minParts = 2) {
  let added = 0;
  for (let guard = 0; guard < 400; guard++) {
    let did = false;
    for (const q of state.parts) {
      const qd = PART[q.t];
      for (const h of partHoles(q)) {
        if (qd.wheel && h.i !== qd.center) continue;
        for (const side of [1, -1]) {
          const F = side > 0 ? add(h.p, mul(h.n, T)) : h.p;
          const n = mul(h.n, side).map(Math.round);
          const plan = boltPlan(state, rv(F), n);
          if (!plan || plan.blocked || plan.bolt.parts.length < minParts) continue;
          // pastikan sisi ini memang permukaan luar tumpukan
          const outer = state.parts.some((o) => partHoles(o).some((hh) => {
            if (Math.abs(Math.abs(dot(hh.n, n)) - 1) > 1e-3) return false;
            const off = sub(hh.p, F); const s = dot(off, n); const lat = sub(off, mul(n, s));
            return Math.hypot(...lat) < 0.05 && s > 0.01;
          }));
          if (outer) continue;
          // roda hanya dibaut di tengah
          if (plan.bolt.holes.some(([u, hi]) => { const d = PART[state.parts.find((x) => x.u === u).t]; return d.wheel && hi !== d.center; })) continue;
          addBolt(state, plan.bolt); added++; did = true; break;
        }
        if (did) break;
      }
      if (did) break;
    }
    if (!did) break;
  }
  return added;
}

// ---------- uji gerak (mode Coba) ----------
// bagian yang ikut kelompok utama tiap kelompok sentuh, bagian lepas, dan bagian berputar
export function analyse(state) {
  const bg = boltGroups(state);
  const gid = new Map(); bg.forEach((g, i) => g.forEach((u) => gid.set(u, i)));
  const main = new Set();
  const loose = [];
  for (const tg of touchGroups(state)) {
    // kelompok baut terbesar di dalam kelompok sentuh ini
    const count = new Map();
    for (const u of tg) count.set(gid.get(u), (count.get(gid.get(u)) || 0) + 1);
    let best = -1, bc = -1;
    for (const [g, c] of count) if (c > bc) { bc = c; best = g; }
    for (const u of tg) { if (gid.get(u) === best && bc > 1) main.add(u); else if (tg.length > 1) loose.push(u); else main.add(u); }
  }
  // papan yang hanya terikat satu baut -> bisa berputar (kecuali papan induk kelompok)
  const spin = [];
  const nb = (u) => state.bolts.filter((b) => b.parts.includes(u) && b.parts.some((x) => x !== u && main.has(x))).length;
  const groups = new Map();
  for (const q of state.parts) if (main.has(q.u)) { const g = gid.get(q.u); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(q); }
  for (const qs of groups.values()) {
    if (qs.length < 2) continue;
    let root = qs[0], rs = -1;
    for (const q of qs) { const sc = nb(q.u) * 100 + localHoles(PART[q.t]).length - (PART[q.t].wheel ? 50 : 0); if (sc > rs) { rs = sc; root = q; } }
    for (const q of qs) {
      if (q === root) continue;
      const bs = state.bolts.filter((b) => b.parts.includes(q.u) && b.parts.some((x) => x !== q.u && main.has(x)));
      if (bs.length !== 1) continue;
      const b = bs[0];
      // papan lain yang hanya tersambung lewat papan ini tidak boleh ikut lepas: cek tetap tersambung tanpa q
      const rest = qs.filter((x) => x !== q).map((x) => x.u);
      const U = uf(rest);
      for (const bb of state.bolts) { const ps = bb.parts.filter((x) => rest.includes(x)); for (let k = 1; k < ps.length; k++) U.j(ps[0], ps[k]); }
      if (U.groups().length !== 1) continue;
      const hi = b.holes.find((x) => x[0] === q.u);
      const def = PART[q.t];
      spin.push({ u: q.u, bolt: b.u, centred: !!hi && def.center === hi[1], wheel: !!def.wheel, axis: b.n, at: b.f });
    }
  }
  return { main, loose, spin };
}

export function serialize(state) {
  return JSON.stringify({ v: 1, next: state.next, parts: state.parts.map((q) => ({ u: q.u, t: q.t, c: q.c, r: q.r, p: q.p })), bolts: state.bolts.map((b) => ({ u: b.u, f: b.f, n: b.n, len: b.len, parts: b.parts, holes: b.holes })) });
}
export function deserialize(s) {
  const o = typeof s === 'string' ? JSON.parse(s) : s;
  if (!o || o.v !== 1) return newState();
  return { next: o.next, parts: o.parts.filter((q) => PART[q.t]), bolts: o.bolts };
}
