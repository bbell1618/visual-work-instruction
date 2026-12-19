import CUES from './cues.json';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { DEFS, STILLS } from './anim.js';

const QS = new URLSearchParams(location.search),
  RS = +(QS.get('rs') || 1.5),
  AO = QS.get('ao') !== '0',
  MS = +(QS.get('ms') ?? 0),
  SH = +(QS.get('sh') || 2048),
  AOS = +(QS.get('aos') || 0.5),
  HF = QS.get('hf') !== '0';
const W = 1280,
  H = 720,
  RW = Math.round(W * RS),
  RH = Math.round(H * RS),
  DEG = Math.PI / 180,
  WC = 45 * DEG,
  V3 = THREE.Vector3;
document.documentElement.style.setProperty('--rs', RS);
const lerp = (a, b, t) => a + (b - a) * t,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const TEAL = 0x3fbfb0;

const canvas = document.getElementById('c');
canvas.width = RW;
canvas.height = RH;
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: false,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const BG = new THREE.Color(0xb4bec7);
scene.background = BG;
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.95;
const cam = new THREE.PerspectiveCamera(26, W / H, 20, 4000);
const key = new THREE.DirectionalLight(0xfff6ea, 2.5);
key.position.set(-230, 430, 310);
key.target.position.set(0, -30, 0);
key.castShadow = true;
key.shadow.mapSize.set(SH, SH);
key.shadow.bias = -0.0003;
key.shadow.normalBias = 0.5;
key.shadow.radius = 5;
Object.assign(key.shadow.camera, { left: -340, right: 340, top: 340, bottom: -340, near: 50, far: 1400 });
const fill = new THREE.DirectionalLight(0xdbe8ff, 0.8);
fill.position.set(300, 120, 320);
const rim = new THREE.DirectionalLight(0xcfe6ff, 1.1);
rim.position.set(260, 260, -380);
scene.add(key, key.target, fill, rim, new THREE.HemisphereLight(0xcfe3ff, 0x10161b, 0.3));
const world = new THREE.Group();
scene.add(world);
// post: ambient occlusion, a little bloom, filmic output
const composer = new EffectComposer(
  renderer,
  new THREE.WebGLRenderTarget(RW, RH, {
    type: HF ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples: MS,
  }),
);
composer.addPass(new RenderPass(scene, cam));
let gtao = null;
if (AO) {
  gtao = new GTAOPass(scene, cam, RW, RH);
  gtao.updateGtaoMaterial({
    radius: 9,
    distanceExponent: 1.4,
    thickness: 1.6,
    distanceFallOff: 1,
    scale: 1.35,
    samples: 12,
    screenSpaceRadius: false,
  });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const ov = gtao.overrideVisibility.bind(gtao),
    rv = gtao.restoreVisibility.bind(gtao),
    hid = [];
  gtao.overrideVisibility = function () {
    ov();
    this.scene.traverse((o) => {
      if (
        o.isMesh &&
        o.visible &&
        (o.userData.noAO ||
          o.material.transparent ||
          o.material.isMeshBasicMaterial ||
          o.material.isShadowMaterial)
      ) {
        o.visible = false;
        hid.push(o);
      }
    });
  };
  gtao.restoreVisibility = function () {
    rv();
    for (const o of hid) o.visible = true;
    hid.length = 0;
  };
  composer.addPass(gtao);
  if (AOS !== 1) gtao.setSize(Math.round(RW * AOS), Math.round(RH * AOS));
}
const bloom = new UnrealBloomPass(new THREE.Vector2(RW / 2, RH / 2), 0.3, 0.5, 2.6);
composer.addPass(bloom);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
composer.addPass(new OutputPass());
composer.addPass(new SMAAPass(RW, RH));

// ---------- procedural surface maps
function noiseTex(size, f) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x = cv.getContext('2d'),
    im = x.createImageData(size, size);
  let s = 1234567;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < size * size; i++) {
    const v = f(i % size, (i / size) | 0, r);
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const TX = {
  grain: noiseTex(256, (x, y, r) => 110 + r() * 90),
  knurl: noiseTex(64, (x, y) => ((x + y) % 16 < 8 !== (x - y + 64) % 16 < 8 ? 220 : 60)),
  thread: noiseTex(64, (x, y) => (y % 16 < 8 ? 210 : 70)),
};
TX.grain.repeat.set(3, 3);
TX.knurl.repeat.set(10, 3);
TX.thread.repeat.set(1, 7);
// ---------- materials
const std = (c, m, r, o = {}) =>
  new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r, side: THREE.DoubleSide, ...o });
const PM = QS.get('pm') === '1',
  phy = (c, m, r, o = {}) => {
    if (PM || o.transparent)
      return new THREE.MeshPhysicalMaterial({
        color: c,
        metalness: m,
        roughness: r,
        side: THREE.DoubleSide,
        ...o,
      });
    const {
      clearcoat,
      clearcoatRoughness,
      ior,
      thickness,
      sheen,
      sheenRoughness,
      sheenColor,
      specularIntensity,
      ...q
    } = o;
    return std(c, m, r, q);
  };
const MAT = {
  steel: () => std(0xd9dde1, 1, 0.2, { bumpMap: TX.grain, bumpScale: 0.15 }),
  alu: () => std(0xaab2ba, 0.92, 0.46, { bumpMap: TX.grain, bumpScale: 0.5 }),
  plate: () =>
    phy(0x5d6973, 0.8, 0.42, { clearcoat: 0.3, clearcoatRoughness: 0.35, bumpMap: TX.grain, bumpScale: 0.3 }),
  dark: () => phy(0x2a3037, 0.5, 0.45, { clearcoat: 0.3, clearcoatRoughness: 0.35 }),
  gold: () => std(0xf2c25c, 1, 0.2),
  peek: () => phy(0xdccba6, 0, 0.4, { clearcoat: 0.2, clearcoatRoughness: 0.4 }),
  rubber: () => std(0x0c0d0f, 0, 0.7),
  black: () => phy(0x17191c, 0.35, 0.46, { clearcoat: 0.25, clearcoatRoughness: 0.35 }),
  lens: () => phy(0x3a2412, 0.2, 0.06, { clearcoat: 1, clearcoatRoughness: 0.04 }),
  knurl: () => std(0x9aa2a9, 1, 0.35, { bumpMap: TX.knurl, bumpScale: 1.2 }),
  smoke: () =>
    phy(0xa9cbd9, 0, 0.05, {
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    }),
  water: () => std(0x2a94dc, 0, 0.03, { transparent: true, opacity: 0.4, depthWrite: false }),
  waterIn: () => std(0x45b4f2, 0, 0.15, { transparent: true, opacity: 0.85, depthWrite: false }),
  tube: () =>
    phy(0xdfe9ee, 0, 0.12, {
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    }),
  clear: () =>
    phy(0xd9e6ec, 0, 0.06, {
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    }),
  mat: () => std(0x2a4450, 0, 0.9, { bumpMap: TX.grain, bumpScale: 0.8 }),
  teal: () => phy(0x1fa696, 0, 0.5, { clearcoat: 0.4, bumpMap: TX.knurl, bumpScale: 0.8 }),
  red: () => phy(0xde4b3c, 0, 0.45, { clearcoat: 0.5 }),
  white: () => phy(0xf4f6f7, 0, 0.4, { clearcoat: 0.3 }),
  sample: () => std(0xf0a73a, 0, 0.3),
  bench: () =>
    phy(0x2a3036, 0.55, 0.5, { clearcoat: 0.35, clearcoatRoughness: 0.4, bumpMap: TX.grain, bumpScale: 0.4 }),
};
const mesh = (geo, mat, pos, rot) => {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  return m;
};
function latheSharp(v, seg, phi0 = 0, len = Math.PI * 2) {
  const gs = [];
  for (let i = 0; i < v.length - 1; i++) {
    const a = v[i],
      b = v[i + 1];
    if ((a.x < 1e-6 && b.x < 1e-6) || a.distanceTo(b) < 1e-6) continue;
    gs.push(new THREE.LatheGeometry([a, b], seg, phi0, len));
  }
  const g = mergeGeometries(gs);
  gs.forEach((q) => q.dispose());
  return g;
}
function chamfer(pts, c) {
  if (!c) return pts;
  const out = [],
    n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i],
      a = pts[(i + n - 1) % n],
      b = pts[(i + 1) % n],
      la = Math.hypot(a[0] - p[0], a[1] - p[1]),
      lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    if (p[0] < 1e-6 || la < 3 * c || lb < 3 * c) {
      out.push(p);
      continue;
    }
    out.push(
      [p[0] + ((a[0] - p[0]) / la) * c, p[1] + ((a[1] - p[1]) / la) * c],
      [p[0] + ((b[0] - p[0]) / lb) * c, p[1] + ((b[1] - p[1]) / lb) * c],
    );
  }
  return out;
}
const cyl = (r, h, mat, pos, o = {}) => {
  if (o.open || o.r2 != null || (o.seg && o.seg <= 8) || r < 1.2 || h < 1)
    return mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 40, 1, !!o.open), mat, pos, o.rot);
  const c = Math.min(0.55, r * 0.16, h * 0.22),
    y = h / 2;
  return mesh(
    latheSharp(
      [
        [0, -y],
        [r - c, -y],
        [r, -y + c],
        [r, y - c],
        [r - c, y],
        [0, y],
      ].map((p) => new THREE.Vector2(p[0], p[1])),
      64,
    ),
    mat,
    pos,
    o.rot,
  );
};
const box = (w, h, d, mat, pos, rot) =>
  mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(1.3, 0.2 * Math.min(w, h, d))), mat, pos, rot);
