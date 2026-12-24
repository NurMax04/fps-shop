// Модель құрастыруға арналған ортақ құралдар: материалдар, геометрияны біріктіру, жазулар, RGB жарығы.
// Барлық өлшем миллиметрде; сахнада 0.01 есе кішірейтіледі.
import * as T from '../../vendor/three.js';

// Телефонда модельдер қарапайымырақ, жазулар ұсақ текстурада: айырмасы көрінбейді, ал салынуы әлдеқайда жылдам
export const LITE = matchMedia('(pointer: coarse)').matches;
const seg = (n, k, min) => (LITE ? Math.max(min, Math.round(n * k)) : n);

const std = (color, roughness = 0.6, metalness = 0, extra = {}) =>
  new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export const M = {
  black: std(0x1a1b20, 0.64, 0.15),
  blackSoft: std(0x24252b, 0.82, 0),
  blackGloss: std(0x0b0c10, 0.22, 0.2),
  graphite: std(0x34363e, 0.45, 0.6),
  gun: std(0x4b4e58, 0.5, 0.8),
  white: std(0xc6c9d4, 0.42, 0.05),
  whiteSoft: std(0xb2b6c3, 0.7, 0),
  silver: std(0xb9bcc6, 0.34, 0.85),
  alu: std(0xc9ccd4, 0.36, 0.95),
  nickel: std(0xd4d6dc, 0.2, 1),
  copper: std(0xc97f52, 0.28, 1),
  gold: std(0xdcb14a, 0.3, 1),
  slot: std(0x101116, 0.66, 0),
  slotGrey: std(0x7c808c, 0.5, 0.1),
  steel: std(0x8d919c, 0.36, 0.9),
  pcbBlack: std(0x14161b, 0.55, 0.05),
  pcbWhite: std(0xbfc3cf, 0.5, 0.02),
  pcbGreen: std(0x1c4a34, 0.5, 0.05),
  chip: std(0x0e0f12, 0.38, 0),
  red: std(0xc3202e, 0.45, 0.2),
  violet: std(0x5200ff, 0.4, 0.1),
  walnut: std(0x8a5a36, 0.6, 0),
  rubber: std(0x0d0d10, 0.9, 0),
  glass: new T.MeshPhysicalMaterial({
    color: 0x10111a, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.07,
    envMapIntensity: 1.1, depthWrite: false, side: T.FrontSide,
  }),
};
export const tone = (c) => (c === 'white' ? M.white : c === 'silver' ? M.silver : M.black);
export const toneSoft = (c) => (c === 'white' ? M.whiteSoft : M.blackSoft);

