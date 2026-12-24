// Пакеттерден Three.js нысандары. Бүкіл сайт алты-ақ шейдер қолданады, бір бөлшек 1–3 рет сызылады.
import * as T from '../../vendor/three.js';
import { LITE, geoOf, builder, run } from './pack.js';
export { LITE, builder, run };
export const rgb = { uMode: { value: 0 }, uColor: { value: new T.Color(0.62, 0.12, 1) }, uTime: { value: 0 }, uPower: { value: 1 }, uEnv: { value: 0.5 } };

// Студия жарығы формуламен: шағылысу үшін текстура жүктеп, дайындаудың керегі жоқ
export const STUDIO = `
vec3 studio(vec3 d, float r){
  float w = mix(.03,.95,r); vec3 c = mix(vec3(.30,.26,.25), vec3(.62,.62,.68), smoothstep(-.6,.7,d.y))*mix(.55,1.,r);
  c += vec3(7.5,7.4,7.2)*(1.-r*.72)*smoothstep(.86-w,.86+w*.6,dot(d,vec3(-.262,.785,.561)));
  c += vec3(5.6)*(1.-r*.75)*smoothstep(.80-w,.80+w*.6,dot(d,vec3(-.870,.097,.483)));
  c += vec3(3.4,3.5,3.9)*(1.-r*.75)*smoothstep(.88-w,.88+w*.6,dot(d,vec3(.948,.101,.302)));
  c += vec3(3.6)*(1.-r*.8)*smoothstep(.93-w,.93+w*.5,dot(d,vec3(.195,.331,.923)));
  return c; }`;
