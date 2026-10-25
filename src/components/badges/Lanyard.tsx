import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  BallCollider,
  CuboidCollider,
  RigidBody,
  interactionGroups,
  useBeforePhysicsStep,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from '@react-three/rapier';
import { BadgeCard, type BadgeCardTextures } from './BadgeCard';
import { SEGMENT_COUNT, SEGMENT_LENGTH, type BadgeDimensions } from './dimensions';
import { createBuckleGeometries, createStrapEndGeometries } from './hardware';
import { StrapRibbon } from './strap';
import { createFoldTexture } from './textures';

/** Per-badge values written every frame by the physics and read by the HTML overlay, without React renders. */
export interface BadgeTelemetry {
  yaw: number[];
  /** Index of the badge being dragged, so hovering others while dragging doesn't steal the labels. */
  dragging: number | null;
}

export interface LanyardTextures extends BadgeCardTextures {
  /** The strap's print; its repeat is set so one tile spans its proportions in strap widths. */
  band: THREE.Texture;
  /** Relief of the fabric's ribs, one tile per strap width. */
  weave: THREE.Texture;
}

/** Fixed physics step. Forces and kinematic targets are applied per step, so motion is frame-rate independent. */
export const PHYSICS_STEP = 1 / 60;

interface LanyardProps {
  index: number;
  dimensions: BadgeDimensions;
  /** Where the lanyard's top anchor should be; it springs there, which drives drop-ins and re-centering. */
  target: THREE.Vector3Tuple;
  /** Anchor height used while the badge is parked above the viewport. */
  parkY: number;
  textures: LanyardTextures;
  /** Studio environment for the printed surfaces, which use it at a lower intensity than the metal. */
  environment: THREE.Texture | null;
  reducedMotion: boolean;
  telemetry: MutableRefObject<BadgeTelemetry>;
  /** Whether it knocks into other badges; overlapping badges hang at different depths and pass through each other. */
  collide: boolean;
  /** Whether it's drawn over all the other badges (see BadgeWall). */
  onTop: boolean;
  onFocus: (index: number) => void;
  /**
   * Called when the badge is touched: clicked, tapped or grabbed. Hovering doesn't count, nor does a swipe on a touch
   * screen that scrolls the page.
   */
  onTouch: (index: number) => void;
}

interface PointerGesture {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  startTime: number;
  grabOffset: THREE.Vector3;
  planeZ: number;
  /** The anchor's depth at the grab: a dragged badge moves in depth with its anchor. */
  anchorZ: number;
  dragging: boolean;
}

/** A spin waiting for its badge to arrive where a touch moved it, counted in physics steps. */
interface PendingSpin {
  direction: number;
  steps: number;
}

const SEGMENT_GROUPS = interactionGroups([1], []);
const CARD_GROUPS = interactionGroups([0], [0]);
const CARD_GROUPS_APART = interactionGroups([0], []);
// A light rope and a heavier badge, but within ~6x of each other so the joints stay stiff.
const SEGMENT_MASS = 0.03;
const CARD_MASS = 0.18;
const SPRING_STIFFNESS = 70;
const SPRING_DAMPING = 12.5;
/**
 * Share of the anchor's movement passed on to the rope and badge. Left to physics alone, they trail a
 * moving anchor like a slow pendulum (and free-fall on drop-ins), taking a second or more to arrive. The
 * share not passed on still turns into a natural swing sideways, and a small bounce at the end of a drop.
 */
const CARRY_SIDEWAYS = 0.9;
const CARRY_VERTICAL = 0.95;
/** How strongly a spun badge turns back to show its front. */
const FACE_FRONT = 0.25;
/**
 * A touch can move a badge (in front of the others, or into the middle); its spin starts once the anchor is this close
 * to where it's going, after the few steps the new target takes to arrive, and at the latest after the last.
 */
