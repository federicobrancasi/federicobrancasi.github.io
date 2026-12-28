import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { badgeEntries, type BadgeEntry, type BadgeTheme } from '@/content/badges';
import { useSiteTheme } from '@/lib/theme';
import BadgeWall from './BadgeWall';
import { Backdrop } from './Backdrop';
import { BadgeFallback } from './BadgeFallback';
import { BadgeOverlay, type BadgeRoomMode } from './BadgeOverlay';
import { loadBadgeFonts } from './fonts';
import { touchBadge, type Arrangement } from './layout';
import type { BadgeTelemetry } from './Lanyard';
import { COOLDOWN_MS, createSteadyCheck, createWheelIntent, GESTURE_GAP_MS } from './wheelIntent';
import './badges.css';

/** When several stages change at once (keyboard End, scrollbar drag), badges still move one after another. */
const STAGGER_MS = 140;

function supportsWebGL(): boolean {
  try {
    // three.js draws with WebGL 2 only. The test context is let go at once: browsers allow only a few at a time.
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface SceneBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

/** Falls back to the static badges if WebGL or the physics engine fails at runtime. */
class SceneBoundary extends React.Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * The color mode and the room's wall color go on the html element: the labels' backings and the page around the
 * wall (seen when overscrolling) use them too. Set before paint, so the page never shows another color first.
 */
function useRoomChrome(theme: BadgeTheme, wall: string, paintPage: boolean) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.badgesTheme = theme;
    root.style.setProperty('--badges-room', wall);
  }, [theme, wall]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (paintPage) {
      root.classList.add('badges-room');
    }
    return () => {
      root.classList.remove('badges-room');
      delete root.dataset.badgesTheme;
      root.style.removeProperty('--badges-room');
    };
  }, [paintPage]);
}

/** Height of one scroll stage, fractional so it matches the CSS snap positions exactly. */
function stageHeight(firstStep: React.RefObject<HTMLElement>): number {
  return Math.max(firstStep.current?.getBoundingClientRect().height || window.innerHeight, 1);
}

/** Where the first stage starts in the page: 0 unless the wall sits lower down a longer page. */
function stagesTop(firstStep: React.RefObject<HTMLElement>): number {
  const element = firstStep.current;
  return element ? element.getBoundingClientRect().top + window.scrollY : 0;
}

/**
 * The wheel (mouse or trackpad) moves exactly one stage per deliberate swipe (see wheelIntent.ts) while the badges are
 * pinned on screen; it jumps straight to the stage's position, as everything visible is in a sticky viewport. There is
 * no CSS scroll snapping: snapping fought this stepper and the page's own scrolling, pulling the page back up.
 * Keyboard, scrollbar and touch are the browser's own.
 *
 * With `continueBelow`, the swipe that reaches the last badge stops there, momentum and all; the next swipe down, or
 * a wheel that keeps turning, scrolls the page as usual, on to what follows. Going up from between the last badge and the top of what follows
 * glides back to the last badge (the rest of that swipe is held so it can't stop the glide halfway; scrolling the
 * other way always wins); further down, the wheel is the browser's own.
 */
