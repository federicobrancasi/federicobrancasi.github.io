import * as THREE from 'three';
import { FILMS, N, letterOf, type Film } from './films';
import type { Layer } from './layer';
import { CASE } from './printing';
import type { Scope } from './scope';
import { DEG, TAU, easeInOut, handheld, layout, lerp, mod, span, type Layout } from './util';

// The whole collection stands in one round tray, tilted towards you, its centre near a corner of the window: each case
// in a slot, its spine up. Turn the tray and the film at the gate rises out of its slot to face you.

/** A film every 3.2°: the whole collection, A to Z, all the way round. */
export const STEP = TAU / N;

/** How far a film's page has sent the tray away (0 to 1), from how far the page has opened. */
export function awayOf(progress: number): number {
  return easeInOut(span(progress, 0, 0.55));
}

/**
 * The tray's numbers, for one of the page's layouts. Sizes are in window heights and angles in degrees: the tray is tilted
 * back by `tilt`, its centre is at (hx, hy) in the window at the depth cz, its slots at the radius rc, and its cases h
 * tall. The case at the gate (af round the tray) stands at (gx, gy), fh of the window tall. Opening a film sends the
 * tray away by (ax, ay) windows.
 */
export interface TrayKnobs {
  fov: number;
  tilt: number;
  hx: number;
  hy: number;
  cz: number;
  rc: number;
  h: number;
  af: number;
  gx: number;
  gy: number;
  fh: number;
  lean?: number;
  arc?: number;
  turn?: number;
  grow?: number;
  inner?: number;
  outer?: number;
  ax?: number;
  ay?: number;
}

/**
 * The tray in the window as it is now, in the layer's world (CSS pixels from the window's centre, y up). U runs to the
 * right, V to the back and `normal` up out of the tray.
 */
export interface TrayGeometry {
  W: number;
  H: number;
  /** The page's layout the tray is laid out for. */
  layout: Layout;
  /** On a phone, either way up: its textures are made smaller. */
  small: boolean;
  /** The camera's distance from the z = 0 plane. */
  D: number;
  phi: number;
  U: THREE.Vector3;
  V: THREE.Vector3;
  normal: THREE.Vector3;
  centre: THREE.Vector3;
  h: number;
  Rc: number;
  scale: number;
  grow: number;
  roll: number;
  stand: number;
  rIn: number;
  rOut: number;
  gate: THREE.Vector3;
  hub: { x: number; y: number };
  focus: number;
  lean: number;
  arc: number;
  turn: number;
  away: THREE.Vector3;
}

export function trayGeometry(d: TrayKnobs, which: Layout, fov: number, roll: number): TrayGeometry {
  const W = innerWidth;
  const H = innerHeight;
  const small = handheld(which);
  const D = H / 2 / Math.tan((fov * DEG) / 2);
  const depth = (z: number) => D / (D - z);
  const phi = d.tilt * DEG;
  const cz = d.cz * H;
  const kc = depth(cz);
  const h = d.h * H;
  const Rc = d.rc * H;
  const scale = h / CASE.h;
  const grow = d.grow ?? 0;
  const kg = (d.fh * H) / (CASE.h * scale * (1 + grow));
  return {
    W,
    H,
    layout: which,
    small,
    D,
    phi,
    U: new THREE.Vector3(1, 0, 0),
    V: new THREE.Vector3(0, Math.sin(phi), -Math.cos(phi)),
    normal: new THREE.Vector3(0, Math.cos(phi), Math.sin(phi)),
    centre: new THREE.Vector3((d.hx * W - W / 2) / kc, (H / 2 - d.hy * H) / kc, cz),
    h,
    Rc,
    scale,
    grow,
    roll,
    stand: CASE.w * scale,
    rIn: Rc - (d.inner ?? 0.66) * h,
    rOut: Rc + (d.outer ?? 0.68) * h,
    gate: new THREE.Vector3((d.gx * W - W / 2) / kg, (H / 2 - d.gy * H) / kg, D * (1 - 1 / kg)),
    hub: { x: d.hx * W - W / 2, y: H / 2 - d.hy * H },
    focus: d.af * DEG,
    lean: d.lean ?? 0.32,
    arc: (d.arc ?? 0.35) * h,
    turn: d.turn ?? 0.25,
    away: new THREE.Vector3(((d.ax ?? 0.8) * W) / kc, ((d.ay ?? -0.8) * H) / kc, 0),
  };
}

