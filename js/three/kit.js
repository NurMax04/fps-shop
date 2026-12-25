// Модель құрастыру құралдары. DOM мен WebGL-ге тәуелсіз, worker ішінде жұмыс істейді.
// Нәтижесі «пакет»: дайын сан тізбектері. Оны экранға assemble.js, ал фотозонада trace.js салады. Өлшем — миллиметр.
import * as T from '../../vendor/geo.js';
export { T };
export const cfg = { lite: false }; // телефонда модель қарапайымырақ, жазу текстурасы кішірек
const seg = (n, k, min) => (cfg.lite ? Math.max(min, Math.round(n * k)) : n);

const rgbOf = (c) => (typeof c === 'string' ? parseInt(c.slice(1), 16) : c);
export const std = (color, r = 0.6, m = 0) => { const c = rgbOf(color); return { k: 'o', c: [(c >> 16) & 255, (c >> 8) & 255, c & 255], r, m }; };
export const M = {
  black: std(0x1a1b20, 0.62, 0.15), blackSoft: std(0x24252b, 0.82), blackGloss: std(0x0b0c10, 0.22, 0.2), graphite: std(0x34363e, 0.45, 0.6), gun: std(0x4b4e58, 0.48, 0.8),
  white: std(0xc6c9d4, 0.42, 0.05), whiteSoft: std(0xb2b6c3, 0.7), silver: std(0xb9bcc6, 0.34, 0.85), alu: std(0xc9ccd4, 0.36, 0.95), nickel: std(0xd4d6dc, 0.2, 1), copper: std(0xc97f52, 0.28, 1), gold: std(0xdcb14a, 0.3, 1),
  slot: std(0x101116, 0.64), slotGrey: std(0x7c808c, 0.5, 0.1), steel: std(0x8d919c, 0.36, 0.9), pcbBlack: std(0x14161b, 0.55, 0.05), pcbWhite: std(0xbfc3cf, 0.5, 0.02), pcbGreen: std(0x1c4a34, 0.5, 0.05), pcbBlue: std(0x1b3a6b, 0.5), chip: std(0x0e0f12, 0.38),
  red: std(0xc3202e, 0.45, 0.2), blue: std(0x2a62d8, 0.5), violet: std(0x5200ff, 0.4, 0.1), walnut: std(0x8a5a36, 0.6), rubber: std(0x0d0d10, 0.9), glass: { k: 'glass' },
};
export const RGB = { bright: { k: 'rgb', g: 2.1 }, mid: { k: 'rgb', g: 1.3 }, blade: { k: 'rgb', g: 1.7 }, dim: { k: 'rgb', g: 0.55 } };
export const MESH = { black: { ...std(0x191a1f, 0.6, 0.4), k: 'net' }, white: { ...std(0xc6c9d4, 0.55, 0.1), k: 'net' } };
export const tone = (c) => (c === 'white' ? M.white : c === 'silver' ? M.silver : M.black);
export const toneSoft = (c) => (c === 'white' ? M.whiteSoft : M.blackSoft);

const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
export const mat4 = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new T.Matrix4().compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), Array.isArray(s) ? _s.set(...s) : _s.set(s, s, s));

