// =========================================================================
// 1. THREE.JS SCENE, CAMERA, RENDERER & ORBIT CONTROLS
// =========================================================================
const canvasWrapper = document.getElementById('canvas-wrapper');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);
scene.fog = new THREE.FogExp2(0x7dd3fc, 0.011);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 260);
camera.position.set(0, 4.5, 13.5);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvasWrapper.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.minDistance = 3.5;
controls.maxDistance = 34;
controls.target.set(0, 2.0, 0);

// ការពារកុំឱ្យចុច Double Click / Double Tap ហើយ Zoom
function preventDoubleClickZoom(e) {
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
  }
}

renderer.domElement.addEventListener('dblclick', preventDoubleClickZoom, { passive: false });
window.addEventListener('dblclick', preventDoubleClickZoom, { passive: false });

let lastTouchEndTime = 0;
window.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEndTime <= 320) {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    const isInteractiveForm = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (!isInteractiveForm && e.cancelable) {
      e.preventDefault();
    }
  }
  lastTouchEndTime = now;
}, { passive: false });

let cameraAutoFollow = true;
let targetCamPos = new THREE.Vector3(0, 4.5, 13.5);
let targetLookAt = new THREE.Vector3(0, 2.0, 0);

controls.addEventListener('start', () => {
  cameraAutoFollow = false;
});

const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x334155, 0.9);
hemiLight.position.set(0, 45, 0);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.15);
dirLight.position.set(16, 26, 18);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 85;
const shadowBound = 24;
dirLight.shadow.camera.left = -shadowBound;
dirLight.shadow.camera.right = shadowBound;
dirLight.shadow.camera.top = shadowBound;
dirLight.shadow.camera.bottom = -shadowBound;
scene.add(dirLight);

// =========================================================================
// 2. DISTINCT 3D ENVIRONMENTS & PROPS (មិនជាន់គ្នារវាងរឿងផ្សេងៗ)
// =========================================================================
const environments = {
  temple: new THREE.Group(),
  village: new THREE.Group(),
  palace: new THREE.Group(),
  bodhi: new THREE.Group(),
  pailin_house: new THREE.Group(),
  pailin_gem: new THREE.Group(),
  pailin_road: new THREE.Group(),
  pailin_estate: new THREE.Group(),
  unique_story: new THREE.Group()
};
Object.values(environments).forEach(g => scene.add(g));

function makeTree(x, z, scale = 1, canopyColor = 0x16a34a) {
  const grp = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.32, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
  );
  trunk.position.y = 1.1;
  trunk.castShadow = true;

  const crownMat = new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.75 });
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 1), crownMat);
  c1.position.y = 2.8;
  c1.castShadow = true;

  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 1), crownMat);
  c2.position.set(0.65, 2.4, 0.35);
  c2.castShadow = true;

  grp.add(trunk, c1, c2);
  grp.position.set(x, 0, z);
  grp.scale.setScalar(scale);
  return grp;
}

// --- រឿងទុំទាវ ដើម ១០០% ---
(function buildTempleEnv() {
  const g = environments.temple;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  g.add(ground);

  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.7 })
  );
  platform.position.set(0, 0.2, -3.5);
  platform.receiveShadow = true;
  g.add(platform);

  const hall = new THREE.Mesh(
    new THREE.BoxGeometry(11, 4.5, 6.5),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
  );
  hall.position.set(0, 2.65, -4.5);
  hall.castShadow = true;
  hall.receiveShadow = true;
  g.add(hall);

  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 });
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.2, 4), roofMat);
  lowerRoof.position.set(0, 5.8, -4.5);
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.castShadow = true;

  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.0, 4), roofMat);
  upperRoof.position.set(0, 7.3, -4.5);
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.castShadow = true;

  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.35, 1.8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6, roughness: 0.3 })
  );
  spire.position.set(0, 9.0, -4.5);
  g.add(lowerRoof, upperRoof, spire);

  const pond = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.2, 0.12, 28),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.2 })
  );
  pond.position.set(7.5, 0.06, 2.2);
  pond.receiveShadow = true;
  g.add(pond);

  const lotusPositions = [[6.5, 1.5], [8.2, 2.6], [7.2, 3.3], [8.6, 1.3]];
  lotusPositions.forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0x15803d })
    );
    pad.position.set(lx, 0.14, lz);
    const flower = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.25, 6),
      new THREE.MeshStandardMaterial({ color: 0xf472b6 })
    );
    flower.position.set(lx, 0.26, lz);
    g.add(pad, flower);
  });

  const taukTable = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.7, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x78350f })
  );
  taukTable.position.set(-5.8, 0.35, 2.5);
  taukTable.castShadow = true;
  g.add(taukTable);

  const taukBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.25, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.3 })
  );
  taukBowl.position.set(-5.8, 0.88, 2.5);
  g.add(taukBowl);

  g.add(makeTree(-9.5, -2.5, 1.2));
  g.add(makeTree(10.5, -4.0, 1.15));
})();

(function buildVillageEnv() {
  const g = environments.village;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.88 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  g.add(ground);

  const yard = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0xd6b37c, roughness: 0.9 })
  );
  yard.position.set(0, 0.04, 1.8);
  yard.receiveShadow = true;
  g.add(yard);

  const house = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });

  const stiltCoords = [[-3.2, -2.2], [3.2, -2.2], [-3.2, 1.8], [3.2, 1.8], [0, -2.2], [0, 1.8]];
  stiltCoords.forEach(([sx, sz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.2, 8), woodMat);
    post.position.set(sx, 1.1, sz);
    post.castShadow = true;
    house.add(post);
  });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.25, 5.2), woodMat);
  deck.position.set(0, 2.25, -0.2);
  deck.castShadow = true;
  deck.receiveShadow = true;
  house.add(deck);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.6, 4.2), wallMat);
  cabin.position.set(0, 3.65, -0.4);
  cabin.castShadow = true;
  house.add(cabin);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.6, 4), roofMat);
  roof.position.set(0, 6.2, -0.3);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.15, 1, 0.85);
  roof.castShadow = true;
  house.add(roof);

  for (let s = 0; s < 6; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.36), woodMat);
    step.position.set(1.8, 0.2 + s * 0.36, 2.6 + s * 0.28);
    step.castShadow = true;
    house.add(step);
  }

  house.position.set(-2.2, 0, -3.6);
  g.add(house);

  g.add(makeTree(-9.5, -1.5, 1.25));
  g.add(makeTree(8.5, -3.5, 1.3));
  g.add(makeTree(9.5, 3.5, 1.0));
})();

(function buildPalaceEnv() {
  const g = environments.palace;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75 })
  );
  carpet.position.set(0, 0.03, 0.5);
  carpet.receiveShadow = true;
  g.add(carpet);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(22, 9, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 })
  );
  backWall.position.set(0, 4.5, -6.5);
  backWall.receiveShadow = true;
  g.add(backWall);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.25 });
  [-7, -3.5, 3.5, 7].forEach(px => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 7.5, 12), goldMat);
    pillar.position.set(px, 3.75, -4.5);
    pillar.castShadow = true;
    g.add(pillar);
  });

  const throne = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.8), goldMat);
  throne.position.set(0, 1.1, -5.2);
  throne.castShadow = true;
  g.add(throne);

  const feastTable = new THREE.Group();
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.22, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 })
  );
  tableTop.position.y = 1.05;
  tableTop.castShadow = true;
  feastTable.add(tableTop);

  for (let i = -1.4; i <= 1.4; i += 0.93) {
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.16, 0.18, 14),
      goldMat
    );
    bowl.position.set(i, 1.24, 0);
    feastTable.add(bowl);
  }
  feastTable.position.set(0, 0, -1.6);
  g.add(feastTable);
})();

(function buildBodhiEnv() {
  const g = environments.bodhi;
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.92 })
  );
  earth.rotation.x = -Math.PI / 2;
  earth.receiveShadow = true;
  g.add(earth);

  const clearing = new THREE.Mesh(
    new THREE.CylinderGeometry(6.5, 7.2, 0.08, 28),
    new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.95 })
  );
  clearing.position.set(0, 0.04, 0.5);
  clearing.receiveShadow = true;
  g.add(clearing);

  const bodhiTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.45, 5.2, 12),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 })
  );
  bodhiTrunk.position.set(-2.4, 2.6, -2.2);
  bodhiTrunk.castShadow = true;
  g.add(bodhiTrunk);

  const bodhiLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const canopyOffsets = [
    [-2.4, 5.8, -2.2, 3.2],
    [-0.5, 5.2, -1.5, 2.2],
    [-4.2, 5.3, -2.6, 2.3],
    [-2.0, 6.8, -2.5, 2.4]
  ];
  canopyOffsets.forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), bodhiLeafMat);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    g.add(puff);
  });

  g.add(makeTree(7.5, -3.5, 1.1, 0x166534));
  g.add(makeTree(-8.5, 2.5, 1.0, 0x166534));
})();

// --- ឆាកពិសេសផ្ទាល់ខ្លួនសម្រាប់ «កុលាបប៉ៃលិន» (មិនជាន់ជាមួយរឿងទុំទាវ) ---
(function buildPailinHouseEnv() {
  const g = environments.pailin_house;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0xa3a3a3, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  g.add(ground);

  const oldHouse = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 });
  const tileMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 5.0), wallMat);
  body.position.set(0, 1.5, -3.8);
  body.castShadow = true;
  body.receiveShadow = true;

  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.4, 4), tileMat);
  roof.position.set(0, 4.1, -3.8);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.2, 1, 0.9);
  roof.castShadow = true;

  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.55, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 })
  );
  bed.position.set(-4.6, 0.275, 1.2);
  bed.castShadow = true;

  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.05, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.9 })
  );
  mat.position.set(-4.6, 0.57, 1.2);

  oldHouse.add(body, roof, bed, mat);
  g.add(oldHouse);
  g.add(makeTree(-9.0, -2.0, 1.15, 0x4d7c0f));
  g.add(makeTree(8.5, -3.0, 1.2, 0x3f6212));
})();

