/* Peringan gambar 3D untuk HP. Dipakai kualitas.js pada game yang terbukti berat, tanpa menurunkan ketajaman.
   1. Bahan plastik/kayu memakai pencahayaan Lambert (jauh lebih murah). Cat mobil dan logam tetap mengilap.
   2. Benda kecil yang tidak bergerak terhadap induknya digabung menjadi satu gambar. Begitu berubah, dilepas lagi saat itu juga.
   3. Pohon dan tanah di luar pandangan tidak digambar. 4. Bayangan diperbarui setiap dua gambar. */
(function () {
  'use strict';
  window.TTRingan = function (rend, atur) {
    var asli = rend.render, f = 0, kini = null, S = null, bisu = {}, dalam = false;
    rend.render = function (scene, cam) {
      if (dalam || !scene || !scene.isScene || !cam || !cam.isPerspectiveCamera || Math.abs(cam.fov) === 90 && cam.aspect === 1 /* pantulan lingkungan */ || scene.overrideMaterial || rend.xr && rend.xr.isPresenting) return asli.call(rend, scene, cam);
      if (!S && scene.children.length > 2) { S = Panggung(scene); kini = scene; }
      if (!S || scene !== kini) return asli.call(rend, scene, cam);
      try { S.siap(cam, f++); } catch (e) { if (!bisu.a) { bisu.a = 1; console.warn('ringan', e); } S.bubar(); S = null; kini = {}; return asli.call(rend, scene, cam); }
      var au = scene.matrixWorldAutoUpdate, sm = rend.shadowMap, sa = sm.autoUpdate;
      scene.matrixWorldAutoUpdate = false; // sudah dihitung di siap()
      if (atur.bayang !== false && sm.enabled && sa) { sm.autoUpdate = false; if (f % 2 || f < 40) sm.needsUpdate = true; }
      dalam = true; // cermin air menggambar adegan yang sama dari dalam
      try { return asli.call(rend, scene, cam); } finally { dalam = false; sm.autoUpdate = sa; scene.matrixWorldAutoUpdate = au; S.usai(); }
    };

    function Panggung(scene) {
      var K = {}, simpul = new WeakMap(), berubah = new WeakSet(), bahanUbah = new WeakSet(), dikenal = new WeakSet(), anggota = new Set(), kelompok = [], sembunyi = [], pecahan = [], rimba = [], pantau = new Map(), antre = [], tunda = 0;
      var wadah = null, kosong = function () {};
      function kelas(m) {
        if (K.Mesh || !m.isMesh || m.isInstancedMesh || m.isSkinnedMesh) return;
        var g = m.geometry, p = Object.getPrototypeOf(g); while (p && !Object.prototype.hasOwnProperty.call(p, 'setAttribute')) p = Object.getPrototypeOf(p);
        var q = Object.getPrototypeOf(g.attributes.position); while (q && !Object.prototype.hasOwnProperty.call(q, 'setXYZ')) q = Object.getPrototypeOf(q);
        var r = Object.getPrototypeOf(m); while (r && !Object.prototype.hasOwnProperty.call(r, 'updateMorphTargets')) r = Object.getPrototypeOf(r);
        if (!p || !q || !r) return; K.Geo = p.constructor; K.Attr = q.constructor; K.Mesh = r.constructor;
      }
      // --- 1. bahan murah
      function murah(m) {
        if (dikenal.has(m)) return; dikenal.add(m);
        if (atur.bahan === false || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.metalness > (atur.logam || 0.45) || m.envMap || m.normalMap || m.metalnessMap || m.roughnessMap || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return;
        if (m.version) m.needsUpdate = true;
        m.isMeshStandardMaterial = false; m.isMeshLambertMaterial = true; Object.defineProperty(m, 'type', { value: 'MeshLambertMaterial', writable: true, configurable: true, enumerable: true }); /* di Three lama 'type' hanya getter */ m.defines = undefined;
        m.combine = 0; m.reflectivity = 1; m.refractionRatio = 0.98; m.specularMap = null;
      }
      // --- 2. penggabungan
      function sama(a, b) { for (var i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; }
      function potret(o) { var s = simpul.get(o), e = o.matrix.elements; if (!s) { simpul.set(o, { e: e.slice(), v: o.visible, p: o.parent }); return false; } var ok = s.v === o.visible && s.p === o.parent && sama(s.e, e); if (!ok) { s.e = e.slice(); s.v = o.visible; s.p = o.parent; } return ok; }
      function tandaBahan(m) { return m.color.r + ',' + m.color.g + ',' + m.color.b + '|' + (m.emissive ? m.emissive.getHex() + '*' + m.emissiveIntensity : '') + '|' + m.visible + m.transparent + m.opacity + (m.map ? m.map.uuid : ''); }
      function kunci(m) { return [m.type, m.side, m.flatShading, m.fog, m.map ? m.map.uuid : '', m.emissiveMap ? m.emissiveMap.uuid : '', m.emissive ? m.emissive.getHex() + '*' + m.emissiveIntensity : '', m.isMeshLambertMaterial ? '' : m.roughness + ',' + m.metalness, m.alphaTest, m.toneMapped, m.depthWrite, m.depthTest, m.polygonOffset, m.wireframe].join(); }
      function boleh(m) {
        if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.isBatchedMesh || Array.isArray(m.material) || m.renderOrder || m.layers.mask !== 1 || m.__tt) return false;
        var t = m.material, g = m.geometry, p = g && g.attributes.position; if (!p || p.isInterleavedBufferAttribute || !g.attributes.normal || g.morphAttributes.position || p.count > 2500 || g.drawRange.count !== Infinity) return false;
        if (!t || t.transparent || !t.visible || t.isShaderMaterial || !t.color || t.vertexColors || t.isMeshPhysicalMaterial && t.transmission || t.alphaMap || t.aoMap || t.lightMap || t.bumpMap || t.normalMap || t.displacementMap || bahanUbah.has(t) || Object.prototype.hasOwnProperty.call(t, 'onBeforeCompile') || Object.prototype.hasOwnProperty.call(m, 'onBeforeRender') || m.customDepthMaterial) return false;
        return true;
      }
      function pindai() {
        var calon = new Map(), sel = atur.sel || 60;
        (function turun(o, tampak) {
          var tetap = o === scene || potret(o); if (!tetap && simpul.get(o).n) berubah.add(o); if (o !== scene) simpul.get(o).n = 1;
          if (!o.visible || o === wadah) return;
          if (o.isMesh && !anggota.has(o) && boleh(o)) {
            var rantai = [], a = o; while (a !== scene && a && !berubah.has(a)) { rantai.push(a); a = a.parent; }
            if (a && rantai.length && a !== o) {
              var t = o.material, x = 0, z = 0, r = 0;
              if (a === scene) { x = Math.round(o.matrixWorld.elements[12] / sel); z = Math.round(o.matrixWorld.elements[14] / sel); }
              var k = a.id + '/' + x + '/' + z + '/' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '/' + kunci(t), L = calon.get(k); if (!L) calon.set(k, L = { induk: a, m: [] }); L.m.push({ o: o, r: rantai });
            }
          }
          for (var i = 0; i < o.children.length; i++) turun(o.children[i]);
        })(scene);
        calon.forEach(function (L) { if (L.m.length > 2) antre.push(L); });
      }
      var V = [0, 0, 0];
      function kali(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
      function gabung(L) {
        var nv = 0, ni = 0, D = L.m.filter(function (d) { // keadaan bisa berubah selama antre
          if (anggota.has(d.o) || !boleh(d.o)) return false; for (var i = 0; i < d.r.length; i++) { var s = simpul.get(d.r[i]); if (berubah.has(d.r[i]) || !s || !s.v || s.p !== d.r[i].parent || !d.r[i].visible || !sama(s.e, d.r[i].matrix.elements)) return false; } return true;
        }); if (D.length < 3) return;
        D.forEach(function (d) { var g = d.o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
        var satu = D.every(function (d) { return d.o.material === D[0].o.material; }), t0 = D[0].o.material, pakaiUv = !!(t0.map || t0.emissiveMap);
        if (pakaiUv && !D.every(function (d) { return d.o.geometry.attributes.uv; })) return;
        var P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = satu ? null : new Float32Array(nv * 3), U = pakaiUv ? new Float32Array(nv * 2) : null, I = new Uint32Array(ni), v = 0, k = 0, q = { L: L, induk: L.induk, isi: [] };
        D.forEach(function (d) {
          var o = d.o, g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = o.material.color, e = null, i, j;
          for (i = 0; i < d.r.length; i++) e = e ? kali(d.r[i].matrix.elements, e) : d.r[i].matrix.elements.slice();
          var a = e[0], b = e[1], cc = e[2], dd = e[4], ee = e[5], ff = e[6], gg = e[8], h = e[9], ii = e[10]; // matriks normal = kofaktor
          var A = ee * ii - ff * h, B = ff * gg - dd * ii, Cc = dd * h - ee * gg, Dd = cc * h - b * ii, E = a * ii - cc * gg, F = b * gg - a * h, G = b * ff - cc * ee, H = cc * dd - a * ff, J = a * ee - b * dd, det = a * A + b * B + cc * Cc, sg = det < 0 ? -1 : 1;
          for (i = 0, j = v * 3; i < p.count; i++, j += 3) {
            var x = p.getX(i), y = p.getY(i), z = p.getZ(i); P[j] = a * x + dd * y + gg * z + e[12]; P[j + 1] = b * x + ee * y + h * z + e[13]; P[j + 2] = cc * x + ff * y + ii * z + e[14];
            x = n.getX(i); y = n.getY(i); z = n.getZ(i); var nx = (A * x + Dd * y + G * z) * sg, ny = (B * x + E * y + H * z) * sg, nz = (Cc * x + F * y + J * z) * sg, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; N[j] = nx / l; N[j + 1] = ny / l; N[j + 2] = nz / l;
            if (C) { C[j] = c.r; C[j + 1] = c.g; C[j + 2] = c.b; } if (U) { U[(v + i) * 2] = u.getX(i); U[(v + i) * 2 + 1] = u.getY(i); }
          }
          var ix = g.index, m = ix ? ix.count : p.count, awal = k;
          for (i = 0; i < m; i += 3) { var p0 = ix ? ix.getX(i) : i, p1 = ix ? ix.getX(i + 1) : i + 1, p2 = ix ? ix.getX(i + 2) : i + 2; I[k++] = v + p0; I[k++] = v + (sg < 0 ? p2 : p1); I[k++] = v + (sg < 0 ? p1 : p2); }
          v += p.count; q.isi.push({ o: o, r: d.r, a: awal, b: k, g: g, t: o.material, pv: p.version, cs: o.castShadow, rs: o.receiveShadow, w: satu ? null : tandaBahan(o.material) });
        });
        var geo = new K.Geo(); geo.setAttribute('position', new K.Attr(P, 3)); geo.setAttribute('normal', new K.Attr(N, 3)); if (C) geo.setAttribute('color', new K.Attr(C, 3)); if (U) geo.setAttribute('uv', new K.Attr(U, 2)); geo.setIndex(new K.Attr(I, 1)); geo.computeBoundingSphere();
        var bahan = t0; if (!satu) { bahan = t0.clone(); if (t0.isMeshLambertMaterial && !bahan.isMeshLambertMaterial) { bahan.metalness = 0; murah(bahan); } else dikenal.add(bahan); bahan.color.setRGB(1, 1, 1); bahan.vertexColors = true; }
        var M = q.M = new K.Mesh(geo, bahan); M.__tt = 1; M.raycast = kosong; M.castShadow = D[0].o.castShadow; M.receiveShadow = D[0].o.receiveShadow; M.matrixAutoUpdate = false; M.matrixWorldAutoUpdate = false; M.name = 'tt-gabung'; q.milik = !satu;
        wadah.add(M); kelompok.push(q); q.isi.forEach(function (x) { anggota.add(x.o); });
      }
      function lepas(q, uji) {
        var ada = false; q.isi = q.isi.filter(function (x) { if (!uji(x)) return true; anggota.delete(x.o); q.M.geometry.index.array.fill(0, x.a, x.b); ada = true; return false; });
        if (ada) q.M.geometry.index.needsUpdate = true;
        if (!q.isi.length) { wadah.remove(q.M); q.M.geometry.dispose(); if (q.milik) q.M.material.dispose(); q.mati = true; }
      }
      function periksa() {
        var cek = new Map(), bersih = false; // tiap simpul cukup diperiksa sekali per gambar
        function utuh(o) { var r = cek.get(o); if (r !== undefined) return r; var s = simpul.get(o); r = !!s && !berubah.has(o) && o.visible === s.v && o.parent === s.p && sama(s.e, o.matrix.elements); cek.set(o, r); if (!r) berubah.add(o); return r; }
        for (var i = 0; i < kelompok.length; i++) {
          var q = kelompok[i], rusak = false, j, k, x;
          for (j = 0; j < q.isi.length; j++) {
            x = q.isi[j]; x.x = false; for (k = 0; k < x.r.length; k++) if (!utuh(x.r[k])) { x.x = true; break; }
            var o = x.o, t = o.material; if (t !== x.t || o.geometry !== x.g || x.pv !== x.g.attributes.position.version || o.castShadow !== x.cs || t.transparent || !t.visible) { x.x = true; berubah.add(o); }
            else if (x.w !== null && cekBahan(t) !== x.w) { x.x = true; bahanUbah.add(t); }
            if (x.x) rusak = true;
          }
          if (rusak) lepas(q, function (x) { return x.x; }); if (q.mati) { bersih = true; continue; }
          var a = q.induk, tampak = true; for (; a && a !== scene; a = a.parent) if (!a.visible) { tampak = false; break; } if (!a) tampak = false;
          q.M.visible = tampak; if (tampak && q.induk !== scene) { q.M.matrixWorld.copy(q.induk.matrixWorld); }
          for (j = 0; j < q.isi.length; j++) { q.isi[j].o.layers.mask = 0; sembunyi.push(q.isi[j].o); }
        }
        if (bersih) kelompok = kelompok.filter(function (q) { return !q.mati; });
        warna.clear();
      }
      var warna = new Map(); function cekBahan(t) { var w = warna.get(t); if (w === undefined) warna.set(t, w = tandaBahan(t)); return w; }
      // --- 3a. tanah besar dipotong supaya yang di belakang kamera tidak digambar
      function potong(m) {
        var g = m.geometry, p = g.attributes.position, ix = g.index, n = 7, a = ix.array, b = new Array(n * n), i, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; g.computeBoundingBox(); g.computeBoundingSphere(); var bb = g.boundingBox, s = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z], mn = [bb.min.x, bb.min.y, bb.min.z], tipis = s.indexOf(Math.min.apply(0, s)), u = tipis === 0 ? 1 : 0, w = tipis === 2 ? 1 : 2, ar = p.array;
        for (i = 0; i < n * n; i++) b[i] = [];
        for (i = 0; i < a.length; i += 3) { var c = Math.min(n - 1, Math.floor((ar[a[i] * 3 + u] - mn[u]) / s[u] * n)) * n + Math.min(n - 1, Math.floor((ar[a[i] * 3 + w] - mn[w]) / s[w] * n)); b[c].push(a[i], a[i + 1], a[i + 2]); }
        var q = { m: m, v: p.version, k: [] };
        b.forEach(function (x) { if (!x.length) return; var h = new K.Geo(); for (var z in g.attributes) h.setAttribute(z, g.attributes[z]); h.setIndex(new K.Attr(new Uint32Array(x), 1));
          var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (var j = 0; j < x.length; j++) for (var d = 0; d < 3; d++) { var e = ar[x[j] * 3 + d]; if (e < lo[d]) lo[d] = e; if (e > hi[d]) hi[d] = e; }
          h.boundingSphere = g.boundingSphere.clone(); h.boundingSphere.center.set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2); h.boundingSphere.radius = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 1;
          var o = new K.Mesh(h, m.material); o.__tt = 1; o.raycast = kosong; o.receiveShadow = m.receiveShadow; o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; wadah.add(o); q.k.push(o); });
        pecahan.push(q);
      }
      // --- 3b. hutan: hanya pohon di depan kamera; bayangan hanya dari yang dekat
      function tanam(m) {
        var n = m.count, g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); var J = new m.constructor(g, m.material, n), D = new m.constructor(g, m.material, n), W = m.instanceColor, e = m.instanceMatrix.array, q = { m: m, n: n, v: m.instanceMatrix.version, cv: W ? W.version : 0, dekat: D, jauh: J, pos: new Float32Array(n * 4), pas: 0, mw: m.matrixWorld.elements.slice() }, w = m.matrixWorld.elements, s = g.boundingSphere, i;
        for (i = 0; i < n; i++) { var o = i * 16, c = s.center, x = e[o] * c.x + e[o + 4] * c.y + e[o + 8] * c.z + e[o + 12], y = e[o + 1] * c.x + e[o + 5] * c.y + e[o + 9] * c.z + e[o + 13], z = e[o + 2] * c.x + e[o + 6] * c.y + e[o + 10] * c.z + e[o + 14]; q.pos[i * 4] = w[0] * x + w[4] * y + w[8] * z + w[12]; q.pos[i * 4 + 1] = w[1] * x + w[5] * y + w[9] * z + w[13]; q.pos[i * 4 + 2] = w[2] * x + w[6] * y + w[10] * z + w[14]; q.pos[i * 4 + 3] = s.radius * Math.max(Math.hypot(e[o], e[o + 1], e[o + 2]), Math.hypot(e[o + 4], e[o + 5], e[o + 6]), Math.hypot(e[o + 8], e[o + 9], e[o + 10])) * Math.hypot(w[0], w[1], w[2]); }
        [D, J].forEach(function (o) { if (W) { o.instanceColor = new W.constructor(new Float32Array(n * 3), 3); o.instanceColor.setUsage(35048); } o.instanceMatrix.setUsage(35048); o.__tt = 1; o.raycast = kosong; o.frustumCulled = false; o.receiveShadow = m.receiveShadow; o.renderOrder = m.renderOrder; o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; o.matrixWorld.copy(m.matrixWorld); wadah.add(o); });
        D.castShadow = m.castShadow; rimba.push(q);
      }
      function pilih(q, cam) {
        var c = cam.matrixWorld.elements, x = c[12], y = c[13], z = c[14], fx = -c[8], fy = -c[9], fz = -c[10], tan = Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1), sudut = Math.atan(tan * Math.sqrt(1 + cam.aspect * cam.aspect)) + 0.2, cs = Math.cos(sudut), sn = Math.sin(sudut), e = q.m.instanceMatrix.array, W = q.m.instanceColor, nd = 0, nj = 0, R = atur.dekat || 75, D = q.dekat, J = q.jauh;
        for (var i = 0; i < q.n; i++) { var p = q.pos, k = i * 4, dx = p[k] - x, dy = p[k + 1] - y, dz = p[k + 2] - z, r = p[k + 3], d2 = dx * dx + dy * dy + dz * dz, dek = d2 < (R + r) * (R + r); if (!r) continue;
          if (!dek) { var a = dx * fx + dy * fy + dz * fz, b = Math.sqrt(Math.max(0, d2 - a * a)); if (b * cs - a * sn > r) continue; if (d2 > cam.far * cam.far) continue; }
          var T = dek ? D : J, n = dek ? nd++ : nj++, A = T.instanceMatrix.array, o = i * 16, u = n * 16; for (var j = 0; j < 16; j++) A[u + j] = e[o + j]; if (W) { var Z = T.instanceColor.array; Z[n * 3] = W.array[i * 3]; Z[n * 3 + 1] = W.array[i * 3 + 1]; Z[n * 3 + 2] = W.array[i * 3 + 2]; } }
        [[D, nd], [J, nj]].forEach(function (h) { var o = h[0]; o.count = h[1]; o.visible = h[1] > 0; [o.instanceMatrix, o.instanceColor].forEach(function (t, i) { if (!t) return; if (t.clearUpdateRanges) { t.clearUpdateRanges(); t.addUpdateRange(0, h[1] * (i ? 3 : 16)); } t.needsUpdate = true; }); });
      }
      var lama = [0, 0, 0, 0, 0, 0];
      function alam(cam) {
        pecahan = pecahan.filter(function (q) { var m = q.m, a = m, t = true; if (m.geometry.attributes.position.version !== q.v) { q.k.forEach(function (o) { wadah.remove(o); o.geometry.dispose(); }); m.__lewat = 1; return false; } for (; a && a !== scene; a = a.parent) if (!a.visible) t = false; q.k.forEach(function (o) { o.visible = t && !!a; o.material = m.material; o.matrixWorld.copy(m.matrixWorld); }); m.layers.mask = 0; sembunyi.push(m); return true; });
        if (!rimba.length) return; var c = cam.matrixWorld.elements, geser = Math.abs(c[12] - lama[0]) + Math.abs(c[13] - lama[1]) + Math.abs(c[14] - lama[2]) > 3 || Math.abs(c[8] - lama[3]) + Math.abs(c[9] - lama[4]) + Math.abs(c[10] - lama[5]) > 0.08;
        if (geser) lama = [c[12], c[13], c[14], c[8], c[9], c[10]];
        rimba = rimba.filter(function (q) { var m = q.m, a = m, t = true, gerak = !sama(q.mw, m.matrixWorld.elements); if (gerak || m.instanceMatrix.version !== q.v || m.count !== q.n || (m.instanceColor ? m.instanceColor.version : 0) !== q.cv) { [q.dekat, q.jauh].forEach(function (o) { wadah.remove(o); o.dispose(); }); m.__ganti = (m.__ganti || 0) + 1; if (gerak || m.__ganti > 3) m.__lewat = 1; return false; } for (; a && a !== scene; a = a.parent) if (!a.visible) t = false; if (geser || !q.pas) { q.pas = 1; pilih(q, cam); } if (!t || !a) q.dekat.visible = q.jauh.visible = false; else { q.dekat.visible = q.dekat.count > 0; q.jauh.visible = q.jauh.count > 0; } m.layers.mask = 0; sembunyi.push(m); return true; });
      }
      function cari() {
        scene.traverse(function (o) { if (!o.isMesh) return; kelas(o); var t = o.material; Array.isArray(t) ? t.forEach(murah) : t && murah(t); });
        if (!K.Mesh) return; if (!wadah) { wadah = new (Object.getPrototypeOf(K.Mesh.prototype).constructor)(); wadah.name = 'tt-ringan'; wadah.matrixAutoUpdate = false; wadah.matrixWorldAutoUpdate = false; scene.add(wadah); }
        if (f < 3) return; var L = []; scene.traverse(function (o) { if (!o.isMesh || o.__tt || o.__lewat || !o.visible || pecahan.some(function (q) { return q.m === o; }) || rimba.some(function (q) { return q.m === o; })) return; var g = o.geometry, n = g.index ? g.index.count / 3 : 0;
          if (atur.alam !== false && !o.isInstancedMesh && n > 60000 && !o.castShadow && !Array.isArray(o.material) && g.attributes.position.array) L.push([potong, o]);
          else if (atur.alam !== false && o.isInstancedMesh && !o.frustumCulled && !o.material.transparent && o.count > 60 && o.count * (n || g.attributes.position.count / 3) > 12000 && o.instanceMatrix.usage !== 35048) L.push([tanam, o]); });
        L.forEach(function (x) { x[0](x[1]); });
      }
      return {
        siap: function (cam, n) {
          scene.updateMatrixWorld(); if (!cam.parent) cam.updateMatrixWorld();
          if (n % 30 === 0 || n < 3) cari();
          if (atur.gabung !== false && K.Mesh && wadah) { if (n > 20 && (n < 600 ? n % 45 === 0 : n % 240 === 0) && !antre.length) pindai(); if (antre.length) { var t = performance.now(); do gabung(antre.shift()); while (antre.length && performance.now() - t < 4); } periksa(); }
          if (wadah) alam(cam);
        },
        usai: function () { for (var i = 0; i < sembunyi.length; i++) sembunyi[i].layers.mask = 1; sembunyi.length = 0; },
        bubar: function () { this.usai(); if (wadah) scene.remove(wadah); },
        hitung: function () { return { kelompok: kelompok.length, anggota: anggota.size, potongan: pecahan.length, hutan: rimba.length }; }
      };
    }
    return { hitung: function () { return S && S.hitung(); } };
  };
})();
