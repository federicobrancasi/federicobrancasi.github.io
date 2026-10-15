import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { runtimeText, tone, type Film } from './films';
import type { Scope } from './scope';
import { clamp, easeInOut, loadImage, pad3, TAU } from './util';

/** A DVD keep case, 135 × 190 × 14 mm (a unit is 10 cm). The printed sleeve stops just short of the edges. */
export const CASE = { w: 1.35, h: 1.9, d: 0.14 };
export const PRINT = { w: CASE.w - 0.035, h: CASE.h - 0.045, d: CASE.d - 0.03 };

export type Font = (size: number) => string;

/** The inside of a case: its frame lines, the disc's well and hub, the hub's teeth, the clips, and the note on the front. */
export interface InsideInk {
  bg: string;
  line: string;
  well: string;
  hub: string;
  teeth: string;
  block: string;
  text: string;
}

/** How a case's sleeve and insides are printed. */
export interface PrintStyle {
  bg: string;
  ink: string;
  dim: string;
  title: Font;
  serif: Font;
  mono: Font;
  inside?: Partial<InsideInk>;
  /** Draws the spine on a canvas w × h, the title running top to bottom. */
  spine(g: CanvasRenderingContext2D, w: number, h: number, film: Film): void;
  /** Cases printed in this style leave their backs plain. */
  plainBack?: boolean;
}

const INSIDE: InsideInk = {
  bg: '#121214',
  line: 'rgba(255,255,255,0.07)',
  well: '#0c0c0e',
  hub: '#2c2c31',
  teeth: '#46464d',
  block: '#2a2a2f',
  text: 'rgba(255,255,255,0.18)',
};

type Side = 'front' | 'back';

/** A case that opens: a back tray and a front tray, joined by the spine. */
export interface DvdCase {
  readonly object: THREE.Group;
  /** The printed card: its front, back and spine. */
  readonly sleeve: {
    front: THREE.MeshPhysicalMaterial;
    back: THREE.MeshPhysicalMaterial;
    spine: THREE.MeshPhysicalMaterial;
  };
  /** The meshes of black plastic (both trays and the spine), which share one material until given their own. */
  readonly shells: THREE.Mesh[];
  readonly insides: { side: Side; material: THREE.MeshStandardMaterial }[];
  /** The film it's printed with. */
  readonly film: Film | null;
  readonly printsBack: boolean;
  setFilm(film: Film): void;
  /** Prints it again in the current style. */
  restyle(): void;
  /** Poses it from closed (0) to open flat (1); the disc lifts and turns as it opens. */
  setOpen(t: number, dt?: number): void;
  /** How far left the open case reaches beyond the closed one, to keep it centred while it opens. */
  openShift(t: number): number;
}

export interface Printing {
  /** The poster on a case's front, small. */
  cover(film: Film): THREE.Texture;
  spine(film: Film): THREE.Texture;
  /** The full poster, cropped to the sleeve, for the case you look at. */
  sharp(film: Film): Promise<THREE.Texture>;
  createCase(options?: { back?: boolean }): DvdCase;
  /** Prints every case again in the current style, and lets go of what was printed in any other. */
  restyle(): void;
}

/** Textures by key, the least recently used let go of beyond `limit`. */
function shelf(limit = Infinity) {
  const items = new Map<string, THREE.Texture>();
  return {
    get(key: string, make: () => THREE.Texture): THREE.Texture {
      let texture = items.get(key);
      if (texture) {
        items.delete(key);
      } else {
        texture = make();
      }
      items.set(key, texture);
      if (items.size > limit) {
        const [oldest, old] = items.entries().next().value;
        items.delete(oldest);
        old.dispose();
      }
      return texture;
    },
    release(match: (key: string) => boolean) {
      for (const [key, texture] of items) {
        if (match(key)) {
          items.delete(key);
          texture.dispose();
        }
      }
    },
  };
}

function canvasTexture(
  width: number,
  height: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void | Promise<void>,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const result = draw(canvas.getContext('2d'), canvas.width, canvas.height);
  if (result instanceof Promise) {
    result.then(
      () => {
        texture.needsUpdate = true;
      },
      () => {},
    );
  }
  return texture;
}

