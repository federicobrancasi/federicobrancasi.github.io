import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { GroupProps } from '@react-three/fiber';
import { RING_RADIUS, WIRE_RADIUS, type BadgeDimensions } from './dimensions';
import { normalizeUVs, roundedRect } from './geometry';

export interface BadgeCardTextures {
  front: THREE.Texture;
  back: THREE.Texture;
  holder: THREE.Texture;
}

interface BadgeCardProps extends GroupProps {
  dimensions: BadgeDimensions;
  textures: BadgeCardTextures;
  environment: THREE.Texture | null;
}

const BARREL_RADIUS = 0.026;
const BARREL_HEIGHT = 0.075;

function createGeometries(dimensions: BadgeDimensions) {
  const { cardWidth, cardHeight, cardRadius, cardDepth, holderWidth, holderHeight, holderRadius, holderGap } = dimensions;
  const { slotY, slotWidth, slotHeight, holeX, holeRadius, pivotY } = dimensions;

  const cardShape = new THREE.Shape();
  roundedRect(cardShape, cardWidth, cardHeight, cardRadius);

  const body = new THREE.ExtrudeGeometry(cardShape, { depth: cardDepth, bevelEnabled: false, curveSegments: 10 });
  body.translate(0, 0, -cardDepth / 2);

  const face = new THREE.ShapeGeometry(cardShape, 10);
  normalizeUVs(face, cardWidth, cardHeight);

  const holderShape = new THREE.Shape();
  roundedRect(holderShape, holderWidth, holderHeight, holderRadius);
  const slot = new THREE.Path();
  roundedRect(slot, slotWidth, slotHeight, slotHeight / 2 - 0.001, slotY);
  holderShape.holes.push(slot);
  for (const x of [-holeX, holeX]) {
    const hole = new THREE.Path();
    hole.absarc(x, slotY, holeRadius, 0, Math.PI * 2, true);
    holderShape.holes.push(hole);
  }
  const holder = new THREE.ShapeGeometry(holderShape, 12);
  normalizeUVs(holder, holderWidth, holderHeight);

  // Swivel barrel hanging from the strap's ring, and a wire J-hook from it through the sleeve's slot:
  // down in front of the sleeve, around through the slot, and back up behind it.
  const barrelTop = pivotY - RING_RADIUS + WIRE_RADIUS * 0.7;
  const barrel = new THREE.CylinderGeometry(BARREL_RADIUS, BARREL_RADIUS, BARREL_HEIGHT, 16);
  barrel.translate(0, barrelTop - BARREL_HEIGHT / 2, 0);
  const barrelBottom = barrelTop - BARREL_HEIGHT;
  const clearance = cardDepth / 2 + holderGap + WIRE_RADIUS + 0.004;
  const hookPath = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, barrelBottom + 0.01, 0),
      new THREE.Vector3(0, barrelBottom - 0.04, clearance * 0.4),
      new THREE.Vector3(0, slotY + 0.06, clearance),
      new THREE.Vector3(0, slotY + 0.004, clearance),
      new THREE.Vector3(0, slotY - 0.026, 0),
      new THREE.Vector3(0, slotY + 0.004, -clearance),
      new THREE.Vector3(0, slotY + 0.07, -clearance),
    ],
    false,
    'centripetal',
  );
  const hook = new THREE.TubeGeometry(hookPath, 64, WIRE_RADIUS, 8, false);

  return { body, face, holder, barrel, hook };
}

/**
 * Visual part of a badge: an ID-1 card with photographed or generated faces inside a clear sleeve,
 * hooked onto the lanyard's swivel. Physics lives in Lanyard; this only renders.
 */
export const BadgeCard: React.FC<BadgeCardProps> = ({ dimensions, textures, environment, ...groupProps }) => {
  const geometries = useMemo(() => createGeometries(dimensions), [dimensions]);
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
      metal: new THREE.MeshStandardMaterial({ color: '#E6E6E6', metalness: 1, roughness: 0.28 }),
    };
  }, [environment, textures.back, textures.front, textures.holder]);

  useEffect(() => () => Object.values(geometries).forEach((geometry) => geometry.dispose()), [geometries]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  const faceOffset = dimensions.cardDepth / 2 + 0.0008;
  const holderOffset = dimensions.cardDepth / 2 + dimensions.holderGap;

  return (
    <group {...groupProps}>
      <group position={[0, dimensions.cardCenterY, 0]}>
        <mesh geometry={geometries.body} material={materials.edge} castShadow />
        <mesh geometry={geometries.face} material={materials.front} position={[0, 0, faceOffset]} />
        <mesh geometry={geometries.face} material={materials.back} position={[0, 0, -faceOffset]} rotation={[0, Math.PI, 0]} />
      </group>
      <mesh geometry={geometries.holder} material={materials.holder} position={[0, 0, holderOffset]} renderOrder={1} />
      <mesh geometry={geometries.holder} material={materials.holder} position={[0, 0, -holderOffset]} rotation={[0, Math.PI, 0]} renderOrder={1} />
      <mesh geometry={geometries.barrel} material={materials.metal} castShadow />
      <mesh geometry={geometries.hook} material={materials.metal} castShadow />
    </group>
  );
};
