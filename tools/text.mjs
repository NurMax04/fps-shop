// Беттің алғашқы мәтіні: орысша жолдарды js/i18n.js-тен HTML ішіне жазады, скрипт жүктелгенше бет бос тұрмайды.
// i18n.js өзгерген сайын: node tools/text.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
globalThis.localStorage = { getItem: () => null }; globalThis.location = { search: '' };
const { t } = await import('../js/i18n.js'), esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const f of readdirSync('.').filter((x) => x.endsWith('.html'))) {
  const a = readFileSync(f, 'utf8'); let b = a.replace(/(<(\w+)\b[^>]*\bdata-t="(\w+)"[^>]*>)[^<]*(<\/\2>)/g, (m, o, _, k, c) => o + esc(t(k)) + c);
  const k = /<body[^>]*data-title="(\w+)"/.exec(b)?.[1]; if (k) b = b.replace(/<title>[^<]*<\/title>/, `<title>${esc(t(k))}</title>`);
  if (a !== b) { writeFileSync(f, b); console.log('жаңарды', f); }
}
