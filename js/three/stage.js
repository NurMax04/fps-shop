// Студия: ағаш сөре, қабырға, неон жазу, камера және кадр циклы. Телефонда эффектісіз, үнемді режим.
import * as T from '../../vendor/three.js';
import { rgb, standard, assemble, warm, builder, run, LITE } from './assemble.js';
import { MARK, LETTERS, W as LW, H as LH } from '../logo.js';
import { Rig } from './rig.js';
import { woodCanvas } from '../wood.js';
import { DB, PERI } from '../data.js';

export const RGB_COLORS = { violet: [0.36, 0.06, 1], magenta: [1, 0.1, 0.62], ice: [0.12, 0.62, 1], mint: [0.04, 0.95, 0.66], rainbow: null };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), reduced = matchMedia('(prefers-reduced-motion: reduce)'), WZ = -3.4;
const tex = (cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = LITE ? 4 : 8; return t; };

export class Stage {
  constructor(canvas, o = {}) {
    this.canvas = canvas; this.o = o; builder();
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    this.dpr = Math.min(devicePixelRatio || 1, 1.5); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
    this.scene = new T.Scene(); this.scene.background = new T.Color(0x0c0d16); this.cam = new T.PerspectiveCamera(26, 1, 0.5, 80);
    this.view = { yaw: -0.62, pitch: 0.13, dist: 15, x: 0, y: 2, z: 0 }; this.want = { ...this.view }; this.day = this.dayTo = o.day ?? 0; this.inset = { l: 0, r: 0, t: 0, b: 0 }; this.zoom = 1; this.setup = false;
    this.rig = new Rig(DB); this.scene.add(this.rig.root, this.rig.desk); this.rig.onWork = () => this.wake(); this.vel = 0; this.time = 0; this.hold = true; this.slow = 0; this.frames = 0;
    this.studio(); this.setRgb('violet', true); this.controls();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); this.resize();
    this.io = new IntersectionObserver(([e]) => { this.onscreen = e.isIntersecting; this.run(); }); this.io.observe(canvas); this.onscreen = true;
    document.addEventListener('visibilitychange', () => this.run()); canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; this.o.onLost?.(); });
  }
  studio() {
    const s = this.scene; this.wallDay = new T.Color(0xb4b2c6); this.wallNight = new T.Color(0x303140);
    this.wallMat = standard({ color: 0xb4b2c6, roughness: 0.94 }); const wall = new T.Mesh(new T.PlaneGeometry(70, 34), this.wallMat); wall.position.set(0, 9, WZ); wall.receiveShadow = true; s.add(wall);
    const t = tex(woodCanvas(LITE ? 512 : 1024)); t.repeat.set(0.09, 0.2); const top = new T.Mesh(new T.PlaneGeometry(56, 7), standard({ map: t, roughness: 0.52, color: 0xe2dcd6 })); t.repeat.set(5, 1.4); top.rotation.x = -Math.PI / 2; top.position.z = -0.1; top.receiveShadow = true; s.add(top);
    const edge = new T.Mesh(new T.BoxGeometry(56, 0.42, 0.06), standard({ color: 0x5d4430, roughness: 0.6 })); edge.position.set(0, -0.21, 3.4); s.add(edge);
    const under = new T.Mesh(new T.PlaneGeometry(70, 12), standard({ color: 0x3a3850, roughness: 1 })); under.position.set(0, -6.4, 3.2); s.add(under);
    this.sign = new T.Group(); this.sign.position.set(0, 5.15, WZ + 0.22); s.add(this.sign); this.neonMat = new T.MeshBasicMaterial({ color: 0xffffff });
    const cv = Object.assign(document.createElement('canvas'), { width: LITE ? 512 : 1024, height: LITE ? 256 : 512 }), c = cv.getContext('2d'), q = cv.width / 1024, k = (640 / LW) * q, all = new Path2D([...MARK, ...LETTERS].join(' ')), far = 3000;
    // Safari-де ctx.filter жоқ: кенептен тыс сызылған контурдың тек бұлдыр көлеңкесі түседі
    c.translate(cv.width / 2 - far, cv.height / 2); c.scale(k, k); c.translate(-LW / 2, -LH / 2); c.strokeStyle = c.shadowColor = '#fff'; c.lineWidth = 9; c.lineJoin = 'round'; c.shadowOffsetX = far; for (const [b, a] of [[88, 0.95], [36, 0.6], [14, 0.55]]) { c.shadowBlur = b * q; c.globalAlpha = a; c.stroke(all); }
    this.glowMat = new T.MeshBasicMaterial({ map: tex(cv), transparent: true, blending: T.AdditiveBlending, depthWrite: false }); const K = 5.6 / 640, glow = new T.Mesh(new T.PlaneGeometry(1024 * K, 512 * K), this.glowMat); glow.position.z = -0.16; this.sign.add(glow);
    run({ cat: 'sign' }).then(([p]) => { const g = assemble([p]), m = g.children[0]; m.material = this.neonMat; m.castShadow = m.receiveShadow = false; g.scale.setScalar(0.01); this.sign.add(g); this.wake(); });
    this.neonLight = new T.PointLight(0xe9e2ff, 0, 16, 1.7); this.neonLight.position.set(0, 5.2, WZ + 1.8); s.add(this.neonLight);
    const key = (this.key = new T.DirectionalLight(0xfff6ec, 2)); key.position.set(-5.5, 9.5, 9); key.target.position.set(0, 1.6, 0); key.castShadow = true; key.shadow.mapSize.setScalar(LITE ? 1024 : 2048);
    const q2 = key.shadow.camera; q2.left = -6; q2.right = 6; q2.top = 6; q2.bottom = -4; q2.near = 2; q2.far = 30; key.shadow.radius = 4; key.shadow.normalBias = 0.03; key.shadow.bias = -0.0004; s.add(key, key.target);
    this.fill = new T.HemisphereLight(0xdfe0ff, 0x6a4f3a, 0.4); this.rim = new T.DirectionalLight(0x8f7bff, 0.6); this.rim.position.set(7, 4, -1.5); s.add(this.fill, this.rim);
    this.glow = (LITE ? [[20, 270, 215, 1.7]] : [[70, 255, 215, 1], [-70, 350, 190, 0.7], [60, 140, 265, 0.3]]).map(([x, y, z, k2]) => { const l = new T.PointLight(0xffffff, 0, 5.2, 1.6); l.position.set(x, y, z); l.userData.k = k2; this.rig.root.add(l); return l; });
  }
  // Компьютерде ғана: көлеңке тереңдігі мен жарқыл. Бет ашылып болған соң бөлек жүктеледі
  async effects() {
    if (LITE || this.fxLoad) return; this.fxLoad = true; const F = (this.F = await import('../../vendor/fx.js')); this.level = 2; this.composer(F); this.wake();
  }
  composer(F = this.F) {
    this.fx?.dispose?.(); this.fx = null; if (!F || !this.level) return; const { r, w, h } = this, rt = new T.WebGLRenderTarget(w * this.dpr, h * this.dpr, { type: T.HalfFloatType, samples: this.level === 2 ? 0 : 4 }), c = new F.EffectComposer(r, rt); c.setPixelRatio(this.dpr); c.setSize(w, h);
    if (this.level === 2) { const ao = new F.N8AOPass(this.scene, this.cam, w, h); Object.assign(ao.configuration, { aoRadius: 0.55, distanceFalloff: 0.6, intensity: 2.6, halfRes: true, gammaCorrection: false }); ao.setQualityMode('Medium'); c.addPass(ao); } else c.addPass(new F.RenderPass(this.scene, this.cam));
    this.bloom = new F.UnrealBloomPass(new T.Vector2(w, h), 0.4, 0.5, 1); c.addPass(this.bloom); if (this.level === 2) c.addPass(new F.SMAAPass()); c.addPass(new F.OutputPass()); this.fx = c;
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this.w && h === this.h)) return; this.w = w; this.h = h;
    this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.fx?.setSize(w, h); this.reframe(); this.wake();
  }
  setInset(i) { this.inset = { ...this.inset, ...i }; this.reframe(); }
  setSetup(v) { this.setup = v; this.reframe(); }
  // Панельдер жауып тұрған жерді есепке алып, керек затты бос орынның ортасына қою
  reframe(now) {
    const { l, r, t, b } = this.inset, fw = Math.max(120, this.w - l - r), fh = Math.max(120, this.h - t - b), rg = this.rig, c = rg.caseDim || { D: 390, W: 220, H: 430 }, f = rg.focus, sp = rg.spreadTo, half = Math.tan((this.cam.fov * Math.PI) / 360), head = this.o.head ?? 1.5, wide = (rg.wide = fw / fh > 1.2);
    let W = (c.D * 0.84 + c.W * 0.62) / 100, Hh = c.H / 100 + head, yaw = -0.62, pitch = 0.12, x = 0, y = c.H / 200 + head * 0.42, z = 0;
    if (sp > 0) { rg.targets(); const aio = rg.p.cooler?.type === 'aio'; W = wide ? (aio ? 14.2 : 12.4) : 7.8; Hh = wide ? 6.2 : 9.1; yaw = -0.7; pitch = wide ? 0.1 : 0.06; x = wide ? (aio ? -2.05 : -1.35) : 0; y = wide ? 2.75 : 4.3; }
    else if (PERI.includes(f) && rg.peri[f]) { const o = rg.peri[f], v = new T.Vector3(), s = o.box.getSize(new T.Vector3()); o.obj.updateMatrixWorld(); o.obj.localToWorld(o.box.getCenter(v)); x = v.x; y = v.y; z = v.z; W = Math.max(1.9, (s.x / 100) * 1.25); Hh = Math.max(1.5, ((s.y + s.z * 0.75) / 100) * 1.35); pitch = { monitor: 0.1, headset: 0.14 }[f] ?? 0.62; }
    else if (this.setup && Object.keys(rg.peri).length) { W = 14.4; Hh = 6.4; x = -4.3; y = 2.7; pitch = 0.16; }
    else if (f && f !== 'case' && rg.slots[f]) {
      const h = rg.shown(f, f), big = f === 'cooler' && rg.p.cooler?.type === 'aio', k = { cpu: [1.5, 1.1, -0.2], ssd: [1.7, 1.2, -0.18], ram: [2.4, 1.9, -0.5], gpu: [4.1, 2.8, -0.22], board: [3.9, 3.9, -0.36], psu: [2.9, 2.2, -0.32], cooler: [2.9, 2.6, -0.42] }[f];
      W = big ? 4.6 : k[0]; Hh = big ? 4.6 : k[1]; yaw = big ? -0.5 : k[2]; pitch = f === 'gpu' ? 0.1 : 0.14; const p = new T.Vector3(...h.p).multiplyScalar(0.01), m = rg.L.m;
      if (f === 'board') p.add(new T.Vector3(m.w / 200, -m.h / 200, 0)); if (f === 'gpu') p.x += rg.p.gpu.len / 200; if (f === 'ram') p.x += m.ram.at(-1) / 100 - 0.1; if (big) p.set(0, c.H / 180, 0.4);
      const cs = Math.cos(yaw), sn = Math.sin(yaw); x = p.x * cs + p.z * sn; z = -p.x * sn + p.z * cs; y = p.y; W *= 1.25; Hh *= 1.3;
    }
    const need = Math.max((Hh / 2 / half) * (this.h / fh), (W / 2 / (half * this.cam.aspect)) * (this.w / fw)) * 1.12;
    Object.assign(this.want, { yaw, pitch, dist: need + (f || sp || this.setup ? 0 : c.W / 200), x, y, z }); this.zoom = 1; if (now) Object.assign(this.view, this.want); this.wake();
  }
  controls() {
    const el = this.canvas, pts = new Map(); let moved = 0, pinch = 0, last = 0;
    el.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; this.vel = 0; last = performance.now(); el.setPointerCapture(e.pointerId); this.dragging = true; this.wake(); });
    el.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') this.hover(e); return; } const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoomBy(pinch / d); pinch = d; return; }
      const now = performance.now(), dt = Math.max(8, now - last) / 1000; last = now; this.want.yaw += dx * 0.0075; this.view.yaw += dx * 0.0075; this.vel = damp(this.vel, (dx * 0.0075) / dt, 20, dt); this.want.pitch = T.MathUtils.clamp(this.want.pitch + dy * 0.004, -0.02, 0.95); this.wake();
    });
    const up = (e) => { if (!pts.delete(e.pointerId)) return; pinch = 0; if (!pts.size) { this.dragging = false; if (performance.now() - last > 60) this.vel = 0; if (moved < 6 && e.type === 'pointerup') { const c = this.at(e); if (c) this.o.onPick?.(c); } } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(Math.exp(e.deltaY * 0.0011)); }, { passive: false }); el.style.touchAction = 'none';
  }
  zoomBy(k) { const z = T.MathUtils.clamp(this.zoom * k, 0.42, 1.5); this.want.dist *= z / this.zoom; this.zoom = z; this.wake(); }
  turn(d) { this.want.yaw += d; this.wake(); }
  // Саусақ астындағы бөлшек: үшбұрыштарды емес, қораптарды тексереді
  at(e) {
    const b = this.canvas.getBoundingClientRect(), v = new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), rc = (this.rc ||= new T.Raycaster()), inv = new T.Matrix4(), hit = new T.Vector3(); rc.setFromCamera(v, this.cam); let best = null, bd = 1e9, shell = null;
    for (const s of [...Object.values(this.rig.slots), ...Object.values(this.rig.peri)]) { if (s.cat === 'cables' || !s.obj.visible) continue; const ray = rc.ray.clone().applyMatrix4(inv.copy(s.obj.matrixWorld).invert()); for (const q of this.rig.boxes(s.cat, s)) if (ray.intersectBox(q, hit)) { const d = s.obj.localToWorld(hit).distanceTo(rc.ray.origin); if (s.cat === 'case') shell = 'case'; else if (d < bd) { bd = d; best = s.cat; } } }
    return best || shell;
  }
  hover(e) { if (!this.o.onPick || performance.now() - (this.hv || 0) < 60) return; this.hv = performance.now(); this.canvas.style.cursor = this.at(e) ? 'pointer' : 'grab'; }
  setRgb(name, now) { this.rgbName = name; const c = RGB_COLORS[name]; this.modeTo = c ? 0 : 1; if (c) this.colTo = new T.Color(...c); if (now) { rgb.uMode.value = this.modeTo; if (c) rgb.uColor.value.copy(this.colTo); } this.wake(); }
  setDay(v, now) { this.dayTo = v; if (now) this.day = v; this.wake(); }
  light() {
    const d = this.day, n = 1 - d, L = (a, b) => a + (b - a) * d; this.wallMat.color.copy(this.wallNight).lerp(this.wallDay, d); rgb.uEnv.value = L(0.2, 0.42); this.key.intensity = L(0.85, 2.3); this.fill.intensity = L(0.16, 0.42); this.rim.intensity = L(1.5, 0.5); this.r.toneMappingExposure = L(1.12, 1); this.key.color.setRGB(L(0.8, 1), L(0.76, 0.965), L(1, 0.92));
    const f = L(1, 0.34); this.neonMat.color.setRGB(0.3 + 1.25 * f, 0.3 + 1.2 * f, 0.33 + 1.3 * f); const gl = LITE ? 1.7 : 1; this.glowMat.color.setRGB(0.2 * f * gl, 0.17 * f * gl, 0.34 * f * gl); this.neonLight.intensity = 9 * f * n + f; rgb.uPower.value = L(1, 0.92);
    const p = this.rig.p, lit = p && !!(p.case?.rgb || p.cooler?.rgb || p.ram?.rgb) && !!Object.keys(this.rig.slots).length, c = (this.tc ||= new T.Color());
    this.glow.forEach((l, i) => { if (rgb.uMode.value > 0.5) c.setHSL((i * 0.33 + this.time * 0.07) % 1, 1, 0.55); else c.copy(rgb.uColor.value); l.color.copy(c); l.intensity = lit ? 2.5 * L(1, 0.5) * l.userData.k * (1 - 0.85 * this.rig.spread) : 0; }); if (this.bloom) this.bloom.strength = L(0.34, 0.16);
  }
  run() { const go = this.onscreen !== false && !document.hidden && !this.dead && !this.paused; if (go && !this.raf) { this.lastT = 0; this.raf = requestAnimationFrame((t) => this.frame(t)); } else if (!go && this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; } }
  wake() { this.awake = 24; this.run(); }
  frame(t) {
    this.raf = requestAnimationFrame((x) => this.frame(x)); if (this.hold) return;
    // Телефон: қозғалыс кезінде 60, тек желдеткіш айналып тұрса 30 кадр. Батарея мен қызуды үнемдейді
    const gap = this.lastT ? t - this.lastT : 16; if (LITE && gap < (this.still ? 30 : 13)) return; const raw = gap / 1000, was = this.still; this.lastT = t; this.step(Math.min(0.05, raw)); this.adapt(raw, was);
  }
  // Кадр баяуласа: компьютерде эффектілер, телефонда айқындық сатылап төмендейді
  adapt(raw, still) {
    this.frames++; if (this.frames < 45 || raw > 0.25 || this.rig.pending) return; this.slow = damp(this.slow, raw > (LITE && still ? 0.05 : 0.0245) ? 1 : 0, 1.2, raw);
    if (this.slow > 0.72) { this.slow = 0; this.frames = 0; if (this.level > 0) { this.level--; this.composer(); } else if (this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.25); this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false); } }
  }
  step(dt) {
    const v = this.view, w = this.want, calm = reduced.matches, k = calm ? 60 : 5.2; this.time += calm ? 0 : dt; rgb.uTime.value = this.time; const rigMoved = this.rig.update(dt, calm);
    if (!this.dragging && Math.abs(this.vel) > 0.02 && !calm) { w.yaw += this.vel * dt; this.vel *= Math.exp(-3.2 * dt); } const y0 = v.yaw; for (const q of ['yaw', 'pitch', 'dist', 'x', 'y', 'z']) v[q] = damp(v[q], w[q], q === 'yaw' && this.dragging ? 30 : k, dt);
    this.day = damp(this.day, this.dayTo, calm ? 60 : 4, dt); rgb.uMode.value = damp(rgb.uMode.value, this.modeTo, 6, dt); rgb.uColor.value.lerp(this.colTo || rgb.uColor.value, 1 - Math.exp(-6 * dt)); this.light(); this.rig.root.rotation.y = v.yaw;
    const cy = v.y + Math.sin(v.pitch) * v.dist, cz = Math.cos(v.pitch) * v.dist; this.cam.position.set(v.x, Math.max(0.25, cy), v.z + cz); this.cam.lookAt(v.x, v.y, v.z); const { l, r, t, b } = this.inset; this.cam.setViewOffset(this.w, this.h, (r - l) / 2, (b - t) / 2, this.w, this.h);
    const far = Object.keys(this.rig.peri).length ? -13 : -6; if (this.key.shadow.camera.left !== far) { this.key.shadow.camera.left = far; this.key.shadow.camera.updateProjectionMatrix(); this.awake = 3; }
    // Көлеңке тек қозғалыс кезінде қайта салынады; телефонда әр үшінші кадрда
    const live = rigMoved || Math.abs(v.yaw - y0) > 1e-4 || this.awake > 0; if (this.awake > 0) this.awake--; if (live) { if (!LITE || (this.sh = (this.sh || 0) + 1) % 3 === 0) this.r.shadowMap.needsUpdate = true; this.dirty = true; } else if (this.dirty) { this.r.shadowMap.needsUpdate = true; this.dirty = false; }
    this.still = !live && !this.dragging && Math.abs(w.dist - v.dist) + Math.abs(w.pitch - v.pitch) + Math.abs(w.x - v.x) + Math.abs(w.y - v.y) < 0.01 && Math.abs(this.dayTo - this.day) < 0.01;
    this.r.info.reset(); if (this.fx) this.fx.render(dt); else this.r.render(this.scene, this.cam); this.o.onFrame?.(this);
  }
  // Бөлшектелген көріністегі белгінің орны: бөлшектің дәл асты
  under(cat, out = {}) { const s = this.rig.slots[cat]; if (!s?.mid) return null; const v = (this.tmp ||= new T.Vector3()).copy(s.mid); v.y -= s.half; v.applyMatrix4(this.rig.root.matrixWorld).project(this.cam); out.x = ((v.x + 1) / 2) * this.w; out.y = Math.min(((1 - v.y) / 2) * this.h + 4, this.h - this.inset.b - 50); return out; }
  async ready() {
    const g = warm(); g.position.set(0, -3, WZ - 1); this.scene.add(g); this.light(); this.cam.position.set(0, 3, 16); this.cam.lookAt(0, 2, 0); this.cam.updateMatrixWorld(); try { await this.r.compileAsync(this.scene, this.cam); } catch {} g.removeFromParent();
    this.hold = false; this.lastT = 0; this.wake(); if (!LITE) setTimeout(() => this.effects().catch(() => {}), 600);
  }
}
