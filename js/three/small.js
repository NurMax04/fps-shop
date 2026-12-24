// Процессор, аналық плата, жад, SSD, қуат блогы
import { T, Kit, M, RGB, tone, decal, text, roundRect, hole, poly, rotor, addRotor, MESH, meshPanel, canvasTex } from './kit.js';

const PI = Math.PI;
export const SIDE = [PI / 2, PI / 2, 0]; // x→y, y→z, z→x: пішін сызып, платаға тігінен қою

// ── Процессор ──────────────────────────────────────────────────────────
function notched(half, n) { // AM5 қақпағының «сегізаяқ» пішіні
  const pts = [], h = half, d = 3.4;
  const side = (f) => { for (const [a, b] of [[-h, 0], [-8.6, 0], [-8.6, d], [-4, d], [-4, 0], [4, 0], [4, d], [8.6, d], [8.6, 0]]) pts.push(f(a, b)); };
  side((a, b) => [a, -h + b]); side((a, b) => [h - b, a]); side((a, b) => [-a, h - b]); side((a, b) => [-h + b, -a]);
  return poly(pts);
}
export function buildCpu(it) {
  const k = new Kit(), amd = it.brand === 'amd';
  const [w, h] = amd ? [40, 40] : [37.5, 45];
  k.plate(roundRect(w, h, 1), 1.6, M.pcbGreen, [0, 0, 0]);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.box(1.6, 0.9, 0.8, i % 3 ? M.chip : M.gold, amd ? [-14 + i * 3.5, s * 17.6, 1.9] : [s * 17, -16 + i * 4, 1.9], amd ? [0, 0, 0] : [0, 0, PI / 2]);
  let top;
  if (it.socket === 'AM5') { k.plate(notched(17.2), 3, M.nickel, [0, 0, 1.6], [0, 0, 0], 0.5); top = 4.6; }
  else if (it.socket === 'AM4') { k.plate(roundRect(37, 37, 3), 3, M.nickel, [0, 0, 1.6], [0, 0, 0], 0.7); top = 4.6; }
  else {
    k.plate(roundRect(31, 41, 2), 1.5, M.nickel, [0, 0, 1.6], [0, 0, 0], 0.3);
    k.plate(roundRect(27, 36.5, 2), 3.1, M.nickel, [0, 0, 1.6], [0, 0, 0], 0.5); top = 4.7;
  }
  const tw = amd ? 24 : 24, th = amd ? 24 : 32;
  k.mesh(decal(tw, th, (c) => {
    const ink = 'rgba(40,42,50,.86)';
    if (amd) {
      text(c, 'AMD', 12, 5, 4.4, ink, { align: 'center', weight: 800, spacing: 0.2 });
      const w = it.mark.split(' '), a = w.slice(0, 2).join(' '), r = w.slice(2);
      text(c, a.toUpperCase(), 12, 10.6, 3.5, ink, { align: 'center', weight: 700 });
      text(c, r.join(' '), 12, 15.4, 3.9, ink, { align: 'center', weight: 700, max: 22 });
      text(c, it.socket, 12, 20.6, 1.7, 'rgba(40,42,50,.6)', { align: 'center', weight: 500 });
    } else {
      text(c, 'intel', 12, 7, 6.6, ink, { align: 'center', weight: 700 });
      const [a, b] = it.mark.startsWith('Ultra') ? ['CORE ULTRA ' + it.mark.split(' ')[1], it.mark.split(' ')[2]] : ['CORE', it.mark];
      text(c, a, 12, 15, a.length > 6 ? 2.7 : 3.1, ink, { align: 'center', weight: 700, spacing: a.length > 6 ? 0 : 0.3 });
      text(c, b, 12, 20.4, 4, ink, { align: 'center', weight: 700, max: 22 });
      text(c, it.socket, 12, 27.6, 1.8, 'rgba(40,42,50,.6)', { align: 'center', weight: 500 });
    }
  }, { px: 20, rough: 0.35, metal: 0.4 }), [0, 0, top + 0.06]);
  k.add(new T.CircleGeometry(1, 3), M.gold, [-w / 2 + 2.4, -h / 2 + 2.4, 1.75], [0, 0, 0.6]);
  return k.build('cpu');
}

