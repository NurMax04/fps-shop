import { CATS, DB, byId } from './data.js';
import { fit } from './rules.js';
import { total, swapFor } from './advisor.js';
import { t, money, onLang, paint } from './i18n.js';
import * as store from './store.js';
import { img, nm, spec, checkText, header, toast, askSwap } from './ui.js';
const $ = (s) => document.querySelector(s); let build = store.load() || store.empty(), only = false; header('parts');
const commit = (b, msg) => { const prev = build; build = b; store.save(b); toast(msg, { label: t('undo'), run: () => { build = prev; store.save(prev); draw(); } }); draw(); };
function draw() {
  $('#sub').textContent = t('k_sub', { n: CATS.reduce((s, c) => s + DB[c].length, 0) }); const has = store.count(build);
  $('#side').innerHTML = CATS.map((c) => `<a href="#${c}">${build[c] ? img(byId[build[c]]) : '<i></i>'}<span>${t(c + 's')}</span><b>${DB[c].length}</b></a>`).join('');
  $('#all').innerHTML = CATS.map((c) => {
    const list = DB[c].map((it) => [it, fit(build, it)]).filter(([it, f]) => !only || f.level !== 'err' || build[c] === it.id).sort((a, b) => a[0].price - b[0].price);
    return `<section id="${c}"><h2>${t(c + 's')}</h2>${list.length ? `<ul>${list.map(([it, f]) => {
      const on = build[c] === it.id, no = f.level === 'err' && !on, bad = f.list.find((x) => x.level === 'err');
      return `<li class="${on ? 'on' : ''}"><button data-put="${it.id}" aria-pressed="${on}"><span class="ph">${img(it)}</span><b>${nm(it)}</b><span class="sp">${spec(it).map((s) => `<i>${s}</i>`).join('')}</span>${no ? `<span class="why">${checkText(bad)}</span>` : ''}<span class="ft"><strong>${money(it.price)}</strong><em>${on ? t('placed') : t('put')}</em></span></button></li>`;
    }).join('')}</ul>` : `<p class="none">${t('k_none')}</p>`}</section>`;
  }).join('');
  $('#mine').hidden = !has; $('#mine').innerHTML = `<span>${t('k_mine', { n: has })} <b>${money(total(build))}</b></span><em>${t('k_goto')}</em>`;
}
addEventListener('click', (e) => {
  const b = e.target.closest('[data-put]'); if (!b) return; const it = byId[b.dataset.put];
  if (build[it.cat] === it.id) return commit({ ...build, [it.cat]: null }, t('done_rm', { p: it.name }));
  const f = fit(build, it); if (f.level !== 'err') return commit({ ...build, [it.cat]: it.id }, t('done_put', { p: it.name }));
  const r = swapFor(build, it); if (r) askSwap(build, it, r, (n) => commit(n, t('swapped'))); else toast(checkText(f.list.find((x) => x.level === 'err')) + '. ' + t('noswap'));
});
$('#only').addEventListener('change', (e) => { only = e.target.checked; draw(); }); onLang(draw); draw(); paint();
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) document.querySelectorAll('#side a').forEach((a) => a.toggleAttribute('data-on', a.hash === '#' + x.target.id)); }), { rootMargin: '-30% 0px -65% 0px' });
const watch = () => document.querySelectorAll('#all section').forEach((s) => io.observe(s)); watch(); new MutationObserver(watch).observe($('#all'), { childList: true });
window.__ready = true;