(function buildPailinGemEnv() {
  const g = environments.pailin_gem;
  const gardenGround = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 })
  );
  gardenGround.rotation.x = -Math.PI / 2;
  gardenGround.receiveShadow = true;
  g.add(gardenGround);

  const hut = new THREE.Group();
  const hutWall = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 2.3, 3.4),
    new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.8 })
  );
  hutWall.position.set(-4.5, 1.15, -3.0);
  hutWall.castShadow = true;

  const hutRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.4, 1.7, 4),
    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.75 })
  );
  hutRoof.position.set(-4.5, 3.1, -3.0);
  hutRoof.rotation.y = Math.PI / 4;
  hutRoof.castShadow = true;
  hut.add(hutWall, hutRoof);
  g.add(hut);

  const gemColors = [0xe11d48, 0x2563eb, 0xf43f5e, 0x38bdf8];
  [[-1.2, 2.2], [0.8, 2.6], [2.4, 1.9], [-2.8, 2.5]].forEach(([gx, gz], idx) => {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color: gemColors[idx % gemColors.length],
        metalness: 0.4,
        roughness: 0.15
      })
    );
    gem.position.set(gx, 0.32, gz);
    gem.castShadow = true;
    g.add(gem);
  });

  g.add(makeTree(7.5, -2.5, 1.35, 0x15803d));
  g.add(makeTree(5.5, 3.2, 1.1, 0x166534));
})();

(function buildPailinRoadEnv() {
  const g = environments.pailin_road;
  const forestFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.92 })
  );
  forestFloor.rotation.x = -Math.PI / 2;
  forestFloor.receiveShadow = true;
  g.add(forestFloor);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.06, 40),
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.9 })
  );
  road.position.set(0, 0.03, 0);
  road.receiveShadow = true;
  g.add(road);

  const car = new THREE.Group();
  const carBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.9, 4.0),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 })
  );
  carBody.position.y = 0.75;
  carBody.castShadow = true;

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.75, 1.9),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.3 })
  );
  cabin.position.set(0, 1.5, -0.2);
  cabin.castShadow = true;

  car.add(carBody, cabin);
  car.position.set(0.4, 0, -2.5);
  car.rotation.y = 0.08;
  g.add(car);

  g.add(makeTree(-5.5, -3.5, 1.3, 0x14532d));
  g.add(makeTree(6.2, -1.5, 1.25, 0x166534));
  g.add(makeTree(-6.5, 3.0, 1.2, 0x15803d));
})();

(function buildPailinEstateEnv() {
  const g = environments.pailin_estate;
  const courtyard = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 })
  );
  courtyard.rotation.x = -Math.PI / 2;
  courtyard.receiveShadow = true;
  g.add(courtyard);

  const mansion = new THREE.Mesh(
    new THREE.BoxGeometry(12.5, 4.4, 5.5),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
  );
  mansion.position.set(0, 2.2, -4.5);
  mansion.castShadow = true;
  mansion.receiveShadow = true;

  const mansionRoof = new THREE.Mesh(
    new THREE.ConeGeometry(9.5, 2.2, 4),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 })
  );
  mansionRoof.position.set(0, 5.5, -4.5);
  mansionRoof.rotation.y = Math.PI / 4;
  mansionRoof.scale.set(1.25, 1, 0.8);
  mansionRoof.castShadow = true;

  g.add(mansion, mansionRoof);
  g.add(makeTree(-9.5, -2.0, 1.2, 0x059669));
  g.add(makeTree(9.5, -2.0, 1.2, 0x059669));
})();

(function buildUniqueStoryEnv() {
  const g = environments.unique_story;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  g.add(ground);

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.25, 12, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 })
  );
  arch.position.set(0, 0.2, -3.5);
  arch.castShadow = true;
  g.add(arch);

  g.add(makeTree(-7.5, -2.5, 1.2, 0x0d9488));
  g.add(makeTree(7.5, -2.5, 1.2, 0x0284c7));
})();

// =========================================================================
// 3. STORY CHARACTERS BUILDER
// =========================================================================
function buildStoryCharacter({
  id,
  nameKhmer,
  shirtColor,
  pantsColor,
  skinColor = 0xf1c27d,
  hairColor = 0x1e1b18,
  roleStyle = 'villager',
  scale = 1
}) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.55 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6, roughness: 0.25 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.32, 0.56), shirtMat);
  torso.position.y = 1.82;
  torso.castShadow = true;
  bodyPivot.add(torso);

  if (roleStyle === 'king' || roleStyle === 'governor') {
    const sash = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.22, 0.62), goldMat);
    sash.position.y = 1.85;
    bodyPivot.add(sash);
  }

  const headGroup = new THREE.Group();
  headGroup.position.y = 3.0;
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.82), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  if (roleStyle === 'novice') {
    const sheen = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.14, 0.8),
      new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.35 })
    );
    sheen.position.y = 0.42;
    headGroup.add(sheen);
  } else {
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.9), hairMat);
    hairTop.position.set(0, 0.38, -0.02);
    hairTop.castShadow = true;
    headGroup.add(hairTop);

    if (roleStyle === 'lady') {
      const longHair = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.24), hairMat);
      longHair.position.set(0, -0.02, -0.44);
      headGroup.add(longHair);
    }
    if (roleStyle === 'king') {
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.65, 6), goldMat);
      crown.position.y = 0.78;
      headGroup.add(crown);
    }
  }

  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const eyeL = new THREE.Group();
  eyeL.position.set(-0.19, 0.06, 0.42);
  const ewL = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.18), eyeWhite);
  const epL = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), pupilMat);
  epL.position.z = 0.01;
  eyeL.add(ewL, epL);

  const eyeR = eyeL.clone();
  eyeR.position.x = 0.19;
  headGroup.add(eyeL, eyeR);

  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x991b1b })
  );
  mouth.position.set(0, -0.22, 0.42);
  headGroup.add(mouth);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.72, 2.38, 0);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.15, 0.38), shirtMat);
  lArmMesh.position.y = -0.52;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.72, 2.38, 0);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.15, 0.38), shirtMat);
  rArmMesh.position.y = -0.52;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);

  bodyPivot.add(leftArm, rightArm);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.26, 1.15, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.12, 0.44), pantsMat);
  lLegMesh.position.y = -0.56;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.26, 1.15, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.12, 0.44), pantsMat);
  rLegMesh.position.y = -0.56;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);

  root.add(leftLeg, rightLeg);
  root.scale.setScalar(scale);
  scene.add(root);

  return {
    id,
    nameKhmer,
    root,
    bodyPivot,
    headGroup,
    eyeL,
    eyeR,
    mouth,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    animState: 'idle'
  };
}

const chars = {
  tum: buildStoryCharacter({
    id: 'tum',
    nameKhmer: 'ទុំ (នេនទុំ)',
    shirtColor: 0xea580c,
    pantsColor: 0x1e293b,
    skinColor: 0xf1c27d,
    roleStyle: 'novice'
  }),
  pech: buildStoryCharacter({
    id: 'pech',
    nameKhmer: 'ពេជ្រ',
    shirtColor: 0xd97706,
    pantsColor: 0x334155,
    skinColor: 0xe8b482,
    roleStyle: 'novice'
  }),
  teav: buildStoryCharacter({
    id: 'teav',
    nameKhmer: 'នាងទាវ',
    shirtColor: 0xec4899,
    pantsColor: 0xf59e0b,
    skinColor: 0xfde2c4,
    hairColor: 0x1c1917,
    roleStyle: 'lady'
  }),
  nor: buildStoryCharacter({
    id: 'nor',
    nameKhmer: 'នាងនោ',
    shirtColor: 0x14b8a6,
    pantsColor: 0x1e293b,
    skinColor: 0xf3c699,
    hairColor: 0x292524,
    roleStyle: 'lady',
    scale: 0.94
  }),
  mother: buildStoryCharacter({
    id: 'mother',
    nameKhmer: 'ម្តាយនាងទាវ',
    shirtColor: 0x9333ea,
    pantsColor: 0x312e81,
    skinColor: 0xe5b181,
    hairColor: 0x475569,
    roleStyle: 'lady'
  }),
  orchoeur: buildStoryCharacter({
    id: 'orchoeur',
    nameKhmer: 'អជ្ញាអរជូន',
    shirtColor: 0x1d4ed8,
    pantsColor: 0x0f172a,
    skinColor: 0xd89b66,
    hairColor: 0x334155,
    roleStyle: 'governor',
    scale: 1.05
  }),
  nguon: buildStoryCharacter({
    id: 'nguon',
    nameKhmer: 'ម៉ឺនងួន',
    shirtColor: 0x0ea5e9,
    pantsColor: 0x1e293b,
    skinColor: 0xf0be8c,
    hairColor: 0x1e1b18,
    roleStyle: 'governor'
  }),
  king: buildStoryCharacter({
    id: 'king',
    nameKhmer: 'ស្តេចរាមា',
    shirtColor: 0xdc2626,
    pantsColor: 0xf59e0b,
    skinColor: 0xf2c08e,
    hairColor: 0x1c1917,
    roleStyle: 'king',
    scale: 1.08
  })
};

const allCharList = Object.values(chars);

