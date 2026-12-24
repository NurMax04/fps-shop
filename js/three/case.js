// Корпус және барлық бөлшектің корпус ішіндегі орны
import { T, Kit, M, RGB, MESH, meshPanel, decal, text, roundRect, hole, poly, fan, ribbon, tone, toneSoft } from './kit.js';
import { boardMap } from './small.js';
import { radLen } from './cooler.js';
import { radSpots } from '../rules.js';
const PI = Math.PI;

export function layout(c, board, cooler, psu, gpu) {
  const m = boardMap(board), dual = c.style === 'aquarium' && !c.single, cube = c.style === 'cube';
  const x0 = -c.D / 2, x1 = c.D / 2, base = 18, shroud = !dual && !cube;
  const floor = shroud ? base + 100 : dual ? base + 26 : base + 6;
  const tray = -c.W / 2 + (dual ? 95 : cube ? 13 : 24), glass = c.W / 2;
  const bx = x0 + 10, by = cube ? c.H - 14 : Math.min(c.H - 38, Math.max(floor + 6 + m.h, c.H - 62)), bz = tray + 8;
  const bezel = { mesh: 26, wood: 34, aquarium: 4, cube: 14 }[c.style];
  const L = { m, dual, cube, x0, x1, base, floor, shroud, tray, glass, bezel, bx, by, bz, in1: x1 - bezel };
  const at = (x, y, z = 0) => [bx + x, by + y, bz + z];
  L.board = at(0, 0); L.cpu = at(m.cpu[0], m.cpu[1], 4); L.cooler = at(m.cpu[0], m.cpu[1], 8.6);
  L.ram = at(0, m.ramY, 4); L.gpu = at(-8, m.pcie[1] + 1, 5); L.ssd = at(m.m2[0] - 1, m.m2[1], 5);
  const pl = psu?.len || 140;
  L.psu = dual ? { p: [x0 + 10 + pl / 2, base + 80, -c.W / 2 + 48], r: [PI / 2, 0, 0] }
    : cube ? { p: [x1 - 14 - 44, c.H - 16 - pl / 2, tray + 78], r: [0, 0, -PI / 2] }
      : { p: [x0 + 8 + pl / 2, base + 47, tray + 76], r: [0, 0, 0] };
  // Сұйық салқындату радиаторы
  if (cooler?.type === 'aio') {
    const s = radSpots(c, cooler.rad), spot = s.includes('top') ? 'top' : s.includes('front') ? 'front' : s[0], len = radLen(cooler.rad);
    const fs = cooler.rad === 280 ? 140 : 120, zc = Math.max(glass - fs / 2 - 8, bz + 40);
    if (spot === 'front') L.rad = { spot, p: [x1 - bezel - 42, floor + 8 + len / 2, 4], r: [PI / 2, PI / 2, 0], end: 1 };
    else if (spot === 'side') L.rad = { spot, p: [x1 - 16 - 60, floor + 4 + len / 2, tray - 30], r: [0, 0, PI / 2], end: 1 };
    else L.rad = { spot: spot || 'top', p: [Math.min(6, x1 - len / 2 - 8), c.H - 26, zc], r: [PI / 2, 0, 0], end: 1 };
    L.rad.local = { p: L.rad.p.map((v, i) => v - L.cooler[i]), r: L.rad.r, end: L.rad.end };
  }
  return L;
}

