// Бөлшек атауынан дайын пакеттер. Worker ішінде де, негізгі ағында да жұмыс істейді.
import { byId } from '../data.js';
import { parts } from '../rules.js';
import { layout, ramSlots, SOLO_BOARD } from './layout.js';
import { buildCpu, buildBoard, buildRam, buildSsd, buildPsu } from './small.js';
import { buildGpu } from './gpu.js';
import { buildCooler } from './cooler.js';
import { buildCase, buildCables } from './case.js';
import { buildMonitor, buildKeyboard, buildPad } from './peri.js';
import { buildMouse } from './mouse.js';
import { buildHeadset } from './headset.js';
import { Kit, T, M } from './kit.js';
import { MARK, LETTERS, points, W as LW, H as LH } from '../logo.js';
// Қабырғадағы неон жазу: логотип контуры бойымен түтік, мм
export function buildSign() {
  const k = new Kit(), K = 560 / LW, tube = (q) => { for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 0.02) continue; const g = new T.CylinderGeometry(3.6, 3.6, d + 3, 7, 1, true); k.add(g, M.white, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2]); } };
  const at = ([x, y]) => [(x - LW / 2) * K, (LH / 2 - y) * K]; [...MARK, ...LETTERS].forEach((d) => { const q = points(d, 7).map(at); tube([...q, q[0]]); });
  const L = { S: [[[34, 0], [0, 0], [0, 17], [34, 17], [34, 34], [0, 34]]], H: [[[0, 0], [0, 34]], [[34, 0], [34, 34]], [[0, 17], [34, 17]]], O: [[[0, 0], [34, 0], [34, 34], [0, 34], [0, 0]]], P: [[[0, 34], [0, 0], [34, 0], [34, 18], [0, 18]]] };
  [...'SHOP'].forEach((c, i) => L[c].forEach((q) => tube(q.map(([x, y]) => at([230 + i * 84 + x, 176 + y])))));
  return k.build('sign');
}
export const layoutOf = (p) => layout(p.case || byId.m100a, p.board, p.cooler, p.psu, p.gpu);
export async function buildPart(cat, ids, solo = false) {
  if (cat === 'sign') return [await buildSign()];
  const p = parts(ids), it = p[cat], L = solo && cat === 'case' ? layout(it, byId[SOLO_BOARD(it)], null, null, null) : layoutOf(p);
  const r = await {
    cpu: () => buildCpu(it), board: () => buildBoard(it), ssd: () => buildSsd(it), psu: () => buildPsu(it), gpu: () => buildGpu(it), ram: () => (solo ? buildRam(it) : buildRam(it, ramSlots(p.board))),
    cooler: () => buildCooler(it, L.rad && !solo ? { rad: L.rad.local } : solo ? {} : { ram: p.ram?.h }), case: () => buildCase(it, L), cables: () => buildCables(p.case || byId.m100a, L, p),
    monitor: () => buildMonitor(it), keyboard: () => buildKeyboard(it), mouse: () => buildMouse(it), headset: () => buildHeadset(it), pad: () => buildPad(it),
  }[cat]();
  return Array.isArray(r) ? r : [r];
}