const boxes = new Map();
export class Kit {
  constructor() { this.parts = { o: [], rgb: [], net: [], glass: [] }; this.decals = []; this.blades = new Map(); this.stack = [new T.Matrix4()]; }
  get top() { return this.stack[this.stack.length - 1]; }
  push(p, r, s) { this.stack.push(this.top.clone().multiply(mat4(p, r, s))); return this; }
  pop() { this.stack.pop(); return this; }
  add(geo, mat, p, r, s) {
    const A = geo.attributes, n = A.position.count, P = A.position.array, N = A.normal.array, k = mat.k, e = _m.copy(this.top).multiply(mat4(p, r, s)).elements;
    const o = { n, p: new Float32Array(n * 3), v: new Int8Array(n * 4), i: geo.index?.array || null, mat };
    for (let i = 0; i < n; i++) {
      const a = i * 3, x = P[a], y = P[a + 1], z = P[a + 2], nx = N[a], ny = N[a + 1], nz = N[a + 2];
      o.p[a] = e[0] * x + e[4] * y + e[8] * z + e[12]; o.p[a + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; o.p[a + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const vx = e[0] * nx + e[4] * ny + e[8] * nz, vy = e[1] * nx + e[5] * ny + e[9] * nz, vz = e[2] * nx + e[6] * ny + e[10] * nz, l = 127 / (Math.hypot(vx, vy, vz) || 1);
      o.v[i * 4] = vx * l; o.v[i * 4 + 1] = vy * l; o.v[i * 4 + 2] = vz * l;
    }
    if (k === 'net') o.u = A.uv.array;
    if (k === 'rgb') { // түс реңкі, жарықтығы, күші
      const H = A.aHue?.array, G = A.aGlow?.array; o.h = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { o.h[i * 3] = H ? H[i] : Math.atan2(P[i * 3 + 1], P[i * 3]) / 6.2832 + 0.5; o.h[i * 3 + 1] = G ? G[i] : 1; o.h[i * 3 + 2] = mat.g; }
    }
    this.parts[k].push(o); return this;
  }
  box(w, h, d, mat, p, r, bevel = 0) {
    const b = Math.min(bevel, w / 2.05, h / 2.05, d / 2.05), key = `${w},${h},${d},${b},${cfg.lite}`; let g = boxes.get(key);
    if (!g) { g = b > 0 ? new T.RoundedBoxGeometry(w, h, d, cfg.lite ? 1 : 2, b) : new T.BoxGeometry(w, h, d); if (boxes.size > 600) boxes.clear(); boxes.set(key, g); }
    return this.add(g, mat, p, r);
  }
  cyl(rad, h, mat, p, axis = 'z', n = 28, rad2 = rad) {
    const r = axis === 'z' ? [Math.PI / 2, 0, 0] : axis === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0];
    return this.add(new T.CylinderGeometry(rad, rad2, h, seg(n, 0.6, Math.min(n, 10))), mat, p, r);
  }
  ring(R, t, mat, p, r, n = 56) { return this.add(new T.TorusGeometry(R, t, cfg.lite ? 4 : 6, seg(n, 0.6, 16)), mat, p, r); }
  tube(pts, rad, mat, n = 28, rs = 8, tension = 0.5) {
    const c = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), false, 'catmullrom', tension);
    return this.add(new T.TubeGeometry(c, seg(n, 0.65, 6), rad, seg(rs, 0.65, 5), false), mat);
  }
  plate(shape, depth, mat, p, r, bevel = 0, curve = 24) {
    const g = new T.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: cfg.lite ? 1 : 2, curveSegments: seg(curve, 0.6, 5) });
    if (bevel) g.translate(0, 0, bevel);
    return this.add(g, mat, p, r);
  }
  mesh(d, p, r) { this.decals.push({ d, m: this.top.clone().multiply(mat4(p, r)) }); return this; }

  async build(name = 'main') {
    const out = { name, blades: [...this.blades.values()].map((b) => ({ ...b, m: new Float32Array(b.m.flat()) })) }, box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (const [k, list] of Object.entries(this.parts)) {
      if (!list.length) continue;
      const n = list.reduce((a, o) => a + o.n, 0), ni = list.reduce((a, o) => a + (o.i ? o.i.length : o.n), 0), g = { p: new Float32Array(n * 3), v: new Int8Array(n * 4), i: n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni) };
      if (k === 'o' || k === 'net') { g.c = new Uint8Array(n * 4); g.r = new Uint8Array(n * 4); } if (k === 'net') g.u = new Float32Array(n * 2); if (k === 'rgb') g.h = new Float32Array(n * 3);
      let a = 0, b = 0;
      for (const o of list) {
        g.p.set(o.p, a * 3); g.v.set(o.v, a * 4); if (o.u) g.u.set(o.u, a * 2); if (o.h) g.h.set(o.h, a * 3);
        if (g.c) { const { c, r, m } = o.mat; for (let i = a * 4, e = (a + o.n) * 4; i < e; i += 4) { g.c[i] = c[0]; g.c[i + 1] = c[1]; g.c[i + 2] = c[2]; g.c[i + 3] = 255; g.r[i] = r * 255; g.r[i + 1] = m * 255; } }
        if (o.i) for (let i = 0; i < o.i.length; i++) g.i[b++] = o.i[i] + a; else for (let i = 0; i < o.n; i++) g.i[b++] = a + i;
        a += o.n;
      }
      for (let i = 0; i < g.p.length; i += 3) for (let j = 0; j < 3; j++) { const v = g.p[i + j]; if (v < box[j]) box[j] = v; if (v > box[j + 3]) box[j + 3] = v; }
      out[k] = g;
    }
    if (this.decals.length) out.dec = await atlas(this.decals);
    out.box = box; return out;
  }
}
export function transfers(packs) { const s = new Set(); for (const p of packs) { for (const k of ['o', 'rgb', 'net', 'glass', 'dec']) if (p[k]) for (const a of Object.values(p[k])) { if (a?.buffer) s.add(a.buffer); else if (a?.data?.buffer) s.add(a.data.buffer); else if (typeof ImageBitmap !== 'undefined' && a instanceof ImageBitmap) s.add(a); } for (const b of p.blades) s.add(b.m.buffer); } return [...s]; }

