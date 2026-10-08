import React, { Suspense, useEffect, useLayoutEffect, useMemo, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import type { BadgeEntry, BadgeOrientation } from '@/content/badges';
import { BADGE_DIMENSIONS, SEGMENT_COUNT, SEGMENT_LENGTH } from './dimensions';
import { Lanyard, PHYSICS_STEP, type BadgeTelemetry, type LanyardTextures } from './Lanyard';
import { createHolderTexture, createLanyardTexture, createPlaceholderFront, createSpecBack } from './textures';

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
/** Distance from a lanyard's anchor down to the bottom edge of the tallest hanging badge. */
const HANGING_LENGTH =
  SEGMENT_COUNT * SEGMENT_LENGTH + Math.max(...Object.values(BADGE_DIMENSIONS).map((d) => d.pivotY + d.holderHeight / 2));
/** Anchors sit just above the top edge so the strap enters the frame from outside. */
const ANCHOR_CLEARANCE = 0.5;
const BOTTOM_MARGIN = 1.7;
const MIN_VISIBLE_HEIGHT = HANGING_LENGTH - ANCHOR_CLEARANCE + BOTTOM_MARGIN;

interface WallLayout {
  cameraZ: number;
  /** Anchor x positions: rows[k] holds the slots of badges 0..k when k + 1 badges hang. */
  rows: number[][];
  depthStep: number;
  restY: number;
  parkY: number;
}

/** Centers a row of badges with the given sleeve widths and gap between neighbours (negative overlaps). */
function rowPositions(widths: number[], gap: number): number[] {
  const xs = [0];
  for (let i = 1; i < widths.length; i++) {
    xs.push(xs[i - 1] + (widths[i - 1] + widths[i]) / 2 + gap);
  }
  const center = (xs[0] - widths[0] / 2 + xs[xs.length - 1] + widths[widths.length - 1] / 2) / 2;
  return xs.map((x) => x - center);
}

/**
 * Fits the camera so the full row of badges is visible. On narrow screens the badges overlap and hang
 * at different depths, newest in front, instead of shrinking until they are unreadable.
 */
function computeLayout(width: number, height: number, badges: BadgeEntry[]): WallLayout {
  const aspect = width / Math.max(height, 1);
  const narrow = aspect < 0.9;
  const gap = narrow ? -0.8 : 0.6;
  const margin = narrow ? 0.45 : 1.6;
  const widths = badges.map((badge) => BADGE_DIMENSIONS[badge.orientation].holderWidth);
  const rows = widths.map((_, i) => rowPositions(widths.slice(0, i + 1), gap));
  const full = rows[rows.length - 1];
  const wallWidth = full[full.length - 1] + widths[widths.length - 1] / 2 - (full[0] - widths[0] / 2) + margin;
  const visibleHeight = Math.max(MIN_VISIBLE_HEIGHT, wallWidth / aspect);
  const top = visibleHeight / 2;
  return {
    cameraZ: top / TAN_HALF_FOV,
    rows,
    depthStep: narrow ? 0.3 : 0.08,
    restY: top + ANCHOR_CLEARANCE,
    // Just high enough that parked badges and their shadows on the wall stay out of view.
    parkY: top + HANGING_LENGTH + 2,
  };
}

/** Active badges are centered as a row; parked ones wait directly above the slot they will drop into. */
function anchorTarget(layout: WallLayout, index: number, activeCount: number): THREE.Vector3Tuple {
  const active = index < activeCount;
  const row = layout.rows[active ? activeCount - 1 : index];
  return [row[index], active ? layout.restY : layout.parkY, index * layout.depthStep];
}

/** Relief of the lanyard fabric's ribs, one strap width square; lights every printed strap. */
const WEAVE_URL = '/badges/lanyard-weave.webp';

function useBadgeTextures(badges: BadgeEntry[]): LanyardTextures[] {
  const gl = useThree((state) => state.gl);
  const imageUrls = useMemo(
    () => [
      WEAVE_URL,
      ...badges.flatMap((badge) => [
        ...(badge.artwork.kind === 'photo' ? [badge.artwork.front, ...(badge.artwork.back ? [badge.artwork.back] : [])] : []),
        ...(badge.lanyard.print ? [badge.lanyard.print] : []),
      ]),
    ],
    [badges],
  );
  const images = useLoader(THREE.TextureLoader, imageUrls);

  const generated = useMemo(() => {
    const holders = new Map<BadgeOrientation, THREE.CanvasTexture>();
    const holderFor = (orientation: BadgeOrientation) => {
      let holder = holders.get(orientation);
      if (!holder) {
        holder = createHolderTexture(BADGE_DIMENSIONS[orientation]);
        holders.set(orientation, holder);
      }
      return holder;
    };
    const perBadge = badges.map((badge) => {
      const dimensions = BADGE_DIMENSIONS[badge.orientation];
      const { artwork } = badge;
      const placeholder = artwork.kind === 'placeholder';
      return {
        band: badge.lanyard.print ? null : createLanyardTexture(badge),
        holder: holderFor(badge.orientation),
        front: placeholder ? createPlaceholderFront(badge, dimensions) : null,
        back: placeholder || !artwork.back ? createSpecBack(badge, dimensions, placeholder) : null,
      };
    });
    return { holders: [...holders.values()], perBadge };
  }, [badges]);

  useEffect(
    () => () => {
      generated.holders.forEach((holder) => holder.dispose());
      generated.perBadge.forEach((textures) => [textures.band, textures.front, textures.back].forEach((texture) => texture?.dispose()));
    },
    [generated],
  );

  return useMemo(() => {
    const anisotropy = gl.capabilities.getMaxAnisotropy();
    const imageByUrl = new Map(imageUrls.map((url, i) => [url, images[i]]));
    const weave = imageByUrl.get(WEAVE_URL);
    if (!weave) {
      throw new Error('Missing lanyard weave texture');
    }
    images.forEach((texture) => {
      // The weave is relief, not color.
      texture.colorSpace = texture === weave ? THREE.NoColorSpace : THREE.SRGBColorSpace;
      texture.anisotropy = anisotropy;
    });
    weave.wrapS = THREE.RepeatWrapping;
    return badges.map((badge, i) => {
      const own = generated.perBadge[i];
      const { artwork, lanyard } = badge;
      const front = artwork.kind === 'photo' ? imageByUrl.get(artwork.front) : own.front;
      const back = artwork.kind === 'photo' && artwork.back ? imageByUrl.get(artwork.back) : own.back;
      const band = lanyard.print ? imageByUrl.get(lanyard.print) : own.band;
      if (!front || !back || !band) {
        throw new Error(`Missing textures for badge ${badge.id}`);
      }
      // The strap's u counts strap widths; a tile spans as many as its proportions say.
      const { width, height } = band.image as { width: number; height: number };
      band.wrapS = THREE.RepeatWrapping;
      band.repeat.set(height / width, 1);
      return { front, back, holder: own.holder, band, weave };
    });
  }, [badges, generated, gl, imageUrls, images]);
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
  const layout = useMemo(() => computeLayout(width, height, badges), [width, height, badges]);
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
          dimensions={BADGE_DIMENSIONS[badge.orientation]}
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
      {/* Stepping before the default frame priority lets each Lanyard pose its strap from this frame's physics. */}
      <Physics gravity={[0, -40, 0]} timeStep={PHYSICS_STEP} interpolate updatePriority={-1} numSolverIterations={8}>
        <Wall {...props} />
      </Physics>
    </Suspense>
  </Canvas>
);

export default BadgeWall;
