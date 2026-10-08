import * as THREE from 'three';
import { BUCKLE_CENTER, BUCKLE_LENGTH, FOLD_END, STRAP_START, STRAP_WIDTH } from './dimensions';

const SAMPLES = 48;
/** The strap runs straight from the D-ring at least this far past its sewn fold, so the fold lies flat on it. */
const LEAD_PAST_FOLD = 0.08;

const lead = new THREE.Vector3();
const tangent = new THREE.Vector3();
const view = new THREE.Vector3();
const side = new THREE.Vector3();
const lastSide = new THREE.Vector3();
const normal = new THREE.Vector3();
const axisX = new THREE.Vector3();
const axisY = new THREE.Vector3();
const axisZ = new THREE.Vector3();
const low = new THREE.Vector3();
const high = new THREE.Vector3();
const basis = new THREE.Matrix4();

/** Poses `object` at `origin`, its y axis along `along` (normalized) and its z axis turned towards `eye`. */
function faceAlong(object: THREE.Object3D, origin: THREE.Vector3, along: THREE.Vector3, eye: THREE.Vector3) {
  view.subVectors(eye, origin).normalize();
  axisX.crossVectors(along, view);
  if (axisX.lengthSq() < 1e-8) {
    axisX.set(1, 0, 0);
  } else {
    axisX.normalize();
  }
  axisZ.crossVectors(axisX, along);
  basis.makeBasis(axisX, along, axisZ);
  object.position.copy(origin);
  object.quaternion.setFromRotationMatrix(basis);
}

/**
 * A lanyard strap: a ribbon along a smooth curve through the rope bodies, turned to face the camera.
 * It keeps a constant width in world space, casts a shadow, and starts at the D-ring's bar, where its end is
 * folded over. UV u counts strap widths from that bar, so the print stays anchored there however the strap
 * stretches; v runs across, with v = 1 on the strap's left so prints read upwards from the clip.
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
   * Rebuilds the strap from the clasp's swivel at `pivot` up through the rope to the anchor, and poses the
   * hardware along it (see hardware.ts): `strapEnd` at the pivot and `buckle` further up. Both face the
   * camera at `eye`, like the strap.
   */
  update(
    pivot: THREE.Vector3,
    ropeLow: THREE.Vector3,
    ropeHigh: THREE.Vector3,
    anchor: THREE.Vector3,
    eye: THREE.Vector3,
    strapEnd: THREE.Object3D,
    buckle: THREE.Object3D,
  ) {
    lead.subVectors(ropeLow, pivot);
    const reach = lead.length();
    if (reach < 1e-4) {
      lead.set(0, 1, 0);
    } else {
      lead.divideScalar(reach);
    }

    // The first three points lie on the lead line, so the strap is exactly straight from the D-ring to the
    // second one: the D-ring and the fold, posed rigidly at the pivot, always sit flat on it.
    const points = this.curve.points;
    points[0].copy(pivot).addScaledVector(lead, STRAP_START);
    points[1].copy(pivot).addScaledVector(lead, Math.max(STRAP_START + 0.02, Math.min(FOLD_END + LEAD_PAST_FOLD, reach * 0.9)));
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
      const u = (length * i) / SAMPLES / STRAP_WIDTH;
      this.uv.setXY(left, u, 1);
      this.uv.setXY(left + 1, u, 0);
    }
    this.position.needsUpdate = true;
    this.normal.needsUpdate = true;
    this.uv.needsUpdate = true;

    faceAlong(strapEnd, pivot, lead, eye);

    // The buckle is rigid: it lines up with the chord over its length, centered on the strap.
    const at = (distance: number) => THREE.MathUtils.clamp((distance - STRAP_START) / length, 0, 1);
    this.curve.getPointAt(at(BUCKLE_CENTER - BUCKLE_LENGTH / 2), low);
    this.curve.getPointAt(at(BUCKLE_CENTER + BUCKLE_LENGTH / 2), high);
    axisY.subVectors(high, low);
    if (axisY.lengthSq() < 1e-8) {
      axisY.copy(lead);
    } else {
      axisY.normalize();
    }
    faceAlong(buckle, this.curve.getPointAt(at(BUCKLE_CENTER), low), axisY, eye);
  }

  dispose() {
    this.geometry.dispose();
  }
}