// ── Пішіндер ───────────────────────────────────────────────────────────
export function roundRect(w, h, r = 4, cx = 0, cy = 0, S = T.Shape) {
  const s = new S(), x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export const hole = (r, x, y) => { const p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
export const poly = (pts, S = T.Shape) => { const s = new S(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
export function meshPanel(w, h, cell = 4.2) {
  const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / cell, (uv.getY(i) * h) / (cell * 1.734));
  return g;
}

// ── Жазулар: бір бөлшектің бүкіл жазуы бір суретке жиналады ────────────
export const FONT = 'Onest, "Segoe UI", Arial, sans-serif';
export const decal = (w, h, draw, { px = 8, glow = 0, screen = 0 } = {}) => ({ w, h, draw, px: px * (cfg.lite ? 0.6 : 1), glow, screen });
export const text = (c, s, x, y, size, color, { weight = 700, align = 'left', spacing = 0, max } = {}) => {
  c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.letterSpacing = spacing + 'px';
  if (max) { const k = c.measureText(s).width; if (k > max) c.font = `${weight} ${(size * max) / k}px ${FONT}`; }
  c.fillText(s, x, y); c.letterSpacing = '0px';
};
async function atlas(list) {
  const pad = 3, it = list.map((x) => ({ ...x, W: Math.ceil(x.d.w * x.d.px) + pad * 2, H: Math.ceil(x.d.h * x.d.px) + pad * 2 })).sort((a, b) => b.H - a.H);
  const W = Math.max(256, Math.min(2048, Math.max(...it.map((x) => x.W), Math.ceil(Math.sqrt(it.reduce((s, x) => s + x.W * x.H, 0)) * 1.12)))); let x = 0, y = 0, row = 0;
  for (const q of it) { if (x + q.W > W) { x = 0; y += row; row = 0; } q.x = x; q.y = y; x += q.W; row = Math.max(row, q.H); }
  const H = y + row, cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }), c = cv.getContext('2d');
  const n = it.length, g = { p: new Float32Array(n * 12), v: new Int8Array(n * 16), u: new Float32Array(n * 8), e: new Float32Array(n * 4), i: new Uint16Array(n * 6) }, v = new T.Vector3();
  it.forEach((q, k) => {
    c.save(); c.beginPath(); c.rect(q.x, q.y, q.W, q.H); c.clip(); c.translate(q.x + pad, q.y + pad); c.scale(q.d.px, q.d.px); q.d.draw(c, q.d.w, q.d.h); c.restore();
    const e = q.m.elements, l = 127 / Math.hypot(e[8], e[9], e[10]);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b], j) => {
      v.set((a * q.d.w) / 2, (b * q.d.h) / 2, 0.04).applyMatrix4(q.m).toArray(g.p, (k * 4 + j) * 3); const t = (k * 4 + j) * 4; g.v[t] = e[8] * l; g.v[t + 1] = e[9] * l; g.v[t + 2] = e[10] * l;
      g.u[(k * 4 + j) * 2] = (q.x + pad + ((a + 1) / 2) * q.d.w * q.d.px) / W; g.u[(k * 4 + j) * 2 + 1] = (q.y + pad + ((1 - b) / 2) * q.d.h * q.d.px) / H; g.e[k * 4 + j] = q.d.glow;
    });
    g.i.set([0, 2, 1, 2, 3, 1].map((z) => z + k * 4), k * 6);
  });
  g.map = typeof createImageBitmap !== 'undefined' ? await createImageBitmap(cv, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => cv) : cv;
  const sc = it.findIndex((q) => q.d.screen); if (sc >= 0) g.s = sc; // монитор экраны: фотозонада жарық шығарады
  return g;
}

