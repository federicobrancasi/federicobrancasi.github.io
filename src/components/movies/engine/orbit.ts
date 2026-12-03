import * as THREE from 'three';
import { FILMS, N, creditsOf, runtimeText, slug, trailerFact, type Film } from './films';
import type { Layer } from './layer';
import { createPlayer, type PlayerStatus, type Progress } from './player';
import { CASE, type DvdCase, type Printing } from './printing';
import type { Scope } from './scope';
import { createDeck, createShuffler } from './shuffle';
import { createFullScreen } from './fullscreen';
import { awayOf, trayAngle, type Pose, type TrayContext, type TrayGeometry } from './tray';
import { TAU, clamp, clock, damp, easeInOut, esc, lerp, mod, span, spokenTime } from './util';

// The films' cases stand round the tray; the mouse wheel, a drag or the arrow keys turn it. Clicking a case opens the
// film's page: the case flies out of the tray and opens, the disc lifts out, and the trailer plays beside it.

/** How a film's page opens. */
export interface PageMotion {
  /** Seconds from the tray to the page. */
  duration: number;
  /** Whole turns the case makes on its way. */
  spin: number;
  /** How far (CSS pixels) the case rises, and comes towards you, on its way. */
  rise: number;
  lift: number;
  /** How far the open case leans back, in radians. */
  tilt: number;
  /** How far through the opening (0 to 1) the trailer's screen starts to come up. */
  revealFrom: number;
}

export interface OrbitOptions {
  layer: Layer;
  printing: Printing;
  /** The tray's geometry for the window as it is now, measured again whenever the window resizes. */
  measure(): TrayGeometry;
  /**
   * Places the case `o` films after the one at the gate (fractional while the tray turns). `dvd` is the case in its
   * slot, or null for the open film's case as it was in its slot when it left for the page.
   */
  place(o: number, ctx: TrayContext, pose: Pose, dvd: DvdCase | null): void;
  /** The first and last offsets from the gate whose cases can be in the window. */
  range: readonly [number, number];
  page: PageMotion;
  /** Brings the trailer's screen up, r from 0 to 1. */
  reveal(screen: HTMLElement, r: number): void;
  /** The line over a film's title. */
  kicker(film: Film, text: string): string;
  /** The film's colour, for its light on the page. */
  glow(film: Film): string;
  /** The film at the gate when the address names none. */
  start: string;
  /** A film has come to the gate. */
  onFocus?(film: Film, g: TrayGeometry): void;
}

export interface Orbit {
  readonly geometry: TrayGeometry;
  /** Where the tray has turned to, in films: the film at the gate is FILMS[mod(round(position), N)]. */
  readonly position: number;
  /** How far a film's page has opened: 0 is the tray, 1 the page. */
  readonly progress: number;
  /** The case of the film whose page is open. */
  readonly hero: DvdCase;
}

type Mode = 'still' | 'settle' | 'wheel' | 'drag' | 'coast' | 'run';

interface Slot {
  dvd: DvdCase;
  /** The slot's place round the tray, unwrapped: its film is FILMS[mod(n, N)]. */
  n: number;
  film: Film | null;
  hover: number;
  sharp: boolean;
}

interface Press {
  id: number;
  x: number;
  y: number;
  target: number;
  moved: number;
  samples: [number, number][];
  slot: Slot | null;
  angle: number;
  turned: number;
}

/** A change of film on an open page: the case turns round, and is printed again while its open edge faces you. */
interface Swap {
  t: number;
  film: Film;
  printed: boolean;
}

/** Pixels of mouse wheel a film. */
const WHEEL_PX = 70;
/** A press that moves less than this, in CSS pixels, is a click. */
const CLICK = 7;
/** How far in front of the page the open case stands. */
const DEPTH = 30;

const hash = (film: Film) => `#${slug(film)}`;