// =========================================================================
// 4. STORY LIBRARY (រឿង ទុំទាវ ដើម ១០០% + រឿង កុលាបប៉ៃលិន)
// =========================================================================
const STORY_LIBRARY = [
  {
    id: 'tum-teav',
    title: 'រឿង ទុំទាវ',
    scenes: [
      {
        title: 'ឈុតទី១៖ នេនទុំ និងពេជ្រនៅវត្តវិហារធំ',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ទុំជាកូនប្រុសរបស់ស្ត្រីមេម៉ាយម្នាក់នៅស្រុកបាភ្នំ ខេត្តព្រៃវែង បានបួសរៀនជាមួយមិត្តភក្តិឈ្មោះពេជ្រ នៅវត្តវិហារធំ មានចំណេះដឹងខាងមន្តអាគម ស្មូត្រ ផ្លុំប៉ី និងធ្វើតោកលក់ ដោយទុំមានរូបរាងស្អាត និងសំឡេងពីរោះ។',
        env: 'temple',
        anim: 'chant',
        cam: 'tum_pech',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី២៖ លក់តោកដល់ត្បូងឃ្មុំ និងនាងនោគួចចិត្ត',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ថ្ងៃមួយនេនទាំងពីរសុំលោកគ្រូចៅអធិការយកតោកទៅលក់រហូតដល់ស្រុកត្បូងឃ្មុំ។ ទុំស្មូត្រយ៉ាងពីរោះធ្វើឱ្យអ្នកស្រុកផ្អើលមកស្តាប់ ហើយនាងនោជាភិលៀងនាងទាវឃើញទុំស្អាត សំឡេងពិរោះក៏គួចចិត្តស្នេហា តែដោយឋានៈតូចជាងក៏ត្រឡប់ទៅប្រាប់នាងទាវ។',
        env: 'village',
        anim: 'chant',
        cam: 'teav_nor',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៣៖ និមន្តទុំស្មូត្រ និងប្រគេនគ្រឿងសក្ការៈ',
        speaker: 'នាងទាវ & អ្នកនិទាន',
        dialogue: 'ទាវដឹងដំណឹងក៏អង្វរម្តាយឱ្យនិមន្តនេនទុំមកស្មូត្រនៅផ្ទះ។ ទុំស្មូត្រយ៉ាងពីរោះ ទាវចាប់ចិត្តស្រឡាញ់ ក៏រៀបចំផាហ៊ុម ដន្លាប់ បារី ស្លា ម្លូ ឱ្យនាងនោយកទៅប្រគេនទុំ និងផ្សងប្រាថ្នា ឯទុំក៏ចាប់ចិត្តស្រឡាញ់ទាវដែរ។',
        env: 'village',
        anim: 'bow',
        cam: 'teav_nor',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៤៖ ទុំសុំលោកគ្រូសឹក តែលោកគ្រូពុំព្រម',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'មកដល់វត្តវិញ ទុំរិះរកឧបាយកលសុំលោកគ្រូសឹក តែលោកគ្រូពុំព្រម ព្រោះការទស្សទាយឃើញថាជើងលេខមិនល្អ ពានលើស្លាប់។',
        env: 'temple',
        anim: 'bow',
        cam: 'tum_pech',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៥៖ ទុំទៅរកម្តាយឱ្យជួយអង្វរលោកគ្រូ',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ដោយគ្រូមិនឱ្យសឹក ទុំក៏ទៅរកម្តាយឱ្យជួយអង្វរករលោកគ្រូ តែពុំបានសម្រេច។',
        env: 'temple',
        anim: 'sad',
        cam: 'wide',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៦៖ ទុំលួចសឹក និងទៅជួបនាងទាវនៅត្បូងឃ្មុំ',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ទុំដាច់ចិត្តលួចសឹកម្នាក់ឯង ហើយប្រញាប់ប្រញាល់បបួលពេជ្រវិលទៅត្បូងឃ្មុំវិញ។ ជូនជាពេលម្តាយទាវមិននៅ ទុំក៏ឡើងលើផ្ទះហើយលួចរួមរ័ក្សជាមួយទាវនាពេលនោះទៅ។',
        env: 'village',
        anim: 'love',
        cam: 'teav_nor',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៧៖ អរជូនដណ្តឹងទាវ និងស្តេចរាមានាំទុំទៅលង្វែក',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ក្រោយមកអរជូនចៅហ្វាយខេត្តត្បូងឃ្មុំចូលដណ្តឹងទាវឱ្យម៉ឺនងួន។ ទន្ទឹមនឹងនោះ ទុំនិងពេជ្រត្រូវស្តេចរាមានៅក្រុងលង្វែកនាំទៅក្នុងវាំង ហើយស្តេចរើសស្រីស្អាតធ្វើស្នំឯកប៉ះចំនាងទាវ ធ្វើឱ្យម្តាយទាវសប្បាយចិត្តខ្លាំង។',
        env: 'palace',
        anim: 'royal',
        cam: 'royal_court',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៨៖ ជួបគ្នាក្នុងវាំង និងស្តេចរៀបការឱ្យទុំ-ទាវ',
        speaker: 'ស្តេចរាមា',
        dialogue: 'លុះបានជួបមុខគ្នាក្នុងវាំងចំពោះមុខស្តេច ទុំច្រៀងរៀបរាប់សព្វគ្រប់ ធ្វើឱ្យស្តេចរៀបការឱ្យទុំនិងទាវជាប្តីប្រពន្ធក្នុងពេលនោះទៅ។',
        env: 'palace',
        anim: 'love',
        cam: 'royal_court',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៩៖ ម្តាយទាវតូចចិត្ត ក្លែងសំបុត្របង្ខំរៀបការ',
        speaker: 'ម្តាយនាងទាវ',
        dialogue: 'ការណ៍នេះធ្វើឱ្យម្តាយទាវតូចចិត្តយ៉ាងខ្លាំង ក៏ប្រញាប់មកស្រុកកំណើតវិញ រិះរកឧបាយកលក្លែងសំបុត្រថាខ្លួនមានជំងឺជាទម្ងន់ ហើយចាប់បង្ខំទាវឱ្យរៀបការជាមួយម៉ឺនងួន។',
        env: 'village',
        anim: 'angry',
        cam: 'teav_nor',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី១០៖ សំបុត្រនាងទាវ និងរាជសាររបស់ស្តេច',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ទាវអស់សង្ឃឹមក៏សរសេរសំបុត្រទៅឱ្យទុំបានដឹង។ ពេលនោះស្តេចទ្រង់ប្រទានរាជសារដល់ទុំនិងពេជ្រដើម្បីឃាត់អរជូន។',
        env: 'palace',
        anim: 'royal',
        cam: 'wide',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី១១៖ សោកនាដកម្មក្រោមដើមពោធិជើងខាល',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'មកដល់ផ្ទះទាវ ទុំវង្វេងស្មារតីអស់សង្ឃឹមផឹកស្រាស្រវឹង ប្រកៀកប្រឱបនាងទាវចំពោះមុខភ្ញៀវ ធ្វើឱ្យម្តាយទាវខឹងពន្យុះអរជូនចាប់ទុំទៅសម្លាប់នៅក្រោមដើមពោធិជើងខាល។',
        env: 'bodhi',
        anim: 'drunk',
        cam: 'bodhi_focus',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី១២៖ ពេជ្រទូលស្តេច និងការកាត់ក្តីយុត្តិធម៌',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ពេជ្រនាំដំណឹងអកុសលទៅទូលស្តេច ស្តេចក៏មកកាត់ក្តី ដោយចាប់អរជូន ម៉ឺនងួន និងម្តាយទាវកប់ទាំងរស់ត្រឹម ក ហើយយករនាស់រាលពីលើក្បាល រីឯអ្នកស្រុកត្បូងឃ្មុំបញ្ចូលជាអ្នកងារទាំងអស់។',
        env: 'bodhi',
        anim: 'tragic',
        cam: 'wide',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      }
    ]
  },
  {
    id: 'kulap-pailin',
    title: 'រឿង កុលាបប៉ៃលិន',
    scenes: [
      {
        title: 'ឈុតទី១៖ តាចឺមផ្ដាំគាថា «អត្តាហិ អត្តនោ នាថោ»',
        speaker: 'តាចឺម & អ្នកនិទាន',
        dialogue: 'នៅក្នុងផ្ទះចាស់ប្រក់ក្បឿងមួយខ្នង តាចឺមដែលជាឪពុកចៅចិត្រ នៅស្រុកស្វាយប៉ោ ខេត្តបាត់ដំបង ជាត្រកូលសិរីពង្សកំពុងតែដេកស្តូកស្តឹងនៅលើគ្រែ ទោះបីលោកគ្រូពេទ្យស្អាតខំប្រឹងព្យាបាលយ៉ាងណាក៏ពុំអាចជាសះស្បើយឡើយ។ មុននឹងស្លាប់ទៅគាត់បានផ្តែផ្តាំចៅចិត្រនូវគាថាមួយបទថា "អត្តាហិ អត្តនោ នាថោ"។',
        env: 'pailin_house',
        anim: 'sad',
        cam: 'wide',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី២៖ ធ្វើដំណើរទៅប៉ៃលិនធ្វើជាកម្មករត្បូង',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ក្រោយពីឪពុកស្លាប់ទៅ លោកគ្រូពេទ្យស្អាតក៏បានណែនាំឲ្យចៅចិត្រទៅធ្វើជាកម្មករនៅប៉ៃលិន នៅផ្ទះលោកហ្លួងរតនសម្បត្តិ ដែលជាឪពុកមារបស់លោក។ បានសំបុត្រពីគ្រូពេទ្យស្អាតហើយ ចៅចិត្រក៏ធ្វើដំណើរទៅប៉ៃលិន ហើយក៏បានលោកហ្លួងរតនសម្បត្តិទទួលឲ្យនៅជាមួយធ្វើជាកម្មករត្បូង។',
        env: 'pailin_gem',
        anim: 'walk',
        cam: 'tum_pech',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៣៖ ចៅចិត្រច្រៀងបទយុវាភិរម្យ និងជួបឃុននារី',
        speaker: 'ចៅចិត្រ & ឃុននារី',
        dialogue: 'តាំងពីនោះមកចៅចិត្រខិតខំធ្វើការជាកម្មករជីកត្បូងឥតមានខ្ជិលច្រអូស ឬទម្រន់ឡើយ ជាហេតុបណ្តាលឲ្យលោកហ្លួងរតនាសម្បត្តិពេញចិត្តយ៉ាងខ្លាំង។ យប់មួយចៅចិត្រច្រៀងបទយុវាភិរម្យនៅក្នុងខ្ទមរបស់ខ្លួន ធ្វើឲ្យឃុននារីដែលចុះមកកំសាន្តក្នុងសួនលឺពីរោះទ្រាំមិនបាន ក៏ចូលទៅសន្ទនាជាមួយចៅចិត្រ។',
        env: 'pailin_gem',
        anim: 'chant',
        cam: 'teav_nor',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៤៖ បើកឡានជំនួសតាសុនទៅស្រុកសង្កែ',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'លុះស្អែកឡើង ពេលព្រឹកវេលាដែលចៅចិត្រទៅជីកត្បូង គេមានភ័ព្វបានជួយរវៃឡានម្ចាស់របស់គេដែលបម្រុងទៅស្រុកសង្កែ ទទួលលោកបាឡាត់ស្រុក។ តាសុនអ្នកបើករថយន្ត កាលបើឃើញចៅចិត្រចេះបើកឡាន គាត់ក៏សុំច្បាប់មួយពេលព្រោះជាប់ធុរៈ ហើយលោករតនសម្បត្តិក៏ព្រមឲ្យចៅចិត្រជំនួសតាសុន។',
        env: 'pailin_estate',
        anim: 'walk',
        cam: 'wide',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៥៖ ជូនឃុននារីទៅផ្សារ និងឡានខូចកណ្ដាលផ្លូវ',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ក្នុងការស្នាក់ជូនដំណើរចៅហ្វាយទៅដល់ស្រុកសង្កែ ចៅចិត្របានកាន់កន្ត្រកដើរតាមក្រោយឃុននារីទៅផ្សារទិញឥវ៉ាន់ រួចត្រឡប់មកទទួលរតនសម្បត្តិ និងលោកបាឡាត់ស្រុកវិលទៅប៉ៃលិនវិញ។ តែអកុសលមកដល់ពាក់កណ្តាលផ្លូវឡានក៏ខូច បណ្តាលឲ្យមានការទាស់សម្តីខ្លះរវាងចៅចិត្រ និងលោកបាឡាត់ព្រោះប្រច័ណ្ឌទៅលើសម្រស់នាងឃុននារី។',
        env: 'pailin_road',
        anim: 'angry',
        cam: 'wide',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៦៖ ប្រយុទ្ធជាមួយចោរក្នុងព្រៃ និងត្រូវគ្រាប់សន្លប់',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ក្នុងការស្នាក់នៅកណ្តាលព្រៃចៅចិត្រ និងចៅហ្វាយក្រមុំនិយាយផ្តោះផ្តងគ្នារហូតយល់ចិត្តគ្នាខ្លះ។ រំពេចនោះ ស្រាប់តែមានចោរមួយក្រុមចេញមកប្លន់។ ចៅចិត្របានតតាំងប្រយុទ្ធជាមួយពួកចោរដោយអង់អាច បណ្តាលឲ្យពួកចោរត្រូវរបួសជាច្រើននាក់ ចំណែកចៅចិត្រក៏ត្រូវគ្រាប់សន្លប់បាត់ស្មារតី។',
        env: 'pailin_road',
        anim: 'angry',
        cam: 'bodhi_focus',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៧៖ ឃុននារីថែទាំចៅចិត្រ និងយល់ចិត្តស្រឡាញ់គ្នា',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ក្រោយការរងរបួស គេបាននាំចៅចិត្រមកព្យាបាលក្នុងមន្ទីរពេទ្យដោយមានការជួយជ្រោមជ្រែងពីលោកហ្លួងរតនសម្បត្តិ។ ដោយការព្យាបាលពីគ្រូពេទ្យ និងការយកចិត្តទុកដាក់ថែទាំយ៉ាងដិតដល់ពីឃុននារី ចៅចិត្រក៏បានសះស្បើយវិញ ហើយអ្នកទាំងពីរក៏យល់ចិត្តនិងស្រឡាញ់គ្នាកាន់តែខ្លាំងឡើង ឯចរិតឆ្មើងឆ្មៃរបស់ឃុននារីក៏សាបសូន្យ។',
        env: 'pailin_estate',
        anim: 'love',
        cam: 'teav_nor',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៨៖ តែងតាំងចៅចិត្រឱ្យកាន់បញ្ជីត្រួតមើលត្បូង',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ដោយសារគុណសម្បត្តិដ៏ថ្លៃថ្លារបស់ចៅចិត្រ លោកហ្លួងរតនសម្បត្តិក៏បានតែងតាំងចៅចិត្រឲ្យកាន់បញ្ជីមើលការខុសត្រូវត្រួតមើលត្បូងវិញម្តង គឺឈប់ឲ្យធ្វើជាកម្មករទៀតហើយ។',
        env: 'pailin_gem',
        anim: 'royal',
        cam: 'royal_court',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី៩៖ លោកបាឡាត់ចាប់នាងឃុននារីរំលោភក្នុងផ្ទះ',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ថ្ងៃមួយលោកបាឡាត់ស្រុកសង្កែបាននាំថៅកែផាន់ចូលមកផ្ទះលោករតនសម្បត្តិដើម្បីសុំទិញត្បូង។ ពេលម្ចាស់ផ្ទះនាំថៅកែទៅមើលអណ្តូងត្បូងជាមួយចៅចិត្រ ទុកឲ្យឃុននារីនិងលោកបាឡាត់នៅក្នុងផ្ទះ លោកបាឡាត់ក៏ចាប់នាងឃុននារីរំលោភ។ ចៅចិត្រមកទាន់វាយលោកបាឡាត់ដួល ហើយលោករតនសម្បត្តិព្រមលើកលែងទោសតែព្រមានឈប់ឲ្យមកជាន់ទីនេះទៀត។',
        env: 'pailin_estate',
        anim: 'angry',
        cam: 'teav_nor',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី១០៖ ចោរចូលប្លន់ផ្ទះលោករតនៈក្នុងរាត្រីនោះ',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ក្នុងរាត្រីនោះ វេលាដែលចៅចិត្រកំពុងបណ្តែតអារម្មណ៍ក្នុងបន្ទប់ស្រាប់តែលឺសំឡេងចោរចូលមកប្លន់ផ្ទះលោករតនៈ។ ក្រុមកម្មករតស៊ូនៅខាងក្រោម ឯចៅចិត្រឡើងទៅលើផ្ទះប្រទះមេចោរគឺថៅកែផាន់។',
        env: 'pailin_house',
        anim: 'walk',
        cam: 'wide',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី១១៖ ចៅចិត្រសម្លាប់ថៅកែផាន់ និងលោកបាឡាត់',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'ចៅចិត្របានប្រយុទ្ធជាមួយថៅកែផាន់យ៉ាងយូរទើបអាចសម្លាប់មេចោរនេះបាន។ ចំណែកលោកបាឡាត់ស្រុកកំពុងប្រវាយចាប់យកឃុននារី ក៏ត្រូវចៅចិត្រសម្លាប់បានទៀត។',
        env: 'pailin_estate',
        anim: 'angry',
        cam: 'royal_court',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      },
      {
        title: 'ឈុតទី១២៖ ផ្សំផ្គុំចៅចិត្រ និងឃុននារីរស់នៅសុខសាន្ត',
        speaker: 'អ្នកនិទានរឿង',
        dialogue: 'គុណសម្បត្តិដ៏ច្រើននិងទឹកចិត្តស្មោះស្ម័គ្ររបស់ចៅចិត្រធ្វើឲ្យលោកហ្លួងរតនសម្បត្តិពេញចិត្តយ៉ាងខ្លាំង ហើយរៀបចំផ្សំផ្គុំចៅចិត្រនិងឃុននារីជាស្វាមីភរិយា ព្រមទាំងចែកទ្រព្យសម្បត្តិឲ្យរស់នៅយ៉ាងសុខក្សេមក្សាន្តកើតជាកូន ពូនជាចៅតរៀងទៅ។',
        env: 'pailin_estate',
        anim: 'love',
        cam: 'royal_court',
        duration: 1.0,
        voiceFileUrl: null,
        voiceFileName: '',
        mp3Duration: null
      }
    ]
  }
];