function useWheelStepper(
  stepCount: number,
  firstStep: React.RefObject<HTMLElement>,
  enabled: boolean,
  continueBelow: boolean,
  continueAbove: boolean,
) {
  useEffect(() => {
    if (!enabled) {
      return;
    }
    const intent = createWheelIntent();
    // A glide in progress: its direction, where it goes, and when it gives up.
    let glide: { direction: number; target: number; until: number } | null = null;
    // The swipe that reached the last badge: the rest of it is held there, until the wheel pauses, turns or, once the
    // badge has dropped in, clearly goes on.
    let landed: { at: number; steady: ReturnType<typeof createSteadyCheck> } | null = null;
    let lastWheel = -Infinity;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        return;
      }
      const sinceLast = event.timeStamp - lastWheel;
      lastWheel = event.timeStamp;
      if (landed) {
        const goesOn = landed.steady(event) && event.timeStamp - landed.at > COOLDOWN_MS;
        if (sinceLast <= GESTURE_GAP_MS && event.deltaY > 0 && !goesOn) {
          event.preventDefault();
          intent(event);
          return;
        }
        landed = null;
      }
      if (glide) {
        const arrived = Math.abs(window.scrollY - glide.target) < 2;
        if (event.timeStamp < glide.until && !arrived && Math.sign(event.deltaY) === glide.direction) {
          event.preventDefault();
          // Still seen as part of the swipe, so its momentum doesn't count as a new one once the glide ends.
          intent(event);
          return;
        }
        glide = null;
      }
      const height = stageHeight(firstStep);
      const top = stagesTop(firstStep);
      const y = window.scrollY - top;
      const last = stepCount - 1;
      const glideTo = (direction: number, target: number) => {
        glide = { direction, target, until: event.timeStamp + 900 };
        window.scrollTo({ top: target, behavior: 'smooth' });
      };
      // Between the last badge and the top of what follows, going up glides back to the last badge.
      if (continueBelow && y > last * height + 1 && y <= stepCount * height + 1 && event.deltaY < 0) {
        event.preventDefault();
        if (intent(event) < 0) {
          glideTo(-1, top + last * height);
        }
        return;
      }
      // At the last badge going on down, or past the pinned badges (they're scrolling away, or gone): the page's own
      // scrolling. Rounded, as the page can sit a little above the last badge's stage (the window grew since).
      const goingOn = continueBelow && Math.round(y / height) >= last && event.deltaY > 0;
      if (goingOn || (continueBelow && y > last * height + 1) || (continueAbove && y < -1)) {
        return;
      }
      event.preventDefault();
      const direction = intent(event);
      if (direction === 0) {
        return;
      }
      const current = Math.round(y / height);
      if (continueAbove && current <= 0 && direction < 0) {
        glideTo(direction, Math.max(0, top - height));
        return;
      }
      const target = Math.min(last, Math.max(0, current + direction));
      if (target !== current) {
        window.scrollTo({ top: top + target * height, behavior: 'instant' });
        landed =
          continueBelow && target === last && direction > 0
            ? { at: event.timeStamp, steady: createSteadyCheck() }
            : null;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [stepCount, firstStep, enabled, continueBelow, continueAbove]);
}

/**
 * On touch screens, the wall's height in pixels, taken when the page opens and again only when the width changes (the
 * phone turned): a browser's toolbar showing and hiding as the page scrolls changes the height, and with it the badges'
 * size, which should stay put. Elsewhere the CSS's 100svh.
 */
function useSteadyHeight(): string | undefined {
  const [height, setHeight] = useState<string | undefined>(() =>
    window.matchMedia('(pointer: coarse)').matches ? `${window.innerHeight}px` : undefined,
  );
  useEffect(() => {
    if (height === undefined) {
      return;
    }
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        setHeight(`${window.innerHeight}px`);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [height === undefined]); // eslint-disable-line react-hooks/exhaustive-deps
  return height;
}

/** Whether an element is on screen at all (rendering stops while it isn't). */
function useOnScreen(element: React.RefObject<HTMLElement>): boolean {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const node = element.current;
    if (!node || !('IntersectionObserver' in window)) {
      return;
    }
    // A margin, so drawing resumes just before the badges come back into view.
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: '200px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [element]);
  return onScreen;
}

export interface BadgeSceneProps {
  /**
   * `scroll`: one badge on load, and each scroll drops in the next (the page is as tall as the stages).
   * `all`: one screen; every badge drops in on load, one after another.
   */
  layout?: 'scroll' | 'all';
  /** The technical-drawing labels round the wall (BadgeOverlay), or none for a design that brings its own. */
  overlay?: 'technical' | 'none';
  /** Whether the overlay has its own Dark · Light switch; off when the page's header has one. */
  themeSwitch?: boolean;
  /** The big name behind the lanyards. */
  name?: string | null;
  /** The name is the page's heading unless the page has its own. */
  nameAs?: 'h1' | 'p';
  /** In `scroll` layout: the page goes on below the wall, so scrolling past the last badge isn't held back. */
  continueBelow?: boolean;
  /** In `scroll` layout: the wall sits lower down the page, which scrolls normally until it reaches it. */
  continueAbove?: boolean;
  /**
   * In `scroll` layout: the badge the page opens on (its index). The page starts scrolled to it, with it and the ones
   * before it already hanging; scrolling up and down goes on from there.
   */
  startAt?: number;
  /** Called when the newest hanging badge changes, as the page scrolls from one badge to the next. */
  onStageChange?: (badge: BadgeEntry, index: number) => void;
  /** Called when a badge is touched (clicked, tapped or grabbed). */
  onTouch?: (badge: BadgeEntry, index: number) => void;
  /**
   * Whether a clicked or grabbed badge takes the focus, with its room and labels (on by default). Off, they stay with
   * the newest badge, and the others can still be grabbed and swung.
   */
  focusOnTouch?: boolean;
  /** Called when the badge in focus changes (the newest, or with `focusOnTouch` the one touched since it dropped in). */
  onFocusChange?: (badge: BadgeEntry, index: number) => void;
  /** The wall's color in each color mode, instead of each badge's brand room ('transparent' shows the page). */
  wall?: Record<BadgeTheme, string>;
  /** Whether the page around the wall takes the room's color too (on by default; off for a page with its own). */
  paintPage?: boolean;
  /** The badges' big logos on the wall (on by default). */
  logos?: boolean;
  /** The badges to hang, in order (every role's by default). */
  badges?: BadgeEntry[];
  /** Extra content over the wall, inside its viewport (a design's own labels). */
  children?: React.ReactNode;
  className?: string;
}

/** The badges on their lanyards, in the room of the newest one (or the one touched last), in the site's theme. */
export const BadgeScene: React.FC<BadgeSceneProps> = ({
  badges = badgeEntries,
  layout = 'scroll',
  overlay = 'technical',
  themeSwitch = true,
  name = 'Federico Brancasi',
  nameAs: Name = 'h1',
  continueBelow = false,
  continueAbove = false,
  wall: wallOverride,
  logos = true,
  paintPage = true,
  startAt = 0,
  focusOnTouch = true,
  onStageChange,
  onTouch: onTouchProp,
  onFocusChange,
  children,
  className,
}) => {
  const scrolling = layout === 'scroll';
  const firstStage = scrolling ? Math.min(Math.max(startAt, 0), badges.length - 1) : 0;
  const reducedMotion = useReducedMotion() ?? false;
  const [webgl] = useState(supportsWebGL);
  const [coarsePointer] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const [fontsReady, setFontsReady] = useState(false);
  const [stage, setStage] = useState(scrolling ? firstStage : badges.length - 1);
  const [activeCount, setActiveCount] = useState(firstStage + 1);
  const [theme, setTheme] = useSiteTheme();
  // Touching a badge brings up its room, unless the switch in the overlay keeps the room on the newest badge.
  const [roomMode, setRoomMode] = useState<BadgeRoomMode>('follow');
  // The badge touched last, since the last one dropped in or left; null when none was.
  const [touched, setTouched] = useState<number | null>(null);
  // How touches have arranged the hanging badges, since the last one dropped in or left (see layout.ts).
  const [arrangement, setArrangement] = useState<Arrangement>(null);
  const telemetry = useRef<BadgeTelemetry>({ yaw: badges.map(() => 0), dragging: null });
  const firstStep = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(viewport);
  const steadyHeight = useSteadyHeight();
  // The 3D wall shows nothing until its textures are in: until then, the loading line.
  const [wallReady, setWallReady] = useState(false);
  const onWallReady = useCallback(() => setWallReady(true), []);
  const lastStep = useRef({ at: -Infinity, direction: 0 });
  useWheelStepper(badges.length, firstStep, scrolling, continueBelow, continueAbove);
  // The room is the newest hanging badge's, so it changes as each badge drops in; when it follows the badges, it's
  // the one touched last instead, until the next one drops in or leaves.
  const focused = focusOnTouch ? touched : null;
  const roomIndex = (roomMode === 'follow' ? focused : null) ?? activeCount - 1;
  const wall = wallOverride?.[theme] ?? badges[roomIndex].backdrop.rooms[theme].wall;
  useRoomChrome(theme, wall, paintPage);
  // A badge touched before the mode changed doesn't bring up its room afterwards.
  const changeRoomMode = useCallback((mode: BadgeRoomMode) => {
    setRoomMode(mode);
    setTouched(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadBadgeFonts().then(() => {
      if (!cancelled) {
        setFontsReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Opening on a later badge: the page starts at its stage, before the stage is read from the scroll position.
  useLayoutEffect(() => {
    if (scrolling && firstStage > 0) {
      window.scrollTo({ top: stagesTop(firstStep) + firstStage * stageHeight(firstStep), behavior: 'instant' });
    }
    // Only where the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!scrolling) {
      return;
    }
    const update = () => {
      const next = Math.round((window.scrollY - stagesTop(firstStep)) / stageHeight(firstStep));
      setStage(Math.min(badges.length - 1, Math.max(0, next)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [scrolling, badges.length]);

  useEffect(() => {
    const goal = stage + 1;
    if (activeCount === goal) {
      return;
    }
    const direction = Math.sign(goal - activeCount);
    const apply = () => {
      lastStep.current = { at: performance.now(), direction };
      setActiveCount((count) => count + direction);
      // A badge dropping in brings its room, and the newest one leaving brings back the one before.
      setTouched(null);
      setArrangement(null);
    };
    // Turning around always responds at once; only a run of changes in one direction is staggered.
    const sameDirection = direction === lastStep.current.direction;
    const wait = reducedMotion || !sameDirection ? 0 : lastStep.current.at + STAGGER_MS - performance.now();
    if (wait <= 0) {
      apply();
      return;
    }
    const timer = window.setTimeout(apply, wait);
    return () => window.clearTimeout(timer);
  }, [stage, activeCount, reducedMotion]);

  useEffect(() => {
    onStageChange?.(badges[activeCount - 1], activeCount - 1);
  }, [activeCount, onStageChange, badges]);

  // The newest badge takes the labels (and the role's text); with `focusOnTouch`, clicking or grabbing another one
  // moves them there, with its room. Hovering changes nothing.
  const shownFocus = Math.min(focused ?? activeCount - 1, activeCount - 1);
  useEffect(() => {
    onFocusChange?.(badges[shownFocus], shownFocus);
  }, [shownFocus, onFocusChange, badges]);

  const onTouch = useCallback(
    (index: number) => {
      setTouched(index);
      setArrangement((current) => touchBadge(activeCount, current, index));
      onTouchProp?.(badges[index], index);
    },
    [activeCount, onTouchProp, badges],
  );
  const fallback = <BadgeFallback badges={badges} activeCount={activeCount} />;
  const steps = scrolling ? badges.length : 1;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={className ? `badges-page ${className}` : 'badges-page'}
        style={{ '--badges-room': wall, '--badges-vh': steadyHeight } as React.CSSProperties}
      >
        <div className="badges-track" style={{ '--steps': steps } as React.CSSProperties}>
          <div ref={viewport} className="badges-viewport">
            <Backdrop badges={badges} roomIndex={logos ? roomIndex : -1} theme={theme} />
            {name && <Name className="badges-name">{name}</Name>}
            <div className="badges-stage">
              {!webgl ? (
                fallback
              ) : fontsReady ? (
                <SceneBoundary fallback={fallback}>
                  {!wallReady && <p className="badges-loading">LOADING ASSEMBLY…</p>}
                  <BadgeWall
                    active={onScreen}
                    onReady={onWallReady}
                    badges={badges}
                    activeCount={activeCount}
                    reducedMotion={reducedMotion}
                    telemetry={telemetry}
                    onTouch={onTouch}
                    arrangement={arrangement}
                  />
                </SceneBoundary>
              ) : (
                <p className="badges-loading">LOADING ASSEMBLY…</p>
              )}
            </div>
            {overlay === 'technical' && (
              <BadgeOverlay
                badges={badges}
                focusIndex={shownFocus}
                activeCount={activeCount}
                scrolling={scrolling}
                telemetry={telemetry}
                coarsePointer={coarsePointer}
                theme={theme}
                onThemeChange={themeSwitch ? setTheme : undefined}
                roomMode={roomMode}
                onRoomModeChange={changeRoomMode}
              />
            )}
            {children}
          </div>
          {scrolling &&
            badges.map((badge, index) => (
              <div
                key={badge.id}
                ref={index === 0 ? firstStep : undefined}
                className="badges-step"
                style={{ '--step': index } as React.CSSProperties}
                aria-hidden="true"
              />
            ))}
        </div>
        <ul className="sr-only">
          {badges.map((badge) => (
            <li key={badge.id}>
              {`${badge.org}: ${badge.experience.role}, ${badge.experience.location}, ${badge.experience.period}`}
            </li>
          ))}
        </ul>
      </div>
    </MotionConfig>
  );
};
