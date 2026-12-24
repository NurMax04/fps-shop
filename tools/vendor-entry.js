// Сайт қолданатын Three.js бөліктері ғана. Қайта жинау: README.md, «vendor» бөлімі.
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Object3D, Mesh, InstancedMesh, Color, Vector2, Vector3, Matrix4, Quaternion, Euler, Box3,
  BufferGeometry, BufferAttribute, Float32BufferAttribute, BoxGeometry, PlaneGeometry, CylinderGeometry, CircleGeometry, RingGeometry,
  TorusGeometry, TubeGeometry, ExtrudeGeometry, ShapeGeometry, SphereGeometry, Shape, Path, CatmullRomCurve3, CurvePath, LineCurve3,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, CanvasTexture, WebGLRenderTarget, PMREMGenerator,
  DirectionalLight, SpotLight, PointLight, HemisphereLight, AmbientLight, RectAreaLight, Raycaster, MathUtils,
  SRGBColorSpace, NoColorSpace, LinearSRGBColorSpace, NeutralToneMapping, ACESFilmicToneMapping, AgXToneMapping, PCFShadowMap, VSMShadowMap,
  RepeatWrapping, ClampToEdgeWrapping, DoubleSide, FrontSide, BackSide, AdditiveBlending, NormalBlending, HalfFloatType, UnsignedByteType, LinearFilter,
} from 'three';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
export { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
export { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
export { N8AOPass } from 'n8ao';
