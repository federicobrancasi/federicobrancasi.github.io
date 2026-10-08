import React from 'react';
import type { BadgeEntry } from '@/content/badges';

interface LogoWallProps {
  badges: BadgeEntry[];
  /** How many badges hang in view; each one's organization has its logos on the wall. */
  activeCount: number;
}

/**
 * The wall behind the badges: a step-and-repeat of the organizations' logos, printed faintly like an event
 * backdrop. Each organization's logos are a repeating mask over the wall's ink (see build-wall.sh), so they
 * sweep onto the wall from the top as its badge drops in, filling their own gaps in the pattern.
 */
export const LogoWall: React.FC<LogoWallProps> = ({ badges, activeCount }) => (
  <div className="badges-wall" aria-hidden="true">
    {badges.map((badge, index) =>
      badge.wall ? (
        <div key={badge.id} className="badges-wall-sweep" data-shown={index < activeCount}>
          <div className="badges-wall-logos" style={{ '--badges-wall-tile': `url(${badge.wall})` } as React.CSSProperties} />
        </div>
      ) : null,
    )}
  </div>
);