let activeStoryIdx = 0;
let storyScenes = STORY_LIBRARY[0].scenes;

// =========================================================================
// 4B. PERSISTENT STORAGE (INDEXEDDB FOR MP3 + LOCALSTORAGE FOR SCENES)
// =========================================================================
const STORAGE_META_KEY = 'khmer_story_3d_library_v1';
const DB_NAME = 'KhmerStoryAudioDB_v1';
const DB_STORE = 'mp3_files';

function openAudioDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveMp3ToDB(key, blob) {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      const store = tx.objectStore(DB_STORE);
      const req = store.put(blob, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    // Ignore DB errors
  }
}

async function loadMp3FromDB(key) {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const store = tx.objectStore(DB_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    return null;
  }
}

async function deleteMp3FromDB(key) {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      const store = tx.objectStore(DB_STORE);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    // Ignore DB errors
  }
}

function saveLibraryState() {
  try {
    const payload = {
      activeStoryIdx,
      oneSecPerScene,
      syncMp3Duration,
      stories: STORY_LIBRARY.map((st, sIdx) => ({
        id: st.id,
        title: st.title,
        scenes: st.scenes.map((sc, scIdx) => ({
          title: sc.title,
          speaker: sc.speaker,
          dialogue: sc.dialogue,
          env: sc.env,
          anim: sc.anim,
          cam: sc.cam,
          duration: sc.duration,
          voiceFileName: sc.voiceFileName || '',
          mp3Duration: sc.mp3Duration || null,
          audioKey: sc.voiceFileName ? `${st.id || sIdx}_scene_${scIdx}` : ''
        }))
      }))
    };
    localStorage.setItem(STORAGE_META_KEY, JSON.stringify(payload));
  } catch (err) {
    // Ignore storage quota errors
  }
}

