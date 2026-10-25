import * as THREE from 'three';
import { N, vivid, type Film } from './films';
import { addGrain, createLayer } from './layer';
import { createOrbit } from './orbit';
import { createPrinting, fitFont, type DvdCase, type PrintStyle } from './printing';
import { createScope, type Scope } from './scope';
import {
  Painting,
  awayOf,
  createTray,
  discTexture,
  gateClient,
  grooves,
  keepGateClear,
  placeTray,
  ringGeometry,
  ringText,
  trayTexture,
  type Pose,
  type TrayContext,
  type TrayGeometry,
  type TrayKit,
  type TrayKnobs,
} from './tray';
import { TAU, easeInOut, f2, layout, lerp, prefersReducedMotion, span, type Layout } from './util';

// Nocturne: the films stand round a black tray in the site's own black. One white light hangs over the gate and the
// tray falls away into the dark around it. In the dark the eye sees no colour, so the films out there stand grey and
// dim: each one comes up in colour only as it passes under the light, and the one you point at lights up as if a torch
// were on it. Opening a film starts the projector: the trailer fades up out of the black and its colour spills onto
// the page. By day (the site's Light switch) it's the same tray in the badges' light, and away from the gate
// everything fades into the page as into a haze, where by night it falls into the dark.

export type Theme = 'dark' | 'light';

const NIGHT = '#0c0c0c';
const WHITE = '#ffffff';
const DAY_INK = '#0a0a0a';
// The page by day as the eye gets it: the badges' off-white under a grain multiplied in at DAY_GRAIN, which darkens it
// by half that on average. Keep both in step with the light theme's background and .grain in nocturne.css.
const DAY_PAGE = '#f5f4f0';
const DAY_GRAIN = 0.04;

/** The tray's look by night or by day: `marks` is the colour (r,g,b) of its marks, and the numbers how strong each kind is. */
interface TrayLook {
  plate: string;
  well: string;
  marks: string;
  lines: number;
  ticks: readonly [number, number];
  numbers: number;
  letters: number;
  cap: string;
  grooves: readonly [number, number];
  rings: number;
  name: number;
  dot: string;
  deck: string;
  turns: readonly [number, number];
  edge: string;
  wall: string;
  rib: string;
  tab: string;
}

// By night satin black with white marks, by day the same parts in the badges' off-white with near-black ones.
const TRAY: Record<Theme, TrayLook> = {
  dark: {
    plate: '#171717',
    well: '#0e0e0e',
    marks: '255,255,255',
    lines: 0.18,
    ticks: [0.9, 0.35],
    numbers: 0.55,
    letters: 0.92,
    cap: '#131313',
    grooves: [0.02, 0.012],
    rings: 0.22,
    name: 0.62,
    dot: WHITE,
    deck: '#111111',
    turns: [0.012, 0.035],
    edge: '#161616',
    wall: '#161616',
    rib: '#222222',
    tab: WHITE,
  },
  light: {
    plate: '#efeeea',
    well: '#e5e4df',
    marks: '10,10,10',
    lines: 0.16,
    ticks: [0.85, 0.3],
    numbers: 0.55,
    letters: 0.9,
    cap: '#ecebe7',
    grooves: [0.025, 0.015],
    rings: 0.2,
    name: 0.62,
    dot: DAY_INK,
    deck: '#e8e7e2',
    turns: [0.02, 0.05],
    edge: '#e2e1dc',
    wall: '#e2e1dc',
    rib: '#d2d1cc',
    tab: DAY_INK,
  },
};

// A case by day: white plastic, its back left plain. The room's lights are the same by day as by night, so a film at
// the gate looks the same in both; it's the case that is white by day, as near white as it can be without burning out.
const DAY_CASE = { plastic: new THREE.Color('#f6f5f1'), roughness: 0.45, back: new THREE.Color('#faf9f6') };

const inter = (weight: number) => (size: number) => `${weight} ${size}px Inter`;

