// Қисық беттер: тінтуір қабығы, құлаққап табақшасы, доға. Бәрі нүктелер торынан құралады
import { T, cfg } from './kit.js';
export const q = (n, min = 6) => (cfg.lite ? Math.max(min, Math.round(n * 0.58)) : n); // телефонда тор сирек
export const V = (x, y, z) => new T.Vector3(x, y, z);

// [[u, мән], …] нүктелерінен тегіс қисық; екі нүкте арасында асып кетпейді
export function curve(P) {
  const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (u) => { let i = 0; while (i < n - 2 && u > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = Math.max(0, Math.min(1, (u - P[i][0]) / h)), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
}
// Тор: f(i, j) → [x, y, z]; flip — бетін екінші жаққа қарату; loop — j бойымен тұйықталады
export function grid(I, J, f, { flip = false, loop = false } = {}) {
  const p = [], ix = [], K = loop ? J : J + 1; for (let i = 0; i <= I; i++) for (let j = 0; j < K; j++) p.push(...f(i, j));
  for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { const a = i * K + j, b = i * K + ((j + 1) % K), c = a + K, d = b + K; flip ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const sgn = Math.sign, pw = (x, e) => sgn(x) * Math.pow(Math.abs(x), e);
// Табақша: x осі бойымен қабатталған сопақ сақиналар. prof: [[x, шетінен ішке қарай мм], …]; бірдей екі нүкте қатар тұрса — өткір қыр
export function pod({ a, b, e = 2, egg = 0, prof, s = 1, n = 48, close = true, rev = false }) {
  const N = q(n, 20), P = close ? [[prof[0][0], 1e3], ...prof, [prof[prof.length - 1][0], 1e3]] : prof;
  return grid(P.length - 1, N, (i, j) => { const t = (j / N) * Math.PI * 2, [x, d] = P[i], c = pw(Math.cos(t), 2 / e), r = pw(Math.sin(t), 2 / e), A = Math.max(0, a - d) * (1 + egg * r), B = Math.max(0, b - d); return [x * s, r * B, c * A]; }, { loop: true, flip: (s < 0) !== rev });
}
// Жолақ: жол бойымен жүретін дөңгелектелген төртбұрыш. at(t) → [x, y], ені z бойымен; w, h — t бойынша өзгере алады
export function sweep({ at, w, h, n = 40, r = 0.35, z = () => 0, plane = 'xy' }) {
  const N = q(n, 12), S = [], C = cfg.lite ? 2 : 3; for (const [sx, sy, o] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= C; i++) { const t = (o + i / C) * (Math.PI / 2); S.push([sx, sy, Math.cos(t), Math.sin(t)]); }
  const g = grid(N + 2, S.length, (i, j) => {
    const cap = i === 0 || i === N + 2, k = Math.max(0, Math.min(1, (i - 1) / N)), [x, y] = at(k), [x2, y2] = at(Math.min(1, k + 1e-3)), [x1, y1] = at(Math.max(0, k - 1e-3)), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
    const W = w(k) / 2, H = h(k) / 2, R = Math.min(W, H) * r * 2 > Math.min(W, H) ? Math.min(W, H) : Math.min(W, H) * r * 2, [sx, sy, c, s] = S[j], f = cap ? 0 : 1, u = (sx * (W - R) + c * R) * f, v = (sy * (H - R) + s * R) * f; return plane === 'xy' ? [x + nx * v, y + ny * v, z(k) + u] : [z(k) + u, y + ny * v, x + nx * v];
  }, { loop: true, flip: plane === 'xy' }); return g;
}