export function buildCase(c, L) {
  const white = c.color === 'white', b = tone(c.color), soft = toneSoft(c.color), net = white ? MESH.white : MESH.black;
  const k = new Kit(), g = new Kit(), sh = new Kit(), { x0, x1, base, tray, glass, m } = L, W = c.W, D = c.D, H = c.H, bezel = L.bezel;
  const Hi = H - base, yc = base + Hi / 2;
  // Табан мен аяқтар
  k.box(D, 4, W, b, [0, base + 2, 0], [0, 0, 0], 1);
  for (const x of [x0 + 34, x1 - 34]) for (const z of [-W / 2 + 26, W / 2 - 26]) { k.box(c.style === 'aquarium' ? 54 : 44, 16, 26, b, [x, base - 8, z], [0, 0, 0], 3); k.box(38, 3, 22, M.rubber, [x, 1.5, z]); }
  // Төбе: рама + тор
  const topFrame = roundRect(D, W, 6); topFrame.holes.push(roundRect(D - (c.style === 'cube' ? 60 : 44), W - 40, 6, 0, 0, T.Path));
  k.plate(topFrame, 4, b, [0, H - 4, 0], [-PI / 2, 0, 0], 0.8);
  k.add(meshPanel(D - 42, W - 38, 4.6), net, [0, H - 2.4, 0], [-PI / 2, 0, 0]);
  // Артқы қабырға
  const back = roundRect(W, Hi, 2, 0, yc);
  const rz = (z) => z, by = L.by; // артқы панель жазықтығында: x = z осі
  back.holes.push(roundRect(46, 156, 1, rz(L.bz + 24), by - 83, T.Path));
  const fr = { y: by - 66, z: Math.min(glass - 64, L.bz + 112) };
  if (c.fans.rear) back.holes.push(hole(56, rz(fr.z), fr.y));
  const slots = m.itx ? 2 : m.h > 250 ? 7 : 4, sy = by - 166, sh0 = Math.min(slots * 20.3, sy - L.floor - 2);
  back.holes.push(roundRect(104, sh0, 1, rz(L.bz + 62), sy - sh0 / 2, T.Path));
  k.plate(back, 2, b, [x0, 0, 0], [0, -PI / 2, 0]);
  for (let i = 2; i < slots; i++) if (sy - i * 20.3 - 10 > L.floor) k.box(1.4, 17, 104, b, [x0 + 1, sy - i * 20.3 - 6, L.bz + 62]);
  if (c.fans.rear) k.add(meshPanel(116, 116, 5), net, [x0 + 0.6, fr.y, fr.z], [0, PI / 2, 0]);
  // Оң жақ (болат) панель мен аналық плата қабырғасы
  k.box(D - 4, Hi - 6, 2, b, [0, yc, -W / 2 + 1], [0, 0, 0], 0.6);
  const tr = roundRect(D - bezel - 4, Hi - 8, 2, -bezel / 2, yc), gx = L.bx + m.w + 14;
  const gm = [];
  if (gx + 10 < x1 - bezel) for (const y of [by - 88, by - m.pcie[1] * -1 - 22]) if (y > L.floor + 24) { tr.holes.push(roundRect(15, 50, 7, gx, y, T.Path)); gm.push([gx, y]); }
  const side = c.fans.side || 0, fs = 120;
  const sideX = x1 - bezel - 12 - fs / 2, sideY = (i) => L.floor + 10 + fs / 2 + i * (fs + 1);
  if (side && L.dual) { tr.holes.length = 0; tr.holes.push(roundRect(fs + 4, side * (fs + 1) + 4, 4, sideX, L.floor + 10 + (side * (fs + 1)) / 2, T.Path)); }
  k.plate(tr, 2, soft, [0, 0, tray - 2]);
  gm.forEach(([x, y]) => { if (!(side && L.dual)) k.box(13, 47, 1.5, M.rubber, [x, y, tray - 0.6], [0, 0, 0], 0.7); });
  // Желдеткіштер
  const fo = { color: c.color, lit: !!c.rgb, style: { infinity: 'edge', edge: 'edge', blades: 'blades', plain: 'blades' }[c.fanStyle] };
  const rad = L.rad?.spot;
  if (side && rad !== 'side') for (let i = 0; i < side; i++) fan(k, [sideX, sideY(i), L.dual ? tray - 8 : tray + 14], [0, 0, 0], fo);
  if (c.fans.rear) fan(k, [x0 + 15, fr.y, fr.z], [0, PI / 2, 0], fo);
  if (c.fans.top && rad !== 'top') for (let i = 0; i < c.fans.top; i++) fan(k, [-26 + i * 122 - (c.fans.top - 1) * 32, H - 18, glass - 68], [PI / 2, 0, 0], fo);
  if (c.fans.bottom) for (let i = 0; i < c.fans.bottom; i++) fan(k, [x0 + 28 + 60 + i * 121, base + 17, glass - 70], [-PI / 2, 0, 0], fo);
  const nf = c.fans.front || 0;
  if (nf && rad !== 'front') { const s = nf === 2 ? 140 : 120, y0 = nf === 2 ? L.floor + 2 - 30 : base + 12; for (let i = 0; i < nf; i++) fan(k, [x1 - bezel - 13, y0 + s / 2 + i * (s + 2), 0], [0, PI / 2, 0], { ...fo, size: s }); }

  // Алдыңғы жақ
  if (c.style === 'mesh') {
    const f = roundRect(W, Hi + 6, 9, 0, yc); f.holes.push(roundRect(W - 14, Hi - 12, 6, 0, yc + 3, T.Path));
    k.plate(f, bezel, b, [x1 - bezel, 0, 0], [0, PI / 2, 0], 1.6);
    k.add(meshPanel(W - 12, Hi - 10, 3.6), net, [x1 - 5, yc + 3, 0], [0, PI / 2, 0]);
    k.box(3, 7, 40, white ? M.silver : M.graphite, [x1 - 1.2, base + 5, 0], [0, 0, 0], 1);
    k.mesh(decal(60, 10, (x, w, h) => text(x, c.name.split(' ')[0].toUpperCase(), w / 2, h / 2, 7, white ? '#6c7088' : '#aeb3c6', { align: 'center', weight: 700, spacing: 0.6 }), { px: 8 }), [x1 + 0.4, base + 14, 0], [0, PI / 2, 0]);
  } else if (c.style === 'wood') {
    const f = roundRect(W, Hi + 4, 5, 0, yc); f.holes.push(roundRect(W - 26, Hi - 24, 3, 0, yc, T.Path));
    k.plate(f, bezel, b, [x1 - bezel, 0, 0], [0, PI / 2, 0], 1.4);
    const n = 15, w = (W - 26) / n;
    for (let i = 0; i < n; i++) k.box(11, Hi - 24, w * 0.6, M.walnut, [x1 - 7, yc, -(W - 26) / 2 + (i + 0.5) * w], [0, 0, 0], 1.2);
    k.add(meshPanel(W - 24, Hi - 20, 4), net, [x1 - 18, yc, 0], [0, PI / 2, 0]);
    k.box(8, 4, W - 26, M.gold, [x1 - 5, H - 14, 0], [0, 0, 0], 0.8);
  } else if (c.style === 'cube') {
    const f = roundRect(W, Hi + 2, 7, 0, yc); f.holes.push(roundRect(W - 30, Hi - 40, 4, 0, yc - 4, T.Path));
    k.plate(f, bezel, b, [x1 - bezel, 0, 0], [0, PI / 2, 0], 1.6);
    k.add(meshPanel(W - 28, Hi - 38, 4), net, [x1 - 6, yc - 4, 0], [0, PI / 2, 0]);
    k.box(6, 6, W - 30, M.walnut, [x1 - 2, H - 14, 0], [0, 0, 0], 1);
  } else { // аквариум: алды мен сол жағы шыны
    k.box(6, 26, W, b, [x1 - 3, base + 11, 0], [0, 0, 0], 1.4); k.box(6, 9, W, b, [x1 - 3, H - 5, 0], [0, 0, 0], 1.4);
    k.box(8, Hi, tray + W / 2 + 2, b, [x1 - 4, yc, (tray - W / 2) / 2], [0, 0, 0], 1.4);
    k.box(D - 6, 24, 5, b, [0, base + 11, glass - 2.5], [0, 0, 0], 1.2); k.box(D - 6, 8, 5, b, [0, H - 5, glass - 2.5], [0, 0, 0], 1.2);
    g.box(3.6, Hi - 32, glass - tray - 6, M.glass, [x1 - 3, yc + 5, (glass + tray) / 2]);
    k.mesh(decal(70, 12, (x, w, h) => text(x, { huntkey: 'HUNTKEY', cougar: 'COUGAR', lian: 'LIAN LI' }[c.name.split(' ')[0].toLowerCase()] || '', w / 2, h / 2, 7.5, white ? '#6c7088' : '#aeb3c6', { align: 'center', weight: 700, spacing: 0.8 }), { px: 8 }), [x1 + 0.2, base + 12, (glass + tray) / 2], [0, PI / 2, 0]);
  }
  // Шеткі тіректер
  k.box(12, Hi, 12, b, [x0 + 6, yc, glass - 7], [0, 0, 0], 1.6);
  if (c.style !== 'aquarium') { k.box(10, Hi, 10, b, [x1 - bezel - 4, yc, glass - 6], [0, 0, 0], 1.4); }
  // Бүйір шыны
  const aq = c.style === 'aquarium', gw = aq ? D - 8 : D - bezel - 2, gh = aq ? Hi - 32 : Hi - 8, gy = aq ? yc + 5 : yc, gxm = aq ? 0 : -bezel / 2;
  g.box(gw, gh, 3.6, M.glass, [gxm, gy, glass - 1]);
  if (!aq) { const r = roundRect(gw, gh, 2, 0, 0); r.holes.push(roundRect(gw - 16, gh - 16, 3, 0, 0, T.Path)); g.plate(r, 0.6, white ? M.whiteSoft : M.blackGloss, [gxm, gy, glass - 3.6]); }

  // Қуат блогының қаптамасы
  if (L.shroud) {
    const w = D - bezel - 8, z = glass - 9, d = z - tray;
    const t = roundRect(w, d, 2); for (let i = 0; i < 9; i++) t.holes.push(roundRect(5, d - 50, 2.4, -w / 2 + 40 + i * 13, 0, T.Path));
    sh.plate(t, 2.4, soft, [-bezel / 2, L.floor - 2.4, (z + tray) / 2], [-PI / 2, 0, 0]);
    const s = roundRect(w, L.floor - base - 6, 2, 0, 0); s.holes.push(roundRect(122, 66, 5, x0 + 78 + bezel / 2, -4, T.Path));
    sh.plate(s, 2, soft, [-bezel / 2, (L.floor + base) / 2, z - 2]);
    sh.mesh(decal(110, 22, (x, ww, h) => text(x, c.name.split(' ').slice(1, 3).join(' '), ww - 4, h / 2, 12, white ? 'rgba(80,84,108,.75)' : 'rgba(210,214,230,.55)', { align: 'right', weight: 700, max: ww - 8 }), { px: 6 }), [x1 - bezel - 78, base + 34, z + 0.3]);
  }
  // Қосу батырмасы мен USB
  const px = x1 - (aq ? 34 : bezel + 26), pz = aq ? -W / 2 + 26 : glass - 16;
  k.cyl(7, 3, M.graphite, [px, H + 0.6, pz], 'y', 28); k.add(new T.TorusGeometry(7.6, 0.8, 6, 36), RGB.mid, [px, H + 1.4, pz], [PI / 2, 0, 0]);
  for (let i = 0; i < 2; i++) k.box(13, 1.6, 5.4, i ? M.slot : new T.MeshStandardMaterial({ color: 0x2a62d8, roughness: 0.5 }), [px - 26 - i * 20, H + 0.4, pz]);

  const out = new T.Group(); out.name = 'case';
  const shell = k.build('shell'), gl = g.build('glass'), sr = sh.build('shroud');
  out.add(shell, gl, sr); out.userData = { rotors: shell.userData.rotors, glass: gl, shroud: sr, shell };
  return out;
}

