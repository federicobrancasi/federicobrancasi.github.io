import React, { useState } from 'react';
import { CvLogo } from '../cvlogo';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import { ExhibitLabel } from './ExhibitLabel';
import { CvTextHead } from './parts';

/** 9 · Wall: every entry a big square tile with its logo, a wall of them per section. A tile turns over to show its
 * label; tap again (or another) to turn it back. */
export const CvTextWall: React.FC = () => {
  const [turned, setTurned] = useState<string | null>(null);
  return (
    <section className="av-cvtext ct ct9" aria-labelledby="av-cvtext-title">
      <CvTextHead>
        <p className="ct9-hint">Tap a logo to turn it over.</p>
      </CvTextHead>
      {CV_TEXT_SECTIONS.map((section) => (
        <div key={section.id} className="ct9-section">
          <h3 id={`cv-${section.id}`} className="ct9-h">
            {section.label}
          </h3>
          <ul className="ct9-wall">
            {section.items.map((item) => {
              const id = `${section.id}-${item.key}`;
              const isTurned = turned === id;
              return (
                <li key={id} className="ct9-tile cvl-entry" data-turned={isTurned || undefined}>
                  <button
                    type="button"
                    className="ct9-front"
                    aria-expanded={isTurned}
                    aria-label={`${item.title}${item.org ? `, ${item.org}` : ''}: details`}
                    onClick={() => setTurned(isTurned ? null : id)}
                    tabIndex={isTurned ? -1 : 0}
                  >
                    <CvLogo ids={item.logos} />
                    <span className="ct9-front-title">{item.title}</span>
                    <span className="ct9-front-years">{item.years}</span>
                  </button>
                  <div className="ct9-back" aria-hidden={!isTurned}>
                    <ExhibitLabel item={item} caption="short" />
                    <button type="button" className="ct9-close" onClick={() => setTurned(null)} tabIndex={isTurned ? 0 : -1}>
                      Turn back
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="ct9-section">
        <h3 id="cv-skills" className="ct9-h">
          Skills
        </h3>
        <ul className="ct9-skills">
          {[...SKILL_GROUPS, { title: 'Languages', items: LANGUAGES }].map((group) => (
            <li key={group.title}>
              <p className="ct9-skill-title">{group.title}</p>
              <p className="ct9-skill-items">{group.items.join(' · ')}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