async function restoreLibraryState() {
  try {
    const raw = localStorage.getItem(STORAGE_META_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);

    if (typeof parsed.oneSecPerScene === 'boolean') {
      oneSecPerScene = parsed.oneSecPerScene;
    }
    if (typeof parsed.syncMp3Duration === 'boolean') {
      syncMp3Duration = parsed.syncMp3Duration;
    }

    if (Array.isArray(parsed.stories)) {
      for (let sIdx = 0; sIdx < parsed.stories.length; sIdx++) {
        const savedStory = parsed.stories[sIdx];
        let targetStory = STORY_LIBRARY[sIdx];
        if (!targetStory) {
          targetStory = {
            id: savedStory.id || `story_${sIdx}`,
            title: savedStory.title || `រឿងទី ${sIdx + 1}`,
            scenes: []
          };
          STORY_LIBRARY.push(targetStory);
        }

        if (Array.isArray(savedStory.scenes)) {
          targetStory.scenes = [];
          for (let scIdx = 0; scIdx < savedStory.scenes.length; scIdx++) {
            const sSc = savedStory.scenes[scIdx];
            const audioKey = sSc.audioKey || `${targetStory.id || sIdx}_scene_${scIdx}`;
            let restoredUrl = null;
            if (sSc.voiceFileName) {
              const blob = await loadMp3FromDB(audioKey);
              if (blob) {
                restoredUrl = URL.createObjectURL(blob);
              }
            }
            targetStory.scenes.push({
              title: sSc.title || `ឈុតទី${scIdx + 1}`,
              speaker: sSc.speaker || 'អ្នកនិទានរឿង',
              dialogue: sSc.dialogue || '',
              env: sSc.env || 'pailin_house',
              anim: sSc.anim || 'chant',
              cam: sSc.cam || 'wide',
              duration: Number(sSc.duration) || 1.0,
              voiceFileUrl: restoredUrl,
              voiceFileName: restoredUrl ? sSc.voiceFileName : '',
              mp3Duration: restoredUrl ? sSc.mp3Duration : null
            });
          }
        }
      }
    }

    if (typeof parsed.activeStoryIdx === 'number' && STORY_LIBRARY[parsed.activeStoryIdx]) {
      activeStoryIdx = parsed.activeStoryIdx;
    }
    storyScenes = STORY_LIBRARY[activeStoryIdx].scenes;
  } catch (err) {
    // Fallback to default library
  }
}

function placeCharactersForScene(sceneIndex) {
  allCharList.forEach(c => {
    c.root.visible = false;
    c.root.position.set(0, 0, 0);
    c.root.rotation.set(0, 0, 0);
    c.animState = 'idle';
  });

  const show = (c, x, z, rotDeg, anim = 'idle') => {
    c.root.visible = true;
    c.root.position.set(x, 0, z);
    c.root.rotation.y = THREE.MathUtils.degToRad(rotDeg);
    c.animState = anim;
  };

  switch (sceneIndex) {
    case 0:
      show(chars.tum, -1.6, 1.2, 20, 'chant');
      show(chars.pech, 1.6, 1.2, -20, 'chant');
      break;
    case 1:
      show(chars.tum, -2.5, 1.5, 25, 'chant');
      show(chars.pech, -0.4, 1.8, 10, 'walk');
      show(chars.nor, 2.6, 1.4, -25, 'love');
      break;
    case 2:
      show(chars.teav, -2.4, 1.2, 20, 'love');
      show(chars.nor, -0.5, 1.5, 10, 'bow');
      show(chars.mother, -4.4, 0.8, 30, 'talk');
      show(chars.tum, 2.2, 1.2, -20, 'chant');
      break;
    case 3:
      show(chars.tum, -1.5, 1.2, 25, 'bow');
      show(chars.pech, 2.0, 1.2, -25, 'sad');
      break;
    case 4:
      show(chars.tum, -1.5, 1.2, 20, 'sad');
      show(chars.pech, 1.8, 1.2, -20, 'walk');
      break;
    case 5:
      show(chars.tum, -1.3, 1.4, 15, 'love');
      show(chars.teav, 1.3, 1.4, -15, 'love');
      show(chars.pech, -3.5, 2.2, 25, 'walk');
      break;
    case 6:
      show(chars.orchoeur, -3.6, 1.5, 25, 'talk');
      show(chars.nguon, -1.6, 1.8, 15, 'bow');
      show(chars.king, 1.8, 1.0, -15, 'royal');
      show(chars.tum, 3.8, 1.8, -25, 'chant');
      break;
    case 7:
      show(chars.king, 0, -1.8, 0, 'royal');
      show(chars.tum, -1.8, 1.4, 20, 'love');
      show(chars.teav, 1.8, 1.4, -20, 'love');
      show(chars.mother, -4.2, 1.5, 30, 'angry');
      break;
    case 8:
      show(chars.mother, -2.4, 1.2, 25, 'angry');
      show(chars.teav, 0.2, 1.4, 0, 'sad');
      show(chars.nguon, 2.6, 1.4, -25, 'bow');
      break;
    case 9:
      show(chars.teav, -3.2, 1.4, 25, 'sad');
      show(chars.king, 0.2, -1.5, 0, 'royal');
      show(chars.tum, 2.5, 1.4, -20, 'walk');
      show(chars.pech, 4.2, 1.6, -25, 'walk');
      break;
    case 10:
      show(chars.tum, -1.2, 1.5, 20, 'drunk');
      show(chars.teav, 0.8, 1.5, -15, 'sad');
      show(chars.mother, -3.5, 1.2, 30, 'angry');
      show(chars.orchoeur, 3.2, 1.2, -25, 'angry');
      break;
    case 11:
    default:
      show(chars.king, 0, 0.6, 0, 'royal');
      show(chars.pech, -2.4, 1.8, 25, 'bow');
      show(chars.orchoeur, 2.5, 1.5, -25, 'tragic');
      show(chars.nguon, 4.1, 1.6, -30, 'tragic');
      show(chars.mother, -4.1, 1.6, 30, 'tragic');
      break;
  }
}

// =========================================================================
// 5. AUDIO SYSTEM & VIDEO RECORDING + DOWNLOAD (FOR CHANNEL UPLOAD)
// =========================================================================
let audioEnabled = true;
let isPlaying = false;
let autoPlayNext = true;
let oneSecPerScene = true;
let syncMp3Duration = false;
let isVoiceSpeaking = false;
let currentSceneIdx = 0;
let sceneElapsed = 0;

const customAudioPlayer = new Audio();
customAudioPlayer.preload = 'auto';
let audioCtx = null;
let audioMixDest = null;
let customAudioSourceNode = null;

let mediaRecorder = null;
let recordedChunks = [];
let isCleanVideoMode = false;
let recordStartTime = 0;
let recordTimerInterval = null;
let lastDownloadUrl = null;
let lastVideoFile = null;
let savedPixelRatioBeforeRecord = null;

function getEffectiveSceneDuration(sc) {
  if (oneSecPerScene) {
    return 1.0;
  }
  if (syncMp3Duration && sc.voiceFileUrl && Number.isFinite(sc.mp3Duration) && sc.mp3Duration > 0.5) {
    return sc.mp3Duration;
  }
  return Math.max(0.5, sc.duration || 1.0);
}

function ensureAudioContext() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
    audioMixDest = audioCtx.createMediaStreamDestination();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (audioCtx && audioMixDest && !customAudioSourceNode) {
    try {
      customAudioSourceNode = audioCtx.createMediaElementSource(customAudioPlayer);
      customAudioSourceNode.connect(audioCtx.destination);
      customAudioSourceNode.connect(audioMixDest);
    } catch (err) {
      // Fallback if already connected
    }
  }
}

function playSceneChime(sceneNum) {
  if (!audioEnabled) return;
  ensureAudioContext();
  if (!audioCtx) return;

  try {
    const pentatonicKhmer = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
    const freq = pentatonicKhmer[sceneNum % pentatonicKhmer.length];
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (audioMixDest) gain.connect(audioMixDest);
    osc.start(now);
    osc.stop(now + 0.5);
  } catch (err) {
    // Ignore audio errors
  }
}

function stopAllVoice() {
  customAudioPlayer.pause();
  customAudioPlayer.currentTime = 0;
  isVoiceSpeaking = false;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function playSceneVoice(sc) {
  stopAllVoice();
  if (!audioEnabled) return;
  ensureAudioContext();

  if (sc.voiceFileUrl) {
    customAudioPlayer.src = sc.voiceFileUrl;
    isVoiceSpeaking = true;
    customAudioPlayer.play().catch(() => {
      isVoiceSpeaking = false;
    });
    return;
  }

  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(sc.dialogue);
    utter.lang = 'km-KH';
    utter.rate = 1.0;
    utter.onstart = () => { isVoiceSpeaking = true; };
    utter.onend = () => { isVoiceSpeaking = false; };
    utter.onerror = () => { isVoiceSpeaking = false; };
    const voices = window.speechSynthesis.getVoices();
    const kmVoice = voices.find(v => v.lang && v.lang.toLowerCase().includes('km'));
    if (kmVoice) utter.voice = kmVoice;
    window.speechSynthesis.speak(utter);
  }
}

