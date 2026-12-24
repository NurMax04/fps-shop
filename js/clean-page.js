// Тазалауға жазылу: деректер ешқайда сақталмайды, дайын мәтін дүкеннің WhatsApp чатына ашылады
import { t, onLang, paint, day } from './i18n.js';
import { header, wa, toast } from './ui.js';
const $ = (s) => document.querySelector(s), iso = (d) => new Date(d - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), now = Date.now(); header('clean');
const st = { work: ['dust'], dev: 'pc', ours: false, city: 'ast', day: iso(now + 864e5), time: 'noon', name: '', note: '' };
function draw() {
  const pick = (type, n, o) => `<div class="opts">${o.map(([v, l]) => `<label><input type="${type}" name="${n}" value="${v}" ${[].concat(st[n]).includes(v) ? 'checked' : ''}><span>${t(l)}</span></label>`).join('')}</div>`;
  $('#f').innerHTML = `<fieldset><legend>${t('c_what')}</legend>${pick('checkbox', 'work', [['dust', 'c_dust'], ['paste', 'c_paste'], ['noise', 'c_noise'], ['check', 'c_check']])}</fieldset>
    <fieldset><legend>${t('c_dev')}</legend>${pick('radio', 'dev', [['pc', 'c_pc'], ['lap', 'c_lap']])}<label class="own"><input type="checkbox" name="ours" ${st.ours ? 'checked' : ''}><span>${t('c_ours')}</span></label><p class="free" ${st.ours ? '' : 'hidden'}>${t('c_free')}</p></fieldset>
    <fieldset><legend>${t('c_city')}</legend>${pick('radio', 'city', [['ast', 'c_ast'], ['akt', 'c_akt']])}</fieldset>
    <div class="two"><label class="fld"><span>${t('c_day')}</span><input type="date" name="day" min="${iso(now)}" max="${iso(now + 60 * 864e5)}" value="${st.day}" required></label><fieldset><legend>${t('c_time')}</legend>${pick('radio', 'time', [['am', 'c_am'], ['noon', 'c_noon'], ['eve', 'c_eve']])}</fieldset></div>
    <label class="fld"><span>${t('c_name')}</span><input name="name" autocomplete="given-name" maxlength="60" value="${st.name.replace(/"/g, '&quot;')}"></label>
    <label class="fld"><span>${t('c_note')}</span><textarea name="note" rows="2" maxlength="300" placeholder="${t('c_note_p')}"></textarea></label>
    <button class="btn violet">${t('c_send')}</button><p class="fine">${t('c_send_d')}</p>`; $('#f').note.value = st.note;
}
const read = () => { const d = new FormData($('#f')); Object.assign(st, Object.fromEntries(['dev', 'city', 'day', 'time', 'name', 'note'].map((k) => [k, d.get(k) || '']))); st.work = d.getAll('work'); st.ours = d.has('ours'); $('.free').hidden = !st.ours; };
$('#f').addEventListener('input', read);
export const text = () => [t('c_msg'), '', `${t('c_what')}: ${st.work.map((w) => t('c_' + w)).join(', ')}`, `${t('c_dev')}: ${t('c_' + st.dev)}`, ...(st.ours ? [t('c_ours_y')] : []), `${t('c_city')}: ${t('c_' + st.city)}`, `${t('c_day')}: ${day(st.day)}, ${t('c_' + st.time).toLowerCase()}`, ...(st.name.trim() ? [`${t('c_name')}: ${st.name.trim()}`] : []), ...(st.note.trim() ? [`${t('c_note')}: ${st.note.trim()}`] : [])].join('\n');
$('#f').addEventListener('submit', (e) => { e.preventDefault(); read(); if (!st.work.length) return toast(t('c_err')); open(wa(text()), '_blank', 'noopener'); });
onLang(draw); draw(); paint(); window.__msg = text;

// Шаң қабаты: саусақпен сүртіледі. Жай 2D кенеп, 3D емес
const cv = $('#dust'), c = cv.getContext('2d'), size = () => {
  const w = (cv.width = Math.round(cv.clientWidth * 0.75)), h = (cv.height = Math.round(cv.clientHeight * 0.75)); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(148,138,122,.62)'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, q = 12 + r() * 60, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(${r() > 0.5 ? '184,174,156' : '112,103,90'},${0.1 + r() * 0.14})`); g.addColorStop(1, 'rgba(150,140,124,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '222,214,198' : '86,78,68'},${0.2 + r() * 0.4})`; c.fillRect(r() * w, r() * h, 1 + r() * 1.4, 1 + r() * 1.4); }
  c.lineCap = 'round'; for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(214,206,190,.5)'; c.lineWidth = 0.8; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r() * 26 - 13, y + r() * 26 - 13, x + r() * 34 - 17, y + r() * 34 - 17); c.stroke(); }
}; size(); let W = cv.clientWidth; new ResizeObserver(() => { if (Math.abs(cv.clientWidth - W) > 4) { W = cv.clientWidth; size(); } }).observe(cv);
let p = null; const wipe = (x, y) => { const b = cv.getBoundingClientRect(), k = cv.width / b.width, X = (x - b.left) * k, Y = (y - b.top) * k; c.globalCompositeOperation = 'destination-out'; c.strokeStyle = 'rgba(0,0,0,.55)'; for (const q of [58, 40, 24]) { c.lineWidth = q; c.beginPath(); c.moveTo(p ? p[0] : X, p ? p[1] : Y); c.lineTo(X + 0.01, Y); c.stroke(); } p = [X, Y]; };
cv.addEventListener('pointerdown', (e) => { p = null; wipe(e.clientX, e.clientY); }); cv.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') wipe(e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) cv.addEventListener(n, () => (p = null)); window.__ready = true;
