import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * A desktop display, keyboard and mouse, modelled in code (no model file).
 *
 * The screen itself is left black: the real HTML desktop is laid over it by
 * the hero, using the four screen corners this scene reports each frame.
 *
 * Progress 0 puts the camera square on the screen so it fills the viewport
 * exactly; progress 1 pulls back to show the whole setup.
 */

export type Corners = [number, number][]; // TL, TR, BR, BL in CSS pixels

export type DisplayHandle = {
  /** Render at this progress (0 to 1) and return the screen corners on the page. */
  render: (progress: number) => Corners;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

const FOV = 30;
const SCREEN_W = 1.0; // metres, the lit area
const SCREEN_Y = 0.5; // screen centre above the desk
const BEZEL = 0.016;
const FRAME = 0.012;
const BODY_D = 0.026;

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function slab(w: number, h: number, d: number, r: number, bevel = 0.004) {
  const geo = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
    depth: d,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, 0, -d / 2);
  return geo;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.55)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function mountDisplay(container: HTMLElement, width: number, height: number): DisplayHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.9;

  const key = new THREE.DirectionalLight(0xfff1de, 2.2);
  key.position.set(-1.6, 2.6, 2.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdbe8ff, 1.4);
  rim.position.set(1.8, 1.4, -1.8);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f96, 0.5));

  const aluminium = new THREE.MeshStandardMaterial({ color: 0xe9eaec, metalness: 0.85, roughness: 0.32 });
  const aluminiumDark = new THREE.MeshStandardMaterial({ color: 0xc9cbcf, metalness: 0.85, roughness: 0.4 });
  const glassBlack = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, metalness: 0.2, roughness: 0.18 });
  const keyCap = new THREE.MeshStandardMaterial({ color: 0x2e2f33, metalness: 0.1, roughness: 0.55 });
  const mouseTop = new THREE.MeshStandardMaterial({ color: 0x8e9196, metalness: 0.55, roughness: 0.25 });
  const shadowTex = shadowTexture();

  const root = new THREE.Group();
  scene.add(root);

  // ---- Display: rebuilt on resize so the screen matches the viewport shape.
  const display = new THREE.Group();
  root.add(display);
  let screenH = SCREEN_W / (width / height);
  let screenZ = 0;

  function buildDisplay() {
    display.children.slice().forEach((c) => {
      display.remove(c);
      (c as THREE.Mesh).geometry?.dispose();
    });
    const bw = SCREEN_W + 2 * (BEZEL + FRAME);
    const bh = screenH + 2 * (BEZEL + FRAME);
    const body = new THREE.Mesh(slab(bw, bh, BODY_D, 0.018), aluminium);
    display.add(body);
    const face = new THREE.Mesh(
      new THREE.ShapeGeometry(roundedRect(SCREEN_W + 2 * BEZEL, screenH + 2 * BEZEL, 0.008), 6),
      glassBlack,
    );
    screenZ = BODY_D / 2 + 0.0045;
    face.position.z = screenZ;
    display.add(face);
    display.position.y = SCREEN_Y;
  }
  buildDisplay();

  // ---- Stand: an arm behind the display and a flat foot on the desk.
  const stand = new THREE.Group();
  const armH = SCREEN_Y - 0.12;
  const arm = new THREE.Mesh(slab(0.2, armH, 0.012, 0.004, 0.002), aluminiumDark);
  arm.position.set(0, armH / 2 + 0.01, -0.07);
  arm.rotation.x = -0.08;
  stand.add(arm);
  const foot = new THREE.Mesh(slab(0.2, 0.2, 0.012, 0.012, 0.002), aluminium);
  foot.rotation.x = -Math.PI / 2;
  foot.position.set(0, 0.008, -0.02);
  stand.add(foot);
  root.add(stand);

  // ---- Keyboard
  const kb = new THREE.Group();
  const kbW = 0.6;
  const kbD = 0.165;
  const base = new THREE.Mesh(slab(kbW, kbD, 0.008, 0.01, 0.002), aluminium);
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.006;
  kb.add(base);
  const cols = 18;
  const rows = 6;
  const pad = 0.012;
  const kw = (kbW - pad * 2) / cols;
  const kd = (kbD - pad * 2) / rows;
  const keyGeo = new THREE.BoxGeometry(kw * 0.82, 0.005, kd * 0.66);
  const keys = new THREE.InstancedMesh(keyGeo, keyCap, cols * rows);
  const m = new THREE.Matrix4();
  let i = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Leave a small gap before the number pad, like a full-size keyboard.
      const gap = c >= 14 ? 0.008 : 0;
      const x = -kbW / 2 + pad + kw * (c + 0.5) + gap - 0.004;
      const z = -kbD / 2 + pad + kd * (r + 0.5);
      m.makeTranslation(x, 0.0125, z);
      keys.setMatrixAt(i++, m);
    }
  }
  kb.add(keys);
  kb.position.set(-0.06, 0, 0.42);
  root.add(kb);

  // ---- Mouse
  const mouse = new THREE.Group();
  const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 24), mouseTop);
  mouseBody.scale.set(0.075, 0.026, 0.13);
  mouseBody.position.y = 0.004;
  mouse.add(mouseBody);
  mouse.position.set(0.37, 0, 0.43);
  root.add(mouse);

  // ---- Contact shadows
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const addShadow = (w: number, d: number, x: number, z: number, o = 1) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shadowMat.clone());
    (s.material as THREE.MeshBasicMaterial).opacity = o;
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, 0.0005, z);
    root.add(s);
  };
  addShadow(0.36, 0.32, 0, -0.02, 0.8);
  addShadow(0.74, 0.26, -0.06, 0.42, 0.7);
  addShadow(0.15, 0.2, 0.37, 0.43, 0.8);

  // ---- Camera
  const camera = new THREE.PerspectiveCamera(FOV, width / height, 0.01, 50);
  let vw = width;
  let vh = height;
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  const from = new THREE.Vector3();
  const fromTarget = new THREE.Vector3();
  const to = new THREE.Vector3();
  const toTarget = new THREE.Vector3();

  function setShots() {
    // Start: square on, screen exactly fills the frame.
    const d0 = screenH / 2 / tan;
    from.set(0, SCREEN_Y, screenZ + d0);
    fromTarget.set(0, SCREEN_Y, screenZ);
    // End: pulled back and a little above, the keyboard in view. Scaled so
    // the display takes about the same share of the frame on any viewport.
    const d1 = d0 * 2.15;
    to.set(0, SCREEN_Y + 0.34, screenZ + d1);
    toTarget.set(0, SCREEN_Y - 0.17, 0.1);
  }
  setShots();

  const pos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const local: [number, number][] = [
    [-SCREEN_W / 2, 1],
    [SCREEN_W / 2, 1],
    [SCREEN_W / 2, -1],
    [-SCREEN_W / 2, -1],
  ];

  function render(progress: number): Corners {
    pos.lerpVectors(from, to, progress);
    tgt.lerpVectors(fromTarget, toTarget, progress);
    camera.position.copy(pos);
    camera.lookAt(tgt);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    return local.map(([x, ys]) => {
      corner.set(x, SCREEN_Y + (ys * screenH) / 2, screenZ).project(camera);
      return [((corner.x + 1) / 2) * vw, ((1 - corner.y) / 2) * vh] as [number, number];
    });
  }

  function resize(w: number, h: number) {
    vw = w;
    vh = h;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    screenH = SCREEN_W / (w / h);
    buildDisplay();
    setShots();
  }

  function dispose() {
    renderer.dispose();
    envRT.dispose();
    pmrem.dispose();
    shadowTex.dispose();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    renderer.domElement.remove();
  }

  return { render, resize, dispose };
}