const patch = (m, { vc = false, spin = false, atlas = false } = {}) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.uEnv = rgb.uEnv; s.uniforms.uTime = rgb.uTime;
    let v = s.vertexShader, f = s.fragmentShader;
    if (vc) {
      v = v.replace('#include <common>', '#include <common>\nattribute vec4 aCol; attribute vec4 aRM; varying vec3 vC; varying vec2 vRM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = pow(aCol.rgb, vec3(2.2)); vRM = aRM.xy;');
      f = f.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying vec2 vRM;').replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( vC, opacity );').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;');
    }
    if (atlas) { v = v.replace('#include <common>', '#include <common>\nattribute float aEm; varying float vEm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEm = aEm;'); f = f.replace('#include <common>', '#include <common>\nvarying float vEm;').replace('#include <emissivemap_fragment>', 'if (vEm > 0.) { totalEmissiveRadiance = diffuseColor.rgb * vEm; diffuseColor.rgb = vec3(.02); }'); }
    if (spin) v = v.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat sA = -uTime*3.2; mat2 sR = mat2(cos(sA),sin(sA),-sin(sA),cos(sA)); objectNormal.xy = sR*objectNormal.xy;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy = sR*transformed.xy;');
    f = f.replace('#include <common>', `#include <common>\nuniform float uEnv; ${STUDIO}`).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n{ vec3 q = normalize(mix(reflect(-geometryViewDir, geometryNormal), geometryNormal, material.roughness*material.roughness)); radiance += studio(inverseTransformDirection(q, viewMatrix), material.roughness)*uEnv; irradiance += studio(inverseTransformDirection(geometryNormal, viewMatrix), 1.)*uEnv*2.4; }');
    s.vertexShader = v; s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => [vc, spin, atlas].join(); return m;
};
export const standard = (o) => patch(new T.MeshStandardMaterial(o));
const HSV = 'vec3 hsv(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }';
const glowMat = (spin) => new T.ShaderMaterial({
  uniforms: rgb, side: T.DoubleSide,
  vertexShader: `attribute vec3 aH; varying vec3 vH; uniform float uTime; void main(){ vH=aH; vec3 p=position; ${spin ? 'float a=-uTime*3.2; p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy; vec4 w=instanceMatrix*vec4(p,1.);' : 'vec4 w=vec4(p,1.);'} gl_Position=projectionMatrix*modelViewMatrix*w; }`,
  fragmentShader: `uniform float uMode,uTime,uPower; uniform vec3 uColor; varying vec3 vH; ${HSV}
    void main(){ vec3 c=mix(uColor, mix(hsv(fract(vH.x+uTime*.07)),vec3(1.),.06), uMode); vec3 o=c*vH.y*vH.z*uPower+vec3(1.)*smoothstep(.8,1.05,vH.y)*vH.z*uPower*.16; gl_FragColor=vec4(o,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
});
const net = (() => { // тесілген тор
  const c = document.createElement('canvas'); c.width = 64; c.height = 111; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 111); x.globalCompositeOperation = 'destination-out';
  const hex = (a, b) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(a + 22 * Math.cos(i * 1.0472 + 0.5236), b + 22 * Math.sin(i * 1.0472 + 0.5236)); x.fill(); }; for (const b of [0, 111]) for (const a of [0, 64]) hex(a, b); hex(32, 55.5);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
})();
export const MAT = {
  o: patch(new T.MeshStandardMaterial(), { vc: true }), spin: patch(new T.MeshStandardMaterial({ side: T.DoubleSide }), { vc: true, spin: true }), rgb: glowMat(false), rgbSpin: glowMat(true),
  net: patch(new T.MeshStandardMaterial({ map: net, transparent: true, depthWrite: false, side: T.DoubleSide, alphaTest: 0.04 }), { vc: true }),
  glass: patch(new T.MeshStandardMaterial({ color: 0x10111a, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.08, depthWrite: false })),
};
const bladeGeo = new Map();
export function assemble(packs) {
  const out = new T.Group();
  for (const p of packs) {
    const g = packs.length > 1 ? new T.Group() : out; if (g !== out) { out.add(g); out.userData[p.name] = g; }
    for (const k of ['o', 'net', 'glass', 'rgb']) if (p[k]) { const m = new T.Mesh(geoOf(p[k]), MAT[k]); m.castShadow = k === 'o'; m.receiveShadow = k === 'o' || k === 'net'; m.renderOrder = { net: 3, glass: 5 }[k] || 0; g.add(m); }
    if (p.dec) {
      const t = new T.Texture(p.dec.map); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = LITE ? 2 : 8; t.needsUpdate = true;
      const m = new T.Mesh(geoOf(p.dec), patch(new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }), { atlas: true })); m.renderOrder = 2; m.receiveShadow = true; m.userData.own = true; g.add(m);
    }
    for (const b of p.blades) {
      if (!bladeGeo.has(b.key)) { const q = geoOf(b.g), n = b.g.p.length / 3; if (!b.lit) { const c = new Uint8Array(n * 4), r = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { c.set([...b.c, 255], i * 4); r.set([b.r * 255, 20], i * 4); } q.setAttribute('aCol', new T.BufferAttribute(c, 4, true)); q.setAttribute('aRM', new T.BufferAttribute(r, 4, true)); } bladeGeo.set(b.key, q); }
      const n = b.m.length / 16, m = new T.InstancedMesh(bladeGeo.get(b.key), b.lit ? MAT.rgbSpin : MAT.spin, n); m.instanceMatrix.array.set(b.m); m.frustumCulled = false; m.userData.shared = true; g.add(m);
    }
  }
  const b = packs.map((p) => p.box); out.userData.box = new T.Box3(new T.Vector3(...[0, 1, 2].map((i) => Math.min(...b.map((x) => x[i])))), new T.Vector3(...[3, 4, 5].map((i) => Math.max(...b.map((x) => x[i])))));
  return out;
}
export function dispose(g) { g.traverse((o) => { if (!o.isMesh) return; if (o.userData.shared) return o.dispose?.(); o.geometry.dispose(); if (o.userData.own) { o.material.map.image.close?.(); o.material.map.dispose(); o.material.dispose(); } }); }
// Шейдерлерді бөлшек келмей тұрып дайындау: алғашқы қозғалыста кідіріс болмайды
export function warm() {
  const g = new T.Group(), f = (n) => new Float32Array(n), base = () => ({ p: new Float32Array([0, 0, 0, 0.001, 0, 0, 0, 0.001, 0]), v: new Int8Array([0, 0, 127, 0, 0, 0, 127, 0, 0, 0, 127, 0]), i: new Uint16Array([0, 1, 2]) }), col = () => ({ c: new Uint8Array(12), r: new Uint8Array(12) });
  const cv = document.createElement('canvas'); cv.width = cv.height = 2; const id = new T.Matrix4().toArray(new Float32Array(16));
  g.add(assemble([{ name: 'w', blades: [{ key: 'warm1', lit: true, g: { ...base(), h: f(9) }, m: id }, { key: 'warm2', lit: false, c: [0, 0, 0], r: 1, g: base(), m: id }], o: { ...base(), ...col() }, net: { ...base(), ...col(), u: f(6) }, glass: base(), rgb: { ...base(), h: f(9) }, dec: { ...base(), u: f(6), e: f(3), map: cv }, box: [0, 0, 0, 0, 0, 0] }]));
  return g;
}

