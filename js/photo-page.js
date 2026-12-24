// Фотозона беті. Мұнда конструктордың ешқандай бөлігі жұмыс істемейді: құрылғының бүкіл күші бір суретке кетеді.
import { byId, PERI, BUILDS } from './data.js';
import { t, onLang, paint, setLang } from './i18n.js';
import * as store from './store.js';
import { I, toast } from './ui.js';
const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), COL = { violet: [0.34, 0.05, 1], magenta: [1, 0.08, 0.55], ice: [0.1, 0.55, 1], mint: [0.04, 0.9, 0.55], rainbow: null }, FORMAT = { post: [4, 5], story: [9, 16], sq: [1, 1], wide: [16, 9] };
const build = store.load() || store.empty(); (q.get('add') || '').split(',').forEach((id) => { if (byId[id]) build[byId[id].cat] = id; }); if (q.has('nop')) PERI.forEach((c) => (build[c] = null));
const phone = matchMedia('(max-width: 940px)').matches, peri = PERI.some((c) => build[c]);
const st = { view: q.get('view') || 'pc', set: q.get('set') || 'neon', format: q.get('format') || (phone ? 'post' : 'post'), rgb: 'violet', blur: q.has('blur'), more: false }; try { st.rgb = localStorage.getItem('fps-rgb') || (BUILDS.find((b) => store.same(b.parts, build)) || {}).rgb || 'violet'; } catch {} if (q.get('rgb') in COL) st.rgb = q.get('rgb');
let tr, data, lib, budget = 620000, raf = 0, moving = 0, rows = 24, last = 0, shownAt = 0, dirty = true, lock, LITE = false;