function wrap(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return line ? [...lines, line] : lines;
}

/** Sets `font` at the largest size from `size` down (to `min`) at which `text` fits `width`, and returns that size. */
export function fitFont(g: CanvasRenderingContext2D, text: string, font: Font, size: number, width: number, min = 6): number {
  while (size > min) {
    g.font = font(size);
    if (g.measureText(text).width <= width) {
      break;
    }
    size -= 0.5;
  }
  return size;
}

function setMap(material: THREE.MeshStandardMaterial, map: THREE.Texture | null) {
  if (!material.map !== !map) {
    material.needsUpdate = true;
  }
  material.map = map;
}

/**
 * The printed parts of the page's cases and the cases themselves, made for one page and let go of with it. `style()`
 * names the style in `styles` that cases are printed in now.
 */
export function createPrinting(scope: Scope, styles: Readonly<Record<string, PrintStyle>>, style: () => string): Printing {
  const made: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(thing: T): T => {
    made.push(thing);
    return thing;
  };
  // Covers and spines are kept for every film, as the tray shows them all; a page shows one film's back and disc at a
  // time, so only the last few are.
  const textures = shelf();
  const recent = shelf(6);

  const coverTexture = (film: Film) =>
    textures.get(`cover|*|${film.id}`, () =>
      canvasTexture(256, (256 * PRINT.h) / PRINT.w, async (g, w, h) => {
        g.fillStyle = '#111';
        g.fillRect(0, 0, w, h);
        const image = await loadImage(film.thumb);
        const scale = Math.max(w / image.width, h / image.height);
        g.drawImage(image, (w - image.width * scale) / 2, (h - image.height * scale) / 2, image.width * scale, image.height * scale);
      }),
    );

  const spineTexture = (film: Film, name: string) =>
    textures.get(`spine|${name}|${film.id}`, () =>
      canvasTexture(72, (72 * PRINT.h) / PRINT.d, (g, w, h) => styles[name].spine(g, w, h, film)),
    );

  /** The back: number, title, credits, the description, a spec block and a barcode. */
  const backTexture = (film: Film, name: string) =>
    recent.get(`back|${name}|${film.id}`, () =>
      canvasTexture(560, (560 * PRINT.h) / PRINT.w, (g, w, h) => {
        const s = styles[name];
        const m = w * 0.075;
        g.fillStyle = s.bg;
        g.fillRect(0, 0, w, h);
        const band = g.createLinearGradient(0, 0, 0, h * 0.55);
        band.addColorStop(0, tone(film, 0.3, 0.6));
        band.addColorStop(1, 'rgba(20,20,22,0)');
        g.fillStyle = band;
        g.fillRect(0, 0, w, h * 0.55);
        g.textBaseline = 'top';
        g.fillStyle = s.dim;
        g.font = s.mono(w * 0.024);
        g.fillText(`No. ${film.no}`, m, m + w * 0.03);
        g.fillStyle = s.ink;
        let size = w * 0.115;
        g.font = s.serif(size);
        let lines = wrap(g, film.title, w - 2 * m);
        while (lines.length > 2 && size > w * 0.06) {
          size -= 2;
          g.font = s.serif(size);
          lines = wrap(g, film.title, w - 2 * m);
        }
        let y = m + w * 0.09;
        for (const line of lines.slice(0, 2)) {
          g.fillText(line, m, y);
          y += size * 1.02;
        }
        y += w * 0.03;
        g.fillStyle = s.dim;
        g.font = s.mono(w * 0.022);
        g.fillText([film.directors.join(' & '), film.year, runtimeText(film.runtime)].filter(Boolean).join('  ·  ').toUpperCase(), m, y);
        y += w * 0.07;
        g.fillStyle = s.ink;
        g.font = `italic 400 ${w * 0.042}px "Instrument Serif"`;
        for (const line of wrap(g, film.description, w - 2 * m).slice(0, 6)) {
          g.fillText(line, m, y);
          y += w * 0.052;
        }
        let sy = h - m - w * 0.26;
        g.font = s.mono(w * 0.02);
        const specs = [
          ['DIRECTED BY', film.directors.join(' & ')],
          ['GENRE', film.genres.join(', ')],
          ['COUNTRY', film.countries.join(', ')],
          ['FORMAT', 'DVD · KEEP CASE'],
        ];
        for (const [key, value] of specs) {
          g.fillStyle = s.dim;
          g.fillRect(m, sy, w * 0.5, 1);
          g.fillText(key, m, sy + w * 0.012);
          g.fillStyle = s.ink;
          g.fillText(value.toUpperCase().slice(0, 24), m + w * 0.17, sy + w * 0.012);
          sy += w * 0.05;
        }
        let seed = film.id * 7919;
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const bw = w * 0.26;
        const bh = w * 0.12;
        const bx = w - m - bw;
        const by = h - m - bh - w * 0.04;
        g.fillStyle = '#fff';
        g.fillRect(bx - w * 0.015, by - w * 0.015, bw + w * 0.03, bh + w * 0.07);
        g.fillStyle = '#111';
        for (let x = bx; x < bx + bw; ) {
          const width = (1 + Math.floor(random() * 3)) * w * 0.0028;
          if (random() > 0.4) {
            g.fillRect(x, by, width, bh);
          }
          x += width + w * 0.0028;
        }
        g.textAlign = 'center';
        g.font = s.mono(w * 0.019);
        g.fillText(`0 ${film.no}184 ${pad3((film.id * 37) % 1000)}`, bx + bw / 2, by + bh + w * 0.012);
      }),
    );

  const insideTexture = (side: Side, name: string) =>
    textures.get(`inside|${name}|${side}`, () =>
      canvasTexture(400, 563, (g, w, h) => {
        const ink = { ...INSIDE, ...styles[name].inside };
        g.fillStyle = ink.bg;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = ink.line;
        g.lineWidth = 3;
        g.strokeRect(10, 10, w - 20, h - 20);
        if (side === 'back') {
          const r = (0.6 / PRINT.w) * w;
          g.fillStyle = ink.well;
          g.beginPath();
          g.arc(w / 2, h / 2, r + 6, 0, TAU);
          g.fill();
          g.fillStyle = ink.hub;
          g.beginPath();
          g.arc(w / 2, h / 2, 28, 0, TAU);
          g.fill();
          for (let i = 0; i < 12; i++) {
            g.save();
            g.translate(w / 2, h / 2);
            g.rotate((i / 12) * TAU);
            g.fillStyle = ink.teeth;
            g.fillRect(14, -2.5, 11, 5);
            g.restore();
          }
        } else {
          g.fillStyle = ink.block;
          for (const y of [70, h - 70]) {
            g.fillRect(w / 2 - 34, y - 7, 68, 14);
          }
          g.fillStyle = ink.text;
          g.font = '500 12px "IBM Plex Mono"';
          g.textAlign = 'center';
          g.fillText('FROM THE COLLECTION OF', w / 2, h / 2 - 10);
          g.fillText('FEDERICO BRANCASI', w / 2, h / 2 + 12);
        }
      }),
    );

  /** The disc's printed face: the poster in a circle, the clear ring round the hole, the title. */
  const discTexture = (film: Film) =>
    recent.get(`disc|*|${film.id}`, () =>
      canvasTexture(512, 512, async (g, w) => {
        const r = w / 2;
        const image = await loadImage(film.poster);
        g.save();
        g.beginPath();
        g.arc(r, r, r, 0, TAU);
        g.clip();
        const scale = Math.max(w / image.width, w / image.height);
        g.drawImage(image, r - (image.width * scale) / 2, r - image.height * scale * 0.42, image.width * scale, image.height * scale);
        const shade = g.createRadialGradient(r, r, r * 0.3, r, r, r);
        shade.addColorStop(0, 'rgba(0,0,0,0)');
        shade.addColorStop(1, 'rgba(0,0,0,0.35)');
        g.fillStyle = shade;
        g.fillRect(0, 0, w, w);
        g.lineWidth = 7;
        g.strokeStyle = 'rgba(214,218,224,0.95)';
        g.beginPath();
        g.arc(r, r, r - 3.5, 0, TAU);
        g.stroke();
        const ring = g.createRadialGradient(r, r, r * 0.12, r, r, r * 0.31);
        ring.addColorStop(0, '#cfd3d9');
        ring.addColorStop(0.8, '#9ea4ac');
        ring.addColorStop(1, 'rgba(158,164,172,0)');
        g.fillStyle = ring;
        g.beginPath();
        g.arc(r, r, r * 0.31, 0, TAU);
        g.fill();
        g.fillStyle = '#fff';
        g.shadowColor = 'rgba(0,0,0,0.75)';
        g.shadowBlur = 10;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const title = film.title.toUpperCase();
        fitFont(g, title, (s) => `500 ${s}px Oswald`, 30, w * 0.62, 12);
        g.fillText(title, r, w * 0.82);
        g.font = '500 15px "IBM Plex Mono"';
        g.fillText(`No. ${film.no}`, r, w * 0.17);
        g.restore();
        g.globalCompositeOperation = 'destination-out';
        g.beginPath();
        g.arc(r, r, r * 0.125, 0, TAU);
        g.fill();
      }),
    );

  // The full posters of the last few cases looked at.
  const sharp = new Map<number, { texture: THREE.Texture; ready: Promise<THREE.Texture> }>();
  const sharpCover = (film: Film) => {
    let entry = sharp.get(film.id);
    if (entry) {
      sharp.delete(film.id);
    } else {
      const texture = new THREE.Texture();
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      entry = {
        texture,
        ready: loadImage(film.poster).then((image) => {
          const aspect = image.width / image.height;
          const print = PRINT.w / PRINT.h;
          if (aspect < print) {
            texture.repeat.set(1, aspect / print);
            texture.offset.set(0, (1 - aspect / print) / 2);
          } else {
            texture.repeat.set(print / aspect, 1);
            texture.offset.set((1 - print / aspect) / 2, 0);
          }
          texture.image = image;
          texture.needsUpdate = true;
          return texture;
        }),
      };
    }
    sharp.set(film.id, entry);
    if (sharp.size > 10) {
      const [id, oldest] = sharp.entries().next().value;
      sharp.delete(id);
      oldest.texture.dispose();
    }
    return entry.ready;
  };

  // ------------------------------------------------ the case

  const geometries = {
    tray: keep(new RoundedBoxGeometry(CASE.w, CASE.h, CASE.d / 2, 3, 0.02)),
    spine: keep(new THREE.BoxGeometry(0.006, CASE.h - 0.01, CASE.d)),
    face: keep(new THREE.PlaneGeometry(PRINT.w, PRINT.h)),
    spineFace: keep(new THREE.PlaneGeometry(PRINT.d, PRINT.h)),
    inside: keep(new THREE.PlaneGeometry(CASE.w - 0.06, CASE.h - 0.06)),
    disc: keep(new THREE.CylinderGeometry(0.6, 0.6, 0.012, 96)),
  };
  const plastic = keep(new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 }));
  let holeMap: THREE.Texture | null = null;
  const cases: DvdCase[] = [];

  /** It's centred when closed, front facing +z and spine on the left (−x); opening swings the front over to the left. */
  const createCase = ({ back: printBack = true } = {}): DvdCase => {
    const { w, d } = CASE;
    const sleeve = () => keep(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.14 }));
    const front = sleeve();
    const back = sleeve();
    const spine = sleeve();
    if (!printBack) {
      back.color.set(0x161618);
    }
    const object = new THREE.Group();
    const shells: THREE.Mesh[] = [];
    const insides: DvdCase['insides'] = [];
    const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D, position: [number, number, number], rotationY = 0) => {
      const part = new THREE.Mesh(geometry, material);
      part.position.set(...position);
      part.rotation.y = rotationY;
      parent.add(part);
      return part;
    };
    const inside = (side: Side) => {
      const material = keep(new THREE.MeshStandardMaterial({ map: insideTexture(side, style()), roughness: 0.8 }));
      insides.push({ side, material });
      return material;
    };
    shells.push(mesh(geometries.tray, plastic, object, [0, 0, -d / 4]));
    mesh(geometries.face, back, object, [0, 0, -d / 2 - 0.0012], Math.PI);
    mesh(geometries.inside, inside('back'), object, [0, 0, 0.0008]);
    const spinePivot = new THREE.Group();
    spinePivot.position.set(-w / 2, 0, -d / 2);
    object.add(spinePivot);
    shells.push(mesh(geometries.spine, plastic, spinePivot, [-0.003, 0, d / 2]));
    mesh(geometries.spineFace, spine, spinePivot, [-0.0064, 0, d / 2], -Math.PI / 2);
    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, 0, d);
    spinePivot.add(frontPivot);
    shells.push(mesh(geometries.tray, plastic, frontPivot, [w / 2, 0, -d / 4]));
    mesh(geometries.face, front, frontPivot, [w / 2, 0, 0.0012]);
    mesh(geometries.inside, inside('front'), frontPivot, [w / 2, 0, -d / 2 - 0.0008], Math.PI);

    let film: Film | null = null;
    let disc: THREE.Group | null = null;
    let label: THREE.MeshStandardMaterial | null = null;
    let spin = 0;
    const makeDisc = () => {
      holeMap ??= keep(
        canvasTexture(128, 128, (g) => {
          g.fillStyle = '#fff';
          g.fillRect(0, 0, 128, 128);
          g.fillStyle = '#000';
          g.beginPath();
          g.arc(64, 64, 8, 0, TAU);
          g.fill();
        }),
      );
      label = keep(new THREE.MeshStandardMaterial({ roughness: 0.55, alphaTest: 0.5 }));
      const silver = keep(
        new THREE.MeshPhysicalMaterial({
          color: 0xdfe2e6,
          metalness: 1,
          roughness: 0.15,
          iridescence: 1,
          iridescenceIOR: 1.8,
          iridescenceThicknessRange: [250, 700],
          alphaMap: holeMap,
          alphaTest: 0.5,
        }),
      );
      const edge = keep(new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.25 }));
      disc = new THREE.Group();
      const body = new THREE.Mesh(geometries.disc, [edge, label, silver]);
      body.rotation.x = Math.PI / 2;
      disc.add(body);
      disc.position.z = 0.003;
      disc.visible = false;
      object.add(disc);
      if (film) {
        label.map = discTexture(film);
      }
    };
    const printStyle = () => {
      const name = style();
      setMap(back, printBack && !styles[name].plainBack ? backTexture(film, name) : null);
      setMap(spine, spineTexture(film, name));
    };

    const dvd: DvdCase = {
      object,
      sleeve: { front, back, spine },
      shells,
      insides,
      get film() {
        return film;
      },
      printsBack: printBack,
      setFilm(next) {
        film = next;
        setMap(front, coverTexture(next));
        printStyle();
        if (label) {
          setMap(label, discTexture(next));
        }
      },
      restyle() {
        const name = style();
        for (const { side, material } of insides) {
          setMap(material, insideTexture(side, name));
        }
        if (film) {
          printStyle();
        }
      },
      setOpen(t, dt = 0) {
        const o = easeInOut(clamp(t, 0, 1));
        spinePivot.rotation.y = (-o * Math.PI) / 2;
        frontPivot.rotation.y = (-o * Math.PI) / 2;
        if (t > 0.001 && !disc) {
          makeDisc();
        }
        if (!disc) {
          return;
        }
        disc.visible = t > 0.02;
        const lift = easeInOut(clamp((t - 0.55) / 0.45, 0, 1));
        spin += dt * 1.4 * lift;
        disc.position.z = 0.003 + 0.07 * lift;
        disc.rotation.z = spin;
      },
      openShift: (t) => (easeInOut(clamp(t, 0, 1)) * (CASE.w + CASE.d)) / 2,
    };
    cases.push(dvd);
    return dvd;
  };

  scope.defer(() => {
    const everything = () => true;
    textures.release(everything);
    recent.release(everything);
    for (const { texture } of sharp.values()) {
      texture.dispose();
    }
    sharp.clear();
    for (const thing of made.splice(0)) {
      thing.dispose();
    }
    cases.length = 0;
  });

  return {
    cover: coverTexture,
    spine: (film) => spineTexture(film, style()),
    sharp: sharpCover,
    createCase,
    restyle() {
      const name = style();
      for (const dvd of cases) {
        dvd.restyle();
      }
      const stale = (key: string) => {
        const printedIn = key.split('|')[1];
        return printedIn !== '*' && printedIn !== name;
      };
      textures.release(stale);
      recent.release(stale);
    },
  };
}