const torus = (R, t, mat, y) =>
  mesh(new THREE.TorusGeometry(R, t, 16, 96), mat, [0, y, 0], [Math.PI / 2, 0, 0]);

function hatchTex(dir) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const x = cv.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#777';
  x.lineWidth = 8;
  for (const o of [-64, 0, 64]) {
    x.beginPath();
    if (dir > 0) {
      x.moveTo(o, 64);
      x.lineTo(o + 64, 0);
    } else {
      x.moveTo(o, 0);
      x.lineTo(o + 64, 64);
    }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 2.4, 1 / 2.4);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
// ---------- cut-able solid of revolution
class Rev {
  constructor(pts, mat, o = {}) {
    this.isRev = true;
    this.ch = o.smooth ? 0 : (o.ch ?? 0.4);
    this.pts = chamfer(pts, this.ch);
    this.smooth = !!o.smooth;
    this.seg = o.seg ?? 56;
    this.cuttable = o.cut !== false;
    this.g = new THREE.Group();
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    this.g.add(this.mesh);
    const cm = mat.clone();
    cm.side = THREE.DoubleSide;
    if (o.cap != null) cm.color.set(o.cap);
    else cm.color.multiplyScalar(0.7);
    cm.metalness = 0;
    cm.roughness = 0.85;
    if (cm.transparent) cm.opacity = Math.min(1, cm.opacity * 1.7);
    if (o.hatch) cm.map = hatchTex(o.hatch);
    this.caps = [
      new THREE.Mesh(new THREE.BufferGeometry(), cm),
      new THREE.Mesh(new THREE.BufferGeometry(), cm),
    ];
    this.caps.forEach((c) => {
      c.userData.cap = true;
      this.g.add(c);
    });
    this.c = -1;
    this.set(0);
  }
  setPts(p) {
    this.pts = chamfer(p, this.ch);
    this.c = -1;
  }
  set(c) {
    if (!this.cuttable) c = 0;
    if (Math.abs(c - this.c) < 1e-4) return;
    this.c = c;
    const w = c * Math.PI,
      phi0 = WC + w / 2,
      len = Math.PI * 2 - w,
      v = this.pts.map((p) => new THREE.Vector2(p[0], p[1]));
    let geo;
    if (this.smooth) geo = new THREE.LatheGeometry(v, this.seg, phi0, len);
    else geo = latheSharp([...v, v[0]], this.seg, phi0, len);
    this.mesh.geometry.dispose();
    this.mesh.geometry = geo;
    const on = c > 0.002 && !this.smooth;
    this.caps.forEach((cp, i) => {
      cp.userData.v = on;
      if (!on) return;
      cp.geometry.dispose();
      cp.geometry = new THREE.ShapeGeometry(new THREE.Shape(v));
      cp.rotation.y = (i ? phi0 + len : phi0) - Math.PI / 2;
    });
  }
}

// ---------- parts registry and state
const P = {},
  TUBES = {},
  CUT = [];
export const DEF = {
  camAz: 32,
  camEl: 16,
  camD: 640,
  camX: 0,
  camY: -45,
  camZ: 0,
  cut: 0,
  explode: 0,
  rodY: 0,
  tilt: 0,
  level: 60,
  dome: 2,
  flat: 0,
  flow: 1,
  resLevel: 0.8,
  trapLevel: 1,
  pool: 1,
  bub: 0,
  pingAuto: 0,
  ping: -1,
  beamBad: 0,
  beamLen: 1,
  dropP: -1,
  dropDx: 0,
  dropX: 0,
  coaxIn: 1,
  coaxGrow: 1,
  coaxBench: 0,
  coaxKink: 0,
  pig: 1,
  drainBad: 0,
  t3push: 1,
  gap: 0,
};
function part(name, parent, objs, o = {}) {
  const g = new THREE.Group();
  parent.add(g);
  const own = [],
    mats = [];
  objs.forEach((ob) => g.add(ob.isRev ? ob.g : ob));
  g.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = o.shadow !== false;
      m.receiveShadow = o.shadow !== false;
      own.push(m);
      if (!mats.includes(m.material)) {
        m.material.userData.o = m.material.opacity;
        mats.push(m.material);
      }
    }
  });
  P[name] = {
    g,
    own,
    mats,
    revs: objs.filter((ob) => ob.isRev),
    home: new V3(...(o.home || [0, 0, 0])),
    away: new V3(...(o.away || [0, 60, 0])),
    ex: new V3(...(o.ex || [0, 0, 0])),
  };
  for (const k of ['x', 'y', 'z', 'hl', 'rx', 'ry', 'rz']) DEF[name + '.' + k] = 0;
  DEF[name + '.in'] = 1;
  DEF[name + '.o'] = o.o ?? 1;
  DEF[name + '.s'] = 1;
  if (o.cut) CUT.push(name);
  return P[name];
}