// ── Желдеткіш ──────────────────────────────────────────────────────────
const bladeCache = new Map();
function blade(r0, r1, n, sweep, chord, depth) {
  const p = [], v = [], h = [], U = cfg.lite ? 4 : 6, V = cfg.lite ? 2 : 3, idx = [];
  for (let b = 0; b < n; b++) for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) {
    const u = i / U, w = j / V, r = r0 + (r1 - r0) * u, a = (b / n) * 6.2832 + sweep * u * u + (w - 0.5) * chord * (1 - 0.18 * u); p.push(Math.cos(a) * r, Math.sin(a) * r, (w - 0.5) * depth * (1 - 0.35 * u));
    h.push(b / n + u * 0.12, 1.02 - 0.74 * Math.pow(u, 0.75) + 0.14 * w, 1.7); if (i < U && j < V) { const q = b * (U + 1) * (V + 1) + i * (V + 1) + j; idx.push(q, q + V + 1, q + V + 2, q, q + V + 2, q + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal.array;
  for (let i = 0; i < N.length; i += 3) v.push(N[i] * 127, N[i + 1] * 127, N[i + 2] * 127, 0);
  return { p: new Float32Array(p), v: new Int8Array(v), h: new Float32Array(h), i: new Uint16Array(idx) };
}
export const rotor = (size, o = {}) => ({ size, lit: true, color: 'black', n: 9, hub: 0.17, ringed: false, mat: null, ...o });
export function addRotor(k, R, p, r) {
  const { size, lit, color, n, hub, ringed } = R, r0 = size * hub, rr = size * 0.462, key = [size, lit, color, n, hub, R.mat?.c].join(), cap = color === 'white' ? M.white : M.black, bm = R.mat || (color === 'white' ? std(0xc4c8d3, 0.45) : std(0x202228, 0.45, 0.1));
  k.push(p, r); k.cyl(r0, size * 0.16, R.mat || cap, [0, 0, 0], 'z', 32); k.ring(r0 * 0.86, 0.6, color === 'white' ? M.silver : M.graphite, [0, 0, size * 0.08], [0, 0, 0], 32); if (ringed) k.ring(rr, 1.1, lit ? RGB.mid : bm, [0, 0, 0]);
  if (!k.blades.has(key)) { const gk = key + cfg.lite; if (!bladeCache.has(gk)) bladeCache.set(gk, blade(r0 * 0.96, rr, n, 0.55, (5.1 / n) * 0.92, size * 0.13)); k.blades.set(key, { key: gk, lit, c: bm.c, r: bm.r, g: bladeCache.get(gk), m: [] }); }
  k.blades.get(key).m.push([...k.top.elements]); k.pop();
}
// Корпус/радиатор желдеткіші. Осі — жергілікті z, жүзі +z жаққа қарайды
export function fan(k, p, r, { size = 120, depth = 25, color = 'black', lit = true, style = 'ring' } = {}) {
  const fm = color === 'white' ? M.white : M.black, sh = roundRect(size, size, size * 0.06); sh.holes.push(hole(size * 0.475, 0, 0));
  const o = size / 2 - size * 0.06; if (!cfg.lite) for (const [x, y] of [[o, o], [-o, o], [o, -o], [-o, -o]]) sh.holes.push(hole(size * 0.018, x, y));
  k.push(p, r); k.plate(sh, depth, fm, [0, 0, -depth / 2], [0, 0, 0], 0.8, cfg.lite ? 20 : 14);
  for (let i = 0; i < 4; i++) k.box(size * 0.94, 3, 3, fm, [0, 0, -depth / 2 + 2], [0, 0, i * 0.785 + 0.2]);
  k.cyl(size * 0.18, 5, fm, [0, 0, -depth / 2 + 3]);
  if (lit && style === 'ring') k.add(new T.RingGeometry(size * 0.44, size * 0.475, seg(64, 0.6, 32)), RGB.bright, [0, 0, depth / 2 + 0.3]);
  else if (lit && style === 'edge') {
    const s2 = roundRect(size - 5, size - 5, size * 0.05); s2.holes.push(roundRect(size - 11, size - 11, size * 0.04, 0, 0, T.Path)); k.add(new T.ShapeGeometry(s2), RGB.bright, [0, 0, depth / 2 + 0.3]);
    k.add(new T.RingGeometry(size * 0.447, size * 0.47, seg(64, 0.6, 32)), RGB.mid, [0, 0, depth / 2 + 0.3]);
  }
  addRotor(k, rotor(size * 0.95, { lit, color }), [0, 0, 1]); k.pop();
}
// Өрілген кабель таспасы. dir — таспаның ені бойымен бағыт
export function ribbon(k, pts, count, pitch, dir, mat, rad = 1.7) {
  for (let i = 0; i < count; i++) { const o = (i - (count - 1) / 2) * pitch; k.tube(pts.map(([x, y, z]) => [x + dir[0] * o, y + dir[1] * o, z + dir[2] * o]), rad, mat, 22, 6); }
}
// Көп сымды кабель: cols × rows сым қатар жүріп, иілгенде бұралмайды. side(p, t) — кабельдің ені қай жаққа қарайды; combs — сымдарды ұстап тұратын тарақ орны
export function loom(k, pts, { cols, rows = 2, pitch = 3.5, rad = 1.55, mat, side, combs = [], comb = M.black }) {
  const c = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), false, 'centripetal'), n = cfg.lite ? 13 : 20, F = [];
  const frame = (u) => { const p = c.getPointAt(u), t = c.getTangentAt(u), w = side(p, t); w.addScaledVector(t, -w.dot(t)).normalize(); return { p, t, w, v: new T.Vector3().crossVectors(t, w) }; };
  for (let i = 0; i <= n; i++) F.push(frame(i / n));
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const x = (a - (cols - 1) / 2) * pitch, y = (b - (rows - 1) / 2) * pitch; k.tube(F.map(({ p, w, v }) => [p.x + w.x * x + v.x * y, p.y + w.y * x + v.y * y, p.z + w.z * x + v.z * y]), rad, mat, 44, 7); }
  for (const u of combs) { const { p, t, w, v } = frame(u), e = new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(w, v, t)); k.box(cols * pitch + 2, rows * pitch + 2, 2.6, comb, [p.x, p.y, p.z], [e.x, e.y, e.z], 0.8); }
}