// ── Аналық плата. Басы — жоғарғы сол бұрыш (артқы порттар жағы), z — көрерменге қарай ──
const FORM = { ATX: [244, 305], mATX: [244, 244], ITX: [170, 170] };
export function boardMap(it) {
  const f = it?.form || 'mATX', [w, h] = FORM[f], itx = f === 'ITX';
  const slots = (it?.slots || 4) === 2 ? (itx ? [139, 149] : [166, 176]) : [160, 169.5, 179, 188.5];
  return { w, h, itx, cpu: itx ? [86, -66] : [100, -82], ram: slots, ramY: itx ? -76 : -84, pcie: itx ? [84, -161] : [92, -170], m2: itx ? [84, -134] : [94, -147], atx: itx ? [163, -42] : [237, -86], eps: [24, -8] };
}
export function buildBoard(it) {
  const k = new Kit(), m = boardMap(it), { w, h } = m, white = it.color === 'white';
  const pcb = white ? M.pcbWhite : M.pcbBlack, plastic = white ? M.white : M.slot;
  const sink = { silver: M.silver, white: M.white, black: M.black, graphite: M.graphite }[it.sink] || M.silver;
  const accent = it.accent || (white ? '#8a8fa3' : '#9aa0b4');
  const cheap = ['H610', 'A620', 'A520'].includes(it.chipset), rich = !!it.accent;
  const S = roundRect(w, h, 3, w / 2, -h / 2);
  const hx = m.itx ? [6, 164] : [6, 163, 238], hy = m.itx ? [-6, -164] : h > 250 ? [-6, -163, -299] : [-6, -163, -238];
  hx.forEach((x) => hy.forEach((y) => S.holes.push(hole(1.9, x, y))));
  k.plate(S, 1.6, pcb, [0, 0, 0]);
  hx.forEach((x) => hy.forEach((y) => k.add(new T.RingGeometry(1.9, 3.8, 20), M.gold, [x, y, 1.65])));

  // жолдар мен жазулар
  k.mesh(decal(w, h, (c) => {
    const line = white ? 'rgba(120,126,150,.38)' : 'rgba(120,128,160,.30)';
    let seed = it.id.length * 97; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.lineWidth = 0.32; c.strokeStyle = line;
    const bus = (x, y, n, dx, dy, steps) => {
      for (let i = 0; i < n; i++) {
        let px = x + (dy ? i * 0.95 : 0), py = y + (dx ? i * 0.95 : 0); c.beginPath(); c.moveTo(px, py);
        for (const [a, b] of steps) { px += a; py += b; c.lineTo(px, py); } c.stroke();
      }
    };
    const [cx, cy] = m.cpu;
    bus(cx + 24, -cy - 22, 30, 1, 0, [[16, 0], [6, -6], [10, 0], [6, 6], [30, 0]]);
    bus(cx - 20, -cy + 30, 26, 0, 1, [[0, 20], [-8, 8], [0, 34], [8, 8], [0, h > 200 ? 30 : 5]]);
    bus(cx + 14, -cy + 36, 22, 0, 1, [[0, 28], [30, 30], [0, 40]]);
    for (let i = 0; i < 26; i++) { const x = 8 + rnd() * (w - 60), y = 120 + rnd() * (h - 130), l = 8 + rnd() * 30; bus(x, y, 3 + (rnd() * 6 | 0), 1, 0, [[l, 0], [5, 5], [l * 0.7, 0]]); }
    c.fillStyle = white ? 'rgba(110,116,140,.55)' : 'rgba(190,196,220,.42)';
    for (let i = 0; i < 420; i++) { c.beginPath(); c.arc(rnd() * w, rnd() * h, 0.34, 0, 7); c.fill(); }
    const ink = white ? 'rgba(70,74,96,.75)' : 'rgba(215,220,240,.72)';
    text(c, `${it.maker}`, m.itx ? 60 : 118, m.itx ? 150 : 214, 5.4, ink, { weight: 800 });
    text(c, `${it.chipset}  ${it.mem}`, m.itx ? 60 : 118, (m.itx ? 150 : 214) + 6, 3.6, ink, { weight: 600 });
    if (rich && !m.itx) { c.strokeStyle = accent; c.globalAlpha = 0.6; c.lineWidth = 1.1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(8 + i * 5, h - 8); c.lineTo(54 + i * 5, h - 60); c.stroke(); } }
  }, { px: 6, rough: 0.6 }), [w / 2, -h / 2, 1.7]);

  // Сокет рамасы
  const [cx, cy] = m.cpu, amd = it.socket.startsWith('AM');
  k.push([cx, cy, 1.6]);
  if (it.socket === 'AM4') {
    k.plate(roundRect(46, 46, 2), 3, M.slotGrey, [0, 0, 0]);
    for (const s of [-1, 1]) k.box(62, 9, 9, M.slot, [0, s * 34, 4.5], [0, 0, 0], 1.5);
    k.tube([[25, -22, 3], [25, 20, 3], [27, 24, 4]], 1, M.steel, 10);
  } else {
    const fw = amd ? 54 : 50, fh = amd ? 62 : 66, iw = amd ? 35.6 : 28.4, ih = amd ? 35.6 : 38;
    k.plate(roundRect(fw - 4, fh - 6, 2), 2.4, M.slot, [0, 0, 0]);
    const f = roundRect(fw, fh, 5); f.holes.push(roundRect(iw, ih, 2, 0, 0, T.Path));
    k.plate(f, 1.8, M.steel, [0, 0, 3.4], [0, 0, 0], 0.4);
    for (const x of [-fw / 2 + 5, fw / 2 - 5]) for (const y of [-fh / 2 + 5, fh / 2 - 5]) k.cyl(2.6, 3, M.gun, [x, y, 5.4], 'z', 6);
    k.tube([[fw / 2 + 2, -fh / 2 + 6, 3], [fw / 2 + 2, fh / 2 - 4, 3.4], [fw / 2 + 5, fh / 2, 4.4]], 1.1, M.steel, 10);
  }
  k.pop();

  // Дроссельдер мен конденсаторлар
  for (let i = 0; i < (m.itx ? 6 : 8); i++) { k.box(7.6, 7.6, 6, M.gun, [cx - 41, cy + 36 - i * 9.6, 4.6], [0, 0, 0], 0.8); }
  for (let i = 0; i < (m.itx ? 4 : 6); i++) k.box(7.6, 7.6, 6, M.gun, [cx - 26 + i * 9.6, cy + 42, 4.6], [0, 0, 0], 0.8);
  const cap = (x, y, r = 3.1, hh = 8, mat = M.silver) => k.cyl(r, hh, mat, [x, y, 1.6 + hh / 2], 'z', 16);
  for (let i = 0; i < 6; i++) cap(cx - 33, cy + 32 - i * 8.6);
  for (let i = 0; i < 4; i++) cap(cx + 34 + (i % 2) * 0, cy + 30 - i * 8);

  // Радиаторлар
  const ribs = (x, y, ww, hh, z, n, vert) => {
    k.box(ww, hh, z * 0.5, sink, [x, y, 1.6 + z * 0.25], [0, 0, 0], 1);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; vert ? k.box(ww, hh / n - 1.6, z * 0.5, sink, [x, y + t * hh, 1.6 + z * 0.75], [0, 0, 0], 0.7) : k.box(ww / n - 1.6, hh, z * 0.5, sink, [x + t * ww, y, 1.6 + z * 0.75], [0, 0, 0], 0.7); }
  };
  const vx = cx - 58, vh = m.itx ? 78 : 104;
  if (!cheap) {
    ribs(vx, cy + 8, 20, vh * 0.86, rich ? 34 : 24, rich ? 9 : 7, true);
    if (rich || it.form !== 'mATX' || it.chipset === 'B860') ribs(cx - 4, m.itx ? -10 : -20, m.itx ? 76 : 92, 17, rich ? 30 : 22, rich ? 11 : 9, false);
  }
  if (rich) { // порттар үстіндегі қаптама
    const hh = m.itx ? 104 : 142;
    k.push([0, 0, 0]);
    k.plate(poly([[-2, -10], [24, -10], [30, -18], [30, -hh + 16], [22, -hh], [-2, -hh]]), 40, sink, [0, 0, 1.6], [0, 0, 0], 1.6);
    k.pop();
    k.mesh(decal(hh * 0.66, 14, (c, W, H) => { text(c, it.maker, W / 2, H / 2, 9, white ? '#5b6076' : '#dfe2ee', { align: 'center', weight: 800, spacing: 0.6, max: W - 6 }); }), [14, -hh / 2 - 6, 41.8], [0, 0, PI / 2]);
    k.box(1.6, hh * 0.5, 0.6, new T.MeshStandardMaterial({ color: accent, roughness: 0.4 }), [26, -hh / 2, 41.4]);
  }
  // Артқы порттар
  k.box(16, m.itx ? 96 : 128, 1.5, M.steel, [2, m.itx ? -62 : -80, 2.4]);
  const port = (y, hh, zz, mat, n = 1) => { for (let i = 0; i < n; i++) k.box(15, hh, zz / n - 1, mat, [1, y, 3 + (i + 0.5) * (zz / n)], [0, 0, 0], 0.5); };
  if (!rich) { port(-26, 14, 26, M.steel, 1); port(-46, 14, 32, M.steel, 2); port(-65, 14, 32, M.steel, 2); port(-84, 16, 27, M.steel, 1); port(-103, 14, 32, M.steel, 2); if (!m.itx) port(-130, 24, 14, M.slot, 1); }

  // Жад слоттары
  for (const [i, x] of m.ram.entries()) {
    const alt = i % 2 && !white;
    k.box(6.2, 137, 6.5, alt ? M.graphite : plastic, [x, m.ramY, 4.9], [0, 0, 0], 0.6);
    for (const s of [-1, 1]) k.box(5.6, 7, 13, white ? M.silver : M.slotGrey, [x, m.ramY + s * 71, 8], [0, 0, 0], 1.2);
  }
  // PCIe
  const pcie = (x, y, len, armor) => {
    k.box(len, 7.4, 10.5, armor ? M.steel : plastic, [x, y, 6.8], [0, 0, 0], 0.8);
    k.box(len - 5, 1.8, 0.8, M.slot, [x, y, 12.1]);
    if (len > 60) k.box(7, 9, 8, white ? M.silver : M.slotGrey, [x + len / 2 + 4, y, 5.6], [0, 0, 0], 1.4);
  };
  pcie(m.pcie[0], m.pcie[1], 91, !cheap || rich);
  if (!m.itx) {
    pcie(62, -190, 27); if (h > 250) { pcie(62, -231, 27); pcie(92, -272, 91); } else pcie(92, -231, 91);
  }
  // M.2: үстіңгі слот ашық, SSD сонда тұрады
  const m2slot = (x, y, cover, len = 104) => {
    k.box(6, 21, 4.4, M.slot, [x - 44, y, 3.8], [0, 0, 0], 0.4);
    if (!cover) { k.cyl(2.6, 3.4, M.gold, [x + 41, y, 3.2], 'z', 14); return; }
    k.box(len, 24, 6.5, sink, [x + 2, y, 6.4], [0, 0, 0], 1.4);
    for (let i = 0; i < 6; i++) k.box(1.2, 17, 0.6, M.slot, [x + 22 + i * 4, y, 9.7]);
  };
  m2slot(m.m2[0], m.m2[1], false);
  if (!m.itx && it.m2 > 1) m2slot(h > 250 ? 104 : 150, h > 250 ? -211 : -200, true, h > 250 ? 104 : 74);
  if (h > 250 && it.m2 > 2) m2slot(104, -251, true);
  // Чипсет
  if (!m.itx) {
    const chx = 208, chy = h > 250 ? -226 : -192, cw = rich ? 62 : 46, ch = rich ? 74 : 46;
    k.plate(poly([[-cw / 2, -ch / 2], [cw / 2 - 8, -ch / 2], [cw / 2, -ch / 2 + 8], [cw / 2, ch / 2], [-cw / 2 + 8, ch / 2], [-cw / 2, ch / 2 - 8]]), 11, sink, [chx, chy, 2.4], [0, 0, 0], 1);
    k.mesh(decal(cw - 8, 20, (c, W, H) => {
      const ink = it.sink === 'black' || it.sink === 'graphite' ? '#e6e8f2' : '#3c4052';
      text(c, it.maker, W / 2, 6, 7, ink, { align: 'center', weight: 800, max: W - 2 }); text(c, it.chipset, W / 2, 14, 5, ink, { align: 'center', weight: 600 });
    }), [chx, chy, 13.6]);
    if (rich) k.add(new T.BoxGeometry(cw - 14, 1.6, 0.8), RGB.mid, [chx + 2, chy - 18, 13.5]);
  }
  // Қуат ұялары, батарея, штырьлар
  const [ax, ay] = m.atx;
  k.box(10, 53, 12, plastic, [ax, ay, 7.4], [0, 0, 0], 0.6);
  k.box(19, 11, 12, plastic, [m.eps[0], m.eps[1], 7.4], [0, 0, 0], 0.6); if (!cheap) k.box(19, 11, 12, plastic, [m.eps[0] + 22, m.eps[1], 7.4], [0, 0, 0], 0.6);
  if (!m.itx) {
    k.cyl(10, 3.4, M.nickel, [150, h > 250 ? -232 : -224, 4], 'z', 30);
    for (let i = 0; i < (it.form === 'ATX' ? 4 : 2); i++) k.box(9, 15, 9, plastic, [238, -172 - i * 17, 5.8], [0, 0, 0], 0.6);
    k.box(11, 32, 11, plastic, [238, -138, 7], [0, 0, 0], 0.6);
    for (let i = 0; i < 6; i++) { k.box(23, 5.4, 2, M.slot, [32 + i * 34, -h + 7, 2.8]); for (let j = 0; j < 8; j++) for (const s of [-1, 1]) k.box(0.7, 0.7, 6, M.gold, [22 + i * 34 + j * 2.6, -h + 7 + s * 1.3, 6]); }
    for (let i = 0; i < 6; i++) cap(14 + (i % 3) * 8, -(h > 250 ? 226 : 190) - (i / 3 | 0) * 9, 2.8, 7, M.gold);
    k.box(12, 12, 1.6, M.chip, [24, -(h > 250 ? 252 : 214), 2.6]);
  }
  return k.build('board');
}

