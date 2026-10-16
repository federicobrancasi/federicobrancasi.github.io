import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Scope } from './scope';

/** An element's box in the layer's world: CSS pixels on the z = 0 plane, the origin in the middle of the window, y up. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
}

/** Adds values the scene alone doesn't show (shader uniforms, say) to what decides whether a frame is drawn. */
export type Watch = (out: number[]) => void;

export interface Layer {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly canvas: HTMLCanvasElement;
  box(element: Element): Box;
  /** The page point (clientX, clientY) on the z = 0 plane. */
  point(clientX: number, clientY: number): { x: number; y: number };
  /** Runs every frame, before the scene is drawn. */
  onFrame(frame: (dt: number) => void): void;
  /** Runs when the window resizes, once the camera fits it. */
  onResize(callback: () => void): void;
  watch(watch: Watch): void;
}

export interface LayerOptions {
  /** The camera's field of view, in degrees: asked again whenever the window resizes, as it can change with it. */
  fov: number | (() => number);
  zIndex?: number;
  /** How strongly the room's reflections light the scene. */
  environment?: number;
}

/**
 * A transparent WebGL canvas fixed over the page, where a world unit is a CSS pixel on the z = 0 plane, so 3D objects
 * can be placed on page elements. Clicks go through it to the page.
 *
 * A frame is only drawn when something in it changed: the camera, the window, an object's place, a material or a
 * texture, or a watched value. A page at rest draws nothing.
 */
export function createLayer(scope: Scope, { fov, zIndex = 2, environment = 0.55 }: LayerOptions): Layer {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', zIndex: String(zIndex), pointerEvents: 'none' });
  canvas.setAttribute('aria-hidden', 'true');
  scope.root.append(canvas);

  const scene = new THREE.Scene();
  // The loop updates the matrices itself, before it compares the frame with the last one drawn.
  scene.matrixWorldAutoUpdate = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const reflections = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = reflections.texture;
  scene.environmentIntensity = environment;
  const fovNow = typeof fov === 'function' ? fov : () => fov;
  const camera = new THREE.PerspectiveCamera(fovNow(), 1, 1, 10);

  const frames: ((dt: number) => void)[] = [];
  const resizes: (() => void)[] = [];
  const watches: Watch[] = [];

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = fovNow();
    const distance = innerHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    camera.position.set(0, 0, distance);
    camera.near = distance / 12;
    camera.far = distance * 3;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // Points are projected and rays cast between frames too, so the camera's matrices can't wait for the next one.
    camera.updateMatrixWorld();
    for (const callback of resizes) {
      callback();
    }
  };
  resize();
  addEventListener('resize', resize, { signal: scope.signal });

  // ------------------------------------------------ drawing only what changed

  const signMaterial = (material: THREE.Material, out: number[]) => {
    const m = material as THREE.MeshPhysicalMaterial;
    out.push(m.id, m.version, m.opacity, m.visible ? 1 : 0);
    if (m.color) {
      out.push(m.color.r, m.color.g, m.color.b);
    }
    if (m.emissive) {
      out.push(m.emissive.r, m.emissive.g, m.emissive.b, m.emissiveIntensity);
    }
    if (m.envMapIntensity !== undefined) {
      out.push(m.envMapIntensity);
    }
    for (const texture of [m.map, m.alphaMap]) {
      out.push(texture ? texture.id : -1, texture ? texture.version : -1);
    }
  };
  const sign = (out: number[]) => {
    out.length = 0;
    out.push(innerWidth, innerHeight, renderer.getPixelRatio(), scene.environmentIntensity);
    out.push(...camera.matrixWorld.elements, ...camera.projectionMatrix.elements);
    scene.traverseVisible((object) => {
      out.push(object.id, ...object.matrixWorld.elements);
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) {
        return;
      }
      if ((mesh as THREE.InstancedMesh).isInstancedMesh) {
        const instanced = mesh as THREE.InstancedMesh;
        out.push(instanced.count, instanced.instanceMatrix.version);
      }
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        signMaterial(material, out);
      }
    });
    for (const watch of watches) {
      watch(out);
    }
  };
  // Movement too small to see doesn't count (it adds up, though: the comparison is with the last frame drawn).
  const changed = (next: number[], drawn: number[]) => {
    if (next.length !== drawn.length) {
      return true;
    }
    for (let i = 0; i < next.length; i++) {
      if (Math.abs(next[i] - drawn[i]) > 1e-4) {
        return true;
      }
    }
    return false;
  };

  let drawn: number[] = [];
  let next: number[] = [];
  let last = performance.now();
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    for (const frame of frames) {
      frame(dt);
    }
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    sign(next);
    if (changed(next, drawn)) {
      renderer.render(scene, camera);
      [drawn, next] = [next, drawn];
    }
  });

  scope.defer(() => {
    renderer.setAnimationLoop(null);
    reflections.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  });

  return {
    renderer,
    scene,
    camera,
    canvas,
    box(element) {
      const r = element.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - innerWidth / 2,
        y: innerHeight / 2 - r.top - r.height / 2,
        w: r.width,
        h: r.height,
        visible: r.bottom > -200 && r.top < innerHeight + 200 && r.width > 0,
      };
    },
    point: (clientX, clientY) => ({ x: clientX - innerWidth / 2, y: innerHeight / 2 - clientY }),
    onFrame: (frame) => {
      frames.push(frame);
    },
    onResize: (callback) => {
      resizes.push(callback);
    },
    watch: (watch) => {
      watches.push(watch);
    },
  };
}

/**
 * Film grain over the page's background, under its content (which stays crisp): a tile of random greys that the
 * stylesheet's .grain moves about.
 */
export function addGrain(scope: Scope): HTMLElement {
  const size = 220;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  const data = g.createImageData(size, size);
  for (let i = 0; i < data.data.length; i += 4) {
    const v = Math.random() * 255;
    data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
    data.data[i + 3] = 255;
  }
  g.putImageData(data, 0, 0);
  const grain = document.createElement('div');
  grain.className = 'grain';
  grain.setAttribute('aria-hidden', 'true');
  grain.style.backgroundImage = `url(${canvas.toDataURL()})`;
  scope.root.prepend(grain);
  scope.defer(() => grain.remove());
  return grain;
}