// ---------- frame: base plate, back plate, bench plate, Z rail
{
  const sh = new THREE.Shape();
  const a = 48,
    r = 5;
  sh.moveTo(-a + r, -a);
  sh.lineTo(a - r, -a);
  sh.absarc(a - r, -a + r, r, -Math.PI / 2, 0);
  sh.lineTo(a, a - r);
  sh.absarc(a - r, a - r, r, 0, Math.PI / 2);
  sh.lineTo(-a + r, a);
  sh.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI);
  sh.lineTo(-a, -a + r);
  sh.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 9.6, 0, Math.PI * 2, true);
  sh.holes.push(hole);
  const bg = new THREE.ExtrudeGeometry(sh, {
    depth: 8.6,
    bevelEnabled: true,
    bevelSize: 0.7,
    bevelThickness: 0.7,
    bevelOffset: -0.7,
    bevelSegments: 2,
    curveSegments: 48,
  });
  bg.rotateX(Math.PI / 2);
  bg.translate(0, -0.7, 0);
  const groove = mesh(new THREE.RingGeometry(16.2, 18.8, 64), MAT.dark(), [0, 0.05, 0], [-Math.PI / 2, 0, 0]);
  const holes = new THREE.InstancedMesh(
    new THREE.CircleGeometry(2.6, 20),
    new THREE.MeshStandardMaterial({ color: 0x040506, roughness: 0.6 }),
    108,
  );
  {
    const m = new THREE.Matrix4(),
      q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    let k = 0;
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 9; j++)
        holes.setMatrixAt(k++, m.compose(new V3(-137.5 + i * 25, -169.94, -65 + j * 25), q, new V3(1, 1, 1)));
  }
  const hring = new THREE.InstancedMesh(
    new THREE.RingGeometry(2.6, 3.5, 20),
    new THREE.MeshStandardMaterial({ color: 0x59636c, roughness: 0.4, metalness: 0.6 }),
    108,
  );
  for (let k = 0; k < 108; k++) {
    const m = new THREE.Matrix4();
    holes.getMatrixAt(k, m);
    hring.setMatrixAt(k, m);
  }
  hring.position.y = 0.01;
  const gus = (x) => {
    const g2 = new THREE.Shape();
    g2.moveTo(0, 0);
    g2.lineTo(46, 0);
    g2.lineTo(0, 70);
    g2.closePath();
    const g = new THREE.ExtrudeGeometry(g2, {
      depth: 5,
      bevelEnabled: true,
      bevelSize: 0.5,
      bevelThickness: 0.5,
      bevelSegments: 2,
    });
    g.rotateY(-Math.PI / 2);
    return mesh(g, MAT.plate(), [x + 2.5, -170, -48]);
  };
  const thr = TX.thread.clone();
  thr.repeat.set(1, 42);
  thr.needsUpdate = true;
  const fh = (x, y, z) => cyl(2.3, 2, MAT.black(), [x, y, z], { rot: [Math.PI / 2, 0, 0], seg: 16 });
  part('frame', world, [
    mesh(bg, MAT.alu()),
    groove,
    new Rev(
      [
        [9.6, 0],
        [13.35, 0],
        [13.35, 3],
        [9.6, 3],
      ],
      std(0xb9c1c8, 0.8, 0.38),
      { cut: false },
    ),
    fh(-12, -56, -31.6),
    fh(12, -56, -31.6),
    fh(-12, -146, -31.6),
    fh(12, -146, -31.6),
    cyl(2.6, 1.6, MAT.black(), [-38, 0.8, -40], { seg: 16 }),
    cyl(2.6, 1.6, MAT.black(), [38, 0.8, -40], { seg: 16 }),
    cyl(2.6, 11, MAT.steel(), [53, -5, 0], { rot: [0, 0, Math.PI / 2] }),
    cyl(3.4, 2, MAT.steel(), [49, -5, 0], { rot: [0, 0, Math.PI / 2], seg: 6 }),
    box(150, 204, 6, MAT.plate(), [0, -74, -51]),
    box(300, 6, 230, MAT.bench(), [0, -173, 35]),
    holes,
    hring,
    gus(-66),
    gus(66),
    box(36, 112, 16, MAT.black(), [0, -100, -40]),
    box(3.2, 108, 2, std(0x7d858c, 1, 0.35), [-13, -100, -31.4]),
    box(3.2, 108, 2, std(0x7d858c, 1, 0.35), [13, -100, -31.4]),
    cyl(1.8, 104, std(0xc9ced3, 1, 0.3, { bumpMap: thr, bumpScale: 1 }), [0, -100, -30.6], { seg: 20 }),
    box(26, 26, 22, MAT.black(), [0, -30, -40]),
    box(26, 3, 22, MAT.steel(), [0, -15.6, -40]),
    cyl(5, 5, MAT.alu(), [0, -44.5, -36]),
    box(6, 8, 6, MAT.gold(), [21, -66, -40]),
    box(14, 6, 12, MAT.plate(), [75, -40, -43]),
    box(8, 6, 5, MAT.black(), [44, -58, -46.5]),
  ]);
}
// Z carriage (moves with rodY)
part('zcar', world, [
  box(44, 34, 10, MAT.alu(), [0, -70, -27]),
  box(22, 12, 26, MAT.alu(), [0, -70, -11]),
  box(24, 15, 22, MAT.alu(), [0, -70, 0]),
]);
part(
  'cscrews',
  P.zcar.g,
  [
    cyl(2.2, 2.6, MAT.black(), [-7, -70, 12.3], { rot: [Math.PI / 2, 0, 0] }),
    cyl(2.2, 2.6, MAT.black(), [7, -70, 12.3], { rot: [Math.PI / 2, 0, 0] }),
  ],
  { away: [0, 0, 34], ex: [0, 0, 26] },
);

