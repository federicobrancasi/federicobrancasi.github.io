import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { BadgeEntry, BadgeTheme } from '@/content/badges';
import { computeLayout, type TapVariation } from './layout';

interface BackdropProps {
  badges: BadgeEntry[];
  /** The badge whose room shows: the newest hanging one, or the one touched last (see roomIndex in Badges.tsx). */
  roomIndex: number;
  theme: BadgeTheme;
  /** The 3D wall's variation (see layout.ts), which changes its layout on narrow screens. */
  variation: TapVariation;
}

/**
 * The room behind the badges: a badge's logo, big, on a wall in its color (see backdrop in
 * src/content/badges.ts). The wall's color is the page's --badges-room (set in Badges.tsx), which the labels'
 * backings and the page edges share. The logo is placed and sized in scene units from the 3D wall's layout, so it
 * stays centered behind the sleeves, at the same size next to them, on every screen.
 */
export const Backdrop: React.FC<BackdropProps> = ({ badges, roomIndex, theme, variation }) => {
  const element = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));

  useLayoutEffect(() => {
    const node = element.current;
    if (!node) {
      return;
    }
    // The backdrop covers the same box as the 3D canvas, so its size gives the same layout.
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(() => computeLayout(size.width, size.height, badges, variation), [size, badges, variation]);
  const unit = size.height / layout.visibleHeight;

  return (
    <div
      ref={element}
      className="badges-backdrop"
      aria-hidden="true"
      style={
        {
          '--badges-unit': `${unit.toFixed(2)}px`,
          '--badges-sleeves-middle': `${(layout.sleevesMiddle * unit).toFixed(1)}px`,
        } as React.CSSProperties
      }
    >
      {badges.map((badge, index) => {
        const { logo, size: box, rooms } = badge.backdrop;
        const room = rooms[theme];
        return (
          <div
            key={badge.id}
            className="badges-backdrop-logo"
            data-shown={index === roomIndex}
            data-tinted={room.logo ? true : undefined}
            data-glow={room.glow ? true : undefined}
            style={
              {
                '--badges-logo': `url(${logo})`,
                '--badges-logo-color': room.logo,
                '--badges-logo-opacity': room.opacity ?? 1,
                '--badges-logo-width': box.width,
                '--badges-logo-height': box.height,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
};