customAudioPlayer.addEventListener('play', () => {
  isVoiceSpeaking = true;
});

customAudioPlayer.addEventListener('pause', () => {
  if (customAudioPlayer.ended || customAudioPlayer.paused) {
    isVoiceSpeaking = false;
  }
});

customAudioPlayer.addEventListener('ended', () => {
  isVoiceSpeaking = false;
  if (!isPlaying || oneSecPerScene) return;
  handleSceneCompleted();
});

function handleSceneCompleted() {
  const isLastScene = currentSceneIdx >= storyScenes.length - 1;
  if (isCleanVideoMode && isLastScene) {
    stopRecordingAndExit();
    return;
  }
  if (autoPlayNext) {
    loadScene(currentSceneIdx + 1, true);
  } else {
    isPlaying = false;
    sceneElapsed = 0;
    document.getElementById('scene-progress-bar').style.width = '100%';
    document.getElementById('icon-play').textContent = '▶';
    document.getElementById('label-play').textContent = 'ចាក់រឿង';
  }
}

function toggleAudioSystem() {
  audioEnabled = !audioEnabled;
  document.getElementById('icon-audio').textContent = audioEnabled ? '🔊' : '🔇';
  document.getElementById('label-audio').textContent = audioEnabled ? 'សំឡេង: បើក' : 'សំឡេង: បិទ';
  if (!audioEnabled) {
    stopAllVoice();
  } else if (isPlaying) {
    playSceneVoice(storyScenes[currentSceneIdx]);
  }
}

function toggleOneSecPerScene() {
  oneSecPerScene = !oneSecPerScene;
  if (oneSecPerScene) {
    syncMp3Duration = false;
  }
  sceneElapsed = 0;
  const btn = document.getElementById('btn-one-sec-mode');
  btn.textContent = oneSecPerScene ? '1វិនាទី/ឈុត: បើក' : '1វិនាទី/ឈុត: បិទ';
  document.getElementById('chk-sync-mp3-duration').checked = syncMp3Duration;
  updateMp3PreviewUI(storyScenes[currentSceneIdx]);
  saveLibraryState();
}

// =========================================================================
// 6. FULLSCREEN VIDEO-ONLY MODE + CANVAS VIDEO RECORDER & INSTANT DOWNLOAD
// =========================================================================
function formatRecDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(Math.floor(sec % 60)).padStart(2, '0');
  return `REC ${m}:${s}`;
}

function startCleanVideoRecording() {
  ensureAudioContext();
  isCleanVideoMode = true;

  savedPixelRatioBeforeRecord = renderer.getPixelRatio();
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  document.getElementById('studio-ui').classList.add('hidden');
  document.getElementById('clean-record-controls').classList.remove('hidden');

  autoPlayNext = true;
  document.getElementById('btn-autoplay').textContent = 'ស្វ័យប្រវត្តិ: បើក';
  isPlaying = true;
  document.getElementById('icon-play').textContent = '⏸';
  document.getElementById('label-play').textContent = 'ផ្អាក';
  loadScene(0, true);

  recordedChunks = [];
  try {
    const canvasStream = renderer.domElement.captureStream(24);
    const tracks = [...canvasStream.getVideoTracks()];
    if (audioMixDest && audioMixDest.stream) {
      tracks.push(...audioMixDest.stream.getAudioTracks());
    }
    const combinedStream = new MediaStream(tracks);

    const preferredMimeTypes = [
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9,opus',
      'video/webm',
      'video/mp4'
    ];
    const mimeType = preferredMimeTypes.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';

    mediaRecorder = mimeType
      ? new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 2500000 })
      : new MediaRecorder(combinedStream);

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedChunks.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      let finalType = (mediaRecorder && mediaRecorder.mimeType) || '';
      if (!finalType.startsWith('video/')) {
        finalType = 'video/webm';
      }
      const ext = finalType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(recordedChunks, { type: finalType });
      const currentStory = STORY_LIBRARY[activeStoryIdx];
      const baseName = ((currentStory && currentStory.id) || 'story_3d').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `${baseName}.${ext}`;

      lastVideoFile = new File([blob], fileName, { type: finalType });

      if (lastDownloadUrl) {
        URL.revokeObjectURL(lastDownloadUrl);
      }
      lastDownloadUrl = URL.createObjectURL(lastVideoFile);

      const previewVideo = document.getElementById('recorded-video-preview');
      const downloadBtn = document.getElementById('btn-download-video-file');
      const infoText = document.getElementById('download-info-text');

      previewVideo.src = lastDownloadUrl;
      previewVideo.load();
      downloadBtn.href = lastDownloadUrl;
      downloadBtn.setAttribute('download', fileName);
      downloadBtn.download = fileName;
      infoText.textContent = `ថតរួចរាល់ជាវីដេអូ (${fileName} • ${(blob.size / (1024 * 1024)).toFixed(2)} MB)។`;

      document.getElementById('download-modal').classList.remove('hidden');
    };

    mediaRecorder.start(1000);
    recordStartTime = performance.now();
    document.getElementById('rec-live-badge').classList.remove('hidden');
    document.getElementById('rec-timer-text').textContent = 'REC 00:00';
    clearInterval(recordTimerInterval);
    recordTimerInterval = setInterval(() => {
      const elapsedSec = (performance.now() - recordStartTime) / 1000;
      document.getElementById('rec-timer-text').textContent = formatRecDuration(elapsedSec);
    }, 500);
  } catch (err) {
    document.getElementById('rec-live-badge').classList.add('hidden');
  }
}

function buildCurrentVideoFileFromChunks() {
  if (!recordedChunks || recordedChunks.length === 0) {
    return null;
  }
  let finalType = (mediaRecorder && mediaRecorder.mimeType) || '';
  if (!finalType.startsWith('video/')) {
    finalType = 'video/webm';
  }
  const ext = finalType.includes('mp4') ? 'mp4' : 'webm';
  const blob = new Blob(recordedChunks, { type: finalType });
  if (!blob || blob.size === 0) {
    return null;
  }

  const currentStory = STORY_LIBRARY[activeStoryIdx];
  const baseName = ((currentStory && currentStory.id) || 'story_3d').replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `${baseName}_live.${ext}`;

  lastVideoFile = new File([blob], fileName, { type: finalType });

  if (lastDownloadUrl) {
    URL.revokeObjectURL(lastDownloadUrl);
  }
  lastDownloadUrl = URL.createObjectURL(lastVideoFile);

  const previewVideo = document.getElementById('recorded-video-preview');
  const downloadBtn = document.getElementById('btn-download-video-file');
  const infoText = document.getElementById('download-info-text');

  if (previewVideo) {
    previewVideo.src = lastDownloadUrl;
    previewVideo.load();
  }
  if (downloadBtn) {
    downloadBtn.href = lastDownloadUrl;
    downloadBtn.setAttribute('download', fileName);
    downloadBtn.download = fileName;
  }
  if (infoText) {
    infoText.textContent = `វីដេអូបច្ចុប្បន្ន (${fileName} • ${(blob.size / (1024 * 1024)).toFixed(2)} MB)។`;
  }

  return lastVideoFile;
}

async function downloadCurrentRecordedVideoNow() {
  if (mediaRecorder && mediaRecorder.state === 'recording' && typeof mediaRecorder.requestData === 'function') {
    try {
      mediaRecorder.requestData();
    } catch (err) {
      // Ignore requestData errors
    }
  }

  await new Promise(resolve => setTimeout(resolve, 180));

  const file = buildCurrentVideoFileFromChunks();
  if (!file || !lastDownloadUrl) return;

  await downloadOrSaveRecordedVideo();
}

function stopRecordingAndExit() {
  isCleanVideoMode = false;
  isPlaying = false;
  stopAllVoice();

  if (savedPixelRatioBeforeRecord !== null) {
    renderer.setPixelRatio(savedPixelRatioBeforeRecord);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    savedPixelRatioBeforeRecord = null;
  }

  clearInterval(recordTimerInterval);
  document.getElementById('rec-live-badge').classList.add('hidden');
  document.getElementById('clean-record-controls').classList.add('hidden');
  document.getElementById('studio-ui').classList.remove('hidden');
  document.getElementById('icon-play').textContent = '▶';
  document.getElementById('label-play').textContent = 'ចាក់រឿង';

  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    try {
      if (typeof mediaRecorder.requestData === 'function') {
        mediaRecorder.requestData();
      }
      mediaRecorder.stop();
    } catch (err) {
      // Ignore stop errors
    }
  }
}

async function downloadOrSaveRecordedVideo() {
  if (!lastVideoFile || !lastDownloadUrl) return;

  try {
    if (navigator.canShare && navigator.canShare({ files: [lastVideoFile] })) {
      await navigator.share({
        files: [lastVideoFile],
        title: lastVideoFile.name
      });
      return;
    }
  } catch (err) {
    // បើបិទផ្ទាំង Share ឬឧបករណ៍មិនគាំទ្រ នឹងបន្តទៅទាញយកធម្មតា
  }

  const tempLink = document.createElement('a');
  tempLink.href = lastDownloadUrl;
  tempLink.download = lastVideoFile.name;
  tempLink.rel = 'noopener';
  document.body.appendChild(tempLink);
  tempLink.click();
  document.body.removeChild(tempLink);
}

function closeDownloadModal() {
  const previewVideo = document.getElementById('recorded-video-preview');
  previewVideo.pause();
  document.getElementById('download-modal').classList.add('hidden');
}

