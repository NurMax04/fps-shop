// Периферия модельдері. Басы — үстел беті, y — жоғары, +z — көрерменге қарай. Миллиметр
import { T, Kit, M, RGB, decal, text, roundRect, poly, std, tone, toneSoft, cfg } from './kit.js';
import { MARK, LETTERS } from '../logo.js';
const PI = Math.PI, FLAT = [-PI / 2, 0, 0];
const hueBar = (g, w) => { const p = g.attributes.position, h = new Float32Array(p.count); for (let i = 0; i < p.count; i++) h[i] = p.getX(i) / w + 0.5; g.setAttribute('aHue', new T.BufferAttribute(h, 1)); return g; };

// Экрандағы сурет: түнгі дала, көкжиекте жарық, дүкен белгісі
function wallpaper(c, w, h, it) {
  let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120a3a'); g.addColorStop(0.45, '#4b16c9'); g.addColorStop(0.66, '#ff4f9a'); g.addColorStop(0.7, '#ffb36b'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,236,200,.95)'; c.beginPath(); c.arc(w * 0.66, h * 0.62, h * 0.12, 0, 7); c.fill();
  let s = it.id.length * 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 70; i++) c.fillRect(r() * w, r() * h * 0.42, 0.9, 0.9);
  [['#3a129a', 0.66, 0.1], ['#220a63', 0.75, 0.075], ['#0d0530', 0.86, 0.05]].forEach(([col, y, a], k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 40; i++) { const x = i / 40; c.lineTo(x * w, h * (y - a * Math.abs(Math.sin(x * (5 + k * 3) + k * 2 + s * 1e-9)) - a * 0.4 * Math.sin(x * 23 + k))); } c.lineTo(w, h); c.fill(); });
  c.save(); const k = (w * 0.26) / 590; c.translate(w * 0.07, h * 0.16); c.scale(k, k); c.fillStyle = '#fff'; [...MARK, ...LETTERS].forEach((d) => c.fill(new Path2D(d))); c.restore();
  text(c, `${it.hz} Hz`, w * 0.07, h * 0.16 + 180 * k + h * 0.08, h * 0.075, '#FFD60A', { weight: 700 });
}
export function buildMonitor(it) {
  const k = new Kit(), a = it.wide ? 21.5 / 9 : 16 / 9, d = it.diag * 25.4, w = (d * a) / Math.hypot(a, 1), h = d / Math.hypot(a, 1), b = tone(it.color), soft = toneSoft(it.color), y = 165 + h / 2, n = it.curved ? 9 : 1, R = 1000;
  for (let i = 0; i < n; i++) { // иілген экран бірнеше тік жолақтан тұрады
    const t = ((i + 0.5) / n - 0.5) * (w / R), s = w / n, p = n > 1 ? [Math.sin(t) * R, y, R - Math.cos(t) * R] : [0, y, 0], r = [0, n > 1 ? -t : 0, 0];
    k.push(p, r); k.box(s + (n > 1 ? 0.6 : 14), h + 14, 9, b, [0, -2, -5.5], [0, 0, 0], n > 1 ? 0 : 3); if (n === 1) k.box(w * 0.7, h * 0.62, 22, soft, [0, -h * 0.06, -20], [0, 0, 0], 9);
    k.mesh(decal(s, h, (c, W, H) => { c.translate(-i * W, 0); wallpaper(c, w, H, it); }, { px: 2.2, glow: 1.15, screen: n === 1 ? 1 : i === 4 ? 1 : 0 }), [0, 1, -0.7]); k.pop();
  }
  if (n > 1) k.box(w * 0.5, h * 0.6, 26, soft, [0, y - 8, -28], [0, 0, 0], 10);
  k.box(48, 34, 60, soft, [0, y - 20, -44], [0, 0, 0], 8); k.box(46, y - 6, 24, b, [0, y / 2, -70], [0, 0, 0], 8);
  if (it.style === 'tripod' || it.style === 'rog') { for (const q of [-0.62, 0.62]) { k.push([0, 6, -70], [0, q, 0]); k.box(24, 11, 210, b, [0, 0, 100], [0, 0, 0], 4); k.pop(); } k.box(26, 11, 90, b, [0, 6, -108], [0, 0, 0], 4); if (it.style === 'rog') k.add(hueBar(new T.BoxGeometry(60, 60, 1), 120), RGB.dim, [0, y + 20, -31.6], [0, PI, 0]); }
  else if (it.style === 'esport') { k.box(250, 10, 200, b, [0, 5, -40], [0, 0, 0], 4); k.ring(52, 4, M.red, [0, 11, -40], [PI / 2, 0, 0]); for (const s of [-1, 1]) k.box(4, h * 0.86, 120, soft, [s * (w / 2 + 11), y, 48], [0, -s * 0.2, 0], 1.5); }
  else k.box(230, 9, 180, b, [0, 4.5, -50], [0, 0, 0], 4);
  if (n === 1) k.mesh(decal(90, 9, (c, W, H) => text(c, it.name.split(' ')[0].toUpperCase(), W / 2, H / 2, 6.5, it.color === 'white' ? '#5b6076' : '#b9becf', { align: 'center', weight: 700, spacing: 0.5 }), { px: 5 }), [0, y - h / 2 - 4.6, -0.8]);
  return k.build();
}

