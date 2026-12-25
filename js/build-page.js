import { CATS, PERI, ALL, DB, byId, BUILDS } from './data.js';
import { check, fit, parts, draw, psuNeed, proven, worst, gpuRoom, coolerTall } from './rules.js';
import { total, swapFor, advise, autoBuild, fps } from './advisor.js';
import { t, money, onLang, paint, lang } from './i18n.js';
import * as store from './store.js';
import { I, img, nm, spec, checkText, message, wa, header, toast, copy, askSwap, revive } from './ui.js';

const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search);
const phone = matchMedia('(max-width: 940px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let build = store.load() || store.empty(), cat = null, filter = 'all', res = 0, day = false, apart = false, setup = false, stage = null, undo = null;
let color = (BUILDS.find((b) => store.same(b.parts, build)) || BUILDS[0]).rgb; try { color = q.get('b') || q.get('preset') ? color : localStorage.getItem('fps-rgb') || color; } catch {}
if (ALL.includes(q.get('cat'))) cat = q.get('cat');

if (q.get('socket')) { // басты беттегі платформа таңдауы: ең тиімді толық жинақ сол сокетте
  const it = byId[{ LGA1700: 'i5-12600kf', LGA1851: 'u5-225f', AM4: 'r5-5600', AM5: 'r5-7500f' }[q.get('socket')]];
  if (it) { const r = swapFor(BUILDS[0].parts, it) || swapFor(BUILDS[1].parts, it); if (r) { build = r.build; store.save(build); cat = 'cpu'; } }
}
header('build');
$('[data-act=tl]').innerHTML = I.tl; $('[data-act=tr]').innerHTML = I.tr; $('.sheet-x').innerHTML = I.x; $('#zone').insertAdjacentHTML('afterbegin', I.cam);
const L0 = $('[data-act=light]'); L0.innerHTML = I.lamp + '<span data-t="light"></span>';

// ── Жинақты өзгерту ─────────────────────────────────────────────────────
function commit(next, msg, { instant } = {}) {
  const prev = { ...build }, was = store.count(build); build = Object.fromEntries(ALL.map((c) => [c, next[c] || null])); store.save(build);
  stage?.rig.set(build, { instant }); stage?.reframe();
  if (msg) { undo = prev; toast(msg, { label: t('undo'), run: () => commit(undo) }); }
  history.replaceState(null, '', location.pathname);
  if (was < 8 && store.count(build) === 8 && worst(check(build).filter((c) => !c.soft)) !== 'err') return open(null); // соңғы бөлшек қойылды: нәтижені көрсетеміз
  draw_();
}
function choose(id) {
  const it = byId[id]; if (build[it.cat] === id) return;
  if (fit(build, it).level !== 'err') return commit({ ...build, [it.cat]: id }, t('done_put', { p: it.name }));
  const r = swapFor(build, it); if (r) askSwap(build, it, r, (next) => commit(next, t('swapped')));
}
// ── Сол жақ тізім ───────────────────────────────────────────────────────
function drawList(list) {
  const bad = new Set(list.filter((c) => c.level === 'err').flatMap((c) => (c.soft ? ['gpu'] : c.cats))), wr = new Set(list.filter((c) => c.level === 'warn').flatMap((c) => c.cats));
  const row = (c) => {
    const it = byId[build[c]], m = bad.has(c) ? `<span class="mk err">${I.err}</span>` : wr.has(c) ? `<span class="mk warn">${I.warn}</span>` : '';
    return `<li><button data-cat="${c}" ${c === cat ? 'aria-current="true"' : ''} class="${it ? '' : 'none'}"><span class="th">${it ? img(it) : ''}</span><span class="tx"><small><span class="lg">${t(c)}</span><span class="sm">${t(c + '_s')}</span></small><b>${it ? nm(it) : t('choose')}</b></span>${m}<span class="pr">${it ? money(it.price) : ''}</span></button></li>`;
  };
  $('#slots').innerHTML = CATS.map(row).join('') + `<li class="grp"><span>${t('peri')}</span><small>${t('peri_opt')}</small></li>` + PERI.map(row).join('');
  const s = money(total(build)); $('#total').textContent = s; $('#total2').textContent = s;
  const n = store.count(build) + store.extra(build); $('#send').href = wa(message(build)); $('#send').toggleAttribute('hidden', !n); $('.sum-links').hidden = !n; $('[data-act=clear]').disabled = !n;
  $('#tabs').innerHTML = `<button data-cat="" ${cat ? '' : 'aria-current="true"'}><span class="th st ${store.count(build) ? worst(list) : ''}">${store.count(build) ? I[worst(list)] : I.bulb}</span>${t('checks')}</button>` + ALL.map((c) => `<button data-cat="${c}" ${c === cat ? 'aria-current="true"' : ''}><span class="th">${build[c] ? img(byId[build[c]]) : '<i>+</i>'}</span>${t(c + '_s')}${bad.has(c) ? `<em class="err"></em>` : ''}</button>`).join('');
}
function drawStatus(list) {
  const e = list.filter((c) => c.level === 'err' && !c.soft).length, w = list.filter((c) => c.level === 'warn' || c.soft && c.level === 'err').length, n = CATS.filter((c) => !build[c] && !(c === 'gpu' && byId[build.cpu]?.igpu)).length;
  const [k, l] = !store.count(build) ? ['st_empty', 'need'] : e ? ['st_err', 'err'] : n ? ['st_need', 'need'] : w ? ['st_warn', 'warn'] : ['st_ok', 'ok'];
  const el = $('#status'); el.className = 'status ' + l; el.innerHTML = (l === 'need' ? '' : I[l]) + `<span>${t(k, { n: k === 'st_err' ? e : k === 'st_need' ? n : w })}</span>`;
}

// ── Оң жақ: тексеру ────────────────────────────────────────────────────
const zone = () => 'photo.html?b=' + ALL.map((c) => build[c]).filter(Boolean).join(','); // жинақ сілтеменің өзінде: сақтау істемесе де жетеді
const meter = (label, a, b, text, lv) => `<div class="meter ${lv}"><span>${label}</span><span>${text}</span><i><u style="width:${Math.min(100, (a / b) * 100)}%"></u></i></div>`;
function viewChecks(list) {
  const p = parts(build), rank = { err: 0, warn: 1, ok: 2 }, miss = CATS.filter((c) => !build[c]), lv = (code) => list.find((x) => x.code === code)?.level || 'ok';
  const rows = [...list].sort((a, b) => rank[a.level] - rank[b.level]).map((c) => `<li class="${c.level}">${I[c.level]}<span>${checkText(c)}${c.proven ? `<small>${t('proven')}</small>` : ''}</span></li>`).join('');
  let m = '';
  if (p.gpu && p.case) { const room = gpuRoom(p.case, p.cooler); m += meter(t('m_gpu'), p.gpu.len, room, t('mm', { a: p.gpu.len, b: room }), room === p.case.gpu ? lv('gpulen') : lv('radgpu')); }
  if (p.cooler && p.cooler.type !== 'aio' && p.case) { const h = coolerTall(p.cooler, p.ram); m += meter(t('m_cool'), h, p.case.cooler, t('mm', { a: h, b: p.case.cooler }), h > p.cooler.h ? lv('tallram') : lv('tall')); }
  if (p.psu && (p.cpu || p.gpu)) m += meter(t('m_pow'), draw(p), p.psu.w, t('watt', { a: draw(p), b: p.psu.w }), lv('power'));
  const f = fps(build, res), top = 700, done = !miss.length && worst(list) !== 'err';
  if (!store.count(build)) return `<h2>${t('start_t')}</h2><div class="start"><button data-cat="cpu"><b>${t('start_0')}</b><span>${t('start_0d')}</span></button><button data-act="auto"><b>${t('auto')}</b><span>${t('start_1d')}</span></button></div><h3>${t('start_2')}</h3><div class="pre">${BUILDS.map((x) => `<button data-pre="${x.id}"><img src="img/builds/${x.id}.webp" alt="" width="360" height="450" loading="lazy" decoding="async"><b>${x.title[lang]}</b><span>${byId[x.parts.cpu].mark}, ${byId[x.parts.gpu].chip}</span></button>`).join('')}</div>`;
  return `${done ? `<a class="ready" href="${zone()}"><img src="img/photo-zone.webp" alt="" width="640" height="360" decoding="async"><span><b>${t('ready_t')}</b>${t('ready_d')}</span><em>${I.cam}${t('ready_go')}</em></a>` : ''}<h2>${t('checks')}</h2>
    ${rows ? `<ul class="checks">${rows}</ul>` : `<p class="empty">${t('st_empty')}</p>`}
    ${miss.length && miss.length < 8 ? `<p class="miss-h">${t('need_list')}</p><p class="miss">${miss.map((c) => `<button data-cat="${c}">${t(c)}</button>`).join('')}</p>` : ''}
    ${m ? `<div class="meters">${m}</div>` : ''}
    <h2 class="fps-h">${t('fps_t')}</h2>
    ${f ? `<div class="seg res" role="group">${['Full HD', '2K', '4K'].map((x, i) => `<button data-res="${i}" aria-pressed="${i === res}">${x}</button>`).join('')}</div>
    <ul class="fps">${f.map((g) => `<li><span>${g.name}<small>${t('lim_' + g.lim)}</small></span><b>≈${g.fps}</b><i><u style="width:${Math.min(100, (g.fps / top) * 100)}%"></u></i></li>`).join('')}</ul><p class="fine">${t('fps_note')}</p>` : `<p class="empty">${t('fps_none')}</p>`}`;
}

// ── Оң жақ: модель таңдау ──────────────────────────────────────────────
const FILTERS = {
  cpu: [['intel', 'Intel', (x) => x.brand === 'intel'], ['amd', 'AMD', (x) => x.brand === 'amd']],
  board: ['LGA1700', 'LGA1851', 'AM4', 'AM5'].map((s) => [s, s, (x) => x.socket === s]),
  gpu: [['nvidia', 'NVIDIA', (x) => x.vendor === 'nvidia'], ['amd', 'AMD', (x) => x.vendor === 'amd'], ['intel', 'Intel', (x) => x.vendor === 'intel']],
  ram: ['DDR4', 'DDR5'].map((s) => [s, s, (x) => x.type === s]),
  cooler: [['air', () => t('f_air'), (x) => x.type === 'air'], ['aio', () => t('f_aio'), (x) => x.type === 'aio'], ['box', () => t('f_box'), (x) => x.type === 'box']],
  mouse: [['wl', () => t('s_wl'), (x) => x.wireless], ['wire', () => t('s_wire'), (x) => !x.wireless]],
  headset: [['wl', () => t('s_wl'), (x) => x.wireless], ['wire', () => t('s_wire'), (x) => !x.wireless]],
  keyboard: [['mech', () => t('s_mech'), (x) => x.sw === 'mech'], ['mag', () => t('s_mag'), (x) => x.sw === 'mag']],
  case: [['black', () => t('black'), (x) => x.color === 'black'], ['white', () => t('white'), (x) => x.color === 'white']],
};
function card(it, f) {
  const on = build[it.cat] === it.id, no = f.level === 'err' && !on, sw = no && swapFor(build, it), pr = !no && CATS.some((c) => c !== it.cat && build[c] && proven(it, byId[build[c]]));
  const why = f.list.filter((x) => (no ? x.level === 'err' : true)).map((x) => `<span class="why ${x.level}">${checkText(x)}</span>`).join('');
  return `<li class="card ${on ? 'on' : ''} ${no ? 'no' : ''}"><button class="hit" ${no && !sw ? 'disabled' : ''} data-put="${it.id}" aria-pressed="${on}">
    <span class="ph">${img(it)}</span><span class="tx"><b>${nm(it)}</b><span class="sp">${spec(it).map((s) => `<i>${s}</i>`).join('')}</span>${why}${on ? `<span class="why in">${t('placed')}</span>` : pr && !why ? `<span class="why shop">${t('shop_used')}</span>` : ''}
    <span class="ft"><strong>${money(it.price)}</strong><span class="act">${on ? '' : no ? (sw ? t('swap') : '') : t('put')}</span></span>${no && !sw ? `<span class="why">${t('noswap')}</span>` : ''}</span></button>
    ${on ? `<button class="rm" data-rm="${it.cat}">${t('remove')}</button>` : ''}</li>`;
}
function viewPick() {
  const fl = FILTERS[cat], ff = fl?.find((x) => x[0] === filter)?.[2] || (() => true);
  const all = DB[cat].filter(ff).map((it) => [it, fit(build, it)]).sort((a, b) => a[0].price - b[0].price);
  const ok = all.filter(([it, f]) => f.level !== 'err' || build[cat] === it.id), no = all.filter((x) => !ok.includes(x)), ad = advise(build, cat);
  const why = ad && t('w_' + (ad.why[0] === 'ram_am5' && ad.item.mhz !== 6000 ? 'ram_size' : ad.why[0]), { p: ad.why[0] === 'ram_am5' ? ad.item.size : ad.why[1] });
  return `<div class="pick-h"><button class="back" data-cat="">${I.back}${t('back_checks')}</button><h2>${t(cat + 's')}</h2>
    ${fl ? `<div class="chips"><button data-f="all" aria-pressed="${filter === 'all'}">${t('all')}</button>${fl.map((x) => `<button data-f="${x[0]}" aria-pressed="${filter === x[0]}">${typeof x[1] === 'function' ? x[1]() : x[1]}</button>`).join('')}</div>` : ''}</div>
    ${ad && ad.item.id !== build[cat] && filter === 'all' ? `<button class="adv" data-put="${ad.item.id}"><span class="ph">${img(ad.item)}</span><span class="tx"><small>${I.bulb}${t('advise')}</small><b>${nm(ad.item)}</b><span>${why}</span></span><strong>${money(ad.item.price)}</strong></button>` : ''}
    <ul class="cards">${ok.map(([it, f]) => card(it, f)).join('')}</ul>
    ${no.length ? `<h3>${t('nofit', { n: no.length })}</h3><ul class="cards">${no.map(([it, f]) => card(it, f)).join('')}</ul>` : ''}`;
}
let shownCat;
function draw_() {
  const list = check(build), p = $('#pick'), y = shownCat === cat ? p.scrollTop : 0; shownCat = cat;
  drawList(list); drawStatus(list); p.innerHTML = cat ? viewPick() : viewChecks(list); p.scrollTop = y;
  document.querySelectorAll('[data-view]').forEach((b) => { b.setAttribute('aria-pressed', b.dataset.view === (apart ? '1' : setup ? '2' : '0')); if (b.dataset.view === '2') b.hidden = !store.extra(build); if (b.dataset.view === '1') b.hidden = store.count(build) < 2; });
  $('#zone').hidden = store.count(build) < 8 || worst(list) === 'err'; $('#zone').href = zone();
  $('[data-act=light]').setAttribute('aria-pressed', day);
  $('#dots').innerHTML = ['violet', 'magenta', 'ice', 'mint', 'rainbow'].map((c) => `<button data-rgb="${c}" class="${c}" aria-pressed="${c === color}" aria-label="${t('c_' + c)}" title="${t('c_' + c)}"></button>`).join('');
  $('#hint').textContent = t(matchMedia('(pointer: coarse)').matches ? 'drag_m' : 'drag'); labels(); ahead();
}
function open(c, focus = true) {
  cat = c || null; filter = 'all'; if (cat && apart) { apart = false; document.body.classList.remove('apart'); stage?.rig.setSpread(0); }
  if (setup && cat) { setup = false; if (stage) stage.setup = false; }
  stage?.rig.setFocus(cat); stage?.reframe(); draw_(); sheet(false);
  if (focus) { $('#pick').focus({ preventScroll: true }); } $('#tabs [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
}

// ── Бөлшектелген көріністегі белгілер ──────────────────────────────────
const LB = $('#labels');
function labels() { LB.innerHTML = CATS.filter((c) => build[c]).map((c) => `<button data-cat="${c}"><b>${t(c + '_s')}</b><span>${byId[build[c]].mark || byId[build[c]].chip || byId[build[c]].name}</span></button>`).join(''); }
function place(s) {
  const on = s.rig.spread > 0.72; if (LB.hidden === on) LB.hidden = !on; if (!on) return; LB.classList.toggle('tight', !s.rig.wide);
  const free = { l: s.inset.l + 8, r: s.w - s.inset.r - 8 };
  for (const b of LB.children) { const c = b.dataset.cat, p = s.under(c); if (!p) { b.hidden = true; continue; } const w = b.offsetWidth / 2; b.style.transform = `translate(${Math.round(Math.max(free.l + w, Math.min(free.r - w, p.x)))}px,${Math.round(p.y)}px) translate(-50%,0)`; }
}

// ── Фотозонаға дайындық: жинақ толық болып, адам кідіргенде сахна бөлек ағында алдын ала құрылады ──
let prepT, prepK, stopPrep = () => {};
function ahead() {
  if (!stage || (navigator.deviceMemory || 4) < 3) return; const full = !$('#zone').hidden, k = full ? JSON.stringify(build) : ''; if (k === prepK) return; prepK = k; clearTimeout(prepT);
  import('./three/pack.js').then(({ prep }) => { stopPrep = () => prep(null); stopPrep(); if (full) prepT = setTimeout(() => prep({ ids: build }), 2200); });
  if (full && !document.head.querySelector('[rel=prefetch]')) for (const [h, as] of [['css/photo.css', 'style'], ['js/photo-page.js', 'script'], ['js/three/trace.js', 'script'], ['js/three/photo-build.js', 'script']]) document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: h, as }));
}

