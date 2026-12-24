// Фотозона дайындығы (worker): бүкіл сахнаны дүниелік үшбұрыштарға айналдырып, сәуле іздеу ағашын (BVH) құрады.
import * as T from '../../vendor/geo.js';
import { CATS, PERI } from '../data.js';
import { parts } from '../rules.js';
import { transfers } from './kit.js';
import { buildPart, layoutOf } from './build.js';
import { desk } from './layout.js';
const hsv = (h) => [0, 4, 2].map((o) => Math.min(1, Math.max(0, Math.abs((((h * 6 + o) % 6) + 6) % 6 - 3) - 1)));
const mul = (p, r, s = 1) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(s, s, s));

export async function photo({ ids, yaw, color }, step) {
  const p = parts(ids), L = layoutOf(p), root = new T.Matrix4().makeRotationY(yaw).multiply(new T.Matrix4().makeScale(0.01, 0.01, 0.01)), d = desk(p), objs = [];
  const home = { case: [[0, 0, 0], [0, 0, 0]], board: [L.board, [0, 0, 0]], cpu: [L.cpu, [0, 0, 0]], cooler: [L.cooler, [0, 0, 0]], ram: [L.ram, [0, 0, 0]], ssd: [L.ssd, [0, 0, 0]], gpu: [L.gpu, [0, 0, 0]], psu: [L.psu.p, L.psu.r], cables: [[0, 0, 0], [0, 0, 0]] };
  const list = [...CATS, 'cables', ...PERI].filter((c) => (c === 'cables' ? p.board && p.psu : p[c])); let done = 0;
  for (const c of list) { const packs = await buildPart(c, ids), m = home[c] ? root.clone().multiply(mul(...home[c])) : mul(d[c].slice(0, 3), [0, d[c][3], 0], 0.01); objs.push({ cat: c, packs, m: [...m.elements] }); step((++done / list.length) * 0.6); }
  objs.push({ cat: 'sign', packs: await buildPart('sign', ids), m: [...mul([0, 5.15, -3.18], [0, 0, 0], 0.01).elements] });

  // ── үшбұрыштарды жинау: V — нүктелер, K — түс/бедер/металл, E — жарық шығару күші
  let n = 0; for (const o of objs) for (const q of o.packs) { for (const k of ['o', 'rgb', 'net']) if (q[k]) n += q[k].i.length / 3; for (const b of q.blades) n += (b.g.i.length / 3) * (b.m.length / 16); if (q.dec?.s >= 0) n += 2; }
  const V = new Float32Array(n * 9), C = new Float32Array(n), F = new Float32Array(n), E = new Float32Array(n), I = new Float32Array(16), M = new T.Matrix4(), W = new T.Matrix4(); let t = 0;
  const rgb = (h) => (color ? color : hsv(h).map((v) => v * 0.94 + 0.06)), srgb = (c) => { const m = Math.max(...c, 1e-4); return Math.round(((c[0] / m) ** (1 / 2.2)) * 255) * 65536 + Math.round(((c[1] / m) ** (1 / 2.2)) * 255) * 256 + Math.round(((c[2] / m) ** (1 / 2.2)) * 255); };
  const tri = (P, i, a, m, c, f, e) => { for (let j = 0; j < 3; j++) { const v = i[a + j] * 3, x = P[v], y = P[v + 1], z = P[v + 2]; V[t * 9 + j * 3] = m[0] * x + m[4] * y + m[8] * z + m[12]; V[t * 9 + j * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; V[t * 9 + j * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; } C[t] = c; F[t] = f; E[t] = e; t++; };
  for (const o of objs) for (const q of o.packs) {
    for (const k of ['o', 'net']) if (q[k]) { const g = q[k], fl = k === 'net' ? 131072 : 0; for (let a = 0; a < g.i.length; a += 3) { const v = g.i[a] * 4; if (o.cat === 'sign') tri(g.p, g.i, a, o.m, 0xfff4ff, 65537, 1.0); else tri(g.p, g.i, a, o.m, g.c[v] * 65536 + g.c[v + 1] * 256 + g.c[v + 2], g.r[v] + g.r[v + 1] * 256 + fl, 0); } }
    if (q.rgb) { const g = q.rgb; for (let a = 0; a < g.i.length; a += 3) { const v = g.i[a] * 3; tri(g.p, g.i, a, o.m, srgb(rgb(g.h[v])), 65536, g.h[v + 1] * g.h[v + 2]); } }
    for (const b of q.blades) for (let z = 0; z < b.m.length; z += 16) { W.fromArray(o.m).multiply(M.fromArray(b.m, z)); const g = b.g; for (let a = 0; a < g.i.length; a += 3) { const v = g.i[a] * 3; if (b.lit) { const u = (g.h[v + 1] + g.h[g.i[a + 1] * 3 + 1] + g.h[g.i[a + 2] * 3 + 1]) / 3; tri(g.p, g.i, a, W.elements, srgb(rgb(g.h[v])), 65536, u * g.h[v + 2]); } else tri(g.p, g.i, a, W.elements, b.c[0] * 65536 + b.c[1] * 256 + b.c[2], Math.round(b.r * 255) + 20 * 256, 0); } }
    if (q.dec?.s >= 0) for (let a = 0; a < 6; a += 3) tri(q.dec.p, q.dec.i, q.dec.s * 6 + a, o.m, 0xb45cff, 65536, 0.32);
  }
  // ── BVH: 12 себетті SAH
  const N = t, B = new Float32Array(N * 6), X = new Float32Array(N * 3), O = new Uint32Array(N);
  for (let i = 0; i < N; i++) { O[i] = i; for (let j = 0; j < 3; j++) { const a = V[i * 9 + j], b = V[i * 9 + 3 + j], c = V[i * 9 + 6 + j]; B[i * 6 + j] = Math.min(a, b, c); B[i * 6 + 3 + j] = Math.max(a, b, c); X[i * 3 + j] = (B[i * 6 + j] + B[i * 6 + 3 + j]) / 2; } }
  const nd = new Float32Array(N * 2 * 8), K = 12, cn = new Int32Array(K), bb = new Float32Array(K * 6), ra = new Float32Array(K), work = [[0, 0, N]]; let used = 1; step(0.7);
  const area = (a, i) => { const x = a[i + 3] - a[i], y = a[i + 4] - a[i + 1], z = a[i + 5] - a[i + 2]; return x < 0 ? 0 : x * y + y * z + z * x; }, acc = new Float32Array(6), clear = (a, i) => { a[i] = a[i + 1] = a[i + 2] = 1e9; a[i + 3] = a[i + 4] = a[i + 5] = -1e9; }, grow = (a, i, b, k) => { for (let j = 0; j < 3; j++) { if (b[k + j] < a[i + j]) a[i + j] = b[k + j]; if (b[k + 3 + j] > a[i + 3 + j]) a[i + 3 + j] = b[k + 3 + j]; } };
  while (work.length) {
    const [id, s, e] = work.pop(), q = id * 8, box = new Float32Array(6), cb = new Float32Array(6); clear(box, 0); clear(cb, 0); for (let i = s; i < e; i++) { grow(box, 0, B, O[i] * 6); for (let j = 0; j < 3; j++) { const v = X[O[i] * 3 + j]; if (v < cb[j]) cb[j] = v; if (v > cb[j + 3]) cb[j + 3] = v; } }
    nd.set([box[0], box[1], box[2]], q); nd.set([box[3], box[4], box[5]], q + 4); let best = (e - s) * area(box, 0), ax = -1, sp = 0;
    if (e - s > 3) for (let j = 0; j < 3; j++) {
      const lo = cb[j], w = cb[j + 3] - lo; if (w < 1e-5) continue; cn.fill(0); for (let k = 0; k < K; k++) clear(bb, k * 6); for (let i = s; i < e; i++) { const k = Math.min(K - 1, ((X[O[i] * 3 + j] - lo) / w * K) | 0); cn[k]++; grow(bb, k * 6, B, O[i] * 6); }
      clear(acc, 0); let c = 0; for (let k = K - 1; k > 0; k--) { grow(acc, 0, bb, k * 6); c += cn[k]; ra[k] = c * area(acc, 0); } clear(acc, 0); c = 0; for (let k = 0; k < K - 1; k++) { grow(acc, 0, bb, k * 6); c += cn[k]; const v = c * area(acc, 0) + ra[k + 1] + area(box, 0) * 0.6; if (c && c < e - s && v < best) { best = v; ax = j; sp = k; } }
    }
    let mid = s; if (ax >= 0) { const lo = cb[ax], w = cb[ax + 3] - lo; let i = s, j = e - 1; while (i <= j) { if (Math.min(K - 1, ((X[O[i] * 3 + ax] - lo) / w * K) | 0) <= sp) i++; else { const z = O[i]; O[i] = O[j]; O[j--] = z; } } mid = i; } else if (e - s > 8) mid = (s + e) >> 1;
    if (mid > s && mid < e) { nd[q + 3] = used; nd[q + 7] = 0; work.push([used, s, mid], [used + 1, mid, e]); used += 2; } else { nd[q + 3] = s; nd[q + 7] = e - s; }
  }
  step(0.9);
  const tex = (a, len) => { const h = Math.ceil(len / 4 / 1024), o = new Float32Array(1024 * h * 4); o.set(a.subarray(0, len)); return { a: o, h }; }, td = new Float32Array(N * 12), em = []; let sum = 0;
  for (let i = 0; i < N; i++) { const s = O[i] * 9, k = i * 12; td.set([V[s], V[s + 1], V[s + 2], F[O[i]], V[s + 3] - V[s], V[s + 4] - V[s + 1], V[s + 5] - V[s + 2], C[O[i]], V[s + 6] - V[s], V[s + 7] - V[s + 1], V[s + 8] - V[s + 2], E[O[i]]], k);
    if (E[O[i]] > 0) { const c = C[O[i]], l = [0.2126 * ((c >> 16) / 255) ** 2.2, 0.7152 * (((c >> 8) & 255) / 255) ** 2.2, 0.0722 * ((c & 255) / 255) ** 2.2].reduce((x, y) => x + y) * E[O[i]], a = 0.5 * Math.hypot(td[k + 5] * td[k + 10] - td[k + 6] * td[k + 9], td[k + 6] * td[k + 8] - td[k + 4] * td[k + 10], td[k + 4] * td[k + 9] - td[k + 5] * td[k + 8]); if (l * a > 1e-9) { sum += l * a; em.push([i, sum]); } } }
  // Жарық кестесі: күштірек жарқырайтын үшбұрыш жиірек таңдалады
  const LN = 2048, lt = new Float32Array(LN * 4); for (let i = 0, j = 0; i < LN && em.length; i++) { const u = ((i + 0.5) / LN) * sum; while (j < em.length - 1 && em[j][1] < u) j++; lt[i * 4] = em[j][0]; }
  const out = { objs, nodes: tex(nd, used * 8), tris: tex(td, N * 12), lights: lt, power: sum, count: N, head: { case: [p.case?.D, p.case?.H, p.case?.W], peri: PERI.filter((c) => p[c]) } }, move = [out.nodes.a.buffer, out.tris.a.buffer, lt.buffer]; for (const o of objs) move.push(...transfers(o.packs)); step(1);
  return { out, move: [...new Set(move)] };
}
