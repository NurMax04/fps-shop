// Басты бет: 3D жүктелмейді. Суреттер фотозонаның трассировкасымен алдын ала түсірілген.
import { CATS, DB, byId, BUILDS, SHOP } from './data.js';
import { t, money, day, onLang, paint, lang } from './i18n.js';
import { I, img, header, wa } from './ui.js';
const $ = (s) => document.querySelector(s); header('home'); $('#wa').href = wa(); $('#ig').href = SHOP.instagram;
function draw() {
  $('#feed').innerHTML = BUILDS.map((b) => `<article><a class="pic" href="build.html?preset=${b.id}" aria-label="${t('b_open')}: ${b.title[lang]}"><img src="img/builds/${b.id}.webp" alt="" width="720" height="900" loading="lazy" decoding="async"></a>
      <div class="cap"><h3>${b.title[lang]}</h3><p class="cost">${b.price ? t('b_price', { p: `<b>${money(b.price)}</b>`, d: day(b.priceDate || b.date) }) : t('b_noprice')}</p>
      <details><summary>${t('b_more')}</summary><ol>${[...CATS, 'monitor', 'keyboard', 'mouse', 'headset', 'pad'].filter((c) => b.parts[c]).map((c) => `<li>${byId[b.parts[c]].name}</li>`).join('')}</ol><a class="post" href="${b.post}" target="_blank" rel="noopener">${t('b_post')}</a></details>
      <a class="btn violet" href="build.html?preset=${b.id}">${t('b_open')}</a></div></article>`).join('');
  const min = (l) => Math.min(...l.map((x) => x.price));
  $('#socks').innerHTML = [['LGA1700', 'Intel'], ['LGA1851', 'Intel'], ['AM4', 'AMD'], ['AM5', 'AMD']].map(([s, m]) => {
    const c = DB.cpu.filter((x) => x.socket === s), b = DB.board.filter((x) => x.socket === s), mem = [...new Set(b.map((x) => x.mem))].sort(), hero = byId[{ LGA1700: 'i5-14600kf', LGA1851: 'u7-265kf', AM4: 'r7-5700x3d', AM5: 'r7-9800x3d' }[s]], from = Math.min(...mem.map((k) => min(c) + min(b.filter((x) => x.mem === k)) + min(DB.ram.filter((x) => x.type === k))));
    return `<a class="sock ${m.toLowerCase()}" href="build.html?socket=${s}">${img(hero)}<h3><small>${m}</small>${s}</h3><dl><div><dt>${t('p_mem')}</dt><dd>${mem.join(' / ')}</dd></div><div><dt>${t('p_cpus')}</dt><dd>${c.length}</dd></div><div><dt>${t('p_boards')}</dt><dd>${b.length}</dd></div><div><dt>${t('p_from')}</dt><dd>${money(from)}</dd></div></dl><p>${t('p_from_n')}</p><span class="go">${t('p_go', { p: s })}</span></a>`;
  }).join('');
  const L = $('#lights'), on = !L.classList.contains('dark'); $('#switch').innerHTML = I.lamp + `<span>${t(on ? 'light_off' : 'light_on')}</span>`; $('#switch').setAttribute('aria-pressed', on);
}
$('#switch').onclick = () => { const l = $('#lights'); l.classList.remove('wake'); l.classList.add('man'); l.classList.toggle('dark'); draw(); };
// Неон сурет толық жүктелгенде ғана «жанады»
const lit = $('.lit img'), wake = () => $('#lights').classList.add('wake'); lit.complete && lit.naturalWidth ? wake() : lit.addEventListener('load', wake, { once: true });
onLang(draw); draw(); paint(); window.__ready = true;