// ── RGB жарығы: бүкіл сайтқа ортақ бір түс ──────────────────────────────
export const rgb = {
  uMode: { value: 0 },
  uColor: { value: new T.Color(0.62, 0.12, 1) },
  uTime: { value: 0 },
  uPower: { value: 1 },
};
const rgbMat = (gain, opacity = 1) => {
  const m = new T.ShaderMaterial({
    uniforms: { ...rgb, uGain: { value: gain }, uAlpha: { value: opacity } },
    transparent: opacity < 1,
    depthWrite: opacity >= 1,
    side: T.DoubleSide,
    vertexShader: `attribute float aHue; attribute float aGlow; varying float vH; varying float vG;
      void main(){ vH=aHue; vG=aGlow; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uMode,uTime,uPower,uGain,uAlpha; uniform vec3 uColor; varying float vH; varying float vG;
      vec3 hsv(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
      void main(){
        vec3 rb = hsv(fract(vH+uTime*.07)); rb = mix(rb, vec3(1.), .06);
        vec3 c = mix(uColor, rb, uMode);
        float lum = vG*uPower*uGain;
        vec3 o = c*lum + vec3(1.)*smoothstep(.8,1.05,vG)*uPower*uGain*.16;
        gl_FragColor = vec4(o, uAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  m.userData.rgb = true;
  return m;
};
export const RGB = { bright: rgbMat(2.1), mid: rgbMat(1.3), blade: rgbMat(1.7), dim: rgbMat(0.55) };

// ── Геометрияны материал бойынша біріктіру ─────────────────────────────
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
export const mat4 = (p = [0, 0, 0], r = [0, 0, 0], s = 1) =>
  new T.Matrix4().compose(
    _p.set(...p), _q.setFromEuler(_e.set(...r)),
    Array.isArray(s) ? _s.set(...s) : _s.set(s, s, s));

const boxes = new Map(); // бірдей қораптар қайта есептелмейді
export class Kit {
  constructor() { this.map = new Map(); this.extra = []; this.rotors = []; this.stack = [new T.Matrix4()]; }
  get top() { return this.stack[this.stack.length - 1]; }
  push(p, r, s) { this.stack.push(this.top.clone().multiply(mat4(p, r, s))); return this; }
  pop() { this.stack.pop(); return this; }

  // Геометрияны түрлендіріп, тікелей сан тізбегіне жазу: аралық объектілерсіз, әлсіз телефонда бірнеше есе жеңіл
  add(geo, mat, p, r, s) {
    const A = geo.attributes, idx = geo.index?.array, n = idx ? idx.length : A.position.count, lit = mat.userData.rgb;
    const e = _m.copy(this.top).multiply(mat4(p, r, s)).elements, P = A.position.array, N = A.normal.array, U = A.uv?.array;
    const o = { n, p: new Float32Array(n * 3), v: new Float32Array(n * 3), u: new Float32Array(n * 2) };
    for (let i = 0; i < n; i++) {
      const j = idx ? idx[i] : i, a = j * 3, b = i * 3, x = P[a], y = P[a + 1], z = P[a + 2], nx = N[a], ny = N[a + 1], nz = N[a + 2];
      o.p[b] = e[0] * x + e[4] * y + e[8] * z + e[12]; o.p[b + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; o.p[b + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const vx = e[0] * nx + e[4] * ny + e[8] * nz, vy = e[1] * nx + e[5] * ny + e[9] * nz, vz = e[2] * nx + e[6] * ny + e[10] * nz, l = 1 / (Math.hypot(vx, vy, vz) || 1);
      o.v[b] = vx * l; o.v[b + 1] = vy * l; o.v[b + 2] = vz * l;
      if (U) { o.u[i * 2] = U[j * 2]; o.u[i * 2 + 1] = U[j * 2 + 1]; }
    }
    if (lit) {
      const H = A.aHue?.array, G = A.aGlow?.array; o.h = new Float32Array(n); o.g = new Float32Array(n);
      for (let i = 0; i < n; i++) { const j = idx ? idx[i] : i; o.g[i] = G ? G[j] : 1; o.h[i] = H ? H[j] : Math.atan2(P[j * 3 + 1], P[j * 3]) / 6.2832 + 0.5; }
      // үшбұрыш 0/1 шегін кесіп өтпесін
      if (!H) for (let i = 0; i < n; i += 3) { const mx = Math.max(o.h[i], o.h[i + 1], o.h[i + 2]); for (let j = 0; j < 3; j++) if (mx - o.h[i + j] > 0.5) o.h[i + j] += 1; }
    }
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(o);
    return this;
  }
  box(w, h, d, mat, p, r, bevel = 0) {
    const b = Math.min(bevel, w / 2.05, h / 2.05, d / 2.05);
    const key = `${w},${h},${d},${b}`; let g = boxes.get(key);
    if (!g) { g = b > 0 ? new T.RoundedBoxGeometry(w, h, d, LITE ? 1 : 2, b) : new T.BoxGeometry(w, h, d); if (boxes.size > 600) boxes.clear(); boxes.set(key, g); }
    return this.add(g, mat, p, r);
  }
  // axis — цилиндр осі
  cyl(rad, h, mat, p, axis = 'z', n = 28, rad2 = rad) {
    const r = axis === 'z' ? [Math.PI / 2, 0, 0] : axis === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0];
    return this.add(new T.CylinderGeometry(rad, rad2, h, seg(n, 0.6, Math.min(n, 10))), mat, p, r);
  }
  tube(pts, rad, mat, n = 28, rs = 8, tension = 0.5) {
    const c = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), false, 'catmullrom', tension);
    return this.add(new T.TubeGeometry(c, seg(n, 0.65, 6), rad, seg(rs, 0.65, 5), false), mat);
  }
  // тік пішін: контур + қалыңдық (z бойымен)
  plate(shape, depth, mat, p, r, bevel = 0, curve = 24) {
    const g = new T.ExtrudeGeometry(shape, {
      depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: LITE ? 1 : 2, curveSegments: seg(curve, 0.6, 5),
    });
    if (bevel) g.translate(0, 0, bevel);
    return this.add(g, mat, p, r);
  }
  mesh(m, p, r) { // бөлек тұратын зат (жазу, экран)
    const mm = this.top.clone().multiply(mat4(p, r)); mm.decompose(m.position, m.quaternion, m.scale); this.extra.push(m); return this;
  }
  build(name = '') {
    const g = new T.Group(); g.name = name;
    for (const [mat, list] of this.map) {
      const n = list.reduce((k, o) => k + o.n, 0), geo = new T.BufferGeometry();
      const join = (key, size) => { const out = new Float32Array(n * size); let at = 0; for (const o of list) { out.set(o[key], at); at += o[key].length; } return new T.BufferAttribute(out, size); };
      geo.setAttribute('position', join('p', 3)); geo.setAttribute('normal', join('v', 3)); geo.setAttribute('uv', join('u', 2));
      if (mat.userData.rgb) { geo.setAttribute('aHue', join('h', 1)); geo.setAttribute('aGlow', join('g', 1)); }
      const me = new T.Mesh(geo, mat);
      const solid = !mat.transparent && !mat.userData.rgb;
      me.castShadow = solid; me.receiveShadow = !mat.userData.rgb;
      if (mat === M.glass) me.renderOrder = 5; else if (mat === MESH.black || mat === MESH.white) me.renderOrder = 3;
      g.add(me);
    }
    this.extra.forEach((m) => g.add(m));
    g.userData.rotors = this.rotors.map((x) => x.spin);
    this.rotors.forEach((x) => g.add(x.holder));
    return g;
  }
}

// ── Пішіндер ───────────────────────────────────────────────────────────
export function roundRect(w, h, r = 4, cx = 0, cy = 0, S = T.Shape) {
  const s = new S(), x = cx - w / 2, y = cy - h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export const hole = (r, x, y) => { const p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
export const poly = (pts, S = T.Shape) => { const s = new S(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };

// ── Кенеп текстуралары ─────────────────────────────────────────────────
export const FONT = 'Onest, "Segoe UI", Arial, sans-serif';
export function canvasTex(w, h, draw, { srgb = true, repeat = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 8;
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
// Бетке жапсырылатын жазу/сурет. px — 1 мм-ге неше пиксель
export function decal(w, h, draw, { px = 8, glow = 0, rough = 0.5, metal = 0 } = {}) {
  if (LITE) px *= 0.6;
  const map = canvasTex(Math.round(w * px), Math.round(h * px), (c, W, H) => { c.scale(px, px); draw(c, w, h); });
  const mat = glow
    ? new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: new T.Color(glow, glow, glow) })
    : new T.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: rough, metalness: metal });
  mat.polygonOffset = true; mat.polygonOffsetFactor = -2;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
  m.renderOrder = 2; m.receiveShadow = !glow; m.userData.own = true;
  return m;
}
export const text = (c, s, x, y, size, color, { weight = 700, align = 'left', spacing = 0, max } = {}) => {
  c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.letterSpacing = spacing + 'px';
  if (max) { const k = c.measureText(s).width; if (k > max) { c.font = `${weight} ${size * max / k}px ${FONT}`; } }
  c.fillText(s, x, y); c.letterSpacing = '0px';
};

// Тесілген темір тор
const meshTex = canvasTex(128, 222, (c, w, h) => {
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out';
  const r = 44; const hex = (x, y) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + r * Math.cos(i * 1.0472 + 0.5236), y + r * Math.sin(i * 1.0472 + 0.5236)); c.fill(); };
  for (const y of [0, h]) for (const x of [0, w]) hex(x, y); hex(w / 2, h / 2);
}, { repeat: true });
export const MESH = {
  black: new T.MeshStandardMaterial({ color: 0x191a1f, roughness: 0.6, metalness: 0.4, map: meshTex, transparent: true, depthWrite: false, side: T.DoubleSide, alphaTest: 0.04 }),
  white: new T.MeshStandardMaterial({ color: 0xc6c9d4, roughness: 0.55, metalness: 0.1, map: meshTex, transparent: true, depthWrite: false, side: T.DoubleSide, alphaTest: 0.04 }),
};
export function meshPanel(w, h, cell = 4.2) {
  const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / cell, (uv.getY(i) * h) / (cell * 1.734));
  return g;
}

// ── Желдеткіш ──────────────────────────────────────────────────────────
function bladeGeo(r0, r1, n, sweep, chord, depth) {
  const pos = [], hue = [], glow = [], U = LITE ? 4 : 6, V = LITE ? 2 : 3;
  const pt = (b, u, v) => {
    const r = r0 + (r1 - r0) * u, a = (b / n) * 6.2832 + sweep * u * u + (v - 0.5) * chord * (1 - 0.18 * u);
    return [Math.cos(a) * r, Math.sin(a) * r, (v - 0.5) * depth * (1 - 0.35 * u)];
  };
  for (let b = 0; b < n; b++) for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]];
    for (const [a, c] of q) {
      const p = pt(b, a / U, c / V); pos.push(...p); hue.push(b / n + a / U * 0.12);
      glow.push(1.02 - 0.74 * Math.pow(a / U, 0.75) + 0.14 * (c / V));
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('aHue', new T.Float32BufferAttribute(hue, 1));
  g.setAttribute('aGlow', new T.Float32BufferAttribute(glow, 1));
  g.computeVertexNormals();
  return g;
}
const rotorCache = new Map();
const bladeDark = std(0x202228, 0.45, 0.1, { side: T.DoubleSide });
const bladeWhite = std(0xc4c8d3, 0.45, 0, { side: T.DoubleSide });
export function rotor(size, { lit = true, color = 'black', n = 9, hub = 0.17, ringed = false } = {}) {
  const key = [size, lit, color, n, hub, ringed].join();
  if (!rotorCache.has(key)) {
    const R = size * 0.462, r0 = size * hub;
    const k = new Kit();
    const bm = lit ? RGB.blade : color === 'white' ? bladeWhite : bladeDark;
    k.add(bladeGeo(r0 * 0.96, R, n, 0.55, 5.1 / n * 0.92, size * 0.13), bm);
    k.cyl(r0, size * 0.16, color === 'white' ? M.white : M.black, [0, 0, 0], 'z', 32);
    k.add(new T.TorusGeometry(r0 * 0.86, 0.6, 6, 32), color === 'white' ? M.silver : M.graphite, [0, 0, size * 0.08]);
    if (ringed) k.add(new T.TorusGeometry(R, 1.1, 6, 60), bm === RGB.blade ? RGB.mid : bm, [0, 0, 0]);
    rotorCache.set(key, k);
    const g = k.build(); g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.geometry.userData.shared = true; } });
    rotorCache.set(key, g);
  }
  return rotorCache.get(key).clone();
}
// Корпус/радиатор желдеткіші. Осі — жергілікті z, жүзі +z жаққа қарайды
export function fan(k, p, r, { size = 120, depth = 25, color = 'black', lit = true, style = 'ring' } = {}) {
  const fm = color === 'white' ? M.white : M.black;
  const sh = roundRect(size, size, size * 0.06); sh.holes.push(hole(size * 0.475, 0, 0));
  const o = size / 2 - size * 0.06;
  for (const [x, y] of [[o, o], [-o, o], [o, -o], [-o, -o]]) sh.holes.push(hole(size * 0.018, x, y));
  k.push(p, r);
  k.plate(sh, depth, fm, [0, 0, -depth / 2], [0, 0, 0], 0.8, 14);
  for (let i = 0; i < 4; i++) k.box(size * 0.94, 3, 3, fm, [0, 0, -depth / 2 + 2], [0, 0, i * 0.785 + 0.2]);
  k.cyl(size * 0.18, 5, fm, [0, 0, -depth / 2 + 3]);
  if (lit && style === 'ring') {
    k.add(new T.RingGeometry(size * 0.44, size * 0.475, 64), RGB.bright, [0, 0, depth / 2 + 0.3]);
  } else if (lit && style === 'edge') {
    const s2 = roundRect(size - 5, size - 5, size * 0.05); s2.holes.push(roundRect(size - 11, size - 11, size * 0.04, 0, 0, T.Path));
    k.add(new T.ShapeGeometry(s2), RGB.bright, [0, 0, depth / 2 + 0.3]);
    k.add(new T.RingGeometry(size * 0.447, size * 0.47, 64), RGB.mid, [0, 0, depth / 2 + 0.3]);
  }
  addRotor(k, rotor(size * 0.95, { lit, color }), [0, 0, 1]);
  k.pop();
}
export function addRotor(k, obj, p, r) {
  const holder = new T.Group();
  k.top.clone().multiply(mat4(p, r)).decompose(holder.position, holder.quaternion, holder.scale);
  holder.add(obj); k.rotors.push({ holder, spin: obj });
}

// Екі нүкте арасындағы өрілген кабель таспасы. dir — таспаның ені бойымен бағыт
export function ribbon(k, pts, count, pitch, dir, mat, rad = 1.7) {
  for (let i = 0; i < count; i++) {
    const o = (i - (count - 1) / 2) * pitch;
    k.tube(pts.map(([x, y, z]) => [x + dir[0] * o, y + dir[1] * o, z + dir[2] * o]), rad, mat, 22, 6);
  }
}

export function disposeGroup(g) {
  g.traverse((o) => {
    if (!o.isMesh) return;
    if (!o.geometry.userData.shared) o.geometry.dispose();
    if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); }
  });
}
export { T };