// ---------- carrier rod group
{
  const pigC = new THREE.LineCurve3(new V3(0, 27, 0), new V3(0, -79, 0));
  const pig = mesh(
    new THREE.TubeGeometry(pigC, 40, 1.0, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xf0c040 }),
  );
  pig.userData.pig = true;
  part(
    'rod',
    world,
    [
      cyl(4, 100, MAT.steel(), [0, -28, 0]),
      cyl(9.3, 7, MAT.steel(), [0, -5.5, 0]),
      torus(9.3, 0.8, MAT.rubber(), -5.5),
      cyl(7.6, 6, MAT.steel(), [0, 25, 0]),
      cyl(2.6, 5, MAT.gold(), [0, -80.5, 0]),
      box(9, 4, 6, MAT.black(), [13, -66, 0]),
    ],
    { away: [0, 0, 0] },
  );
  part('pig', P.rod.g, [pig], { shadow: false });
  part('xoring', P.rod.g, [torus(5, 0.75, MAT.rubber(), 28.4)], { away: [0, 18, 0], ex: [0, 10, 0] });
  const arc = [];
  const R = 9.63,
    cy = 46.23;
  for (let i = 0; i <= 12; i++) {
    const r = 5 * (1 - i / 12);
    arc.push([r, cy - Math.sqrt(R * R - r * r)]);
  }
  const housing = new Rev(
    [
      [0, 28],
      [7.4, 28],
      [7.4, 30],
      [6, 30],
      [6, 38],
      [5, 38],
      [5, 36],
      [0, 36],
    ],
    MAT.gold(),
    { cut: false },
  );
  const lens = new Rev(arc, MAT.lens(), { smooth: true, cut: false, seg: 48 });
  const scratch = box(
    5.2,
    0.08,
    0.22,
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    [0.8, 36.86, 0.5],
    [0, 0.5, 0.02],
  );
  part(
    'xdcr',
    P.rod.g,
    [
      housing,
      lens,
      cyl(0.45, 3, MAT.gold(), [2, 26.5, 0], { seg: 10 }),
      cyl(0.45, 3, MAT.gold(), [-2, 26.5, 0], { seg: 10 }),
    ],
    { away: [0, 36, 0], ex: [0, 18, 0] },
  );
  part('scratch', P.xdcr.g, [scratch], { o: 0, shadow: false });
  part(
    'lensbub',
    P.rod.g,
    [
      mesh(
        new THREE.SphereGeometry(1.9, 20, 14),
        std(0xeaf6ff, 0, 0.05, { transparent: true, opacity: 0.75 }),
        [1.4, 38.3, 0.6],
      ),
    ],
    { o: 0, shadow: false },
  );
  part(
    'ring',
    P.rod.g,
    [
      new Rev(
        [
          [7.7, 25],
          [9, 25],
          [9, 32],
          [6.2, 32],
          [6.2, 30.3],
          [7.7, 30.3],
        ],
        MAT.knurl(),
        { cut: false },
      ),
    ],
    { away: [0, 58, 0], ex: [0, 32, 0] },
  );
  const beam = mesh(
    new THREE.CylinderGeometry(0.25, 5, 26, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffcf5a,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    [0, 51, 0],
  );
  const pingM = mesh(
    new THREE.TorusGeometry(1, 0.22, 8, 40),
    new THREE.MeshBasicMaterial({
      color: 0xfff0b0,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    [0, 40, 0],
    [Math.PI / 2, 0, 0],
  );
  part('beam', P.rod.g, [beam], { o: 0, shadow: false });
  part('pingr', P.rod.g, [pingM], { o: 0, shadow: false });
}
// ---------- nozzle, O-ring, screws
part('noring', world, [torus(17.5, 1.1, MAT.rubber(), 0.7)], { away: [0, 34, 0], ex: [0, 14, 0] });
part(
  'nozzle',
  world,
  [
    new Rev(
      [
        [13.5, 0],
        [27, 0],
        [27, 5],
        [14, 5],
        [14, 42],
        [7.5, 56],
        [5, 56],
        [10.5, 42],
        [10.5, 6],
        [13.5, 6],
      ],
      MAT.peek(),
      { cap: 0xcdbb94, hatch: 1 },
    ),
  ],
  { away: [0, 82, 0], ex: [0, 62, 0], cut: true },
);
const SCREW_PHI = [45, 135, 225, 315];
SCREW_PHI.forEach((ph, i) => {
  const x = 21 * Math.sin(ph * DEG),
    z = 21 * Math.cos(ph * DEG);
  part(
    'sc' + (i + 1),
    world,
    [
      cyl(2.75, 3, MAT.black(), [0, 6.5, 0], { seg: 24 }),
      cyl(1.4, 0.4, std(0x7d8791, 0.6, 0.4), [0, 8.05, 0], { seg: 6 }),
      cyl(1.5, 8, MAT.black(), [0, 1, 0]),
    ],
    { home: [x, 0, z], away: [0, 52, 0], ex: [0, 40, 0] },
  );
});
// ---------- collector
part(
  'collector',
  world,
  [
    new Rev(
      [
        [35, 0],
        [37, 0],
        [37, 34],
        [35, 34],
        [35, 10],
        [14.4, 10],
        [14.4, 8.5],
        [35, 8.5],
      ],
      MAT.smoke(),
      { cap: 0x6f98a8 },
    ),
    cyl(2.6, 12, MAT.white(), [-42, 13, 0], { rot: [0, 0, Math.PI / 2 - 0.2] }),
  ],
  { away: [0, 92, 0], ex: [0, 124, 0], cut: true, shadow: false },
);
// ---------- water
const waterRev = new Rev(
  [
    [0, 0],
    [5, 0],
    [5, 1],
    [0, 1],
  ],
  MAT.water(),
  { cap: 0x2f9fe0 },
);
part('water', world, [waterRev], { cut: true, shadow: false });
part(
  'pool',
  world,
  [
    new Rev(
      [
        [14.6, 10.1],
        [34.8, 10.1],
        [34.8, 12.5],
        [14.6, 12.5],
      ],
      MAT.water(),
      { cap: 0x2f9fe0 },
    ),
  ],
  { cut: true, shadow: false },
);
part(
  'film',
  world,
  [
    new Rev(
      [
        [7.7, 56.2],
        [8.3, 56.2],
        [14.8, 42],
        [14.8, 12.6],
        [14.2, 12.6],
        [14.2, 42],
      ],
      std(0x2f9fe0, 0, 0.08, { transparent: true, opacity: 0.16, depthWrite: false }),
      { cap: 0x2f9fe0 },
    ),
  ],
  { cut: true, shadow: false },
);
function waterProfile(L, dome, flat) {
  const A = 13.3,
    Bq = 10.3,
    p = [
      [0, 3.1],
      [A, 3.1],
    ];
  if (L <= 6) {
    p.push([A, L], [0, L]);
    return p;
  }
  p.push([A, 5.9], [Bq, 5.9]);
  if (L <= 42) {
    p.push([Bq, L], [0, L]);
    return p;
  }
  p.push([Bq, 42]);
  if (L < 56) {
    p.push([lerp(Bq, 4.85, (L - 42) / 14), L], [0, L]);
    return p;
  }
  p.push([4.85, 56]);
  if (dome > 0.02) {
    const ro = lerp(5.4, 7.2, flat);
    p.push([ro, 56.05]);
    for (let i = 1; i <= 10; i++) {
      const a = ((i / 10) * Math.PI) / 2,
        sn = Math.sin(a);
      p.push([ro * Math.cos(a), 56.05 + dome * lerp(sn, Math.min(1, sn * 3.2), flat)]);
    }
  } else p.push([0, 56]);
  return p;
}
const bubM = new THREE.InstancedMesh(
  new THREE.SphereGeometry(1, 12, 8),
  std(0xf2fbff, 0, 0.05, { transparent: true, opacity: 0.8 }),
  9,
);
part('bubs', world, [bubM], { shadow: false });
part(
  'weep',
  world,
  [0, 1, 2, 3, 4].map((i) =>
    mesh(new THREE.SphereGeometry(1.1 + 0.5 * (i % 2), 12, 8), MAT.waterIn(), [
      27.4 * Math.sin((-18 + i * 9) * DEG),
      0.9 - i * 0.1,
      27.4 * Math.cos((-18 + i * 9) * DEG),
    ]),
  ),
  { o: 0, shadow: false },
);
// ---------- fluidics
const bottle = new Rev(
  [
    [0, -170],
    [24, -170],
    [24, -121],
    [11, -110],
    [11, -105],
    [0, -105],
  ],
  MAT.clear(),
  { cut: false, ch: 1.6 },
);
bottle.g.position.set(-95, 0, 42);
part('res', world, [bottle, cyl(12.5, 7, MAT.white(), [-95, -103.5, 42])], {
  away: [-70, 0, 40],
  ex: [-45, 0, 25],
  shadow: false,
});
const resWater = cyl(22.6, 1, MAT.water(), [-95, -169, 42]);
part('resw', P.res.g, [resWater], { shadow: false });
part(
  'pump',
  world,
  [
    box(36, 40, 34, MAT.dark(), [95, -150, 40]),
    cyl(13.5, 3, MAT.black(), [95, -128.5, 40]),
    cyl(12.5, 8, MAT.clear(), [95, -123, 40]),
    cyl(2.4, 7, MAT.steel(), [88, -118, 46], { seg: 12 }),
    cyl(2.4, 7, MAT.steel(), [102, -118, 34], { seg: 12 }),
    box(20, 9, 1, MAT.teal(), [95, -150, 57.2]),
  ],
  { away: [80, 0, 50], ex: [45, 0, 25] },
);
part(
  'rotor',
  P.pump.g,
  [
    cyl(3, 6.5, MAT.white(), [0, 0, 0]),
    ...[0, 1, 2].map((i) => cyl(3.3, 6, MAT.steel(), [7 * Math.cos(i * 2.094), 0, 7 * Math.sin(i * 2.094)])),
  ],
  { home: [95, -123, 40], shadow: false },
);
part(
  'trap',
  world,
  [
    cyl(7.5, 30, MAT.clear(), [75, -41, -30]),
    cyl(8, 4, MAT.white(), [75, -58, -30]),
    cyl(8, 4, MAT.white(), [75, -24, -30]),
    cyl(1.6, 5, MAT.steel(), [75, -20, -30], { seg: 10 }),
    cyl(2.2, 6, MAT.steel(), [75, -26, -22], { rot: [Math.PI / 2, 0, 0], seg: 12 }),
  ],
  { away: [60, 0, 0], ex: [40, 0, 0], shadow: false },
);
const trapWater = cyl(6.6, 1, MAT.water(), [75, -56, -30]);
part('trapw', P.trap.g, [trapWater], { shadow: false });
part(
  'plumb',
  world,
  [cyl(0.5, 54, new THREE.MeshBasicMaterial({ color: 0xdcae32 }), [88, -41, -30], { seg: 8 })],
  { o: 0, shadow: false },
);
function mkTube(name, pts, o = {}) {
  const curve = new THREE.CatmullRomCurve3(
      pts.map((p) => new V3(...p)),
      false,
      'centripetal',
      0.5,
    ),
    SEG = 90,
    RAD = 10,
    r = o.r ?? 2.3;
  const outer = mesh(new THREE.TubeGeometry(curve, SEG, r, RAD, false), o.mat ? o.mat() : MAT.tube());
  const inner = mesh(new THREE.TubeGeometry(curve, SEG, r * 0.6, 8, false), MAT.waterIn());
  const dots = new THREE.InstancedMesh(
    new THREE.SphereGeometry(r * 0.5, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xd8f2ff }),
    6,
  );
  part(name, world, [outer, inner, dots], { ex: o.ex, shadow: false, o: o.o });
  TUBES[name] = { curve, outer, inner, dots, SEG, RAD };
  DEF[name + '.grow'] = 1;
  DEF[name + '.fill'] = o.fill ?? 1;
}
mkTube('t1', [
  [-95, -150, 42],
  [-95, -96, 42],
  [-84, -86, 58],
  [-50, -150, 92],
  [0, -166, 100],
  [55, -160, 84],
  [82, -130, 56],
  [88, -114, 46],
]);
mkTube('t2', [
  [102, -114, 34],
  [108, -98, 26],
  [104, -78, 0],
  [86, -66, -24],
  [75, -60, -30],
]);
mkTube('t3', [
  [75, -26, -19],
  [77, -20, -8],
  [74, -9, -1],
  [66, -5, 0],
  [58, -5, 0],
]);
mkTube('drain', [
  [-47.5, 11.9, 0],
  [-58, 8, 4],
  [-82, -28, 24],
  [-94, -74, 38],
  [-95, -103, 42],
]);
mkTube(
  'drainbad',
  [
    [-47.5, 11.9, 0],
    [-60, 16, 4],
    [-72, 34, 12],
    [-86, 22, 22],
    [-94, -40, 36],
    [-95, -103, 42],
  ],
  { mat: MAT.red, o: 0, fill: 0 },
);
// ---------- coax (rebuilt when its inputs change)
const coaxMesh = mesh(new THREE.BufferGeometry(), MAT.black());
const plug = new THREE.Group();
plug.add(
  cyl(3.7, 6, MAT.gold(), [0, -86, 0], { seg: 6 }),
  cyl(2.3, 5, MAT.gold(), [0, -90.5, 0], { seg: 16 }),
);
const plugHolder = new THREE.Group();
plugHolder.add(plug);
const tailPlug = cyl(2.5, 8, MAT.gold(), [0, 0, 0], { rot: [0, 0, Math.PI / 2], seg: 6 });
part('coax', world, [coaxMesh, plugHolder, tailPlug]);
let coaxKey = '';
// ---------- plates, drop
function mkPlate(name, y0, inv, away) {
  const wm = MAT.clear();
  const o = [
    box(127.8, 0.5, 85.5, wm, [0, inv ? y0 + 13.75 : y0 + 0.25, 0]),
    box(127.8, 14, 1.2, wm, [0, y0 + 7, 42.15]),
    box(127.8, 14, 1.2, wm, [0, y0 + 7, -42.15]),
    box(1.2, 14, 83, wm, [63.3, y0 + 7, 0]),
    box(1.2, 14, 83, wm, [-63.3, y0 + 7, 0]),
  ];
  const wells = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(inv ? 1.55 : 1.75, inv ? 1.75 : 1.55, 11, 10, 1, true),
    std(0xf4f7f8, 0, 0.5, { transparent: true, opacity: 0.55, depthWrite: false }),
    384,
  );
  const liq = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.45, 1.35, 5.6, 10), MAT.sample(), 384);
  const m = new THREE.Matrix4();
  for (let c = 0; c < 24; c++)
    for (let r = 0; r < 16; r++) {
      const x = (c - 11.5) * 4.5,
        z = (r - 7.5) * 4.5;
      wells.setMatrixAt(c * 16 + r, m.makeTranslation(x, inv ? y0 + 8 : y0 + 6, z));
      liq.setMatrixAt(c * 16 + r, m.makeTranslation(x, y0 + 3.3, z));
    }
  o.push(wells);
  if (!inv) o.push(liq);
  part(name, world, o, { home: [-2.25, 0, -2.25], away, o: 0, shadow: false });
}
mkPlate('plate', 58, false, [-190, 0, 0]);
mkPlate('dest', 76, true, [190, 0, 0]);
for (let i = 0; i < 3; i++)
  part(
    'dd' + i,
    P.dest.g,
    [mesh(new THREE.SphereGeometry(1.15, 12, 8), MAT.sample(), [2.25 + 4.5 * i, 88.4, 2.25])],
    { o: 0, shadow: false },
  );
