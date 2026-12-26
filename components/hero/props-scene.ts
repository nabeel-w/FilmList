import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const clay = (color: string) => new MeshStandardMaterial({ color, roughness: 0.75 });

function stripes(colors: readonly [string, string], count: number, slant = 0): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const width = canvas.width / count;
  for (let index = -2; index < count + 2; index++) {
    context.fillStyle = colors[Math.abs(index) % 2 === 0 ? 0 : 1];
    context.beginPath();
    context.moveTo(index * width + slant, 0);
    context.lineTo((index + 1) * width + slant + 1, 0);
    context.lineTo((index + 1) * width + 1, canvas.height);
    context.lineTo(index * width, canvas.height);
    context.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function add(
  group: Group,
  geometry: BufferGeometry,
  material: Material,
  at: [number, number, number],
) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  group.add(mesh);
  return mesh;
}

function createPopcorn(): Group {
  const group = new Group();
  const side = new MeshStandardMaterial({
    map: stripes(["#e53935", "#fff8ee"], 14),
    roughness: 0.8,
  });
  add(group, new CylinderGeometry(0.72, 0.52, 1.25, 40, 1), side, [0, -0.3, 0]);
  add(group, new TorusGeometry(0.72, 0.05, 12, 40), clay("#fff8ee"), [0, 0.32, 0]).rotation.x =
    Math.PI / 2;

  const kernel = new IcosahedronGeometry(0.2, 2);
  const colors = [clay("#fff3cf"), clay("#ffe9a8"), clay("#fffaf0")];
  for (let index = 0; index < 34; index++) {
    // A golden-angle spiral spreads the kernels evenly over a dome.
    const spread = Math.sqrt(index / 34);
    const angle = index * 2.4;
    const mesh = add(group, kernel, colors[index % colors.length]!, [
      Math.cos(angle) * spread * 0.62,
      0.36 + (1 - spread * spread) * 0.42,
      Math.sin(angle) * spread * 0.62,
    ]);
    mesh.scale.set(1, 0.82 + (index % 3) * 0.12, 1.1);
    mesh.rotation.set(index, index * 0.7, 0);
  }
  return group;
}

function createClapperboard(): Group {
  const group = new Group();
  const black = clay("#1d1b1a");
  add(group, new RoundedBoxGeometry(1.7, 1.15, 0.16, 4, 0.07), black, [0, -0.2, 0]);
  for (const [y, width] of [
    [0.02, 1.3],
    [-0.25, 1.3],
    [-0.5, 0.8],
  ] as const) {
    add(group, new BoxGeometry(width, 0.05, 0.02), clay("#f6efe6"), [(width - 1.3) / 2, y, 0.085]);
  }
  const bar = new MeshStandardMaterial({
    map: stripes(["#1d1b1a", "#fff8ee"], 8, 50),
    roughness: 0.75,
  });
  const barGeometry = new RoundedBoxGeometry(1.7, 0.24, 0.17, 4, 0.05);
  add(group, barGeometry, bar, [0, 0.5, 0]);
  const top = new Group();
  top.position.set(-0.8, 0.66, 0);
  top.rotation.z = 0.36;
  add(top, barGeometry, bar, [0.8, 0.1, 0]);
  group.add(top);
  return group;
}

function createReel(): Group {
  const group = new Group();
  const orange = clay("#ff5722");
  const dark = clay("#7a2408");
  for (const z of [-0.16, 0.16]) {
    add(group, new CylinderGeometry(0.95, 0.95, 0.1, 48), orange, [0, 0, z]).rotation.x =
      Math.PI / 2;
    for (let hole = 0; hole < 5; hole++) {
      const angle = (hole / 5) * Math.PI * 2 + Math.PI / 2;
      add(group, new CylinderGeometry(0.21, 0.21, 0.105, 28), dark, [
        Math.cos(angle) * 0.57,
        Math.sin(angle) * 0.57,
        z,
      ]).rotation.x = Math.PI / 2;
    }
  }
  add(group, new CylinderGeometry(0.78, 0.78, 0.26, 48), clay("#2b2725"), [0, 0, 0]).rotation.x =
    Math.PI / 2;
  add(group, new CylinderGeometry(0.15, 0.15, 0.46, 28), clay("#fff8ee"), [0, 0, 0]).rotation.x =
    Math.PI / 2;
  return group;
}

/** Toy-like props that float around the characters. Returns a function that frees everything. */
export function startPropsScene(canvas: HTMLCanvasElement): () => void {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.z = 11;

  const key = new DirectionalLight("#fff1dc", 2.6);
  key.position.set(3, 5, 6);
  scene.add(new AmbientLight("#ffffff", 0.7), new HemisphereLight("#ffffff", "#ffd9c7", 1.3), key);

  // Positions are fractions of the visible area: beside the friends when there is room,
  // otherwise above the shorter ones.
  const props = [
    { object: createPopcorn(), wide: [-0.86, 0.15], narrow: [-0.8, 0.76], turn: 0.5, phase: 0 },
    { object: createReel(), wide: [0.87, 0.3], narrow: [0.8, 0.74], turn: -0.5, phase: 2 },
    { object: createClapperboard(), wide: [0, 0.6], narrow: [0, 0.68], turn: 0.3, phase: 4 },
  ] as const;
  for (const { object } of props) scene.add(object);

  const pointer = { x: 0, y: 0 };
  const extent = new Vector3();

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === 0 || height === 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    extent.y = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    extent.x = extent.y * camera.aspect;
    const scale = Math.min(0.8, Math.max(0.42, extent.x / 8));
    for (const { object } of props) object.scale.setScalar(scale);
  }

  function render(time: number) {
    const seconds = time / 1000;
    for (const { object, wide, narrow, turn, phase } of props) {
      const [x, y] = camera.aspect > 2 ? wide : narrow;
      object.position.set(
        x * extent.x + pointer.x * 0.25,
        y * extent.y + Math.sin(seconds * 0.9 + phase) * 0.12 - pointer.y * 0.18,
        0,
      );
      object.rotation.set(
        0.18 + Math.sin(seconds * 0.6 + phase) * 0.1 + pointer.y * 0.25,
        turn + Math.sin(seconds * 0.5 + phase) * 0.35 + pointer.x * 0.5,
        Math.sin(seconds * 0.7 + phase) * 0.08,
      );
    }
    renderer.render(scene, camera);
  }

  function onPointerMove(event: PointerEvent) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  }

  // Draws only while the hero can be seen.
  let visible = false;
  const update = () => renderer.setAnimationLoop(visible && !document.hidden ? render : null);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    update();
  });
  const size = new ResizeObserver(resize);

  resize();
  size.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  return () => {
    renderer.setAnimationLoop(null);
    size.disconnect();
    visibility.disconnect();
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("pointermove", onPointerMove);
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      node.geometry.dispose();
      const material = node.material as MeshStandardMaterial;
      material.map?.dispose();
      material.dispose();
    });
    renderer.dispose();
  };
}
