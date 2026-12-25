// Беттерге ортақ бөліктер: белгілер, сипаттама жолдары, хабарлама мәтіні, шапка
import { CATS, ALL, byId, SHOP } from './data.js';
import { t, money, setLang, paint } from './i18n.js';
import { total } from './advisor.js';
import { svg } from './logo.js';
export const I = {
  ok: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor"/><path d="M5.8 10.3l2.8 2.8 5.6-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  warn: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l8.8 15.6a1 1 0 0 1-.9 1.5H2.1a1 1 0 0 1-.9-1.5z" fill="currentColor"/><path d="M10 7.4v4.6M10 15v.2" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/></svg>',
  cam: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4.500l1.200-1.700h3.600L13 4.500h3.500A1.500 1.500 0 0 1 18 6v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 2 15V6a1.500 1.500 0 0 1 1.500-1.500z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="10" cy="10.300" r="3.200" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  err: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor"/><path d="M6.8 6.8l6.4 6.4M13.2 6.8l-6.4 6.4" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/></svg>',
  x: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  back: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lamp: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6" fill="currentColor"/><path d="M10 1.800v2.200M10 16v2.200M1.800 10H4M16 10h2.200M4.200 4.200l1.600 1.600M14.200 14.200l1.600 1.600M15.800 4.200l-1.600 1.600M5.800 14.200l-1.600 1.600" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  bulb: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2a5.6 5.6 0 0 0-3.2 10.2c.7.5 1 1.1 1 1.8h4.4c0-.7.3-1.3 1-1.8A5.6 5.6 0 0 0 10 2zM7.8 16h4.4M8.6 18h2.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tl: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8.5C6 5.6 9 4.6 12 5.6c3.6 1.2 5 5 3.4 8M4 8.5V4M4 8.5h4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tr: '<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 8.500C14 5.6 11 4.6 8 5.6c-3.6 1.2-5 5-3.4 8M16 8.500V4M16 8.500h-4.500" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
export const img = (it, cls = '') => `<img class="${cls}" src="img/parts/${it.id}.webp" alt="" width="220" height="220" loading="lazy" decoding="async">`;
// Модель атауы сызықшадан үзілмесін
export const nm = (it) => it.name.split(' ').map((w) => (w.includes('-') || w.includes('/') ? `<span class="nb">${w}</span>` : w)).join(' ');
const ap = (it, s) => (it.approx ? '≈ ' : '') + s;
export function spec(it) {
  const T = (k, a, b) => t(k, { a, b });
  return {
    cpu: () => [it.socket, T('s_cores', it.cores, it.threads), T('s_boost', it.boost), it.igpu ? t('s_igpu') : t('s_noigpu')],
    board: () => [it.socket, it.mem, it.form, it.chipset, T('s_slots', it.slots)],
    gpu: () => [T('s_gb', it.vram), ap(it, T('s_len', it.len)), T('s_w', it.power)],
    ram: () => [it.type, T('s_mhz', it.mhz), 'CL' + it.cl, t('s_sticks')],
    ssd: () => [`PCIe ${it.gen}.0`, T('s_read', it.read)],
    psu: () => [T('s_w', it.w), it.cert === '80+' ? '80 Plus' : '80 Plus ' + it.cert, ...(it.modular ? [t('s_mod')] : [])],
    cooler: () => (it.type === 'aio' ? [T('s_rad', it.rad), T('s_tdp', it.tdp)] : [T('s_h', it.h), T('s_tdp', it.tdp), ...(it.sockets.length < 4 ? [it.sockets.join(', ')] : [])]),
    monitor: () => [`${it.diag}"`, it.tag, `${it.hz} Hz`, it.panel],
    keyboard: () => [it.size + '%', t('s_' + it.sw), t(it.wireless ? 's_wl' : 's_wire')], mouse: () => [ap(it, T('s_g', it.g)), t('s_' + it.shape), t(it.wireless ? 's_wl' : 's_wire')], headset: () => [t(it.wireless ? 's_wl' : 's_wire'), T('s_g', it.g)], pad: () => [`${it.w}×${it.d} ${t('s_mm')}`, T('s_thick', it.h)],
    case: () => [it.boards.at(-1), ap(it, T('s_gpu', it.gpu)), T('s_cool', it.cooler)],
  }[it.cat]();
}
export const checkText = (c) => t(`chk_${c.code}_${c.level}`, { ...c.p, spot: c.p.spot ? t('spot_' + c.p.spot) : '' });
export function message(b) { // дүкен постындағыдай нөмірленген тізім
  const l = ALL.filter((c) => b[c]).map((c, i) => `${i + 1}. ${t(c)}: ${byId[b[c]].name}${c === 'ram' ? ` ${byId[b[c]].type}-${byId[b[c]].mhz}` : ''}`);
  return `${t('msg_hi')}\n\n${l.join('\n')}\n\n${t('msg_total', { p: money(total(b)) })}\n${t('msg_ask')}`;
}
export const wa = (text) => `https://wa.me/${SHOP.phone}${text ? '?text=' + encodeURIComponent(text) : ''}`;
export function header(page) {
  const el = document.querySelector('[data-header]'); if (!el) return;
  const a = (h, k, p) => `<a href="${h}" ${page === p ? 'aria-current="page"' : ''} data-t="${k}"></a>`;
  el.innerHTML = `<a class="brand" href="index.html" aria-label="FPS SHOP">${svg()}</a>
    <nav>${a('build.html', 'nav_build', 'build')}${a('parts.html', 'nav_parts', 'parts')}${a('clean.html', 'nav_clean', 'clean')}</nav>
    <div class="langs" role="group" aria-label="Тіл / Язык"><button data-lang="ru">RU</button><button data-lang="kk">ҚАЗ</button></div>`;
  el.addEventListener('click', (e) => { const l = e.target.closest('[data-lang]'); if (l) setLang(l.dataset.lang); });
  paint();
}
let tm; export function toast(text, action) {
  let el = document.getElementById('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.innerHTML = ''; const s = document.createElement('span'); s.textContent = text; el.append(s);
  if (action) { const b = document.createElement('button'); b.textContent = action.label; b.onclick = () => { el.classList.remove('on'); action.run(); }; el.append(b); }
  requestAnimationFrame(() => el.classList.add('on')); clearTimeout(tm); tm = setTimeout(() => el.classList.remove('on'), action ? 7000 : 3000);
}
export async function copy(s) { try { await navigator.clipboard.writeText(s); return true; } catch { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok; } }
export const fonts = () => Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 20px Onest`, 'AЯқ'))).catch(() => {});

// Бірге ауыстыру терезесі (конструктор мен каталогта ортақ)
export function askSwap(build, it, r, ok) {
  let d = document.getElementById('swap'); if (!d) { d = document.createElement('dialog'); d.id = 'swap'; d.setAttribute('aria-labelledby', 'swap-h'); d.innerHTML = '<div id="swap-b"></div>'; document.body.append(d); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
  const diff = total(r.build) - total(build);
  d.firstElementChild.innerHTML = `<h2 id="swap-h">${t('swap_t', { p: it.name })}</h2><p>${t('swap_d')}</p>
    <ul class="swaps">${r.changes.map((c) => `<li><span class="sw-c">${t(c.cat)}</span><span class="sw-a">${img(c.from)}<s>${c.from.name}</s></span><span class="sw-b">${img(c.to)}<span><b>${c.to.name}</b><small>${money(c.to.price)}</small></span></span></li>`).join('')}</ul>
    <p class="sw-sum">${t('total')}: <b>${money(total(r.build))}</b> <span>${diff >= 0 ? '+' : '−'}${money(Math.abs(diff))}</span></p>
    <div class="dlg-row"><button class="btn violet" data-go>${t('swap_go')}</button><button class="btn line" data-no>${t('cancel')}</button></div>`;
  d.querySelector('[data-go]').onclick = () => { d.close(); ok(r.build); }; d.querySelector('[data-no]').onclick = () => d.close();
  d.showModal();
}

// Телефон 3D-ні жадтан шығарып жіберсе (қосымша фонда тұрғанда жиі болады), бет өзі қайта ашылады. Қатарынан үш реттен артық емес
export function revive(canvas, { before, failed }) {
  const N = 'fps-gl', left = () => { try { return 3 - (+sessionStorage.getItem(N) || 0); } catch { return 0; } }; let done = false;
  const again = () => { if (done) return; if (document.hidden) return addEventListener('visibilitychange', again, { once: true }); done = true; try { sessionStorage.setItem(N, 4 - left()); } catch {} before?.(); location.reload(); };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (left() <= 0) return failed(); canvas.addEventListener('webglcontextrestored', again, { once: true }); setTimeout(again, 2500); });
  setTimeout(() => { try { sessionStorage.removeItem(N); } catch {} }, 60000);
}
