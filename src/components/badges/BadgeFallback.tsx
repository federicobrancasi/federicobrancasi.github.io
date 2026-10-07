import React from 'react';
import { formatBadgePeriod, type BadgeEntry } from '@/content/badges';

interface BadgeFallbackProps {
  badges: BadgeEntry[];
  activeCount: number;
}

/** Static version of the wall for browsers without WebGL, or if the 3D scene fails to start. */
export const BadgeFallback: React.FC<BadgeFallbackProps> = ({ badges, activeCount }) => (
  <div className="badges-fallback">
    {badges.slice(0, activeCount).map((badge) => (
      <figure key={badge.id} className={`badges-fallback-card badges-fallback-card--${badge.orientation}`}>
        {badge.artwork.kind === 'photo' ? (
          <img src={badge.artwork.front} alt={`${badge.org} badge`} />
        ) : (
          <div className="badges-fallback-placeholder" style={{ background: badge.accent }}>
            {badge.org}
          </div>
        )}
        <figcaption>
          <span className="badges-strong">{badge.code}</span>
          <span className="badges-muted">{formatBadgePeriod(badge.experience.period)}</span>
        </figcaption>
      </figure>
    ))}
  </div>
);
