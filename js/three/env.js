// Шағылысуға арналған студия: жұмсақ жарық панельдері бар бөлме
import * as T from '../../vendor/three.js';
export function makeEnv(renderer, { fill = 0.55, warm = false, size = 256 } = {}) {
  const s = new T.Scene();
  const room = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: new T.Color(fill, fill, fill * 1.06), side: T.BackSide }));
  s.add(room);
  const panel = (w, h, x, y, z, i, c = [1, 1, 1]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c[0] * i, c[1] * i, c[2] * i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(9, 4, -2, 5.6, 4, 9); panel(3, 7, -9, 1, 5, 7); panel(2.4, 8, 9.4, 1, 3, 5, warm ? [1, 0.86, 0.7] : [0.92, 0.95, 1]); panel(8, 1.2, 2, 3.4, 9.5, 5); panel(6, 2, 4, 5.6, -6, 4);
  const floor = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshBasicMaterial({ color: new T.Color(0.24, 0.2, 0.18) })); floor.rotation.x = -Math.PI / 2; floor.position.y = -3; s.add(floor);
  const g = new T.PMREMGenerator(renderer), rt = g.fromScene(s, 0.03, 0.1, 100, { size });
  g.dispose(); s.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return rt.texture;
}
