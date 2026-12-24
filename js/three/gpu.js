// Видеокарта. Басы: артқы кронштейн жағындағы слот нүктесі. x — ұзындығы, z — платадан биіктігі, −y — желдеткіш жағы
import { T, Kit, M, RGB, decal, text, roundRect, hole, poly, rotor, addRotor } from './kit.js';
const PI = Math.PI;
const mats = {
  red: M.red, stripe: new T.MeshStandardMaterial({ color: 0x5b5f6c, roughness: 0.35, metalness: 0.7 }),
  shroud: new T.MeshStandardMaterial({ color: 0x1d1e24, roughness: 0.55, metalness: 0.15 }),
  matte: new T.MeshStandardMaterial({ color: 0x15161a, roughness: 0.75, metalness: 0.1 }),
  ice: new T.MeshStandardMaterial({ color: 0xc9cdd8, roughness: 0.4, metalness: 0.05 }),
};
const chamfer = (L, H, a, b = a, c = a, d = a) => [[a, 0], [L - b, 0], [L, b], [L, H - c], [L - c, H], [d, H], [0, H - d], [0, a]];

export function buildGpu(it) {
  const k = new Kit(), L = it.len, H = it.h, W = it.t, white = it.color === 'white', n = it.fans, st = it.style;
  const body = white ? mats.ice : st === 'arc' ? mats.matte : mats.shroud, back = white ? M.white : M.black;
  const ink = white ? '#2a2d3d' : '#f0f1f7', vendor = { nvidia: 'GEFORCE RTX', amd: 'RADEON', intel: 'ARC' }[it.vendor];
  k.push([0, 0, 0], [PI / 2, 0, 0]); // карта жазықтығында: x — ұзындығы, y — биіктігі, z — желдеткішке қарай

  // Плата, контактілер, радиатор пластиналары
  const pl = Math.min(L - 8, L > 280 ? 215 : 185);
  k.plate(roundRect(pl, H - 26, 2, 6 + pl / 2, 9 + (H - 26) / 2), 1.6, M.pcbBlack, [0, 0, 2]);
  k.box(88, 9, 1.7, M.gold, [92, 3, 2.8]);
  if (st !== 'fe') {
    for (let i = 0, c = Math.floor((L - 26) / 3.4); i < c; i++) k.box(0.8, H - 18, W - 15, M.alu, [14 + i * 3.4, 6 + H / 2, 4 + (W - 15) / 2]);
    for (let i = 0; i < 4; i++) k.cyl(3, L - 40, M.nickel, [L / 2 + 4, 24 + i * (H - 40) / 3, W - 19], 'x', 12);
  }
  // Артқы пластина: ауа өтетін терезесі бар
  const bp = roundRect(L - 4, H - 6, st === 'fe' ? 9 : 4, L / 2, 3 + H / 2);
  if (L > 220 && st !== 'fe') for (let i = 0; i < 5; i++) { const x = L - 54 + i * 9; bp.holes.push(poly([[x, 26], [x + 5, 26], [x + 5, H - 16], [x, H - 16]].reverse(), T.Path)); }
  k.plate(bp, 1.8, st === 'fe' ? M.graphite : back, [0, 0, 0], [0, 0, 0], 0.4);
  k.mesh(decal(L * 0.62, 34, (c, w) => {
    if (st === 'arc') text(c, 'intel ARC', 4, 17, 17, ink, { weight: 700 });
    else { text(c, vendor, 4, 10, 8, ink, { weight: 600, spacing: 0.5 }); text(c, it.chip.replace(/^(RTX|RX) /, ''), 4, 24, 16, ink, { weight: 800 }); }
  }, { px: 5 }), [L * 0.36, H * 0.52, -0.15], [PI, 0, 0]);

  // Қаптама
  const zt = W - 11, holes = [];
  const usable = L - 14, R = Math.min(H * 0.445, usable / n / 2 - 3.4);
  const xs = Array.from({ length: n }, (_, i) => 7 + usable * ((i + 0.5) / n));
  if (st === 'fe') {
    const f = roundRect(L, H, 12, L / 2, H / 2); xs.forEach((x) => f.holes.push(hole(R, x, H / 2)));
    k.plate(f, 5, M.gun, [0, 0, W - 5], [0, 0, 0], 1.2, 48);
    const rim = roundRect(L, H, 12, L / 2, H / 2); rim.holes.push(roundRect(L - 7, H - 7, 9, L / 2, H / 2, T.Path));
    k.plate(rim, W - 2, M.silver, [0, 0, 1], [0, 0, 0], 1, 12);
    for (const s of [-1, 1]) k.box(Math.hypot(82, H) - 6, 9, 3, M.silver, [L / 2, H / 2, W + 0.2], [0, 0, s * Math.atan2(H - 10, 74)], 1.2); // X белгісі
    for (let i = 0; i < 46; i++) { const x = 8 + i * (L - 16) / 45; if (Math.abs(x - L / 2) > 34) k.box(0.9, H - 14, W - 12, M.blackSoft, [x, H / 2, W / 2 - 1], [0, 0, x < L / 2 ? 0.05 : -0.05]); }
    k.box(70, H - 12, W - 8, M.graphite, [L / 2, H / 2, W / 2 - 1], [0, 0, 0], 2);
  } else {
    const pts = { infinity: chamfer(L, H, 14, 26, 14, 6), palit: chamfer(L, H, 8, 18, 30, 8), dual: chamfer(L, H, 10, 10, 22, 10), ventus: chamfer(L, H, 6, 14, 20, 6), wind: chamfer(L, H, 6, 6, 6, 6), eagle: chamfer(L, H, 12, 30, 16, 6), pulse: chamfer(L, H, 6, 20, 6, 6), gamingpro: chamfer(L, H, 20, 14, 34, 6), astral: chamfer(L, H, 8, 40, 18, 8) }[st];
    const S = pts ? poly(pts) : roundRect(L, H, 9, L / 2, H / 2); xs.forEach((x) => S.holes.push(hole(R + 0.8, x, H / 2)));
    k.plate(S, 11, body, [0, 0, zt], [0, 0, 0], 1.4, 44);
    // бүйір қабырғалар: корпус терезесінен көрінетін жақ
    k.box(L - 30, 2.4, W - 12, body, [L / 2 - 4, H - 2.2, W / 2 - 2], [0, 0, 0], 0.8);
    k.box(L * 0.4, 2.4, W * 0.4, body, [L * 0.74, 9, W - 16], [0, 0, 0], 0.8);
    xs.forEach((x) => k.add(new T.TorusGeometry(R + 1.4, 1.3, 6, 56), st === 'pulse' ? mats.red : white ? M.silver : mats.stripe, [x, H / 2, W - 0.3]));
    const tri = (p, m, z = W - 0.4) => k.plate(poly(p), 1.5, m, [0, 0, z], [0, 0, 0], 0.4);
    const mid = n === 2 ? [L / 2] : [xs[0] + (xs[1] - xs[0]) / 2, xs[1] + (xs[2] - xs[1]) / 2];
    for (const x of mid) for (const s of [0, 1]) {
      const y0 = s ? H - 4 : 4, d = s ? -1 : 1, m = { infinity: mats.stripe, palit: mats.stripe, dual: M.silver, ventus: mats.stripe, wind: mats.stripe, eagle: M.silver, pulse: mats.red, gamingpro: M.silver, astral: M.silver }[st];
      if (!m) continue;
      if (st === 'dual') for (let i = 0; i < 3; i++) tri([[x - 14 + i * 9, y0], [x - 10 + i * 9, y0], [x - 4 + i * 5, y0 + d * 15], [x - 8 + i * 5, y0 + d * 15]], m);
      else if (st === 'pulse') tri([[x - 2, y0], [x + 2, y0], [x + 2, y0 + d * 20], [x - 2, y0 + d * 20]], m);
      else tri([[x - 20, y0], [x + 20, y0], [x + 5, y0 + d * 19], [x - 5, y0 + d * 19]], m);
    }
    if (st === 'arc') k.box(1.4, H - 12, 1, M.steel, [L / 2, H / 2, W + 0.2]);
    if (st === 'gamingpro' || st === 'astral') tri([[L - 34, 6], [L - 8, 6], [L - 8, H - 40], [L - 14, H - 40]], M.silver);
  }
  const col = white ? 'white' : 'black';
  xs.forEach((x) => addRotor(k, rotor(R * 2.06, { lit: false, color: col, n: st === 'fe' ? 7 : 11, hub: st === 'fe' ? 0.2 : 0.17, ringed: st !== 'pulse' }), [x, H / 2, W - (st === 'fe' ? 5 : 7)]));
  xs.forEach((x) => k.mesh(decal(R * 0.5, R * 0.5, (c, w) => { const s = { infinity: 'palit', palit: 'palit', gamingpro: 'palit', dual: 'ASUS', astral: 'ROG', ventus: 'msi', wind: 'GIGABYTE', eagle: 'EAGLE', pulse: 'PULSE', arc: 'intel', fe: '' }[st]; if (s) text(c, s, w / 2, w / 2, w * 0.3, ink, { align: 'center', weight: 800, max: w * 0.86 }); }, { px: 8 }), [x, H / 2, W + 1.2]));

  // Жиектегі жазу мен жарық (+z жаққа қарайды)
  const edge = [-PI / 2, 0, 0], ey = st === 'fe' ? H + 0.1 : H - 0.9;
  k.mesh(decal(Math.min(130, L * 0.5), 13, (c, w, h) => text(c, st === 'arc' ? 'intel ARC' : it.vendor === 'amd' ? it.chip.replace('RX', 'RADEON RX') : vendor, 2, h / 2, 10, white ? '#3a3e52' : '#ffffff', { weight: 700, spacing: 0.4, max: w - 4 }), white ? { px: 8 } : { px: 8, glow: 1.25 }), [L * 0.3, ey, W * 0.45], edge);
  if (it.rgb) {
    const g = new T.BoxGeometry(L * 0.4, 1.2, 5).toNonIndexed(), p = g.attributes.position, hu = new Float32Array(p.count); for (let i = 0; i < p.count; i++) hu[i] = p.getX(i) / L; g.setAttribute('aHue', new T.BufferAttribute(hu, 1));
    k.add(g, RGB.bright, [L * 0.74, H - 0.6, W * 0.45]);
  }
  // Қуат ұясы
  const px = it.len > 280 ? 178 : 150;
  if (it.plug === '16') k.box(22, 12, 9, M.slot, [px, H - 6, 6.5], [0, 0, 0], 0.6);
  else if (it.plug !== 'none') for (let i = 0; i < (it.plug === '2x8' ? 2 : 1); i++) k.box(19, 12, 10, M.slot, [px + i * 22, H - 6, 6.5], [0, 0, 0], 0.6);
  // Кронштейн мен порттар
  const bw = Math.max(38, Math.ceil(W / 20) * 20 - 2);
  const B = roundRect(bw, 116, 1.5, bw / 2 - 5, 52); for (const [i, v] of [18, 40, 62, 84].entries()) B.holes.push(roundRect(i === 3 ? 7 : 7.5, 16, 0.8, 7, v, T.Path));
  k.plate(B, 1.2, M.steel, [-1.4, 0, 0], [0, -PI / 2, 0]);
  k.pop();
  return k.build('gpu');
}
export const gpuPlugX = (it) => (it.len > 280 ? 178 : 150);
