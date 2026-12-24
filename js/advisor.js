// Кеңесші: автоматты жинақ, платформаны бірге ауыстыру, әр класқа ұсыныс, FPS бағасы.
import { DB, CATS, ALL, byId } from './data.js';
import { check, fit, parts, psuNeed, proven } from './rules.js';

export const total = (b) => ALL.reduce((s, c) => s + (b[c] ? byId[b[c]].price : 0), 0);
const warns = (b) => check(b).filter((x) => x.level === 'warn').length;

// ── Бірге ауыстыру ──────────────────────────────────────────────────────
// item қойылады, оған кедергі болған бөлшектер ең жақын баламасына ауысады.
// Алдымен бір, сосын екі, үш… бөлшекті ауыстырып көреді: өзгеріс неғұрлым аз болса, соғұрлым жақсы.
const ORDER = ['board', 'cpu', 'ram', 'cooler', 'case', 'psu', 'gpu', 'ssd'];
// Кіші бөлшек үлкенін ауыстырмайды: кулер үшін процессорды, блок үшін видеокартаны алмастыру ақылға сыймайды.
const MAY = {
  cpu: ['board', 'ram', 'cooler', 'case', 'psu'], board: ['cpu', 'ram', 'cooler', 'case', 'psu'], ram: ['board', 'cpu', 'cooler', 'case'],
  gpu: ['psu', 'case', 'cooler', 'board'], case: ['board', 'cooler', 'psu'], cooler: ['case', 'board'], psu: ['case'], ssd: [],
};
const hardErr = (b) => check(b).filter((x) => x.level === 'err' && !x.soft);
const memo = new Map(); // тізім қайта салынғанда сол есеп қайталанбасын
export function swapFor(build, item) {
  const key = item.id + '|' + ALL.map((c) => build[c] || '').join(); if (memo.has(key)) return memo.get(key);
  if (memo.size > 800) memo.clear(); const r = findSwap(build, item); memo.set(key, r); return r;
}
function findSwap(build, item) {
  const start = { ...build, [item.cat]: item.id };
  const solve = (b, locked, depth) => {
    const bad = hardErr(b);
    if (!bad.length) return b;
    if (!depth) return null;
    const open = ORDER.filter((c) => (MAY[item.cat] || []).includes(c) && !locked.has(c) && b[c] && bad.some((x) => x.cats.includes(c)));
    for (const cat of open) {
      const old = byId[build[cat]], anchor = Object.fromEntries([...locked].map((c) => [c, b[c]]));
      const cand = DB[cat].filter((x) => x.id !== b[cat] && !hardErr({ ...anchor, [cat]: x.id }).length)
        .sort((x, y) => likeness(old, x, b) - likeness(old, y, b)).slice(0, 7);
      for (const x of cand) {
        const r = solve({ ...b, [cat]: x.id }, new Set([...locked, cat]), depth - 1);
        if (r) return r;
      }
    }
    return null;
  };
  for (let d = 0; d <= 5; d++) {
    const r = solve(start, new Set([item.cat]), d);
    if (r) return { build: r, changes: CATS.filter((c) => c !== item.cat && build[c] && r[c] !== build[c]).map((c) => ({ cat: c, from: byId[build[c]], to: byId[r[c]] })) };
  }
  return null;
}
function likeness(old, x, b) {
  let s = Math.abs(Math.log(x.price / old.price));
  if (old.color && x.color !== old.color) s += 0.25;
  if (old.cat === 'cpu') s += Math.abs(old.game - x.game) / 60;
  if (old.cat === 'ram') s += old.size === x.size ? 0 : 0.8;
  if (old.cat === 'board') s += (old.form === x.form ? 0 : 0.35);
  if (old.cat === 'cooler') s += old.type === x.type ? 0 : 0.5;
  if (old.cat === 'case') s += old.style === x.style ? 0 : 0.3;
  s += fit(b, x).list.length * 0.15;
  return s;
}