// Кабельдер: 24-pin, процессор қуаты, видеокарта қуаты
export function buildCables(c, L, { board, gpu, psu }) {
  const k = new Kit(), mat = (psu?.color || c.color) === 'white' || c.color === 'white' ? M.white : M.blackSoft, { m, bx, by, bz, tray } = L;
  const gx = Math.min(bx + m.w + 15, L.in1 - 12), yA = by + m.atx[1];
  ribbon(k, [[bx + m.atx[0], yA, bz + 13], [bx + m.atx[0] + 3, yA, bz + 30], [gx - 1, yA - 1, bz + 24], [gx, yA - 2, tray - 4]], 12, 4.3, [0, 1, 0], mat);
  ribbon(k, [[bx + m.eps[0], by + m.eps[1], bz + 13], [bx + m.eps[0], by + 2, bz + 24], [bx + m.eps[0], by + 14, bz + 12], [bx + m.eps[0], by + 16, tray - 3]], 4, 4.2, [1, 0, 0], mat);
  if (gpu && gpu.plug !== 'none') {
    const px = L.gpu[0] + (gpu.len > 280 ? 178 : 150), y = L.gpu[1] - 6.5, z = L.gpu[2] + gpu.h, two = gpu.plug === '2x8' ? 2 : 1, n = gpu.plug === '16' ? 8 : 4 * two, gy = by - 24 + m.pcie[1];
    const ex = Math.max(gx, px + 30);
    ribbon(k, [[px + (two - 1) * 11, y, z - 2], [px + 4 + (two - 1) * 11, y - 4, z + 16], [px + 34, y - 30, z + 4], [Math.min(ex, L.in1 - 20), gy - 26, L.bz + 48], [Math.min(ex, L.in1 - 20), gy - 30, tray - 4]], n, 3.6, [0.75, 0.66, 0], mat, 1.6);
  }
  return k.build('cables');
}
