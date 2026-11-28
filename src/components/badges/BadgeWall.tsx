import React, { Suspense, useEffect, useLayoutEffect, useMemo, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, events, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import type { BadgeEntry, BadgeOrientation } from '@/content/badges';
import { BADGE_DIMENSIONS } from './dimensions';
import { FOV, computeLayout, placeBadges, type Arrangement } from './layout';
import { Lanyard, ON_TOP_LAYER, PHYSICS_STEP, type BadgeTelemetry, type LanyardTextures } from './Lanyard';
import { createHolderTexture, createLanyardTexture, createPlaceholderFront, createSpecBack, createVisitorFront } from './textures';

export interface BadgeWallProps {
  badges: BadgeEntry[];
  /** How many badges currently hang in view; the rest wait above the viewport. */
  activeCount: number;
  reducedMotion: boolean;
  telemetry: MutableRefObject<BadgeTelemetry>;
  onFocus: (index: number) => void;
  /** Called when a badge is touched: clicked, tapped or grabbed (see Lanyard). */
  onTouch: (index: number) => void;
  /** How touches have arranged the hanging badges (see layout.ts). */
  arrangement: Arrangement;
  /** Whether the wall is on screen: off screen it doesn't draw or simulate. */
  active?: boolean;
  /** Called once the wall is drawn, with its textures in. */
  onReady?: () => void;
}

/** Relief of the lanyard fabric's ribs, one strap width square; lights every printed strap. */
const WEAVE_URL = '/badges/lanyard-weave.webp';

/**
 * How far the scene reaches in front of the wall (badges hanging forward or spinning) and behind it (the shadow plane).
 * The camera's depth range is fitted to it rather than three.js's default 0.1 to 1000: on phones the camera is 25 or
 * more units away, where the default left too little depth precision between the printed card faces and the card body
 * just behind them, and the white body flickered through the print.
 */
const SCENE_FRONT = 6;
const SCENE_BACK = 4;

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
      const drawn = artwork.kind !== 'photo';
      return {
        band: badge.lanyard.print ? null : createLanyardTexture(badge),
        holder: holderFor(badge.orientation),
        front: artwork.kind === 'visitor' ? createVisitorFront(badge, dimensions) : placeholder ? createPlaceholderFront(badge, dimensions) : null,
        back: drawn || !artwork.back ? createSpecBack(badge, dimensions, placeholder) : null,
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

/**
 * Draws the scene, then the badge on top (on ON_TOP_LAYER, see Lanyard) over it after clearing depth, so it shows in
 * front of every other badge even while it spins through them or hangs behind them. Shadows are drawn once per frame,
 * with every badge in them.
 */
function useLayeredRender(layered: boolean) {
  const gl = useThree((state) => state.gl);
  const raycaster = useThree((state) => state.raycaster);

  useLayoutEffect(() => {
    raycaster.layers.enableAll();
    gl.shadowMap.autoUpdate = false;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl, raycaster]);

  useFrame(({ gl, scene, camera }) => {
    gl.shadowMap.needsUpdate = true;
    camera.layers.set(0);
    gl.render(scene, camera);
    if (layered) {
      gl.autoClear = false;
      gl.clearDepth();
      camera.layers.set(ON_TOP_LAYER);
      gl.render(scene, camera);
      gl.autoClear = true;
      camera.layers.set(0);
    }
  }, 1);
}

const Wall: React.FC<BadgeWallProps> = ({ badges, activeCount, reducedMotion, telemetry, onFocus, onTouch, arrangement, onReady }) => {
  useEffect(() => onReady?.(), [onReady]);
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const layout = useMemo(() => computeLayout(width, height, badges), [width, height, badges]);
  const placement = useMemo(() => placeBadges(layout, activeCount, arrangement), [layout, activeCount, arrangement]);
  const textures = useBadgeTextures(badges);
  const environment = useStudioEnvironment();
  useLayeredRender(placement.onTop !== null);

  useLayoutEffect(() => {
    camera.position.set(0, 0, layout.cameraZ);
    camera.near = layout.cameraZ - SCENE_FRONT;
    camera.far = layout.cameraZ + SCENE_BACK;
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
          target={placement.targets[index]}
          parkY={layout.parkY}
          textures={textures[index]}
          environment={environment}
          reducedMotion={reducedMotion}
          telemetry={telemetry}
          collide={!layout.overlapping}
          onTop={placement.onTop === index}
          onFocus={onFocus}
          onTouch={onTouch}
        />
      ))}
    </>
  );
};

/** Lights reach every layer, and the shadows include the badge drawn on top (see useLayeredRender). */
function onEveryLayer(light: THREE.Light | null) {
  light?.layers.enableAll();
  light?.shadow?.camera.layers.enableAll();
}

/** Pointer events reach the badge drawn on top first, as it's seen (see useLayeredRender), then the rest by distance. */
function drawnFirst(hits: THREE.Intersection[]): THREE.Intersection[] {
  const onTop = hits.filter(({ object }) => object.layers.isEnabled(ON_TOP_LAYER));
  return onTop.length === 0 ? hits : [...onTop, ...hits.filter(({ object }) => !object.layers.isEnabled(ON_TOP_LAYER))];
}

const pointerEvents: typeof events = (store) => ({ ...events(store), filter: drawnFirst });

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
    events={pointerEvents}
    frameloop={props.active === false ? 'never' : 'always'}
    style={{ touchAction: 'pan-y' }}
    aria-hidden="true"
  >
    <ambientLight ref={onEveryLayer} intensity={Math.PI * 0.3} />
    <directionalLight
      ref={onEveryLayer}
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
      <Physics
        gravity={[0, -40, 0]}
        timeStep={PHYSICS_STEP}
        interpolate
        updatePriority={-1}
        numSolverIterations={8}
        paused={props.active === false}
      >
        <Wall {...props} />
      </Physics>
    </Suspense>
  </Canvas>
);

export default BadgeWall;