/** The hub's centre in the window, in client pixels. */
export function hubClient(g: TrayGeometry): { x: number; y: number } {
  return { x: innerWidth / 2 + g.hub.x, y: innerHeight / 2 - g.hub.y };
}

/** Where the case at the gate stands in the window, in client pixels. */
export function gateClient(g: TrayGeometry): { x: number; y: number } {
  const k = g.D / (g.D - g.gate.z);
  return { x: g.W / 2 + g.gate.x * k, y: g.H / 2 - g.gate.y * k };
}

/**
 * Where the film's text sits above the gate (held upright, phone or tablet), moves the gate down until the case
 * standing there clears the bottom of `info`.
 */
export function keepGateClear(g: TrayGeometry, info: Element): void {
  if (g.layout !== 'phone' && g.layout !== 'upright') {
    return;
  }
  const k = g.D / (g.D - g.gate.z);
  const caseTop = g.H / 2 - (g.gate.y + (g.h * (1 + g.grow)) / 2) * k;
  const overlap = info.getBoundingClientRect().bottom + 18 - caseTop;
  if (overlap > 0) {
    g.gate.y -= overlap / k;
  }
}

// ---------------------------------------------------------------- placing a case

/** Where a case stands: CSS pixels from the window's centre (y up), its rotation (in the order ZYX), its size and light. */
export interface Pose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  light: number;
  visible: boolean;
}

export interface TrayContext {
  g: TrayGeometry;
  /** How far the tray has rolled away (0 to 1). */
  away: number;
  /** How far the pointer is on the case (0 to 1). */
  hover: number;
}

const rHat = new THREE.Vector3();
const tHat = new THREE.Vector3();
const xAxis = new THREE.Vector3();
const yAxis = new THREE.Vector3();
const up = new THREE.Vector3();
const slot = new THREE.Vector3();
const basis = new THREE.Matrix4();
const qCase = new THREE.Quaternion();
const qLean = new THREE.Quaternion();
const qGate = new THREE.Quaternion();
const euler = new THREE.Euler(0, 0, 0, 'ZYX');

/**
 * Places the case `o` films after the one at the gate. In its slot a case lies with its spine up, its top towards the
 * hub and its cover facing round the tray. The one at the gate rises out of its slot and turns to face you; the ones
 * either side lean away from the gap. Returns how far the case is at the gate (0 to 1).
 */
export function placeTray(o: number, { g, away, hover }: TrayContext, pose: Pose): number {
  const f = Math.exp(-3 * o * o);
  const a = g.focus - o * STEP - away * g.roll;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  rHat.copy(g.U).multiplyScalar(cos).addScaledVector(g.V, sin);
  tHat.copy(g.U).multiplyScalar(-sin).addScaledVector(g.V, cos);
  basis.makeBasis(xAxis.copy(g.normal).negate(), yAxis.copy(rHat).negate(), tHat);
  qCase.setFromRotationMatrix(basis);
  qLean.setFromAxisAngle(rHat, g.lean * Math.tanh(o / 1.1) * (1 - f));
  qCase.premultiply(qLean);
  qCase.slerp(qGate.setFromEuler(euler.set(0, g.turn, 0, 'ZYX')), f);
  euler.setFromQuaternion(qCase, 'ZYX');
  up.copy(g.normal).applyQuaternion(qLean);
  slot.copy(g.centre).addScaledVector(rHat, g.Rc).addScaledVector(up, g.stand / 2 + 0.5 + hover * 0.1 * g.h);
  const lift = g.arc * 4 * f * (1 - f);
  pose.x = lerp(slot.x, g.gate.x, f) + g.normal.x * lift + away * g.away.x;
  pose.y = lerp(slot.y, g.gate.y, f) + g.normal.y * lift + away * g.away.y;
  pose.z = lerp(slot.z, g.gate.z, f) + g.normal.z * lift + away * g.away.z;
  pose.rx = euler.x;
  pose.ry = euler.y;
  pose.rz = euler.z;
  pose.scale = g.scale * (1 + g.grow * f);
  pose.light = 0.8 + 0.2 * Math.max(f, hover);
  // Only the cases in the window are drawn.
  const k = g.D / (g.D - pose.z);
  const x = g.W / 2 + pose.x * k;
  const y = g.H / 2 - pose.y * k;
  const margin = g.h * k * 0.7;
  if (x < -margin || x > g.W + margin || y < -margin || y > g.H + margin) {
    pose.visible = false;
  }
  return f;
}

