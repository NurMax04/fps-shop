// Әр бөлшектің корпус ішіндегі орны. Геометрия салынбайды, тек есеп.
import { radSpots } from '../rules.js';
const PI = Math.PI;
const FORM = { ATX: [244, 305], mATX: [244, 244], ITX: [170, 170] };
export function boardMap(it) {
  const f = it?.form || 'mATX', [w, h] = FORM[f], itx = f === 'ITX';
  const slots = (it?.slots || 4) === 2 ? (itx ? [139, 149] : [166, 176]) : [160, 169.5, 179, 188.5];
  return { w, h, itx, cpu: itx ? [86, -66] : [100, -82], ram: slots, ramY: itx ? -76 : -84, pcie: itx ? [84, -161] : [92, -170], m2: itx ? [84, -134] : [94, -147], atx: itx ? [163, -42] : [237, -86], eps: [24, -8] };
}
export function ramSlots(board) { const m = boardMap(board); return m.ram.length === 4 ? [m.ram[1], m.ram[3]] : m.ram; }
export const radLen = (rad) => rad + 37;

export function layout(c, board, cooler, psu, gpu) {
  const m = boardMap(board), dual = c.style === 'aquarium' && !c.single, cube = c.style === 'cube';
  const x0 = -c.D / 2, x1 = c.D / 2, base = 18, shroud = !dual && !cube;
  const floor = shroud ? base + 100 : dual ? base + 26 : base + 6;
  const tray = -c.W / 2 + (dual ? 95 : cube ? 11 : 24), glass = c.W / 2;
  const bx = x0 + 10, by = cube ? c.H - 14 : Math.min(c.H - 38, Math.max(floor + 6 + m.h, c.H - 62)), bz = tray + 8;
  const bezel = { mesh: 26, wood: 34, aquarium: 4, cube: 14 }[c.style];
  const L = { m, dual, cube, x0, x1, base, floor, shroud, tray, glass, bezel, bx, by, bz, in1: x1 - bezel };
  const at = (x, y, z = 0) => [bx + x, by + y, bz + z];
  L.board = at(0, 0); L.cpu = at(m.cpu[0], m.cpu[1], 4); L.cooler = at(m.cpu[0], m.cpu[1], 8.6);
  L.ram = at(0, m.ramY, 4); L.gpu = at(-8, m.pcie[1] + 1, 5); L.ssd = at(m.m2[0] - 1, m.m2[1], 5);
  const pl = psu?.len || 140;
  L.psu = dual ? { p: [x0 + 10 + pl / 2, base + 80, -c.W / 2 + 48], r: [PI / 2, 0, 0] }
    : cube ? { p: [x1 - 7 - 43, c.H - 9 - pl / 2, bz + 78], r: [0, 0, -PI / 2] }
      : { p: [x0 + 8 + pl / 2, base + 47, tray + 76], r: [0, 0, 0] };
  // Сұйық салқындату радиаторы
  if (cooler?.type === 'aio') {
    const s = radSpots(c, cooler.rad), spot = s.includes('top') ? 'top' : s.includes('front') ? 'front' : s[0], len = radLen(cooler.rad);
    const fs = cooler.rad === 280 ? 140 : 120, zc = Math.max(glass - fs / 2 - 8, bz + 40);
    if (spot === 'front') L.rad = { spot, p: [x1 - bezel - 42, Math.min(floor + 8 + len / 2, c.H - 10 - len / 2), 4], r: [PI / 2, PI / 2, 0], end: 1 };
    else if (spot === 'side') L.rad = { spot, p: [x1 - 16 - 60, floor + 4 + len / 2, tray - 30], r: [0, 0, PI / 2], end: 1 };
    else L.rad = { spot: spot || 'top', p: [Math.min(6, x1 - len / 2 - (c.fans.front ? bezel + 28 : 8)), c.H - 26, zc], r: [PI / 2, 0, 0], end: 1 };
    L.rad.local = { p: L.rad.p.map((v, i) => v - L.cooler[i]), r: L.rad.r, end: L.rad.end };
  }
  return L;
}

export const SOLO_BOARD = (c) => (c.boards.includes('ATX') ? 'msi-b850-plus' : 'asrock-b850m-pro-a');
// Периферияның үстелдегі орны (сахна өлшемі, 1 = 100 мм): [x, y, z, бұрылу]
export function desk(p) {
  const h = (p.pad?.h || 0) / 100, xl = (p.pad?.w || 0) > 600, t = 0.012;
  return { monitor: [-6.7, 0, -1.35, 0.16], keyboard: [xl ? -7.7 : -8.3, xl ? h : 0, 1.45, 0.05], mouse: [-4.45, h, 1.5, -0.08], pad: [xl ? -7.35 : -5.05, t, 1.35, 0], headset: [-10.6, 0, -0.5, 0.42] };
}
