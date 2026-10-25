import React, { useEffect, useRef, useSyncExternalStore, type MutableRefObject } from 'react';
import { motion } from 'motion/react';
import { formatBadgePeriod, type BadgeEntry, type BadgeTheme } from '@/content/badges';
import type { BadgeTelemetry } from './Lanyard';

interface BadgeOverlayProps {
  badges: BadgeEntry[];
  focusIndex: number;
  activeCount: number;
  /** Whether scrolling drops in the next badge (otherwise they all hang at once). */
  scrolling: boolean;
  telemetry: MutableRefObject<BadgeTelemetry>;
  coarsePointer: boolean;
  theme: BadgeTheme;
  /** Without it there's no Dark · Light switch here: the page's header has one. */
  onThemeChange?: (theme: BadgeTheme) => void;
  roomMode: BadgeRoomMode;
  onRoomModeChange: (mode: BadgeRoomMode) => void;
}

/**
 * Whether the room behind the wall follows the badges: with `follow`, touching a badge (clicking, tapping or grabbing
 * it) brings up its room; with `fixed`, the room stays the newest hanging badge's.
 */
export type BadgeRoomMode = 'fixed' | 'follow';

const THEMES: BadgeTheme[] = ['dark', 'light'];

const ROOM_MODES: { mode: BadgeRoomMode; hint: string }[] = [
  { mode: 'fixed', hint: 'The background stays on the newest badge' },
  { mode: 'follow', hint: 'The background changes to the badge you touch' },
];

/**
 * The phone layout (see badges.css). There the corners are too narrow for the switches next to the spec block, and
 * the lanyards hang just below them, so the switches sit in one row under the progress instead.
 */
const PHONE_LAYOUT = '(max-width: 640px)';

