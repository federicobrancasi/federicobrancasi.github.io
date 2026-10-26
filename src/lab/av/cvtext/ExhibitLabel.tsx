import React from 'react';
import type { CvItem } from './data';

/** An entry's label, as on a museum wall: title (linked), organization, where and when, materials, and a caption. */
export const ExhibitLabel: React.FC<{ item: CvItem; caption?: 'full' | 'short' | 'none'; className?: string }> = ({
  item,
  caption = 'full',
  className,
}) => {
  const text = item.summary ?? (caption === 'short' ? item.bullets[0] : item.bullets.join(' '));
  return (
    <div className={className ? `ex-label ${className}` : 'ex-label'}>
      <p className="ex-title">
        {item.url ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.title}
          </a>
        ) : (
          item.title
        )}
      </p>
      {item.org && <p className="ex-org">{item.org}</p>}
      <p className="ex-line">{[item.place, item.when ?? item.years].filter(Boolean).join(', ')}</p>
      {item.materials.length > 0 && (
        <p className="ex-line">
          <span className="ex-key">Materials:</span> {item.materials.join(', ')}
        </p>
      )}
      {caption !== 'none' && text && <p className="ex-caption">{text}</p>}
    </div>
  );
};
