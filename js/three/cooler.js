// Кулерлер. Басы — процессор қақпағының ортасы, z — платадан сыртқа
import { T, Kit, M, RGB, decal, text, roundRect, hole, poly, fan, rotor, addRotor } from './kit.js';
const PI = Math.PI;
const brown = new T.MeshStandardMaterial({ color: 0x5a3526, roughness: 0.6 }), beige = new T.MeshStandardMaterial({ color: 0xcdb898, roughness: 0.6 });
const lcdCanvas = (c, W, H, brand, white) => {
  c.fillStyle = '#06070c'; c.beginPath(); c.roundRect(0, 0, W, H, W * 0.5); c.fill();
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#7a3dff'); g.addColorStop(1, '#23c7ff');
  c.strokeStyle = g; c.lineWidth = W * 0.06; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.41, PI * 0.8, PI * 1.95); c.stroke();
  text(c, '41°', W / 2 + 1, H * 0.5, W * 0.33, '#ffffff', { align: 'center', weight: 700 });
  text(c, 'CPU', W / 2, H * 0.72, W * 0.1, '#aeb4cc', { align: 'center', weight: 600 });
};
export const radLen = (rad) => rad + 37;

// Радиатор: ұзындығы x, ені y, желдеткіштері +z жағында
export function radiator(k, it, p, r) {
  const L = radLen(it.rad), fs = it.rad === 280 ? 140 : 120, n = it.rad / fs, white = it.color === 'white', b = white ? M.white : M.black;
  k.push(p, r);
  const thick = it.style === 'arctic' ? 38 : 27;
  k.box(L, 3, thick, b, [0, fs / 2 - 1.5, 0]); k.box(L, 3, thick, b, [0, -fs / 2 + 1.5, 0]);
  k.box(22, fs, thick, b, [-L / 2 + 11, 0, 0], [0, 0, 0], 2); k.box(16, fs, thick, b, [L / 2 - 8, 0, 0], [0, 0, 0], 2);
  for (let i = 0; i < 13; i++) k.box(L - 38, 1.6, thick - 6, white ? M.silver : M.graphite, [2, -fs / 2 + 8 + (i * (fs - 16)) / 12, 0]);
  k.box(L - 38, fs - 8, thick - 12, white ? M.whiteSoft : M.blackSoft, [2, 0, 0]);
  for (let i = 0; i < n; i++) fan(k, [-L / 2 + 20 + fs / 2 + i * fs, 0, thick / 2 + 13], [0, 0, 0], { size: fs, color: it.color, lit: !!it.rgb, style: it.style === 'lcd' ? 'edge' : 'ring' });
  k.pop();
}