// =========================================================================
// 7. SCENE MANAGEMENT, CAMERA PRESETS & UI BINDINGS
// =========================================================================
function activateEnvironment(envKey) {
  Object.keys(environments).forEach(key => {
    environments[key].visible = (key === envKey);
  });
  if (envKey === 'temple') {
    scene.background.setHex(0x7dd3fc);
    scene.fog.color.setHex(0x7dd3fc);
  } else if (envKey === 'village') {
    scene.background.setHex(0xbae6fd);
    scene.fog.color.setHex(0xbae6fd);
  } else if (envKey === 'palace') {
    scene.background.setHex(0xfde68a);
    scene.fog.color.setHex(0xfde68a);
  } else if (envKey === 'bodhi') {
    scene.background.setHex(0x475569);
    scene.fog.color.setHex(0x475569);
  } else if (envKey === 'pailin_house') {
    scene.background.setHex(0x94a3b8);
    scene.fog.color.setHex(0x94a3b8);
  } else if (envKey === 'pailin_gem') {
    scene.background.setHex(0x38bdf8);
    scene.fog.color.setHex(0x38bdf8);
  } else if (envKey === 'pailin_road') {
    scene.background.setHex(0x334155);
    scene.fog.color.setHex(0x334155);
  } else if (envKey === 'pailin_estate') {
    scene.background.setHex(0xfef08a);
    scene.fog.color.setHex(0xfef08a);
  } else if (envKey === 'unique_story') {
    scene.background.setHex(0x0f172a);
    scene.fog.color.setHex(0x0f172a);
  }
}

function setCameraPreset(camKey) {
  cameraAutoFollow = true;
  if (camKey === 'tum_pech') {
    targetCamPos.set(0, 3.3, 7.6);
    targetLookAt.set(0, 2.0, 1.2);
  } else if (camKey === 'teav_nor') {
    targetCamPos.set(-0.5, 3.2, 7.8);
    targetLookAt.set(-0.5, 2.0, 1.3);
  } else if (camKey === 'royal_court') {
    targetCamPos.set(0, 3.8, 8.8);
    targetLookAt.set(0, 2.1, 0.5);
  } else if (camKey === 'bodhi_focus') {
    targetCamPos.set(-1.5, 3.4, 8.2);
    targetLookAt.set(-1.2, 2.2, -0.5);
  } else {
    targetCamPos.set(0, 4.5, 13.5);
    targetLookAt.set(0, 2.0, 0.5);
  }
}

function updateSubtitleUI(sc) {
  const subCard = document.getElementById('sub-card');
  subCard.classList.remove('sub-anim');
  void subCard.offsetWidth;
  subCard.classList.add('sub-anim');

  const label = `ឈុត ${currentSceneIdx + 1} / ${storyScenes.length}`;
  document.getElementById('sub-speaker').textContent = sc.speaker;
  document.getElementById('sub-scene-title').textContent = sc.title;
  document.getElementById('sub-counter').textContent = label;
  document.getElementById('sub-dialogue').textContent = sc.dialogue;
}

function updateMp3PreviewUI(sc) {
  const statusEl = document.getElementById('voice-status-text');
  const previewEl = document.getElementById('scene-mp3-preview');
  const durInput = document.getElementById('edit-duration');
  durInput.value = Number(getEffectiveSceneDuration(sc)).toFixed(1);

  if (sc.voiceFileUrl) {
    const durText = Number.isFinite(sc.mp3Duration) && sc.mp3Duration > 0
      ? ` (${sc.mp3Duration.toFixed(1)}s)`
      : '';
    statusEl.textContent = oneSecPerScene
      ? `💾 រក្សាទុក MP3: ${sc.voiceFileName}${durText} • របៀប 1វិនាទី/ឈុត កំពុងបើក`
      : `💾 រក្សាទុក MP3: ${sc.voiceFileName}${durText}`;
    previewEl.src = sc.voiceFileUrl;
    previewEl.classList.remove('hidden');
  } else {
    statusEl.textContent = oneSecPerScene
      ? 'កំពុងប្រើរបៀប 1 វិនាទី/ឈុត (ប្តូរឈុតថ្មីរៀងរាល់ 1.0s ពេលវីដេអូរត់)។'
      : 'មិនទាន់មាន File MP3 — កំពុងប្រើសំឡេងអានស្វ័យប្រវត្តិ (km-KH) បើឧបករណ៍គាំទ្រ។';
    previewEl.pause();
    previewEl.removeAttribute('src');
    previewEl.classList.add('hidden');
  }
}

