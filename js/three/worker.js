import { cfg, transfers } from './kit.js';
import { buildPart } from './build.js';
let ready;
onmessage = async ({ data: d }) => {
  if (d.type === 'init') { cfg.lite = d.lite; ready = (async () => { try { const f = new FontFace('Onest', `url(${d.font})`, { weight: '400 800' }); await f.load(); self.fonts.add(f); } catch {} })(); return; }
  await ready;
  try {
    if (d.type === 'photo') { const { photo } = await import('./photo-build.js'); const r = await photo(d, (x) => postMessage({ id: d.id, step: x })); postMessage({ id: d.id, ok: r.out }, r.move); return; }
    const packs = await buildPart(d.cat, d.ids, d.solo); postMessage({ id: d.id, ok: packs }, transfers(packs));
  } catch (e) { postMessage({ id: d.id, err: String(e?.stack || e) }); }
};