// ── Әр класқа бір ұсыныс ────────────────────────────────────────────────
export function advise(build, cat) {
  const p = parts(build); delete p[cat];
  const rest = { ...build, [cat]: null };
  if (!Object.values(rest).some(Boolean)) return null;
  if (!CATS.includes(cat)) { // периферия: экран видеокартаға, қалғаны түсі мен бағасына қарай
    const g = p.gpu, light = p.case?.color === 'white', by = (f) => [...DB[cat]].sort((a, b) => f(a) - f(b))[0];
    if (cat === 'monitor') { if (!g) return { item: DB.monitor[0], why: ['value'] }; return { item: by((x) => (x.need > g.idx ? 9 : 0) + Math.abs(Math.log(x.need / Math.min(g.idx * 0.9, 165))) + x.price / 6e5), why: ['mon_gpu', g.chip] }; }
    const rich = (g?.idx || 0) >= 160; return { item: by((x) => (light === (x.color === 'white') ? 0 : 0.5) + (rich ? (x.shop ? -0.6 : 0) + x.price / 4e5 : x.price / 6e4)), why: rich ? ['peri_top'] : ['value'] };
  }
  const white = ['case', 'gpu', 'cooler', 'ram'].filter((c) => c !== cat && p[c]?.color === 'white').length >= 2;
  const ok = DB[cat].filter((x) => fit(rest, x).level !== 'err');
  if (!ok.length) return null;
  const tint = (x) => (x.color ? (white ? (x.color === 'white' ? -0.5 : 0.25) : x.color === 'white' ? 0.3 : 0) : 0);
  const pen = (x) => fit(rest, x).list.length * 0.8;
  const price = (x) => x.price / 1e5;
  let score, why;
  switch (cat) {
    case 'cpu': {
      const need = p.gpu ? Math.min(198, p.gpu.idx * 0.7 + 38) : 108;
      score = (x) => (x.game < need ? (need - x.game) / 8 : (x.game - need) / 60) + price(x) * 0.7;
      why = p.gpu ? ['cpu_gpu', p.gpu.chip] : ['value']; break;
    }
    case 'gpu': {
      const cap = p.cpu ? (p.cpu.game - 36) / 0.7 : 120;
      score = (x) => (x.idx > cap ? (x.idx - cap) / 12 : (cap - x.idx) / 45) + tint(x) + price(x) * 0.12;
      why = p.cpu ? ['gpu_cpu', p.cpu.mark] : ['value']; break;
    }
    case 'board': {
      const w = p.cpu?.power || 100;
      score = (x) => Math.max(0, w * 1.1 - x.vrm) / 20 + price(x) * 1.1 + (x.slots < 4 && w > 100 ? 0.4 : 0) + tint(x);
      why = p.cpu ? ['board_cpu', p.cpu.mark] : ['value']; break;
    }
    case 'ram': {
      const big = (p.gpu?.idx || 0) >= 110 || (p.cpu?.work || 0) >= 130;
      const amd5 = p.cpu?.socket === 'AM5';
      score = (x) => (big && x.size < 32 ? 1.5 : 0) + (x.size > 32 ? 2 : 0) + (amd5 && big && x.mhz !== 6000 ? 0.7 : 0) + price(x) * 0.5 + tint(x);
      why = amd5 && big ? ['ram_am5'] : ['ram_size', big ? 32 : 16]; break;
    }
    case 'cooler': {
      const w = p.cpu?.power || 120;
      score = (x) => Math.max(0, w * 1.3 - x.tdp) / 25 + price(x) * 1.4 + tint(x) + (x.type === 'box' ? 0.35 : 0);
      why = p.cpu ? ['cooler_cpu', p.cpu.power] : ['value']; break;
    }
    case 'psu': {
      const { best } = psuNeed(p);
      score = (x) => (x.w < best ? 5 : (x.w - best) / 400) + price(x) * 0.9 + (p.gpu?.plug === '16' && !x.plug16 ? 1 : 0) + tint(x);
      why = ['psu_need', best]; break;
    }
    case 'case': {
      score = (x) => price(x) * 0.8 + tint(x) * 2 + (x.style === 'aquarium' ? -0.1 : 0);
      why = p.gpu ? ['case_gpu', p.gpu.len] : ['value']; break;
    }
    default: {
      const top = (p.gpu?.idx || 0) >= 200;
      score = (x) => (x.size < 1 ? 0.6 : 0) + price(x) * (top ? 0.2 : 0.7) + (top ? -x.read / 9000 : 0);
      why = ['ssd']; break;
    }
  }
  const best = ok.map((x) => [score(x) + pen(x) - (Object.values(p).some((y) => proven(x, y)) ? 0.12 : 0), x]).sort((a, b) => a[0] - b[0])[0][1];
  return { item: best, why };
}

