// Каталог пен жинақ суреттерін модельдерден шығарады: node tools/export.mjs  (жергілікті сервер 8810 портында қосулы болуы керек)
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DB, CATS, BUILDS } from '../js/data.js';
const U = 'http://localhost:8810/tools/', out = process.cwd().replaceAll('\\', '/'), only = process.argv[2];
const jobs = [];
if (only !== 'builds') for (const g of [['cpu', 'board'], ['gpu', 'ram'], ['ssd', 'psu', 'cooler'], ['case']]) jobs.push({ url: U + 'render.html?s=440', w: 600, h: 400, steps: [{ saveAll: `JSON.stringify(Object.fromEntries(${JSON.stringify(g.flatMap((c) => DB[c].map((x) => x.id)))}.map((id) => ['${out}/img/parts/' + id + '.webp', shot(id)])))` }] });
if (only !== 'parts') for (const half of [BUILDS.slice(0, 3), BUILDS.slice(3)]) jobs.push({ url: U + 'stage.html?day=1&head=0.5', w: 720, h: 960, steps: half.flatMap((b) => [{ saveAll: `(async () => JSON.stringify({ '${out}/img/builds/${b.id}.webp': await photo(${JSON.stringify(b.id)}) }))()` }]) });
const f = join(tmpdir(), 'fps-export.json'); writeFileSync(f, JSON.stringify(jobs));
const r = spawnSync(process.execPath, ['tools/shoot.mjs', f], { stdio: 'inherit' }); process.exit(r.status);
