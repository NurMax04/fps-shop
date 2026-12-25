// Каталог: бөлімдер жабық тұрады, басқанда ғана ашылып, суреттері сол кезде жүктеледі
import { CATS, PERI, ALL, DB, byId } from './data.js';
import { fit } from './rules.js';
import { total, swapFor } from './advisor.js';
import { t, money, onLang, paint } from './i18n.js';
import * as store from './store.js';
import { img, nm, spec, checkText, header, toast, askSwap } from './ui.js';
const $ = (s) => document.querySelector(s); let build = store.load() || store.empty(), only = false; const open = new Set([location.hash.slice(1)].filter((c) => ALL.includes(c))); header('parts');
const commit = (b, msg) => { const prev = build; build = b; store.save(b); toast(msg, { label: t('undo'), run: () => { build = prev; store.save(prev); draw(); } }); draw(); };
const fits = (c) => DB[c].filter((it) => build[c] === it.id || fit(build, it).level !== 'err').length;
function body(c) {
  const list = DB[c].map((it) => [it, fit(build, it)]).filter(([it, f]) => !only || f.level !== 'err' || build[c] === it.id).sort((a, b) => a[0].price - b[0].price);
  return list.length ? `<ul>${list.map(([it, f]) => { const on = build[c] === it.id, bad = !on && f.list.find((x) => x.level === 'err'); return `<li class="${on ? 'on' : ''}"><button data-put="${it.id}" aria-pressed="${on}"><span class="ph">${img(it)}</span><b>${nm(it)}</b><span class="sp">${spec(it).map((s) => `<i>${s}</i>`).join('')}</span>${bad ? `<span class="why">${checkText(bad)}</span>` : ''}<span class="ft"><strong>${money(it.price)}</strong><em>${on ? t('placed') : t('put')}</em></span></button></li>`; }).join('')}</ul>` : `<p class="none">${t('k_none')}</p>`;
}
const row = (c) => { const l = DB[c], o = open.has(c), any = store.count(build), n = any && CATS.includes(c) ? fits(c) : 0; return `<section id="${c}" class="${o ? 'open' : ''}"><h3><button data-open="${c}" aria-expanded="${o}" aria-controls="b-${c}"><span class="pic">${img(byId[build[c]] || l[Math.min(l.length - 1, 3)])}</span><span class="nm">${t(c + 's')}<small>${build[c] ? byId[build[c]].name : n ? t('k_fit', { n, m: l.length }) : t('k_n', { n: l.length })}</small></span><span class="fr">${t('k_from', { p: money(Math.min(...l.map((x) => x.price))) })}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.500l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button></h3><div class="body" id="b-${c}" ${o ? '' : 'hidden'}>${o ? body(c) : ''}</div></section>`; };
function draw() {
  $('#sub').textContent = t('k_sub', { n: ALL.reduce((s, c) => s + DB[c].length, 0) }); $('#all').innerHTML = `<h2>${t('pc_parts')}</h2>${CATS.map(row).join('')}<h2>${t('peri')}</h2>${PERI.map(row).join('')}`;
  const n = store.count(build), x = store.extra(build); $('#mine').hidden = !(n + x); $('#mine').innerHTML = `<span>${t('k_mine', { n })} <b>${money(total(build))}</b></span><em>${t('k_goto')}</em>`;
}
addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]'); if (o) { const c = o.dataset.open, s = document.getElementById(c), b = s.querySelector('.body'), v = !open.has(c); v ? open.add(c) : open.delete(c); s.classList.toggle('open', v); o.setAttribute('aria-expanded', v); if (v) b.innerHTML = body(c); b.hidden = !v; if (!v) b.innerHTML = ''; return; }
  const b = e.target.closest('[data-put]'); if (!b) return; const it = byId[b.dataset.put];
  if (build[it.cat] === it.id) return commit({ ...build, [it.cat]: null }, t('done_rm', { p: it.name })); const f = fit(build, it); if (f.level !== 'err') return commit({ ...build, [it.cat]: it.id }, t('done_put', { p: it.name }));
  const r = swapFor(build, it); if (r) askSwap(build, it, r, (n) => commit(n, t('swapped'))); else toast(checkText(f.list.find((x) => x.level === 'err')) + '. ' + t('noswap'));
});
store.onReturn((b) => { build = b; draw(); }); $('#only').addEventListener('change', (e) => { only = e.target.checked; draw(); }); onLang(draw); draw(); paint(); if (open.size) document.getElementById([...open][0]).scrollIntoView(); window.__ready = true;
