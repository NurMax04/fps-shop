import * as T from '../../vendor/three.js';
import { buildCpu, buildBoard, buildRam, buildSsd, buildPsu } from './small.js';
import { buildGpu } from './gpu.js';
import { buildCooler } from './cooler.js';
import { buildCase, layout } from './case.js';
import { byId } from '../data.js';
export { layout };
// Жеке тұрған бөлшек (каталог суреті үшін)
export function solo(it) {
  switch (it.cat) {
    case 'cpu': return buildCpu(it);
    case 'board': return buildBoard(it);
    case 'ram': return buildRam(it);
    case 'ssd': return buildSsd(it);
    case 'psu': return buildPsu(it);
    case 'gpu': return buildGpu(it);
    case 'cooler': return buildCooler(it);
    case 'case': return buildCase(it, layout(it, byId[it.boards.includes('ATX') ? 'msi-b850-plus' : 'asrock-b850m-pro-a'], null, null, null));
  }
}
// Каталог суретіндегі тұрысы: алдымен pre (бөлшекті бетімен қарату), сосын tilt
const H = Math.PI / 2;
export const POSE = {
  cpu: { tilt: [-0.62, 0.42, 0.1] }, board: { tilt: [-0.42, 0.5, 0.08] }, ssd: { tilt: [-0.7, 0.35, 0.42] },
  ram: { inv: [H, H, 0], tilt: [0.34, -0.5, 0.0] },
  psu: { pre: [-H, 0, 0], tilt: [0.62, 0.62, 0] },
  gpu: { pre: [-H, 0, 0], tilt: [0.32, -0.5, 0.04] },
  cooler: { pre: [-H, 0, 0], tilt: [0.42, -0.72, 0] }, aio: { tilt: [-0.1, -0.5, 0] }, case: { tilt: [0.2, -0.62, 0] },
};
export const poseOf = (it) => POSE[it.cat === 'cooler' && it.type === 'aio' ? 'aio' : it.cat];
export function applyPose(obj, pose) {
  const q = new T.Quaternion().setFromEuler(new T.Euler(...pose.tilt));
  if (pose.pre) q.multiply(new T.Quaternion().setFromEuler(new T.Euler(...pose.pre)));
  if (pose.inv) q.multiply(new T.Quaternion().setFromEuler(new T.Euler(...pose.inv)).invert());
  obj.quaternion.copy(q);
}
