import { CATS, DB, byId, BUILDS, SHOP } from './data.js';
import { t, money, day, onLang, paint } from './i18n.js';
import * as i18n from './i18n.js';
import { I, img, header, wa, fonts } from './ui.js';
const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 940px)');
header('home'); $('#wa').href = wa(); $('#ig').href = SHOP.instagram;
const show = BUILDS.find((b) => b.id === 'mazhor');

function draw() {
  $('#feed').innerHTML = BUILDS.map((b) => {
    const p = b.price ? t(b.withSetup ? 'b_setup' : 'b_price', { p: `<b>${money(b.price)}</b>`, d: day(b.priceDate || b.date) }) : t('b_noprice');
    return `<article><a class="pic" href="build.html?preset=${b.id}" aria-label="${t('b_open')}: ${b.title[i18n.lang]}"><img src="img/builds/${b.id}.webp" alt="" width="720" height="960" loading="lazy" decoding="async"></a>
      <div class="cap"><h3>${b.title[i18n.lang]}</h3><ol>${CATS.map((c) => `<li>${byId[b.parts[c]].name}</li>`).join('')}</ol><p class="cost">${p}</p>
      <div class="acts"><a class="btn violet" href="build.html?preset=${b.id}">${t('b_open')}</a><a class="post" href="${b.post}" target="_blank" rel="noopener">${t('b_post')}</a></div></div></article>`;
  }).join('');
  const min = (l) => Math.min(...l.map((x) => x.price));
  $('#socks').innerHTML = [['LGA1700', 'Intel'], ['LGA1851', 'Intel'], ['AM4', 'AMD'], ['AM5', 'AMD']].map(([s, m]) => {
    const c = DB.cpu.filter((x) => x.socket === s), b = DB.board.filter((x) => x.socket === s), mem = [...new Set(b.map((x) => x.mem))].sort(), hero = byId[{ LGA1700: 'i5-14600kf', LGA1851: 'u7-265kf', AM4: 'r7-5700x3d', AM5: 'r7-9800x3d' }[s]];
    const from = Math.min(...mem.map((k) => min(c) + min(b.filter((x) => x.mem === k)) + min(DB.ram.filter((x) => x.type === k))));
    return `<a class="sock ${m.toLowerCase()}" href="build.html?socket=${s}">${img(hero)}<h3><small>${m}</small>${s}</h3><dl><div><dt>${t('p_mem')}</dt><dd>${mem.join(' / ')}</dd></div><div><dt>${t('p_cpus')}</dt><dd>${c.length}</dd></div><div><dt>${t('p_boards')}</dt><dd>${b.length}</dd></div><div><dt>${t('p_from')}</dt><dd>${money(from)}</dd></div></dl><p>${t('p_from_n')}</p><span class="go">${t('p_go', { p: s })}</span></a>`;
  }).join('');
  $('#labels').innerHTML = CATS.map((c) => `<a href="build.html?preset=${show.id}&cat=${c}">${t(c + '_s')}</a>`).join('');
}
onLang(draw); draw(); paint();

const hero = $('#hero'), split = $('#split'), LB = $('#labels'), intro = $('#intro'); let stage, p = 0;
const ease = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
function scroll() {
  const run = intro.offsetHeight - innerHeight; p = calm.matches ? (scrollY > run * 0.5 ? 1 : 0) : ease(scrollY / run, 0.08, 0.72);
  const a = 1 - ease(p, 0, 0.32), b = ease(p, 0.72, 0.96); hero.style.opacity = a; hero.style.visibility = a < 0.02 ? 'hidden' : 'visible'; hero.style.transform = `translateY(${(1 - a) * -30}px)`; split.style.opacity = b; split.style.visibility = b < 0.02 ? 'hidden' : 'visible';
}
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); scroll();
try {
  const [{ Stage }] = await Promise.all([import('./three/stage.js'), fonts()]);
  const a = () => (phone.matches ? { l: 0, r: 0, t: 60, b: Math.round(innerHeight * 0.44) } : { l: Math.round(innerWidth * 0.4), r: 20, t: 40, b: 20 }), b = () => (phone.matches ? { l: 0, r: 0, t: 170, b: 40 } : { l: 0, r: 0, t: 150, b: 50 });
  stage = window.stage = new Stage($('#scene'), {
    hold: true, touch: 'pan-y', wheel: false, head: phone.matches ? 0.9 : 1.5,
    onPick: (c) => { if (p > 0.7) location.href = `build.html?preset=${show.id}&cat=${c}`; },
    onStep: () => stage.scrub(p, a(), b()),
    onFrame: (s) => {
      const on = p > 0.8; if (LB.hidden === on) LB.hidden = !on; if (!on) return;
      [...LB.children].forEach((el, i) => { const q = s.under(CATS[i]); if (q) { const w = el.offsetWidth / 2; el.style.transform = `translate(${Math.round(Math.max(8 + w, Math.min(s.w - 8 - w, q.x)))}px,${Math.round(q.y)}px) translate(-50%,0)`; } });
    },
  });
  stage.setRgb(show.rgb, true); stage.rig.set(show.parts, { instant: true, lazy: true }); stage.scrub(p, a(), b()); Object.assign(stage.view, stage.want);
  await stage.ready(); stage.wake(); document.body.classList.add('live');
} catch (e) { console.error(e); document.body.classList.add('no3d'); }
window.__ready = true;