part(
  'drop',
  world,
  [mesh(new THREE.SphereGeometry(1.05, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd27a }))],
  { o: 0, shadow: false },
);
// ---------- bench
part('mat', world, [box(360, 2, 260, MAT.mat(), [0, -118, 20])], { o: 0 });
part(
  'stand',
  world,
  [
    box(12, 100, 12, MAT.dark(), [0, -66, -26]),
    box(26, 12, 34, MAT.dark(), [0, -24, -10]),
    box(64, 4, 54, MAT.dark(), [0, -115, -18]),
  ],
  { o: 0 },
);
part(
  'nest',
  world,
  [
    new Rev(
      [
        [6.7, 24],
        [10, 24],
        [10, 28],
        [6.7, 28],
      ],
      MAT.black(),
      { cut: false },
    ),
  ],
  { o: 0 },
);
// ---------- tools
part(
  'loupe',
  world,
  [
    mesh(new THREE.TorusGeometry(10, 1.3, 10, 48), MAT.black(), [0, 0, 0], [Math.PI / 2, 0, 0]),
    cyl(10, 0.8, std(0xcfe8ff, 0, 0.05, { transparent: true, opacity: 0.22, depthWrite: false }), [0, 0, 0]),
    cyl(1.7, 26, MAT.black(), [0, 0, 23], { rot: [Math.PI / 2, 0, 0] }),
  ],
  { o: 0, away: [0, 0, 0] },
);
part(
  'probes',
  world,
  [
    cyl(0.9, 34, MAT.red(), [10.4, -14.6, 0], { rot: [0, 0, 0.62], seg: 10 }),
    cyl(0.9, 34, MAT.black(), [-10.4, -14.6, 0], { rot: [0, 0, -0.62], seg: 10 }),
    cyl(0.35, 5, MAT.steel(), [0.2 + 1.3, -2, 0], { rot: [0, 0, 0.62], seg: 8 }),
    cyl(0.35, 5, MAT.steel(), [-1.5, -2, 0], { rot: [0, 0, -0.62], seg: 8 }),
  ],
  { o: 0, away: [0, 0, 0] },
);
part(
  'driver',
  world,
  [
    cyl(1.5, 32, MAT.steel(), [0, 16, 0], { seg: 12 }),
    cyl(3.2, 6, MAT.dark(), [0, 35, 0]),
    cyl(6, 34, MAT.teal(), [0, 55, 0]),
    cyl(6.4, 4, MAT.dark(), [0, 74, 0]),
    mesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshBasicMaterial({ color: 0x8ff5e6 }), [0, 58, 6.08]),
  ],
  { o: 0, away: [0, 0, 0] },
);
part(
  'wrench',
  world,
  [
    new Rev(
      [
        [9.3, 0],
        [11.8, 0],
        [11.8, 8],
        [9.3, 8],
      ],
      MAT.dark(),
      { cut: false },
    ),
    box(64, 3.5, 7, MAT.steel(), [43, 4, 0]),
    cyl(4.6, 22, MAT.teal(), [78, 4, 0], { rot: [0, 0, Math.PI / 2] }),
  ],
  { o: 0, away: [0, 0, 0] },
);
part(
  'ind',
  world,
  [
    mesh(new THREE.SphereGeometry(1.1, 12, 8), MAT.steel(), [0, 0, 0]),
    cyl(0.7, 26, MAT.steel(), [0, 13, 0], { seg: 8 }),
    cyl(2.2, 12, MAT.dark(), [0, 31, 0]),
    cyl(13, 7, MAT.dark(), [0, 49, 0], { rot: [Math.PI / 2, 0, 0] }),
    cyl(11.5, 7.4, MAT.white(), [0, 49, 0], { rot: [Math.PI / 2, 0, 0] }),
  ],
  { o: 0, away: [0, 0, 0] },
);
part(
  'gauge',
  world,
  [
    new Rev(
      [
        [13.5, 0],
        [21, 0],
        [21, 6],
        [13.5, 6],
      ],
      MAT.dark(),
      { cut: false },
    ),
    box(6, 31, 6, MAT.dark(), [19, 21.5, 0]),
    cyl(1.2, 11, MAT.steel(), [13, 35, 0], { rot: [0, 0, Math.PI / 2], seg: 12 }),
    mesh(new THREE.SphereGeometry(1, 12, 8), MAT.steel(), [7, 35, 0]),
    cyl(10, 5, MAT.dark(), [24, 40.5, 0]),
    cyl(8.8, 5.4, MAT.white(), [24, 40.5, 0]),
    box(0.7, 0.4, 7, MAT.red(), [24, 43.3, 2.5]),
  ],
  { o: 0, away: [0, 55, 0] },
);
part(
  'plug',
  world,
  [
    cyl(8.6, 7, MAT.red(), [0, 59.6, 0]),
    cyl(2, 14, MAT.steel(), [0, 70, 0], { seg: 12 }),
    cyl(9, 5, MAT.dark(), [0, 84, 0], { rot: [Math.PI / 2, 0, 0] }),
    cyl(7.8, 5.4, MAT.white(), [0, 84, 0], { rot: [Math.PI / 2, 0, 0] }),
  ],
  { o: 0, away: [0, 46, 0] },
);
const ground = mesh(
  new THREE.PlaneGeometry(9000, 9000),
  new THREE.MeshStandardMaterial({ color: 0xbcc6ce, roughness: 0.7, metalness: 0 }),
  [0, -176.2, 0],
  [-Math.PI / 2, 0, 0],
);
ground.receiveShadow = true;
ground.userData.noAO = true;
scene.add(ground);
ground.material.onBeforeCompile = (sh) => {
  sh.uniforms.uBg = { value: BG };
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vFl;')
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvFl = (modelMatrix * vec4(transformed, 1.)).xz;',
    );
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vFl; uniform vec3 uBg;')
    .replace(
      '#include <tonemapping_fragment>',
      'gl_FragColor.rgb = mix(gl_FragColor.rgb, uBg, smoothstep(220., 1500., length(vFl)));\n#include <tonemapping_fragment>',
    );
};

