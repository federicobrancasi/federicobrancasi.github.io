import React, { Suspense, useEffect, useLayoutEffect, useMemo, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import type { BadgeEntry } from '@/content/badges';
import { HOLDER_HEIGHT, HOLDER_WIDTH, JOINT_Y, SEGMENT_COUNT, SEGMENT_LENGTH } from './dimensions';
import { Lanyard, type BadgeTelemetry, type LanyardTextures } from './Lanyard';
import { createHolderTexture, createLanyardTexture, createPlaceholderBack, createPlaceholderFront } from './textures';

export interface BadgeWallProps {
  badges: BadgeEntry[];
  /** How many badges currently hang in view; the rest wait above the viewport. */
  activeCount: number;
  reducedMotion: boolean;
  telemetry: MutableRefObject<BadgeTelemetry>;
  onFocus: (index: number) => void;
}

const FOV = 25;
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** Distance from a lanyard's anchor down to the bottom edge of its hanging badge. */
const HANGING_LENGTH = SEGMENT_COUNT * SEGMENT_LENGTH + JOINT_Y + HOLDER_HEIGHT / 2;
/** Anchors sit just above the top edge so the strap enters the frame from outside. */
const ANCHOR_CLEARANCE = 0.5;
const BOTTOM_MARGIN = 1.7;
const MIN_VISIBLE_HEIGHT = HANGING_LENGTH - ANCHOR_CLEARANCE + BOTTOM_MARGIN;

interface WallLayout {
  cameraZ: number;
  spacing: number;
  depthStep: number;
  restY: number;
  parkY: number;
}

/**
 * Fits the camera so the full row of badges is visible. On narrow screens the badges overlap and hang
 * at different depths, newest in front, instead of shrinking until they are unreadable.
 */
function computeLayout(width: number, height: number, count: number): WallLayout {
  const aspect = width / Math.max(height, 1);
  const narrow = aspect < 0.9;
  const spacing = narrow ? 1.05 : 2.35;
  const margin = narrow ? 0.5 : 1.6;
  const wallWidth = (count - 1) * spacing + HOLDER_WIDTH + margin;
  const visibleHeight = Math.max(MIN_VISIBLE_HEIGHT, wallWidth / aspect);
  const top = visibleHeight / 2;
  return {
    cameraZ: top / TAN_HALF_FOV,
    spacing,
    depthStep: narrow ? 0.3 : 0.08,
    restY: top + ANCHOR_CLEARANCE,
    // High enough that parked badges' shadows stay out of view too.
    parkY: top + HANGING_LENGTH + 3,
  };
}

/** Active badges are centered as a row; parked ones wait directly above the slot they will drop into. */
function anchorTarget(layout: WallLayout, index: number, activeCount: number): THREE.Vector3Tuple {
  const active = index < activeCount;
  const slots = active ? activeCount : index + 1;
  return [(index - (slots - 1) / 2) * layout.spacing, active ? layout.restY : layout.parkY, index * layout.depthStep];
}

function useBadgeTextures(badges: BadgeEntry[]): LanyardTextures[] {
  const gl = useThree((state) => state.gl);
  const photoUrls = useMemo(
    () => badges.flatMap((badge) => (badge.artwork.kind === 'photo' ? [badge.artwork.front, badge.artwork.back] : [])),
    [badges],
  );
  const photos = useLoader(THREE.TextureLoader, photoUrls);

  const generated = useMemo(() => {
    const holder = createHolderTexture();
    const perBadge = badges.map((badge) => ({
      band: createLanyardTexture(badge),
      front: badge.artwork.kind === 'placeholder' ? createPlaceholderFront(badge) : null,
      back: badge.artwork.kind === 'placeholder' ? createPlaceholderBack(badge) : null,
    }));
    return { holder, perBadge };
  }, [badges]);

  useEffect(
    () => () => {
      generated.holder.dispose();
      generated.perBadge.forEach((textures) => [textures.band, textures.front, textures.back].forEach((texture) => texture?.dispose()));
    },
    [generated],
  );

  return useMemo(() => {
    const anisotropy = gl.capabilities.getMaxAnisotropy();
    photos.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = anisotropy;
    });
    const photoByUrl = new Map(photoUrls.map((url, i) => [url, photos[i]]));
    return badges.map((badge, i) => {
      const own = generated.perBadge[i];
      const front = badge.artwork.kind === 'photo' ? photoByUrl.get(badge.artwork.front) : own.front;
      const back = badge.artwork.kind === 'photo' ? photoByUrl.get(badge.artwork.back) : own.back;
      if (!front || !back) {
        throw new Error(`Missing textures for badge ${badge.id}`);
      }
      return { front, back, holder: generated.holder, band: own.band };
    });
  }, [badges, generated, gl, photoUrls, photos]);
}

