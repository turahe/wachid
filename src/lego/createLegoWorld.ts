import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrickBatch, createInstancedBricks } from './brickBatch';
import { buildWorld } from './buildWorld';
import { SECTION_IDS, UNIT, districtOriginZ } from './constants';

gsap.registerPlugin(ScrollTrigger);

export interface LegoWorldHandle {
  dispose: () => void;
}

interface CameraKey {
  pos: THREE.Vector3;
  look: THREE.Vector3;
}

function readTheme(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function districtKeys(): CameraKey[] {
  return SECTION_IDS.map((_, index) => {
    const z = districtOriginZ(index) * UNIT;
    const drift = index % 2 === 0 ? 0.6 : -0.4;
    return {
      pos: new THREE.Vector3(8.4 + drift, 6.2, z + 6.4),
      look: new THREE.Vector3(4.8, 0.55, z),
    };
  });
}

/** Map camera travel to the existing chapter offsets so nav jumps stay in sync. */
function readSectionProgress(): number {
  const last = SECTION_IDS.length - 1;
  const y = window.scrollY + window.innerHeight * 0.32;
  const tops = SECTION_IDS.map((id) => document.getElementById(id)?.offsetTop ?? 0);
  if (y <= tops[0]) return 0;
  for (let i = 0; i < last; i++) {
    const start = tops[i];
    const end = tops[i + 1];
    if (y < end) {
      const f = (y - start) / Math.max(end - start, 1);
      return (i + THREE.MathUtils.clamp(f, 0, 1)) / last;
    }
  }
  return 1;
}

function lerpKeys(keys: CameraKey[], t: number, pos: THREE.Vector3, look: THREE.Vector3): void {
  const max = keys.length - 1;
  const scaled = THREE.MathUtils.clamp(t, 0, 1) * max;
  const i = Math.min(Math.floor(scaled), max - 1);
  const f = scaled - i;
  const ease = f * f * (3 - 2 * f);
  pos.lerpVectors(keys[i].pos, keys[i + 1].pos, ease);
  look.lerpVectors(keys[i].look, keys[i + 1].look, ease);
}

function applyTheme(
  theme: 'light' | 'dark',
  scene: THREE.Scene,
  hemi: THREE.HemisphereLight,
  sun: THREE.DirectionalLight,
  fill: THREE.DirectionalLight,
): void {
  if (theme === 'light') {
    scene.background = new THREE.Color(0xd7e4c8);
    scene.fog = new THREE.Fog(0xd7e4c8, 36, 110);
    hemi.color.setHex(0xf4f7ff);
    hemi.groundColor.setHex(0x8aa06a);
    hemi.intensity = 0.95;
    sun.color.setHex(0xfff4dd);
    sun.intensity = 1.35;
    fill.intensity = 0.35;
  } else {
    scene.background = new THREE.Color(0x071018);
    scene.fog = new THREE.Fog(0x071018, 32, 100);
    hemi.color.setHex(0x8fb4d4);
    hemi.groundColor.setHex(0x1a2418);
    hemi.intensity = 0.55;
    sun.color.setHex(0xffe2b8);
    sun.intensity = 1.15;
    fill.intensity = 0.28;
  }
}

export function createLegoWorld(mount: HTMLElement): LegoWorldHandle {
  const mobile = window.innerWidth < 768;
  const tablet = window.innerWidth < 1100;
  const shadows = !mobile && !tablet;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 260);
  const renderer = new THREE.WebGLRenderer({
    antialias: !mobile,
    alpha: false,
    powerPreference: mobile ? 'low-power' : 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  mount.appendChild(renderer.domElement);

  const hemi = new THREE.HemisphereLight(0x8fb4d4, 0x1a2418, 0.55);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe2b8, 1.15);
  sun.position.set(18, 28, 12);
  sun.castShadow = shadows;
  if (shadows) {
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 80;
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 24;
    sun.shadow.camera.bottom = -24;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.03;
  }
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0x7ec8e8, 0.28);
  fill.position.set(-16, 10, -8);
  scene.add(fill);

  const groundGeo = new THREE.PlaneGeometry(140, 420);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x2c5a30,
    roughness: 0.92,
    metalness: 0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(4, -0.14, -150);
  ground.receiveShadow = shadows;
  scene.add(ground);

  const batch = new BrickBatch();
  buildWorld(batch, { mobile });
  const bricks = createInstancedBricks(batch, { shadows, studs: !mobile });
  scene.add(bricks.group);

  const keys = districtKeys();
  const camPos = keys[0].pos.clone();
  const camLook = keys[0].look.clone();
  const lookTarget = camLook.clone();
  camera.position.copy(camPos);
  camera.lookAt(lookTarget);

  const scroll = { progress: 0 };
  const trigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    scrub: 0.65,
    onUpdate: () => {
      scroll.progress = readSectionProgress();
    },
  });
  scroll.progress = readSectionProgress();

  applyTheme(readTheme(), scene, hemi, sun, fill);

  const themeObserver = new MutationObserver(() => {
    applyTheme(readTheme(), scene, hemi, sun, fill);
    groundMat.color.setHex(readTheme() === 'light' ? 0x4f8a45 : 0x2c5a30);
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  const resize = () => {
    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  window.addEventListener('resize', resize);

  let frame = 0;
  let disposed = false;
  const tick = () => {
    if (disposed) return;
    frame = requestAnimationFrame(tick);
    scroll.progress = readSectionProgress();
    lerpKeys(keys, scroll.progress, camPos, camLook);
    camera.position.lerp(camPos, 0.12);
    lookTarget.lerp(camLook, 0.12);
    camera.lookAt(lookTarget);

    sun.position.set(camera.position.x + 14, 26, camera.position.z + 10);
    sun.target.position.copy(camLook);
    sun.target.updateMatrixWorld();

    renderer.render(scene, camera);
  };
  tick();

  ScrollTrigger.refresh();

  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      trigger.kill();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      bricks.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    },
  };
}