// ---------- anchors for labels
const ANCH = {
  lens: ['xdcr', [0, 37.2, 0]],
  xdcr: ['xdcr', [6, 34, 0]],
  shoulder: ['xdcr', [7.4, 29, 0]],
  pins: ['xdcr', [0, 25.5, 0]],
  rod: ['rod', [4, -34, 0]],
  head: ['rod', [7.6, 25, 0]],
  ring: ['ring', [9, 29, 0]],
  xoring: ['xoring', [5, 28.4, 0]],
  sma: ['rod', [3.5, -84, 0]],
  clip: ['rod', [17, -66, 0]],
  loop: ['rod', [9, -106, 0]],
  cable: ['frame', [36, -72, -30]],
  nozzle: ['nozzle', [-13, 30, 5]],
  ntip: ['nozzle', [-7, 55, 3]],
  nwall: ['nozzle', [-10.5, 36, 0]],
  noring: ['noring', [-17.5, 0.7, 0]],
  base: ['frame', [-40, 0, 44]],
  seam: ['frame', [0, 0, 27]],
  collector: ['collector', [-33, 32, 16]],
  cfloor: ['collector', [-28, 10, 20]],
  drain: ['drain', [-76, -18, 20]],
  drainbad: ['drainbad', [-72, 34, 12]],
  res: ['res', [-95, -112, 64]],
  pump: ['pump', [95, -128, 57]],
  trap: ['trap', [83, -40, -30]],
  vent: ['trap', [75, -17, -30]],
  inlet: ['frame', [58, -5, 2]],
  j1: ['frame', [58, -5, 0]],
  j2: ['trap', [75, -26, -19]],
  j3: ['trap', [75, -60, -30]],
  j4: ['pump', [102, -114, 34]],
  zstage: ['zcar', [22, -70, -24]],
  zrail: ['frame', [18, -128, -32]],
  clamp: ['zcar', [0, -70, 11]],
  plate: ['plate', [52, 70, 40]],
  dest: ['dest', [52, 88, 40]],
  well: ['plate', [2.25, 64, 2.25]],
  water: ['frame', [0, 22, 9]],
  dome: ['frame', [0, 57.4, 5]],
  dometop: ['frame', [5.4, 58, 0]],
  domebot: ['frame', [5.4, 56, 0]],
  beam: ['frame', [2, 50, 0]],
  drop: ['drop', [0, 0, 0]],
  tubing: ['t2', [104, -78, 0]],
  sc1: ['sc1', [0, 8.4, 0]],
  sc2: ['sc2', [0, 8.4, 0]],
  sc3: ['sc3', [0, 8.4, 0]],
  sc4: ['sc4', [0, 8.4, 0]],
  register: ['frame', [-13.35, 3, 0]],
  bore: ['frame', [-9.6, 0, 3]],
  cabend: ['frame', [112, -115.4, 12]],
  gdial: ['gauge', [24, 43.5, 0]],
  rim: ['xdcr', [-6, 35, 0]],
  axtop: ['frame', [0, 80, 0]],
  axbot: ['frame', [0, -14, 0]],
};
const anchor = (n) => {
  const a = ANCH[n];
  return P[a[0]].g.localToWorld(new V3(...a[1]));
};
const proj = (v) => {
  const p = v.clone().project(cam);
  return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
};

// ---------- apply state to the scene
const M4 = new THREE.Matrix4();
function apply(S, t) {
  waterRev.setPts(waterProfile(S.level, S.level >= 56 ? S.dome : 0, S.flat));
  CUT.forEach((n) => P[n].revs.forEach((r) => r.set(S.cut)));
  for (const n in P) {
    const p = P[n],
      o = S[n + '.o'],
      k = 1 - S[n + '.in'];
    p.g.position.set(
      p.home.x + p.away.x * k + p.ex.x * S.explode + S[n + '.x'],
      p.home.y + p.away.y * k + p.ex.y * S.explode + S[n + '.y'],
      p.home.z + p.away.z * k + p.ex.z * S.explode + S[n + '.z'],
    );
    p.g.rotation.set(S[n + '.rx'], S[n + '.ry'], S[n + '.rz']);
    p.g.scale.setScalar(S[n + '.s']);
    const vis = o > 0.01;
    p.own.forEach((m) => (m.visible = vis && m.userData.v !== false));
    p.mats.forEach((m) => {
      const bo = m.userData.o;
      m.opacity = bo * o;
      const tr = bo < 1 || o < 0.995;
      if (m.transparent !== tr) {
        m.transparent = tr;
        m.needsUpdate = true;
      }
      if (bo >= 1) m.depthWrite = o > 0.6;
      if (m.emissive) {
        const h = S[n + '.hl'];
        m.emissive.setHex(h > 0 ? TEAL : 0);
        m.emissiveIntensity = h * 0.5;
      }
    });
  }
  P.rod.g.position.y += S.rodY;
  P.rod.g.rotation.z = S.tilt * DEG;
  P.zcar.g.position.y += S.rodY;
  P.xdcr.g.position.y += S.gap;
  P.xdcr.g.rotation.z = S.gap * 0.035;
  P.sc1.own.forEach((m) => (m.visible = m.visible && S.cut < 0.03));
  for (const n of ['sc2', 'sc4']) P[n].own.forEach((m) => (m.visible = m.visible && S.cut < 0.97));
  // water
  const wOn = S.level > 3.5 && S['water.o'] > 0.01;
  P.water.own.forEach((m) => (m.visible = m.visible && wOn));
  const fl = S.level >= 56 && S.dome > 0.2 ? S.pool : 0;
  for (const n of ['pool', 'film']) P[n].own.forEach((m) => (m.visible = m.visible && fl > 0.5));
  resWater.scale.y = Math.max(0.01, 58 * S.resLevel);
  resWater.position.y = -169 + 29 * S.resLevel;
  trapWater.scale.y = Math.max(0.01, 26 * S.trapLevel);
  trapWater.position.y = -56 + 13 * S.trapLevel;
  trapWater.visible = trapWater.visible && S.trapLevel > 0.02;
  // tubes
  for (const n in TUBES) {
    const T = TUBES[n],
      g = clamp(S[n + '.grow']),
      f = clamp(S[n + '.fill']) * g;
    T.outer.geometry.setDrawRange(0, Math.round(T.SEG * g) * T.RAD * 6);
    T.inner.geometry.setDrawRange(0, Math.round(T.SEG * f) * 8 * 6);
    T.inner.visible = T.inner.visible && f > 0.01;
    const on = S.flow > 0.05 && f > 0.98;
    T.dots.visible = T.dots.visible && on;
    if (on) {
      for (let i = 0; i < 6; i++) {
        const q = T.curve.getPointAt((((i / 6 + t * 0.28 * S.flow) % 1) + 1) % 1);
        T.dots.setMatrixAt(i, M4.makeTranslation(q.x, q.y, q.z));
      }
      T.dots.instanceMatrix.needsUpdate = true;
    }
  }
  if (S.t3push < 1) P.t3.g.position.x += (1 - S.t3push) * 7;
  // coax
  const ck = [S.rodY, S['rod.x'], S['rod.z'], S.coaxIn, S.coaxBench, S.coaxKink, S.explode]
    .map((v) => v.toFixed(3))
    .join();
  if (ck !== coaxKey) {
    coaxKey = ck;
    const oy = S.rodY + (1 - S.coaxIn) * -46,
      ox = S['rod.x'],
      oz = S['rod.z'];
    let pts = [
      [0, -92],
      [0, -99],
      [9, -106],
      [17, -98],
      [17, -66],
      [17, -58],
    ].map((p) => new V3(p[0] + ox, p[1] + oy, oz));
    if (S.coaxKink > 0.5)
      pts = [
        [0, -92],
        [0, -98],
        [3.5, -101.5],
        [7, -97],
        [15, -80],
        [17, -66],
        [17, -58],
      ].map((p) => new V3(p[0] + ox, p[1] + oy, oz));
    if (S.coaxBench > 0.5)
      pts.push(
        new V3(26 + ox, -52 + oy, 6),
        new V3(46, -66 + oy * 0.5, 14),
        new V3(64, -100, 20),
        new V3(78, -115.4, 22),
        new V3(112, -115.4, 12),
      );
    else {
      const F = pts[pts.length - 1],
        B = new V3(44, -58, -45);
      pts.push(
        new V3(lerp(F.x, B.x, 0.4), Math.min(F.y, B.y) - 16 - Math.abs(F.y - B.y) * 0.1, -14),
        new V3(42, Math.min(F.y, B.y) - 12, -36),
        B,
      );
    }
    coaxMesh.geometry.dispose();
    coaxMesh.geometry = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5),
      110,
      1.5,
      8,
      false,
    );
    plugHolder.position.set(ox, oy, oz);
    tailPlug.position.copy(pts[pts.length - 1]).x += 3;
  }
  tailPlug.visible = S['coax.o'] > 0.01 && S.coaxBench > 0.5 && S.coaxGrow > 0.97;
  coaxMesh.geometry.setDrawRange(0, Math.round(110 * clamp(S.coaxGrow)) * 8 * 6);
  plug.rotation.y = S['coax.ry'];
  P.coax.g.rotation.set(0, 0, 0);
  P.pig.own[0].geometry.setDrawRange(0, Math.round(40 * clamp(S.pig)) * 8 * 6);
  // beam, pings, drop, bubbles
  const bm = P.beam.own[0];
  bm.material.color.setHex(S.beamBad > 0.5 ? 0xff3324 : 0xffb21e).multiplyScalar(4);
  bm.scale.y = S.beamLen;
  bm.position.y = 38 + 13 * S.beamLen;
  const pp = S.pingAuto > 0.5 ? (t * 1.4) % 1 : S.ping,
    pr = P.pingr.own[0];
  pr.visible = S['beam.o'] > 0.05 && pp >= 0 && pp <= S.beamLen;
  if (pr.visible) {
    pr.position.y = 38 + 26 * pp;
    pr.scale.setScalar(5 * (1 - pp) + 0.35);
    pr.material.opacity = 0.9 * Math.sin(Math.PI * clamp(pp * 1.1));
  }
  const dm = P.drop.g;
  if (S.dropP >= 0) {
    dm.position.set(S.dropX + S.dropDx * S.dropP, 64 + 24.2 * S.dropP, 0);
  }
  P.drop.own[0].visible = S.dropP > 0 && S.dropP < 1 && S['drop.o'] > 0.01;
  const nb = Math.round(S.bub * 9);
  bubM.count = nb;
  bubM.visible = bubM.visible && nb > 0 && wOn;
  for (let i = 0; i < nb; i++) {
    const u = (t * (0.16 + 0.03 * (i % 3)) + i * 0.37) % 1,
      y = 4 + u * 50,
      ph = WC + Math.PI + ((i * 1.9) % 3.4) - 1.7,
      r = y < 40 ? 8.6 : lerp(8.2, 3.2, (y - 40) / 16),
      s = 0.8 + (0.5 * (i % 3)) / 2;
    M4.makeScale(s, s, s).setPosition(r * Math.sin(ph), y, r * Math.cos(ph));
    bubM.setMatrixAt(i, M4);
  }
  bubM.instanceMatrix.needsUpdate = true;
  // camera
  const az = (S.camAz + 1.1 * Math.sin(t * 0.31)) * DEG,
    el = (S.camEl + 0.45 * Math.sin(t * 0.23 + 1)) * DEG,
    d = S.camD * (1 + 0.008 * Math.sin(t * 0.19));
  cam.position.set(
    S.camX + d * Math.cos(el) * Math.sin(az),
    S.camY + d * Math.sin(el),
    S.camZ + d * Math.cos(el) * Math.cos(az),
  );
  cam.lookAt(S.camX, S.camY, S.camZ);
  ground.position.y = S['frame.o'] > 0.5 ? -176.2 : -119.2 + S['mat.y'];
  P.rotor.g.rotation.y = t * 4 * S.flow;
  scene.updateMatrixWorld(true);
  cam.updateMatrixWorld(true);
}

