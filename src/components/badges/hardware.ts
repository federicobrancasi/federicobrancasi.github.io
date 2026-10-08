import * as THREE from 'three';
import {
  BUCKLE_LENGTH,
  BUCKLE_WIDTH,
  CLASP_LENGTH,
  D_RING_HEIGHT,
  D_RING_WIDTH,
  D_RING_WIRE,
  EYE_RADIUS,
  EYE_WIRE,
  FOLD_END,
  SPLIT_RING_RADIUS,
  SPLIT_RING_WIRE,
  STRAP_START,
  STRAP_WIDTH,
} from './dimensions';
import { roundedRect } from './geometry';

/** Height of the clasp's claw; its swivel barrel fills the rest of CLASP_LENGTH. */
const CLAW_HEIGHT = 0.4;
/** Height of the overlay that draws the folded-back end's sewn edge on the strap. */
const FOLD_BAND = 0.07;

/** Rounded solid from a flat outline, centered on z = 0. */
function extrude(shape: THREE.Shape, depth: number, bevel: number): THREE.ExtrudeGeometry {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

/**
 * Swivel lobster clasp on the badge, its broad side to the viewer: a teardrop claw with the gate's trigger,
 * and the swivel barrel up to the pivot. y = 0 is the inside of the claw, where the split ring hangs.
 */
export function createClaspGeometries() {
  const outline = new THREE.Shape();
  outline.moveTo(0.032, CLAW_HEIGHT);
  outline.bezierCurveTo(0.06, 0.33, 0.11, 0.26, 0.108, 0.15);
  outline.bezierCurveTo(0.106, 0.03, 0.06, -0.046, 0, -0.046);
  outline.bezierCurveTo(-0.065, -0.046, -0.118, 0.03, -0.116, 0.15);
  outline.bezierCurveTo(-0.114, 0.27, -0.06, 0.33, -0.032, CLAW_HEIGHT);
  outline.closePath();
  const opening = new THREE.Path();
  opening.absellipse(-0.004, 0.13, 0.062, 0.13, 0, Math.PI * 2, true);
  outline.holes.push(opening);
  const claw = extrude(outline, 0.036, 0.012);

  const tab = new THREE.Shape();
  roundedRect(tab, 0.07, 0.036, 0.016);
  const trigger = extrude(tab, 0.02, 0.008);
  trigger.rotateZ(-0.35);
  trigger.translate(0.118, 0.27, 0);

  const swivel = CLASP_LENGTH - CLAW_HEIGHT;
  const barrel = new THREE.CylinderGeometry(0.03, 0.036, swivel, 20);
  barrel.translate(0, CLAW_HEIGHT + swivel / 2, 0);
  return { claw, trigger, barrel };
}

/** One turn of a split ring, in the xy plane; two of them, side by side, make the ring. */
export function createSplitRingGeometry(): THREE.TorusGeometry {
  return new THREE.TorusGeometry(SPLIT_RING_RADIUS, SPLIT_RING_WIRE, 10, 48);
}

/**
 * The strap's end, posed at the pivot with y along the strap and z towards the viewer: the clasp's swivel
 * eye, the D-ring through it, the strap curling around the D-ring's bar, and an overlay that draws the sewn
 * edge of the strap's folded-back end (use with createFoldTexture).
 */
export function createStrapEndGeometries() {
  // Square to the D-ring, which passes through it, and turned a little so it reads as a loop.
  const eye = new THREE.TorusGeometry(EYE_RADIUS, EYE_WIRE, 10, 28);
  eye.rotateY(Math.PI / 2 - 0.5);
  eye.translate(0, EYE_RADIUS, 0);

  // A D lying on its flat side: the bar the strap is folded over on top, the curve through the eye below.
  const half = D_RING_WIDTH / 2;
  const bottom = 2 * EYE_RADIUS;
  const corner = 0.05;
  const outline = new THREE.Path();
  outline.moveTo(-half + corner, STRAP_START);
  outline.lineTo(half - corner, STRAP_START);
  outline.quadraticCurveTo(half, STRAP_START, half, STRAP_START - corner);
  outline.absellipse(0, STRAP_START - corner, half, D_RING_HEIGHT - corner, 0, Math.PI, true);
  outline.quadraticCurveTo(-half, STRAP_START, -half + corner, STRAP_START);
  const points = outline.getSpacedPoints(96).map((point) => new THREE.Vector3(point.x, point.y, 0));
  points.pop();
  const dRing = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true, 'centripetal'), 128, D_RING_WIRE, 10, true);

  // The strap from in front of the bar, around under it, to behind it. UVs continue the strap's (u = 0 at the bar).
  const radius = D_RING_WIRE + 0.007;
  const from = -0.45;
  const steps = 14;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (let step = 0; step <= steps; step++) {
    const angle = from + ((Math.PI - from) * step) / steps;
    const y = STRAP_START - radius * Math.sin(angle);
    const z = radius * Math.cos(angle);
    const u = (-radius * angle) / STRAP_WIDTH;
    positions.push(-STRAP_WIDTH / 2, y, z, STRAP_WIDTH / 2, y, z);
    normals.push(0, -Math.sin(angle), Math.cos(angle), 0, -Math.sin(angle), Math.cos(angle));
    uvs.push(u, 1, u, 0);
    if (step < steps) {
      const left = step * 2;
      index.push(left, left + 1, left + 2, left + 1, left + 3, left + 2);
    }
  }
  const curl = new THREE.BufferGeometry();
  curl.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  curl.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  curl.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  curl.setIndex(index);

  // Just in front of the strap, so it never fights with it for depth.
  const fold = new THREE.PlaneGeometry(STRAP_WIDTH, FOLD_BAND);
  fold.translate(0, FOLD_END - FOLD_BAND / 2, 0.006);
  return { eye, dRing, curl, fold };
}

