// Үйлесімділік ережелері. Браузерге тәуелсіз, test/rules.test.mjs арқылы тексеріледі.
// check(build) → [{ code, level: 'ok'|'warn'|'err', cats, p }]; мәтіндері i18n.js ішінде, chk_<code>_<level>.
import { byId, ALL, BUILDS } from './data.js';

export const parts = (ids) => {
  const o = {};
  for (const c of ALL) o[c] = ids?.[c] ? byId[ids[c]] || null : null;
  return o;
};

const TIGHT = 3; // мм: лимиттен осыншаға асса, бас тартпаймыз, «впритык» дейміз

// Дүкен бір корпусқа бірге жинап үлгерген жұптар
export const PROVEN = new Map();
for (const b of BUILDS) {
  const ids = Object.values(b.parts);
  for (const x of ids) for (const y of ids) if (x !== y) PROVEN.set(x + '|' + y, b.id);
}
export const proven = (a, b) => (a && b ? PROVEN.get(a.id + '|' + b.id) : undefined);

export const draw = (p) => {
  // Тұтыну: процессор мен видеокарта шыңы + қалғаны
  const cpu = p.cpu?.power || 0, gpu = p.gpu?.power || 0;
  return cpu + gpu + (p.board ? 45 : 0) + (p.ram ? 10 : 0) + (p.ssd ? 8 : 0) + (p.cooler ? (p.cooler.type === 'aio' ? 20 : 6) : 0) + (p.case ? 15 : 0);
};
export const psuNeed = (p) => {
  const own = Math.ceil((draw(p) * 1.25) / 50) * 50;
  return { min: own, best: Math.max(own, p.gpu?.psu || 0) };
};

export function radSpots(kase, rad) {
  if (!kase?.rad) return [];
  const same = (lim) => (rad === 280 ? lim === 280 || lim === 420 || (lim === 360 && kase.D > 440) : lim >= rad);
  return Object.entries(kase.rad).filter(([, lim]) => same(lim)).map(([k]) => k);
}

// Видеокартаға қалатын орын: радиатор алдыңғы жаққа ғана сыйса, азаяды
export const gpuRoom = (k, cooler) => (k.gpuRad && cooler?.type === 'aio' && radSpots(k, cooler.rad)[0] === 'front' ? k.gpuRad : k.gpu);

// Алдыңғы желдеткіші жадтың үстінде тұрған кулер: биік жад оны көтеріп жібереді
export const coolerTall = (c, ram) => c.h + (c.ramMax && ram ? Math.max(0, ram.h - c.ramMax) : 0);

