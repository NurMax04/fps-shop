// 150-дей жинақта 3D бөлшектердің бір-бірінен өтуін тексеру (сервер 8810 портында қосулы болсын): node tools/overlap.mjs
// Қалыпты жанасулар (плата мен корпус, карта мен слот) саналмайды. CH160-та қуат блогы платаның шетін жабады: корпустың нақты өлшемі солай, көзге көрінбейді
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DB } from '../js/data.js';
const js = readFileSync('test/overlap.page.js', 'utf8').replace(/^\/\/.*\n/, ''), gpus = ['rtx5070ti-gps', 'rtx5060-inf2', 'rtx5090-astral', 'rtx5070-ventus'], list = [];
for (const c of DB.case) for (const f of c.boards.slice(-2)) { DB.cooler.forEach((k, i) => list.push([c.id, f, k.id, gpus[i % 4]])); list.push([c.id, f, 'ag400', 'rtx5080-fe']); }
const file = join(tmpdir(), `fps-overlap-${process.pid}.json`);
writeFileSync(file, JSON.stringify([0, 1, 2, 3].map((i) => ({ url: (process.env.BASE || 'http://localhost:8810/') + 'clean.html', w: 600, h: 400, wait: 5000, steps: [{ eval: js.replace('LIST', JSON.stringify(list.filter((_, n) => n % 4 === i))) }] }))));
process.exit(spawnSync(process.execPath, ['tools/shoot.mjs', file], { stdio: 'inherit', env: { ...process.env, LIMIT: '60000' } }).status);
