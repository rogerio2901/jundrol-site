/* Interactive 3D parts for the home page. Illustrative geometry, built in code (no model files). */
import * as THREE from './three.module.min.js';
import { OrbitControls } from './OrbitControls.js';
import { RoomEnvironment } from './RoomEnvironment.js';

const steel = () => new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.3 });
const polished = () => new THREE.MeshStandardMaterial({ color: 0xe4e7ec, metalness: 1, roughness: 0.2, envMapIntensity: 1.4 });
const SEG = 96;

// Closed cross-section [r, y] revolved around the Y axis.
function ring(profile, material) {
  const pts = [...profile, profile[0]].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, SEG), material);
}

// Raceway groove: points along an arc around the ball centre, clipped to the ring face.
function groove(pitch, radius, face, sign, half) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const y = -half + (2 * half * i) / 16;
    const r = pitch + sign * Math.sqrt(Math.max(radius * radius - y * y, 0));
    pts.push([sign > 0 ? Math.max(r, face) : Math.min(r, face), y]);
  }
  return pts;
}

function ballBearing({ outer = 26, bore = 12.5, width = 15, inner = 16.2, outerFace = 22.4, extend = 0 } = {}) {
  const g = new THREE.Group();
  const pitch = (outerFace + inner) / 2, ball = (outerFace - inner) / 2 + 0.9, h = width / 2;
  const groovedOuter = groove(pitch, ball + 0.15, outerFace, 1, 3.8).reverse();
  g.add(ring([[outerFace, -h], [outer - 0.6, -h], [outer, -h + 0.6], [outer, h - 0.6], [outer - 0.6, h], [outerFace, h], ...groovedOuter], steel()));
  const ih = h + extend;
  const groovedInner = groove(pitch, ball + 0.15, inner, -1, 3.8);
  g.add(ring([[bore, -ih], [inner, -ih], ...groovedInner, [inner, ih], [bore + 0.6, ih], [bore, ih - 0.6]], steel()));
  const balls = 9, geo = new THREE.SphereGeometry(ball, 40, 24), mat = polished();
  for (let i = 0; i < balls; i++) {
    const a = (i / balls) * Math.PI * 2, b = new THREE.Mesh(geo, mat);
    b.position.set(Math.cos(a) * pitch, 0, Math.sin(a) * pitch);
    g.add(b);
  }
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(pitch, pitch, ball * 1.1, SEG, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x9a6b2f, metalness: 0.8, roughness: 0.35, side: THREE.DoubleSide }));
  g.add(cage);
  return g;
}

function taperedBearing() {
  const g = new THREE.Group();
  g.add(ring([[12.5, -8], [20, -8], [20, -6.9], [18.1, -6.6], [16.2, 5.6], [16.9, 5.8], [16.9, 7.5], [12.5, 7.5]], steel()));
  g.add(ring([[24.5, -6.6], [28, -6.6], [28, 6.9], [21.3, 6.9]], steel()));
  const tilt = THREE.MathUtils.degToRad(12), n = 17;
  const geo = new THREE.CylinderGeometry(2.6, 3.15, 12, 40), mat = polished();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, holder = new THREE.Group(), roller = new THREE.Mesh(geo, mat);
    roller.position.x = 20;
    roller.rotation.z = tilt;
    holder.add(roller);
    holder.rotation.y = a;
    g.add(holder);
  }
  return g;
}

function pillowBlock() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  const c = 33, R = 32, a = THREE.MathUtils.degToRad(-22);
  s.moveTo(-63, 0); s.lineTo(63, 0); s.lineTo(63, 14); s.lineTo(40, 14);
  s.lineTo(Math.cos(a) * R, c + Math.sin(a) * R);
  s.absarc(0, c, R, a, Math.PI - a, false);
  s.lineTo(-40, 14); s.lineTo(-63, 14); s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, c, 26.3, 0, Math.PI * 2, true); s.holes.push(hole);
  const housing = new THREE.Mesh(
    new THREE.ExtrudeGeometry(s, { depth: 30, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 3, curveSegments: 64 }),
    new THREE.MeshStandardMaterial({ color: 0x5b6472, metalness: 0.35, roughness: 0.6 }));
  housing.position.z = -15;
  g.add(housing);
  const slotMat = new THREE.MeshStandardMaterial({ color: 0x1c2027, roughness: 0.9 });
  for (const x of [-49, 49]) {
    const slot = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.4, 32), slotMat);
    slot.position.set(x, 15.3, 0);
    g.add(slot);
  }
  const insert = ballBearing({ outer: 26, bore: 12.5, width: 17, inner: 16.2, outerFace: 22.4, extend: 9 });
  insert.rotation.x = Math.PI / 2; insert.position.y = c;
  g.add(insert);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 12.4, 70, 64), steel());
  shaft.rotation.x = Math.PI / 2; shaft.position.y = c;
  g.add(shaft);
  const nipple = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0xb8913a, metalness: 1, roughness: 0.3 });
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 4, 6), brass); hex.position.y = 2;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 12), brass); tip.position.y = 5.5;
  nipple.add(hex, tip); nipple.position.y = c + R;
  g.add(nipple);
  g.position.y = -c * 0.6;
  return g;
}

const MODELS = {
  esferas: { build: () => ballBearing(), tilt: [0.95, 0, 0.25], distance: 120 },
  conicos: { build: taperedBearing, tilt: [1.1, 0, 0.3], distance: 125 },
  mancal: { build: pillowBlock, tilt: [0.35, -0.6, 0], distance: 230 },
};

export function mountViewer(root) {
  const stage = root.querySelector('[data-3d-stage]');
  const canvas = document.createElement('canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    root.classList.add('viewer3d-off');
    return;
  }
  stage.append(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const light = new THREE.DirectionalLight(0xffffff, 1.2); light.position.set(60, 120, 80); scene.add(light, new THREE.HemisphereLight(0xffffff, 0x8a93a6, 1));
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false;
  canvas.style.touchAction = 'pan-y'; // let a vertical swipe scroll the page on phones
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.autoRotate = !reduced; controls.autoRotateSpeed = 1.6;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  let current;
  function show(name) {
    const m = MODELS[name] || MODELS.esferas;
    if (current) { scene.remove(current); current.traverse(o => o.geometry?.dispose()); }
    current = new THREE.Group();
    const part = m.build(); part.rotation.set(...m.tilt); current.add(part);
    scene.add(current);
    camera.position.set(0, m.distance * 0.35, m.distance); controls.target.set(0, 0, 0); controls.update();
    controls.autoRotate = !reduced;
    for (const b of root.querySelectorAll('[data-3d-model]')) b.setAttribute('aria-pressed', String(b.getAttribute('data-3d-model') === name));
    for (const p of root.querySelectorAll('[data-3d-info]')) p.hidden = p.getAttribute('data-3d-info') !== name;
  }
  for (const b of root.querySelectorAll('[data-3d-model]')) b.addEventListener('click', () => show(b.getAttribute('data-3d-model')));

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  show('esferas');
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) return;
    controls.update();
    renderer.render(scene, camera);
  });
  root.classList.add('viewer3d-ready');
}