/** A spine as quiet as the site: the number at the head, the title in Inter read from the foot, the year at the foot. */
function spineOf({ bg, number, year, title }: { bg: string; number: string; year: string; title: string }): PrintStyle['spine'] {
  return (g, w, h, film) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const turned = (x: number, y: number, draw: () => void) => {
      g.save();
      g.translate(x, y);
      g.rotate(-Math.PI / 2);
      draw();
      g.restore();
    };
    turned(w / 2, w * 0.9, () => {
      g.font = inter(500)(w * 0.22);
      g.fillStyle = number;
      g.fillText(film.no, 0, 0);
    });
    turned(w / 2, h - w * 0.85, () => {
      g.font = inter(400)(w * 0.22);
      g.fillStyle = year;
      g.fillText(String(film.year ?? ''), 0, 0);
    });
    const start = h - w * 1.7;
    const end = w * 1.85;
    turned(w / 2, start, () => {
      g.textAlign = 'left';
      g.fillStyle = title;
      fitFont(g, film.title, inter(600), w * 0.44, start - end);
      g.fillText(film.title, 0, w * 0.02);
    });
  };
}

const NOCTURNE: PrintStyle = {
  bg: NIGHT,
  ink: '#f5f5f5',
  dim: 'rgba(255,255,255,0.5)',
  title: inter(600),
  serif: inter(600),
  mono: inter(500),
  inside: { bg: '#0b0b0b', line: 'rgba(255,255,255,0.05)', well: '#050505', hub: '#202020', teeth: '#303030', block: '#1a1a1a', text: 'rgba(255,255,255,0.32)' },
  spine: spineOf({ bg: NIGHT, number: 'rgba(255,255,255,0.5)', year: 'rgba(255,255,255,0.4)', title: '#f5f5f5' }),
};

// By day the spine is in the page's off-white with near-black type, as by night it's in the page's black, and the
// inside is as white as the case. The fronts stay as they're printed, and the backs stay plain.
const STYLES: Readonly<Record<string, PrintStyle>> = {
  nocturne: NOCTURNE,
  nocturneLight: {
    ...NOCTURNE,
    bg: DAY_PAGE,
    ink: DAY_INK,
    dim: 'rgba(10,10,10,0.5)',
    inside: { bg: '#fdfdfb', line: 'rgba(0,0,0,0.07)', well: '#ecebe6', hub: '#dbdad4', teeth: '#c8c7c1', block: '#e8e7e1', text: 'rgba(0,0,0,0.38)' },
    spine: spineOf({ bg: DAY_PAGE, number: 'rgba(10,10,10,0.5)', year: 'rgba(10,10,10,0.4)', title: DAY_INK }),
    plainBack: true,
  },
};

// ---------------------------------------------------------------- shaders

// A case's front takes its poster's luminance and mixes back as much of the colour as uColour says, from 0 to 1.
const MONO_MAP = /* glsl */ `
#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	float monoTone = pow( max( dot( sampledDiffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-5 ), 1.0 / 2.2 );
	monoTone = mix( monoTone, smoothstep( 0.0, 1.0, monoTone ), 0.35 );
	sampledDiffuseColor.rgb = mix( vec3( pow( monoTone, 2.2 ) ), sampledDiffuseColor.rgb, uColour );
	diffuseColor *= sampledDiffuseColor;
#endif`;

// All of a case's light, its reflections and its gloss too, is scaled by uLit, so a case out of the light goes dark
// whole. By day uLit says instead how much of the case shows through the haze.
const DIM_FRAGMENT = /* glsl */ `
if ( uHaze > 0.5 ) outgoingLight = haze( outgoingLight, uLit );
else outgoingLight *= uLit;
#include <opaque_fragment>`;

// By day a part fades into the page: what it shows is mixed with the page's colour (in sRGB, as both meet the eye),
// and `seen` says how much of it is left.
const HAZE_PARS = /* glsl */ `
uniform float uHaze;
uniform vec3 uPage;
vec3 haze( vec3 light, float seen ) {
	vec3 shown = sRGBTransferOETF( vec4( light, 1.0 ) ).rgb;
	return sRGBTransferEOTF( vec4( mix( uPage, shown, seen ), 1.0 ) ).rgb;
}`;

