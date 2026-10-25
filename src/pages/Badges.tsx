import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { badgeEntries, type BadgeTheme } from '@/content/badges';
import BadgeWall from '@/components/badges/BadgeWall';
import { Backdrop } from '@/components/badges/Backdrop';
import { BadgeFallback } from '@/components/badges/BadgeFallback';
import { BadgeOverlay, type BadgeRoomMode } from '@/components/badges/BadgeOverlay';
import { loadBadgeFonts } from '@/components/badges/fonts';
import { touchBadge, type Arrangement, type TapVariation } from '@/components/badges/layout';
import type { BadgeTelemetry } from '@/components/badges/Lanyard';
import { createWheelIntent } from '@/components/badges/wheelIntent';
import '@/components/badges/badges.css';

/** When several stages change at once (keyboard End, scrollbar drag), badges still move one after another. */
const STAGGER_MS = 140;

const TAP_VARIATIONS: TapVariation[] = ['front', 'spread', 'carousel'];

/** The variation on trial for overlapping badges (see layout.ts), from `?tap=`; `front` by default. */
function readTapVariation(): TapVariation {
  const requested = new URLSearchParams(window.location.search).get('tap');
  return TAP_VARIATIONS.find((variation) => variation === requested) ?? 'front';
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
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

/** Unlisted experiment: keep it out of search results and give it its own scroll snapping and backdrop. */
function usePageChrome() {
  useEffect(() => {
    const root = document.documentElement;
    const previousTitle = document.title;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    document.title = 'Badges | Federico Brancasi';
    root.classList.add('badges-snap');
    return () => {
      root.classList.remove('badges-snap');
      robots.remove();
      document.title = previousTitle;
    };
  }, []);
}

/**
 * The color mode and the room's wall color go on the html element: the labels' backings and the page around the
 * wall (seen when overscrolling) use them too. Set before paint, so the page never shows another color first.
 */
function useRoomChrome(theme: BadgeTheme, wall: string) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.badgesTheme = theme;
    root.style.setProperty('--badges-room', wall);
  }, [theme, wall]);

  useLayoutEffect(
    () => () => {
      const root = document.documentElement;
      delete root.dataset.badgesTheme;
      root.style.removeProperty('--badges-room');
    },
    [],
  );
}

/** Height of one scroll stage, fractional so it matches the CSS snap positions exactly. */
function stageHeight(firstStep: React.RefObject<HTMLElement>): number {
  return Math.max(firstStep.current?.getBoundingClientRect().height || window.innerHeight, 1);
}

/**
 * Snap scrolling alone can skip a stage on a fast trackpad flick, so the wheel moves exactly one stage per
 * scroll intent, immediately, including a new swipe while the previous one's momentum is still coming in
 * (see wheelIntent.ts). It jumps straight to the stage's position: everything visible is in a sticky
 * viewport, so a smooth scroll would only delay the badges. Keyboard, scrollbar and touch stay native.
 */
function useWheelStepper(stepCount: number, firstStep: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const intent = createWheelIntent();

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        return;
      }
      event.preventDefault();
      const direction = intent(event);
      if (direction === 0) {
        return;
      }
      const height = stageHeight(firstStep);
      const current = Math.round(window.scrollY / height);
      const target = Math.min(stepCount - 1, Math.max(0, current + direction));
      if (target !== current) {
        window.scrollTo({ top: target * height, behavior: 'instant' });
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [stepCount, firstStep]);
}

const Badges: React.FC = () => {
  usePageChrome();
  const reducedMotion = useReducedMotion() ?? false;
  const [webgl] = useState(supportsWebGL);
  const [coarsePointer] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const [fontsReady, setFontsReady] = useState(false);
  const [stage, setStage] = useState(0);
  const [activeCount, setActiveCount] = useState(1);
  const [focusIndex, setFocusIndex] = useState(0);
  // Always starts in dark mode; the switch in the overlay changes it for this visit.
  const [theme, setTheme] = useState<BadgeTheme>('dark');
  // Touching a badge brings up its room, unless the switch in the overlay keeps the room on the newest badge.
  const [roomMode, setRoomMode] = useState<BadgeRoomMode>('follow');
  // The badge touched last, since the last one dropped in or left; null when none was.
  const [touched, setTouched] = useState<number | null>(null);
  const [variation] = useState(readTapVariation);
  // How touches have arranged the hanging badges, since the last one dropped in or left (see layout.ts).
  const [arrangement, setArrangement] = useState<Arrangement>(null);
  const telemetry = useRef<BadgeTelemetry>({ yaw: badgeEntries.map(() => 0), dragging: null });
  const firstStep = useRef<HTMLDivElement>(null);
  const lastStep = useRef({ at: -Infinity, direction: 0 });
  useWheelStepper(badgeEntries.length, firstStep);
  // The room is the newest hanging badge's, so it changes as each badge drops in; when it follows the badges, it's
  // the one touched last instead, until the next one drops in or leaves.
  const roomIndex = (roomMode === 'follow' ? touched : null) ?? activeCount - 1;
  useRoomChrome(theme, badgeEntries[roomIndex].backdrop.rooms[theme].wall);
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

  useEffect(() => {
    const update = () => {
      const next = Math.round(window.scrollY / stageHeight(firstStep));
      setStage(Math.min(badgeEntries.length - 1, Math.max(0, next)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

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
  }, [activeCount]);

  const onFocus = useCallback((index: number) => setFocusIndex(index), []);
  const onTouch = useCallback(
    (index: number) => {
      setTouched(index);
      setArrangement((current) => touchBadge(variation, activeCount, current, index));
    },
    [variation, activeCount],
  );
  const shownFocus = Math.min(focusIndex, activeCount - 1);
  const fallback = <BadgeFallback badges={badgeEntries} activeCount={activeCount} />;

  return (
    <MotionConfig reducedMotion="user">
      <main className="badges-page">
        <div className="badges-track" style={{ '--steps': badgeEntries.length } as React.CSSProperties}>
          <div className="badges-viewport">
            <Backdrop badges={badgeEntries} roomIndex={roomIndex} theme={theme} variation={variation} />
            <h1 className="badges-name">Federico Brancasi</h1>
            <div className="badges-stage">
              {!webgl ? (
                fallback
              ) : fontsReady ? (
                <SceneBoundary fallback={fallback}>
                  <BadgeWall
                    badges={badgeEntries}
                    activeCount={activeCount}
                    reducedMotion={reducedMotion}
                    telemetry={telemetry}
                    onFocus={onFocus}
                    onTouch={onTouch}
                    variation={variation}
                    arrangement={arrangement}
                  />
                </SceneBoundary>
              ) : (
                <p className="badges-loading">LOADING ASSEMBLY…</p>
              )}
            </div>
            <BadgeOverlay
              badges={badgeEntries}
              focusIndex={shownFocus}
              activeCount={activeCount}
              telemetry={telemetry}
              coarsePointer={coarsePointer}
              theme={theme}
              onThemeChange={setTheme}
              roomMode={roomMode}
              onRoomModeChange={changeRoomMode}
            />
          </div>
          {badgeEntries.map((badge, index) => (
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
          {badgeEntries.map((badge) => (
            <li key={badge.id}>
              {`${badge.org}: ${badge.experience.role}, ${badge.experience.location}, ${badge.experience.period}`}
            </li>
          ))}
        </ul>
      </main>
    </MotionConfig>
  );
};

export default Badges;
