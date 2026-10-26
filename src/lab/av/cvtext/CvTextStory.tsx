import React from 'react';
import { CvLogo } from '../cvlogo';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import { ExhibitLabel } from './ExhibitLabel';
import { CvTextHead } from './parts';

/** 10 · Story: the sections as chapters with huge titles; each entry a long band whose logo, very large, stays in view
 * while its text goes by. */
export const CvTextStory: React.FC = () => (
  <section className="av-cvtext ct ct10" aria-labelledby="av-cvtext-title">
    <CvTextHead />
    {CV_TEXT_SECTIONS.map((section, chapter) => (
      <div key={section.id} className="ct10-chapter">
        <h3 id={`cv-${section.id}`} className="ct10-chapter-title">
          <span>{String(chapter + 1).padStart(2, '0')}</span>
          {section.label}
        </h3>
        {section.items.map((item) => (
          <article key={item.key} className="ct10-band cvl-entry">
            <div className="ct10-mark">
              <CvLogo ids={item.logos} />
            </div>
            <div className="ct10-text">
              {item.years && <p className="ct10-years">{item.years}</p>}
              <ExhibitLabel item={item} />
              {item.summary && item.bullets.length > 0 && (
                <ul className="ct-bullets">
                  {item.bullets.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </div>
    ))}
    <div className="ct10-chapter">
      <h3 id="cv-skills" className="ct10-chapter-title">
        <span>{String(CV_TEXT_SECTIONS.length + 1).padStart(2, '0')}</span>
        Skills
      </h3>
      <dl className="ct10-skills">
        {[...SKILL_GROUPS, { title: 'Languages', items: LANGUAGES }].map((group) => (
          <div key={group.title}>
            <dt>{group.title}</dt>
            <dd>{group.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