addEventListener('pagehide', () => { clearTimeout(prepT); prepK = null; stopPrep(); }); // бет жабылса, дайындық тоқтап, дерекқор босайды

// ── Терезелер мен батырмалар ───────────────────────────────────────────
function sheet(v) { document.body.classList.toggle('sheet', v ?? !document.body.classList.contains('sheet')); }
function openAuto() {
  const d = $('#auto'), f = $('#auto-f'), st = { task: 'esports', budget: 700000, brand: 'any', color: 'any' };
  const radio = (n, o) => `<div class="opts" role="radiogroup">${o.map(([v, l]) => `<label><input type="radio" name="${n}" value="${v}" ${st[n] === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  f.innerHTML = `<h2 id="auto-h">${t('auto_t')}</h2>
    <fieldset><legend>${t('task')}</legend>${radio('task', ['esports', 'aaa', 'work', 'office'].map((k) => [k, t('t_' + k)]))}</fieldset>
    <label class="rng"><span>${t('budget')}</span><output></output><input type="range" name="budget" min="300000" max="3500000" step="10000" value="${st.budget}"></label>
    <div class="two"><fieldset><legend>${t('platform')}</legend>${radio('brand', [['any', t('any')], ['intel', 'Intel'], ['amd', 'AMD']])}</fieldset><fieldset><legend>${t('color')}</legend>${radio('color', [['any', t('any_c')], ['black', t('black')], ['white', t('white')]])}</fieldset></div>
    <div class="prev"></div><div class="dlg-row"><button class="btn violet" value="go">${t('auto_go')}</button><button class="btn line" value="no" formnovalidate>${t('cancel')}</button></div><p class="fine">${t('replace_all')}</p>`;
  let r; const upd = () => {
    const v = Object.fromEntries(new FormData(f)); v.budget = +v.budget; f.querySelector('output').textContent = money(v.budget); r = autoBuild(v);
    if (!r) { let m = null; for (let b = v.budget + 20000; b <= 900000 && !m; b += 20000) m = autoBuild({ ...v, budget: b }); f.querySelector('.prev').innerHTML = `<p class="empty">${t('auto_none', { p: m ? money(m.cost) : '—' })}</p>`; }
    else f.querySelector('.prev').innerHTML = `<div class="pv">${CATS.filter((c) => r.build[c]).map((c) => `<span title="${byId[r.build[c]].name}">${img(byId[r.build[c]])}<small>${byId[r.build[c]].mark || byId[r.build[c]].chip || byId[r.build[c]].name}</small></span>`).join('')}</div><p class="sw-sum">${t('total')}: <b>${money(r.cost)}</b></p>`;
    f.querySelector('[value=go]').disabled = !r;
  };
  let tm; f.oninput = (e) => { f.querySelector('output').textContent = money(+f.budget.value); clearTimeout(tm); tm = setTimeout(upd, e.target.type === 'range' ? 140 : 0); };
  d.onclose = () => { if (d.returnValue === 'go' && r) { cat = null; stage?.rig.setFocus(null); commit({ ...build, ...r.build }, t('swapped')); } d.returnValue = ''; };
  upd(); d.showModal();
}
addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.put) return choose(D.put);
  if (D.rm) return commit({ ...build, [D.rm]: null }, t('done_rm', { p: byId[build[D.rm]].name }));
  if (D.cat !== undefined) return open(D.cat);
  if (D.f) { filter = D.f; return draw_(); }
  if (D.pre) { const x = BUILDS.find((y) => y.id === D.pre); color = x.rgb; stage?.setRgb(color); cat = null; return commit({ ...build, ...x.parts }, t('swapped')); }
  if (D.res) { res = +D.res; return draw_(); }
  if (D.view) { apart = D.view === '1'; setup = D.view === '2'; if (stage) stage.setup = setup; document.body.classList.toggle('apart', apart); cat = null; stage?.rig.setFocus(null); stage?.rig.setSpread(apart ? 1 : 0); stage?.reframe(); return draw_(); }
  if (D.rgb) { color = D.rgb; try { localStorage.setItem('fps-rgb', color); } catch {} stage?.setRgb(color); return draw_(); }
  switch (D.act) {
    case 'light': day = !day; stage?.setDay(day ? 1 : 0); document.body.classList.toggle('day', day); return draw_();
    case 'tl': return stage?.turn(-0.6); case 'tr': return stage?.turn(0.6);
    case 'checks': return open(null); case 'sheet': return sheet(); case 'auto': sheet(false); return openAuto();
    case 'clear': cat = 'cpu'; stage?.rig.setFocus(null); commit(store.empty(), t('cleared')); return sheet(false);
    case 'copy': return toast((await copy(message(build))) ? t('copied') : t('copy_fail'));
    case 'link': return toast((await copy(store.link(build))) ? t('link_copied') : t('copy_fail'));
  }
});
// Сайттың басқа бетіне өтерде жинақ сақталады: сілтемемен ашылғаны да каталог пен фотозонаға жетеді, «артқа» қайтқанда өзгерісімен шығады
for (const n of ['click', 'auxclick']) addEventListener(n, (e) => { const a = e.target.closest('a[href]'); if (a && a.host === location.host && a.target !== '_blank') { store.save(build); if (n === 'click') history.replaceState(null, '', location.pathname); } }, true);
store.onReturn((b) => { build = b; stage?.rig.set(build); stage?.reframe(); draw_(); });
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { if (document.body.classList.contains('sheet')) sheet(false); else if (cat) open(null); } });
onLang(() => draw_()); draw_(); paint();

