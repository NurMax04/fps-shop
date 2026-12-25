// Сайт суреттерін модельдерден шығару. Сервер 8810 портында қосулы болсын.
//   node tools/export.mjs parts [mouse,headset]   — каталог суреттері;   node tools/export.mjs photo [аты] — трассировкамен түсірілген суреттер
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DB, ALL, BUILDS } from '../js/data.js';
const U = process.env.BASE || 'http://localhost:8810/', out = process.cwd().replaceAll('\\', '/'), [mode, only] = process.argv.slice(2), SET = 'preset=mazhor&add=pg27aqwp,aula-f75,superlight2,gprox2,gsr-se&rgb=ice';
const go = (jobs, limit) => { const f = join(tmpdir(), `fps-export-${process.pid}.json`); writeFileSync(f, JSON.stringify(jobs)); return spawnSync(process.execPath, ['tools/shoot.mjs', f], { stdio: 'inherit', env: { ...process.env, LIMIT: String(limit) } }).status; };
if (mode === 'parts') process.exit(go([['cpu', 'board', 'monitor'], ['gpu', 'ram', 'keyboard', 'mouse'], ['ssd', 'psu', 'cooler', 'headset'], ['case', 'pad']].map((g) => g.filter((c) => !only || only.split(',').includes(c))).filter((g) => g.length).map((g) => ({ url: U + 'tools/render.html?s=440', w: 600, h: 400, steps: [{ saveAll: `(async()=>{const o={};for(const id of ${JSON.stringify(g.flatMap((c) => DB[c].map((x) => x.id)))})o['${out}/img/parts/'+id+'.webp']=await shot(id);return JSON.stringify(o)})()` }] })), 60000));
const P = { // аты: [мекенжай, ені × биіктігі, үлгі саны]
  'home-on': [`${SET}&set=neon&format=wide&v=-3.1,2.75,0,0.05,0.12,12.6,7`, 1792 * 1008, 420], 'home-off': [`${SET}&set=off&format=wide&v=-3.1,2.75,0,0.05,0.12,12.6,7`, 1792 * 1008, 260],
  'home-on-m': [`${SET}&set=neon&format=post&v=-0.2,2.85,0,0,0.1,5.7,6.6`, 900 * 1125, 420], 'home-off-m': [`${SET}&set=off&format=post&v=-0.2,2.85,0,0,0.1,5.7,6.6`, 900 * 1125, 260],
  'photo-zone': ['preset=shymkent&set=gloss&rgb=magenta&format=wide&v=-0.2,2.6,0,0.02,0.09,9.4,5.4', 960 * 540, 420], clean: ['preset=work&set=day&rgb=ice&format=post&v=0,2.6,0,0,0.12,5.2,6', 900 * 1125, 420],
  ...Object.fromEntries(BUILDS.map((b) => ['builds/' + b.id, [`preset=${b.id}&set=day&rgb=${b.rgb}&format=post&nop&v=0,2.55,0,0,0.1,4.9,5.9`, 720 * 900, 420]])),
};
for (const [n, [q, px, spp]] of Object.entries(P)) if (!only || n === only || (only.endsWith('*') && n.startsWith(only.slice(0, -1)))) go([{ url: `${U}photo.html?${q}&px=${px}&spp=${spp}`, w: 1200, h: 900, wait: 30000, steps: [{ until: 'window.__done===true' }, { saveAll: `(tracer.show(tracer.full,1.5),JSON.stringify({'${out}/img/${n}.webp':document.querySelector('#shot').toDataURL('image/webp',.86)}))` }] }], 58000);
