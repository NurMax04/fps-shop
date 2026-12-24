// Құлаққаптар. Кісі бетімен +z жаққа қарап тұрғандай: микрофон сол құлақта, яғни +x жақта. y — үстелден биіктік, мм
import { T, Kit, M, decal, text, std, cfg } from './kit.js';
import { pod, sweep, grid, q } from './form.js';
import { LOGO } from './mouse.js';
const PI = Math.PI, C = std(0x15161a, 0.5), SOFT = std(0x1b1c21, 0.86), WHT = std(0xc3c6d0, 0.42), WSOFT = std(0xb9bcc7, 0.62), RED = std(0xb91824, 0.32, 0.65), LILAC = std(0x6478b8, 0.9), CUSH = std(0x101115, 0.9);
// Доғаның пішіні: Rx, Ry — жартылай ось; y0 — ұштарының биіктігі
const arch = (Rx, Ry, y0, e = 2.2) => (t) => { const a = PI * (1 - t), c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * Rx, y0 + Math.pow(Math.max(0, s), 2 / e) * Ry]; };
const part = (at, a, b) => (t) => at(a + (b - a) * t);
const G2 = LOGO.g, HX = LOGO.hx;

export function buildHeadset(it) {
  const k = new Kit(), KIND = { g435, cloud2, cloud3w: cloud3, nova7: nova, blackshark: shark, gprox2: gpro }[it.id] || cloud3;
  // Тірек
  k.cyl(52, 7, M.black, [0, 3.5, -4], 'y', 44); const top = it.id === 'nova7' ? 242 : 252; k.box(13, top - 8, 11, M.black, [0, top / 2, -4], [0, 0, 0], 4); k.box(48, 8, 30, M.black, [0, top - 4, -4], [0, 0, 0], 4);
  KIND(k, it); return k.build();
}
// Екі құлаққа бірдей: f(s) — s = −1 оң құлақ, +1 сол құлақ. Орталығы (±X, y), төменгі жағы ішке қисайған
const ears = (k, X, y, tilt, f, yaw = 0) => { for (const s of [-1, 1]) { k.push([s * X, y, 0], [0, -s * yaw, s * tilt]); f(s); k.pop(); } };
// Жастықша: ортасы ойық, ішінде тор
const cushion = (k, s, a, b, e, t, w, mat, inner = CUSH, x0 = 0) => { k.add(pod({ a, b, e, s, close: false, rev: true, prof: [[x0, 1.5], [x0 - t * 0.35, -1.2], [x0 - t * 0.7, -0.6], [x0 - t * 0.93, 3], [x0 - t, w * 0.45], [x0 - t * 0.93, w * 0.82], [x0 - t * 0.6, w], [x0 - t * 0.2, w]] }), mat); k.add(pod({ a: a - w, b: b - w, e, s: -s, prof: [[-(x0 - t * 0.25), 0], [-(x0 - t * 0.25), 1]] }), inner); };
// Таңба: табақша бетіндегі сызықтар (жергілікті: z — көлденең, y — биік)
const badge = (k, s, list, x, sc, mat, turn = 0) => { for (const [pts, w] of list) k.add(grid(pts.length - 1, 1, (i, j) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = (j - 0.5) * w, p = pts[i][0] - ((b[1] - a[1]) / l) * d, r = pts[i][1] + ((b[0] - a[0]) / l) * d, c = Math.cos(turn), n = Math.sin(turn); return [s * x, -(p * n + r * c) * sc, -s * (p * c - r * n) * sc]; }, { flip: true }), mat); };
// Микрофон: сол құлақтан алдыға иілген сым, ұшында көбік
const mic = (k, p, end, r, mat, foam, size = [8, 11], ctrl) => { const m = ctrl || [(p[0] * 2 + end[0]) / 3 + 6, Math.min(p[1], end[1]) - 2, p[2] + (end[2] - p[2]) * 0.62]; k.tube([p, m, end], r, mat, 26, 8); const g = new T.SphereGeometry(1, q(20, 12), q(14, 8)); k.add(g, foam, end, [0, 0.9, 0.15], [size[1], size[0], size[0]]); };
// Құлақты айналдыра ұстап тұрған айыр: жазықтығы z–y, R — радиусы, a0…a1 — бұрышы
const fork = (k, s, x, Ra, Rb, a0, a1, w, h, mat, n = 40) => k.add(sweep({ plane: 'zy', at: (t) => { const a = a0 + (a1 - a0) * t; return [Math.cos(a) * Ra, Math.sin(a) * Rb]; }, w: () => w, h: () => h, z: () => s * x, n }), mat);

