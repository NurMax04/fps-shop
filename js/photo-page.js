// Фотозона беті. Мұнда конструктордың ешқандай бөлігі жұмыс істемейді: құрылғының бүкіл күші бір суретке кетеді.
import { byId, PERI, BUILDS } from './data.js';
import { t, onLang, paint, setLang } from './i18n.js';
import * as store from './store.js';
import { I, toast, revive } from './ui.js';
const line = []; // видеокартаға берілген, әлі бітпеген жұмыстар
const mark = (n) => performance.mark('ph:' + n);
const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), COL = { violet: [0.34, 0.05, 1], magenta: [1, 0.08, 0.55], ice: [0.1, 0.55, 1], mint: [0.04, 0.9, 0.55], rainbow: null }, FORMAT = { post: [4, 5], story: [9, 16], sq: [1, 1], wide: [16, 9] };
const build = store.load() || store.empty(); (q.get('add') || '').split(',').forEach((id) => { if (byId[id]) build[byId[id].cat] = id; }); if (q.has('nop')) PERI.forEach((c) => (build[c] = null));
const phone = matchMedia('(max-width: 940px)').matches, peri = PERI.some((c) => build[c]);
const st = { view: q.get('view') || 'pc', set: q.get('set') || 'neon', format: q.get('format') || (phone ? 'post' : 'post'), rgb: 'violet', blur: q.has('blur'), more: false }; try { st.rgb = localStorage.getItem('fps-rgb') || (BUILDS.find((b) => store.same(b.parts, build)) || {}).rgb || 'violet'; } catch {} if (q.get('rgb') in COL) st.rgb = q.get('rgb');
let tr, lib, raf = 0, moving = 0, rows = 24, freed = 0, next = 3, dirty = true, lock, LITE = false;
// phase: parts — бөлшектер қойылып жатыр, small — кіші өлшемді жылдам сурет, full — толық сурет. ms — 1 млн пиксельдің бір өтуі, өлшеп біледі
let phase = 'parts', ms = 0, warm = true, budget = 640000, prog = 0, busy = false;

