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
import { createWheelIntent } from './wheelIntent';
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
function useRoomChrome(theme: BadgeTheme, wall: string, snap: 'none' | 'strict' | 'loose', paintPage: boolean) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.badgesTheme = theme;
    root.style.setProperty('--badges-room', wall);
  }, [theme, wall]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const classes = paintPage ? ['badges-room'] : [];
    if (snap !== 'none') {
      classes.push('badges-snap');
    }
    if (snap === 'loose') {
      classes.push('badges-snap--loose');
    }
    if (classes.length) {
      root.classList.add(...classes);
    }
    return () => {
      if (classes.length) {
        root.classList.remove(...classes);
      }
      delete root.dataset.badgesTheme;
      root.style.removeProperty('--badges-room');
    };
  }, [snap, paintPage]);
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
 * Snap scrolling alone can skip a stage on a fast trackpad flick, so the wheel moves exactly one stage per
 * scroll intent, immediately, including a new swipe while the previous one's momentum is still coming in
 * (see wheelIntent.ts). It jumps straight to the stage's position: everything visible is in a sticky
 * viewport, so a smooth scroll would only delay the badges. Keyboard, scrollbar and touch stay native.
 *
 * With `continueBelow`, scrolling down from the last badge carries on into the page under the wall, and once
 * there the wheel is the browser's own until the page is back at the last badge.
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

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        return;
      }
      const height = stageHeight(firstStep);
      const top = stagesTop(firstStep);
      const y = window.scrollY - top;
      const last = stepCount - 1;
      // Below the last badge: the page's own scrolling, except that scrolling up from the top of what follows (within a
      // screen of the last badge) goes back to that badge; proximity snapping would otherwise hold the page there.
      if (continueBelow && y > last * height + 1) {
        if (event.deltaY >= 0 || y > (last + 1) * height + 1) {
          return;
        }
        event.preventDefault();
        if (intent(event) < 0) {
          window.scrollTo({ top: top + last * height, behavior: 'smooth' });
        }
        return;
      }
      if (continueAbove && y < -1) {
        return;
      }
      event.preventDefault();
      const direction = intent(event);
      if (direction === 0) {
        return;
      }
      const current = Math.round(y / height);
      if (continueBelow && current >= last && direction > 0) {
        window.scrollTo({ top: top + last * height + height * 0.6, behavior: 'smooth' });
        return;
      }
      if (continueAbove && current <= 0 && direction < 0) {
        window.scrollTo({ top: top - height * 0.6, behavior: 'smooth' });
        return;
      }
      const target = Math.min(last, Math.max(0, current + direction));
      if (target !== current) {
        window.scrollTo({ top: top + target * height, behavior: 'instant' });
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [stepCount, firstStep, enabled, continueBelow, continueAbove]);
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
  /** Called when the badge in focus changes (the newest, or the one hovered or grabbed). */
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
  const [focusIndex, setFocusIndex] = useState(firstStage);
  const [theme, setTheme] = useSiteTheme();
  // Touching a badge brings up its room, unless the switch in the overlay keeps the room on the newest badge.
  const [roomMode, setRoomMode] = useState<BadgeRoomMode>('follow');
  // The badge touched last, since the last one dropped in or left; null when none was.
  const [touched, setTouched] = useState<number | null>(null);
  // How touches have arranged the hanging badges, since the last one dropped in or left (see layout.ts).
  const [arrangement, setArrangement] = useState<Arrangement>(null);
  const telemetry = useRef<BadgeTelemetry>({ yaw: badges.map(() => 0), dragging: null });
  const firstStep = useRef<HTMLDivElement>(null);
  const lastStep = useRef({ at: -Infinity, direction: 0 });
  useWheelStepper(badges.length, firstStep, scrolling, continueBelow, continueAbove);
  // The room is the newest hanging badge's, so it changes as each badge drops in; when it follows the badges, it's
  // the one touched last instead, until the next one drops in or leaves.
  const roomIndex = (roomMode === 'follow' ? touched : null) ?? activeCount - 1;
  const wall = wallOverride?.[theme] ?? badges[roomIndex].backdrop.rooms[theme].wall;
  useRoomChrome(theme, wall, !scrolling ? 'none' : continueBelow || continueAbove ? 'loose' : 'strict', paintPage);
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

  // The newest badge takes the labels; hovering or grabbing another one moves them there.
  useEffect(() => {
    setFocusIndex(activeCount - 1);
    onStageChange?.(badges[activeCount - 1], activeCount - 1);
  }, [activeCount, onStageChange, badges]);

  const shownFocus = Math.min(focusIndex, activeCount - 1);
  useEffect(() => {
    onFocusChange?.(badges[shownFocus], shownFocus);
  }, [shownFocus, onFocusChange, badges]);

  const onFocus = useCallback((index: number) => setFocusIndex(index), []);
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
        style={{ '--badges-room': wall } as React.CSSProperties}
      >
        <div className="badges-track" style={{ '--steps': steps } as React.CSSProperties}>
          <div className="badges-viewport">
            <Backdrop badges={badges} roomIndex={logos ? roomIndex : -1} theme={theme} />
            {name && <Name className="badges-name">{name}</Name>}
            <div className="badges-stage">
              {!webgl ? (
                fallback
              ) : fontsReady ? (
                <SceneBoundary fallback={fallback}>
                  <BadgeWall
                    badges={badges}
                    activeCount={activeCount}
                    reducedMotion={reducedMotion}
                    telemetry={telemetry}
                    onFocus={onFocus}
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