// ── 3D ─────────────────────────────────────────────────────────────────
const no3d = () => { document.body.classList.add('no3d'); const p = document.createElement('p'); p.className = 'no3d-t'; p.textContent = t('no3d'); $('#stage').append(p); };
const inset = () => stage && stage.setInset(phone.matches ? { l: 0, r: 0, t: 4, b: 56 } : { l: $('.list').offsetWidth, r: $('#pick').offsetWidth, t: 64, b: 128 });
try {
  const { Stage } = await import('./three/stage.js');
  await new Promise((r) => setTimeout(r)); // алдымен тізім көрінсін
  stage = new Stage($('#scene'), { onPick: (c) => open(c, false), onFrame: place, head: phone.matches ? 0.5 : 1.7 });
  window.stage = stage; revive($('#scene'), { before: () => store.save(build), failed: () => no3d() }); $('#scene').addEventListener('pointerdown', () => $('#hint').classList.add('off'), { once: true }); stage.setRgb(color, true); stage.rig.set(build, { instant: calm.matches || q.has('still') }); inset(); stage.reframe(true); addEventListener('resize', inset);
  await stage.ready(); if (cat) { stage.rig.setFocus(cat); stage.reframe(); } stage.wake();
  document.body.classList.add('live'); ahead();
} catch (err) { console.error(err); no3d(); }
if (q.has('auto')) openAuto();
window.__ready = true;
