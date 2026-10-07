import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { badgeEntries } from '@/content/badges';
import BadgeWall from '@/components/badges/BadgeWall';
import { BadgeFallback } from '@/components/badges/BadgeFallback';
import { BadgeOverlay } from '@/components/badges/BadgeOverlay';
import { loadBadgeFonts } from '@/components/badges/fonts';
import type { BadgeTelemetry } from '@/components/badges/Lanyard';
import '@/components/badges/badges.css';

/** When a scroll skips stages (keyboard, scrollbar drag), badges still drop in one after another. */
const STEP_DELAY_MS = 380;
/** A wheel gesture (including trackpad momentum) ends after this much silence. */
const WHEEL_GESTURE_GAP_MS = 200;
/** How long a programmatic smooth scroll is assumed to be in flight. */
const SMOOTH_SCROLL_MS = 700;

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
 * Snap scrolling alone can skip a stage on a fast trackpad flick, because browsers don't reliably honor
 * scroll-snap-stop for pixel-precise wheel input. So each wheel gesture moves exactly one stage. Keyboard,
 * scrollbar and touch scrolling stay native.
 */
function useWheelStepper(stepCount: number, firstStep: React.RefObject<HTMLElement>, reducedMotion: boolean) {
  useEffect(() => {
    let inGesture = false;
    let quietTimer = 0;
    let target = 0;
    let targetSetAt = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        return;
      }
      event.preventDefault();
      window.clearTimeout(quietTimer);
      quietTimer = window.setTimeout(() => {
        inGesture = false;
      }, WHEEL_GESTURE_GAP_MS);
      if (inGesture) {
        return;
      }
      inGesture = true;

      const stepHeight = firstStep.current?.offsetHeight || window.innerHeight;
      const scrolling = performance.now() - targetSetAt < SMOOTH_SCROLL_MS;
      const current = scrolling ? target : Math.round(window.scrollY / stepHeight);
      target = Math.min(stepCount - 1, Math.max(0, current + Math.sign(event.deltaY)));
      targetSetAt = performance.now();
      window.scrollTo({ top: target * stepHeight, behavior: reducedMotion ? 'auto' : 'smooth' });
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.clearTimeout(quietTimer);
    };
  }, [stepCount, firstStep, reducedMotion]);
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
  const telemetry = useRef<BadgeTelemetry>({ yaw: badgeEntries.map(() => 0), dragging: null });
  const firstStep = useRef<HTMLDivElement>(null);
  const lastStepAt = useRef(0);
  useWheelStepper(badgeEntries.length, firstStep, reducedMotion);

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
      const stepHeight = firstStep.current?.offsetHeight || window.innerHeight;
      const next = Math.round(window.scrollY / Math.max(stepHeight, 1));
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
    const wait = reducedMotion ? 0 : Math.max(0, lastStepAt.current + STEP_DELAY_MS - performance.now());
    const timer = window.setTimeout(() => {
      lastStepAt.current = performance.now();
      setActiveCount((count) => count + Math.sign(goal - count));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [stage, activeCount, reducedMotion]);

  // The newest badge takes the labels; hovering or grabbing another one moves them there.
  useEffect(() => {
    setFocusIndex(activeCount - 1);
  }, [activeCount]);

  const onFocus = useCallback((index: number) => setFocusIndex(index), []);
  const shownFocus = Math.min(focusIndex, activeCount - 1);
  const fallback = <BadgeFallback badges={badgeEntries} activeCount={activeCount} />;

  return (
    <MotionConfig reducedMotion="user">
      <main className="badges-page">
        <div className="badges-track" style={{ '--steps': badgeEntries.length } as React.CSSProperties}>
          <div className="badges-viewport">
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
