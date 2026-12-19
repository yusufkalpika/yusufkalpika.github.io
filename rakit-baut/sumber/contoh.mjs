import * as C from './core.js';
import fs from 'fs';

function builder() {
  const s = C.newState();
  const centroid = (c) => { const hs = C.partHoles({ ...c, u: 0 }); return hs.reduce((a, h) => C.add(a, C.mul(h.p, 1 / hs.length)), [0, 0, 0]); };
  function tryAll(type, F, n, score, fixed) {
    let best = null, bs = -Infinity;
    const nh = C.localHoles(C.PART[type]).length;
    for (let a = 0; a < nh; a++) for (let r = 0; r < 4; r++) {
      if (fixed && ((fixed.a !== undefined && fixed.a !== a) || (fixed.r !== undefined && fixed.r !== r))) continue;
      const c = C.placement(type, F, n, a, r);
      if (C.collides(s, c)) continue;
      const sc = score(c, centroid(c), a, r);
      if (sc > bs) { bs = sc; best = c; }
    }
    if (!best) { const c = C.placement(type, F, n, 0, 0); console.log('DBG F', F, 'n', n, 'col', C.collides(s, c), s.parts.map(q=>q.u+q.t+JSON.stringify(q.p)).join(' ')); throw new Error('tak muat ' + type); }
    return best;
  }
  return {
    s,
    mat(type, color, gx, gz, a = 0, r = 0) { const c = C.placement(type, [gx, 0, gz], [0, 1, 0], a, r); if (C.collides(s, c)) throw new Error('mat col'); return C.addPart(s, c, color); },
    // ref: part, at: world point near the hole (x,y,z) approx, dir: face normal wanted
    on(ref, at, dir, type, color, score, fixed) {
      const hs = C.partHoles(ref).filter((h) => Math.abs(Math.abs(C.dot(h.n, dir)) - 1) < 1e-3);
      let h = null, bd = Infinity;
      for (const x of hs) { const d = Math.hypot(...C.sub(x.p, at).map((v, k) => (Math.abs(dir[k]) > 0.5 ? 0 : v))); if (d < bd) { bd = d; h = x; } }
      const side = C.dot(h.n, dir) > 0 ? 1 : -1;
      const F = side > 0 ? C.add(h.p, C.mul(h.n, C.T)) : h.p;
      const c = tryAll(type, F, dir, score || (() => 0), fixed);
      return C.addPart(s, c, color);
    },
    holes(p) { return C.partHoles(p); },
    finish() { C.settle(s); C.autoBolt(s); C.settle(s); if (process.env.DBG) { for (const q of s.parts) for (const h of C.partHoles(q)) for (const side of [1,-1]) { const F = side>0?C.add(h.p,C.mul(h.n,C.T)):h.p; const pl = C.boltPlan(s, F, C.mul(h.n,side).map(Math.round)); if (pl && pl.blocked==='halang' && pl.bolt.parts.length>1) console.log('  blk', q.u, q.t, h.i, side, JSON.stringify(pl.bolt.parts), pl.by, pl.byBolt, JSON.stringify(pl.bolt.f)); } } return s; },
  };
}
const up = [0, 1, 0];

function mobil() {
  const b = builder();
  const ch = b.mat('k53', '#ef4444', -2, 1);
  const top = ch.p[1] + C.T;
  // siku pojok, B menghadap ke luar
  const sk = [];
  for (const [x, z, out] of [[-1, 1, 1], [2, 1, 1], [-2, -1, -1], [1, -1, -1]]) {
    sk.push(b.on(ch, [x, top, z], up, 'siku', '#facc15', (c) => {
      const hs = C.partHoles({ ...c, u: 0 }); const B = hs.filter((h) => h.fi === 1);
      return (B[0].n[2] === out ? 100 : 0) - Math.abs(hs[1].p[2] - z) * 10;
    }));
  }
  // roda di sayap tegak, pusat roda di x=-2 atau x=2
  for (const k of sk) {
    const B = C.partHoles(k).filter((h) => h.fi === 1);
    const h = B.reduce((a, x) => (Math.abs(x.p[0]) > Math.abs(a.p[0]) ? x : a));
    b.on(k, h.p, h.n, 'roda', '#f8fafc', () => 0, { a: 0, r: 0 });
  }
  // kaca depan: ganjal batang 3 di tengah, siku, lalu papan kotak tegak
  const gj = b.on(ch, [0, top, 0], up, 'b3', '#f97316', (c, m) => -Math.abs(m[0]) * 10 - Math.abs(m[2]) * 10 + (Math.abs(C.partHoles({ ...c, u: 0 })[2].p[0]) < 0.01 ? 50 : 0));
  const top2 = gj.p[1] + C.T;
  const s5 = b.on(gj, [0, top2, 0], up, 'siku', '#facc15', (c, m) => { const B = C.partHoles({ ...c, u: 0 }).filter((h) => h.fi === 1); return (B[0].n[0] === -1 ? 100 : 0) - Math.abs(m[2]) * 5 - Math.abs(m[0]) * 20; });
  const Bh = C.partHoles(s5).filter((h) => h.fi === 1);
  b.on(s5, Bh[0].p, Bh[0].n, 'k3', '#38bdf8', (c, m) => m[1] * 10 - Math.abs(m[2]) * 3);
  // lampu depan
  return b.finish();
}

