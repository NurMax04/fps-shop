import test from 'node:test';
import assert from 'node:assert/strict';
import { DB, BUILDS, CATS, byId } from '../js/data.js';
import { check, fit, worst, radSpots } from '../js/rules.js';
import { swapFor, advise, autoBuild, total, fps } from '../js/advisor.js';

const hard = (b) => check(b).filter((x) => x.level === 'err' && !x.soft);
const base = BUILDS[0].parts;

test('каталог: id қайталанбайды, негізгі өрістер бар', () => {
  const all = CATS.flatMap((c) => DB[c]);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  for (const x of all) assert.ok(x.price > 0 && x.name, x.id);
});
test('дүкеннің барлық жинағы қатесіз өтеді', () => {
  for (const b of BUILDS) assert.deepEqual(hard(b.parts).map((x) => x.code), [], b.id);
});
test('Intel мен AMD араласпайды: әр процессор бөтен сокетті тақтаға тыйым алады', () => {
  let n = 0;
  for (const c of DB.cpu) for (const m of DB.board) {
    const bad = hard({ cpu: c.id, board: m.id }).some((x) => x.code === 'socket');
    assert.equal(bad, c.socket !== m.socket, `${c.id} + ${m.id}`); n++;
  }
  assert.equal(n, DB.cpu.length * DB.board.length);
});
test('DDR4 мен DDR5 араласпайды', () => {
  for (const m of DB.board) for (const r of DB.ram) assert.equal(hard({ board: m.id, ram: r.id }).some((x) => x.code === 'mem'), m.mem !== r.type);
});
test('Intel боксовый кулері AMD-ға келмейді, керісінше де', () => {
  assert.equal(fit({ cpu: 'r5-7500f' }, byId['box-intel']).level, 'err');
  assert.equal(fit({ cpu: 'i5-14400f' }, byId['box-amd']).level, 'err');
});
test('өлшемдер: RTX 5090 S900 корпусына сыймайды, O11-ге сияды', () => {
  assert.equal(fit({ case: 's900' }, byId['rtx5090-astral']).level, 'err');
  assert.equal(fit({ case: 'o11mini' }, byId['rtx5090-astral']).level, 'ok');
});
test('RT620 S900-ге «впритык»: ескерту, тыйым емес, дүкен жинаған', () => {
  const r = check(base).find((x) => x.code === 'tall');
  assert.equal(r.level, 'warn'); assert.equal(r.proven, 'fullhd');
});
test('ATX тақта mATX корпусқа, 360 радиатор кішкентай корпусқа кірмейді', () => {
  assert.equal(fit({ case: 'm100a' }, byId['msi-b760-p-d4']).level, 'err');
  assert.deepEqual(radSpots(byId.m100a, 360), []);
  assert.equal(fit({ case: 'm100a' }, byId.vistek360).level, 'err');
});
test('360 радиатор C60 корпусында алдыға тұрады да, ұзын видеокартаға орын қалдырмайды', () => {
  const b = { case: 'c60b', cooler: 'vistek360', gpu: 'rtx5070ti-gps' }, lv = (x) => check(x).find((c) => c.code === 'radgpu')?.level;
  assert.equal(lv(b), 'err'); assert.equal(lv({ ...b, cooler: 'le520' }), undefined); assert.equal(lv({ ...b, gpu: 'rtx5060-inf2' }), undefined); assert.equal(lv({ ...b, case: 'o11mini' }), undefined);
});
test('Noctua D15 биік жадпен көтеріледі', () => {
  const b = { cooler: 'nhd15', ram: 'trident-64', case: 'ch160' }, lv = (x) => check(x).find((c) => c.code === 'tallram')?.level;
  assert.equal(lv(b), 'err'); assert.equal(lv({ ...b, ram: 'blade-32-6000' }), 'ok'); assert.equal(lv({ ...b, cooler: 'ag400' }), undefined);
});
test('әлсіз блок: 5080 пен 500 Вт тыйым', () => {
  assert.equal(fit({ cpu: 'r7-9800x3d', gpu: 'rtx5080-fe' }, byId.pf500).level, 'err');
});
test('видеосыз F-процессор: сурет болмайды деген ескерту', () => {
  assert.ok(check({ cpu: 'i5-14400f' }).some((x) => x.code === 'picture' && x.level === 'err'));
  assert.ok(check({ cpu: 'i5-12400' }).some((x) => x.code === 'picture' && x.level === 'ok'));
});
test('бірге ауыстыру: нәтиже әрқашан қатесіз, процессор мен видеокарта, тақта, жад үшін әрқашан табылады', () => {
  let none = 0;
  for (const b of BUILDS) for (const c of CATS) for (const it of DB[c]) {
    const r = swapFor(b.parts, it), tag = `${b.id} + ${it.id}`;
    if (!r) {
      none++; assert.ok(['case', 'cooler', 'psu'].includes(c), tag);
      assert.equal(fit(b.parts, it).level, 'err', tag); continue;
    }
    assert.equal(r.build[c], it.id); assert.deepEqual(hard(r.build), [], tag);
    if (['cooler', 'psu', 'case'].includes(c)) { assert.equal(r.build.cpu, b.parts.cpu, tag); assert.equal(r.build.gpu, b.parts.gpu, tag); }
  }
  console.log('балама жоқ жағдай:', none);
});
test('Intel жинағына Ryzen қойса, тақта мен жад AM5/DDR5-ке ауысады', () => {
  const r = swapFor(base, byId['r5-7500f']);
  assert.equal(byId[r.build.board].socket, 'AM5'); assert.equal(byId[r.build.ram].type, 'DDR5');
  assert.equal(r.build.gpu, base.gpu); assert.equal(r.build.case, base.case);
});
test('ұсыныс ешқашан қайшы келмейді', () => {
  for (const b of BUILDS) for (const c of CATS) { const a = advise(b.parts, c); assert.ok(a, b.id + c); assert.notEqual(fit({ ...b.parts, [c]: null }, a.item).level, 'err'); }
});
test('авто жинақ: бюджеттен аспайды, қатесіз, бренд сақталады', () => {
  const seen = [];
  for (const task of ['esports', 'aaa', 'work', 'office']) for (const brand of ['any', 'intel', 'amd']) for (const budget of [350e3, 500e3, 650e3, 900e3, 1.4e6, 3.5e6]) {
    const r = autoBuild({ budget, task, brand });
    if (!r) { seen.push(`${task}/${brand}/${budget}: жоқ`); continue; }
    assert.ok(total(r.build) <= budget); assert.deepEqual(hard(r.build), []);
    if (brand !== 'any') assert.equal(byId[r.build.cpu].brand, brand);
    if (brand === 'any') seen.push(`${task} ${budget / 1e3}k → ${byId[r.build.cpu].mark} + ${r.build.gpu ? byId[r.build.gpu].chip : 'iGPU'}, ${byId[r.build.ram].size}GB, ${byId[r.build.psu].w}W, ${byId[r.build.cooler].name}, ${total(r.build) / 1e3}k`);
  }
  console.log(seen.join('\n'));
});
test('FPS: күштірек карта баяулатпайды', () => {
  for (const res of [0, 1, 2]) { const a = fps({ cpu: 'r7-9800x3d', gpu: 'rtx5060-inf2' }, res), b = fps({ cpu: 'r7-9800x3d', gpu: 'rtx5090-astral' }, res); a.forEach((x, i) => assert.ok(b[i].fps >= x.fps)); }
  console.log('Full HD build 1080p:', fps(base, 0).map((x) => x.id + ' ' + x.fps).join(', '));
});
test('дүкен бағасы мен біздің есеп', () => {
  for (const b of BUILDS) if (b.price && !b.withSetup) console.log(b.id, b.price, total(b.parts), ((total(b.parts) / b.price - 1) * 100).toFixed(1) + '%');
});
