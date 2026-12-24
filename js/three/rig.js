// Жинақ: әр бөлшектің орны, орнату және бөлшектеп көрсету қозғалысы
import * as T from '../../vendor/three.js';
import { CATS, PERI } from '../data.js';
import { parts } from '../rules.js';
import { assemble, dispose, run } from './assemble.js';
import { layout, ramSlots, desk } from './layout.js';

const GHOST_CASE = 'm100a'; // корпус таңдалмаса, орындар осы өлшеммен есептеледі
const V = (a) => new T.Vector3(...a), Q = (r) => new T.Quaternion().setFromEuler(new T.Euler(...r));
const zero = [0, 0, 0], H = Math.PI / 2;

export class Rig {
  constructor(db) {
    this.db = db; this.root = new T.Group(); this.root.scale.setScalar(0.01); this.desk = new T.Group();
    this.slots = {}; this.peri = {}; this.leaving = []; this.inbox = []; this.want = {}; this.spread = 0; this.spreadTo = 0; this.focus = null; this.glass = 1; this.shroud = 1; this.build = {}; this.left = 0;
  }
  // Құрамы өзгерсе, тек өзгерген бөлшектер worker-ге жіберіледі; дайын болғаны келесі кадрларда біреуден қойылады
  set(build, { instant = false } = {}) {
    const p = parts(build), c = p.case || this.db.case.find((x) => x.id === GHOST_CASE);
    this.p = p; this.L = layout(c, p.board, p.cooler, p.psu, p.gpu); this.caseDim = c; this.build = { ...build };
    const L = this.L, key = {
      case: p.case && [p.case.id, L.rad?.spot, p.board?.form, p.board?.slots].join('|'), board: p.board?.id, cpu: p.cpu?.id, cooler: p.cooler && p.cooler.id + '|' + (L.rad ? L.rad.local.p.map(Math.round) : ''),
      ram: p.ram && p.ram.id + '|' + ramSlots(p.board), ssd: p.ssd?.id, gpu: p.gpu?.id, psu: p.psu?.id, cables: p.board && p.psu && [c.id, p.board.id, p.gpu?.id, p.psu.id, p.cooler?.id].join('|'), ...Object.fromEntries(PERI.map((k) => [k, p[k]?.id])),
    };
    this.home = {
      case: { p: zero, r: zero }, board: { p: L.board, r: zero }, cpu: { p: L.cpu, r: zero }, cooler: { p: L.cooler, r: zero }, ram: { p: L.ram, r: zero },
      ssd: { p: L.ssd, r: zero }, gpu: { p: L.gpu, r: zero }, psu: L.psu, cables: { p: zero, r: zero },
    };
    for (const cat of ['case', 'board', 'cpu', 'ram', 'ssd', 'cooler', 'gpu', 'psu', 'cables', ...PERI]) {
      const k = key[cat] || null; if (this.want[cat] === k) continue; this.want[cat] = k;
      if (!k) { this.inbox = this.inbox.filter((x) => x.cat !== cat); this.remove(cat, instant); continue; }
      this.left++; run({ cat, ids: this.build }).then((packs) => { this.left--; if (this.want[cat] === k) { this.inbox.push({ cat, k, packs, instant }); this.onWork?.(); } }, (e) => { this.left--; console.error(cat, e); });
    }
    this.targets();
  }
  remove(cat, now) {
    const S = PERI.includes(cat) ? this.peri : this.slots, s = S[cat]; if (!s) return; delete S[cat]; s.out = 0;
    if (now || cat === 'case' || cat === 'cables' || S === this.peri || !s.pos) this.drop(s.obj); else this.leaving.push(s);
  }
  drop(o) { o.removeFromParent(); dispose(o); }
  pump() { // бір кадрда бір бөлшек
    const j = this.inbox.shift(); if (!j) return false;
    const { cat, k, packs, instant } = j, obj = assemble(packs); this.remove(cat, instant); obj.userData.cat = cat;
    if (PERI.includes(cat)) { this.desk.add(obj); this.peri[cat] = { cat, obj, box: obj.userData.box }; const d = desk(this.p)[cat]; obj.scale.setScalar(0.01); obj.position.set(d[0], d[1], d[2]); obj.rotation.y = d[3]; }
    else { this.root.add(obj); this.slots[cat] = { cat, key: k, obj, box: obj.userData.box, t: instant || cat === 'cables' ? 1 : 0, delay: 0, pos: null, quat: null }; }
    this.targets(); if (this.slots[cat]) this.place(this.slots[cat], instant ? 1 : 0); this.onPart?.(cat); return true;
  }
  get pending() { return this.left + this.inbox.length; }

