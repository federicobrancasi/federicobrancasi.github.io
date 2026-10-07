import * as THREE from 'three';
import { RING_RADIUS, STRAP_WIDTH, WIRE_RADIUS } from './dimensions';
import { roundedRect } from './geometry';

const SAMPLES = 48;
/** The strap texture tile is 5:1, so one tile covers five strap-widths of length. */
const TILE_LENGTH = STRAP_WIDTH * 5;
const CRIMP_WIDTH = STRAP_WIDTH + 0.05;
const CRIMP_HEIGHT = 0.14;
const CRIMP_DEPTH = 0.03;
const CRIMP_BEVEL = 0.008;
/** The crimp's lower edge overlaps the top of the swivel ring, as if the ring passes through it. */
const CRIMP_BOTTOM = RING_RADIUS * 0.55;
/** The strap starts inside the crimp, so its cut end never shows. */
const STRAP_START = CRIMP_BOTTOM + 0.03;
/** Length over which the strap leaves the crimp straight before following the rope. */
const LEAD_LENGTH = 0.26;

const lead = new THREE.Vector3();
const tangent = new THREE.Vector3();
const view = new THREE.Vector3();
const side = new THREE.Vector3();
const lastSide = new THREE.Vector3();
const normal = new THREE.Vector3();
const axisX = new THREE.Vector3();
const axisZ = new THREE.Vector3();
const basis = new THREE.Matrix4();

/** Metal pieces at the strap's end, posed by StrapRibbon.update: a crimp and the swivel ring. */
export function createStrapHardwareGeometries() {
  const shape = new THREE.Shape();
  roundedRect(shape, CRIMP_WIDTH, CRIMP_HEIGHT, 0.025);
  const crimp = new THREE.ExtrudeGeometry(shape, {
    depth: CRIMP_DEPTH,
    bevelEnabled: true,
    bevelThickness: CRIMP_BEVEL,
    bevelSize: CRIMP_BEVEL,
    bevelSegments: 3,
    curveSegments: 6,
  });
  crimp.translate(0, CRIMP_BOTTOM + CRIMP_HEIGHT / 2, -CRIMP_DEPTH / 2);
  const ring = new THREE.TorusGeometry(RING_RADIUS, WIRE_RADIUS, 12, 36);
  return { crimp, ring };
}

/**
 * A lanyard strap: a ribbon along a smooth curve through the rope bodies, turned to face the camera.
 * It keeps a constant width in world space, casts a shadow, keeps its print anchored at the clip end,
 * and starts inside the metal crimp so its cut end never shows.
 */
export class StrapRibbon {
  readonly geometry = new THREE.BufferGeometry();
  // Centripetal Catmull-Rom never forms cusps or loops, even when the rope bunches up.
  private readonly curve = new THREE.CatmullRomCurve3(Array.from({ length: 5 }, () => new THREE.Vector3()), false, 'centripetal');
  private readonly samples = Array.from({ length: SAMPLES + 1 }, () => new THREE.Vector3());
  private readonly position = new THREE.BufferAttribute(new Float32Array((SAMPLES + 1) * 6), 3);
  private readonly normal = new THREE.BufferAttribute(new Float32Array((SAMPLES + 1) * 6), 3);
  private readonly uv = new THREE.BufferAttribute(new Float32Array((SAMPLES + 1) * 4), 2);

  constructor() {
    const index: number[] = [];
    for (let i = 0; i < SAMPLES; i++) {
      const left = i * 2;
      index.push(left, left + 1, left + 2, left + 1, left + 3, left + 2);
    }
    this.geometry.setIndex(index);
    for (const attribute of [this.position, this.normal, this.uv]) {
      attribute.setUsage(THREE.DynamicDrawUsage);
    }
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('normal', this.normal);
    this.geometry.setAttribute('uv', this.uv);
  }

  /**
   * Rebuilds the strap from the swivel ring at `pivot` up through the rope to the anchor, and poses the
   * crimp hardware at its end. `eye` is the camera position.
   */
  update(
    pivot: THREE.Vector3,
    ropeLow: THREE.Vector3,
    ropeHigh: THREE.Vector3,
    anchor: THREE.Vector3,
    eye: THREE.Vector3,
    hardware: THREE.Object3D,
  ) {
    lead.subVectors(ropeLow, pivot);
    const reach = lead.length();
    if (reach < 1e-4) {
      lead.set(0, 1, 0);
    } else {
      lead.divideScalar(reach);
    }

    const points = this.curve.points;
    points[0].copy(pivot).addScaledVector(lead, STRAP_START);
    points[1].copy(pivot).addScaledVector(lead, Math.max(STRAP_START + 0.02, Math.min(STRAP_START + LEAD_LENGTH, reach * 0.6)));
    points[2].copy(ropeLow);
    points[3].copy(ropeHigh);
    points[4].copy(anchor);
    // Even arc-length spacing: no near-duplicate samples (which flip the ribbon) and an evenly spread print.
    this.curve.updateArcLengths();
    const length = this.curve.getLength();
    for (let i = 0; i <= SAMPLES; i++) {
      this.curve.getPointAt(i / SAMPLES, this.samples[i]);
    }

    const halfWidth = STRAP_WIDTH / 2;
    lastSide.set(1, 0, 0);
    for (let i = 0; i <= SAMPLES; i++) {
      const point = this.samples[i];
      tangent.subVectors(this.samples[Math.min(i + 1, SAMPLES)], this.samples[Math.max(i - 1, 0)]);
      if (tangent.lengthSq() < 1e-12) {
        tangent.copy(lead);
      } else {
        tangent.normalize();
      }
      view.subVectors(eye, point).normalize();
      side.crossVectors(tangent, view);
      if (side.lengthSq() < 1e-8) {
        side.copy(lastSide);
      } else {
        side.normalize();
        // Keep the ribbon from flipping over where it turns towards or away from the camera.
        if (i > 0 && side.dot(lastSide) < 0) {
          side.negate();
        }
      }
      lastSide.copy(side);
      normal.crossVectors(side, tangent).normalize();

      const left = i * 2;
      this.position.setXYZ(left, point.x - side.x * halfWidth, point.y - side.y * halfWidth, point.z - side.z * halfWidth);
      this.position.setXYZ(left + 1, point.x + side.x * halfWidth, point.y + side.y * halfWidth, point.z + side.z * halfWidth);
      this.normal.setXYZ(left, normal.x, normal.y, normal.z);
      this.normal.setXYZ(left + 1, normal.x, normal.y, normal.z);
      // Measured from the ring, so the print stays put at the clip end however the strap stretches.
      const u = -(STRAP_START + (length * i) / SAMPLES) / TILE_LENGTH;
      this.uv.setXY(left, u, 0);
      this.uv.setXY(left + 1, u, 1);
    }
    this.position.needsUpdate = true;
    this.normal.needsUpdate = true;
    this.uv.needsUpdate = true;

    // The crimp and ring follow the strap's end and face the camera like the strap does.
    view.subVectors(eye, pivot).normalize();
    axisX.crossVectors(lead, view);
    if (axisX.lengthSq() < 1e-8) {
      axisX.set(1, 0, 0);
    } else {
      axisX.normalize();
    }
    axisZ.crossVectors(axisX, lead);
    basis.makeBasis(axisX, lead, axisZ);
    hardware.position.copy(pivot);
    hardware.quaternion.setFromRotationMatrix(basis);
  }

  dispose() {
    this.geometry.dispose();
  }
}