const SPIN_ARRIVAL = 0.3;
const SPIN_FIRST_STEP = 2;
const SPIN_LAST_STEP = 45;
/** How far a mouse moves, in CSS pixels, before a press becomes a drag; less is still a click. */
const MOUSE_DRAG_DISTANCE = 6;
/** The layer of the badge drawn over the others (see BadgeWall). */
export const ON_TOP_LAYER = 1;

/** How strongly the fabric's ribs catch the light. */
const STRAP_BUMP = 1.5;

// Scratch objects; frame and step callbacks run one after another, so lanyards can share them.
const scratch = new THREE.Vector3();
const hit = new THREE.Vector3();
const eye = new THREE.Vector3();
const quaternion = new THREE.Quaternion();
const euler = new THREE.Euler();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const raycaster = new THREE.Raycaster();
const ZERO = { x: 0, y: 0, z: 0 };

export const Lanyard: React.FC<LanyardProps> = ({
  index,
  dimensions,
  target,
  parkY,
  textures,
  environment,
  reducedMotion,
  telemetry,
  collide,
  onTop,
  onFocus,
  onTouch,
}) => {
  const anchor = useRef<RapierRigidBody>(null);
  const j1 = useRef<RapierRigidBody>(null);
  const j2 = useRef<RapierRigidBody>(null);
  const j3 = useRef<RapierRigidBody>(null);
  const card = useRef<RapierRigidBody>(null);
  const cardVisual = useRef<THREE.Group>(null);
  const strapMesh = useRef<THREE.Mesh>(null);
  const strapEnd = useRef<THREE.Group>(null);
  const buckle = useRef<THREE.Group>(null);

  const [targetX, targetY, targetZ] = target;
  const [initial] = useState(() => new THREE.Vector3(targetX, reducedMotion ? targetY : parkY, targetZ));
  const goal = useRef(new THREE.Vector3(targetX, targetY, targetZ));
  const spring = useRef({ position: initial.clone(), velocity: new THREE.Vector3() });
  const smoothed = useRef<[THREE.Vector3, THREE.Vector3] | null>(null);
  const pivot = useRef(new THREE.Vector3());
  const gesture = useRef<PointerGesture | null>(null);
  const pendingSpin = useRef<PendingSpin | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const getState = useThree((state) => state.get);

  useRopeJoint(anchor, j1, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, dimensions.pivotY, 0]]);

  const ribbon = useMemo(() => new StrapRibbon(), []);
  const strapMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.band,
        bumpMap: textures.weave,
        bumpScale: STRAP_BUMP,
        roughness: 0.85,
        side: THREE.DoubleSide,
        envMap: environment,
        envMapIntensity: 0.35,
      }),
    [environment, textures.band, textures.weave],
  );
  const hardwareParts = useMemo(() => {
    const fold = createFoldTexture();
    return {
      geometries: { ...createStrapEndGeometries(), ...createBuckleGeometries() },
      fold,
      materials: {
        chrome: new THREE.MeshStandardMaterial({ color: '#E6E6E6', metalness: 1, roughness: 0.28 }),
        plastic: new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
        shade: new THREE.MeshBasicMaterial({ color: '#050505' }),
        fold: new THREE.MeshStandardMaterial({ map: fold, transparent: true, depthWrite: false, roughness: 0.9 }),
      },
    };
  }, []);

  useEffect(() => () => ribbon.dispose(), [ribbon]);
  useEffect(() => () => strapMaterial.dispose(), [strapMaterial]);
  useEffect(
    () => () => {
      Object.values(hardwareParts.geometries).forEach((geometry) => geometry.dispose());
      Object.values(hardwareParts.materials).forEach((material) => material.dispose());
      hardwareParts.fold.dispose();
    },
    [hardwareParts],
  );

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragging ? 'grabbing' : 'grab';
      return () => {
        document.body.style.cursor = '';
      };
    }
  }, [hovered, dragging]);

  // The badge on top is drawn in a pass of its own (see BadgeWall), over the others even where it hangs behind them,
  // so everything that draws it moves to that pass's layer.
  useLayoutEffect(() => {
    const layer = onTop ? ON_TOP_LAYER : 0;
    for (const root of [cardVisual.current, strapMesh.current, strapEnd.current, buckle.current]) {
      root?.traverse((object) => object.layers.set(layer));
    }
  }, [onTop]);

  const bodies = () => [anchor.current, j1.current, j2.current, j3.current, card.current];
  const wakeAll = () => bodies().forEach((body) => body?.wakeUp());

  /** Teleports the whole lanyard so it hangs still below the given anchor (used when motion is reduced). */
  const hangFrom = (point: THREE.Vector3) => {
    const [anchorBody, ...rest] = bodies();
    if (!anchorBody || rest.some((body) => !body)) {
      return;
    }
    spring.current.position.copy(point);
    spring.current.velocity.set(0, 0, 0);
    anchorBody.setTranslation(point, true);
    rest.forEach((body, segment) => {
      const drop = segment < SEGMENT_COUNT ? (segment + 1) * SEGMENT_LENGTH : SEGMENT_COUNT * SEGMENT_LENGTH + dimensions.pivotY;
      body!.setTranslation({ x: point.x, y: point.y - drop, z: point.z }, true);
      body!.setLinvel(ZERO, true);
      body!.setAngvel(ZERO, true);
    });
    card.current?.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    smoothed.current = null;
  };

  useEffect(() => {
    goal.current.set(targetX, targetY, targetZ);
    if (reducedMotion) {
      hangFrom(goal.current);
    }
    // hangFrom only touches refs, so it does not need to be a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetX, targetY, targetZ, reducedMotion]);

  // Everything that moves bodies runs once per fixed physics step, never per rendered frame.
  useBeforePhysicsStep(() => {
    const anchorBody = anchor.current;
    const cardBody = card.current;
    if (!anchorBody || !cardBody) {
      return;
    }

    const { position, velocity } = spring.current;
    if (!reducedMotion) {
      scratch.copy(goal.current).sub(position).multiplyScalar(SPRING_STIFFNESS).addScaledVector(velocity, -SPRING_DAMPING);
      velocity.addScaledVector(scratch, PHYSICS_STEP);
      // Moved as a displacement rather than a velocity, so the bodies' damping can't make them fall behind.
      scratch.copy(velocity).multiplyScalar(PHYSICS_STEP);
      position.add(scratch);
      if (scratch.lengthSq() > 1e-10) {
        for (const body of [j1.current, j2.current, j3.current, cardBody]) {
          if (body?.isDynamic()) {
            const current = body.translation();
            body.setTranslation(
              {
                x: current.x + scratch.x * CARRY_SIDEWAYS,
                y: current.y + scratch.y * CARRY_VERTICAL,
                z: current.z + scratch.z * CARRY_SIDEWAYS,
              },
              true,
            );
          }
        }
      }
    }
    anchorBody.setNextKinematicTranslation(position);
    if (velocity.lengthSq() > 1e-4) {
      wakeAll();
    }

    const active = gesture.current;
    if (active?.dragging) {
      const { pointer, camera } = getState();
      const planeZ = active.planeZ + position.z - active.anchorZ;
      raycaster.setFromCamera(pointer, camera);
      plane.constant = -planeZ;
      if (raycaster.ray.intersectPlane(plane, hit)) {
        cardBody.setNextKinematicTranslation({ x: hit.x - active.grabOffset.x, y: hit.y - active.grabOffset.y, z: planeZ });
        wakeAll();
      }
      return;
    }
    if (!cardBody.isDynamic()) {
      return;
    }
    const spin = pendingSpin.current;
    if (spin !== null) {
      spin.steps += 1;
      const arrived = spin.steps >= SPIN_FIRST_STEP && position.distanceTo(goal.current) < SPIN_ARRIVAL;
      if (arrived || spin.steps >= SPIN_LAST_STEP) {
        pendingSpin.current = null;
        cardBody.setAngvel({ x: 0.4, y: spin.direction * 13, z: 0 }, true);
        cardBody.setLinvel({ x: spin.direction * 1.2, y: 1.5, z: 0 }, true);
        wakeAll();
      }
    }
    // Ease the badge back towards facing the viewer, so it settles front-side up after a spin.
    const angular = cardBody.angvel();
    const rotation = cardBody.rotation();
    cardBody.setAngvel({ x: angular.x, y: angular.y - rotation.y * FACE_FRONT, z: angular.z }, false);
  });

  // Runs after the physics step (see updatePriority in BadgeWall), so it sees this frame's poses.
  useFrame((state, delta) => {
    const anchorBody = anchor.current;
    const cardBody = card.current;
    const visual = cardVisual.current;
    if (!anchorBody || !cardBody || !j1.current || !j2.current || !visual || !strapMesh.current || !strapEnd.current || !buckle.current) {
      return;
    }

    // Smooth the two upper rope points; this hides most jitter when the badge is pulled hard.
    const points = smoothed.current ?? [new THREE.Vector3().copy(j1.current.translation()), new THREE.Vector3().copy(j2.current.translation())];
    smoothed.current = points;
    [j1.current, j2.current].forEach((body, i) => {
      scratch.copy(body.translation());
      const distance = THREE.MathUtils.clamp(points[i].distanceTo(scratch), 0.1, 1);
      points[i].lerp(scratch, Math.min(1, delta * (10 + distance * 40)));
    });

    // The strap ends at the clasp's swivel exactly where the badge is drawn this frame (with physics
    // interpolation), so the strap and the clasp can never drift apart.
    visual.updateWorldMatrix(true, false);
    pivot.current.set(0, dimensions.pivotY, 0).applyMatrix4(visual.matrixWorld);
    state.camera.getWorldPosition(eye);
    ribbon.update(pivot.current, points[1], points[0], scratch.copy(anchorBody.translation()), eye, strapEnd.current, buckle.current);
    strapMesh.current.visible = true;
    strapEnd.current.visible = true;
    buckle.current.visible = true;

    const rotation = cardBody.rotation();
    quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    euler.setFromQuaternion(quaternion, 'YXZ');
    telemetry.current.yaw[index] = (THREE.MathUtils.radToDeg(euler.y) + 360) % 360;
  });

  /** Whether an object is part of this badge: its card, sleeve, split ring or clasp. */
  const isOwn = (object: THREE.Object3D) => {
    for (let node: THREE.Object3D | null = object; node; node = node.parent) {
      if (node === cardVisual.current) {
        return true;
      }
    }
    return false;
  };

  /**
   * The sleeve is clear, so a pointer on it is left to what shows through: when the first solid thing behind is
   * another badge, the event goes on to that badge.
   */
  const seesThrough = (event: ThreeEvent<PointerEvent>) => {
    if (event.object.userData.sleeve !== true) {
      return false;
    }
    const solid = event.intersections.find(({ object }) => object.userData.sleeve !== true);
    return solid !== undefined && !isOwn(solid.object);
  };

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (seesThrough(event)) {
      return;
    }
    event.stopPropagation();
    const cardBody = card.current;
    if (!cardBody) {
      return;
    }
    (event.target as Element).setPointerCapture(event.pointerId);
    const position = cardBody.translation();
    gesture.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      grabOffset: new THREE.Vector3(event.point.x - position.x, event.point.y - position.y, 0),
      planeZ: position.z,
      anchorZ: spring.current.position.z,
      dragging: false,
    };
    onFocus(index);
  };

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId || active.dragging) {
      return;
    }
    const dx = Math.abs(event.clientX - active.startX);
    const dy = Math.abs(event.clientY - active.startY);
    // Touch only grabs on a horizontal move, so vertical swipes keep scrolling the page.
    const grab = active.pointerType === 'touch' ? dx > 8 && dx > dy : Math.hypot(dx, dy) > MOUSE_DRAG_DISTANCE;
    if (grab) {
      active.dragging = true;
      telemetry.current.dragging = index;
      setDragging(true);
      onTouch(index);
    }
  };

  const endGesture = (event: ThreeEvent<PointerEvent>, cancelled: boolean) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }
    gesture.current = null;
    if (telemetry.current.dragging === index) {
      telemetry.current.dragging = null;
    }
    (event.target as Element).releasePointerCapture?.(event.pointerId);
    setDragging(false);
    const moved = Math.hypot(event.clientX - active.startX, event.clientY - active.startY);
    if (!cancelled && !active.dragging && moved < 8 && performance.now() - active.startTime < 400) {
      // A click or tap spins the badge around, showing its back, towards the side that was hit.
      pendingSpin.current = { direction: active.grabOffset.x >= 0 ? 1 : -1, steps: 0 };
      onTouch(index);
    }
  };

  const damping = reducedMotion ? 6 : 2;
  const segmentProps = {
    canSleep: true,
    colliders: false as const,
    angularDamping: damping,
    linearDamping: damping,
  };

  return (
    <>
      <RigidBody ref={anchor} type="kinematicPosition" colliders={false} position={initial.toArray()} />
      {[j1, j2, j3].map((ref, segment) => (
        <RigidBody
          key={segment}
          ref={ref}
          type="dynamic"
          position={[initial.x, initial.y - (segment + 1) * SEGMENT_LENGTH, initial.z]}
          {...segmentProps}
        >
          <BallCollider args={[0.1]} mass={SEGMENT_MASS} collisionGroups={SEGMENT_GROUPS} />
        </RigidBody>
      ))}
      <RigidBody
        ref={card}
        type={dragging ? 'kinematicPosition' : 'dynamic'}
        position={[initial.x, initial.y - SEGMENT_COUNT * SEGMENT_LENGTH - dimensions.pivotY, initial.z]}
        {...segmentProps}
      >
        <CuboidCollider
          args={[dimensions.holderWidth / 2, dimensions.holderHeight / 2, 0.02]}
          mass={CARD_MASS}
          collisionGroups={collide ? CARD_GROUPS : CARD_GROUPS_APART}
        />
        <group ref={cardVisual}>
          <BadgeCard
            dimensions={dimensions}
            textures={textures}
            environment={environment}
            onPointerOver={(event) => {
              if (seesThrough(event)) {
                return;
              }
              event.stopPropagation();
              setHovered(true);
              const dragged = telemetry.current.dragging;
              if (dragged === null || dragged === index) {
                onFocus(index);
              }
            }}
            onPointerOut={() => setHovered(false)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(event) => endGesture(event, false)}
            onPointerCancel={(event) => endGesture(event, true)}
          />
        </group>
      </RigidBody>
      {/* Hidden until the first update has posed them, so they never flash at the origin. */}
      <mesh ref={strapMesh} geometry={ribbon.geometry} material={strapMaterial} castShadow frustumCulled={false} visible={false} />
      <group ref={strapEnd} visible={false}>
        <mesh geometry={hardwareParts.geometries.eye} material={hardwareParts.materials.chrome} castShadow />
        <mesh geometry={hardwareParts.geometries.dRing} material={hardwareParts.materials.chrome} castShadow />
        <mesh geometry={hardwareParts.geometries.curl} material={strapMaterial} castShadow />
        <mesh geometry={hardwareParts.geometries.fold} material={hardwareParts.materials.fold} renderOrder={1} />
      </group>
      <group ref={buckle} visible={false}>
        <mesh geometry={hardwareParts.geometries.housing} material={hardwareParts.materials.plastic} castShadow />
        <mesh geometry={hardwareParts.geometries.inside} material={hardwareParts.materials.shade} />
        <mesh geometry={hardwareParts.geometries.top} material={hardwareParts.materials.plastic} castShadow />
        <mesh geometry={hardwareParts.geometries.tongue} material={hardwareParts.materials.plastic} castShadow />
      </group>
    </>
  );
};
