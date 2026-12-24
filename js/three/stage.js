// Студия: дүкен фотоларындағыдай ағаш сөре, ақшыл қабырға, артында неон жазу.
import * as T from '../../vendor/three.js';
import { makeEnv } from './env.js';
import { rgb, canvasTex, FONT, LITE } from './kit.js';
import { MARK, LETTERS, points, W as LW, H as LH } from '../logo.js';
import { Rig } from './rig.js';
import { DB } from '../data.js';

export const RGB_COLORS = { violet: [0.36, 0.06, 1], magenta: [1, 0.1, 0.62], ice: [0.12, 0.62, 1], mint: [0.04, 0.95, 0.66], rainbow: null };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export class Stage {
  constructor(canvas, o = {}) {
    this.canvas = canvas; this.o = o; this.listeners = [];
    const coarse = matchMedia('(pointer: coarse)').matches;
    this.level = o.level ?? (coarse ? 0 : 2);
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: this.level === 0, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep }));
    this.maxDpr = coarse ? 1.75 : 1.5; this.dpr = Math.min(devicePixelRatio || 1, this.maxDpr);
    r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
    r.info.autoReset = false;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 0.5, 80);
    this.view = { yaw: -0.62, pitch: 0.13, dist: 15, x: 0, y: 2, z: 0 }; this.want = { ...this.view }; this.home = { ...this.view };
    this.day = o.day ?? 0; this.dayTo = this.day; this.inset = { l: 0, r: 0, t: 0, b: 0 }; this.zoom = 1;
    this.rig = new Rig(DB); this.scene.add(this.rig.root); this.vel = 0; this.time = 0; this.hold = !!o.hold; this.neon = 1; this.slow = 0; this.frames = 0;
    this.studio(coarse); this.setRgb('violet', true); this.controls();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); this.resize();
    this.io = new IntersectionObserver(([e]) => { this.onscreen = e.isIntersecting; this.run(); }); this.io.observe(canvas); this.onscreen = true;
    document.addEventListener('visibilitychange', () => this.run());
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; this.o.onLost?.(); });
  }

  studio(coarse) {
    const s = this.scene, WZ = -3.4; this.scene.background = new T.Color(0x0c0d16);
    // Қабырға
    const grain = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < (coarse ? 2500 : 9000); i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '180,180,200'},${Math.random() * 0.10})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } }, { repeat: true });
    grain.repeat.set(9, 6);
    this.wallDay = new T.Color(0xb4b2c6); this.wallNight = new T.Color(0x303140);
    this.wallMat = new T.MeshStandardMaterial({ color: 0xb4b2c6, roughness: 0.94, map: grain, envMapIntensity: 0.7 });
    const wall = new T.Mesh(new T.PlaneGeometry(60, 34), this.wallMat); wall.position.set(0, 9, WZ); wall.receiveShadow = true; s.add(wall);
    // Ағаш сөре
    const wood = canvasTex(1024, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9a7a58'); g.addColorStop(0.5, '#a38462'); g.addColorStop(1, '#957553'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let b = 0; b < 4; b++) { const y0 = (b * h) / 4, off = rnd() * 9; c.fillStyle = `rgba(${b % 2 ? '70,40,16' : '255,220,170'},${0.05 + rnd() * 0.05})`; c.fillRect(0, y0, w, h / 4);
        for (let i = 0; i < 46; i++) { c.beginPath(); const y = y0 + rnd() * (h / 4), a = 1 + rnd() * 4; c.strokeStyle = `rgba(${rnd() > 0.3 ? '74,50,30' : '206,176,138'},${0.08 + rnd() * 0.2})`; c.lineWidth = 0.5 + rnd() * 1.4; for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin((x / w) * 6.283 * (1 + (i % 2)) + off + i) * a); c.stroke(); }
        c.fillStyle = 'rgba(50,28,10,.5)'; c.fillRect(0, y0, w, 1.6); }
    }, { repeat: true });
    wood.repeat.set(0.09, 0.2);
    const wm = new T.MeshStandardMaterial({ map: wood, roughness: 0.52, envMapIntensity: 0.55, color: 0xe2dcd6 });
    const top = new T.Mesh(new T.ShapeGeometry(new T.Shape().moveTo(-24, -3.6).lineTo(24, -3.6).lineTo(24, 3.4).lineTo(-24, 3.4)), wm); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; s.add(top);
    const edge = new T.Mesh(new T.BoxGeometry(48, 0.42, 0.06), new T.MeshStandardMaterial({ color: 0x5d4430, roughness: 0.6, envMapIntensity: 0.5 })); edge.position.set(0, -0.21, 3.6); s.add(edge);
    const under = new T.Mesh(new T.PlaneGeometry(60, 12), new T.MeshStandardMaterial({ color: 0x3a3850, roughness: 1 })); under.position.set(0, -6.4, 3.2); s.add(under);

    // Неон: контурлы ақ түтіктер, дүкендегі жазу сияқты
    const K = 5.6 / LW, sign = (this.sign = new T.Group()); const geos = [], tube = (pts, close) => {
      const path = new T.CurvePath(), v = pts.map(([x, y]) => new T.Vector3((x - LW / 2) * K, (LH / 2 - y) * K, 0)); if (close) v.push(v[0]);
      for (let i = 0; i < v.length - 1; i++) if (v[i].distanceTo(v[i + 1]) > 1e-4) path.add(new T.LineCurve3(v[i], v[i + 1]));
      const len = path.getLength(); geos.push(new T.TubeGeometry(path, Math.max(24, Math.round(len * 26)), 0.036, 6, false));
    };
    [...MARK, ...LETTERS].forEach((d) => tube(points(d, 8), true));
    const L = { S: [[[34, 0], [0, 0], [0, 17], [34, 17], [34, 34], [0, 34]]], H: [[[0, 0], [0, 34]], [[34, 0], [34, 34]], [[0, 17], [34, 17]]], O: [[[0, 0], [34, 0], [34, 34], [0, 34], [0, 0]]], P: [[[0, 34], [0, 0], [34, 0], [34, 18], [0, 18]]] };
    'SHOP'.split('').forEach((ch, i) => L[ch].forEach((q) => tube(q.map(([x, y]) => [230 + i * 84 + x, 176 + y]), false)));
    this.neonMat = new T.MeshBasicMaterial({ color: 0xffffff }); sign.add(new T.Mesh(T.mergeGeometries(geos), this.neonMat));
    const glowTex = canvasTex(1024, 512, (c, w, h) => {
      c.translate(w / 2, h / 2); const k = 640 / LW; c.scale(k, k); c.translate(-LW / 2, -LH / 2); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineJoin = 'round';
      // Safari-де ctx.filter жоқ: кенептен тыс сызылған контурдың тек бұлдыр көлеңкесі түседі
      const all = new Path2D([...MARK, ...LETTERS].join(' ')), far = 4000; c.translate(-far / k, 0); c.shadowColor = '#fff'; c.shadowOffsetX = far;
      for (const [b, a] of [[44, 0.95], [18, 0.6], [7, 0.55]]) { c.shadowBlur = b * 2; c.globalAlpha = a; c.stroke(all); }
    });
    this.glowMat = new T.MeshBasicMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: 0xffffff });
    const glow = new T.Mesh(new T.PlaneGeometry(1024 * K / (640 / LW), 512 * K / (640 / LW)), this.glowMat); glow.position.z = -0.16; sign.add(glow);
    sign.position.set(0, 5.15, WZ + 0.22); s.add(sign);
    this.neonLight = new T.PointLight(0xe9e2ff, 0, 16, 1.7); this.neonLight.position.set(0, 5.2, WZ + 1.8); s.add(this.neonLight);

    // Жарықтар
    const key = (this.key = new T.DirectionalLight(0xfff6ec, 2)); key.position.set(-5.5, 9.5, 9); key.target.position.set(0, 1.6, 0); key.castShadow = true;
    key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048); const c = key.shadow.camera; c.left = -6; c.right = 6; c.top = 6; c.bottom = -4; c.near = 2; c.far = 28; key.shadow.radius = 4; key.shadow.normalBias = 0.03; key.shadow.bias = -0.0004; s.add(key, key.target);
    this.fill = new T.HemisphereLight(0xdfe0ff, 0x6a4f3a, 0.4); s.add(this.fill);
    this.rim = new T.DirectionalLight(0x8f7bff, 0.6); this.rim.position.set(7, 4, -1.5); s.add(this.rim);
    // Корпус ішіндегі RGB жарығы (rig ішінде, бірге бұрылады)
    this.glow = (LITE ? [[20, 270, 215, 1.7]] : [[70, 255, 215, 1], [-70, 350, 190, 0.7], [60, 140, 265, 0.3]]).map(([x, y, z, k]) => { const l = new T.PointLight(0xffffff, 0, 5.2, 1.6); l.position.set(x, y, z); l.userData.k = k; this.rig.root.add(l); return l; });
  }
  composer() {
    const { r } = this, w = this.w, h = this.h;
    this.fx?.dispose?.(); this.fx = null;
    if (this.level === 0) return;
    const rt = new T.WebGLRenderTarget(w * this.dpr, h * this.dpr, { type: T.HalfFloatType, samples: this.level === 2 ? 0 : 4 });
    const c = new T.EffectComposer(r, rt); c.setPixelRatio(this.dpr); c.setSize(w, h);
    if (this.level === 2) {
      const ao = (this.ao = new T.N8AOPass(this.scene, this.cam, w, h)); ao.configuration.aoRadius = 0.55; ao.configuration.distanceFalloff = 0.6; ao.configuration.intensity = 2.6; ao.configuration.halfRes = true; ao.configuration.gammaCorrection = false; ao.setQualityMode('Medium'); c.addPass(ao);
    } else c.addPass(new T.RenderPass(this.scene, this.cam));
    this.bloom = new T.UnrealBloomPass(new T.Vector2(w, h), 0.4, 0.5, 1); c.addPass(this.bloom);
    if (this.level === 2) c.addPass(new T.SMAAPass());
    c.addPass(new T.OutputPass()); this.fx = c;
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    if (w === this.w && h === this.h) return; this.w = w; this.h = h;
    this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h;
    if (this.level && !this.fx) this.composer(); else if (this.fx) this.fx.setSize(w, h);
    this.reframe(); this.wake();
  }
  // Панельдер жауып тұрған жерді есепке алып, компьютерді бос орынның ортасына қою
  setInset(i) { this.inset = { ...this.inset, ...i }; this.reframe(); }
  reframe(now) {
    const { l, r, t, b } = this.inset, fw = Math.max(120, this.w - l - r), fh = Math.max(120, this.h - t - b);
    const rg = this.rig, c = rg.caseDim || { D: 390, W: 220, H: 430 }, f = rg.focus, sp = rg.spreadTo, half = Math.tan((this.cam.fov * Math.PI) / 360);
    let W = (c.D * 0.84 + c.W * 0.62) / 100, Hh = c.H / 100 + (this.o.head ?? 1.5), yaw = this.o.yaw ?? -0.62, pitch = 0.12, x = 0, y = c.H / 200 + (this.o.head ?? 1.5) * 0.42, z = 0;
    const wide = (rg.wide = fw / fh > 1.2); if (sp > 0) { rg.targets(); const aio = rg.p.cooler?.type === 'aio'; W = wide ? (aio ? 14.2 : 12.4) : 7.8; Hh = wide ? 6.2 : 9.1; yaw = -0.7; pitch = wide ? 0.1 : 0.06; x = wide ? (aio ? -2.05 : -1.35) : 0; y = wide ? 2.75 : 4.3; z = 0; }
    else if (f && f !== 'case' && rg.slots[f]) {
      const h = rg.shown(f, f), k = { cpu: [1.5, 1.1, -0.2], ssd: [1.7, 1.2, -0.18], ram: [2.4, 1.9, -0.5], gpu: [4.1, 2.8, -0.22], board: [3.9, 3.9, -0.36], psu: [2.9, 2.2, -0.32], cooler: [2.9, 2.6, -0.42] }[f], big = f === 'cooler' && rg.p.cooler?.type === 'aio';
      W = big ? 4.6 : k[0]; Hh = big ? 4.6 : k[1]; yaw = big ? -0.5 : k[2]; pitch = f === 'gpu' ? 0.1 : 0.14;
      const p = new T.Vector3(...h.p).multiplyScalar(0.01), m = rg.L.m;
      if (f === 'board') p.add(new T.Vector3(m.w / 200, -m.h / 200, 0)); if (f === 'gpu') p.x += rg.p.gpu.len / 200; if (f === 'ram') p.x += rg.L.m.ram.at(-1) / 100 - 0.1; if (big) p.set(0, c.H / 180, 0.4);
      const cs = Math.cos(yaw), sn = Math.sin(yaw); x = p.x * cs + p.z * sn; z = -p.x * sn + p.z * cs; y = p.y;
      W *= 1.25; Hh *= 1.3;
    }
    const need = Math.max((Hh / 2 / half) * (this.h / fh), (W / 2 / (half * this.cam.aspect)) * (this.w / fw)) * (this.o.pad ?? 1.12);
    this.home = { yaw, pitch, dist: need + (f || sp ? 0 : c.W / 200), x, y, z }; Object.assign(this.want, this.home); this.zoom = 1;
    if (now) Object.assign(this.view, this.want);
    this.wake();
  }
  controls() {
    const el = this.canvas, pts = new Map(); let moved = 0, pinch = 0, last = 0;
    el.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; this.vel = 0; last = performance.now(); if (e.pointerType === 'mouse' || this.o.touch !== 'pan-y') el.setPointerCapture(e.pointerId); this.dragging = true; this.wake(); });
    el.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') this.hover(e); return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoomBy(pinch / d); pinch = d; return; }
      const now = performance.now(), dt = Math.max(8, now - last) / 1000; last = now;
      this.want.yaw += dx * 0.0075; this.view.yaw += dx * 0.0075; this.vel = damp(this.vel, (dx * 0.0075) / dt, 20, dt);
      this.want.pitch = T.MathUtils.clamp(this.want.pitch + dy * 0.004, -0.02, 0.95); this.wake();
    });
    const up = (e) => { if (!pts.delete(e.pointerId)) return; pinch = 0; if (!pts.size) { this.dragging = false; if (performance.now() - last > 60) this.vel = 0; if (moved < 6 && e.type === 'pointerup') this.pick(e); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    if (this.o.wheel !== false) el.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(Math.exp(e.deltaY * 0.0011)); }, { passive: false });
    el.style.touchAction = this.o.touch || 'none';
  }
  zoomBy(k) { const z = T.MathUtils.clamp(this.zoom * k, 0.42, 1.5); this.want.dist *= z / this.zoom; this.zoom = z; this.wake(); }
  turn(d) { this.want.yaw += d; this.wake(); }
  ray(e) { const b = this.canvas.getBoundingClientRect(), v = new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), r = (this.rc ||= new T.Raycaster()); r.setFromCamera(v, this.cam); return r; }
  pick(e) {
    if (!this.o.onPick) return; const r = this.ray(e), hits = r.intersectObjects(Object.values(this.rig.slots).filter((s) => s.cat !== 'cables' && s.obj.visible).map((s) => s.obj), true);
    const cat = (o) => { while (o) { if (o.userData.cat) return o.userData.cat; o = o.parent; } };
    const see = hits.filter((h) => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return !h.object.material.transparent || h.object.material.map; });
    if (see.length) this.o.onPick(cat(see[0].object)); else if (hits.length) this.o.onPick('case');
  }
  hover(e) {
    if (!this.o.onPick || performance.now() - (this.hv || 0) < 60) return; this.hv = performance.now();
    const r = this.ray(e), inv = new T.Matrix4(), v = new T.Vector3(); let on = false;
    for (const s of Object.values(this.rig.slots)) { if (s.cat === 'cables') continue; this.rig.anchor(s.cat, v); const q = r.ray.clone().applyMatrix4(inv.copy(s.obj.matrixWorld).invert()); if (q.intersectsBox(s.box)) { on = true; break; } }
    this.canvas.style.cursor = on ? 'pointer' : 'grab';
  }
  setRgb(name, now) { this.rgbName = name; const c = RGB_COLORS[name]; this.modeTo = c ? 0 : 1; if (c) this.colTo = new T.Color(...c); if (now) { rgb.uMode.value = this.modeTo; if (c) rgb.uColor.value.copy(this.colTo); } this.wake(); }
  setDay(v, now) { this.dayTo = v; if (now) this.day = v; this.r.shadowMap.needsUpdate = true; this.wake(); }
  light() {
    const d = this.day, n = 1 - d, L = (a, b) => a + (b - a) * d;
    this.wallMat.color.copy(this.wallNight).lerp(this.wallDay, d); this.scene.environmentIntensity = L(0.34, 0.62); this.key.intensity = L(0.85, 2.3); this.fill.intensity = L(0.16, 0.42); this.rim.intensity = L(1.5, 0.5); this.r.toneMappingExposure = L(1.12, 1);
    this.key.color.setRGB(L(0.8, 1), L(0.76, 0.965), L(1, 0.92));
    const f = this.neon * L(1, 0.34); this.neonMat.color.setRGB(0.3 + 1.25 * f, 0.3 + 1.2 * f, 0.33 + 1.3 * f); this.glowMat.color.setRGB(0.2 * f, 0.17 * f, 0.34 * f); this.neonLight.intensity = 9 * f * n + f;
    const p = L(1, 0.5); rgb.uPower.value = L(1, 0.92);
    const c = new T.Color(); for (const [i, l] of this.glow.entries()) { if (rgb.uMode.value > 0.5) c.setHSL((i * 0.33 + this.time * 0.07) % 1, 1, 0.55); else c.copy(rgb.uColor.value); l.color.copy(c); l.intensity = this.lit ? 2.5 * p * l.userData.k * (1 - 0.85 * this.rig.spread) : 0; }
    if (this.bloom) this.bloom.strength = L(0.34, 0.16);
  }
  run() { const go = this.onscreen !== false && !document.hidden && !this.dead; if (go && !this.raf) { this.lastT = 0; this.raf = requestAnimationFrame((t) => this.frame(t)); } else if (!go && this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; } }
  wake() { this.awake = 30; this.run(); }
  frame(t) {
    this.raf = requestAnimationFrame((x) => this.frame(x)); if (this.hold) return;
    // Телефон: қозғалыс кезінде 60, тек желдеткіш айналып тұрса 30 кадр. Батарея мен қызуды үнемдейді
    const gap = this.lastT ? t - this.lastT : 16; if (LITE && gap < (this.still ? 30 : 13)) return;
    const raw = gap / 1000, dt = Math.min(0.05, raw), was = this.still; this.lastT = t; this.step(dt); this.adapt(raw, was);
  }
  // Кадр баяуласа, алдымен көлеңке-AO, сосын bloom, сосын айқындық төмендейді
  adapt(raw, still) {
    this.frames++; if (this.frames < 45 || raw > 0.25) return; this.slow = damp(this.slow, raw > (LITE && still ? 0.05 : 0.0245) ? 1 : 0, 1.2, raw);
    if (this.slow > 0.72) { this.slow = 0; this.frames = 0; if (this.level > 0) { this.level--; this.fx = null; this.composer(); } else if (this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.35); this.r.setPixelRatio(this.dpr); this.r.setSize(this.w, this.h, false); } }
  }
  step(dt) {
    const v = this.view, w = this.want, calm = reduced.matches, k = calm ? 60 : 5.2; this.time += calm ? 0 : dt; rgb.uTime.value = this.time;
    const rigMoved = this.rig.update(dt, calm); this.rig.spin = calm ? 0 : 1;
    if (!this.dragging && Math.abs(this.vel) > 0.02 && !calm) { w.yaw += this.vel * dt; this.vel *= Math.exp(-3.2 * dt); }
    const y0 = v.yaw; for (const q of ['yaw', 'pitch', 'dist', 'x', 'y', 'z']) v[q] = damp(v[q], w[q], q === 'yaw' && this.dragging ? 30 : k, dt);
    this.day = damp(this.day, this.dayTo, calm ? 60 : 4, dt);
    rgb.uMode.value = damp(rgb.uMode.value, this.modeTo, 6, dt); rgb.uColor.value.lerp(this.colTo || rgb.uColor.value, 1 - Math.exp(-6 * dt));
    const s = this.rig.slots; this.lit = !!(s.case && this.rig.p.case?.rgb) || !!this.rig.p.cooler?.rgb || !!this.rig.p.ram?.rgb;
    this.light(); this.rig.root.rotation.y = v.yaw;
    const cy = v.y + Math.sin(v.pitch) * v.dist, cz = Math.cos(v.pitch) * v.dist; this.cam.position.set(v.x, Math.max(0.25, cy), v.z + cz); this.cam.lookAt(v.x, v.y, v.z);
    const { l, r, t, b } = this.inset, ox = (r - l) / 2, oy = (b - t) / 2; this.cam.setViewOffset(this.w, this.h, ox, oy, this.w, this.h);
    this.sign.position.x = (this.o.signX ?? 0);
    // Көлеңке тек қозғалыс кезінде қайта салынады; телефонда әр үшінші кадрда
    const turn = Math.abs(v.yaw - y0) > 1e-4, live = rigMoved || turn || this.awake > 0; if (this.awake > 0) this.awake--;
    if (live) { if (!LITE || (this.sh = (this.sh || 0) + 1) % 3 === 0) this.r.shadowMap.needsUpdate = true; this.dirty = true; } else if (this.dirty) { this.r.shadowMap.needsUpdate = true; this.dirty = false; }
    this.still = !live && !this.dragging && Math.abs(w.dist - v.dist) + Math.abs(w.pitch - v.pitch) + Math.abs(w.x - v.x) + Math.abs(w.y - v.y) < 0.01 && Math.abs(this.dayTo - this.day) < 0.01;
    this.o.onStep?.(dt); this.r.info.reset();
    if (this.fx) this.fx.render(dt); else this.r.render(this.scene, this.cam);
    this.o.onFrame?.(this);
  }
  project(cat, out = {}) {
    const p = this.rig.anchor(cat, (this.tmp ||= new T.Vector3())); if (!p) return null; p.project(this.cam);
    out.x = ((p.x + 1) / 2) * this.w; out.y = ((1 - p.y) / 2) * this.h; out.on = p.z < 1; return out;
  }
  // Бөлшектелген көріністегі белгінің орны: бөлшектің дәл асты
  under(cat, out = {}) {
    const s = this.rig.slots[cat]; if (!s?.mid) return null;
    const v = (this.tmp ||= new T.Vector3()).copy(s.mid); v.y -= s.half; v.applyMatrix4(this.rig.root.matrixWorld).project(this.cam);
    out.x = ((v.x + 1) / 2) * this.w; out.y = Math.min(((1 - v.y) / 2) * this.h + 4, this.h - this.inset.b - 50); return out;
  }
  // Басты бет: скроллмен бөлшектеу. p = 0..1, a/b — екі күйдегі бос орын
  scrub(p, a, b) {
    const rg = this.rig, key = [this.w, this.h, a.l, a.r, a.t, a.b, b.l, b.t, rg.slots.case?.key].join();
    if (this.scrubKey !== key) {
      this.scrubKey = key; rg.direct = true; rg.spreadTo = 0; this.inset = a; this.reframe(); this.A = { ...this.home };
      rg.spreadTo = 1; this.inset = b; this.reframe(); this.B = { ...this.home }; this.lastP = -1;
    }
    if (p === this.lastP) return; this.lastP = p;
    const e = p * p * (3 - 2 * p); rg.spread = rg.spreadTo = p;
    for (const q of Object.keys(this.A)) this.want[q] = this.A[q] + (this.B[q] - this.A[q]) * e;
    this.inset = Object.fromEntries(['l', 'r', 't', 'b'].map((q) => [q, a[q] + (b[q] - a[q]) * e])); this.wake();
  }
  async ready() {
    const next = () => new Promise((r) => setTimeout(r)); await next(); this.scene.environment = makeEnv(this.r, { size: LITE ? 128 : 256 }); await next(); while (this.rig.queue?.length) { this.rig.pump(); await next(); }
    this.rig.update(0.001); this.light(); try { await this.r.compileAsync(this.scene, this.cam); } catch {} this.hold = false; this.lastT = 0; }
}
export { FONT };
