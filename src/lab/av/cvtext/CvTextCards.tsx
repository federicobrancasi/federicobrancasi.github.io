import React from 'react';
import { CV_TEXT_SECTIONS } from './data';
import { CvTextHead, ItemBody, ItemLogo, ItemMeta, ItemTitle, SkillChips } from './parts';

/** 2 · Cards: each entry a card like the project tiles (its logo at the top, the title, place and years, the text), two
 * to a row on wide screens. */
export const CvTextCards: React.FC = () => (
  <section className="av-cvtext ct ct2" aria-labelledby="av-cvtext-title">
    <CvTextHead />
    {CV_TEXT_SECTIONS.map((section) => (
      <div key={section.id} className="ct2-section">
        <h3 id={`cv-${section.id}`} className="av-h3">
          {section.label}
        </h3>
        <ul className={`ct2-grid ct2-grid--${section.id}`}>
          {section.items.map((item) => (
            <li key={item.key} className="ct2-card cvl-entry">
              <div className="ct2-card-top">
                <ItemLogo item={item} />
                {item.years && <span className="ct2-years">{item.years}</span>}
              </div>
              <ItemTitle item={item} />
              <ItemMeta item={item} />
              <ItemBody item={item} />
            </li>
          ))}
        </ul>
      </div>
    ))}
    <div className="ct2-section">
      <h3 id="cv-skills" className="av-h3">
        Skills
      </h3>
      <SkillChips />
    </div>
  </section>
);
