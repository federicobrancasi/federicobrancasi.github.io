import React, { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  BallCollider,
  CuboidCollider,
  RigidBody,
  interactionGroups,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import { BadgeCard, type BadgeCardTextures } from './BadgeCard';
import { HOLDER_HEIGHT, HOLDER_WIDTH, JOINT_Y, SEGMENT_COUNT, SEGMENT_LENGTH } from './dimensions';

/** Per-badge values written every frame by the physics and read by the HTML overlay, without React renders. */
export interface BadgeTelemetry {
  yaw: number[];
  /** Index of the badge being dragged, so hovering others while dragging doesn't steal the labels. */
  dragging: number | null;
}

export interface LanyardTextures extends BadgeCardTextures {
  band: THREE.Texture;
}

interface LanyardProps {
  index: number;
  /** Where the lanyard's top anchor should be; it springs there, which drives drop-ins and re-centering. */
  target: THREE.Vector3Tuple;
  /** Anchor height used while the badge is parked above the viewport. */
  parkY: number;
  textures: LanyardTextures;
  /** Studio environment for the printed faces, which use it at a lower intensity than the metal and plastic. */
  environment: THREE.Texture | null;
  reducedMotion: boolean;
  telemetry: MutableRefObject<BadgeTelemetry>;
  onFocus: (index: number) => void;
}

interface PointerGesture {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  startTime: number;
  grabOffset: THREE.Vector3;
  planeZ: number;
  dragging: boolean;
}

const SEGMENT_GROUPS = interactionGroups([1], []);
const CARD_GROUPS = interactionGroups([0], [0]);
const SPRING_STIFFNESS = 42;
const SPRING_DAMPING = 9.5;
const BAND_REPEAT = 3;

// Scratch objects; frame callbacks run one after another, so they can be shared between lanyards.
const scratch = new THREE.Vector3();
const hit = new THREE.Vector3();
const angular = new THREE.Vector3();
const quaternion = new THREE.Quaternion();
const euler = new THREE.Euler();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const raycaster = new THREE.Raycaster();
const ZERO = { x: 0, y: 0, z: 0 };

export const Lanyard: React.FC<LanyardProps> = ({ index, target, parkY, textures, environment, reducedMotion, telemetry, onFocus }) => {
  const anchor = useRef<RapierRigidBody>(null);
  const j1 = useRef<RapierRigidBody>(null);
  const j2 = useRef<RapierRigidBody>(null);
  const j3 = useRef<RapierRigidBody>(null);
  const card = useRef<RapierRigidBody>(null);

  const [targetX, targetY, targetZ] = target;
  const [initial] = useState(() => new THREE.Vector3(targetX, reducedMotion ? targetY : parkY, targetZ));
  const goal = useRef(new THREE.Vector3(targetX, targetY, targetZ));
  const spring = useRef({ position: initial.clone(), velocity: new THREE.Vector3() });
  const smoothed = useRef<[THREE.Vector3, THREE.Vector3] | null>(null);
  const gesture = useRef<PointerGesture | null>(null);
  const pendingSpin = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  useRopeJoint(anchor, j1, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, JOINT_Y, 0]]);

  const size = useThree((state) => state.size);
  const curve = useMemo(() => {
    const result = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
    result.curveType = 'chordal';
    return result;
  }, []);
  const band = useMemo(() => {
    const geometry = new MeshLineGeometry();
    const material = new MeshLineMaterial({
      color: new THREE.Color('#FFFFFF'),
      lineWidth: 1,
      resolution: new THREE.Vector2(1, 1),
      useMap: 1,
      map: textures.band,
      repeat: new THREE.Vector2(-BAND_REPEAT, 1),
    });
    return { geometry, material };
  }, [textures.band]);

  useEffect(() => () => {
    band.geometry.dispose();
    band.material.dispose();
  }, [band]);

  useEffect(() => {
    band.material.resolution.set(size.width, size.height);
  }, [band, size.width, size.height]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragging ? 'grabbing' : 'grab';
      return () => {
        document.body.style.cursor = '';
      };
    }
  }, [hovered, dragging]);

  const bodies = () => [anchor.current, j1.current, j2.current, j3.current, card.current];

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
      const drop = segment < SEGMENT_COUNT ? (segment + 1) * SEGMENT_LENGTH : SEGMENT_COUNT * SEGMENT_LENGTH + JOINT_Y;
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

  const wakeAll = () => bodies().forEach((body) => body?.wakeUp());

  useFrame((state, delta) => {
    const anchorBody = anchor.current;
    const cardBody = card.current;
    if (!anchorBody || !cardBody || !j1.current || !j2.current || !j3.current) {
      return;
    }
    const dt = Math.min(delta, 1 / 30);

    const { position, velocity } = spring.current;
    if (!reducedMotion) {
      scratch.copy(goal.current).sub(position).multiplyScalar(SPRING_STIFFNESS).addScaledVector(velocity, -SPRING_DAMPING);
      velocity.addScaledVector(scratch, dt);
      position.addScaledVector(velocity, dt);
    }
    anchorBody.setNextKinematicTranslation(position);
    if (velocity.lengthSq() > 1e-4) {
      wakeAll();
    }

    const active = gesture.current;
    if (active?.dragging) {
      raycaster.setFromCamera(state.pointer, state.camera);
      plane.constant = -active.planeZ;
      if (raycaster.ray.intersectPlane(plane, hit)) {
        wakeAll();
        cardBody.setNextKinematicTranslation({ x: hit.x - active.grabOffset.x, y: hit.y - active.grabOffset.y, z: active.planeZ });
      }
    }

    if (pendingSpin.current !== null && cardBody.isDynamic()) {
      const direction = pendingSpin.current;
      pendingSpin.current = null;
      cardBody.setAngvel({ x: 0.4, y: direction * 13, z: 0 }, true);
      cardBody.setLinvel({ x: direction * 1.2, y: 1.5, z: 0 }, true);
      wakeAll();
    }

    // Smooth the two middle rope points; this hides most jitter when the card is pulled hard.
    const points = smoothed.current ?? [
      new THREE.Vector3().copy(j1.current.translation()),
      new THREE.Vector3().copy(j2.current.translation()),
    ];
    smoothed.current = points;
    [j1.current, j2.current].forEach((body, i) => {
      scratch.copy(body.translation());
      const distance = THREE.MathUtils.clamp(points[i].distanceTo(scratch), 0.1, 1);
      points[i].lerp(scratch, Math.min(1, dt * (10 + distance * 40)));
    });
    curve.points[0].copy(j3.current.translation());
    curve.points[1].copy(points[1]);
    curve.points[2].copy(points[0]);
    curve.points[3].copy(anchorBody.translation());
    band.geometry.setPoints(curve.getPoints(32));

    // Ease the card back towards facing the viewer, so it settles front-side up after a spin.
    angular.copy(cardBody.angvel());
    const rotation = cardBody.rotation();
    cardBody.setAngvel({ x: angular.x, y: angular.y - rotation.y * 0.25, z: angular.z }, false);

    quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    euler.setFromQuaternion(quaternion, 'YXZ');
    telemetry.current.yaw[index] = (THREE.MathUtils.radToDeg(euler.y) + 360) % 360;
  });

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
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
    const grab = active.pointerType === 'touch' ? dx > 8 && dx > dy : dx + dy > 3;
    if (grab) {
      active.dragging = true;
      telemetry.current.dragging = index;
      setDragging(true);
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
      pendingSpin.current = active.grabOffset.x >= 0 ? 1 : -1;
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
          <BallCollider args={[0.1]} collisionGroups={SEGMENT_GROUPS} />
        </RigidBody>
      ))}
      <RigidBody
        ref={card}
        type={dragging ? 'kinematicPosition' : 'dynamic'}
        position={[initial.x, initial.y - SEGMENT_COUNT * SEGMENT_LENGTH - JOINT_Y, initial.z]}
        {...segmentProps}
      >
        <CuboidCollider args={[HOLDER_WIDTH / 2, HOLDER_HEIGHT / 2, 0.02]} collisionGroups={CARD_GROUPS} />
        <BadgeCard
          textures={textures}
          environment={environment}
          onPointerOver={(event) => {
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
      </RigidBody>
      <mesh geometry={band.geometry} material={band.material} frustumCulled={false} />
    </>
  );
};