function panel() {
  const seg = (h, k, o, c = '') => `<div class="${c}"><h2>${t(h)}</h2><div class="row" role="group" aria-label="${t(h)}">${o.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${st[k] === v}">${t(l)}</button>`).join('')}</div></div>`;
  $('#panel').innerHTML = seg('z_view', 'view', [['pc', 'z_pc'], ...(peri ? [['setup', 'z_setup']] : []), ['detail', 'z_detail']]) + seg('z_set', 'set', [['neon', 'z_neon'], ['gloss', 'z_gloss'], ['day', 'z_day']]) + seg('z_format', 'format', [['post', 'z_post'], ['story', 'z_story'], ['sq', 'z_sq'], ['wide', 'z_wide']], 'f')
    + `<div><h2>${t('rgb')}</h2><div class="dots" role="group" aria-label="${t('rgb')}">${Object.keys(COL).map((c) => `<button data-k="rgb" data-v="${c}" class="${c}" aria-pressed="${st.rgb === c}" aria-label="${t('c_' + c)}"></button>`).join('')}</div></div>
    <div class="f"><div class="row"><button data-k="blur" aria-pressed="${st.blur}">${t('z_blur')}</button><button data-k="more" aria-pressed="${st.more}">${t('z_more')}</button></div></div>
    <div class="state"><p id="s1"></p><small>${t('z_hint')}</small><i><u id="s2"></u></i><div class="do"><button class="btn violet" data-act="save">${t('z_save')}</button>${navigator.canShare ? `<button class="btn line" data-act="share">${t('z_share')}</button>` : ''}</div></div>`;
  $('#back').innerHTML = I.back + `<span>${t('z_back')}</span>`; state();
}
const goal = () => +q.get('spp') || (LITE ? (st.more ? 140 : ms ? Math.round(clamp(27000 / ms, 24, 40)) : 40) : st.more ? 700 : 160);
function state() {
  if (!$('#s1')) return; if (phase === 'parts') { $('#s1').textContent = t(prog < 0.65 ? 'z_l1' : 'z_l2'); $('#s2').style.width = prog * 100 + '%'; return; }
  const n = phase === 'full' && !moving ? Math.min(tr.n, goal()) : 0; $('#s1').textContent = n >= goal() ? t('z_done') : t('z_run', { a: n, b: goal() }); $('#s2').style.width = (n / goal()) * 100 + '%';
}
const fitFrame = () => { const [a, b] = FORMAT[st.format], R = $('#room'), k = Math.min(R.clientWidth / a, R.clientHeight / b), f = $('#frame').style; f.width = Math.floor(a * k) + 'px'; f.height = Math.floor(b * k) + 'px'; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function shape() { // есептелетін пиксель саны құрылғының күшіне қарай таңдалады
  fitFrame(); if (!tr) return; const [a, b] = FORMAT[st.format], px = +q.get('px') || budget, s = Math.sqrt(px / (a * b)), sm = clamp(ms ? (20 / ms) * 1e6 : 9e4, 4e4, LITE ? 1.6e5 : 4e5); tr.size(Math.round((a * s) / 2) * 2, Math.round((b * s) / 2) * 2, Math.min(0.7, Math.sqrt(sm / px))); frameView();
}
function frameView() {
  const c = byId[build.case], D = c?.D || 390, H = c?.H || 430, W = c?.W || 210, half = Math.tan((13 * Math.PI) / 180), [a, b] = FORMAT[st.format], as = a / b, v = tr.view, fit = (w, h) => Math.max(w / 2 / (half * as), h / 2 / half);
  if (st.view === 'setup') Object.assign(v, { x: -4.35, y: 2.55, z: 0, yaw: 0.06, pitch: 0.13, dist: fit(14.6, 6.6) * 1.04 }); else if (st.view === 'detail') Object.assign(v, { x: -0.25, y: H / 100 - 1.65, z: 0.35, yaw: -0.34, pitch: 0.1, dist: fit(3.5, 3.2) }); else { const w = (D * 0.84 + W * 0.62) / 100; Object.assign(v, { x: 0, y: H / 200 + 0.8, z: 0, yaw: 0, pitch: 0.1, dist: fit(Math.max(w, as < 1 ? 5.2 : 0), H / 100 + 2.4) * 1.04 + 1 }); }
  tr.gain = st.view === 'detail' ? 1.6 : 1; tr.S.u.ex.value = 1; if (q.get('v')) { const [x, y, z, yaw, pitch, w, h] = q.get('v').split(',').map(Number); Object.assign(v, { x, y, z, yaw, pitch, dist: fit(w, h) }); }
  v.focus = v.dist - (st.view === 'detail' ? 0.9 : 1.5); tr.lens = st.blur ? (st.view === 'detail' ? 0.09 : 0.2) : 0; tr.look(); again();
}
function again() { if (phase === 'parts') dirty = true; else { phase = 'small'; tr.reset(); } state(); go(); } // кадр өзгерді: алдымен жылдам кіші сурет, артынша толығы
const paintRgb = () => { const c = COL[st.rgb]; tr.rgb = { mode: c ? 0 : 1, color: c || [1, 1, 1] }; };
// Видеокартаға кезекпен екі бөліктен артық жұмыс берілмейді: кезек жиналып, бет қатып қалмасын
const busyGl = (now) => { const g = tr.r.getContext(); while (line.length) { const [f, at, pure] = line[0]; if (g.clientWaitSync(f, 0, 0) === g.TIMEOUT_EXPIRED) break; g.deleteSync(f); line.shift(); if (pure) rows *= clamp(20 / Math.max(now - Math.max(at, freed), 1), 0.6, 1.3); freed = now; } return line.length > 1; };
const fence = (now, pure) => { const g = tr.r.getContext(); line.push([g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0), now, pure]); g.flush(); }; // pure — тек сәуле жолақтары: жылдамдық содан өлшенеді
// Алғашқы сурет қай жолмен шықса да, жүктелу жазуы алынады
const reveal = () => { const v = $('#veil').classList; if (!v.contains('off')) { v.add('off'); mark('first'); } };
const soon = (ms, p) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]); // шейдер ұзақ жиналса да, күтіп тұрып қалмаймыз
function loop(now) {
  raf = 0; if (document.hidden) return go(); const wait = busyGl(now);
  if (moving && now > moving) { moving = 0; if (phase !== 'parts') tr.reset(); }
  if (phase === 'parts') { // шейдерлер фонда жиналады, сосын ғана салынады: бет қатып қалмайды
    if (dirty && !busy) { dirty = false; busy = true; soon(6000, tr.light()).then(() => { busy = false; if (phase !== 'parts' || !tr) return; tr.preview(tr.full); reveal(); if (dirty) go(); }); } return moving ? go() : undefined;
  }
  if (wait) return go();
  if (phase === 'small') {
    if (moving && line.length) return go();
    const S = tr.small, t0 = performance.now(); tr.step(S, S.h); if (warm) { tr.sync(); const d = (performance.now() - t0) / ((S.w * S.h) / 1e6); ms = ms ? Math.min(ms, d) : d; if (tr.n === 1) mark('rays'); }
    tr.show(S, 3.5); reveal(); if (!moving && tr.n >= 8) { if (warm) { warm = false; window.__ms = ms; budget = clamp(((LITE ? 9000 : 4000) / ((LITE ? 40 : 160) * ms)) * 1e6, LITE ? 5.2e5 : 7e5, LITE ? 1.1e6 : 1.5e6); shape(); } phase = 'full'; next = 3; rows = 14 / ((ms * tr.full.w) / 1e6); tr.reset(); state(); }
    fence(now, false); return go();
  }
  const S = tr.full; // бір кадрға сыйғанша жол есептейді: бет қатпайды, бірақ GPU толық жұмыс істейді
  if (tr.n < goal()) {
    rows = clamp(rows, S.h / 20, S.h * 8); let left = Math.round(rows), extra = !tr.begun;
    while (left > 0 && tr.n < goal()) { const k = Math.min(left, S.h - tr.row); left -= k; if (tr.step(S, k)) { const n = tr.n; if (n >= next || n >= goal()) { extra = true; next = Math.ceil(n * 1.5); tr.show(S, 3.5); if (n >= goal()) mark('done'); } state(); } }
    fence(now, !extra || rows > S.h * 0.6); return go();
  }
  lock?.release?.().catch(() => {}); lock = null; window.__done = true; // бітті: GPU толық босайды
}
function go() { if (!raf && tr) { window.__done = false; if (!lock && navigator.wakeLock) { lock = {}; navigator.wakeLock.request('screen').then((l) => (lock = l)).catch(() => {}); } raf = requestAnimationFrame(loop); } }
function touch() { moving = performance.now() + 240; again(); }
function controls() {
  const el = $('#shot'), pts = new Map(); let pinch = 0; const v = tr.view, cl = (x, a, b) => Math.max(a, Math.min(b, x));
  el.onpointerdown = (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); pinch = 0; }; el.onpointerup = el.onpointercancel = (e) => { pts.delete(e.pointerId); pinch = 0; };
  el.onpointermove = (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; return; } v.yaw = cl(v.yaw - dx * 0.006, -1.15, 1.15); v.pitch = cl(v.pitch + dy * 0.004, 0.01, 0.9); touch(); };
  const zoom = (k) => { const d = v.dist; v.dist = cl(v.dist * k, 3.2, 44); v.focus += v.dist - d; touch(); }; el.onwheel = (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); };
}
const blob = () => new Promise((r) => { if (phase === 'parts') tr.preview(tr.full); else { const S = phase === 'full' ? tr.full : tr.small; if (!tr.n) tr.step(S, S.h - tr.row); tr.show(S, 3.5); } $('#shot').toBlob(r, 'image/jpeg', 0.94); });
addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.lang) return setLang(d.lang); if (!tr) return;
  if (d.k) { st[d.k] = d.v ?? !st[d.k]; panel(); if (d.k === 'view') frameView(); else if (d.k === 'format') shape(); else if (d.k === 'set') { tr.set = st.set; tr.look(); again(); } else if (d.k === 'rgb') { try { localStorage.setItem('fps-rgb', st.rgb); } catch {} paintRgb(); tr.look(); again(); } else if (d.k === 'blur') { tr.lens = st.blur ? (st.view === 'detail' ? 0.09 : 0.2) : 0; again(); } else go(); return; }
  if (d.act) { const x = await blob(), f = new File([x], 'fps-shop-sborka.jpg', { type: 'image/jpeg' }); if (d.act === 'share' && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); const a = document.createElement('a'); a.href = URL.createObjectURL(x); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t('z_saved')); }
});
onLang(panel); panel(); paint(); $('#msg').textContent = t('z_l1');
const fail = (m) => { $('#veil').classList.remove('off'); $('#veil').classList.add('fail'); $('#msg').textContent = t(m); };
try {
  if (!store.count(build)) fail('z_empty'); else {
    fitFrame(); const [A, B, C] = await Promise.all([import('./three/trace.js'), import('./three/pack.js'), import('./wood.js')]); LITE = B.LITE; mark('modules');
    const scene = B.scene({ type: 'photo', ids: build, yaw: B.YAW }, (x) => { prog = x; state(); }, (o) => { if (!tr) return; tr.put(o); dirty = true; go(); }, () => tr?.clear()); scene.catch(() => {}); // бөлшектер worker-де құрылады, дайын болған сайын кадрға қосылады
    tr = window.tracer = new A.Tracer($('#shot')); $('#shot').addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); raf = 1; $('#msg').textContent = t('z_l2'); $('#veil').classList.remove('off'); }); revive($('#shot'), { failed: () => { tr = null; fail('z_fail'); } });
    if (!tr.r.extensions.has('EXT_color_buffer_float') && !tr.r.extensions.has('EXT_color_buffer_half_float')) throw Error('float target');
    paintRgb(); tr.set = st.set; tr.room(C.woodCanvas(LITE ? 512 : 1024)); mark('room'); shape(); cancelAnimationFrame(raf); raf = 0; controls(); addEventListener('resize', fitFrame); const heavy = tr.heavy();
    const d = await scene; mark(d.hit ? 'scene-hit' : 'scene'); tr.tree(d); prog = 0.95; state(); await soon(20000, heavy); mark('compiled'); phase = 'small'; tr.reset(); go();
  }
} catch (e) { console.error(e); fail(tr && e.message !== 'float target' ? 'z_net' : 'z_fail'); }
window.__ready = true;
