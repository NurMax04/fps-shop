// Тінтуірлер. Әр модельдің өз пішіні: жоғарыдан қарағандағы ені, бүйірден қарағандағы биіктігі, батырма жіктері, белгісі.
// u: 0 — алды (батырма жағы), 1 — арты (алақан). Өлшемдер өндірушінің сипаттамасынан, пішін қисықтары суреттерінен алынды
import { T, Kit, M, RGB, decal, text, std, cfg } from './kit.js';
import { V, curve, grid, q } from './form.js';
const PI = Math.PI, INK = std(0x0a0a0d, 0.5), WHITE = std(0xbfc2cc, 0.44), BLACK = std(0x17181c, 0.55), DARK = std(0x111216, 0.36, 0.05);
const PRO = { L: 125, w: [[0, 28.6], [0.2, 29.6], [0.42, 28.7], [0.68, 31.75], [0.85, 31.6], [1, 30.5]], h: [[0, 14.5], [0.14, 23], [0.34, 34], [0.54, 39.6], [0.63, 40], [0.79, 35.5], [0.92, 25], [1, 12]], front: [0.13, 2.7], rear: [0.29, 2.15], btn: { u: 0.445, a: 0.69, r: 9 }, wheel: { u: 0.2, r: 11.6, w: 7.2, slot: 8.6, l: 0.215 }, side: [[0.3, 0.455], [0.475, 0.62]], sa: [-0.915, -0.755] };
export const MICE = {
  g305: { ...PRO, L: 116.6, w: [[0, 24.5], [0.15, 27.6], [0.4, 28.6], [0.66, 31.1], [0.84, 30.4], [1, 28]], h: [[0, 16], [0.15, 24.5], [0.34, 34], [0.5, 37.9], [0.6, 38.2], [0.78, 33], [0.92, 22], [1, 11]], front: [0.12, 2.5], rear: [0.34, 2.1], btn: { u: 0.36, a: 0.7, v: 0.09, r: 12, gap: 6.6 }, spine: { u: 0.45, w: 12.6 }, wheel: { u: 0.17, r: 11.4, w: 7.4, slot: 0 }, dpi: { u: 0.35, w: 6.4, l: 11 }, side: [[0.34, 0.47], [0.485, 0.63]], logo: { u: 0.76, k: 'g', s: 1.12, c: std(0x8b8f9c, 0.4, 0.3) }, body: WHITE, chin: true },
  haste2: { ...PRO, L: 124.3, w: [[0, 28.4], [0.14, 30], [0.4, 28.6], [0.72, 33.4], [0.87, 32.8], [1, 31]], h: [[0, 13.5], [0.14, 22], [0.34, 32], [0.54, 37.8], [0.64, 38.2], [0.8, 33], [0.93, 22], [1, 10]], front: [0.12, 2.6], btn: { u: 0.4, a: 0.7, v: 0.07, r: 10, gap: 5.4 }, spine: { u: 0.47, w: 10.4 }, wheel: { u: 0.19, r: 11.8, w: 7.2, slot: 0, rgb: true }, dpi: { u: 0.37, w: 5, l: 9 }, side: [[0.34, 0.5], [0.515, 0.68]], logo: { u: 0.8, k: 'hx', s: 1, c: std(0x8e93a3, 0.35, 0.5) }, body: std(0x1a1b20, 0.4), plate: std(0x141519, 0.3), cable: true, word: ['HYPERX', 0.2, '#9aa0b4'] },
  superlight2: { ...PRO, logo: { u: 0.74, k: 'g', s: 1.15, c: std(0x959aa8, 0.32, 0.3) }, body: WHITE, foot: true },
  superstrike: { ...PRO, logo: { u: 0.75, k: 'g', s: 1.15, c: INK }, body: WHITE, plate: std(0x101115, 0.42), solid: true, foot: true, strike: true },
  'viper-v3': { ...PRO, L: 127.1, w: [[0, 29.6], [0.12, 31.4], [0.4, 29.4], [0.7, 31.95], [0.86, 31.6], [1, 30]], h: [[0, 13], [0.14, 21.5], [0.34, 33], [0.54, 39.3], [0.62, 39.9], [0.79, 35], [0.93, 23], [1, 10]], front: [0.085, 1.55], rear: [0.28, 2.25], btn: { u: 0.53, a: 0.69, r: 6 }, wheel: { u: 0.21, r: 12, w: 7.6, slot: 9.4, l: 0.3, at: -0.045 }, notch: true, side: [[0.34, 0.5], [0.52, 0.7]], logo: { u: 0.78, k: 'razer', s: 1, c: std(0x24262d, 0.18, 0.4) }, body: std(0x16171b, 0.58), led: std(0x27d64a, 0.5) },
  'ec2-cw': { ...PRO, L: 123, w: [[0, 30.5], [0.18, 30.6], [0.42, 27.4], [0.7, 30], [0.86, 30], [1, 28.5]], wr: [[0, 29.5], [0.18, 31.6], [0.45, 33], [0.7, 34.8], [0.86, 33.6], [1, 31]], h: [[0, 14], [0.14, 23.5], [0.34, 35], [0.52, 41.4], [0.6, 42], [0.78, 36.5], [0.92, 25], [1, 12]], tilt: 0.15, front: [0.12, 2.5], rear: [0.29, 2.25], btn: { u: 0.4, a: 0.7, r: 8 }, wheel: { u: 0.2, r: 11.4, w: 7, slot: 8.6, l: 0.23 }, side: [[0.3, 0.47], [0.49, 0.66]], logo: { u: 0.86, k: 'zowie', s: 0.92, c: std(0xc01f2c, 0.5) }, body: std(0x17181b, 0.72) },
};
// Белгілер: жоғарыдан қарағандағы сызықтар, мм. [нүктелер, ені]
const arc = (r, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [Math.cos(t) * r, -Math.sin(t) * r]; });
export const LOGO = {
  g: [[arc(5.1, 0.85, 6.0, 22), 2.7], [[[6.45, 0], [0.7, 0]], 2.7], [[[5.1, 0], [5.1, 3.2]], 2.7]],
  hx: [[[[-1.5, -7.5], [0.6, -3], [3.4, 1.8], [7.6, 6.4]], 1.7], [[[8.6, -6], [4.6, -2.6], [0.6, 2], [-2.4, 7.4]], 1.7], [[[-8.2, -1.6], [-6.4, 4]], 1.5], [[[-4.4, -2.8], [-2.6, 2.4]], 1.5], [[[-7.3, 1.3], [-3.6, -0.1]], 1.4]],
  zowie: [[[[-4.6, -3.6], [3.2, -3.6], [4.7, -2.2], [3.2, -0.8], [-3.2, 0.9], [-4.7, 2.2], [-3.2, 3.6], [4.6, 3.6]], 1.7]],
  razer: [[[[0, -7], [-1.6, -4], [1.4, -1], [-1.2, 2.4], [0, 7]], 1.5], [[[-6.4, -4.4], [-3.4, -3], [-4.6, 0.4], [-2, 2.6], [-3.6, 6]], 1.4], [[[6.4, -4.4], [3.4, -3], [4.6, 0.4], [2, 2.6], [3.6, 6]], 1.4]],
};
export function buildMouse(it) {
  const k = new Kit(), S = MICE[it.id] || MICE.superlight2, L = S.L, wl = curve(S.w), wr = curve(S.wr || S.w), hh = curve(S.h), Y0 = 1, tilt = S.tilt || 0, plate = S.plate || S.body, nx = 2.55, ny = 2.15;
  const cap = (d, [w, p]) => (d >= w ? 1 : Math.pow(Math.max(0, 1 - Math.pow(1 - d / w, p)), 1 / p)), wide = (u, s) => (s < 0 ? wl(u) : wr(u)) * cap(u, S.front) * cap(1 - u, S.rear), high = (u) => hh(u) * (0.72 + 0.28 * cap(u, [0.035, 2])) * (0.8 + 0.2 * cap(1 - u, [0.05, 2]));
  // Қабық бетіндегі нүкте: a = 0 — жотасы, ±1 — ең жалпақ жері
  const P = (u, a) => { u = Math.max(0, Math.min(1, u)); const h = high(u), ys = Math.min(h * 0.42, 14), t = (Math.min(1, Math.abs(a)) * PI) / 2, W = wide(u, a), x = Math.sign(a) * W * Math.pow(Math.sin(t), 2 / nx), y = ys + (h - ys) * Math.pow(Math.max(0, Math.cos(t)), 2 / ny); return V(x, y - x * tilt * (y / 42), (u - 0.5) * L); };
  const aOf = (u, x) => { const W = Math.max(1e-3, wide(u, x)); return Math.sign(x) * (2 / PI) * Math.asin(Math.pow(Math.min(1, Math.abs(x) / W), nx / 2)); };
  const N = (u, a) => { const e = 0.012, d1 = P(Math.min(0.995, u + e), a).sub(P(Math.max(0.005, u - e), a)), d2 = P(u, Math.min(1, a + e)).sub(P(u, Math.max(-1, a - e))); const n = d1.cross(d2).normalize(); return n.y < -0.01 ? n.negate() : n; };
  // Бүкіл қабық бір тор: |a| > 1 — бүйірдің ішке қарай тарылған астыңғы бөлігі
  const I = q(46, 26), J = q(38, 22), D = 5, uu = (i) => 0.5 - 0.5 * Math.cos((PI * i) / I), low = (u, s, f) => { const p = P(u, s); return [p.x * (1 - 0.13 * Math.pow(f, 1.7)), p.y + (Y0 - p.y) * f, p.z * (1 - 0.012 * f)]; }, F = S.foot ? 0.68 : 1;
  k.add(grid(I, J + D * 2, (i, j) => (j < D ? low(uu(i), -1, F * (1 - j / D)) : j > J + D ? low(uu(i), 1, (F * (j - J - D)) / D) : P(uu(i), ((j - D) / J) * 2 - 1).toArray())), S.body);
  if (S.foot) for (const s of [-1, 1]) k.add(grid(I, 1, (i, j) => low(uu(i), s, F + (1 - F) * j), { flip: s < 0 }), DARK);
  // Бетке жатқан тақтайша: g(p, r) — бірлік шаршыдан (u, a)-ға; шеті дөңгеленген, бетінен off мм көтеріледі
  const round = (c, s, e) => Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), -1 / e);
  const pad = (g, off, mat, { e = 6, n = 7, m = 6, flip = false } = {}) => { const A = q(n, 5) + 2, B = q(m, 4) + 2, at = (i, K) => Math.max(-1, Math.min(1, ((i - 1) / (K - 2)) * 2 - 1)); k.add(grid(A, B, (i, j) => { const p = at(i, A), r = at(j, B), M = Math.max(Math.abs(p), Math.abs(r)), l = Math.hypot(p, r) || 1, f = M ? round(p / l, r / l, e) * M / l : 0, [u, a] = g(p * f, r * f), d = i === 0 || j === 0 || i === A || j === B ? -0.35 : off; return P(u, a).addScaledVector(N(u, a), d).toArray(); }, { flip }), mat); };
  // Жік: тақтайшаның шетін айнала жүретін қара жіңішке сызық
  const seam = (g, off, mat, o = {}) => { const Q = q(64, 34), w = o.edge || 0.03; k.add(grid(1, Q, (i, j) => { const t = (j / Q) * 2 * PI, c = Math.cos(t), s = Math.sin(t), l = round(c, s, o.e || 6) * (i ? 1 + w : 0.96), [u, a] = g(c * l, s * l); return P(u, a).addScaledVector(N(u, a), 0.12).toArray(); }, { loop: true, flip: !!o.flip }), INK); pad(g, off, mat, o); };
  // Белгі не сызық: жоғарыдан берілген (x, z) жолмен бетке төселетін таспа
  const line = (pts, w, mat, u0 = 0.5, sc = 1, up = 0.14) => {
    const z0 = (u0 - 0.5) * L, C = pts.length > 2 && !cfg.lite ? pts.flatMap((p, i) => (i ? [[(p[0] + pts[i - 1][0]) / 2, (p[1] + pts[i - 1][1]) / 2], p] : [p])) : pts;
    k.add(grid(C.length - 1, 1, (i, j) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = (j - 0.5) * w * sc, x = C[i][0] * sc - ((b[1] - a[1]) / l) * d, z = z0 + C[i][1] * sc + ((b[0] - a[0]) / l) * d, u = z / L + 0.5, t = aOf(u, x); return P(u, t).addScaledVector(N(u, t), up).toArray(); }, { flip: true }), mat);
  };
  // Бетке жапсырылған жазу
  const stick = (u, a, w, h, draw, up = 0.35) => { const n = N(u, a), f = V(0, 0, a < 0 ? 1 : -1), Y = n.clone().cross(f).normalize(), X = Y.clone().cross(n), m = new T.Matrix4().makeBasis(X, Y, n), p = P(u, a).addScaledVector(n, up), r = new T.Euler().setFromRotationMatrix(m); k.mesh(decal(w, h, draw, { px: 9 }), p.toArray(), [r.x, r.y, r.z]); };

  // ── Негізгі батырмалар
  const B = S.btn, W = S.wheel, lerp = (a, b, t) => a + (b - a) * t;
  if (S.solid) { // Superstrike: екі батырма бір қара бетпен жабылған, шеті алдыға қарай төмендейді
    const g = (p, r) => { const u = lerp(0.004, B.u, (p + 1) / 2); return [u, r * lerp(0.985, 0.7, Math.pow(u / B.u, 1.3))]; }; pad(g, 0.4, plate, { e: 14, n: 22, m: 26 }); line([[0, (0.012 - 0.5) * L], [0, (0.1 - 0.5) * L]], 0.8, std(0x05060a, 0.8), 0.5, 1, 0.5); line([[0, (0.31 - 0.5) * L], [0, (B.u - 0.004 - 0.5) * L]], 0.8, std(0x05060a, 0.8), 0.5, 1, 0.5);
  } else for (const s of [-1, 1]) seam((p, r) => { const u0 = 0.008, t = (r + 1) / 2, u1 = B.v ? B.u + B.v * (1 - t) : B.u, u = lerp(u0, u1, (p + 1) / 2); return [u, s * lerp(Math.abs(aOf(u, B.gap || 0.55)), 0.985 - (0.985 - B.a) * Math.pow(u / u1, 1.3), t)]; }, 0.5, plate, { e: B.v ? 14 : 18, n: 18, m: 12, edge: 0.022, flip: s < 0 });
  if (S.spine) pad((p, r) => { const u = lerp(0.006, S.spine.u, (p + 1) / 2); return [u, aOf(u, (r * S.spine.w) / 2)]; }, 0.32, DARK, { e: 7, n: 18, m: 4 });
  if (W.slot) { const c = W.u + (W.at || 0) * 0; pad((p, r) => { const u = S.notch ? lerp(0.004, W.u + 0.13, (p + 1) / 2) : c + (p * W.l) / 2; return [u, aOf(u, (r * W.slot) / 2)]; }, S.solid ? 0.75 : 0.62, INK, { e: 3.4, n: 12, m: 4 }); }
  if (S.chin) k.box(22, 7, 6, DARK, [0, 7.5, -L / 2 + 3.4], [0, 0, 0], 2.4);
  // ── Дөңгелек: резеңке тістері бар
  { const c = P(W.u, 0), y = c.y + 3.7 - W.r, rim = W.rgb ? RGB.mid : S.led ? M.graphite : std(0x4a4d57, 0.35, 0.5); k.push([0, y, c.z], [0, 0, 0]); k.cyl(W.r - 0.9, W.w, M.rubber, [0, 0, 0], 'x', 30); const n = cfg.lite ? 16 : 26; for (let i = 0; i < n; i++) { const t = (i / n) * 2 * PI; if (Math.sin(t) < -0.1) continue; k.box(W.w * 0.72, 1.5, 1.5, std(0x1c1d22, 0.8), [0, Math.sin(t) * (W.r - 0.55), Math.cos(t) * (W.r - 0.55)], [-t, 0, 0]); }
    for (const s of [-1, 1]) k.ring(W.r - 0.9, 0.85, rim, [(s * W.w) / 2, 0, 0], [0, PI / 2, 0], 30); k.pop(); }
  if (S.dpi) { const D = S.dpi; seam((p, r) => { const u = D.u + (p * D.l) / 2 / L; return [u, aOf(u, (r * D.w) / 2)]; }, 1.25, std(0x24262c, 0.4), { e: 3.2, n: 5, m: 5, edge: 0.13 }); }
  if (S.led) { const u = 0.075; pad((p, r) => [u + p * 0.014, aOf(u, r * 1.5)], 0.9, S.led, { e: 3, n: 4, m: 4 }); }
  // ── Бүйір батырмалар (сол жақта)
  for (const [i, [a, b]] of S.side.entries()) seam((p, r) => { const u = lerp(a, b, (p + 1) / 2), m = (S.sa[0] + S.sa[1]) / 2 + (i ? 0.012 : -0.006) * p, h = ((S.sa[1] - S.sa[0]) / 2) * (i ? 1 - 0.18 * Math.max(0, p) : 1 - 0.22 * Math.max(0, -p)); return [u, m + r * h]; }, 1.15, S.body === WHITE ? std(0xb4b7c2, 0.38) : std(0x202127, 0.42), { e: 4.2, n: 9, m: 6, edge: 0.075 });
  // ── Белгі мен жазу
  for (const [pts, w] of LOGO[S.logo.k]) line(pts, w, S.logo.c, S.logo.u, S.logo.s);
  if (S.word) stick(S.word[1], -0.86, 22, 5, (c, w, h) => text(c, S.word[0], w / 2, h / 2, 4, S.word[2], { align: 'center', weight: 800 }));
  if (S.strike) { stick(0.265, -1, 13, 8, (c, w, h) => text(c, 'X2', w / 2, h / 2, 8, '#15161a', { align: 'center', weight: 800 })); stick(0.3, 1, 38, 6, (c, w, h) => text(c, 'SUPERSTRIKE', w / 2, h / 2, 4.8, '#15161a', { align: 'center', weight: 800 }));
    for (const s of [-1, 1]) { const z = (B.u - 0.075 - 0.5) * L, x = s * 21; line([[x - 2.4, z], [x + 2.4, z]], 0.6, WHITE, 0.5, 1, 0.62); line([[x, z - 2.4], [x, z + 2.4]], 0.6, WHITE, 0.5, 1, 0.62); stick(0.35, aOf(0.35, s * 6.2), 12, 3.4, (c, w, h) => text(c, 'PRO X2', w / 2, h / 2, 3, '#e8eaf2', { align: 'center', weight: 700 }), 0.85); } }
  if (S.cable) { k.cyl(3.1, 13, M.rubber, [0, 8, -L / 2 - 5], 'z', 14, 2.2); k.tube([[0, 8, -L / 2 - 8], [1, 6, -L / 2 - 22], [7, 2.6, -L / 2 - 42], [26, 2.2, -L / 2 - 58], [52, 2.2, -L / 2 - 62]], 1.75, M.blackSoft, 30, 7); }
  return k.build();
}