function renderStorySelector() {
  const selectEl = document.getElementById('story-selector');
  const countBadge = document.getElementById('library-count-badge');
  const currentStory = STORY_LIBRARY[activeStoryIdx];

  selectEl.innerHTML = '';
  STORY_LIBRARY.forEach((st, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${idx + 1}. ${st.title} (${st.scenes.length} ឈុត)`;
    if (idx === activeStoryIdx) opt.selected = true;
    selectEl.appendChild(opt);
  });

  countBadge.textContent = `${STORY_LIBRARY.length} រឿង`;
  document.getElementById('header-story-title').textContent = currentStory ? currentStory.title : 'បណ្ណាល័យផ្ទុករឿង';
}

function switchStory(idxStr) {
  const idx = parseInt(idxStr, 10);
  if (!Number.isFinite(idx) || !STORY_LIBRARY[idx]) return;
  activeStoryIdx = idx;
  storyScenes = STORY_LIBRARY[activeStoryIdx].scenes;
  renderStorySelector();
  saveLibraryState();
  loadScene(0, isPlaying);
}

function loadScene(idx, shouldSpeak = isPlaying) {
  if (storyScenes.length === 0) return;
  currentSceneIdx = ((idx % storyScenes.length) + storyScenes.length) % storyScenes.length;
  sceneElapsed = 0;
  document.getElementById('scene-progress-bar').style.width = '0%';

  const sc = storyScenes[currentSceneIdx];
  activateEnvironment(sc.env);
  placeCharactersForScene(currentSceneIdx);
  setCameraPreset(sc.cam);
  updateSubtitleUI(sc);
  renderScenePills();
  syncFormWithScene();
  playSceneChime(currentSceneIdx);

  if (shouldSpeak) {
    playSceneVoice(sc);
  } else {
    stopAllVoice();
  }
}

function togglePlayPause() {
  ensureAudioContext();
  isPlaying = !isPlaying;
  const icon = document.getElementById('icon-play');
  const label = document.getElementById('label-play');
  if (isPlaying) {
    icon.textContent = '⏸';
    label.textContent = 'ផ្អាក';
    playSceneVoice(storyScenes[currentSceneIdx]);
  } else {
    icon.textContent = '▶';
    label.textContent = 'ចាក់រឿង';
    stopAllVoice();
  }
}

function toggleAutoPlay() {
  autoPlayNext = !autoPlayNext;
  const btn = document.getElementById('btn-autoplay');
  btn.textContent = autoPlayNext ? 'ស្វ័យប្រវត្តិ: បើក' : 'ស្វ័យប្រវត្តិ: បិទ';
}

function toggleSyncMp3Duration(event) {
  syncMp3Duration = Boolean(event.target.checked);
  if (syncMp3Duration && oneSecPerScene) {
    oneSecPerScene = false;
    document.getElementById('btn-one-sec-mode').textContent = '1វិនាទី/ឈុត: បិទ';
  }
  updateMp3PreviewUI(storyScenes[currentSceneIdx]);
  saveLibraryState();
}

function applyDurationEdit() {
  const val = parseFloat(document.getElementById('edit-duration').value);
  if (!Number.isFinite(val) || val < 0.5) return;
  const sc = storyScenes[currentSceneIdx];
  sc.duration = val;
  if (!oneSecPerScene && sc.voiceFileUrl && syncMp3Duration) {
    sc.mp3Duration = val;
  }
  saveLibraryState();
}

function nextScene() {
  loadScene(currentSceneIdx + 1, isPlaying);
}

function prevScene() {
  loadScene(currentSceneIdx - 1, isPlaying);
}

function toggleEditorDrawer() {
  document.getElementById('editor-drawer').classList.toggle('hidden');
}

function renderScenePills() {
  const container = document.getElementById('scene-pills');
  container.innerHTML = '';
  storyScenes.forEach((sc, idx) => {
    const pill = document.createElement('button');
    const hasMp3Badge = sc.voiceFileUrl ? ' 🎵' : '';
    pill.textContent = `ឈុត ${idx + 1}${hasMp3Badge}`;
    pill.className = `shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
      idx === currentSceneIdx
        ? 'bg-amber-400 text-slate-950'
        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
    }`;
    pill.onclick = () => loadScene(idx, isPlaying);
    container.appendChild(pill);
  });
}

function syncFormWithScene() {
  const sc = storyScenes[currentSceneIdx];
  document.getElementById('edit-title').value = sc.title;
  document.getElementById('edit-speaker').value = sc.speaker;
  document.getElementById('edit-dialogue').value = sc.dialogue;
  document.getElementById('edit-env').value = sc.env;
  document.getElementById('edit-anim').value = sc.anim;
  document.getElementById('edit-cam').value = sc.cam;
  document.getElementById('input-voice-file').value = '';
  document.getElementById('chk-sync-mp3-duration').checked = syncMp3Duration;
  document.getElementById('btn-one-sec-mode').textContent = oneSecPerScene ? '1វិនាទី/ឈុត: បើក' : '1វិនាទី/ឈុត: បិទ';
  updateMp3PreviewUI(sc);
}

function applyFormEdits() {
  const sc = storyScenes[currentSceneIdx];
  sc.title = document.getElementById('edit-title').value;
  sc.speaker = document.getElementById('edit-speaker').value;
  sc.dialogue = document.getElementById('edit-dialogue').value;
  sc.env = document.getElementById('edit-env').value;
  sc.anim = document.getElementById('edit-anim').value;
  sc.cam = document.getElementById('edit-cam').value;

  activateEnvironment(sc.env);
  allCharList.forEach(c => {
    if (c.root.visible) c.animState = sc.anim;
  });
  setCameraPreset(sc.cam);
  updateSubtitleUI(sc);
  saveLibraryState();
}

function addNewScene() {
  const newIdx = storyScenes.length + 1;
  const currentStory = STORY_LIBRARY[activeStoryIdx];
  const defaultNewEnv = (currentStory && currentStory.id === 'tum-teav')
    ? 'temple'
    : 'unique_story';

  storyScenes.push({
    title: `ឈុតទី${newIdx}៖ ឈុតនិទានថ្មី`,
    speaker: 'អ្នកនិទានរឿង',
    dialogue: 'សរសេរអត្ថបទរឿងនិទានរបស់អ្នកនៅទីនេះ...',
    env: defaultNewEnv,
    anim: 'chant',
    cam: 'wide',
    duration: 1.0,
    voiceFileUrl: null,
    voiceFileName: '',
    mp3Duration: null
  });
  saveLibraryState();
  loadScene(storyScenes.length - 1, isPlaying);
}

async function handleVoiceUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const sc = storyScenes[currentSceneIdx];
  const currentStory = STORY_LIBRARY[activeStoryIdx];
  const audioKey = `${(currentStory && currentStory.id) || activeStoryIdx}_scene_${currentSceneIdx}`;

  if (sc.voiceFileUrl) {
    URL.revokeObjectURL(sc.voiceFileUrl);
  }
  const objectUrl = URL.createObjectURL(file);
  sc.voiceFileUrl = objectUrl;
  sc.voiceFileName = file.name;
  sc.mp3Duration = null;

  await saveMp3ToDB(audioKey, file);

  const probe = new Audio();
  probe.preload = 'metadata';
  probe.onloadedmetadata = () => {
    if (sc.voiceFileUrl === objectUrl && Number.isFinite(probe.duration) && probe.duration > 0) {
      sc.mp3Duration = probe.duration;
      if (!oneSecPerScene && syncMp3Duration) {
        sc.duration = probe.duration;
      }
      updateMp3PreviewUI(sc);
      saveLibraryState();
    }
  };
  probe.src = objectUrl;

  updateMp3PreviewUI(sc);
  renderScenePills();
  saveLibraryState();
}

async function clearSceneVoice() {
  const sc = storyScenes[currentSceneIdx];
  const currentStory = STORY_LIBRARY[activeStoryIdx];
  const audioKey = `${(currentStory && currentStory.id) || activeStoryIdx}_scene_${currentSceneIdx}`;

  if (sc.voiceFileUrl) {
    URL.revokeObjectURL(sc.voiceFileUrl);
  }
  sc.voiceFileUrl = null;
  sc.voiceFileName = '';
  sc.mp3Duration = null;

  await deleteMp3FromDB(audioKey);
  document.getElementById('input-voice-file').value = '';
  updateMp3PreviewUI(sc);
  renderScenePills();
  stopAllVoice();
  saveLibraryState();
}

function previewCurrentSceneVoice() {
  ensureAudioContext();
  audioEnabled = true;
  document.getElementById('icon-audio').textContent = '🔊';
  document.getElementById('label-audio').textContent = 'សំឡេង: បើក';
  playSceneVoice(storyScenes[currentSceneIdx]);
}

// =========================================================================
// 8. CHARACTER ANIMATION & MAIN RENDER LOOP
// =========================================================================
const clock = new THREE.Clock();

function updateCharacterMotion(t) {
  const speakingPulse = isVoiceSpeaking ? (0.75 + Math.abs(Math.sin(t * 14)) * 1.45) : 1.0;

  allCharList.forEach((c, idx) => {
    if (!c.root.visible) return;

    const blink = ((t + idx * 1.1) % 3.6) > 3.45 ? 0.1 : 1.0;
    c.eyeL.scale.y = blink;
    c.eyeR.scale.y = blink;

    c.bodyPivot.position.y = 0;
    c.bodyPivot.rotation.set(0, 0, 0);
    c.headGroup.rotation.set(0, 0, 0);
    c.leftArm.rotation.set(0, 0, 0.08);
    c.rightArm.rotation.set(0, 0, -0.08);
    c.leftLeg.rotation.set(0, 0, 0);
    c.rightLeg.rotation.set(0, 0, 0);
    c.mouth.scale.set(1, isVoiceSpeaking ? speakingPulse : 1, 1);

    const st = c.animState;
    if (st === 'chant') {
      c.bodyPivot.position.y = Math.sin(t * 3 + idx) * 0.04;
      c.headGroup.rotation.x = 0.12 + Math.sin(t * 5) * (isVoiceSpeaking ? 0.09 : 0.05);
      c.leftArm.rotation.x = -0.85;
      c.leftArm.rotation.z = -0.35;
      c.rightArm.rotation.x = -0.85;
      c.rightArm.rotation.z = 0.35;
      c.mouth.scale.y = isVoiceSpeaking ? speakingPulse * 1.2 : (0.8 + Math.abs(Math.sin(t * 11)) * 1.8);
    } else if (st === 'walk') {
      const w = t * 6.5;
      c.bodyPivot.position.y = Math.abs(Math.sin(w)) * 0.1;
      c.leftLeg.rotation.x = Math.sin(w) * 0.6;
      c.rightLeg.rotation.x = -Math.sin(w) * 0.6;
      c.leftArm.rotation.x = -Math.sin(w) * 0.5;
      c.rightArm.rotation.x = Math.sin(w) * 0.5;
    } else if (st === 'bow') {
      const bowAmt = 0.25 + Math.abs(Math.sin(t * 2.5)) * 0.22;
      c.bodyPivot.rotation.x = bowAmt;
      c.leftArm.rotation.x = -0.6;
      c.rightArm.rotation.x = -0.6;
    } else if (st === 'love') {
      const hop = Math.abs(Math.sin(t * 5.5 + idx)) * 0.2;
      c.bodyPivot.position.y = hop;
      c.headGroup.rotation.z = Math.sin(t * 4) * 0.12;
      c.leftArm.rotation.z = 0.85 + Math.sin(t * 6) * 0.2;
      c.rightArm.rotation.z = -0.85 - Math.sin(t * 6) * 0.2;
      c.mouth.scale.set(1.2, 1.6, 1);
    } else if (st === 'angry') {
      c.bodyPivot.rotation.x = 0.08;
      c.headGroup.rotation.y = Math.sin(t * 9) * 0.12;
      c.rightArm.rotation.x = -1.1;
      c.rightArm.rotation.z = -0.3;
      c.mouth.scale.set(1.25, 1.5, 1);
    } else if (st === 'sad') {
      c.headGroup.rotation.x = 0.28;
      c.bodyPivot.rotation.x = 0.07;
      c.leftArm.rotation.z = 0.15;
      c.rightArm.rotation.z = -0.15;
      c.mouth.scale.y = 0.65;
    } else if (st === 'drunk') {
      c.bodyPivot.rotation.z = Math.sin(t * 4.5) * 0.22;
      c.headGroup.rotation.z = Math.cos(t * 5.5) * 0.25;
      c.leftArm.rotation.x = -0.5 + Math.sin(t * 4) * 0.3;
      c.rightArm.rotation.x = -0.9 + Math.cos(t * 4) * 0.3;
    } else if (st === 'royal') {
      c.bodyPivot.position.y = Math.sin(t * 2.2) * 0.03;
      c.rightArm.rotation.x = -0.95;
      c.rightArm.rotation.z = -0.2;
      c.mouth.scale.y = isVoiceSpeaking ? speakingPulse * 1.1 : (0.8 + Math.abs(Math.sin(t * 9)) * 1.4);
    } else if (st === 'tragic') {
      c.bodyPivot.rotation.x = 0.32;
      c.headGroup.rotation.x = 0.25;
      c.mouth.scale.y = 0.6;
    } else {
      c.bodyPivot.position.y = Math.sin(t * 2.4 + idx) * 0.03;
    }
  });
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.getElapsedTime();

  if (isPlaying) {
    const sc = storyScenes[currentSceneIdx];
    const useAudioClock = !oneSecPerScene && Boolean(sc.voiceFileUrl) && audioEnabled && customAudioPlayer.src === sc.voiceFileUrl;

    if (useAudioClock && Number.isFinite(customAudioPlayer.duration) && customAudioPlayer.duration > 0) {
      sceneElapsed = customAudioPlayer.currentTime;
      const pct = Math.min(100, (sceneElapsed / customAudioPlayer.duration) * 100);
      document.getElementById('scene-progress-bar').style.width = `${pct}%`;
    } else {
      const dur = getEffectiveSceneDuration(sc);
      sceneElapsed += dt;
      const pct = Math.min(100, (sceneElapsed / dur) * 100);
      document.getElementById('scene-progress-bar').style.width = `${pct}%`;

      if (sceneElapsed >= dur) {
        handleSceneCompleted();
      }
    }
  }

  updateCharacterMotion(t);

  if (cameraAutoFollow) {
    camera.position.lerp(targetCamPos, 0.05);
    controls.target.lerp(targetLookAt, 0.07);
  }
  controls.update();

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.onload = async function () {
  await restoreLibraryState();
  renderStorySelector();
  loadScene(0, false);
  if (window.innerWidth < 640) {
    document.getElementById('editor-drawer').classList.add('hidden');
  }
  animate();
};
