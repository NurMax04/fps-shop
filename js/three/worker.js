import { cfg, transfers } from './kit.js';
import { buildPart } from './build.js';
let ready;
onmessage = async ({ data: d }) => {
  if (d.type === 'init') { cfg.lite = d.lite; ready = (async () => { try { const f = new FontFace('Onest', `url(${d.font})`, { weight: '400 800' }); await f.load(); self.fonts.add(f); } catch {} })(); return; }
  try {
    if (d.type === 'photo' || d.type === 'prep') { // prep — фотозонаның сахнасын конструкторда алдын ала дайындап қою
      const { photo, cached, keyOf } = await import('./photo-build.js'), post = (o, m) => postMessage({ id: d.id, obj: o }, m || []);
      if (d.type === 'prep') { if (!(await cached(d))) { await ready; await (await photo(d)).saved; } postMessage({ id: d.id, ok: true }); return; }
      let r = await cached(d, (o) => post(o, transfers(o.packs))); const hit = !!r; if (!r) { await ready; r = await photo(d, (x) => postMessage({ id: d.id, step: x }), post); } postMessage({ id: d.id, ok: { ...r.out, hit } }, r.move); return;
    }
    await ready; const packs = await buildPart(d.cat, d.ids, d.solo); postMessage({ id: d.id, ok: packs }, transfers(packs));
  } catch (e) { postMessage({ id: d.id, err: String(e?.stack || e) }); }
};