export function createOrbit(scope: Scope, options: OrbitOptions): Orbit {
  const { layer, printing, place, page: motionOfPage } = options;
  const { root, reduced, signal, $ } = scope;
  // In development ?slow=4 plays a film page's transitions four times slower, to look at them closely.
  const SLOW = import.meta.env.DEV ? Math.max(1, Number(new URLSearchParams(location.search).get('slow')) || 1) : 1;

  let g = options.measure();
  layer.onResize(() => {
    g = options.measure();
  });

  // ------------------------------------------------ the tray's cases

  const [first, last] = options.range;
  const size = last - first + 1;
  const slots: Slot[] = [];
  const slotOf = new Map<THREE.Object3D, Slot>();
  for (let k = 0; k < size; k++) {
    const dvd = printing.createCase({ back: false });
    dvd.object.rotation.order = 'ZYX';
    layer.scene.add(dvd.object);
    const slot: Slot = { dvd, n: NaN, film: null, hover: 0, sharp: false };
    slots.push(slot);
    slotOf.set(dvd.object, slot);
  }
  const pose: Pose = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1, light: 1, visible: true };
  const apply = (dvd: DvdCase, p: Pose) => {
    dvd.object.position.set(p.x, p.y, p.z);
    dvd.object.rotation.set(p.rx, p.ry, p.rz);
    dvd.object.scale.setScalar(Math.max(1e-3, p.scale));
    dvd.sleeve.front.color.setScalar(p.light);
    dvd.sleeve.spine.color.setScalar(p.light);
  };
  /** Gives a case the film's full poster, once it has loaded, if the case still shows the film and `still()` holds. */
  const sharpen = (dvd: DvdCase, film: Film, still: () => boolean = () => true) => {
    printing
      .sharp(film)
      .then((texture) => {
        if (!scope.disposed && dvd.film === film && still()) {
          dvd.sleeve.front.map = texture;
        }
      })
      .catch(() => undefined);
  };

  // ------------------------------------------------ the tray's motion

  const motion = { position: 0, target: 0, velocity: 0, mode: 'still' as Mode, coast: 0 };
  /** The place round the tray of the film `index` nearest where the tray is going. */
  const nearest = (index: number) => {
    const base = Math.round(motion.target);
    return base + mod(index - base + N / 2, N) - N / 2;
  };
  function physics(dt: number) {
    const before = motion.position;
    if (motion.mode === 'coast') {
      motion.target += motion.coast * dt;
      motion.coast *= Math.exp(-2.6 * dt);
      if (Math.abs(motion.coast) < 1.4) {
        motion.target = Math.round(motion.target + motion.coast * 0.2);
        motion.mode = 'settle';
      }
    }
    if (motion.mode !== 'run') {
      motion.position = damp(motion.position, motion.target, motion.mode === 'drag' ? 24 : 9, dt);
      if (motion.mode === 'settle' && Math.abs(motion.position - motion.target) < 0.0006) {
        motion.position = motion.target;
        motion.mode = 'still';
      }
    }
    motion.velocity = damp(motion.velocity, (motion.position - before) / Math.max(dt, 1e-4), 10, dt);
  }
  /** Lets go of the tray, with a speed in films a second: fast enough, it coasts on. */
  const letGo = (speed: number) => {
    if (Math.abs(speed) > 2 && !reduced) {
      motion.coast = clamp(speed, -60, 60);
      motion.mode = 'coast';
    } else {
      motion.target = Math.round(motion.target);
      motion.mode = 'settle';
    }
  };
  const by = (films: number) => {
    stopShuffle();
    motion.target = Math.round(motion.target) + films;
    motion.mode = 'settle';
  };
  const to = (index: number) => {
    stopShuffle();
    motion.target = nearest(index);
    motion.mode = 'settle';
  };

  // The mouse wheel, anywhere on the page.
  let wheelTimer = 0;
  addEventListener(
    'wheel',
    (event) => {
      if (page.open || shuffler.running) {
        return;
      }
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      motion.target = clamp(motion.target + (event.deltaMode === 1 ? delta * 40 : delta) / WHEEL_PX, motion.position - 12, motion.position + 12);
      motion.mode = 'wheel';
      scope.clearTimeout(wheelTimer);
      wheelTimer = scope.timeout(() => {
        if (motion.mode === 'wheel') {
          motion.target = Math.round(motion.target);
          motion.mode = 'settle';
        }
      }, 170);
    },
    { passive: true, signal },
  );

  // ------------------------------------------------ pointing, dragging and clicking

  const stage = $('.stage');
  const tag = document.createElement('div');
  tag.className = 'tag';
  tag.setAttribute('aria-hidden', 'true');
  root.append(tag);
  scope.defer(() => tag.remove());

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const targets: THREE.Object3D[] = [];
  /** The slot whose case is under the point (clientX, clientY), if any. */
  function pick(clientX: number, clientY: number): Slot | null {
    ndc.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, layer.camera);
    targets.length = 0;
    for (const slot of slots) {
      if (slot.dvd.object.visible) {
        targets.push(slot.dvd.object);
      }
    }
    for (const hit of raycaster.intersectObjects(targets, true)) {
      let object: THREE.Object3D | null = hit.object;
      while (object && !slotOf.has(object)) {
        object = object.parent;
      }
      if (object) {
        return slotOf.get(object) ?? null;
      }
    }
    return null;
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, client: null as [number, number] | null, mouse: false, moved: false };
  let press: Press | null = null;
  let hovered: Slot | null = null;
  addEventListener(
    'pointermove',
    (event) => {
      pointer.tx = (event.clientX / innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / innerHeight) * 2 - 1;
      pointer.client = [event.clientX, event.clientY];
      pointer.mouse = event.pointerType === 'mouse';
      pointer.moved = true;
    },
    { signal },
  );
  stage.addEventListener('pointerleave', () => (pointer.client = null), { signal });
  stage.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || page.open) {
        return;
      }
      stage.setPointerCapture(event.pointerId);
      press = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        target: motion.target,
        moved: 0,
        samples: [[event.timeStamp, motion.target]],
        slot: pick(event.clientX, event.clientY),
        angle: trayAngle(g, layer.camera, event.clientX, event.clientY),
        turned: 0,
      };
    },
    { signal },
  );
  // A drag turns the tray round its hub as you'd turn a real one: the angle swept is the films passed.
  stage.addEventListener(
    'pointermove',
    (event) => {
      if (press?.id !== event.pointerId) {
        return;
      }
      press.moved = Math.max(press.moved, Math.hypot(event.clientX - press.x, event.clientY - press.y));
      const angle = trayAngle(g, layer.camera, event.clientX, event.clientY);
      let delta = angle - press.angle;
      if (delta > Math.PI) {
        delta -= TAU;
      }
      if (delta < -Math.PI) {
        delta += TAU;
      }
      press.angle = angle;
      press.turned += delta;
      if (press.moved < CLICK) {
        return;
      }
      if (motion.mode !== 'drag') {
        stopShuffle();
        stage.dataset.drag = '';
      }
      motion.target = press.target + (press.turned * N) / TAU;
      motion.mode = 'drag';
      press.samples.push([event.timeStamp, motion.target]);
      if (press.samples.length > 6) {
        press.samples.shift();
      }
    },
    { signal },
  );
  const release = (event: PointerEvent) => {
    if (press?.id !== event.pointerId) {
      return;
    }
    const { moved, samples, slot } = press;
    press = null;
    delete stage.dataset.drag;
    if (moved < CLICK) {
      const hit = event.type === 'pointerup' ? (pick(event.clientX, event.clientY) ?? slot) : null;
      if (hit?.film) {
        openFilm(hit.film.index, { n: hit.n });
      }
      return;
    }
    const [t0, p0] = samples[0];
    const [t1, p1] = samples[samples.length - 1];
    letGo(t1 - t0 > 0 && event.timeStamp - t1 < 90 ? ((p1 - p0) / (t1 - t0)) * 1000 : 0);
  };
  stage.addEventListener('pointerup', release, { signal });
  stage.addEventListener('pointercancel', release, { signal });

  // ------------------------------------------------ the film at the gate

  const info = { kicker: $('.info .kicker'), title: $('.info .title'), credits: $('.info .credits'), desc: $('.info .desc') };
  const openButton = $<HTMLButtonElement>('.info [data-do="open"]');
  const announcer = $('.announce');
  let current = -1;
  let announced = -1;
  /** The title rises in when the tray stops on a film, and flicks past while it turns. */
  function setTitle(film: Film, moving: boolean, speed: number) {
    info.title.textContent = film.title;
    if (reduced) {
      return;
    }
    if (!moving) {
      info.title.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' });
    } else if (speed < 28) {
      info.title.animate([{ opacity: 0.25, transform: 'translateY(-0.18em)' }, { opacity: 1, transform: 'none' }], { duration: clamp(1400 / Math.max(speed, 1), 60, 220), easing: 'ease-out' });
    }
  }
  function focusOn(index: number) {
    current = index;
    const film = FILMS[index];
    const speed = Math.abs(motion.velocity);
    setTitle(film, motion.mode === 'run' || speed > 2.5, speed);
    info.kicker.innerHTML = options.kicker(film, film.trailer ? 'Trailer' : 'No trailer yet');
    info.credits.innerHTML = creditsOf(film).slice(0, 3).map(esc).join('<i>·</i>');
    info.desc.textContent = film.description;
    root.style.setProperty('--nocturne-film', options.glow(film));
    options.onFocus?.(film, g);
  }

  // ------------------------------------------------ the shuffle: the tray spins and stops on a film

  const shuffler = createShuffler();
  scope.defer(() => shuffler.cancel());
  // It stops on films with a trailer, and never on one whose trailer has failed to play.
  const playable = FILMS.filter((film) => film.trailer).map((film) => film.index);
  const deck = createDeck(playable.length > 1 ? playable : FILMS.map((film) => film.index));
  const failed = new Set<number>();
  const usable = (index: number) => !failed.has(index);
  function stopShuffle() {
    if (!shuffler.running) {
      return;
    }
    shuffler.cancel();
    delete root.dataset.shuffling;
    motion.target = Math.round(motion.position);
    motion.mode = 'settle';
  }
  function shuffle() {
    if (page.open) {
      if (!page.swap) {
        swapTo(FILMS[deck.draw(page.film.index, usable)]);
      }
      return;
    }
    if (shuffler.running) {
      return;
    }
    const pick = deck.draw(current, usable);
    if (reduced) {
      motion.position = motion.target = nearest(pick);
      return;
    }
    root.dataset.shuffling = '';
    shuffler.start(Math.round(motion.position), pick, {
      frame: (position) => {
        motion.position = motion.target = position;
        motion.mode = 'run';
      },
      land: () => {
        delete root.dataset.shuffling;
        motion.target = Math.round(motion.position);
        motion.mode = 'settle';
      },
    });
  }

  // ------------------------------------------------ the film's page

  const slotElement = $('.d-slot');
  const screenBox = $('.screen-box');
  const screen = $('.screen');
  /** The page's bar, and whether it stays at the top as the page scrolls (held upright: see nocturne.css). */
  const bar = $('.d-left .d-head');
  let barSticky = false;
  const measureBar = () => {
    barSticky = getComputedStyle(bar).position === 'sticky';
  };
  measureBar();
  layer.onResize(measureBar);
  const d = { kicker: $('.d-kicker'), title: $('.d-title'), credits: $('.d-credits'), desc: $('.d-desc'), facts: $('.d-facts') };
  const timeline = { label: $('.timeline .label'), time: $('.timeline .time') };
  const soundButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-do="sound"]')];
  // The tray's panels and the film's page are never in use together: the one hidden is inert, out of reach of the
  // keyboard and of screen readers.
  const detail = $('.detail');
  const panels = [...root.querySelectorAll<HTMLElement>('.ui')];
  const showPage = (shown: boolean) => {
    for (const panel of panels) {
      panel.inert = shown;
    }
    detail.inert = !shown || fullscreen.filling;
  };
  const hero = printing.createCase();
  hero.object.rotation.order = 'ZYX';
  hero.object.visible = false;
  layer.scene.add(hero.object);
  const page = {
    open: false,
    film: null as Film | null,
    /** The film's place round the tray. */
    n: 0,
    /** How far the page has opened (0 to 1), and which way it's going. */
    p: 0,
    dir: 0,
    swap: null as Swap | null,
    openNow: 0,
    spin: 0,
    /** Whether opening added an entry to the history, which closing takes back. */
    pushed: false,
    showTimer: 0,
    /** Where the keyboard's focus was when the page opened, to go back to. */
    returnFocus: null as HTMLElement | null,
  };

  const player = createPlayer(screen, {
    onEnded: () => {
      if (page.open && !page.swap) {
        step(1);
      }
    },
    onStatus: (status) => {
      if (status === 'none' && player.film?.trailer) {
        failed.add(player.film.index);
      }
      renderStatus();
    },
    onMuted: renderSound,
  });
  scope.defer(() => player.dispose());

  // ------------------------------------------------ the trailer's controls

  // Play/pause, sound and full screen, on the trailer (see TrailerControls in MoviesPreview). They show while the
  // pointer moves over the trailer or rests on them, after a tap or a key, and while it's paused or one of them has the
  // focus; then they fade.
  const controls = $('.tp-controls');
  const playButton = $<HTMLButtonElement>('[data-do="play"]');
  const fullButton = $<HTMLButtonElement>('[data-do="fullscreen"]');
  /** Until when the controls show (as performance.now()). */
  let controlsUntil = 0;
  const wake = (ms = 2500) => {
    controlsUntil = performance.now() + ms;
  };
  const fullscreen = createFullScreen({
    root,
    screen,
    video: () => player.video,
    onChange: () => {
      // Filling the window, the screen covers the page, which is out of reach meanwhile.
      detail.inert = !page.open || fullscreen.filling;
      wake();
    },
    signal,
  });
  let controlsState = '';
  // Only a mouse rests on a control: a tap leaves its button "hovered" until the next one, on a touch screen.
  const hovering = matchMedia('(hover: hover)');
  function renderControls() {
    const film = page.open ? page.film : null;
    const has = Boolean(film?.trailer) && player.film === film && (player.status === 'playing' || player.paused);
    const paused = has && player.paused;
    const full = fullscreen.on;
    const rested = hovering.matches && controls.matches(':hover');
    const shown = has && (paused || performance.now() < controlsUntil || controls.contains(document.activeElement) || rested);
    const state = `${has}|${paused}|${full}|${shown}`;
    if (state === controlsState) {
      return;
    }
    controlsState = state;
    screen.toggleAttribute('data-trailer', has);
    screen.toggleAttribute('data-paused', paused);
    screen.toggleAttribute('data-full', full);
    screen.toggleAttribute('data-controls', shown);
    playButton.setAttribute('aria-label', paused ? 'Play the trailer' : 'Pause the trailer');
    fullButton.setAttribute('aria-label', full ? 'Exit full screen' : 'Full screen');
  }
  function togglePlay() {
    if (player.paused) {
      player.play();
    } else {
      player.pause();
    }
    wake();
  }
  function toggleFullscreen() {
    if (fullscreen.on || page.film?.trailer) {
      fullscreen.toggle();
      wake();
    }
  }
  /** Moves the trailer `seconds` on (or back), as the slider's keys do. */
  function seekBy(seconds: number) {
    const progress = player.progress();
    if (progress?.seekable) {
      player.seek(progress.time + seconds);
      wake();
    }
  }
  // On the trailer, a mouse shows the controls as it moves; a click plays or pauses, a double-click goes full screen. A
  // tap shows the controls, or hides them. The page's box under the screen takes these (swipes there scroll the page),
  // and the screen itself once it's full screen. A trailer file full screen is in the browser's own player, which
  // handles its own clicks: doing them here too would undo them.
  let pressedWith = 'mouse';
  const inBrowserPlayer = (event: Event) => event.target instanceof HTMLVideoElement && fullscreen.on;
  for (const area of [screenBox, screen]) {
    area.addEventListener(
      'pointerdown',
      (event) => {
        pressedWith = event.pointerType;
      },
      { signal },
    );
    area.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'mouse' && page.open) {
          wake();
        }
      },
      { signal },
    );
    area.addEventListener(
      'click',
      (event) => {
        if (!page.open || (event.target as Element).closest('.tp-button') || inBrowserPlayer(event)) {
          return;
        }
        if (pressedWith === 'mouse') {
          if (player.film === page.film && (player.status === 'playing' || player.paused)) {
            togglePlay();
          }
        } else if (performance.now() < controlsUntil) {
          controlsUntil = 0;
        } else {
          wake(3500);
        }
      },
      { signal },
    );
    area.addEventListener(
      'dblclick',
      (event) => {
        if (page.open && pressedWith === 'mouse' && !(event.target as Element).closest('.tp-button') && !inBrowserPlayer(event)) {
          toggleFullscreen();
        }
      },
      { signal },
    );
  }

  function renderStatus() {
    const film = page.film;
    if (!film) {
      return;
    }
    // Until the screen comes up the trailer hasn't been asked for: it's on its way.
    const status: PlayerStatus = player.film === film ? player.status : film.trailer ? 'loading' : 'none';
    const text = status === 'playing' ? 'Now showing' : status === 'loading' ? 'Loading the trailer' : status === 'none' ? (film.trailer ? 'Trailer unavailable' : 'No trailer yet') : '';
    d.kicker.innerHTML = options.kicker(film, text);
  }
  function renderPage(film: Film) {
    d.title.textContent = film.title;
    d.credits.innerHTML = creditsOf(film).slice(0, 3).map(esc).join('<i>·</i>');
    d.desc.textContent = film.description;
    const facts: [string, string][] = [
      [film.directors.length > 1 ? 'Directors' : 'Director', film.directors.join(' & ')],
      ['Year', film.year ? String(film.year) : ''],
      ['Running time', runtimeText(film.runtime)],
      ['Genre', film.genres.slice(0, 3).join(', ')],
      ['Country', film.countries.join(', ')],
      ['Trailer', film.trailer ? trailerFact(film.trailer) : '—'],
    ];
    d.facts.innerHTML = facts
      .filter(([, value]) => value)
      .map(([key, value]) => `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`)
      .join('');
    timeline.label.textContent = film.trailer ? 'Trailer' : 'No trailer on file yet — showing the poster';
    root.style.setProperty('--nocturne-film', options.glow(film));
    renderStatus();
    if (reduced) {
      return;
    }
    root.querySelectorAll('.detail [data-rise]').forEach((element, k) =>
      element.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], {
        duration: 650,
        delay: (page.p < 1 ? 700 : 120) + k * 60,
        easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
        fill: 'backwards',
      }),
    );
  }

  // ------------------------------------------------ the trailer's slider

  // The line under the screen: a click or a drag along it moves the trailer, and so do the keys once it has focus. A
  // file that can't be moved through (see scripts/movies/trailer-data.mjs) has a line that only shows where it is.
  const scrub = $('.scrub');
  const slider = $<HTMLInputElement>('.seek');
  /** Seconds a key moves the trailer. */
  const KEY_SECONDS: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 };
  /** A press on the line: a mouse's moves the trailer at once, a finger's once it slides along (so the page still scrolls). */
  let drag: { id: number; x: number; y: number; dragging: boolean; at: number } | null = null;
  /** The slider's value as last written, which a screen reader's step moves from. */
  let written = 0;
  /** How far along the line (0 to 1) clientX is. */
  const along = (clientX: number) => {
    const rect = scrub.getBoundingClientRect();
    return clamp((clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
  };
  /** The open film's trailer's progress, if it plays and can be moved. */
  const movable = (): Progress | null => {
    const progress = page.open ? player.progress() : null;
    return progress?.seekable ? progress : null;
  };
  function scrubTo(clientX: number, held: boolean) {
    const progress = movable();
    if (!drag || !progress) {
      dropScrub();
      return;
    }
    drag.at = along(clientX) * progress.duration;
    player.seek(drag.at, held);
    renderSlider(player.progress(), true);
  }
  function startScrub(event: PointerEvent) {
    drag.dragging = true;
    scrub.setPointerCapture(event.pointerId);
    scrub.dataset.scrubbing = '';
    scrubTo(event.clientX, true);
  }
  /** Lets go of the line, leaving the trailer be: its film has changed, its page has closed, or it can't be moved. */
  function dropScrub() {
    if (!drag) {
      return;
    }
    const { id } = drag;
    drag = null;
    delete scrub.dataset.scrubbing;
    if (scrub.hasPointerCapture(id)) {
      scrub.releasePointerCapture(id);
    }
  }
  scrub.addEventListener(
    'pointerdown',
    (event) => {
      const progress = movable();
      if (event.button !== 0 || drag || !progress) {
        return;
      }
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false, at: along(event.clientX) * progress.duration };
      if (event.pointerType !== 'touch') {
        // No text gets selected on the way, and the keys move the trailer next: with a focus ring only once they do.
        event.preventDefault();
        scrub.dataset.pointerFocus = '';
        slider.focus({ preventScroll: true });
        startScrub(event);
      }
    },
    { signal },
  );
  scrub.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'mouse') {
        scrub.style.setProperty('--hover', along(event.clientX).toFixed(4));
      }
    },
    { signal },
  );
  // This stays on the page rather than relying on pointer capture: Chrome may give a touch capture up while it keeps
  // delivering the pointer stream, and a drag should not resume the trailer just because of that bookkeeping event.
  addEventListener(
    'pointermove',
    (event) => {
      if (drag?.id !== event.pointerId) {
        return;
      }
      if (drag.dragging) {
        scrubTo(event.clientX, true);
        return;
      }
      const dx = Math.abs(event.clientX - drag.x);
      if (dx >= CLICK && dx > Math.abs(event.clientY - drag.y)) {
        startScrub(event);
      }
    },
    { signal },
  );
  // Letting go plays on from there, and a tap moves the trailer to where it was.
  addEventListener(
    'pointerup',
    (event) => {
      if (drag?.id === event.pointerId) {
        scrubTo(event.clientX, false);
        dropScrub();
      }
    },
    { signal },
  );
  // A drag cut short (the page scrolls instead, or the browser takes the pointer) plays on from where it had got to.
  const cancelScrub = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) {
      return;
    }
    const { dragging, at } = drag;
    dropScrub();
    if (dragging) {
      player.seek(at);
    }
  };
  addEventListener('pointercancel', cancelScrub, { signal });
  slider.addEventListener(
    'keydown',
    (event) => {
      const key = event.key;
      const jump = KEY_SECONDS[key];
      if (event.metaKey || event.ctrlKey || event.altKey || (jump === undefined && key !== 'Home' && key !== 'End')) {
        return;
      }
      // These keys are the slider's, not the page's (the arrows change film), even while the trailer can't be moved.
      event.preventDefault();
      delete scrub.dataset.pointerFocus;
      const progress = movable();
      if (progress) {
        player.seek(key === 'Home' ? 0 : key === 'End' ? progress.duration : progress.time + jump);
        renderSlider(player.progress(), true);
      }
    },
    { signal },
  );
  // A screen reader moves the slider a step (a second) at a time: a step moves the trailer as far as a key does.
  slider.addEventListener(
    'input',
    () => {
      const progress = movable();
      const delta = slider.valueAsNumber - written;
      if (progress && delta) {
        player.seek(progress.time + Math.sign(delta) * Math.max(5, Math.abs(delta)));
      }
      renderSlider(player.progress(), true);
    },
    { signal },
  );
  slider.addEventListener(
    'blur',
    () => {
      delete scrub.dataset.pointerFocus;
    },
    { signal },
  );

  let sliderAt = '';
  let sliderTime = '';
  let sliderText = '';
  let sliderMax = 0;
  let sliderMovable = false;
  /**
   * Draws the line and the time as the trailer plays. While it has the focus, the slider's value follows only `now`
   * (after a key has moved it) or when its trailer changes, so that a screen reader isn't read the time every second.
   */
  function renderSlider(progress: Progress | null, now = false) {
    const fraction = progress ? clamp(progress.time / progress.duration, 0, 1) : 0;
    const at = fraction.toFixed(4);
    if (at !== sliderAt) {
      sliderAt = at;
      scrub.style.setProperty('--at', at);
      scrub.style.setProperty('--at-pct', `${(fraction * 100).toFixed(2)}%`);
    }
    const time = progress ? `${clock(progress.time)} / ${clock(progress.duration)}` : '';
    if (time !== sliderTime) {
      sliderTime = time;
      timeline.time.textContent = time;
    }
    const canMove = progress?.seekable ?? false;
    if (canMove !== sliderMovable) {
      sliderMovable = canMove;
      scrub.toggleAttribute('data-seekable', canMove);
      slider.setAttribute('aria-disabled', String(!canMove));
      if (!canMove) {
        dropScrub();
      }
    }
    const max = progress ? Math.floor(progress.duration) : 0;
    if (!now && max === sliderMax && document.activeElement === slider) {
      return;
    }
    const text = progress ? `${spokenTime(progress.time)} of ${spokenTime(progress.duration)}` : 'Not playing';
    if (now || text !== sliderText || max !== sliderMax) {
      sliderText = text;
      sliderMax = max;
      written = progress ? Math.min(max, Math.floor(progress.time)) : 0;
      slider.max = String(max);
      slider.value = String(written);
      slider.setAttribute('aria-valuetext', text);
    }
  }

  function openFilm(index: number, { n, push = true }: { n?: number; push?: boolean } = {}) {
    if (page.open) {
      if (index !== page.film.index) {
        swapTo(FILMS[index]);
      }
      return;
    }
    stopShuffle();
    const film = FILMS[index];
    page.film = film;
    page.n = n ?? nearest(index);
    page.open = true;
    page.dir = 1;
    page.spin = 0;
    page.swap = null;
    motion.target = page.n;
    motion.mode = 'settle';
    hero.setFilm(film);
    sharpen(hero, film);
    renderPage(film);
    // The trailer starts as the screen comes up, not while the case is still on its way.
    scope.clearTimeout(page.showTimer);
    const wait = reduced || page.p > 0.5 ? 0 : motionOfPage.duration * SLOW * (motionOfPage.revealFrom - 0.12 - page.p) * 1000;
    page.showTimer = scope.timeout(() => {
      if (page.open && page.film === film) {
        player.show(film);
      }
    }, Math.max(0, wait));
    root.dataset.open = '';
    tag.removeAttribute('data-on');
    if (push) {
      // React Router's own state is kept, so it sees the same entry when this one is taken back.
      history.pushState({ ...history.state, film: film.index }, '', hash(film));
      page.pushed = true;
    }
    const focused = document.activeElement;
    page.returnFocus = focused instanceof HTMLElement && focused !== document.body && !focused.closest('.detail') ? focused : null;
    showPage(true);
    d.title.focus({ preventScroll: true });
  }
  function closeFilm({ pop = true }: { pop?: boolean } = {}) {
    if (!page.open) {
      return;
    }
    page.open = false;
    page.dir = -1;
    page.swap = null;
    scope.clearTimeout(page.showTimer);
    delete root.dataset.open;
    dropScrub();
    fullscreen.exit();
    player.stop();
    if (!player.muted) {
      toggleSound();
    }
    if (pop && page.pushed) {
      history.back();
    } else if (location.hash) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    page.pushed = false;
    showPage(false);
    // Focus leaves the page's (now hidden) controls for where it was before, or the button that opens a film.
    const focused = document.activeElement;
    if (!focused || focused === document.body || focused.closest('.detail')) {
      (page.returnFocus?.isConnected ? page.returnFocus : openButton).focus({ preventScroll: true });
    }
    page.returnFocus = null;
  }
  function swapTo(film: Film) {
    dropScrub();
    page.film = film;
    page.n = nearest(film.index);
    motion.position = motion.target = page.n;
    motion.mode = 'still';
    renderPage(film);
    player.show(film);
    if (page.swap && !page.swap.printed) {
      page.swap.film = film;
    } else {
      page.swap = { t: 0, film, printed: false };
    }
    if (reduced) {
      hero.setFilm(film);
      sharpen(hero, film);
      page.swap = null;
    }
    history.replaceState({ ...history.state, film: film.index }, '', hash(film));
  }
  const step = (direction: number) => swapTo(FILMS[mod(page.film.index + direction, N)]);

  addEventListener(
    'popstate',
    () => {
      const film = FILMS.find((candidate) => hash(candidate) === location.hash);
      if (film && !page.open) {
        openFilm(film.index, { push: false });
        page.pushed = true;
      } else if (film && film !== page.film) {
        swapTo(film);
      } else if (!film && page.open) {
        page.pushed = false;
        closeFilm({ pop: false });
      }
    },
    { signal },
  );

  function renderSound() {
    const muted = player.muted;
    screen.toggleAttribute('data-muted', muted);
    for (const button of soundButtons) {
      button.setAttribute('aria-label', muted ? 'Turn the sound on' : 'Turn the sound off');
    }
  }
  function toggleSound() {
    player.setMuted(!player.muted);
    renderSound();
  }
  renderSound();

  root.addEventListener(
    'click',
    (event) => {
      const target = event.target as Element;
      // The list of every film, for screen readers: each link opens its film.
      const link = target.closest<HTMLElement>('[data-film]');
      if (link) {
        event.preventDefault();
        openFilm(Number(link.dataset.film));
        return;
      }
      const action = target.closest<HTMLElement>('[data-do]')?.dataset.do;
      if (action === 'open') {
        openFilm(current);
      } else if (action === 'close') {
        closeFilm();
      } else if (action === 'prev' || action === 'next') {
        const direction = action === 'next' ? 1 : -1;
        if (page.open) {
          step(direction);
        } else {
          by(direction);
        }
      } else if (action === 'sound') {
        toggleSound();
        wake();
      } else if (action === 'play') {
        togglePlay();
      } else if (action === 'fullscreen') {
        toggleFullscreen();
      } else if (action === 'shuffle') {
        shuffle();
      }
    },
    { signal },
  );
  addEventListener(
    'keydown',
    (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) {
        return;
      }
      const key = event.key;
      // A control in reach takes the keys that press it (out of reach: behind the trailer, while it's full screen).
      const onControl = event.target instanceof Element && event.target.closest('button, a, input, select, textarea') !== null && fullscreen.holds(event.target);
      if (page.open) {
        const full = fullscreen.on;
        if (key === 'Escape') {
          // Esc takes the trailer out of the window it fills; leaving full screen, the browser takes it itself.
          if (full) {
            fullscreen.exit();
          } else if (performance.now() - fullscreen.leftAt > 300) {
            closeFilm();
          }
        } else if (key === 'f') {
          toggleFullscreen();
        } else if (key === 'k' || (key === ' ' && !onControl)) {
          togglePlay();
        } else if (full && (key === 'ArrowRight' || key === 'ArrowLeft')) {
          // Full screen, the arrows move the trailer rather than change film.
          seekBy(key === 'ArrowRight' ? 5 : -5);
        } else if (full && (key === 'ArrowUp' || key === 'ArrowDown')) {
          return;
        } else if (key === 'ArrowRight' || key === 'ArrowDown') {
          step(1);
        } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
          step(-1);
        } else if (key === 'm') {
          toggleSound();
          wake();
        } else if (key === 's') {
          shuffle();
        } else {
          return;
        }
        event.preventDefault();
        return;
      }
      const films = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: 8, PageUp: -8 } as Record<string, number>)[key];
      if (films) {
        by(films);
      } else if (key === 'Home') {
        to(0);
      } else if (key === 'End') {
        to(N - 1);
      } else if ((key === 'Enter' || key === ' ') && !onControl) {
        openFilm(current);
      } else if (key === 's') {
        shuffle();
      } else if (key === 'Escape') {
        stopShuffle();
      } else {
        return;
      }
      event.preventDefault();
    },
    { signal },
  );

  // ------------------------------------------------ every frame

  const from: Pose = { ...pose };
  const qFrom = new THREE.Quaternion();
  const qTo = new THREE.Quaternion();
  const qSpin = new THREE.Quaternion();
  const euler = new THREE.Euler(0, 0, 0, 'ZYX');
  const yAxis = new THREE.Vector3(0, 1, 0);
  const ctx: TrayContext = { g, away: 0, hover: 0 };
  let screenRect = '';
  let screenCut = '';
  let canvasCut = '';
  let shownP = -1;
  let pickTick = 0;
  let tagFilm: Film | null = null;
  let tagAt = '';
  layer.onFrame((dt) => {
    physics(dt);
    pointer.x = damp(pointer.x, reduced ? 0 : pointer.tx, 4, dt);
    pointer.y = damp(pointer.y, reduced ? 0 : pointer.ty, 4, dt);

    // The page's progress: 0 is the tray, 1 the film's page.
    if (page.dir) {
      page.p = clamp(page.p + (page.dir * dt) / (reduced ? 0.3 : motionOfPage.duration * SLOW), 0, 1);
      if (page.p === 1 || page.p === 0) {
        page.dir = 0;
      }
    }
    const p = page.p;
    ctx.g = g;
    ctx.away = awayOf(p);

    // Which film each case shows: the films from first to last places round the one at the gate.
    const base = Math.round(motion.position);
    for (let k = 0; k < size; k++) {
      const slot = slots[k];
      const n = base + first + mod(k - (base + first), size);
      if (n !== slot.n) {
        slot.n = n;
        slot.film = FILMS[mod(n, N)];
        slot.dvd.setFilm(slot.film);
        slot.sharp = false;
      }
    }
    if (mod(base, N) !== current) {
      focusOn(mod(base, N));
    }

    // The case under the mouse, looked for only when the mouse or the tray has moved.
    if (!pointer.client || !pointer.mouse || press || page.open) {
      hovered = null;
    } else if ((pointer.moved || motion.mode !== 'still') && ++pickTick % 2 === 0) {
      pointer.moved = false;
      hovered = pick(pointer.client[0], pointer.client[1]);
    }
    const tagged = hovered && hovered.n !== base ? hovered.film : null;
    if (tagged) {
      if (tagged !== tagFilm) {
        tagFilm = tagged;
        tag.innerHTML = `<b>${tagged.no}</b> ${esc(tagged.title)}`;
      }
      const at = `translate(${pointer.client[0] + 16}px, ${pointer.client[1] + 16}px)`;
      if (at !== tagAt) {
        tagAt = at;
        tag.style.transform = at;
      }
    }
    tag.toggleAttribute('data-on', tagged !== null);
    stage.toggleAttribute('data-hover', hovered !== null);

    for (const slot of slots) {
      slot.hover = damp(slot.hover, slot === hovered ? 1 : 0, 12, dt);
      ctx.hover = slot.hover;
      pose.visible = true;
      place(slot.n - motion.position, ctx, pose, slot.dvd);
      apply(slot.dvd, pose);
      slot.dvd.object.visible = pose.visible && !(p > 0 && slot.n === page.n);
      // The case at the gate gets the full poster once the tray rests on it.
      const o = Math.abs(slot.n - motion.position);
      if (o < 0.02 && !slot.sharp && motion.mode !== 'run' && Math.abs(motion.velocity) < 1) {
        slot.sharp = true;
        sharpen(slot.dvd, slot.film, () => slot.sharp);
      } else if (o > 0.6 && slot.sharp) {
        slot.sharp = false;
        slot.dvd.sleeve.front.map = printing.cover(slot.film);
      }
    }

    // The case of the film whose page is open: from its slot to its place on the page, opening.
    hero.object.visible = p > 0;
    if (p > 0) {
      const box = layer.box(slotElement);
      let openTarget = span(p, 0.42, 0.95);
      if (page.swap) {
        const swap = page.swap;
        swap.t = Math.min(1, swap.t + dt / (1.05 * SLOW));
        openTarget = Math.min(openTarget, Math.max(1 - span(swap.t, 0, 0.26), span(swap.t, 0.74, 1)));
        page.spin = easeInOut(span(swap.t, 0.2, 0.8)) * TAU;
        // The open edge faces you three quarters of the way round: the print changes then, unseen.
        if (!swap.printed && page.spin > TAU * 0.75) {
          hero.setFilm(swap.film);
          sharpen(hero, swap.film);
          swap.printed = true;
        }
        if (swap.t >= 1 && swap.printed) {
          page.swap = null;
          page.spin = 0;
        }
      }
      page.openNow = page.dir < 0 || reduced ? openTarget : damp(page.openNow, openTarget, 9, dt);
      const fly = easeInOut(span(p, 0, 0.62));
      ctx.away = 0;
      ctx.hover = 0;
      from.visible = true;
      place(page.n - motion.position, ctx, from, null);
      // The case stands a little in front of the page: scaled back so it fills its slot and scrolls with it.
      const scale = box.w / (2 * CASE.w + CASE.d);
      const c = (layer.camera.position.z - DEPTH) / layer.camera.position.z;
      const toX = (box.x + hero.openShift(page.openNow) * scale) * c;
      const toScale = Math.max(1e-3, scale * c);
      hero.object.position.set(
        lerp(from.x, toX, fly),
        lerp(from.y, box.y * c, fly) + Math.sin(fly * Math.PI) * motionOfPage.rise,
        lerp(from.z, DEPTH, fly) + Math.sin(fly * Math.PI) * motionOfPage.lift,
      );
      hero.object.scale.setScalar(Math.exp(lerp(Math.log(Math.max(from.scale, 1e-3)), Math.log(toScale), fly)));
      qFrom.setFromEuler(euler.set(from.rx, from.ry, from.rz, 'ZYX'));
      qTo.setFromEuler(euler.set(motionOfPage.tilt - pointer.y * 0.06, pointer.x * 0.1, 0, 'ZYX'));
      hero.object.quaternion.slerpQuaternions(qFrom, qTo, fly);
      // It turns on the way (a flip shows the back), and turns round to change film.
      const turns = reduced ? 0 : motionOfPage.spin * TAU * easeInOut(span(p, 0.04, 0.6)) + page.spin;
      if (turns) {
        hero.object.quaternion.multiply(qSpin.setFromAxisAngle(yAxis, turns));
      }
      hero.setOpen(page.openNow, dt);
      hero.sleeve.front.color.setScalar(lerp(from.light, 1, fly));
      hero.sleeve.spine.color.setScalar(lerp(from.light, 1, fly));
    }

    // The trailer's screen sits on its box in the page, brought up once the case has opened. Where the page has a bar
    // that stays at its top (held upright), the screen and the open case, over the page, go under the bar as it scrolls.
    if (p > 0 || shownP !== 0) {
      shownP = p;
      const rect = screenBox.getBoundingClientRect();
      const rectKey = `${rect.left}|${rect.top}|${rect.width}|${rect.height}`;
      if (rectKey !== screenRect) {
        screenRect = rectKey;
        Object.assign(screen.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
      }
      const under = barSticky && page.open ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
      const screenClip = under > rect.top ? `inset(${Math.min(rect.height, under - rect.top).toFixed(1)}px 0 0 0)` : '';
      if (screenClip !== screenCut) {
        screenCut = screenClip;
        screen.style.clipPath = screenClip;
      }
      const caseClip = under > 0 ? `inset(${under.toFixed(1)}px 0 0 0)` : '';
      if (caseClip !== canvasCut) {
        canvasCut = caseClip;
        layer.canvas.style.clipPath = caseClip;
      }
      const reveal = easeInOut(span(p, motionOfPage.revealFrom, 1));
      screen.style.visibility = reveal > 0 ? 'visible' : 'hidden';
      options.reveal(screen, reveal);
    }

    renderSlider(page.open ? player.progress() : null);
    renderControls();
    fullscreen.check();

    // Screen readers hear the film the tray has stopped on (not the first, nor every one it passes).
    if (motion.mode === 'still' && !shuffler.running && current !== announced) {
      if (announced >= 0) {
        const film = FILMS[current];
        announcer.textContent = `${film.title}${film.year ? `, ${film.year}` : ''}. Film ${film.index + 1} of ${N}.`;
      }
      announced = current;
    }
  });

  // The small posters and spines are drawn while the page is idle, so the tray doesn't stall on a film it hasn't shown.
  let warm = 0;
  const warmUp = (deadline?: IdleDeadline) => {
    // Without a deadline to go by, a few at a time.
    let budget = deadline ? N : 6;
    while (warm < N && budget-- > 0 && (!deadline || deadline.timeRemaining() > 4)) {
      printing.cover(FILMS[warm]);
      printing.spine(FILMS[warm]);
      warm++;
    }
    if (warm < N) {
      scope.idle(warmUp);
    }
  };
  scope.idle(warmUp);

  const named = FILMS.find((film) => hash(film) === location.hash);
  motion.position = motion.target = named ? named.index : Math.max(0, FILMS.findIndex((film) => film.title === options.start));
  showPage(false);
  if (named) {
    openFilm(named.index, { push: false });
  }

  if (import.meta.env.DEV) {
    // For poking at the page from the console and for browser checks.
    Object.assign(window, {
      room: {
        motion,
        player,
        hero,
        openFilm,
        closeFilm,
        step,
        shuffle,
        select: to,
        pick: (x: number, y: number) => pick(x, y)?.film?.index ?? null,
        get geometry() {
          return g;
        },
        get current() {
          return current;
        },
        get open() {
          return page.open;
        },
        get progress() {
          return page.p;
        },
        get film() {
          return page.film;
        },
        get shuffling() {
          return shuffler.running;
        },
      },
    });
    scope.defer(() => Reflect.deleteProperty(window, 'room'));
  }

  return {
    get geometry() {
      return g;
    },
    get position() {
      return motion.position;
    },
    get progress() {
      return page.p;
    },
    hero,
  };
}