// The light falls off round the gate's slot as a soft gaussian, POOL case heights wide: the tray's parts are darkened
// by it in their shaders, and the cases (by their slot) in place, so the two always agree. FLOOR is the dark, as the
// eye sees it: the falloff is reckoned in how bright things look, then turned into light (to the power GAMMA). By day
// FLOOR_DAY is how much of a thing still shows through the haze, far from the gate.
const POOL = 0.55;
const FLOOR = 0.24;
const FLOOR_DAY = 0.3;
const GAMMA = 2.2;

const LIGHT_VERTEX = /* glsl */ `
#include <begin_vertex>
vec4 trayPoint = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
	trayPoint = instanceMatrix * trayPoint;
#endif
vTrayPoint = vec2( cos( uSpin ) * trayPoint.x + sin( uSpin ) * trayPoint.z, cos( uSpin ) * trayPoint.z - sin( uSpin ) * trayPoint.x );`;

const LIGHT_FRAGMENT = /* glsl */ `
float gateDistance = distance( vTrayPoint, uGate );
float gateLight = mix( uFloor, 1.0, exp( -gateDistance * gateDistance * uFall ) );
if ( uHaze > 0.5 ) outgoingLight = haze( outgoingLight, gateLight );
else outgoingLight *= pow( gateLight, 2.2 );
#include <opaque_fragment>`;

// ---------------------------------------------------------------- the tray's numbers

// The hub is down in the bottom right corner, and the films come down from the top right, past the gate, to the bottom.
const DESK: TrayKnobs = { fov: 24, tilt: 45, hx: 1.04, hy: 1.06, cz: -1.46, rc: 1.55, h: 0.45, af: 145, gx: 0.54, gy: 0.43, fh: 0.4, lean: 0.32, arc: 0.36, turn: 0.3 };
// On a phone on its side, as on a desk, with the gate further right: the film's text takes the left of the window.
const SIDEWAYS: TrayKnobs = { ...DESK, gx: 0.6 };
const HAND: TrayKnobs = {
  fov: 30,
  tilt: 41,
  hx: 1.02,
  hy: 1.35,
  cz: -0.6,
  rc: 1,
  h: 0.3,
  af: 107,
  gx: 0.5,
  // On a short phone the gate goes lower, under the film's title.
  get gy() {
    return Math.min(0.78, 0.52 + Math.max(0, 740 - innerHeight) * 0.0015);
  },
  fh: 0.27,
  lean: 0.32,
  arc: 0.35,
  turn: 0.22,
};
// A tablet held upright: as on a phone, the film's text above and the tray below, the gate under the text.
const UPRIGHT: TrayKnobs = { ...HAND, gy: 0.52 };
const KNOBS: Record<Layout, TrayKnobs> = { desk: DESK, sideways: SIDEWAYS, phone: HAND, upright: UPRIGHT };

/** One of the tray's marks, in its colour by night or by day, `alpha` strong. */
const mark = (look: TrayLook, alpha: number) => `rgba(${look.marks},${alpha})`;

const kicker = (film: Film, text: string) => `No. <b>${film.no}</b> of ${N}<i>·</i>${text}`;

type Uniform<T> = { value: T };

/** A case's own light (0 to 1) and how much of its colour its front shows (0 to 1), and how it looks by night. */
interface Dressed {
  lit: Uniform<number>;
  colour: Uniform<number>;
  plastic: THREE.MeshPhysicalMaterial;
  back: THREE.MeshPhysicalMaterial;
  night: { plastic: THREE.Color; roughness: number; back: THREE.Color };
}

type PartName = 'edge' | 'wall' | 'rib' | 'tab';

export interface NocturneOptions {
  theme: Theme;
  /** Called when a Dark · Light button inside the page (`.mode button`) is pressed; the page changes on setTheme. */
  onThemeChange?: (theme: Theme) => void;
}

export interface NocturneHandle {
  /** Puts the page in the site's dark or light, with a cross-fade. */
  setTheme: (theme: Theme) => void;
  /** Takes the page down: every listener, timer, texture and the WebGL context go with it. */
  dispose: () => void;
}