// ── Жад. Бір модуль: ұзындығы y, биіктігі z, қалыңдығы x ──────────────
function stick(k, it, x) {
  const L = 133, H = it.h, white = it.color === 'white', body = white ? M.white : M.black, st = it.style;
  k.push([x, 0, 0], SIDE);
  k.box(L, 28, 1.3, white ? M.pcbWhite : M.pcbBlack, [0, 15, 0]);
  k.box(L - 6, 3.2, 1.6, M.gold, [0, 1.8, 0]);
  const top = it.rgb ? H - 6.5 : H;
  const prof = {
    gammix: [[-65, 6], [65, 6], [65, top - 4], [58, top - 4], [54, top], [16, top], [12, top - 3], [-12, top - 3], [-16, top], [-54, top], [-58, top - 4], [-65, top - 4]],
    spectrix: [[-65, 6], [65, 6], [65, top - 2], [20, top - 2], [12, top - 7], [-40, top - 7], [-48, top - 2], [-65, top - 2]],
    blade: [[-65, 6], [65, 6], [65, top - 3], [30, top - 3], [26, top], [-58, top], [-65, top - 6]],
    fury: [[-65, 6], [65, 6], [65, top - 5], [48, top], [10, top], [4, top - 3], [-4, top - 3], [-10, top], [-48, top], [-65, top - 5]],
    trident: [[-65, 6], [65, 6], [65, top], [-65, top]],
  }[st];
  k.plate(poly(prof), 7, body, [0, 0, -3.5], [0, 0, 0], 0.7, 4);
  if (st === 'trident') for (const s of [-1, 1]) { k.box(L - 6, 9, 0.8, M.gun, [0, 17, s * 3.7], [0, 0, 0], 0.3); k.box(62, 9, 1, M.silver, [-30, 27, s * 3.7], [0, 0, 0], 0.3); }
  if (st === 'fury') for (const s of [-1, 1]) for (const d of [-1, 1]) k.plate(poly([[d * 20, 10], [d * 60, 10], [d * 52, top - 8], [d * 30, top - 8]]), 0.8, white ? M.whiteSoft : M.graphite, [0, 0, s > 0 ? 3.4 : -4.2]);
  if (st === 'gammix') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(1.6, 13, 0.6, M.red, [34 + i * 5, 15, s * 3.6], [0, 0, -0.5]);
  if (st === 'blade') for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(34, 1.2, 0.6, white ? M.silver : M.graphite, [40, 10 + i * 3.6, s * 3.6], [0, 0, 0]);
  if (st === 'spectrix') for (const s of [-1, 1]) k.box(70, 1.4, 0.6, M.silver, [12, 12, s * 3.6], [0, 0, 0.22]);
  if (it.rgb) {
    const g0 = new T.RoundedBoxGeometry(L - 6, 6.5, 5.6, 2, 1.4), g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = p.count, hu = new Float32Array(n), gl = new Float32Array(n);
    for (let i = 0; i < n; i++) { hu[i] = p.getX(i) / 150 + 0.5; gl[i] = 0.55 + 0.3 * (p.getY(i) / 3.2); }
    g.setAttribute('aHue', new T.BufferAttribute(hu, 1)); g.setAttribute('aGlow', new T.BufferAttribute(gl, 1));
    k.add(g, RGB.bright, [0, top + 3.2, 0]);
  }
  const brand = it.name.startsWith('Kingston') ? 'FURY' : it.name.startsWith('G.Skill') ? 'G.SKILL' : 'XPG';
  const ink = white ? '#2c2f3c' : '#eceef6';
  for (const s of [1, -1]) k.mesh(decal(48, 12, (c, W, H2) => { text(c, brand, 2, 5, 7.4, ink, { weight: 800 }); text(c, `${it.type} ${it.mhz}`, 2, 10.4, 2.8, ink, { weight: 600 }); }, { px: 10 }), [s > 0 ? -28 : -28, 16, s * 3.95], [0, s > 0 ? 0 : PI, 0]);
  k.pop();
}
export function buildRam(it, xs = [-9.5, 9.5]) {
  const k = new Kit(); xs.forEach((x) => stick(k, it, x)); return k.build('ram');
}
export function ramSlots(board) { const m = boardMap(board); return m.ram.length === 4 ? [m.ram[1], m.ram[3]] : m.ram; }