/**
 * Side-release buckle, centered, with y along the strap and z towards the viewer. The strap runs through
 * its middle and shows through the slots where it is sewn around the buckle's bars; the housing's release
 * windows look into its dark inside.
 */
export function createBuckleGeometries() {
  const half = BUCKLE_LENGTH / 2;
  const housingHeight = 0.36;
  const housingCenter = 0.06;

  // The female part: the housing the tongue clicks into, with the release windows on its sides...
  const housingOutline = new THREE.Shape();
  roundedRect(housingOutline, BUCKLE_WIDTH, housingHeight, 0.06, housingCenter);
  for (const x of [-0.19, 0.19]) {
    const release = new THREE.Path();
    release.absarc(x, 0.02, 0.035, 0, Math.PI * 2, true);
    housingOutline.holes.push(release);
  }
  const housing = extrude(housingOutline, 0.07, 0.014);
  const inside = new THREE.PlaneGeometry(BUCKLE_WIDTH - 0.04, housingHeight - 0.04);
  inside.translate(0, housingCenter, 0.012);

  // ...with the bar the strap is sewn around above it...
  const topOutline = new THREE.Shape();
  roundedRect(topOutline, BUCKLE_WIDTH - 0.08, 0.17, 0.05, half - 0.085);
  const topSlot = new THREE.Path();
  roundedRect(topSlot, STRAP_WIDTH - 0.02, 0.06, 0.02, half - 0.09);
  topOutline.holes.push(topSlot);
  const top = extrude(topOutline, 0.04, 0.01);

  // ...and the male part below: the tongue's base with the other strap bar.
  const bottomOutline = new THREE.Shape();
  roundedRect(bottomOutline, BUCKLE_WIDTH - 0.06, 0.29, 0.07, -half + 0.145);
  const bottomSlot = new THREE.Path();
  roundedRect(bottomSlot, STRAP_WIDTH - 0.02, 0.06, 0.02, -half + 0.08);
  bottomOutline.holes.push(bottomSlot);
  const tongue = extrude(bottomOutline, 0.05, 0.01);

  return { housing, inside, top, tongue };
}