const ROWS = [['`1234567890-=', 13, 2], ['QWERTYUIOP[]', 1.5, 1.5], ['ASDFGHJKL;\'', 1.75, 2.25], ['ZXCVBNM,./', 2.25, 2.75]];
function keys(size) { // [x, жол, ені, әріп]
  const o = [], R = size === 60 ? 15 : size === 75 ? 16 : 18.3; let y = 0;
  if (size !== 60) { [[0, 1, 'Esc'], ...[...'123456789'].map((n, i) => [1.25 + i + Math.floor(i / 4) * 0.25, 1, 'F' + n]), [10.75, 1, 'F10'], [11.75, 1, 'F11'], [12.75, 1, 'F12']].forEach(([x, w, l]) => o.push([x, 0, w, l])); if (size === 80) [15.3, 16.3, 17.3].forEach((x) => o.push([x, 0, 1, ''])); y = 1.18; }
  [...ROWS[0][0]].forEach((l, i) => o.push([i, y, 1, l])); o.push([13, y, 2, '←']);
  for (let r = 1; r < 4; r++) { const [s, a, b] = ROWS[r]; o.push([0, y + r, a, ['Tab', 'Caps', 'Shift'][r - 1]]); [...s].forEach((l, i) => o.push([a + i, y + r, 1, l])); if (size === 75 && r === 3) o.push([a + s.length, y + r, 1.75, 'Shift'], [14, y + r, 1, '↑']); else o.push([a + s.length, y + r, b, ['\\', 'Enter', 'Shift'][r - 1]]); }
  [['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25], ['', 6.25]].reduce((x, [l, w]) => (o.push([x, y + 4, w, l]), x + w), 0);
  if (size === 75) { o.push([10, y + 4, 1, 'Alt'], [11, y + 4, 1, 'Fn'], [12, y + 4, 1, 'Ctrl'], [13, y + 4, 1, '←'], [14, y + 4, 1, '↓'], [15, y + 4, 1, '→']); for (let r = 0; r < 4; r++) o.push([15, y + r, 1, ['Del', 'PgU', 'PgD', 'End'][r]]); }
  else { [10, 11.25, 12.5, 13.75].forEach((x, i) => o.push([x, y + 4, 1.25, ['Alt', 'Fn', 'Menu', 'Ctrl'][i]])); if (size === 80) { for (let r = 0; r < 2; r++) [15.3, 16.3, 17.3].forEach((x) => o.push([x, y + r, 1, ''])); o.push([16.3, y + 3, 1, '↑'], [15.3, y + 4, 1, '←'], [16.3, y + 4, 1, '↓'], [17.3, y + 4, 1, '→']); } }
  return { o, W: R, H: y + 5 };
}
let cap;
export function buildKeyboard(it) {
  const k = new Kit(), { o, W, H } = keys(it.size), U = 19.05, w = W * U + 14, d = H * U + 14, white = it.color === 'white', kc = white ? std(0xc9ccd6, 0.55) : std(0x1d1e24, 0.6), ac = white ? std(0x6d55d8, 0.5) : std(0x5200ff, 0.5);
  if (!cap) { cap = new T.CylinderGeometry(0.42 * Math.SQRT2, 0.485 * Math.SQRT2, 1, 4, 1); cap.rotateY(PI / 4); cap = cap.toNonIndexed(); cap.computeVertexNormals(); }
  k.push([0, 9, 0], [0.085, 0, 0]);
  k.box(w, 18, d, white ? M.white : M.black, [0, 2, 0], [0, 0, 0], 4); if (it.rgb) k.add(hueBar(new T.PlaneGeometry(w - 11, d - 11, 12, 1), w), RGB.mid, [0, 11.3, 0], FLAT);
  const y0 = it.size === 60 ? 0 : 1.18, cv = it.size === 80 ? [[15.12, y0 + 1.95, 3.3, 1.05], [15.12, y0 + 3, 1.1, 0.98], [17.4, y0 + 3, 1.05, 0.98]] : it.size === 75 ? [[13.8, -0.1, 2.3, 1.1], [15.02, y0 + 4.02, 0, 0]] : [];
  for (const [x, y, a, b] of cv) if (a) k.box(a * U, 4, b * U, white ? M.white : M.black, [(x + a / 2 - W / 2) * U, 12.6, (y + b / 2 - H / 2) * U], [0, 0, 0], 1);
  for (const [x, y, u, l] of o) k.add(cap, l === 'Esc' || l === 'Enter' ? ac : kc, [(x + u / 2 - W / 2) * U, 16.5, (y + 0.5 - H / 2) * U], [0, 0, 0], [u * U - (u > 1 ? 1.2 : 0), 10, U]);
  k.mesh(decal(w, d, (c) => { for (const [x, y, u, l] of o) if (l) text(c, l, 7 + (x + u / 2) * U, 7 + (y + 0.5) * U, l.length > 1 ? 3.6 : 6.4, l === 'Esc' || l === 'Enter' ? '#fff' : white ? '#3b3f52' : '#e9ebf4', { align: 'center', weight: 600 }); }, { px: 5, glow: white ? 0 : 0.35 }), [0, 21.6, 0], FLAT);
  k.pop(); return k.build();
}
export function buildMouse(it) {
  const k = new Kit(), b = it.color === 'white' ? std(0xced1da, 0.42) : std(0x1a1b20, 0.5), dk = it.color === 'white' ? M.slotGrey : M.slot, L = 124, W = it.shape === 'ergo' ? 66 : 63, H = 40;
  const top = (x, z) => { const s = 1 - Math.pow(Math.abs(x), 2.6) * 0.75 - Math.pow(Math.abs(z), 3) * 0.7; return Math.max(0, s) * (0.86 + 0.14 * Math.cos((z - 0.25) * 1.9)) + (it.shape === 'ergo' ? -x * 0.13 : 0); };
  const g = new T.SphereGeometry(1, cfg.lite ? 26 : 40, cfg.lite ? 16 : 26), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const q = Math.pow(Math.max(1e-3, 1 - y * y), -0.18); x = Math.max(-1, Math.min(1, x * q)); z = Math.max(-1, Math.min(1, z * q)); const waist = 1 - 0.13 * Math.exp(-Math.pow((z + 0.12) * 2.6, 2)); p.setXYZ(i, ((x * W) / 2) * waist, y < 0 ? 2.5 + y * 2.5 : 2.5 + y * (H * Math.max(0.35, top(x * 0.8, z)) - 2.5), (z * L) / 2); }
  const surf = (z) => { const u = (z * 2) / L, y0 = Math.sqrt(1 - Math.pow(Math.abs(u), 3.125)); return 2.5 + y0 * (H * Math.max(0.35, top(0, u)) - 2.5); };
  g.computeVertexNormals(); k.add(g, b);
  k.box(1.1, 6, 50, dk, [0, H * 0.79, -34], [-0.22, 0, 0]); k.box(9, 11, 27, dk, [0, H * 0.76, -33], [-0.2, 0, 0], 2.5); k.cyl(10.5, 6.6, it.color === 'white' ? M.slot : M.graphite, [0, H * 0.75, -34], 'x', 26);
  for (const z of [-12, 10]) k.box(4, 6, 19, dk, [-W / 2 + 3.6, 20, z], [0, 0, 0.18], 1.6);
  if (it.rgb) k.ring(9.8, 0.9, RGB.bright, [3.4, H * 0.75, -34], [0, PI / 2, 0], 30);
  k.mesh(decal(26, 12, (c, w, h) => text(c, { Logitech: 'G', HyperX: 'HX', ZOWIE: 'ZOWIE', Razer: 'RAZER' }[it.name.split(' ')[0]], w / 2, h / 2, it.name.startsWith('Logitech') ? 10 : 6, it.color === 'white' ? '#6a6f84' : '#9ba1b6', { align: 'center', weight: 800, max: 24 }), { px: 9 }), [0, surf(26) + 0.3, 26], [-PI / 2 + Math.atan((surf(20) - surf(32)) / 12), 0, 0]);
  if (!it.wireless) k.tube([[0, 9, -60], [4, 6, -90], [-20, 4, -150], [30, 3, -230]], 1.6, M.blackSoft, 20, 6);
  return k.build();
}
export function buildHeadset(it) {
  const k = new Kit(), white = it.color === 'white', b = white ? M.white : M.black, ac = it.accent ? std(it.accent, 0.4, 0.5) : M.silver, cy = 118, X = 84;
  k.cyl(56, 7, M.black, [0, 3.5, 0], 'y', 44); k.box(14, 262, 12, M.black, [0, 134, -14], [0, 0, 0], 4); k.box(56, 9, 34, M.black, [0, 268, 0], [0, 0, 0], 4); // тірек
  const arc = (R, r, m, z = 0, n = 34) => k.tube(Array.from({ length: 13 }, (_, i) => { const a = PI * (0.06 + 0.88 * (i / 12)); return [-Math.cos(a) * R, 196 + Math.sin(a) * (R - 2), z]; }), r, m, n, 10);
  if (it.style === 'light') { arc(84, 7, b); arc(76, 4, M.blackSoft, 0); } else { arc(84, 4, ac, -8); arc(84, 4, ac, 8); arc(78, 10, white ? M.whiteSoft : M.blackSoft); }
  for (const s of [-1, 1]) {
    k.push([s * X, cy, 0], [0, 0, s * 0.06]); k.box(7, 92, 20, ac, [s * 4, 42, 0], [0, 0, 0], 3); k.push([0, 0, 0], [0, 0, 0], [1, 1.16, 1]);
    k.cyl(40, 24, b, [s * 8, 0, 0], 'x', 44, 40); k.cyl(33, 6, it.style === 'shark' ? M.graphite : b, [s * 22, 0, 0], 'x', 44, 33); k.ring(34, 2, ac, [s * 21, 0, 0], [0, PI / 2, 0], 44); k.ring(30, 13, white ? M.slotGrey : M.rubber, [-s * 10, 0, 0], [0, PI / 2, 0], 40); k.pop();
    k.mesh(decal(40, 24, (c, w, h) => text(c, { Logitech: 'G', HyperX: 'HX', SteelSeries: 'SS', Razer: 'R' }[it.name.split(' ')[0]], w / 2, h / 2, 17, white ? '#5b6076' : '#d5d8e4', { align: 'center', weight: 800 }), { px: 6 }), [s * 25.4, 0, 0], [0, (s * PI) / 2, 0]); k.pop();
  }
  k.tube([[-X - 6, cy - 26, 26], [-X + 4, cy - 58, 58], [-X + 34, cy - 78, 84]], 2.6, M.blackSoft, 18, 8); k.box(20, 9, 9, M.rubber, [-X + 42, cy - 81, 88], [0, 0.5, 0], 4);
  return k.build();
}
export function buildPad(it) {
  const k = new Kit(), m = it.color === 'violet' ? std(0x3a12b8, 0.9) : std(0x17181d, 0.92);
  k.plate(roundRect(it.w, it.d, 14), it.h, m, [0, 0, 0], FLAT, 0.8, 8);
  if (it.rgb) { const s = roundRect(it.w - 1, it.d - 1, 14), n = roundRect(it.w - 7, it.d - 7, 11, 0, 0, T.Path); s.holes.push(n); k.add(hueBar(new T.ShapeGeometry(s, 8), it.w), RGB.bright, [0, it.h + 0.3, 0], FLAT); }
  k.mesh(decal(130, 26, (c, w, h) => text(c, it.name.split(' ')[0].toUpperCase(), w - 4, h / 2, 17, it.ink, { align: 'right', weight: 800, max: w - 8 }), { px: 3 }), [it.w / 2 - 84, it.h + 0.2, it.d / 2 - 28], FLAT);
  return k.build();
}