function gpro(k) { // Logitech G PRO X 2: ақ былғары доға, болат тіреуіш, ақ айыр, ортасында қырланған металл табақша
  const A = arch(74, 74, 186, 2.15);
  k.add(sweep({ at: part(A, 0.05, 0.95), w: () => 40, h: () => 13, n: 46, r: 0.46 }), WSOFT); k.add(sweep({ at: part(arch(77, 77.5, 186, 2.15), 0.04, 0.96), w: () => 37, h: () => 5, n: 46, r: 0.4 }), WHT);
  for (const s of [-1, 1]) { k.box(11, 24, 38, WHT, [s * 75, 197, 0], [0, 0, s * 0.03], 4); k.cyl(4.4, 32, M.silver, [s * 78.5, 176, 0], 'y', 18); k.box(12, 9, 16, WHT, [s * 80, 160, 0], [0, 0, 0], 3); }
  ears(k, 74, 112, 0.09, (s) => {
    k.add(pod({ a: 40, b: 44, s, prof: [[-6, 4], [-4, 1], [4, 0], [10, 2], [15, 7], [17.5, 12], [18.5, 15], [18.5, 15], [17.2, 15.5], [17.2, 16]] }), WHT); k.add(pod({ a: 24.6, b: 28.6, s, prof: [[17.2, 0], [18.4, 0.6], [18.4, 0.6], [18.8, 14]] }), std(0xa9adb8, 0.4, 0.75)); k.ring(24.8, 0.7, M.steel, [s * 18.3, 0, 0], [0, PI / 2, 0], 44);
    badge(k, s, G2, 19.4, 1.25, std(0x121318, 0.4)); cushion(k, s, 42, 46, 2.1, 22, 17, WSOFT, CUSH, -5);
    fork(k, s, 5, 48, 47, -0.12, PI + 0.12, 6.5, 5.2, WHT); for (const z of [-1, 1]) { k.cyl(5.4, 10, WHT, [s * 4, -4, z * 45], 'z', 18); k.cyl(3.4, 2, M.silver, [s * 4, -4, z * 51], 'z', 14); }
  }, 0.1);
  mic(k, [73, 74, 24], [22, 40, 74], 2.3, C, CUSH, [7.5, 11]);
}
function cloud2(k) { // HyperX Cloud II: қызыл тігісті қара былғары, қызыл алюминий айыр, қызыл HX белгісі
  const A = arch(73, 76, 184, 2.3); k.add(sweep({ at: part(A, 0.05, 0.95), w: () => 38, h: () => 14, n: 46, r: 0.46 }), SOFT);
  for (const z of [-1, 1]) k.add(sweep({ at: part(arch(80.6, 83.6, 184, 2.3), 0.055, 0.945), w: () => 1.1, h: () => 1.1, n: 46, r: 0.5, z: () => z * 14 }), RED); // тігіс
  for (const s of [-1, 1]) { k.box(14, 27, 41, C, [s * 75, 196, 0], [0, 0, s * 0.03], 4); k.box(5, 18, 13, RED, [s * 77, 175, 0], [0, 0, 0], 1.5); }
  ears(k, 74, 113, 0.08, (s) => {
    k.add(pod({ a: 38, b: 45, e: 2.15, s, prof: [[-6, 2], [-2, 0], [6, 0], [10, 1.5], [10, 1.5], [12, 5], [15.5, 9], [17.5, 15], [18.4, 24]] }), std(0x131418, 0.3)); fork(k, s, 9, 45, 50, 0.02, PI - 0.02, 8, 4.4, RED); for (const z of [-1, 1]) { k.box(9, 14, 8, C, [s * 7, -4, z * 41.5], [0, 0, 0], 2.5); k.cyl(3, 1.6, RED, [s * 12, -4, z * 41.5], 'x', 12); }
    badge(k, s, HX, 18.9, 1.75, std(0xc41d28, 0.4, 0.2)); cushion(k, s, 40, 47, 2.15, 22, 17, SOFT, CUSH, -5);
  }, 0.1);
  mic(k, [76, 72, 26], [26, 48, 78], 2.4, C, CUSH, [10, 12]); k.tube([[76, 68, 4], [80, 46, 2], [84, 20, -10], [70, 3, -44], [96, 3, -84]], 2, M.blackSoft, 30, 7);
}
function cloud3(k) { // HyperX Cloud III Wireless: түгел қара, болат айыр, сопақ бөренелі табақша
  const A = arch(73, 76, 184, 2.2); k.add(sweep({ at: part(A, 0.05, 0.95), w: () => 38, h: () => 13, n: 46, r: 0.46 }), SOFT); k.add(sweep({ at: part(arch(77, 80, 184, 2.2), 0.05, 0.95), w: () => 34, h: () => 5, n: 46, r: 0.4 }), C);
  for (const s of [-1, 1]) { k.box(11, 30, 36, C, [s * 75, 195, 0], [0, 0, s * 0.03], 4); k.box(4, 22, 15, M.gun, [s * 78, 173, 0], [0, 0, 0], 1.2); k.tube([[s * 72, 184, -9], [s * 66, 168, -14], [s * 70, 154, -10]], 1.3, C, 14, 6); }
  ears(k, 74, 113, 0.09, (s) => {
    k.add(pod({ a: 40, b: 47, e: 2.25, s, prof: [[-6, 3], [-2, 0], [7, 0], [7, 2.2], [9, 2.6], [9, 2.6], [13, 6], [16.5, 11], [18.4, 18], [19, 27]] }), std(0x17181c, 0.4)); fork(k, s, 6, 46.5, 53, 0.05, PI - 0.05, 9, 3.6, M.gun);
    for (const z of [-1, 1]) k.box(10, 15, 6, C, [s * 5, -3, z * 43.5], [0, 0, 0], 2.4); badge(k, s, HX, 19.5, 1.65, std(0x3d404b, 0.25, 0.6)); cushion(k, s, 42, 49, 2.2, 23, 17, SOFT, CUSH, -5);
  }, 0.12);
  mic(k, [75, 70, 27], [20, 50, 80], 2.2, C, CUSH, [6.5, 11]);
}
function nova(k) { // SteelSeries Arctis Nova 7: жалтыр болат доға, астында созылмалы таспа, дөңгелек табақша, дауыс дөңгелегі
  const A = arch(77, 82, 176, 2.1); k.add(sweep({ at: part(A, 0.03, 0.97), w: (t) => 26 + 9 * Math.sin(PI * t), h: () => 5, n: 48, r: 0.45 }), std(0x1c1d22, 0.24, 0.55)); k.add(sweep({ at: part(arch(70, 66, 178, 2), 0.06, 0.94), w: () => 30, h: () => 2.4, n: 40, r: 0.5 }), std(0x202127, 0.95));
  for (const s of [-1, 1]) { k.box(9, 34, 27, std(0x1c1d22, 0.24, 0.55), [s * 76.5, 172, 0], [0, 0, s * 0.02], 4); k.cyl(5, 1.6, M.graphite, [s * 71.5, 176, 0], 'x', 18); k.box(7, 26, 12, C, [s * 77.5, 150, 0], [0, 0, 0], 3); }
  ears(k, 73, 108, 0.1, (s) => {
    k.add(pod({ a: 41, b: 42, s, prof: [[-6, 3], [-3, 0.6], [8, 0], [12, 2], [14.5, 6], [14.5, 6], [14.5, 9]] }), std(0x18191e, 0.42)); k.add(pod({ a: 33.5, b: 34.5, s, prof: [[13.5, 0], [17, 0.5], [18.2, 2.2], [18.2, 2.2], [18.6, 20]] }), std(0x25272e, 0.34, 0.35)); k.ring(34, 0.8, M.gun, [s * 15.5, 0, 0], [0, PI / 2, 0], 48);
    const SS = std(0x7e8494, 0.3, 0.7); k.ring(7.6, 1.15, SS, [s * 18.9, 0, 0], [0, PI / 2, 0], 30); k.ring(2.9, 1.1, SS, [s * 18.9, -0.6, 0], [0, PI / 2, 0], 18); badge(k, s, [[[[-9.6, -4.6], [-6.4, -2.6]], 2.2], [[[4.6, -6.4], [7.4, -9]], 2.2], [[[2.6, 0.6], [7.6, 0.6]], 1.6]], 19.2, 1, SS);
    k.cyl(8.5, 5, M.rubber, [s * 5, -8, -40], 'x', 20); cushion(k, s, 42, 43, 2, 22, 16, std(0x1a1b20, 0.97), CUSH, -5);
  }, 0.12);
  k.tube([[72, 76, 28], [66, 62, 48], [46, 54, 64]], 1.8, C, 18, 7); k.box(15, 9, 6, C, [41, 53, 66], [0, 0.75, 0.2], 3);
}
function shark(k) { // Razer BlackShark V2 Pro: авиатор пішіні, екі жағындағы тік сырғытпалар мен жіңішке сым
  const A = arch(72, 74, 188, 2.2); k.add(sweep({ at: part(A, 0.05, 0.95), w: () => 38, h: () => 14, n: 46, r: 0.48 }), std(0x17181d, 0.92)); k.add(sweep({ at: part(arch(77, 79, 188, 2.2), 0.05, 0.95), w: () => 34, h: () => 5, n: 46, r: 0.4 }), SOFT);
  for (const s of [-1, 1]) k.box(12, 24, 38, C, [s * 74, 199, 0], [0, 0, s * 0.03], 4);
  ears(k, 74, 114, 0.09, (s) => {
    k.add(pod({ a: 36, b: 47, e: 2.3, s, prof: [[-6, 3], [-2, 0], [6, 0], [12, 3], [16.5, 8], [18.5, 14], [19.2, 24]] }), std(0x15161a, 0.36));
    for (const z of [-1, 1]) { k.cyl(2.9, 50, C, [s * 6, 2, z * 41], 'y', 14); k.cyl(4.3, 12, M.gun, [s * 6, -7, z * 40], 'y', 14); k.tube([[s * 6, 26, z * 41], [s * 5, 42, z * 41], [s * 3, 58, z * 25], [s * 1, 74, z * 13]], 1.5, M.steel, 20, 7); k.box(8, 8, 8, C, [s * 6, -7, z * 36.5], [0, 0, 0], 2); }
    badge(k, s, LOGO.razer, 19.8, 1.5, std(0x34373f, 0.22, 0.5)); cushion(k, s, 38, 49, 2.3, 22, 16, std(0x191a1f, 0.95), CUSH, -5); if (s > 0) k.cyl(7, 7, M.graphite, [12, -36, 14], 'x', 20);
  }, 0.12);
  mic(k, [76, 72, 24], [18, 34, 72], 1.7, M.graphite, CUSH, [11, 13]);
}
function g435(k) { // Logitech G435: ақ бүтін құйылған қырлы табақша, көгілдір-күлгін мата доға мен жастықша, микрофоны ішінде
  const A = arch(69, 76, 182, 2.1); k.add(sweep({ at: part(A, 0.07, 0.93), w: () => 37, h: () => 8, n: 46, r: 0.5 }), LILAC);
  for (const s of [-1, 1]) { k.box(5, 11, 40, WHT, [s * 71.5, 194, 0], [0, 0, s * 0.12], 2.4); for (const z of [-1, 1]) k.add(sweep({ plane: 'xy', at: (t) => [s * (72 + 6.5 * Math.sin(t * 1.5)), 196 - 50 * t], w: (t) => 8 + 3 * t, h: () => 6, z: (t) => z * (16.5 + 9 * t), n: 14, r: 0.45 }), WHT);
    k.tube(Array.from({ length: cfg.lite ? 15 : 25 }, (_, i, n = cfg.lite ? 14 : 24) => [s * (73 + Math.cos(i * 1.57) * 2.6), 186 - (i / n) * 24, Math.sin(i * 1.57) * 2.6]), 0.8, LILAC, 60, 5); }
  ears(k, 74, 110, 0.13, (s) => {
    k.add(pod({ a: 35, b: 47, e: 2.7, egg: -0.07, s, prof: [[-4, 2], [-1, 0], [5, 0], [5, 0], [12, 5.5], [15, 9.5], [15, 9.5], [16.6, 13], [17.2, 22]] }), WHT); badge(k, s, G2, 17.9, 1.05, std(0xaeb1bd, 0.3, 0.1)); cushion(k, s, 36, 48, 2.6, 24, 16, LILAC, std(0xaeb2be, 0.6), -3);
    if (s > 0) for (const [y, h] of [[8, 9], [-8, 13]]) k.box(3.5, h, 5, LILAC, [s * 2, y, 34.6], [0, 0, 0], 1.6); else k.box(3, 11, 3, M.slot, [s * 2, -18, 33], [0, 0, 0], 1);
  }, 0.12);
}
