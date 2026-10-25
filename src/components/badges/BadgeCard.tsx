import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { GroupProps } from '@react-three/fiber';
import { SPLIT_RING_WIRE, type BadgeDimensions } from './dimensions';
import { normalizeUVs, roundedRect } from './geometry';
import { createClaspGeometries, createSplitRingGeometry } from './hardware';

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

/** The split ring passes through the slot across the sleeve, turned a little towards the viewer. */
const SPLIT_RING_TURN = Math.PI / 2 - 0.5;

function createGeometries(dimensions: BadgeDimensions) {
  const { cardWidth, cardHeight, cardRadius, cardDepth, holderWidth, holderHeight, holderRadius } = dimensions;
  const { slotY, slotWidth, slotHeight, holeX, holeRadius } = dimensions;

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

  return { body, face, holder, splitRing: createSplitRingGeometry(), ...createClaspGeometries() };
}

/**
 * Visual part of a badge: an ID-1 card with photographed or generated faces inside a clear sleeve, hanging
 * from the lanyard's lobster clasp by a split ring. Physics lives in Lanyard; this only renders.
 */
export const BadgeCard: React.FC<BadgeCardProps> = ({ dimensions, textures, environment, ...groupProps }) => {
  const geometries = useMemo(() => createGeometries(dimensions), [dimensions]);
  const materials = useMemo(() => {
    // Bound explicitly so envMapIntensity applies; together with the lights this sums to ~1 for true colors.
    // The polygon offset draws the printed faces over the card body they lie on, even where depth is coarse.
    const face = (map: THREE.Texture) =>
      new THREE.MeshPhysicalMaterial({
        map,
        roughness: 0.42,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
        envMap: environment,
        envMapIntensity: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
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
  // The sleeve is clear: pointer events on it go to whatever shows through (see seesThrough in Lanyard).
  const sleeve = { sleeve: true };

  return (
    <group {...groupProps}>
      <group position={[0, dimensions.cardCenterY, 0]}>
        <mesh geometry={geometries.body} material={materials.edge} castShadow />
        <mesh geometry={geometries.face} material={materials.front} position={[0, 0, faceOffset]} />
        <mesh geometry={geometries.face} material={materials.back} position={[0, 0, -faceOffset]} rotation={[0, Math.PI, 0]} />
      </group>
      <mesh geometry={geometries.holder} material={materials.holder} position={[0, 0, holderOffset]} renderOrder={1} userData={sleeve} />
      <mesh
        geometry={geometries.holder}
        material={materials.holder}
        position={[0, 0, -holderOffset]}
        rotation={[0, Math.PI, 0]}
        renderOrder={1}
        userData={sleeve}
      />
      <group position={[0, dimensions.splitRingY, 0]} rotation={[0, SPLIT_RING_TURN, 0]}>
        {[-1, 1].map((turn) => (
          <mesh key={turn} geometry={geometries.splitRing} material={materials.metal} position={[0, 0, turn * SPLIT_RING_WIRE * 0.9]} castShadow />
        ))}
      </group>
      <group position={[0, dimensions.claspY, 0]}>
        <mesh geometry={geometries.claw} material={materials.metal} castShadow />
        <mesh geometry={geometries.trigger} material={materials.metal} castShadow />
        <mesh geometry={geometries.barrel} material={materials.metal} castShadow />
      </group>
    </group>
  );
};