const R = {
  socket({ cpu, board }) {
    if (!cpu || !board) return;
    return { level: cpu.socket === board.socket ? 'ok' : 'err', cats: ['cpu', 'board'], p: { a: cpu.socket, b: board.socket } };
  },
  // Тақта әлі таңдалмаса да, процессор мен жад қақтығысы бірден көрінсін
  cpumem({ cpu, board, ram }) {
    if (!cpu || !ram || board) return;
    if (!cpu.mem.includes(ram.type)) return { level: 'err', cats: ['cpu', 'ram'], p: { a: cpu.mem.join('/'), b: ram.type } };
  },
  mem({ board, ram }) {
    if (!board || !ram) return;
    return { level: board.mem === ram.type ? 'ok' : 'err', cats: ['board', 'ram'], p: { a: board.mem, b: ram.type } };
  },
  memslots({ board, ram }) {
    if (!board || !ram || ram.sticks <= board.slots) return;
    return { level: 'err', cats: ['board', 'ram'], p: { a: ram.sticks, b: board.slots } };
  },
  memspeed({ board, ram }) {
    if (!board || !ram || board.mem !== ram.type || ram.mhz <= board.memMax) return;
    return { level: 'warn', cats: ['board', 'ram'], p: { a: ram.mhz, b: board.memMax } };
  },
  vrm({ cpu, board }) {
    if (!cpu || !board || cpu.socket !== board.socket || cpu.power <= board.vrm) return;
    return { level: 'warn', cats: ['cpu', 'board'], p: { a: cpu.power, b: board.vrm } };
  },
  mount({ cpu, board, cooler }) {
    const s = cpu?.socket || board?.socket;
    if (!s || !cooler) return;
    return { level: cooler.sockets.includes(s) ? 'ok' : 'err', cats: [cpu ? 'cpu' : 'board', 'cooler'], p: { a: s } };
  },
  heat({ cpu, cooler }) {
    if (!cpu || !cooler) return;
    const level = cooler.tdp < cpu.power * 0.8 ? 'err' : cooler.tdp < cpu.power * 1.05 ? 'warn' : 'ok';
    return { level, cats: ['cpu', 'cooler'], p: { a: cpu.power, b: cooler.tdp } };
  },
  tall({ cooler, case: k }) {
    if (!cooler || !k || cooler.type === 'aio') return;
    const d = cooler.h - k.cooler;
    return { level: d <= 0 ? 'ok' : d <= TIGHT ? 'warn' : 'err', cats: ['cooler', 'case'], p: { a: cooler.h, b: k.cooler }, proven: proven(cooler, k) };
  },
  tallram({ cooler, ram, case: k }) {
    if (!cooler?.ramMax || !ram || !k || cooler.h - k.cooler > TIGHT) return;
    const a = coolerTall(cooler, ram), d = a - k.cooler; if (a === cooler.h) return;
    return { level: d <= 0 ? 'ok' : d <= TIGHT ? 'warn' : 'err', cats: ['cooler', 'ram', 'case'], p: { a, b: k.cooler, c: ram.h } };
  },
  radiator({ cooler, case: k }) {
    if (!cooler || !k || cooler.type !== 'aio') return;
    const s = radSpots(k, cooler.rad);
    return { level: s.length ? 'ok' : 'err', cats: ['cooler', 'case'], p: { a: cooler.rad, spot: s[0] } };
  },
  gpulen({ gpu, case: k }) {
    if (!gpu || !k) return;
    const d = gpu.len - k.gpu;
    return { level: d <= 0 ? 'ok' : d <= TIGHT ? 'warn' : 'err', cats: ['gpu', 'case'], p: { a: gpu.len, b: k.gpu } };
  },
  radgpu({ gpu, cooler, case: k }) {
    if (!gpu || !k || gpuRoom(k, cooler) === k.gpu || gpu.len > k.gpu + TIGHT) return;
    const d = gpu.len - k.gpuRad; if (d <= 0) return;
    return { level: d <= TIGHT ? 'warn' : 'err', cats: ['gpu', 'cooler', 'case'], p: { a: gpu.len, b: k.gpuRad } };
  },
  form({ board, case: k }) {
    if (!board || !k) return;
    return { level: k.boards.includes(board.form) ? 'ok' : 'err', cats: ['board', 'case'], p: { a: board.form, b: k.boards.join(', ') } };
  },
  psulen({ psu, case: k }) {
    if (!psu || !k || psu.len <= k.psu) return;
    return { level: 'err', cats: ['psu', 'case'], p: { a: psu.len, b: k.psu } };
  },
  power(p) {
    if (!p.psu || !(p.cpu || p.gpu)) return;
    const { min, best } = psuNeed(p);
    return { level: p.psu.w < min ? 'err' : p.psu.w < best ? 'warn' : 'ok', cats: [p.gpu ? 'gpu' : 'cpu', 'psu'], p: { a: p.psu.w, b: best, c: draw(p) } };
  },
  plug({ gpu, psu }) {
    if (!gpu || !psu || gpu.plug !== '16' || psu.plug16) return;
    return { level: 'warn', cats: ['gpu', 'psu'], p: {} };
  },
  picture({ cpu, gpu }) {
    if (!cpu || gpu) return;
    return { level: cpu.igpu ? 'ok' : 'err', cats: ['cpu', 'gpu'], soft: true, p: { a: cpu.mark } };
  },
  gen5({ ssd, board }) {
    if (!ssd || !board || ssd.gen < 5 || ['Z890', 'B860', 'X870', 'X870E', 'B850', 'Z790'].includes(board.chipset)) return;
    return { level: 'warn', cats: ['ssd', 'board'], p: {} };
  },
  screen({ gpu, monitor }) {
    if (!gpu || !monitor) return;
    return { level: gpu.idx >= monitor.need ? 'ok' : 'warn', cats: ['gpu', 'monitor'], p: { a: gpu.chip, b: monitor.tag } };
  },
  balance({ cpu, gpu }) {
    if (!cpu || !gpu) return;
    const need = gpu.idx * 0.62 + 20; // осы индекстен төмен процессор картаны тежейді
    if (cpu.game < need * 0.82) return { level: 'warn', cats: ['cpu', 'gpu'], p: { a: cpu.mark, b: gpu.chip } };
  },
};

export function check(build) {
  const p = parts(build), out = [];
  for (const [code, fn] of Object.entries(R)) { const r = fn(p); if (r) out.push({ code, ...r }); }
  return out;
}
export const worst = (list) => (list.some((x) => x.level === 'err') ? 'err' : list.some((x) => x.level === 'warn') ? 'warn' : 'ok');

// Бөлшек қазіргі жинаққа келе ме? Тек сол санатқа қатысты ескертулер қайтады.
export function fit(build, item) {
  const next = { ...build, [item.cat]: item.id };
  const list = check(next).filter((r) => r.cats.includes(item.cat) && r.level !== 'ok' && !(r.soft && item.cat === 'cpu'));
  return { level: worst(list), list };
}