export function buildCooler(it, ctx = {}) {
  const k = new Kit(), white = it.color === 'white', body = white ? M.white : M.black, ink = white ? '#3a3e52' : '#e9ebf4';
  if (it.type === 'box') {
    if (it.style === 'laminar') {
      for (let i = 0; i < 44; i++) k.box(26, 1.5, 24, M.alu, [30 * Math.cos(i / 44 * 2 * PI), 30 * Math.sin(i / 44 * 2 * PI), 16], [0, 0, i / 44 * 2 * PI + 0.35]);
      k.cyl(18, 26, M.copper, [0, 0, 13]);
    } else {
      for (let i = 0; i < 30; i++) k.box(84, 1.3, 26, M.alu, [0, -42 + i * 2.9, 18]);
      k.cyl(20, 10, M.alu, [0, 0, 5]); k.box(88, 88, 3, M.alu, [0, 0, 7], [0, 0, 0], 1);
    }
    const R = it.style === 'laminar' ? 44 : 43, z = it.h - 9;
    const s = new T.Shape(); s.absarc(0, 0, R + 4, 0, PI * 2); s.holes.push(hole(R, 0, 0));
    k.plate(s, 18, M.black, [0, 0, z - 9], [0, 0, 0], 1, 48);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.box(16, 9, 5, M.black, [Math.cos(a) * 54, Math.sin(a) * 54, 9], [0, 0, a], 1.5); k.cyl(4, 14, M.slot, [Math.cos(a) * 58, Math.sin(a) * 58, 8], 'z', 14); }
    if (it.style === 'laminar') k.add(new T.TorusGeometry(R + 2, 1, 6, 60), new T.MeshStandardMaterial({ color: 0x2f7fe0, roughness: 0.4 }), [0, 0, z + 9]);
    addRotor(k, rotor(R * 2.1, { lit: false, n: 9, hub: 0.2 }), [0, 0, z]);
    k.mesh(decal(22, 22, (c, W) => text(c, it.style === 'laminar' ? 'intel' : 'AMD', W / 2, W / 2, 7, '#e6e8f2', { align: 'center', weight: 800 }), { px: 10 }), [0, 0, z + 8.6]);
    return k.build('cooler');
  }
  if (it.type === 'air') {
    const H = it.h, noc = it.style === 'noctua', fs = noc ? 140 : 120, two = it.towers === 2, fw = noc ? 150 : 122, fd = two ? (noc ? 48 : 43) : 50;
    const xs = two ? [-(fd / 2 + 14.5), fd / 2 + 14.5] : [-8], z0 = 44, z1 = H - (noc ? 6 : 9), pipe = noc || white ? M.nickel : it.style === 'se' ? M.copper : M.nickel;
    k.box(42, 42, 9, M.copper, [0, 0, 5], [0, 0, 0], 1); k.box(46, 40, 10, M.alu, [0, 0, 13], [0, 0, 0], 1);
    k.box(16, 92, 3, M.steel, [0, 0, 16], [0, 0, 0], 1); for (const s of [-1, 1]) k.cyl(4, 12, M.steel, [0, s * 40, 13], 'z', 12);
    const np = two ? 6 : 4, spread = fw - 26;
    for (const x of xs) for (let i = 0; i < np; i++) {
      const y = -spread / 2 + (i * spread) / (np - 1), bx = x * 0.25;
      k.tube([[bx, y * 0.3, 9], [bx + (x - bx) * 0.5, y * 0.6, 14], [x + (i % 2 ? 8 : -8), y, 32], [x + (i % 2 ? 8 : -8), y, 60], [x + (i % 2 ? 8 : -8), y, H - 4]], 3, pipe, 26, 10, 0.35);
      k.cyl(3, 3, pipe, [x + (i % 2 ? 8 : -8), y, H - 3], 'z', 12);
    }
    const fin = poly([[-fd / 2 + 5, -fw / 2], [fd / 2 - 5, -fw / 2], [fd / 2, -fw / 2 + 12], [fd / 2 - 4, 0], [fd / 2, fw / 2 - 12], [fd / 2 - 5, fw / 2], [-fd / 2 + 5, fw / 2], [-fd / 2, fw / 2 - 12], [-fd / 2 + 4, 0], [-fd / 2, -fw / 2 + 12]]);
    const fm = noc ? M.alu : white ? M.white : it.style === 'ag' || it.style === 'rt' ? M.blackSoft : M.graphite;
    for (const x of xs) { for (let z = z0; z < z1; z += 2.6) k.plate(fin, 0.6, fm, [x, 0, z]); }
    if (!noc) for (const [i, x] of xs.entries()) {
      k.box(fd, fw - 2, 7, body, [x, 0, H - 6.5], [0, 0, 0], 2);
      k.box(fd - 14, fw - 22, 1, white ? M.whiteSoft : M.blackGloss, [x, 0, H - 2.8], [0, 0, 0], 0.4);
      if (it.style === 'ag') for (let a = 0; a < 5; a++) for (let b2 = 0; b2 < 2; b2++) k.box(9, 9, 0.9, body, [x - 7 + b2 * 14, -40 + a * 20, H - 2.2], [0, 0, 0], 0.4);
      if (it.style === 'rt') k.box(3, fw - 24, 1.2, RGB.mid, [x, 0, H - 2.4]);
      if (it.style !== 'ag') k.mesh(decal(60, 14, (c, W, h) => text(c, it.name.split(' ')[0], W / 2, h / 2, 9, ink, { align: 'center', weight: 800, max: W - 4 }), { px: 8 }), [x + (it.style === 'rt' ? 11 : 0), 0, H - 2], [0, 0, PI / 2]);
    }
    const fz = Math.max(z0 + fs / 2 - 8, H - fs / 2 - (noc ? 6 : 1)), fx = xs[xs.length - 1] + fd / 2 + 13.5;
    const fo = { size: fs, color: it.color === 'white' ? 'white' : 'black', lit: !!it.rgb, style: 'blades' };
    if (noc) {
      const nf = (x) => {
        const s = roundRect(fs, fs, 10); s.holes.push(hole(fs * 0.475, 0, 0)); k.push([x, 0, fz], [0, PI / 2, 0]);
        k.plate(s, 25, beige, [0, 0, -12.5], [0, 0, 0], 0.8, 16); for (let i = 0; i < 4; i++) k.box(fs * 0.94, 3, 3, beige, [0, 0, -10], [0, 0, i * 0.785]);
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(16, 16, 26, brown, [a * (fs / 2 - 8), b * (fs / 2 - 8), 0], [0, 0, 0], 3);
        const r = rotor(fs * 0.95, { lit: false, n: 9, hub: 0.16 }); r.traverse((o) => { if (o.isMesh) o.material = brown; }); addRotor(k, r, [0, 0, 1]); k.pop();
      };
      nf(fx); if (it.fans > 1) nf(0);
    } else { fan(k, [fx, 0, fz], [0, PI / 2, 0], fo); if (it.fans > 1) fan(k, [0, 0, fz], [0, PI / 2, 0], fo); }
    return k.build('cooler');
  }
  // Сұйық салқындату: помпа + радиатор
  const sq = it.style === 'arctic', R = 35, top = sq ? 52 : 54;
  k.box(56, 56, 8, M.copper, [0, 0, 4], [0, 0, 0], 2); k.box(18, 88, 3, M.steel, [0, 0, 7], [0, 0, 0], 1);
  if (sq) { k.plate(roundRect(78, 88, 10), 34, M.black, [0, 0, 10], [0, 0, 0], 3); addRotor(k, rotor(54, { lit: false, n: 9 }), [0, 0, 44]); const s = roundRect(72, 82, 8); s.holes.push(hole(27, 0, 0)); k.plate(s, 5, M.graphite, [0, 0, 44], [0, 0, 0], 1); }
  else {
    k.cyl(R, 34, body, [0, 0, 25], 'z', 56); k.cyl(R - 1, 6, white ? M.silver : M.gun, [0, 0, 44], 'z', 56);
    k.cyl(R, 6, body, [0, 0, 49], 'z', 56);
    k.add(new T.TorusGeometry(R + 0.3, 1.2, 8, 72), RGB.bright, [0, 0, 44]);
    if (it.lcd) k.mesh(decal(R * 1.84, R * 1.84, (c, W, H) => lcdCanvas(c, W, H), { px: 9, glow: 1.35 }), [0, 0, 52.3]);
    else { k.add(new T.CircleGeometry(R - 4, 56), M.blackGloss, [0, 0, 52.2]); k.add(new T.RingGeometry(R - 10, R - 8, 64), RGB.bright, [0, 0, 52.4]); k.mesh(decal(40, 12, (c, W, H) => text(c, it.name.split(' ')[0], W / 2, H / 2, 7, '#eef0f8', { align: 'center', weight: 800 }), { px: 10 }), [0, 0, 52.6]); }
  }
  const rad = ctx.rad || { p: [12, 128, 26], r: [0, 0, 0], end: 1 };
  radiator(k, it, rad.p, rad.r);
  // Түтіктер
  const L = radLen(it.rad), m = new T.Matrix4().compose(new T.Vector3(...rad.p), new T.Quaternion().setFromEuler(new T.Euler(...rad.r)), new T.Vector3(1, 1, 1));
  const tm = white ? M.white : M.rubber, s = rad.end;
  for (const d of [-1, 1]) {
    const a = new T.Vector3(s * (R - 6), d * 12, 24), e = new T.Vector3(s * (L / 2 - 10), d * 17, ctx.rad ? 8 : -20).applyMatrix4(m);
    const e2 = new T.Vector3(s * (L / 2 - 10), d * 17, ctx.rad ? 42 : 4).applyMatrix4(m);
    const mid1 = new T.Vector3(s * (R + 34), d * 12, 32 + d * 2);
    const mid2 = a.clone().lerp(e2, 0.62).add(new T.Vector3(s * 26, 0, 22));
    k.tube([a, mid1, mid2, e2, e].map((v) => v.toArray()), 6, tm, 48, 12, 0.5);
    k.cyl(7, 10, white ? M.silver : M.gun, [s * (R + 2), d * 12, 24], 'x', 16);
  }
  return k.build('cooler');
}