/** Mounts the films page in `root`, which holds its markup (see FilmsScene). */
export function mountNocturne(root: HTMLElement, options: NocturneOptions): NocturneHandle {
  const scope = createScope(root);
  let setTheme: (theme: Theme) => void;
  try {
    setTheme = build(scope, options);
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return { setTheme, dispose: () => scope.dispose() };
}

function build(scope: Scope, options: NocturneOptions): (theme: Theme) => void {
  const { root, signal, $ } = scope;
  let theme = options.theme;

  const layer = createLayer(scope, { fov: () => KNOBS[layout()].fov, zIndex: 2, environment: 0.35 });
  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  const key = new THREE.DirectionalLight(0xffffff, 1.25);
  key.position.set(-500, 700, 900);
  const rim = new THREE.DirectionalLight(0xffffff, 0.35);
  rim.position.set(800, 150, 250);
  layer.scene.add(ambient, key, rim);
  scope.defer(() => {
    layer.scene.remove(ambient, key, rim);
    key.dispose();
    rim.dispose();
  });
  addGrain(scope);

  const printing = createPrinting(scope, STYLES, () => (theme === 'light' ? 'nocturneLight' : 'nocturne'));

  // ------------------------------------------------ the light over the gate, and the haze by day

  const haze = {
    uHaze: { value: theme === 'light' ? 1 : 0 },
    uPage: { value: new THREE.Vector3(...[1, 3, 5].map((i) => (parseInt(DAY_PAGE.slice(i, i + 2), 16) / 255) * (1 - DAY_GRAIN / 2))) },
  };
  const light = { uGate: { value: new THREE.Vector2() }, uFall: { value: 1 }, uFloor: { value: theme === 'light' ? FLOOR_DAY : FLOOR } };
  const turning: Uniform<number> = { value: 0 };
  const standing: Uniform<number> = { value: 0 };

  /** Puts a part of the tray under the light; `turns` if it's on the spinner, turning with the collection. */
  const underLight = <T extends THREE.Material>(material: T, turns = true): T => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, light, haze, { uSpin: turns ? turning : standing });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uSpin;\nvarying vec2 vTrayPoint;')
        .replace('#include <begin_vertex>', LIGHT_VERTEX);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nuniform vec2 uGate;\nuniform float uFall;\nuniform float uFloor;\nvarying vec2 vTrayPoint;${HAZE_PARS}`)
        .replace('#include <opaque_fragment>', LIGHT_FRAGMENT);
    };
    material.customProgramCacheKey = () => 'nocturne-light';
    return material;
  };

  // ------------------------------------------------ the cases in the dark, or in the haze

  const dressed = new Map<DvdCase, Dressed>();
  const own: THREE.Material[] = [];
  scope.defer(() => {
    for (const material of own.splice(0)) {
      material.dispose();
    }
  });

  /** Paints a dressed case for the light it's in: by day white plastic and a plain white back. */
  const paintCase = (state: Dressed) => {
    const day = theme === 'light';
    state.plastic.color.copy(day ? DAY_CASE.plastic : state.night.plastic);
    state.plastic.roughness = day ? DAY_CASE.roughness : state.night.roughness;
    state.back.color.copy(day ? DAY_CASE.back : state.night.back);
  };

  /**
   * Gives a case a light of its own. The first time, the case gets a plastic of its own (the cases share one), and every
   * part of it is patched to answer its light.
   */
  const dress = (dvd: DvdCase): Dressed => {
    const known = dressed.get(dvd);
    if (known) {
      return known;
    }
    const plastic = (dvd.shells[0].material as THREE.MeshPhysicalMaterial).clone();
    own.push(plastic);
    for (const shell of dvd.shells) {
      shell.material = plastic;
    }
    const { front, back, spine } = dvd.sleeve;
    const state: Dressed = {
      lit: { value: 1 },
      colour: { value: 0 },
      plastic,
      back,
      night: { plastic: plastic.color.clone(), roughness: plastic.roughness, back: back.color.clone() },
    };
    dressed.set(dvd, state);
    const patch = (material: THREE.Material, print: boolean) => {
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, haze, { uLit: state.lit });
        let fragment = shader.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uLit;${print ? '\nuniform float uColour;' : ''}${HAZE_PARS}`);
        if (print) {
          shader.uniforms.uColour = state.colour;
          fragment = fragment.replace('#include <map_fragment>', MONO_MAP);
        }
        shader.fragmentShader = fragment.replace('#include <opaque_fragment>', DIM_FRAGMENT);
      };
      material.customProgramCacheKey = () => (print ? 'nocturne-print' : 'nocturne-case');
      material.needsUpdate = true;
    };
    patch(front, true);
    for (const material of [plastic, back, spine, ...dvd.insides.map((inside) => inside.material)]) {
      patch(material, false);
    }
    paintCase(state);
    return state;
  };

  // Every case takes the light of its slot, or all of it under the pointer; it comes up in colour only right under the
  // light, so a turning tray flickers into colour one film at a time. By day what a case takes is how much of it shows
  // through the haze, reckoned as seen, so it isn't turned into light.
  const leaving = { lit: 1, colour: 1 };
  const place = (o: number, ctx: TrayContext, pose: Pose, dvd: DvdCase | null) => {
    placeTray(o, ctx, pose);
    const { g } = ctx;
    const slots = (g.Rc * TAU) / N / (POOL * g.h);
    const day = theme === 'light';
    const seen = lerp(day ? FLOOR_DAY : FLOOR, 1, Math.max(Math.exp(-0.5 * (o * slots) ** 2), ctx.hover));
    const lit = day ? seen : seen ** GAMMA;
    const amount = Math.max(Math.exp(-2 * o * o), 0.55 * ctx.hover);
    // The light is all in the shaders: the engine's own dimming is left at full.
    pose.light = 1;
    if (dvd) {
      const state = dress(dvd);
      state.lit.value = lit;
      state.colour.value = amount;
    } else {
      // The open film's case, as it was in its slot when it left for the page.
      leaving.lit = lit;
      leaving.colour = amount;
    }
  };

  // ------------------------------------------------ the tray

  /** The top of the tray: satin, a darker well for the slots between two hairlines, a tick and number before every slot, and each letter inside. */
  const plateTexture = (g: TrayGeometry, width: number) => {
    const { Rc, h } = g;
    const well = [Rc - 0.53 * h, Rc + 0.53 * h];
    return trayTexture(g, width, (c, { width: w, height, x, y, glyph, slots }) => {
      const look = TRAY[theme];
      c.fillStyle = look.plate;
      c.fillRect(0, 0, w, height);
      c.fillStyle = look.well;
      c.fillRect(0, y(well[0]), w, y(well[1]) - y(well[0]));
      c.fillStyle = mark(look, look.lines);
      c.fillRect(0, y(well[0]) - 1, w, 2);
      c.fillRect(0, y(well[1]) - 1, w, 2);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const { film, b, letter, first } of slots) {
        c.fillStyle = mark(look, look.ticks[first ? 0 : 1]);
        c.fillRect(x(b) - 1, y(well[1]), 2, y(Rc + (first ? 0.6 : 0.565) * h) - y(well[1]));
        glyph(b, Rc + 0.635 * h, () => {
          c.font = inter(500)(0.056 * h);
          c.fillStyle = mark(look, look.numbers);
          c.fillText(film.no, 0, 0);
        });
        if (first) {
          glyph(b, Rc - 0.6 * h, () => {
            c.font = inter(600)(0.115 * h);
            c.fillStyle = mark(look, look.letters);
            c.fillText(letter, 0, 0);
          });
        }
      }
    });
  };

  /** The hub's cap: finely turned, the collection's name set round its edge, and a point at its centre. */
  const hubTexture = (size: number) =>
    discTexture(size, (c, R) => {
      const look = TRAY[theme];
      c.fillStyle = look.cap;
      c.beginPath();
      c.arc(0, 0, R, 0, TAU);
      c.fill();
      grooves(c, R * 0.1, R * 0.8, Math.max(1.5, R / 240), look.marks, (r) => look.grooves[0] + look.grooves[1] * Math.sin(r * 0.37));
      c.strokeStyle = mark(look, look.rings);
      c.lineWidth = Math.max(1, size / 1100);
      for (const r of [0.965, 0.83]) {
        c.beginPath();
        c.arc(0, 0, R * r, 0, TAU);
        c.stroke();
      }
      ringText(c, `FEDERICO BRANCASI · ${N} FILMS · A TO Z · BRANCA.SI · `, R * 0.898, { font: inter(500)(size * 0.0155), color: mark(look, look.name), spacing: 1.45 });
      c.fillStyle = look.dot;
      c.beginPath();
      c.arc(0, 0, R * 0.035, 0, TAU);
      c.fill();
    });

  /** The deck between the slots and the hub, matte, turned. */
  const deckTexture = () =>
    new Painting(8, 256, (c, w, h) => {
      const look = TRAY[theme];
      c.fillStyle = look.deck;
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        c.fillStyle = mark(look, look.turns[y % 32 ? 0 : 1]);
        c.fillRect(0, y, w, 1);
      }
    });

  // The parts a change of light repaints or recolours, from the latest build.
  let parts: { textures: Painting[]; colours: Record<PartName, THREE.MeshPhysicalMaterial | THREE.MeshBasicMaterial> } | null = null;
  const buildTray = (kit: TrayKit) => {
    const { g, small, keep, env, print, physical, standard, mesh, around, tab, wide } = kit;
    const { h, rIn, rOut, stand } = g;
    const rHub = rIn - 0.5 * h;
    const wall = 0.2 * h;
    const look = TRAY[theme];
    const satin = (color: string, turns = true) =>
      underLight(physical({ color, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4, side: THREE.DoubleSide, ...env(0.3) }), turns);
    const edge = satin(look.edge);
    const plate = keep(plateTexture(g, wide()));
    const deck = keep(deckTexture());
    const hub = keep(hubTexture(small ? 1024 : 2048));
    mesh(kit.spinner, ringGeometry(rIn, rOut, small ? 448 : 672), underLight(physical({ map: print(plate), roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4, ...env(0.3) })));
    mesh(kit.spinner, ringGeometry(rHub, rIn, 256, -0.05 * h), underLight(standard({ map: print(deck), roughness: 0.6, ...env(0.25) })));
    mesh(kit.spinner, new THREE.CylinderGeometry(rIn, rIn, 0.05 * h, 256, 1, true), edge, -0.025 * h);
    mesh(kit.spinner, new THREE.CylinderGeometry(rHub, rHub, 0.12 * h, 256, 1, true), edge, 0.01 * h);
    mesh(kit.spinner, new THREE.CircleGeometry(rHub, 256).rotateX(-Math.PI / 2), underLight(standard({ map: print(hub), roughness: 0.45, ...env(0.3) })), 0.07 * h);
    const outer = satin(look.wall, false);
    const rib = satin(look.rib);
    mesh(kit.tray, new THREE.CylinderGeometry(rOut, rOut, wall, 448, 1, true), outer, -wall / 2);
    around(new THREE.BoxGeometry(0.012 * h, 0.08 * stand, 1.06 * h), rib, g.Rc, 0.04 * stand);
    const pointer = tab(look.tab, { length: 0.1 * h, half: 0.04 * h });
    parts = { textures: [plate, deck, hub], colours: { edge, wall: outer, rib, tab: pointer } };
  };
  const tray = createTray(scope, layer, { knobs: (which) => KNOBS[which], build: buildTray });

  // ------------------------------------------------ the page

  // On a phone the case at the gate keeps below the film's title, however many lines it takes.
  const info = $('.info');
  const spot = $('.spot');

  /**
   * The projector comes up: the trailer fades up out of the black (by day, out of the page), and its colour spills onto
   * the page round it.
   */
  let spill = '';
  const project = (screen: HTMLElement, r: number) => {
    const value = f2(r);
    if (value !== spill) {
      spill = value;
      root.style.setProperty('--nocturne-spill', value);
    }
    if (r >= 1) {
      screen.style.filter = '';
      screen.style.opacity = '';
      screen.style.transform = '';
      return;
    }
    const day = theme === 'light';
    screen.style.filter = day ? '' : `brightness(${value})`;
    screen.style.opacity = day ? value : '';
    screen.style.transform = `scale(${lerp(1.02, 1, r).toFixed(4)})`;
  };

  const orbit = createOrbit(scope, {
    layer,
    printing,
    measure() {
      const g = tray.measure();
      keepGateClear(g, info);
      return g;
    },
    place,
    range: [-26, 30],
    page: { duration: 1.5, spin: 0, rise: 40, lift: 140, tilt: 0.08, revealFrom: 0.6 },
    reveal: project,
    kicker,
    glow: vivid,
    start: 'Arrival',
    onFocus: (_film, g) => keepGateClear(g, info),
  });
  // The title's lines settle once the page has laid out at the new size.
  addEventListener(
    'resize',
    () =>
      requestAnimationFrame(() => {
        if (!scope.disposed) {
          keepGateClear(orbit.geometry, info);
        }
      }),
    { signal },
  );

  // After the tray's motion (in the orbit's frame): the tray turns with it, then its light follows.
  let spotAt = '';
  layer.onFrame(() => {
    const g = orbit.geometry;
    tray.update(g, orbit.position, awayOf(orbit.progress));
    turning.value = tray.spinner.rotation.y;
    light.uGate.value.set(g.Rc * Math.cos(g.focus), -g.Rc * Math.sin(g.focus));
    light.uFall.value = 1 / (2 * (POOL * g.h) ** 2);
    const p = orbit.progress;
    if (p > 0) {
      // On its way to the page the open film's case comes into the full light, and into its colour.
      const state = dress(orbit.hero);
      state.lit.value = lerp(leaving.lit, 1, easeInOut(span(p, 0, 0.62)));
      state.colour.value = Math.max(leaving.colour, easeInOut(span(p, 0.1, 0.6)));
    }
    const at = gateClient(g);
    const spotKey = `${Math.round(at.x)}px ${Math.round(at.y)}px`;
    if (spotKey !== spotAt) {
      spotAt = spotKey;
      spot.style.setProperty('--at', spotKey);
    }
  });
  // The light lives in uniforms the scene can't see: a change in them is a frame to draw.
  layer.watch((out) => {
    out.push(turning.value, light.uGate.value.x, light.uGate.value.y, light.uFall.value, light.uFloor.value, haze.uHaze.value);
    for (const state of dressed.values()) {
      out.push(state.lit.value, state.colour.value);
    }
  });

  // ------------------------------------------------ dark or light

  /** Puts the tray, its light and every case into the light the page is now in. */
  const retheme = () => {
    const day = theme === 'light';
    haze.uHaze.value = day ? 1 : 0;
    light.uFloor.value = day ? FLOOR_DAY : FLOOR;
    if (parts) {
      for (const texture of parts.textures) {
        texture.repaint();
      }
      for (const name of Object.keys(parts.colours) as PartName[]) {
        parts.colours[name].color.set(TRAY[theme][name]);
      }
    }
    printing.restyle();
    for (const state of dressed.values()) {
      paintCase(state);
    }
  };

  // Dark or light: the site's choice (see src/lib/theme.ts). The page's own buttons only report a press.
  const modes = [...root.querySelectorAll<HTMLButtonElement>('.mode button')];
  const setTheme = (next: Theme) => {
    if (next === theme || signal.aborted) {
      return;
    }
    const swap = () => {
      theme = next;
      root.dataset.theme = next;
      document.documentElement.dataset.nocturneTheme = next;
      for (const button of modes) {
        button.setAttribute('aria-pressed', String(button.dataset.mode === next));
      }
      retheme();
    };
    // A cross-fade takes the page from one light to the other, unless motion is to be kept down.
    if (document.startViewTransition && !prefersReducedMotion()) {
      document.startViewTransition(swap);
    } else {
      swap();
    }
  };
  for (const button of modes) {
    button.addEventListener(
      'click',
      () => {
        const next = button.dataset.mode === 'light' ? 'light' : 'dark';
        if (options.onThemeChange) {
          options.onThemeChange(next);
        } else {
          setTheme(next);
        }
      },
      { signal },
    );
  }
  return setTheme;
}