// ---------- timelines
const BUILT = {};
function build(id) {
  if (BUILT[id]) return BUILT[id];
  const info = CUES[id],
    D = info.dur,
    tr = [],
    hud = [],
    base = {};
  const c = (k, f = 0) => {
    if (k >= info.cues.length)
      return lerp(info.cues[info.cues.length - 1].t1, D, Math.min(1, (k - info.cues.length + 1) * f || f));
    const q = info.cues[k];
    return q.t0 + (q.t1 - q.t0) * f;
  };
  const A = {
    D,
    c,
    n: info.cues.length,
    end: (k) => info.cues[k].t1,
    set: (o) => Object.assign(base, o),
    tw: (t0, t1, key, to, lin) => tr.push([t0, t1, key, to, lin]),
    cam: (t0, t1, o) => {
      for (const k in o) tr.push([t0, t1, 'cam' + k, o[k]]);
    },
    mv: (t0, t1, name, o) => {
      for (const k in o) tr.push([t0, t1, name + '.' + k, o[k]]);
    },
    hud: (o) => hud.push(o),
  };
  DEFS[id](A);
  tr.sort((a, b) => a[0] - b[0]);
  return (BUILT[id] = { D, base, tr, hud });
}
function stateAt(sc, t) {
  const S = { ...DEF, ...sc.base };
  for (const [t0, t1, key, to, lin] of sc.tr) {
    if (t <= t0) continue;
    const p = t1 > t0 ? clamp((t - t0) / (t1 - t0)) : 1;
    S[key] = lerp(S[key], to, lin ? p : ease(p));
  }
  return S;
}

// ---------- HUD
const hudEl = document.getElementById('hud'),
  linesEl = document.getElementById('lines');