// ── SSD M.2 2280 ───────────────────────────────────────────────────────
export function buildSsd(it) {
  const k = new Kit(), dark = it.style !== 'nv3';
  const S = roundRect(80, 22, 0.8); S.holes.push(hole(1.8, 40, 0));
  k.plate(S, 0.9, dark ? M.pcbBlack : new T.MeshStandardMaterial({ color: 0x1b3a6b, roughness: 0.5 }), [0, 0, 0]);
  k.box(4, 19, 1.1, M.gold, [-38.6, 0, 0.45]);
  k.box(13, 13, 1.3, M.chip, [-24, 0, 1.5], [0, 0, 0], 0.2); k.box(13, 18, 1.4, M.chip, [2, 0, 1.5], [0, 0, 0], 0.2); k.box(13, 18, 1.4, M.chip, [20, 0, 1.5], [0, 0, 0], 0.2);
  for (let i = 0; i < 6; i++) k.box(1.6, 0.9, 0.8, M.gold, [-34 + (i % 2) * 3, -7 + i * 2.6, 1.3]);
  const [bg, ink, brand] = { nv3: ['#f0f1f5', '#1d2030', 'Kingston'], kc: ['#17181d', '#f0f1f5', 'Kingston'], evo: ['#16171c', '#f0f1f5', 'SAMSUNG'], pro: ['#0d0e12', '#f0f1f5', 'SAMSUNG'] }[it.style];
  k.mesh(decal(64, 19, (c, W, H) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(0, 0, W, H, 0.8); c.fill();
    if (it.style === 'nv3') { c.fillStyle = '#c8102e'; c.fillRect(0, 0, 3, H); }
    if (it.style === 'evo' || it.style === 'pro') { c.fillStyle = it.style === 'evo' ? '#ff6a13' : '#e02b2b'; c.fillRect(W - 7, 0, 3.6, H); }
    text(c, brand, 6, 5, 4.6, ink, { weight: 800 });
    text(c, it.name.replace(/^\S+ /, ''), 6, 10.6, 4, ink, { weight: 600, max: 42 });
    text(c, `PCIe ${it.gen}.0 x4  ${it.read} MB/s`, 6, 15.2, 2.3, ink, { weight: 500 });
  }, { px: 14 }), [2, 0, 2.3]);
  return k.build('ssd');
}