/**
 * Image-based lighting without HDR files: a few bright strips (like studio softboxes) baked into a PMREM
 * environment. It lights the metal clips and holders through scene.environment, and is also returned so
 * printed card faces can bind it with a lower intensity: three.js ignores material.envMapIntensity for
 * scene.environment, which would otherwise wash out the photographed colors.
 */
function useStudioEnvironment(): THREE.Texture | null {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color('#141414');
    const strip = new THREE.PlaneGeometry(1, 1);
    const materials: THREE.Material[] = [];
    const lights: Array<[number, THREE.Vector3Tuple, THREE.Vector3Tuple, THREE.Vector3Tuple]> = [
      [2, [0, -1, 5], [0, 0, Math.PI / 3], [100, 0.1, 1]],
      [3, [-1, -1, 1], [0, 0, Math.PI / 3], [100, 0.1, 1]],
      [3, [1, 1, 1], [0, 0, Math.PI / 3], [100, 0.1, 1]],
      [10, [-10, 0, 14], [0, Math.PI / 2, Math.PI / 3], [100, 10, 1]],
    ];
    for (const [intensity, position, rotation, scale] of lights) {
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFFFFF').multiplyScalar(intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      });
      materials.push(material);
      const mesh = new THREE.Mesh(strip, material);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.scale.set(...scale);
      studio.add(mesh);
    }
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = pmrem.fromScene(studio, 0.02);
    scene.environment = environment.texture;
    setTexture(environment.texture);
    return () => {
      scene.environment = null;
      setTexture(null);
      environment.dispose();
      pmrem.dispose();
      strip.dispose();
      materials.forEach((material) => material.dispose());
    };
  }, [gl, scene]);

  return texture;
}

const Wall: React.FC<BadgeWallProps> = ({ badges, activeCount, reducedMotion, telemetry, onFocus }) => {
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const layout = useMemo(() => computeLayout(width, height, badges.length), [width, height, badges.length]);
  const textures = useBadgeTextures(badges);
  const environment = useStudioEnvironment();

  useLayoutEffect(() => {
    camera.position.set(0, 0, layout.cameraZ);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, layout.cameraZ]);

  return (
    <>
      {badges.map((badge, index) => (
        <Lanyard
          key={badge.id}
          index={index}
          target={anchorTarget(layout, index, activeCount)}
          parkY={layout.parkY}
          textures={textures[index]}
          environment={environment}
          reducedMotion={reducedMotion}
          telemetry={telemetry}
          onFocus={onFocus}
        />
      ))}
    </>
  );
};

/**
 * The 3D badge wall: lanyards with physics, studio lighting and a soft shadow on the wall behind.
 * Tone mapping is off (flat) and the lights add up to ~1, so photographed badges keep their real colors.
 */
const BadgeWall: React.FC<BadgeWallProps> = (props) => (
  <Canvas
    flat
    shadows="variance"
    dpr={[1, 2]}
    gl={{ antialias: true, alpha: true }}
    camera={{ position: [0, 0, 16], fov: FOV }}
    style={{ touchAction: 'pan-y' }}
    aria-hidden="true"
  >
    <ambientLight intensity={Math.PI * 0.3} />
    <directionalLight
      castShadow
      position={[-3.5, 4.5, 9]}
      intensity={0.75}
      shadow-mapSize={[1024, 1024]}
      shadow-radius={14}
      shadow-blurSamples={20}
      shadow-bias={-0.0004}
      shadow-camera-left={-10}
      shadow-camera-right={10}
      shadow-camera-top={10}
      shadow-camera-bottom={-10}
      shadow-camera-near={1}
      shadow-camera-far={40}
    />
    <mesh position={[0, 0, -1.4]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <shadowMaterial transparent opacity={0.13} />
    </mesh>
    <Suspense fallback={null}>
      <Physics gravity={[0, -40, 0]} timeStep={1 / 60} interpolate>
        <Wall {...props} />
      </Physics>
    </Suspense>
  </Canvas>
);

export default BadgeWall;