  // Бөлшектелген көрініс: әр бөлшек камераға қарап, өз орнында тұрады. X, Y, Z — сахна метрі (1 = 100 мм)
  apart(cat) {
    const c = this.caseDim, yaw = -0.7, cs = Math.cos(yaw), sn = Math.sin(yaw), g = this.p.gpu?.len || 260, b = this.L.m, aio = this.p.cooler?.type === 'aio';
    const T2 = this.wide !== false ? {
      case: [2.75, 0, -0.6], board: [-1.25, b.h > 250 ? 3.3 : 3.0, 0.2], cooler: aio ? [-6.15, 3.7, 0] : [-4.95, 3.5, 0], cpu: [-3.05, 4.55, 0.8], ram: [-3.0, 3.5, 0.8], ssd: [-3.0, 2.55, 0.8], gpu: [-4.7, 1.2, 1.2], psu: [-1.3, 0.84, 1.5],
    } : {
      case: [1.35, 0, -0.6], board: [-2.15, 4.5, 0], cooler: aio ? [1.45, 7.35, 0] : [1.6, 7.35, 0], cpu: [-2.95, 7.55, 0.4], ram: [-1.35, 7.0, 0.4], ssd: [-1.35, 7.95, 0.4], gpu: [1.6, 5.55, 0.6], psu: [-2.3, 0.84, 1.2],
    };
    const [X, Y, Z] = T2[cat] || [0, 0, 0], q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -yaw), S = { cpu: 1.9, ssd: 1.45 }[cat] || 1;
    // модель басын емес, ортасын нысанаға қоямыз
    const mid = { board: [b.w / 2, -b.h / 2, 0], gpu: [g / 2, -(this.p.gpu?.t || 40) / 2, (this.p.gpu?.h || 120) / 2], ram: [(b.ram.length === 4 ? b.ram[1] + b.ram[3] : b.ram[0] + b.ram[1]) / 2, 0, 18], cooler: aio ? this.L.rad.local.p.map((v) => v * 0.5) : [0, 0, 80] }[cat] || zero;
    const face = { board: [-0.1, 0.42, 0], gpu: [0.36 - H, 0, 0], ram: null, cooler: aio ? [0, 0.3, 0] : null, cpu: [-0.35, 0.35, 0], ssd: [-0.35, 0.3, 0.12], psu: [0.5 - H, 0.5, 0] }[cat];
    const e = face ? Q(face) : cat === 'ram' ? Q([0.3, -0.35, 0]).multiply(Q([H, H, 0]).invert()) : cat === 'cooler' ? Q([0.35, -0.7, 0]).multiply(Q([-H, 0, 0])) : new T.Quaternion();
    if (cat === 'gpu') e.premultiply(Q([0, -0.35, 0])); if (cat === 'psu') e.premultiply(Q([0, 0, 0]));
    const quat = cat === 'case' ? new T.Quaternion() : q.multiply(e);
    const pos = new T.Vector3(X * cs - Z * sn, Y, X * sn + Z * cs).multiplyScalar(100).sub(new T.Vector3(...mid).multiplyScalar(S).applyQuaternion(quat));
    const half = { cpu: 45, ssd: 24, ram: 32, board: b.h / 2 - 34, cooler: aio ? 118 : 100, gpu: 82, psu: 84, case: -4 }[cat] || 0;
    return { pos, quat, S, mid: new T.Vector3(X * cs - Z * sn, Y, X * sn + Z * cs).multiplyScalar(100), half };
  }
  // Бір класс таңдалғанда сол бөлшек көрермен алдына шығады
  shown(cat, f) {
    const h = this.home[cat], z = this.L.glass, out = (dx, dy, dz, r = zero) => ({ p: [h.p[0] + dx, h.p[1] + dy, h.p[2] + dz], r });
    if (f === 'cpu') { if (cat === 'cpu') return out(26, 26, 190, [-0.28, 0.42, 0]); if (cat === 'cooler') return this.p.cooler?.type === 'aio' ? h : out(-40, 210, 300, [-0.2, 0.3, 0]); }
    if (f === 'ssd') { if (cat === 'ssd') return out(8, 34, 220, [-0.2, 0.34, 0]); if (cat === 'gpu') return out(0, -120, 120, [-0.3, 0, 0]); if (cat === 'cooler' && this.p.cooler?.type !== 'aio') return out(-40, 150, 230, [-0.2, 0.3, 0]); }
    if (f === 'gpu' && cat === 'gpu') return out(10, 16, 190, [-0.95, 0.12, 0]);
    if (f === 'ram' && cat === 'ram') return out(20, 20, 120, [0, 0.72, 0]);
    if (f === 'psu' && cat === 'psu') return this.L.cube ? { p: [h.p[0], h.p[1], z + 150], r: [-0.4, 0.3, -H] } : { p: [h.p[0] + 34, 96, z + 130], r: [-0.62, 0.34, 0] };
    if (f === 'cooler' && cat === 'cooler' && this.p.cooler?.type !== 'aio') return out(6, 6, 120, [0, 0.46, 0]);
    if (f === 'board') { if (cat === 'gpu') return out(20, -30, 330, [-0.4, 0, 0]); if (cat === 'cooler' && this.p.cooler?.type !== 'aio') return out(-60, 150, 330, [0, 0.3, 0]); }
    return h;
  }
  targets() {
    for (const s of Object.values(this.slots)) {
      const h = this.focus && !this.spreadTo && !PERI.includes(this.focus) ? this.shown(s.cat, this.focus) : this.home[s.cat], a = this.apart(s.cat);
      s.hp = V(h.p); s.hq = Q(h.r); s.ap = a.pos; s.aq = a.quat; s.as = a.S; s.mid = a.mid; s.half = a.half;
      s.ip = V(h.p).add(new T.Vector3(40, 60, 380));
    }
  }
  setFocus(cat) { if (this.focus === cat) return; this.focus = cat; this.targets(); }
  setSpread(v) { this.spreadTo = v; this.targets(); }
  setSpreadNow(v) { this.spread = this.spreadTo = v; this.targets(); }

  place(s, dt, quick = 1) {
    // мақсат = үй ↔ бөлшектелген орын; жаңа бөлшек сырттан келеді
    const u = this.spread, k = u * u * (3 - 2 * u);
    const tp = s.hp.clone().lerp(s.ap, k), tq = s.hq.clone().slerp(s.aq, k);
    if (s.t < 1) { const e = 1 - Math.pow(1 - s.t, 3); tp.lerp(s.ip, 1 - e); }
    if (!s.pos) { s.pos = tp.clone(); s.quat = tq.clone(); }
    const f = dt >= 1 ? 1 : 1 - Math.exp(-dt * 9 * quick);
    s.pos.lerp(tp, this.direct ? 1 : f); s.quat.slerp(tq, this.direct ? 1 : f);
    s.obj.position.copy(s.pos); s.obj.quaternion.copy(s.quat);
    const e = s.t < 1 ? Math.min(1, s.t * 3) : 1; s.obj.visible = e > 0.01; s.obj.scale.setScalar((0.6 + 0.4 * e) * (1 + ((s.as || 1) - 1) * k));
    return s.pos.distanceToSquared(tp) > 0.02 || 1 - Math.abs(s.quat.dot(tq)) > 1e-6 || s.t < 1;
  }
  update(dt, calm) {
    let moving = this.pump(); if (Object.keys(this.peri).length) { const d = desk(this.p); for (const s of Object.values(this.peri)) { s.obj.position.y = d[s.cat][1]; s.obj.position.x = d[s.cat][0]; } }
    if (!this.direct && Math.abs(this.spreadTo - this.spread) > 0.0005) { this.spread += (this.spreadTo - this.spread) * (1 - Math.exp(-dt * (calm ? 60 : 4.2))); moving = true; } else if (!this.direct) this.spread = this.spreadTo;
    for (const s of Object.values(this.slots)) {
      if (s.t < 1) { s.delay -= dt; if (s.delay <= 0) s.t = Math.min(1, s.t + dt / (calm ? 0.01 : 0.62)); }
      if (this.place(s, calm ? 1 : dt)) moving = true;
    }
    this.leaving = this.leaving.filter((s) => {
      s.out += dt / (calm ? 0.01 : 0.32); const e = s.out * s.out;
      s.obj.position.copy(s.pos).add(new T.Vector3(30 * e, 90 * e, 300 * e)); s.obj.scale.setScalar(Math.max(0.01, 1 - e));
      if (s.out >= 1) { this.drop(s.obj); return false; } moving = true; return true;
    });
    // шыны мен қаптама, кабель
    const open = this.focus && this.focus !== 'case' && !PERI.includes(this.focus) ? 1 : this.spread, gt = 1 - Math.min(1, open * 3);
    this.glass += (gt - this.glass) * (calm ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(gt - this.glass) > 0.002) moving = true;
    const cs = this.slots.case?.obj;
    if (cs) {
      const g = cs.userData.glass; g.visible = this.glass > 0.01; g.position.set(0, 0, (1 - this.glass) * 240);
      const sr = cs.userData.shroud, so = this.focus === 'psu' ? 0 : 1; this.shroud += (so - this.shroud) * (calm ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(so - this.shroud) > 0.002) moving = true;
      sr.position.set(0, (1 - this.shroud) * 4, (1 - this.shroud) * 260); sr.visible = this.shroud > 0.04;
    }
    if (this.slots.cables) { const v = this.spread < 0.02 && (!this.focus || ['case', 'ram', 'cooler', 'cpu', ...PERI].includes(this.focus)) && !Object.values(this.slots).some((s) => s.t < 1 && s.cat !== 'cables'); if (this.slots.cables.obj.visible !== v) moving = true; this.slots.cables.obj.visible = v; }
    this.moving = moving; return moving;
  }
  // Белгі мен басу үшін: бөлшектің қорабы
  anchor(cat, out) {
    const s = this.slots[cat] || this.peri[cat]; if (!s) return null; const c = s.box.getCenter(out); if (cat === 'cooler' && this.p.cooler?.type === 'aio') c.set(0, 0, 50); return s.obj.localToWorld(c);
  }
  boxes(cat, s) { // сұйық салқындату екі бөлек қорап: помпа мен радиатор
    if (cat !== 'cooler' || this.p.cooler?.type !== 'aio' || !this.L.rad) return [s.box]; const c = this.L.rad.local.p, h = (this.p.cooler.rad + 37) / 2, q = Math.abs(this.L.rad.r[1]) > 0.1 || Math.abs(this.L.rad.r[2]) > 0.1;
    return [new T.Box3(V([-40, -45, 0]), V([40, 45, 56])), new T.Box3(V([c[0] - (q ? 30 : h), c[1] - (q ? h : 30), c[2] - 60]), V([c[0] + (q ? 30 : h), c[1] + (q ? h : 30), c[2] + 60]))];
  }
}