const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const plane = new THREE.Plane();
const hit = new THREE.Vector3();
const onTray = new THREE.Vector3();

/** The angle round the tray of a point in the window: a drag turns the tray as you'd turn a real one, in perspective. */
export function trayAngle(g: TrayGeometry, camera: THREE.Camera, x: number, y: number): number {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  plane.setFromNormalAndCoplanarPoint(g.normal, onTray.copy(g.centre).addScaledVector(g.normal, g.stand / 2));
  if (ray.ray.intersectPlane(plane, hit)) {
    hit.sub(g.centre);
    return Math.atan2(hit.dot(g.V), hit.dot(g.U));
  }
  const c = hubClient(g);
  return Math.atan2(c.y - y, x - c.x);
}

// ---------------------------------------------------------------- painting the tray

type Draw = (c: CanvasRenderingContext2D, width: number, height: number) => void;

/** A canvas painted as a texture, which can be painted again (as the page now looks) with repaint(). */
export class Painting extends THREE.CanvasTexture {
  private readonly canvas: HTMLCanvasElement;
  private readonly draw: Draw;

  constructor(width: number, height: number, draw: Draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    super(canvas);
    this.canvas = canvas;
    this.draw = draw;
    this.colorSpace = THREE.SRGBColorSpace;
    this.repaint();
  }

  repaint(): void {
    const c = this.canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.draw(c, this.canvas.width, this.canvas.height);
    this.needsUpdate = true;
  }
}