const fade = (t, a, b) => clamp((t - a) / 0.3) * clamp((b - t) / 0.3);
const fmt = (v, dp) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(dp);
function renderHUD(sc, t) {
  let h = '',
    ln = '';
  const kps = [],
    reads = [];
  for (const it of sc.hud) {
    const a = fade(t, it.t0 ?? -1, it.t1 ?? sc.D + 1);
    if (a <= 0) continue;
    const st = `opacity:${a.toFixed(3)}`;
    const eng = it.eng
        ? `<div class="eng" style="opacity:${clamp((t - (it.engAt ?? -9)) / 0.3).toFixed(3)}">${it.eng}</div>`
        : '',
      fcf = it.fcf
        ? `<div class="fcf"><span><svg viewBox="0 0 20 20" width="17" height="17"><circle cx="10" cy="10" r="5.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 1.5V18.5M1.5 10H18.5" stroke="currentColor" stroke-width="1.5"/></svg></span>${it.fcf.map((x) => `<span>${x}</span>`).join('')}<em>${it.fcfNote || ''}</em></div>`
        : '';
    if (it.k === 'chip') {
      const n = +(it.small.match(/STEP (\d+)/) || [])[1];
      h += `<div class="chip" style="${st}"><div class="sm">${it.small}</div><div class="tt">${it.title}</div>${n ? `<div class="tk">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div>`;
    } else if (it.k === 'kp')
      kps.push(
        `<div class="kp ${it.tone || ''}" style="${st}"><i>${it.tone === 'bad' ? '✕' : it.tone === 'warn' ? '!' : '✓'}</i><span>${it.text}</span></div>`,
      );
    else if (it.k === 'read') {
      const q = clamp((t - it.ta) / Math.max(0.01, it.tb - it.ta)),
        v = lerp(it.from, it.to, it.lin ? q : ease(q)),
        done = t >= it.tb && !it.nov,
        ok = v >= it.lo - 1e-9 && v <= it.hi + 1e-9;
      const pad = (it.hi - it.lo) * 0.5,
        x0 = it.lo - pad,
        x1 = it.hi + pad,
        X = (x) => (clamp((x - x0) / (x1 - x0)) * 100).toFixed(1);
      reads.push(
        `<div class="card" style="${st}"><div class="l">${it.label}</div><div class="v">${it.sign && v > 0 ? '+' : ''}${fmt(v, it.dp)}<small>${it.unit}</small></div>${it.nobar ? '' : `<div class="bar"><div class="z" style="left:${X(it.lo)}%;width:${(X(it.hi) - X(it.lo)).toFixed(1)}%"></div><div class="m" style="left:${X(v)}%"></div></div>`}<div class="lim"><span>${it.lim}</span>${done ? `<span class="${ok ? 'pass' : 'fail'}">${ok ? 'PASS' : 'FAIL'}</span>` : ''}</div>${eng}</div>`,
      );
    } else if (it.k === 'list') {
      reads.push(
        `<div class="card" style="${st}"><div class="l">${it.label}</div>${fcf}${it.rows.map((r) => `<div class="row" style="opacity:${clamp((t - r[2]) / 0.25)}"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}${it.foot ? `<div class="lim" style="opacity:${clamp((t - it.foot[1]) / 0.3)}"><span>${it.foot[0]}</span>${it.foot[2] === 0 ? '' : '<span class="pass">PASS</span>'}</div>` : ''}${eng}</div>`,
      );
    } else if (it.k === 'echo') {
      const p = clamp((t - it.ta) / (it.tb - it.ta));
      let d = '';
      for (let i = 0; i <= 140 * p; i++) {
        const x = i / 140,
          y =
            62 -
            (26 * Math.exp(-Math.pow((x - 0.22) / 0.018, 2)) +
              18 * Math.exp(-Math.pow((x - 0.34) / 0.018, 2)) +
              50 * Math.exp(-Math.pow((x - 0.7) / 0.022, 2))) *
              (0.9 + 0.1 * Math.sin(i * 1.7)) +
            2.2 * Math.sin(i * 2.3) * Math.sin(i * 0.71);
        d += (i ? 'L' : 'M') + (x * 270).toFixed(1) + ' ' + y.toFixed(1);
      }
      reads.push(
        `<div class="card" style="${st}"><div class="l">Survey echo, well A1</div><svg viewBox="0 0 270 78" style="width:100%;margin-top:6px"><path d="M0 62H270" stroke="#27343B"/><path d="${d}" fill="none" stroke="#DCAE32" stroke-width="2"/>${p > 0.3 ? '<text x="50" y="76" font-size="9" fill="#9AA7AE" font-family="JetBrains Mono">plate</text>' : ''}${p > 0.45 ? '<text x="82" y="76" font-size="9" fill="#9AA7AE" font-family="JetBrains Mono">well</text>' : ''}${p > 0.8 ? '<text x="166" y="76" font-size="9" fill="#3FBFB0" font-family="JetBrains Mono">liquid surface</text>' : ''}</svg><div class="eng" style="opacity:${clamp((p - 0.85) / 0.1).toFixed(3)}">25 mm water path · round trip ≈ 34 µs</div></div>`,
      );
    } else if (it.k === 'lbl' || it.k === 'badge') {
      const [ax, ay] = proj(anchor(it.a));
      if (it.k === 'badge') {
        h += `<div class="badge ${t >= it.on ? 'on' : ''}" style="${st};left:${ax + (it.dx || 0)}px;top:${ay + (it.dy || 0)}px">${it.n}</div>`;
        continue;
      }
      const lx = ax + it.dx,
        ly = ay + it.dy,
        col = it.tone === 'bad' ? '#d43a2c' : it.tone === 'gold' ? '#b07f00' : '#0d8576';
      ln += `<g opacity="${a.toFixed(3)}"><line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${col}" stroke-width="1.6"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4" fill="${col}"/></g>`;
      h += `<div class="lbl ${it.tone || ''}" style="${st};left:${lx.toFixed(1)}px;top:${ly.toFixed(1)}px;transform:translate(${it.dx < 0 ? '-100%' : '0'},-50%)">${it.it ? `<b class="it">${it.it}</b>` : ''}${it.text}${it.sub ? `<small>${it.sub}</small>` : ''}</div>`;
    } else if (it.k === 'big')
      h += `<div class="big" style="${st}"><div class="t">${it.title}</div><div class="s">${it.sub || ''}</div>${it.doc ? `<div class="d">${it.doc}</div>` : ''}</div>`;
    else if (it.k === 'tri')
      h += `<div class="tri" style="${st}">${it.items.map((x, i) => `<div style="opacity:${it.at ? clamp((t - it.at[i]) / 0.3) : 1}"><b>${i + 1}</b>${x}</div>`).join('')}</div>`;
    else if (it.k === 'rec')
      h += `<div class="rec" style="${st}"><h4>Build record</h4><div class="m">DH-000127 · WO-10482 · WI-2040-01 Rev C</div>${it.rows.map((r, i) => `<div class="row" style="opacity:${clamp((t - it.ta - i * it.dt) / 0.25)}"><span>${r[0]}</span><span>${r[1]}<b>✓</b></span></div>`).join('')}<div class="lim" style="margin-top:12px;opacity:${clamp((t - it.ta - it.rows.length * it.dt) / 0.3)}"><span>Lots · cal IDs · operator · signed</span><span class="pass">PASS</span></div></div>`;
    else if (it.k === 'stop')
      h += `<div class="stop" style="${st}"><div class="t">STOP</div><div class="s">Tag the unit. Call your lead.</div><div class="s" style="color:#9AA7AE;font-size:20px">Never pass a problem down the line.</div></div>`;
    else if (it.k === 'tq')
      reads.push(
        `<div class="card" style="${st}"><div class="l">${it.label}</div><div class="row hdr"><span>Screw</span><span>Pass 1</span><span>Pass 2</span></div>${it.rows.map((r) => `<div class="row tq"><span>${r[0]}</span><span style="opacity:${clamp((t - r[1]) / 0.2)}">${it.v1}</span><span style="opacity:${clamp((t - r[2]) / 0.2)}">${r[3]}</span></div>`).join('')}<div class="lim"><span>${it.lim}</span>${t >= it.done ? '<span class="pass">PASS</span>' : ''}</div>${eng}</div>`,
      );
    else if (it.k === 'dim') {
      const pa = proj(anchor(it.a)),
        pb = proj(anchor(it.b)),
        x = Math.max(pa[0], pb[0]) + it.off,
        ym = (pa[1] + pb[1]) / 2,
        col = '#8c6500';
      ln += `<g opacity="${a.toFixed(3)}" stroke="${col}" stroke-width="1.6" fill="none"><line x1="${pa[0]}" y1="${pa[1]}" x2="${x + 8}" y2="${pa[1]}"/><line x1="${pb[0]}" y1="${pb[1]}" x2="${x + 8}" y2="${pb[1]}"/><line x1="${x}" y1="${pa[1]}" x2="${x}" y2="${pb[1]}"/><path fill="${col}" d="M${x} ${pa[1]}l-4 8h8zM${x} ${pb[1]}l-4 -8h8z"/></g>`;
      h += `<div class="lbl gold" style="${st};left:${x + 14}px;top:${ym}px;transform:translate(0,-50%)">${it.text}</div>`;
    } else if (it.k === 'axis') {
      const pa = proj(anchor('axtop')),
        pb = proj(anchor('axbot'));
      ln += `<line opacity="${(a * 0.75).toFixed(3)}" x1="${pa[0]}" y1="${pa[1]}" x2="${pb[0]}" y2="${pb[1]}" stroke="#1d2b34" stroke-width="1.2" stroke-dasharray="16 5 3 5"/>`;
    } else if (it.k === 'note') h += `<div class="note" style="${st}">${it.text}</div>`;
  }
  if (kps.length) h += `<div class="kps">${kps.join('')}</div>`;
  if (reads.length) h += `<div class="reads">${reads.join('')}</div>`;
  hudEl.innerHTML = h;
  linesEl.innerHTML = ln;
}

// ---------- public API
window.frame = (id, t) => {
  const sc = build(id),
    S = stateAt(sc, t);
  apply(S, t);
  composer.render();
  renderHUD(sc, t);
  return true;
};
window.still = (name) => {
  const st = STILLS[name];
  const sc = { D: 1, base: { ...st.s }, tr: [], hud: st.hud || [] };
  const S = stateAt(sc, 0.5);
  apply(S, st.t ?? 2);
  composer.render();
  renderHUD(sc, 0.5);
  return true;
};
window.info = () => Object.fromEntries(Object.keys(DEFS).map((k) => [k, CUES[k]?.dur]));
// Show the model on its own when opening the renderer in the browser.
Promise.all(
  ['16px "Hanken Grotesk"', '16px "JetBrains Mono"', '600 16px "Cormorant Garamond"'].map((font) =>
    document.fonts.load(font),
  ),
).then(() => {
  window.still('hero_cut');
  window.READY = true;
});
