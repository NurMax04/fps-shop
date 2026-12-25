// Worker-мен байланыс және пакеттен геометрия жасау
import * as T from '../../vendor/three.js';
export const LITE = matchMedia('(pointer: coarse)').matches;
export const geoOf = (g) => {
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.BufferAttribute(g.v, 4, true)); b.setIndex(new T.BufferAttribute(g.i, 1));
  if (g.c) { b.setAttribute('aCol', new T.BufferAttribute(g.c, 4, true)); b.setAttribute('aRM', new T.BufferAttribute(g.r, 4, true)); } if (g.h) b.setAttribute('aH', new T.BufferAttribute(g.h, 3)); if (g.u) b.setAttribute('uv', new T.BufferAttribute(g.u, 2)); if (g.e) b.setAttribute('aEm', new T.BufferAttribute(g.e, 1));
  return b;
};

// ── Модель салушы worker; ол іске қосылмаса, сол жұмыс негізгі ағында істеледі ──
let w, seq = 0, local; const wait = new Map();
export function builder(lite = LITE) {
  if (w || local) return;
  const fail = () => { w?.terminate(); w = null; local = import('./build.js').then(async (b) => { (await import('./kit.js')).cfg.lite = lite; return b; }); for (const [id, q] of wait) { wait.delete(id); run(q.d, q.step, q.obj).then(q.ok, q.no); } };
  try {
    if (typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(1, 1).getContext('2d')) throw 0;
    w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); w.onerror = fail;
    w.onmessage = ({ data: d }) => { const q = wait.get(d.id); if (!q) return; if (d.step !== undefined) return q.step?.(d.step); if (d.obj) return q.obj?.(d.obj); wait.delete(d.id); d.err ? q.no(Error(d.err)) : q.ok(d.ok); };
    w.postMessage({ type: 'init', lite, font: new URL('../../fonts/onest-latin.woff2', import.meta.url).href });
  } catch { fail(); }
}
export const run = (d, step, obj) => { builder(); return w ? new Promise((ok, no) => { const id = ++seq; wait.set(id, { ok, no, d, step, obj }); w.postMessage({ ...d, id }); }) : local.then(async (b) => (d.type === 'photo' ? (await (await import('./photo-build.js')).photo(d, step, obj, false)).out : b.buildPart(d.cat, d.ids, d.solo))); };
// Фотозона сахнасы. Worker үнсіз қалса не жүктелмей қалса, жаңасын қосып, сақталған көшірмесіз басынан құрады; ол да болмаса, осы ағында құрады
export async function scene(d, step, obj, clear) {
  for (const ms of [12000, 25000]) {
    let last = performance.now(), t, live = true; const tick = (f) => (x) => { last = performance.now(); if (live) f(x); };
    try { return await Promise.race([run({ ...d, fresh: ms > 12000 }, tick(step), tick(obj)), new Promise((_, no) => { t = setInterval(() => performance.now() - last > ms && no(Error('worker үнсіз')), 500); })]); }
    catch (e) { console.warn('фотозона қайта басталды:', String(e)); live = false; clear(); w?.terminate(); w = local = undefined; wait.clear(); await new Promise((r) => setTimeout(r, 300)); }
    finally { clearInterval(t); }
  }
  const [K] = await Promise.all([import('./kit.js'), import('./build.js?again')]); K.cfg.lite = LITE; return (await (await import('./photo-build.js?again')).photo(d, step, obj, false)).out;
}
// Фотозонаға алдын ала дайындық: бөлек worker, жинақ өзгерсе бірден тоқтайды
let pw; export function prep(d) { pw?.terminate(); pw = null; if (!d || !w || typeof indexedDB === 'undefined') return; pw = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); const end = () => { pw?.terminate(); pw = null; }; pw.onmessage = end; pw.onerror = end; pw.postMessage({ type: 'init', lite: LITE, font: new URL('../../fonts/onest-latin.woff2', import.meta.url).href }); pw.postMessage({ type: 'prep', yaw: YAW, id: 1, ...d }); }
export const YAW = -0.62;