function panel() {
  const seg = (h, k, o, c = '') => `<div class="${c}"><h2>${t(h)}</h2><div class="row" role="group" aria-label="${t(h)}">${o.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${st[k] === v}">${t(l)}</button>`).join('')}</div></div>`;
  $('#panel').innerHTML = seg('z_view', 'view', [['pc', 'z_pc'], ...(peri ? [['setup', 'z_setup']] : []), ['detail', 'z_detail']]) + seg('z_set', 'set', [['neon', 'z_neon'], ['gloss', 'z_gloss'], ['day', 'z_day']]) + seg('z_format', 'format', [['post', 'z_post'], ['story', 'z_story'], ['sq', 'z_sq'], ['wide', 'z_wide']], 'f')
    + `<div><h2>${t('rgb')}</h2><div class="dots" role="group" aria-label="${t('rgb')}">${Object.keys(COL).map((c) => `<button data-k="rgb" data-v="${c}" class="${c}" aria-pressed="${st.rgb === c}" aria-label="${t('c_' + c)}"></button>`).join('')}</div></div>
    <div class="f"><div class="row"><button data-k="blur" aria-pressed="${st.blur}">${t('z_blur')}</button><button data-k="more" aria-pressed="${st.more}">${t('z_more')}</button></div></div>
    <div class="state"><p id="s1"></p><small>${t('z_hint')}</small><i><u id="s2"></u></i><div class="do"><button class="btn violet" data-act="save">${t('z_save')}</button>${navigator.canShare ? `<button class="btn line" data-act="share">${t('z_share')}</button>` : ''}</div></div>`;
  $('#back').innerHTML = I.back + `<span>${t('z_back')}</span>`; state();
}
const goal = () => +q.get('spp') || (LITE ? (st.more ? 220 : 72) : st.more ? 900 : 240);
function state() { if (!tr || !$('#s1')) return; const n = Math.min(tr.n, goal()), d = n >= goal(); $('#s1').textContent = d ? t('z_done') : t('z_run', { a: moving ? 0 : n, b: goal() }); $('#s2').style.width = (moving ? 0 : (n / goal()) * 100) + '%'; }
function shape() { // кадрды экранға сыйғызу; есептелетін пиксель саны осыған тәуелді
  const [a, b] = FORMAT[st.format], R = $('#room'), k = Math.min(R.clientWidth / a, R.clientHeight / b), f = $('#frame').style; f.width = Math.floor(a * k) + 'px'; f.height = Math.floor(b * k) + 'px';
  if (!tr) return; const px = +q.get('px') || budget, s = Math.sqrt(px / (a * b)); tr.size(Math.round((a * s) / 2) * 2, Math.round((b * s) / 2) * 2, LITE ? 0.36 : 0.5); frameView();
}
function frameView() {
  const c = byId[build.case], D = c?.D || 390, H = c?.H || 430, W = c?.W || 210, half = Math.tan((13 * Math.PI) / 180), [a, b] = FORMAT[st.format], as = a / b, v = tr.view, fit = (w, h) => Math.max(w / 2 / (half * as), h / 2 / half);
  if (st.view === 'setup') Object.assign(v, { x: -4.35, y: 2.55, z: 0, yaw: 0.06, pitch: 0.13, dist: fit(14.6, 6.6) * 1.04 }); else if (st.view === 'detail') Object.assign(v, { x: -0.25, y: H / 100 - 1.65, z: 0.35, yaw: -0.34, pitch: 0.1, dist: fit(3.5, 3.2) }); else { const w = (D * 0.84 + W * 0.62) / 100; Object.assign(v, { x: 0, y: H / 200 + 0.8, z: 0, yaw: 0, pitch: 0.1, dist: fit(Math.max(w, as < 1 ? 5.2 : 0), H / 100 + 2.4) * 1.04 + 1 }); }
  tr.gain = st.view === 'detail' ? 1.6 : 1; tr.S.u.ex.value = 1; if (q.get('v')) { const [x, y, z, yaw, pitch, w, h] = q.get('v').split(',').map(Number); Object.assign(v, { x, y, z, yaw, pitch, dist: fit(w, h) }); }
  v.focus = v.dist - (st.view === 'detail' ? 0.9 : 1.5); tr.lens = st.blur ? (st.view === 'detail' ? 0.09 : 0.2) : 0; tr.look(); go();
}
async function world() { // бөлшектер мен BVH worker-де құрылады
  const c = COL[st.rgb]; data = await lib.run({ type: 'photo', ids: build, yaw: -0.62, color: c }, (x) => { $('#bar').style.width = x * 82 + '%'; if (x > 0.62) $('#msg').textContent = t('z_l2'); }); tr.rgb = { mode: c ? 0 : 1, color: c || [1, 1, 1] }; tr.set = st.set; tr.load(data, lib.wood());
}
function loop(now) {
  raf = 0; const dt = last ? now - last : 16; last = now; if (document.hidden) return go();
  if (moving && now > moving) { moving = 0; tr.reset(); }
  const S = moving ? tr.small : tr.full;
  if (moving) { rows = rows || 24; const all = tr.step(S, S.h); if (all) tr.show(S, 0.7); }
  else if (tr.n < goal()) { // бір кадрға сыйғанша жол есептейді: экран қатпайды, бірақ GPU толық жұмыс істейді
    rows = Math.max(6, Math.min(S.h, rows * (dt < (LITE ? 24 : 20) ? 1.35 : dt > 42 ? 0.62 : 1))); const k = rows >= S.h ? 1 : 0; if (tr.step(S, Math.round(rows))) { const n = tr.n; if (n < 6 || now - shownAt > (LITE ? 420 : 260) || n >= goal()) { shownAt = now; tr.show(S, n >= goal() ? (LITE ? 0.045 : 0.02) : Math.min(0.6, 0.62 / Math.sqrt(n))); state(); } } if (k && !LITE && dt < 14) for (let i = 0; i < 2 && tr.n < goal(); i++) tr.step(S, S.h);
  } else { lock?.release?.().catch(() => {}); lock = null; window.__done = true; return; } // бітті: GPU толық босайды
  go();
}
function go() { if (!raf && tr && data) { window.__done = false; if (!lock && navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => (lock = l)).catch(() => {}); raf = requestAnimationFrame(loop); } }
function touch() { moving = performance.now() + 240; tr.reset(); state(); go(); }
function controls() {
  const el = $('#shot'), pts = new Map(); let pinch = 0; const v = tr.view, cl = (x, a, b) => Math.max(a, Math.min(b, x));
  el.onpointerdown = (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); pinch = 0; }; el.onpointerup = el.onpointercancel = (e) => { pts.delete(e.pointerId); pinch = 0; };
  el.onpointermove = (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; return; } v.yaw = cl(v.yaw - dx * 0.006, -1.15, 1.15); v.pitch = cl(v.pitch + dy * 0.004, 0.01, 0.9); touch(); };
  const zoom = (k) => { const d = v.dist; v.dist = cl(v.dist * k, 3.2, 44); v.focus += v.dist - d; touch(); }; el.onwheel = (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); };
}
const blob = () => new Promise((r) => { tr.show(moving ? tr.small : tr.full, tr.n >= goal() ? 0.02 : Math.min(0.5, 0.6 / Math.sqrt(tr.n || 1))); $('#shot').toBlob(r, 'image/jpeg', 0.94); });
addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.lang) return setLang(d.lang); if (!tr || !data) return;
  if (d.k) { st[d.k] = d.v ?? !st[d.k]; panel(); if (d.k === 'view') frameView(); else if (d.k === 'format') shape(); else if (d.k === 'set') { tr.set = st.set; tr.look(); go(); } else if (d.k === 'rgb') { try { localStorage.setItem('fps-rgb', st.rgb); } catch {} $('#msg').textContent = t('z_l2'); $('#veil').classList.remove('off'); await world(); $('#veil').classList.add('off'); go(); } else if (d.k === 'blur') { tr.lens = st.blur ? (st.view === 'detail' ? 0.09 : 0.2) : 0; tr.reset(); go(); } else go(); return; }
  if (d.act) { const x = await blob(), f = new File([x], 'fps-shop-sborka.jpg', { type: 'image/jpeg' }); if (d.act === 'share' && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); const a = document.createElement('a'); a.href = URL.createObjectURL(x); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t('z_saved')); }
});
onLang(panel); panel(); paint(); $('#msg').textContent = t('z_l1');
const fail = (m) => { $('#veil').classList.remove('off'); $('#veil').classList.add('fail'); $('#msg').textContent = t(m); };
try {
  if (!store.count(build)) fail('z_empty'); else {
    const [A, B, C] = await Promise.all([import('./three/trace.js'), import('./three/pack.js'), import('./wood.js')]); LITE = B.LITE; lib = { run: B.run, wood: () => C.woodCanvas(1024) }; tr = window.tracer = new A.Tracer($('#shot')); $('#shot').addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); fail('z_fail'); });
    if (!tr.r.extensions.has('EXT_color_buffer_float') && !tr.r.extensions.has('EXT_color_buffer_half_float')) throw Error('float target');
    await world(); $('#bar').style.width = '90%'; shape(); cancelAnimationFrame(raf); raf = 0; await tr.compile(); const ms = (window.__ms = tr.bench()); budget = Math.max(330000, Math.min(LITE ? 1100000 : 1458000, (LITE ? 32000 : 9000) / (goal() * ms) * 1e6)); shape(); $('#bar').style.width = '100%'; controls(); $('#veil').classList.add('off'); go(); addEventListener('resize', () => { const [a, b] = FORMAT[st.format], R = $('#room'), k = Math.min(R.clientWidth / a, R.clientHeight / b), f = $('#frame').style; f.width = Math.floor(a * k) + 'px'; f.height = Math.floor(b * k) + 'px'; });
  }
} catch (e) { console.error(e); fail('z_fail'); }
window.__ready = true;