// ── Бюджетке қарай жинау ────────────────────────────────────────────────
// task: esports | aaa | work | office; brand: any | intel | amd; color: any | black | white
export function autoBuild({ budget, task = 'esports', brand = 'any', color = 'any' }) {
  const col = (x) => (color === 'any' || !x.color ? 0 : (x.color === 'white') === (color === 'white') ? 0 : 1);
  const cpus = DB.cpu.filter((c) => brand === 'any' || c.brand === brand);
  const gpus = task === 'office' ? [null] : DB.gpu;
  const ln = Math.log, ram32 = { esports: 0.07, aaa: 0.16, work: 0.32, office: 0 }[task];
  let best = null;
  for (const c of cpus) for (const g of gpus) {
    if ((!g && !c.igpu) || c.price + (g?.price || 0) > budget * 0.88) continue;
    for (const [minRam, cheap] of [[32, false], [16, false], [16, true]]) {
      const b = complete(c, g, { budget, minRam, col, task, cheap });
      if (!b) continue;
      const p = parts(b), cost = total(b);
      if (cost > budget) continue;
      const f = (res) => fps(b, res).map((x) => ln(Math.max(5, x.fps)));
      let s;
      if (task === 'esports') { const v = f(0); s = (v[0] + v[1] + v[2]) / 3; }
      else if (task === 'aaa') { const v = f(1), u = f(0); s = v[3] * 0.6 + v[2] * 0.15 + u[3] * 0.25; }
      else if (task === 'work') s = ln(c.work) * 0.6 + ln(g.idx) * 0.4;
      else s = ln(Math.min(c.work, 80)) - (cost / 1e5) * 0.2;
      s += (p.ram.size >= 32 ? ram32 : 0) + (p.ssd.size >= 1 ? 0.05 : 0) - warns(b) * 0.05 - (cost / budget) * 0.04;
      s -= ['case', 'gpu', 'cooler', 'psu', 'ram'].reduce((n, k) => n + (p[k] ? col(p[k]) : 0), 0) * 0.09;
      if (!best || s > best.s) best = { s, build: b, cost };
    }
  }
  return best;
}
function complete(cpu, gpu, { budget, minRam, col, task, cheap }) {
  const b = { cpu: cpu.id, gpu: gpu?.id || null };
  let left = budget - cpu.price - (gpu?.price || 0);
  const w = cpu.power, k = (x) => x.price / 1e5;
  const pick = (cat, cost) => {
    const list = DB[cat].filter((x) => x.price <= left && !hardErr({ ...b, [cat]: x.id }).length);
    if (!list.length) return false;
    const f = cheap ? k : cost;
    list.sort((x, y) => f(x) - f(y)); b[cat] = list[0].id; left -= list[0].price; return true;
  };
  return pick('board', (x) => k(x) + Math.max(0, w * 1.05 - x.vrm) / 15 + col(x) * 0.25 + (x.slots < 4 && budget > 5e5 ? 0.3 : 0))
    && pick('ram', (x) => k(x) * 0.5 + (x.size < minRam ? 9 : 0) + (x.size > 32 ? 2 : 0) + (cpu.socket === 'AM5' && x.size >= 32 && x.mhz !== 6000 && budget > 1.1e6 ? 0.5 : 0) + col(x) * 0.3)
    && pick('psu', (x) => { const n = psuNeed(parts(b)).best; return k(x) * 1.2 + (x.w < n ? 6 : 0) + (gpu?.plug === '16' && !x.plug16 ? 0.7 : 0) + col(x) * 0.35 + (x.w > n + 250 ? 0.3 : 0); })
    && pick('case', (x) => k(x) * (budget > 1.5e6 ? 0.3 : 1) + col(x) * 0.8 + (task === 'office' && x.rgb ? 0.1 : 0) - (budget > 1.5e6 && x.style === 'aquarium' ? 0.4 : 0))
    && pick('cooler', (x) => k(x) * (budget > 1.5e6 ? 0.6 : 1.4) + Math.max(0, w * 1.25 - x.tdp) / 25 + (x.type === 'box' && task !== 'office' ? 0.3 : 0) + col(x) * 0.3)
    && pick('ssd', (x) => k(x) * 0.5 + (x.size < 1 ? 0.7 : 0) + (x.size > 1 && budget < 1.5e6 ? 0.3 : 0))
    ? b : null;
}

// ── FPS: орташа индекстерден есептелген шама, өлшем емес ───────────────
// gpu: [1080p, 1440p, 4K] RTX 5060-қа; cpu: индексі 100 процессордың шегі
export const GAMES = [
  { id: 'cs2', name: 'Counter-Strike 2', gpu: [345, 225, 112], cpu: 330 },
  { id: 'dota2', name: 'Dota 2', gpu: [265, 205, 122], cpu: 205 },
  { id: 'pubg', name: 'PUBG', gpu: [225, 152, 78], cpu: 195 },
  { id: 'cp77', name: 'Cyberpunk 2077', gpu: [106, 69, 31], cpu: 125 },
];
export function fps(build, res) {
  const { cpu, gpu } = parts(build);
  if (!cpu || (!gpu && !cpu.igpu)) return null;
  const gi = gpu ? gpu.idx : cpu.strongIgpu ? 21 : 6;
  return GAMES.map((g) => {
    const a = (g.gpu[res] * gi) / 100, c = (g.cpu * cpu.game) / 100;
    const v = Math.pow(Math.pow(a, -5) + Math.pow(c, -5), -1 / 5);
    return { ...g, fps: v < 60 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10, lim: a < c * 0.92 ? 'gpu' : c < a * 0.92 ? 'cpu' : 'even' };
  });
}