function kincir() {
  const b = builder();
  const kaki = b.mat('k53', '#22c55e', -2, 1);
  const top = kaki.p[1] + C.T;
  const sk = [];
  for (const x of [-1, 2]) sk.push(b.on(kaki, [x, top, 0], up, 'siku', '#facc15', (c, m) => { const B = C.partHoles({ ...c, u: 0 }).filter((h) => h.fi === 1); return (B[0].n[2] === 1 ? 100 : 0) - Math.abs(m[2]) * 10 - Math.abs(m[0] - (x < 0 ? -1.5 : 1.5)) * 10; }));
  const B = C.partHoles(sk[0]).filter((h) => h.fi === 1).sort((a, c) => a.p[0] - c.p[0]);
  const dd = b.on(sk[0], B[0].p, B[0].n, 'k53', '#86efac', (c, m) => { const xs = C.partHoles({ ...c, u: 0 }).map((h) => h.p[0]); return (Math.max(...xs) - Math.min(...xs) > 3.5 ? 1000 : 0) + m[1] * 10 - Math.abs(m[0]) * 20; });
  const dh = C.partHoles(dd);
  const ylow = Math.min(...dh.map((h) => h.p[1]));
  const n = B[0].n;
  const tiang = b.on(dd, [0, ylow, 0], n, 'b7', '#f97316', (c, m) => m[1] * 10 - Math.abs(m[0]) * 50);
  const th = C.partHoles(tiang).sort((a, c) => c.p[1] - a.p[1]);
  const hTop = th[0];
  const F = C.dot(hTop.n, n) > 0 ? C.add(hTop.p, C.mul(hTop.n, C.T)) : hTop.p;
  const bl1 = C.addPart(b.s, C.placement('b7', F, n, 3, 0), '#a855f7');
  const F2 = C.add(F, C.mul(n, C.T));
  const bl2 = C.addPart(b.s, C.placement('b7', F2, n, 3, 1), '#ec4899');
  const Fb = C.add(F2, C.mul(n, C.T));
  const plan = C.boltPlan(b.s, Fb, n);
  if (plan && !plan.blocked) C.addBolt(b.s, plan.bolt); else console.log('baling', plan && plan.blocked);
  return b.finish();
}

