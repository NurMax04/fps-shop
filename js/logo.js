// FPS логотипі: @fps_shopp аватарынан қайта сызылған контур. Түпнұсқа вектор келсе, осы жерде ауыстырыңыз.
// Координаттар 0..590 × 0..182, y төмен қарай
export const MARK = [
  'M0 13H62L75 0H121V61H61V89H0Z',
  'M61 89H121V165H60L47 179H0V118H61Z',
];
export const LETTERS = [
  'M167 41H290V61H202V80H268V98H202V138H167Z', // F
  'M309 41H411Q438 42 438 69.500Q438 97 411 98H344V138H309V79H411V61H309Z', // P
  'M482 41H576V61H482V79H552Q581 80 581 108.500Q581 137 552 138H457V118H550V98H482Q452 97 452 69.500Q452 42 482 41Z', // S
];
export const W = 590, H = 180;
export const svg = (fill = 'currentColor', cls = 'logo') =>
  `<svg class="${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="FPS SHOP" fill="${fill}">${[...MARK, ...LETTERS].map((d) => `<path d="${d}"/>`).join('')}</svg>`;
// Контурды нүктелер тізіміне айналдыру (неон түтігі үшін)
export function points(d, step = 6) {
  const p = [], t = d.match(/[MHVLQZ]|-?[\d.]+/g); let x = 0, y = 0, i = 0;
  const push = () => p.push([x, y]);
  while (i < t.length) {
    const c = t[i++];
    if (c === 'M' || c === 'L') { x = +t[i++]; y = +t[i++]; push(); }
    else if (c === 'H') { x = +t[i++]; push(); }
    else if (c === 'V') { y = +t[i++]; push(); }
    else if (c === 'Q') { const [a, b, e, f] = [+t[i++], +t[i++], +t[i++], +t[i++]], x0 = x, y0 = y; for (let k = 1; k <= step; k++) { const u = k / step; x = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * a + u * u * e; y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * b + u * u * f; push(); } }
  }
  return p;
}