/** A flat ring in the tray's plane at height y, its texture's u running round it and v from its outer edge to its inner. */
export function ringGeometry(r1: number, r2: number, segments: number, y = 0): THREE.BufferGeometry {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const b = (i / segments) * TAU;
    const cos = Math.cos(b);
    const sin = -Math.sin(b);
    position.push(r1 * cos, y, r1 * sin, r2 * cos, y, r2 * sin);
    normal.push(0, 1, 0, 0, 1, 0);
    uv.push(i / segments, 1, i / segments, 0);
    if (i < segments) {
      index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

/** A slot of the tray: its film, its number round the tray, its angle, and whether its film starts a letter. */
export interface TraySlot {
  film: Film;
  k: number;
  b: number;
  letter: string;
  first: boolean;
}

export interface TrayRing {
  width: number;
  height: number;
  /** An angle round the tray on the canvas. */
  x(b: number): number;
  /** A radius on the canvas. */
  y(r: number): number;
  /** Draws in the tray's own units at (b, r), upright as read when that slot is at the gate (and either side of the seam). */
  glyph(b: number, r: number, draw: () => void): void;
  slots: readonly TraySlot[];
}

/**
 * The top of the tray from rIn to rOut, unrolled onto a canvas `width` wide: its inner edge along the top, its outer
 * edge along the foot, round the tray to the right.
 */
export function trayTexture(g: TrayGeometry, width: number, draw: (c: CanvasRenderingContext2D, ring: TrayRing) => void): Painting {
  const { rIn, rOut } = g;
  const height = Math.max(64, Math.round((width * (rOut - rIn)) / (TAU * g.Rc)));
  const x = (b: number) => (mod(b, TAU) / TAU) * width;
  const y = (r: number) => ((r - rIn) / (rOut - rIn)) * height;
  let previous: string | null = null;
  const slots = FILMS.map((film, k) => {
    const letter = letterOf(film.title);
    const first = letter !== previous;
    previous = letter;
    return { film, k, b: g.focus - k * STEP, letter, first };
  });
  return new Painting(width, height, (c) => {
    const glyph = (b: number, r: number, fn: () => void) => {
      for (const shift of [-width, 0, width]) {
        c.save();
        c.translate(x(b) + shift, y(r));
        c.scale(width / (TAU * r), height / (rOut - rIn));
        c.rotate(Math.PI / 2 + g.focus);
        fn();
        c.restore();
      }
    };
    draw(c, { width, height, x, y, glyph, slots });
  });
}

/** A disc's texture, size × size, drawn round its centre (the canvas is translated there): draw(c, R). */
export function discTexture(size: number, draw: (c: CanvasRenderingContext2D, R: number) => void): Painting {
  return new Painting(size, size, (c) => {
    c.translate(size / 2, size / 2);
    draw(c, size / 2);
  });
}

/**
 * Text set round a circle of radius r, tops outward, read clockwise from `from`, repeated as many times as fit with its
 * letters spaced out by `spacing`, then spread to close up.
 */
export function ringText(c: CanvasRenderingContext2D, text: string, r: number, { font, color, from = -Math.PI / 2, spacing = 1.5 }: { font: string; color: string; from?: number; spacing?: number }): void {
  const letters = [...text];
  c.save();
  c.font = font;
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const widths = letters.map((letter) => c.measureText(letter).width);
  const length = widths.reduce((a, b) => a + b, 0);
  const times = Math.max(1, Math.floor((TAU * r) / (length * spacing)));
  const spread = (TAU * r) / (times * length);
  let theta = from;
  for (let t = 0; t < times; t++) {
    letters.forEach((letter, i) => {
      const half = (widths[i] * spread) / r / 2;
      theta += half;
      c.save();
      c.rotate(theta);
      c.translate(r, 0);
      c.rotate(Math.PI / 2);
      c.fillText(letter, 0, 0);
      c.restore();
      theta += half;
    });
  }
  c.restore();
}

/** Fine turned rings from r1 to r2, every `step`, alpha(r) strong in the colour `rgb` ("r,g,b"). */
export function grooves(c: CanvasRenderingContext2D, r1: number, r2: number, step: number, rgb: string, alpha: (r: number) => number): void {
  c.save();
  c.lineWidth = Math.max(1, step * 0.35);
  for (let r = r1; r < r2; r += step) {
    c.strokeStyle = `rgba(${rgb},${alpha(r).toFixed(3)})`;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- building the tray

interface Disposable {
  dispose(): void;
}

/** What a tray's build(kit) has to hand: the geometry, the tray's two groups, and ways to make its parts. */
export interface TrayKit {
  g: TrayGeometry;
  /** The tray, in its own frame: x along U, y up out of it, z towards you. */
  tray: THREE.Group;
  /** Inside the tray, turning with the collection: a slot at angle β round it is at (ρ cos β, 0, −ρ sin β). */
  spinner: THREE.Group;
  small: boolean;
  /** Thrown away when the tray is built again. */
  keep<T extends Disposable>(thing: T): T;
  /** The room's reflections on a part, at a strength of its own. */
  env(intensity: number): { envMap: THREE.Texture | null; envMapIntensity: number };
  /** The widest texture a ring should have here. */
  wide(desk?: number, hand?: number): number;
  /** Sharpens a texture seen at a slant. */
  print<T extends THREE.Texture>(texture: T): T;
  standard(parameters: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial;
  physical(parameters: THREE.MeshPhysicalMaterialParameters): THREE.MeshPhysicalMaterial;
  mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, y?: number): THREE.Mesh;
  /** One part between every two slots (or at every slot, with offset 0), at radius r. */
  around(geometry: THREE.BufferGeometry, material: THREE.Material, r: number, y?: number): THREE.InstancedMesh;
  /** The tab at the gate, outside the turning tray, pointing in at the slot whose film is up. */
  tab(color: THREE.ColorRepresentation, options?: { length?: number; half?: number; y?: number }): THREE.MeshBasicMaterial;
}

export interface TrayOptions {
  /** The tray's numbers for a layout of the page. */
  knobs(which: Layout): TrayKnobs;
  /** How far the tray turns as it rolls away. */
  roll?: number;
  /** How far the camera sees, in its distances from the page: the far side of a big tray is further than the layer expects. */
  far?: number;
  build(kit: TrayKit): void;
}

export interface Tray {
  readonly group: THREE.Group;
  readonly spinner: THREE.Group;
  /** The tray's geometry for the window as it is now. */
  measure(): TrayGeometry;
  /** Builds the tray when the window has changed, and turns it to `position` films, `away` rolled away. */
  update(g: TrayGeometry, position: number, away: number): void;
}

export function createTray(scope: Scope, layer: Layer, { knobs, roll = 0.5, far = 8, build }: TrayOptions): Tray {
  const { renderer, scene, camera } = layer;
  const group = new THREE.Group();
  const spinner = new THREE.Group();
  group.add(spinner);
  scene.add(group);
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const largest = renderer.capabilities.maxTextureSize;

  const made: Disposable[] = [];
  const clear = () => {
    for (const thing of made.splice(0)) {
      thing.dispose();
    }
    spinner.clear();
    group.clear();
    group.add(spinner);
  };
  scope.defer(() => {
    clear();
    scene.remove(group);
  });

  const reach = () => {
    camera.far = camera.position.z * far;
    camera.updateProjectionMatrix();
  };
  reach();
  layer.onResize(reach);

  const kitFor = (g: TrayGeometry): TrayKit => {
    const keep = <T extends Disposable>(thing: T): T => {
      made.push(thing);
      return thing;
    };
    const mesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, y = 0) => {
      const object = new THREE.Mesh(keep(geometry), material);
      object.position.y = y;
      object.raycast = () => undefined;
      parent.add(object);
      return object;
    };
    return {
      g,
      tray: group,
      spinner,
      small: g.small,
      keep,
      env: (intensity) => ({ envMap: scene.environment, envMapIntensity: intensity }),
      wide: (deskWidth = 8192, handWidth = 4096) => Math.min(g.small ? handWidth : deskWidth, largest),
      print(texture) {
        texture.anisotropy = anisotropy;
        return texture;
      },
      standard: (parameters) => keep(new THREE.MeshStandardMaterial(parameters)),
      physical: (parameters) => keep(new THREE.MeshPhysicalMaterial(parameters)),
      mesh,
      around(geometry, material, r, y = 0) {
        const instances = keep(new THREE.InstancedMesh(keep(geometry), material, N));
        const part = new THREE.Object3D();
        for (let k = 0; k < N; k++) {
          const b = g.focus - (k + 0.5) * STEP;
          part.position.set(r * Math.cos(b), y, -r * Math.sin(b));
          part.rotation.set(0, b + Math.PI / 2, 0);
          part.updateMatrix();
          instances.setMatrixAt(k, part.matrix);
        }
        instances.raycast = () => undefined;
        spinner.add(instances);
        return instances;
      },
      tab(color, { length = 0.12 * g.h, half = 0.06 * g.h, y = 0.5 } = {}) {
        const r = g.rOut;
        const out = new THREE.Vector3(Math.cos(g.focus), 0, -Math.sin(g.focus));
        const side = new THREE.Vector3(-Math.sin(g.focus), 0, -Math.cos(g.focus));
        const corner = (radius: number, s: number) => out.clone().multiplyScalar(radius).addScaledVector(side, s);
        const shape = new THREE.BufferGeometry().setFromPoints([corner(r - 0.01 * g.h, 0), corner(r + length, half), corner(r + length, -half)]);
        shape.computeVertexNormals();
        const material = keep(new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
        mesh(group, shape, material, y);
        return material;
      },
    };
  };

  let built = '';
  return {
    group,
    spinner,
    // Measured as the layer fits its camera to the window (see createLayer's fov), for the same layout.
    measure: () => {
      const which = layout();
      return trayGeometry(knobs(which), which, camera.fov, roll);
    },
    update(g, position, away) {
      const key = `${g.W}|${g.H}|${g.layout}`;
      if (key !== built) {
        built = key;
        clear();
        spinner.rotation.set(0, 0, 0);
        group.rotation.set(g.phi, 0, 0);
        build(kitFor(g));
      }
      group.position.copy(g.centre).addScaledVector(g.away, away);
      spinner.rotation.y = position * STEP - away * g.roll;
    },
  };
}