function rumah() {
  const b = builder();
  const lantai = b.mat('k53', '#a16207', -2, 1);
  const top = lantai.p[1] + C.T;
  const walls = [];
  for (const [z, out] of [[1, 1], [-1, -1]]) {
    for (const x of [-1, 2]) {
      const sk = b.on(lantai, [x, top, z], up, 'siku', '#facc15', (c, m) => { const B = C.partHoles({ ...c, u: 0 }).filter((h) => h.fi === 1); return (B[0].n[2] === out ? 100 : 0) - Math.abs(m[2] - z) * 10 - Math.abs(m[0] - x) * 3; });
      walls.push(sk);
    }
  }
  const dinding = [];
  for (const k of [walls[0], walls[2]]) {
    const B = C.partHoles(k).filter((h) => h.fi === 1).sort((a, c) => a.p[0] - c.p[0]);
    dinding.push(b.on(k, B[0].p, B[0].n, 'k53', '#fde68a', (c, m) => { const xs = C.partHoles({ ...c, u: 0 }).map((h) => h.p[0]); return (Math.max(...xs) - Math.min(...xs) > 3.5 ? 1000 : 0) + m[1] * 10 - Math.abs(m[0]) * 20; }));
  }
  for (const d of dinding) {
    const hs = C.partHoles(d).sort((a, c) => c.p[1] - a.p[1] || a.p[0] - c.p[0]);
    const n = hs[0].n;
    const out = C.dot(n, [0, 0, Math.sign(d.p[2] || 1)]) > 0 ? n : n.map((v) => -v);
    const hl = hs.filter((h) => Math.abs(h.p[1] - hs[0].p[1]) < 0.01).sort((a, c) => a.p[0] - c.p[0]);
    const mid = hl[Math.floor(hl.length / 2)];
    const t1 = b.on(d, mid.p, out, 'seg', '#dc2626', (c, m) => m[1] * 10 - m[0] * 5, { a: 0 });
    const th = C.partHoles(t1)[0];
    b.on(t1, th.p, out, 'seg', '#b91c1c', (c, m) => m[1] * 10 + m[0] * 5, { a: 0 });
  }
  // pintu
  const d0 = dinding[0];
  const low = C.partHoles(d0).sort((a, c) => a.p[1] - c.p[1] || Math.abs(a.p[0]) - Math.abs(c.p[0]))[0];
  const outD = C.dot(low.n, [0, 0, Math.sign(d0.p[2] || 1)]) > 0 ? low.n : low.n.map((v) => -v);
  b.on(d0, low.p, outD, 'b3', '#7c3aed', (c, m) => m[1]);
  return b.finish();
}

function robot() {
  const b = builder();
  const kaki = b.mat('k53', '#64748b', -2, 1);
  const top = kaki.p[1] + C.T;
  const sk = [];
  for (const x of [-2, 1]) sk.push(b.on(kaki, [x, top, 0], up, 'siku', '#facc15', (c, m) => { const B = C.partHoles({ ...c, u: 0 }).filter((h) => h.fi === 1); return (B[0].n[2] === 1 ? 100 : 0) - Math.abs(m[2]) * 10 - Math.abs(m[0] - x - 0.5) * 3; }));
  const legs = sk.map((k) => { const B = C.partHoles(k).filter((h) => h.fi === 1).sort((a, c) => Math.abs(a.p[0]) - Math.abs(c.p[0])); return b.on(k, B[1].p, B[1].n, 'b5', '#3b82f6', (c, m) => m[1]); });
  const lt = C.partHoles(legs[0]).sort((a, c) => c.p[1] - a.p[1]);
  const n = lt[0].n[2] > 0 ? lt[0].n : lt[0].n.map((v) => -v);
  const badan = b.on(legs[0], lt[1].p, n, 'k53', '#ef4444', (c, m) => m[1] * 2 - Math.abs(m[0]) * 10);
  const bh = C.partHoles(badan);
  const yTop = Math.max(...bh.map((h) => h.p[1])), yBot = Math.min(...bh.map((h) => h.p[1]));
  const xs = bh.map((h) => h.p[0]);
  const xl = Math.min(...xs), xr = Math.max(...xs);
  const kepala = b.on(badan, [0, yTop, 0], n, 'k3', '#facc15', (c, m) => m[1] * 10 - Math.abs(m[0]) * 10);
  const kh = C.partHoles(kepala);
  const ky = Math.max(...kh.map((h) => h.p[1]));
  for (const x of [-1, 1]) b.on(kepala, [x, ky, 0], n, 'cak', '#111827', () => 0);
  for (const x of [xl, xr]) b.on(badan, [x, yTop, 0], n, 'b5', '#22c55e', (c, m) => -m[1] + (x < 0 ? -m[0] : m[0]) * 3);
  return b.finish();
}

const out = {};
for (const [k, f] of Object.entries(process.env.ONLY ? { [process.env.ONLY]: { mobil, robot, rumah, kincir }[process.env.ONLY] } : { mobil, robot, rumah, kincir })) {
  const s = f();
  const an = C.analyse(s);
  console.log(k, 'parts', s.parts.length, 'bolts', s.bolts.length, 'loose', an.loose, 'spin', an.spin.map((x) => x.u + (x.centred ? 'c' : '')).join(','));
  out[k] = JSON.parse(C.serialize(s));
}
fs.writeFileSync(new URL('./presets.json', import.meta.url), JSON.stringify(out));