function subscribeToPhoneLayout(onChange: () => void) {
  const query = window.matchMedia(PHONE_LAYOUT);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const isPhoneLayout = () => window.matchMedia(PHONE_LAYOUT).matches;

const GIZMO_ORIGIN = { x: 46, y: 52 };
const GIZMO_LENGTH = 34;

/** Oblique projection of a turntable axis frame: X right, Y receding down-left, Z up. */
function projectAxis(x: number, y: number) {
  return {
    x: GIZMO_ORIGIN.x + (x - 0.55 * y) * GIZMO_LENGTH,
    y: GIZMO_ORIGIN.y + 0.35 * y * GIZMO_LENGTH,
  };
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

/**
 * Technical-drawing annotations around the badge wall, after Josh Probst's "assembly study":
 * corner crosshairs, a spec block for the focused badge, its figure number, a live rotation readout,
 * and switches for the color mode and whether the room behind the wall follows the badges you touch.
 */
export const BadgeOverlay: React.FC<BadgeOverlayProps> = ({
  badges,
  focusIndex,
  activeCount,
  scrolling,
  telemetry,
  coarsePointer,
  theme,
  onThemeChange,
  roomMode,
  onRoomModeChange,
}) => {
  const badge = badges[focusIndex];
  const phone = useSyncExternalStore(subscribeToPhoneLayout, isPhoneLayout);
  const theta = useRef<HTMLSpanElement>(null);
  const axisX = useRef<SVGLineElement>(null);
  const axisY = useRef<SVGLineElement>(null);
  const labelX = useRef<SVGTextElement>(null);
  const labelY = useRef<SVGTextElement>(null);
  const focused = useRef(focusIndex);

  useEffect(() => {
    focused.current = focusIndex;
  }, [focusIndex]);

  useEffect(() => {
    let frame = 0;
    let shown = '';
    const update = () => {
      frame = requestAnimationFrame(update);
      const yaw = telemetry.current.yaw[focused.current] ?? 0;
      const text = `θ ${yaw.toFixed(1).padStart(5, '0')}°`;
      if (text === shown) {
        return;
      }
      shown = text;
      if (theta.current) {
        theta.current.textContent = text;
      }
      const radians = (yaw * Math.PI) / 180;
      const x = projectAxis(Math.cos(radians), Math.sin(radians));
      const y = projectAxis(-Math.sin(radians), Math.cos(radians));
      axisX.current?.setAttribute('x2', x.x.toFixed(1));
      axisX.current?.setAttribute('y2', x.y.toFixed(1));
      axisY.current?.setAttribute('x2', y.x.toFixed(1));
      axisY.current?.setAttribute('y2', y.y.toFixed(1));
      labelX.current?.setAttribute('x', (x.x + 4).toFixed(1));
      labelX.current?.setAttribute('y', (x.y + 3).toFixed(1));
      labelY.current?.setAttribute('x', (y.x - 9).toFixed(1));
      labelY.current?.setAttribute('y', (y.y + 9).toFixed(1));
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [telemetry]);

  // A badge's labels fade in when it takes the focus. Each is keyed by badge, so the previous one is replaced at once:
  // animating it out first (AnimatePresence's wait mode) could leave a previous badge's labels stuck on screen after
  // quick changes, such as sweeping the pointer across the badges and clicking one.
  const fade = {
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.14, ease: 'easeOut' as const },
  };
  const hasMore = scrolling && activeCount < badges.length;

  const switches = (
    <div className="badges-switches">
      {onThemeChange && (
        <div className="badges-mode" role="group" aria-label="Color mode">
          {THEMES.map((mode, index) => (
            <React.Fragment key={mode}>
              {index > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                className="badges-mode-option"
                aria-pressed={theme === mode}
                onClick={() => onThemeChange(mode)}
              >
                {mode.toUpperCase()}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
      {phone && onThemeChange && <span aria-hidden="true">/</span>}
      <div className="badges-mode" role="group" aria-label="Background">
        <span className="badges-mode-label" aria-hidden="true">
          BG:
        </span>
        {ROOM_MODES.map(({ mode, hint }, index) => (
          <React.Fragment key={mode}>
            {index > 0 && <span aria-hidden="true">·</span>}
            <button
              type="button"
              className="badges-mode-option"
              aria-pressed={roomMode === mode}
              title={hint}
              onClick={() => onRoomModeChange(mode)}
            >
              {mode.toUpperCase()}
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  );

  return (
    <div className="badges-overlay">
      <span className="badges-cross badges-cross--tl" />
      <span className="badges-cross badges-cross--tr" />
      <span className="badges-cross badges-cross--bl" />
      <span className="badges-cross badges-cross--br" />

      <motion.div key={`tl-${badge.id}`} className="badges-corner badges-corner--tl" {...fade}>
        <p className="badges-strong">
          {badge.code} / {badge.title}
        </p>
        <dl className="badges-spec">
          <dt>ROLE</dt>
          <dd>{badge.experience.role.toUpperCase()}</dd>
          <dt>ISSUED</dt>
          <dd>{formatBadgePeriod(badge.experience.period)}</dd>
        </dl>
      </motion.div>

      <div className="badges-corner badges-corner--tr">
        <motion.p key={`fig-${badge.id}`} className="badges-strong" {...fade}>
          FIG. {twoDigits(focusIndex + 1)}
        </motion.p>
        <p className="badges-theta">
          <span ref={theta}>θ 000.0°</span>
        </p>
        {!phone && switches}
      </div>

      <motion.div key={`bl-${badge.id}`} className="badges-corner badges-corner--bl" {...fade}>
        <p className="badges-strong">
          {badge.org.toUpperCase()} / {badge.city.toUpperCase()}
        </p>
        <p className="badges-muted">{badge.material}</p>
      </motion.div>

      <svg
        className="badges-gizmo"
        viewBox="0 0 92 92"
        style={{ '--badges-accent': badge.accent } as React.CSSProperties}
        aria-hidden="true"
      >
        <line x1={GIZMO_ORIGIN.x} y1={GIZMO_ORIGIN.y} x2={GIZMO_ORIGIN.x} y2={GIZMO_ORIGIN.y - GIZMO_LENGTH} />
        <line ref={axisX} x1={GIZMO_ORIGIN.x} y1={GIZMO_ORIGIN.y} x2={GIZMO_ORIGIN.x + GIZMO_LENGTH} y2={GIZMO_ORIGIN.y} />
        <line ref={axisY} x1={GIZMO_ORIGIN.x} y1={GIZMO_ORIGIN.y} x2={GIZMO_ORIGIN.x - 19} y2={GIZMO_ORIGIN.y + 12} />
        <circle cx={GIZMO_ORIGIN.x} cy={GIZMO_ORIGIN.y} r={2.2} />
        <text x={GIZMO_ORIGIN.x + 3} y={GIZMO_ORIGIN.y - GIZMO_LENGTH - 2}>Z</text>
        <text ref={labelX} x={GIZMO_ORIGIN.x + GIZMO_LENGTH + 4} y={GIZMO_ORIGIN.y + 3}>X</text>
        <text ref={labelY} x={GIZMO_ORIGIN.x - 28} y={GIZMO_ORIGIN.y + 21}>Y</text>
      </svg>

      <div className="badges-progress">
        <p className="badges-strong">
          {twoDigits(activeCount)} / {twoDigits(badges.length)}
        </p>
        <p className="badges-muted">
          {coarsePointer ? 'TAP TO SPIN' : 'DRAG · CLICK TO SPIN'}
          {hasMore ? ' · SCROLL FOR NEXT' : ''}
        </p>
        {phone && switches}
        {hasMore && <span className="badges-scroll-cue" aria-hidden="true" />}
      </div>
    </div>
  );
};
