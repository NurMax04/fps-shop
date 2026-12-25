// Жинақтың күйі: браузерде сақталады, сілтемемен бөлісуге болады (?b=id,id,…)
import { CATS, PERI, ALL, byId, BUILDS } from './data.js';
const KEY = 'fps-build';
const clean = (b) => Object.fromEntries(ALL.map((c) => [c, b?.[c] && byId[b[c]]?.cat === c ? b[c] : null]));
export function load() {
  const q = new URLSearchParams(location.search), s = q.get('b'), preset = BUILDS.find((x) => x.id === q.get('preset'));
  if (preset) return clean(preset.parts);
  if (s) { const o = {}; s.split(',').forEach((id) => { if (byId[id]) o[byId[id].cat] = id; }); return clean(o); }
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) return clean(v); } catch {}
  return null;
}
export const save = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
export const empty = () => clean({});
export const count = (b) => CATS.filter((c) => b[c]).length;
export const extra = (b) => PERI.filter((c) => b[c]).length;
export const link = (b) => new URL('build.html?b=' + ALL.map((c) => b[c]).filter(Boolean).join(','), location.href).href;
export const same = (a, b) => CATS.every((c) => (a[c] || null) === (b[c] || null));
// Басқа бетте жинақ өзгеріп, адам «артқа» қайтса, жаңа жинақты алу: f(жинақ)
const raw = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export function onReturn(f) { let left = null; addEventListener('pagehide', () => (left = raw())); addEventListener('pageshow', (e) => { if (e.persisted && raw() && raw() !== left) try { f(clean(JSON.parse(raw()))); } catch {} }); }