// ── Қуат блогы. Ортасы — басы; артқы беті −x, желдеткіші −y жақта ─────
export function buildPsu(it) {
  const k = new Kit(), L = it.len, white = it.color === 'white', b = white ? M.white : M.black;
  k.box(L, 86, 150, b, [0, 0, 0], [0, 0, 0], 2.4);
  // артқы тор, розетка
  k.push([-L / 2 - 0.4, 0, 0], [0, -PI / 2, 0]);
  k.box(146, 82, 0.8, white ? M.whiteSoft : M.graphite, [0, 0, 0]);
  k.add(meshPanel(92, 74, 5), white ? MESH.black : MESH.white, [-24, 0, 0.6]);
  k.box(30, 24, 4, M.slot, [50, 16, 1.6], [0, 0, 0], 1.6); for (const x of [-6, 0, 6]) k.box(2, 5, 1.5, M.steel, [50 + x, 16, 4]);
  k.box(14, 21, 4, M.slot, [50, -18, 1.6], [0, 0, 0], 1.2); k.box(10, 17, 3, M.red, [50, -18, 3], [0.16, 0, 0], 1);
  k.pop();
  // желдеткіш
  k.push([0, -43.2, 0], [PI / 2, 0, 0]);
  const R = Math.min(66, L / 2 - 4);
  k.add(new T.CircleGeometry(R, 48), M.slot, [0, 0, 0.1]);
  for (let i = 1; i < 7; i++) k.add(new T.TorusGeometry((R * i) / 6.2, 0.8, 5, 48), white ? M.silver : M.steel, [0, 0, 5]);
  for (let i = 0; i < 4; i++) k.box(R * 2, 1.6, 1.6, white ? M.silver : M.steel, [0, 0, 4.4], [0, 0, (i * PI) / 4]);
  k.cyl(13, 1.4, b, [0, 0, 6]);
  addRotor(k, rotor(R * 2, { lit: false, color: 'black', n: 11 }), [0, 0, 1.4]);
  k.pop();
  // кабель шығатын жақ
  if (it.modular) { k.push([L / 2, 0, 0], [0, PI / 2, 0]); for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) k.box(i === 0 && r === 0 ? 26 : 19, 11, 5, M.slot, [-54 + i * 27, 18 - r * 26, 1], [0, 0, 0], 0.8); k.pop(); }
  else k.tube([[L / 2, 10, 40], [L / 2 + 16, 6, 36], [L / 2 + 26, -14, 20]], 9, M.blackSoft, 14, 10);
  const ink = white ? '#23263a' : '#f1f2f8', [brand, model] = it.name.startsWith('Lian Li') ? ['LIAN LI', it.name.slice(8)] : it.name.startsWith('ASUS ROG') ? ['ROG', it.name.slice(9)] : [it.name.split(' ')[0].toUpperCase(), it.name.split(' ').slice(1).join(' ').replace('GamerStorm ', '')];
  const cc = { '80+': '#c9ccd6', Bronze: '#c98a55', Gold: '#e0b84a', Platinum: '#cfd6e6' }[it.cert];
  const lab = (c, W, H) => {
    text(c, brand, 6, 18, 13, ink, { weight: 800, max: 62 });
    text(c, model, 6, 34, 9, ink, { weight: 600, max: 54 });
    text(c, String(it.w), W - 6, 30, 28, ink, { weight: 800, align: 'right', max: W - 70 }); text(c, 'W', W - 6, 52, 9, ink, { weight: 700, align: 'right' });
    c.fillStyle = cc; c.beginPath(); c.roundRect(6, 46, 58, 13, 2.4); c.fill(); text(c, it.cert === '80+' ? '80 PLUS' : '80 PLUS ' + it.cert, 35, 52.8, 7.2, '#15161c', { weight: 700, align: 'center', max: 54 });
  };
  const LW = Math.min(L - 10, 146), LF = Math.min(LW, 106);
  k.mesh(decal(LF, 68, lab, { px: 5 }), [-L / 2 + 5 + LF / 2, 0, 75.2]);
  k.mesh(decal(LW, 68, lab, { px: 5 }), [0, 0, -75.2], [0, PI, 0]);
  if (it.oled) k.mesh(decal(46, 22, (c, W, H) => { c.fillStyle = '#05060a'; c.fillRect(0, 0, W, H); text(c, '412 W', W / 2, H / 2, 12, '#cfe6ff', { align: 'center' }); }, { px: 8, glow: 1.6 }), [-10, -28, 75.6]);
  return k.build('psu');
}
