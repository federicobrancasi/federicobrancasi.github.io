import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { GroupProps } from '@react-three/fiber';
import {
  CARD_CENTER_Y,
  CARD_DEPTH,
  CARD_HEIGHT,
  CARD_RADIUS,
  CARD_WIDTH,
  HOLDER_GAP,
  HOLDER_HEIGHT,
  HOLDER_RADIUS,
  HOLDER_WIDTH,
  HOLE_RADIUS,
  HOLE_X,
  JOINT_Y,
  SLOT_HEIGHT,
  SLOT_WIDTH,
  SLOT_Y,
} from './dimensions';

export interface BadgeCardTextures {
  front: THREE.Texture;
  back: THREE.Texture;
  holder: THREE.Texture;
}

interface BadgeCardProps extends GroupProps {
  textures: BadgeCardTextures;
  environment: THREE.Texture | null;
}

function roundedRect(path: THREE.Path, width: number, height: number, radius: number, centerY = 0) {
  const x = -width / 2;
  const y = centerY - height / 2;
  path.moveTo(x + radius, y);
  path.lineTo(x + width - radius, y);
  path.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0, false);
  path.lineTo(x + width, y + height - radius);
  path.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2, false);
  path.lineTo(x + radius, y + height);
  path.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + radius);
  path.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
}

/** ShapeGeometry UVs are in shape units; textures need 0..1 across the bounding box. */
function normalizeUVs(geometry: THREE.BufferGeometry, width: number, height: number, centerY = 0) {
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, (position.getY(i) - centerY) / height + 0.5);
  }
  uv.needsUpdate = true;
}

function createGeometries() {
  const cardShape = new THREE.Shape();
  roundedRect(cardShape, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);

  const body = new THREE.ExtrudeGeometry(cardShape, { depth: CARD_DEPTH, bevelEnabled: false, curveSegments: 10 });
  body.translate(0, 0, -CARD_DEPTH / 2);

  const face = new THREE.ShapeGeometry(cardShape, 10);
  normalizeUVs(face, CARD_WIDTH, CARD_HEIGHT);

  const holderShape = new THREE.Shape();
  roundedRect(holderShape, HOLDER_WIDTH, HOLDER_HEIGHT, HOLDER_RADIUS);
  const slot = new THREE.Path();
  roundedRect(slot, SLOT_WIDTH, SLOT_HEIGHT, SLOT_HEIGHT / 2 - 0.001, SLOT_Y);
  holderShape.holes.push(slot);
  for (const x of [-HOLE_X, HOLE_X]) {
    const hole = new THREE.Path();
    hole.absarc(x, SLOT_Y, HOLE_RADIUS, 0, Math.PI * 2, true);
    holderShape.holes.push(hole);
  }
  const holder = new THREE.ShapeGeometry(holderShape, 12);
  normalizeUVs(holder, HOLDER_WIDTH, HOLDER_HEIGHT);

  const ring = new THREE.TorusGeometry(0.075, 0.014, 10, 28);
  const clamp = new THREE.BoxGeometry(0.11, 0.22, 0.045);
  const eye = new THREE.TorusGeometry(0.038, 0.011, 8, 20);

  return { body, face, holder, ring, clamp, eye };
}

/**
 * Visual part of a badge: an ID-1 card with photographed or generated faces, inside a clear holder,
 * hanging from a metal clip. Physics lives in Lanyard; this only renders.
 */
export const BadgeCard: React.FC<BadgeCardProps> = ({ textures, environment, ...groupProps }) => {
  const geometries = useMemo(createGeometries, []);
  const materials = useMemo(() => {
    // Bound explicitly so envMapIntensity applies; together with the lights this sums to ~1 for true colors.
    const face = (map: THREE.Texture) =>
      new THREE.MeshPhysicalMaterial({
        map,
        roughness: 0.42,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
        envMap: environment,
        envMapIntensity: 0.35,
      });
    const holder = new THREE.MeshPhysicalMaterial({
      map: textures.holder,
      transparent: true,
      depthWrite: false,
      roughness: 0.08,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    });
    return {
      front: face(textures.front),
      back: face(textures.back),
      edge: new THREE.MeshStandardMaterial({ color: '#F4F4F2', roughness: 0.6, envMap: environment, envMapIntensity: 0.35 }),
      holder,
      metal: new THREE.MeshStandardMaterial({ color: '#D2D2D2', metalness: 1, roughness: 0.26 }),
    };
  }, [environment, textures.back, textures.front, textures.holder]);

  useEffect(() => () => Object.values(geometries).forEach((geometry) => geometry.dispose()), [geometries]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  const faceOffset = CARD_DEPTH / 2 + 0.0008;
  const holderOffset = CARD_DEPTH / 2 + HOLDER_GAP;

  return (
    <group {...groupProps}>
      <group position={[0, CARD_CENTER_Y, 0]}>
        <mesh geometry={geometries.body} material={materials.edge} castShadow />
        <mesh geometry={geometries.face} material={materials.front} position={[0, 0, faceOffset]} />
        <mesh geometry={geometries.face} material={materials.back} position={[0, 0, -faceOffset]} rotation={[0, Math.PI, 0]} />
      </group>
      <mesh geometry={geometries.holder} material={materials.holder} position={[0, 0, holderOffset]} renderOrder={1} />
      <mesh geometry={geometries.holder} material={materials.holder} position={[0, 0, -holderOffset]} rotation={[0, Math.PI, 0]} renderOrder={1} />
      <mesh geometry={geometries.ring} material={materials.metal} position={[0, SLOT_Y + 0.02, 0]} rotation={[0, Math.PI / 2, 0]} castShadow />
      <mesh geometry={geometries.clamp} material={materials.metal} position={[0, JOINT_Y - 0.15, 0]} castShadow />
      <mesh geometry={geometries.eye} material={materials.metal} position={[0, JOINT_Y - 0.02, 0]} castShadow />
    </group>
  );
};
